import { test, expect, type Locator, type Page } from '@playwright/test'

const APP_URL = 'http://localhost:5173'

const MON = 'ma 30.11.'
const TUE = 'ti 1.12.'
const WED = 'ke 2.12.'

const MORNING_HIGH_PRIORITY = 'Toimisto Kivikatu 3'
const MORNING_LOW_PRIORITY = 'Porraskäytävä As Oy Koivula'
const DAY_SHIFT = 'Porraskäytävä As Oy Esimerkki'

const openTab = async (page: Page, tabName: string) => {
  await page.getByRole('tab', { name: tabName }).click()
}

const findShiftRow = (page: Page, date: string, siteName: string) => {
  return page.getByRole('row').filter({ hasText: date }).filter({ hasText: siteName })
}

const markAbsent = async (page: Page, date: string, siteName: string) => {
  await openTab(page, 'Työntekijä')
  await findShiftRow(page, date, siteName).getByRole('button', { name: 'Merkitse poissaolo' }).click()
}

const openSubstituteDialog = async (page: Page, date: string, siteName: string) => {
  await openTab(page, 'Työnjohtaja')
  await findShiftRow(page, date, siteName).getByRole('button', { name: 'Etsi tuuraaja' }).click()
  return page.getByRole('dialog')
}

const findCandidate = (dialog: Locator, employeeName: string) => {
  return dialog.getByRole('listitem').filter({ hasText: employeeName })
}

const findLogEntry = (page: Page, siteName: string) => {
  return page.getByRole('listitem').filter({ hasText: siteName })
}

const coverShift = async (page: Page, date: string, siteName: string, substituteName: string) => {
  await markAbsent(page, date, siteName)
  const dialog = await openSubstituteDialog(page, date, siteName)
  await findCandidate(dialog, substituteName).getByRole('button', { name: 'Valitse' }).click()
}

test.beforeEach(async ({ page }) => {
  await page.goto(APP_URL)
})

test.describe('Työntekijän välilehti', () => {
  test('näyttää Ainon vuorot', async ({ page }) => {
    await expect(page.getByText('Aino Esimerkki')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Merkitse poissaolo' })).toHaveCount(6)
  })

  test('poissaolo näkyy ja säilyy sivun uudelleenlatauksen jälkeen', async ({ page }) => {
    await markAbsent(page, MON, DAY_SHIFT)

    const row = findShiftRow(page, MON, DAY_SHIFT)
    await expect(row).toContainText('Poissa')
    await expect(row.getByRole('button', { name: 'Merkitse poissaolo' })).toHaveCount(0)

    await page.reload()
    await expect(findShiftRow(page, MON, DAY_SHIFT)).toContainText('Poissa')
  })
})

test.describe('Työnjohtajan välilehti', () => {
  test('poissaolo näkyy työnjohtajalle ja vuorolle voi etsiä tuuraajan', async ({ page }) => {
    await openTab(page, 'Työnjohtaja')
    await expect(page.getByRole('button', { name: 'Etsi tuuraaja' })).toHaveCount(0)

    await markAbsent(page, MON, DAY_SHIFT)
    await openTab(page, 'Työnjohtaja')

    const row = findShiftRow(page, MON, DAY_SHIFT)
    await expect(row).toContainText('Poissa')
    await expect(row.getByRole('button', { name: 'Etsi tuuraaja' })).toBeVisible()
  })
})

test.describe('Tuuraaja löytyy', () => {
  test('ehdottaa Jussia ja näyttää muiden hylkäysperusteet', async ({ page }) => {
    await markAbsent(page, MON, DAY_SHIFT)
    const dialog = await openSubstituteDialog(page, MON, DAY_SHIFT)

    await expect(dialog).toContainText('Prioriteetti: matala')
    await expect(dialog).toContainText('Vaaditut luvat: Kulkulupa')
    await expect(dialog).toContainText('Poissa: Aino Esimerkki')

    const jussi = findCandidate(dialog, 'Jussi Demonen')
    await expect(jussi).toContainText('Ehdotus')
    await expect(jussi).toContainText('Viikkotunteja jäljellä 6 h')

    await expect(findCandidate(dialog, 'Mikko Malli')).toContainText('Päällekkäinen vuoro: Toimisto Asemakatu 7')
    await expect(findCandidate(dialog, 'Laura Testinen')).toContainText('Viikkotunnit eivät riitä (käytetty 15/15 h)')
    await expect(findCandidate(dialog, 'Sanna Kuvitelma')).toContainText('Puuttuva lupa: Kulkulupa')

    await expect(dialog.getByRole('button', { name: 'Valitse' })).toHaveCount(1)
    await expect(dialog.getByText('Sopivaa tuuraajaa ei löytynyt')).toHaveCount(0)
  })

  test('valittu tuuraaja näkyy molemmilla välilehdillä', async ({ page }) => {
    await coverShift(page, MON, DAY_SHIFT, 'Jussi Demonen')

    await expect(page.getByRole('dialog')).toHaveCount(0)

    const managerRow = findShiftRow(page, MON, DAY_SHIFT)
    await expect(managerRow).toContainText('Tuurattu')
    await expect(managerRow).toContainText('Jussi Demonen')

    await openTab(page, 'Työntekijä')
    await expect(findShiftRow(page, MON, DAY_SHIFT)).toContainText('Tuurattu')
  })

  test('tuuraus vähentää tuuraajan jäljellä olevia tunteja', async ({ page }) => {
    await coverShift(page, MON, DAY_SHIFT, 'Jussi Demonen')

    await markAbsent(page, TUE, DAY_SHIFT)
    const dialog = await openSubstituteDialog(page, TUE, DAY_SHIFT)

    await expect(findCandidate(dialog, 'Jussi Demonen')).toContainText('Viikkotunteja jäljellä 3 h')
  })

  test('tuuraus kirjautuu lokiin', async ({ page }) => {
    await openTab(page, 'Loki')
    await expect(page.getByText('Ei kirjauksia vielä.')).toBeVisible()

    await coverShift(page, MON, DAY_SHIFT, 'Jussi Demonen')
    await openTab(page, 'Loki')

    const logEntry = findLogEntry(page, DAY_SHIFT)
    await expect(logEntry).toContainText(MON)
    await expect(logEntry).toContainText('Tuurattu: Aino Esimerkki → Jussi Demonen')
    await expect(page.getByText('Ei kirjauksia vielä.')).toHaveCount(0)
  })
})

test.describe('Poikkeus: sopivaa tuuraajaa ei löydy', () => {
  test('aamuvuorossa kaikilla on päällekkäinen vuoro', async ({ page }) => {
    await markAbsent(page, MON, MORNING_HIGH_PRIORITY)
    const dialog = await openSubstituteDialog(page, MON, MORNING_HIGH_PRIORITY)

    for (const employeeName of ['Mikko Malli', 'Laura Testinen', 'Jussi Demonen', 'Sanna Kuvitelma']) {
      await expect(findCandidate(dialog, employeeName)).toContainText('Päällekkäinen vuoro')
    }

    await expect(dialog.getByRole('button', { name: 'Valitse' })).toHaveCount(0)
    await expect(dialog.getByText('Sopivaa tuuraajaa ei löytynyt')).toBeVisible()
  })

  test('korkean prioriteetin kohdetta ei voi siirtää, vain ilmoittaa asiakkaalle', async ({ page }) => {
    await markAbsent(page, MON, MORNING_HIGH_PRIORITY)
    const dialog = await openSubstituteDialog(page, MON, MORNING_HIGH_PRIORITY)

    await expect(dialog).toContainText('Prioriteetti: korkea')
    await expect(dialog).toContainText('Korkean prioriteetin kohteen siivousta ei voi siirtää')
    await expect(dialog.getByRole('button', { name: 'Siirrä toiselle päivälle' })).toHaveCount(0)

    await dialog.getByRole('button', { name: 'Merkitse asiakkaalle ilmoitettavaksi' }).click()

    const row = findShiftRow(page, MON, MORNING_HIGH_PRIORITY)
    await expect(row).toContainText('Ilmoitettava asiakkaalle')
    await expect(row.getByRole('button', { name: 'Etsi tuuraaja' })).toHaveCount(0)
  })

  test('matalan prioriteetin kohteen voi siirtää toiselle päivälle', async ({ page }) => {
    await markAbsent(page, TUE, MORNING_LOW_PRIORITY)
    const dialog = await openSubstituteDialog(page, TUE, MORNING_LOW_PRIORITY)

    await expect(dialog).toContainText('Prioriteetti: matala')

    const postponeButton = dialog.getByRole('button', { name: 'Siirrä toiselle päivälle' })
    await expect(postponeButton).toBeDisabled()

    await dialog.getByRole('spinbutton', { name: 'Day' }).click()
    await page.keyboard.type('04122026')

    await expect(postponeButton).toBeEnabled()
    await postponeButton.click()

    await expect(findShiftRow(page, 'pe 4.12.', MORNING_LOW_PRIORITY)).toContainText('Siirretty')
    await openTab(page, 'Loki')
    const logEntry = findLogEntry(page, MORNING_LOW_PRIORITY)
    await expect(logEntry).toContainText(TUE)
    await expect(logEntry).toContainText('Siirretty päivälle pe 4.12., poissa: Aino Esimerkki')
  })

  test('matalan prioriteetin kohteesta voi myös ilmoittaa asiakkaalle', async ({ page }) => {
    await markAbsent(page, TUE, MORNING_LOW_PRIORITY)
    const dialog = await openSubstituteDialog(page, TUE, MORNING_LOW_PRIORITY)

    await dialog.getByRole('button', { name: 'Merkitse asiakkaalle ilmoitettavaksi' }).click()

    await expect(findShiftRow(page, TUE, MORNING_LOW_PRIORITY)).toContainText('Ilmoitettava asiakkaalle')
    await openTab(page, 'Loki')
    await expect(findLogEntry(page, MORNING_LOW_PRIORITY)).toContainText('Ilmoitettava asiakkaalle, poissa: Aino Esimerkki')
  })

  test('loppuneet tunnit ja puuttuva lupa estävät tuuraamisen', async ({ page }) => {
    await coverShift(page, MON, DAY_SHIFT, 'Jussi Demonen')
    await coverShift(page, TUE, DAY_SHIFT, 'Jussi Demonen')

    await markAbsent(page, WED, DAY_SHIFT)
    const dialog = await openSubstituteDialog(page, WED, DAY_SHIFT)

    await expect(findCandidate(dialog, 'Jussi Demonen')).toContainText('Viikkotunnit eivät riitä (käytetty 15/15 h)')
    await expect(findCandidate(dialog, 'Sanna Kuvitelma')).toContainText('Puuttuva lupa: Kulkulupa')

    await expect(dialog.getByRole('button', { name: 'Valitse' })).toHaveCount(0)
    await expect(dialog.getByText('Sopivaa tuuraajaa ei löytynyt')).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Siirrä toiselle päivälle' })).toBeVisible()
  })
})

test.describe('Testidatan palautus', () => {
  test('palauttaa oletustilan myös localStorageen', async ({ page }) => {
    await markAbsent(page, MON, DAY_SHIFT)
    await expect(page.getByRole('button', { name: 'Merkitse poissaolo' })).toHaveCount(5)

    await page.getByRole('button', { name: 'Palauta testidata' }).click()
    await expect(page.getByRole('button', { name: 'Merkitse poissaolo' })).toHaveCount(6)

    await page.reload()
    await expect(page.getByRole('button', { name: 'Merkitse poissaolo' })).toHaveCount(6)
  })
})
