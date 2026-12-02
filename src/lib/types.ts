export type Priority = 'high' | 'low'

export type Permit = 'Kulkulupa' | 'Hygieniapassi'

export interface Employee {
  id: string
  name: string
  weeklyHours: number
  permits: Permit[]
}

export interface Site {
  id: string
  name: string
  priority: Priority
  requiredPermits: Permit[]
}

export type ShiftStatus =
  | 'scheduled'
  | 'absent'
  | 'covered'
  | 'postponed'
  | 'notifyClient'

export interface Shift {
  id: string
  employeeId: string
  siteId: string
  date: string
  start: string
  end: string
  status: ShiftStatus
  substituteId?: string
}

export interface ShiftLogEntry {
  shiftId: string
  status: ShiftStatus
  originalDate: string
  loggedAt: string
}

export interface DemoData {
  employees: Employee[]
  sites: Site[]
  shifts: Shift[]
  shiftLog: ShiftLogEntry[]
}