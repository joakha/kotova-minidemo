# Tuuraajahaku – minidemo

Minidemo, joka auttaa työnjohtoa löytämään tuuraajan, kun työntekijä ilmoittaa poissaolosta.

## Ongelma

Tuuraajaa etsiessä pitäisi tietää kenellä on päällekkäisiä vuoroja, kenen viikkotunnit ovat jo täynnä ja kenellä on kohteeseen tarvittavat luvat.

## Demon kulku/ohjeet

Demossa on yksi työnkulku ja siihen liittyvä poikkeustilanne:

1. **Työntekijä merkitsee poissaolon.** Työntekijän välilehdellä näkyvät ennalta valitun työntekijän vuorot, ja hän voi merkitä itsensä poissaolevaksi yksittäiseen vuoroon.
2. **Työnjohtaja näkee poissaolon.** Työnjohtajan välilehdellä näkyvät kaikki vuorot, ja poissaolovuorot erottuvat punaisina.
3. **Järjestelmä ehdottaa tuuraajaa.** Työnjohtaja avaa vuorolle tuuraajahaun. Kaikki muut työntekijät näytetään, ja sopivista eniten viikkotunteja jäljellä oleva ehdotetaan ensimmäisenä. Jos työntekijä ei kelpaa, peruste näkyy hänen kohdallaan:
   - päällekkäinen vuoro toisessa kohteessa
   - puuttuva lupa (esim. kulkulupa tai hygieniapassi)
   - viikkotunnit eivät riitä
4. **Poikkeus: sopivaa tuuraajaa ei löydy.** Työnjohtajalle näytetään vaihtoehdot:
   - matalan prioriteetin kohteen voi siirtää toiselle päivälle
   - kaikista kohteista voi merkitä, että asiakkaalle pitää ilmoittaa

## Käynnistys

Demon voi käynnistää joko Dockerilla tai ajamalla sen paikallisesti.

### Vaihtoehto 1: Docker

Docker (https://www.docker.com/) täytyy olla asennettuna.

```bash
git clone https://github.com/joakha/kotova-minidemo.git
cd kotova-minidemo
docker build -t minidemo .
docker run --rm -p 5173:80 minidemo
```

Demo aukeaa osoitteessa http://localhost:5173.

### Vaihtoehto 2: Lokaalisti

Node.js (https://nodejs.org/en) täytyy olla asennettuna.

```bash
git clone https://github.com/joakha/kotova-minidemo.git
cd kotova-minidemo
npm install
npm run dev
```

Demo aukeaa osoitteessa http://localhost:5173/kotova-minidemo/.

Yläpalkin **Palauta testidata** -nappi palauttaa alkutilan.

## Valintoja

Demo piti tehdä hyvin rajallisessa ajassa, joten valinnoissa painotettiin sitä, että yksi työnkulku toimii kokonaan ja on helppo kokeilla. Laajuus ja joustavuus olivat pienemmellä tärkeysjärjestyksellä.

- **Rajattu laajuus.** Demossa ei ole vuorojen lisäämistä tai poistamista. Data on selaimen localStoragessa.
- **Yksi simuloitu työntekijä.**
- **Tuuraajalogiikka on erillään käyttöliittymästä.** Tuuraajan sopivuuden arviointi on omassa tiedostossaan (`src/substitutes.ts`).

## Testaus

Testaus on toteutettu Playwright-kirjastolla. Testit käyttävät sovellusta samaan tapaan kuin käyttäjä.

Käyttöliittymätestaukseen päädyttiin demon luomisen rajoitetun aikataulun takia. Näin sovelluksen toiminta tuli testattua laaja-alaisesti pienellä määrällä testejä.

Testit kattavat esimerkiksi seuraavat tilanteet:

- tuuraajan ehdotus ja kaikki kolme hylkäysperustetta
- tuuraajan jäljellä olevien tuntien väheneminen
- tunnit loppuneet ja lupa puuttuu, joten tuuraajaa ei löydy

Testien ajaminen paikallisesti, kun sovellus on käynnissä:

Node.js (https://nodejs.org/en) täytyy olla asennettuna.

```bash
cd playwright
npm install
npx playwright install chromium
npx playwright test
```

Demon CI-putki (`.github/workflows/ci.yaml`) rakentaa sovelluksen, käynnistää sen ja ajaa testit main-haaran päivittyessä.

## Keskeneräistä ja rajoituksia

Kyseessä on minidemo, joten laajennettavaa olisi paljon. Lähtisin seuraavaksi laajentamaan toimintaa esimerkiksi seuraavien osalta:

- **Kiinteä viikko.** Testidata kattaa vain kolme päivää (30.11.–2.12.2026), ja viikkotunnit lasketaan koko datasta. Oikeassa käytössä tunnit pitäisi laskea viikoittain.
- **Peruminen ja muokkaus puuttuvat.** Poissaoloa ei voi perua, eikä valittua tuuraajaa voi vaihtaa.
