import type { DemoData, Employee, Shift } from './types'

export type Candidate = {
  employee: Employee
  isSuitable: boolean
  reason: string | null
  remainingHours: number
}

const timeToHours = (time: string) => {
  const [hours, minutes] = time.split(':')
  return Number(hours) + Number(minutes) / 60
}

const getShiftHours = (shift: Shift) => {
  return timeToHours(shift.end) - timeToHours(shift.start)
}

const getWorkerId = (shift: Shift) => {
  if (shift.status === 'scheduled') {
    return shift.employeeId
  }

  if (shift.status === 'covered') {
    return shift.substituteId
  }

  return undefined
}

const getUsedHours = (employeeId: string, shifts: Shift[]) => {
  let usedHours = 0

  for (const shift of shifts) {
    if (getWorkerId(shift) === employeeId) {
      usedHours += getShiftHours(shift)
    }
  }

  return usedHours
}

const findOverlappingShift = (employeeId: string, shift: Shift, shifts: Shift[]) => {
  return shifts.find((otherShift) => {
    const isSameWorker = getWorkerId(otherShift) === employeeId
    const isSameDay = otherShift.date === shift.date
    const timesOverlap = otherShift.start < shift.end && shift.start < otherShift.end

    return isSameWorker && isSameDay && timesOverlap
  })
}

const evaluateCandidate = (employee: Employee, shift: Shift, data: DemoData): Candidate => {
  const usedHours = getUsedHours(employee.id, data.shifts)
  const remainingHours = employee.weeklyHours - usedHours

  const overlappingShift = findOverlappingShift(employee.id, shift, data.shifts)

  if (overlappingShift !== undefined) {
    const siteName = data.sites.find((site) => site.id === overlappingShift.siteId)?.name

    return {
      employee,
      isSuitable: false,
      reason: `Päällekkäinen vuoro: ${siteName} klo ${overlappingShift.start}-${overlappingShift.end}`,
      remainingHours,
    }
  }

  const shiftSite = data.sites.find((site) => site.id === shift.siteId)
  const requiredPermits = shiftSite?.requiredPermits ?? []
  const missingPermits = requiredPermits.filter((permit) => !employee.permits.includes(permit))

  if (missingPermits.length > 0) {
    return {
      employee,
      isSuitable: false,
      reason: `Puuttuva lupa: ${missingPermits.join(', ')}`,
      remainingHours,
    }
  }

  if (remainingHours < getShiftHours(shift)) {
    return {
      employee,
      isSuitable: false,
      reason: `Viikkotunnit eivät riitä (käytetty ${usedHours}/${employee.weeklyHours} h)`,
      remainingHours,
    }
  }

  return { employee, isSuitable: true, reason: null, remainingHours }
}

export const getCandidates = (shift: Shift, data: DemoData) => {
  const otherEmployees = data.employees.filter((employee) => employee.id !== shift.employeeId)
  const candidates = otherEmployees.map((employee) => evaluateCandidate(employee, shift, data))

  const suitable = candidates.filter((candidate) => candidate.isSuitable)
  const notSuitable = candidates.filter((candidate) => !candidate.isSuitable)

  suitable.sort((a, b) => b.remainingHours - a.remainingHours)

  return [...suitable, ...notSuitable]
}