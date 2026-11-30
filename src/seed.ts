import type { DemoData, Employee, Shift, Site } from './types'

const employees: Employee[] = [
  { id: 'e1', name: 'Aino Esimerkki', weeklyHours: 25 },
  { id: 'e2', name: 'Mikko Malli', weeklyHours: 20 },
  //edge case employee
  { id: 'e3', name: 'Laura Testinen', weeklyHours: 15 },
  { id: 'e4', name: 'Jussi Demonen', weeklyHours: 15 },
  { id: 'e5', name: 'Sanna Kuvitelma', weeklyHours: 15 },
]

const sites: Site[] = [
  { id: 's1', name: 'Toimisto Kivikatu 3', priority: 'high' },
  { id: 's2', name: 'Hammaslääkäriasema Koivukuja 5', priority: 'high' },
  { id: 's3', name: 'Kuntosali Tehdaskatu 8', priority: 'low' },
  { id: 's4', name: 'Päiväkoti Esimerkki', priority: 'high' },
  { id: 's5', name: 'Myymälä Torikatu 2', priority: 'low' },
  { id: 's6', name: 'Porraskäytävä As Oy Esimerkki', priority: 'low' },
  { id: 's7', name: 'Porraskäytävä As Oy Koivula', priority: 'low' },
  { id: 's8', name: 'Toimisto Asemakatu 7', priority: 'high' },
  { id: 's9', name: 'Neuvola Kirkkotie 9', priority: 'high' },
  { id: 's10', name: 'Koulu Esimerkkilä', priority: 'high' },
]

const MON = '2026-11-30'
const TUE = '2026-12-01'
const WED = '2026-12-02'

const recurringShifts = [
  { employeeId: 'e1', siteId: 's1', dates: [MON, TUE, WED], start: '06:00', end: '09:00' },
  { employeeId: 'e2', siteId: 's2', dates: [MON, TUE, WED], start: '06:00', end: '09:00' },
  //3 shifts * 3 hours = 9 hours for employee 3
  { employeeId: 'e3', siteId: 's3', dates: [MON, TUE, WED], start: '06:00', end: '09:00' },
  { employeeId: 'e4', siteId: 's4', dates: [MON, TUE, WED], start: '06:00', end: '09:00' },
  { employeeId: 'e5', siteId: 's5', dates: [MON, TUE, WED], start: '06:00', end: '09:00' },

  { employeeId: 'e1', siteId: 's6', dates: [MON, WED], start: '10:00', end: '13:00' },
  { employeeId: 'e1', siteId: 's7', dates: [TUE], start: '10:00', end: '13:00' },
  { employeeId: 'e2', siteId: 's8', dates: [MON, WED], start: '10:00', end: '12:00' },
  { employeeId: 'e2', siteId: 's9', dates: [TUE], start: '10:00', end: '12:00' },

  //and 3 shifts * 2 hours for employee 3 so the weekly 15 hours is filled
  { employeeId: 'e3', siteId: 's10', dates: [MON, TUE, WED], start: '16:00', end: '18:00' },
]

const shifts: Shift[] = []

for (const recurringShift of recurringShifts) {
  for (const date of recurringShift.dates) {
    shifts.push({
      id: `${date}-${recurringShift.employeeId}-${recurringShift.start}`,
      employeeId: recurringShift.employeeId,
      siteId: recurringShift.siteId,
      date: date,
      start: recurringShift.start,
      end: recurringShift.end,
      status: 'scheduled',
    })
  }
}

export const seedData: DemoData = { employees, sites, shifts }