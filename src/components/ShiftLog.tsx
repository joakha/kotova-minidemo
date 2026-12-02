import { List, ListItem, ListItemText, Typography } from '@mui/material'
import { formatDate, formatDateTime } from '../lib/format'
import type { DemoData, Shift, ShiftLogEntry } from '../lib/types'

type ShiftLogProps = {
  data: DemoData
}

const ShiftLog = ({ data }: ShiftLogProps) => {
  const getSiteName = (siteId: string) => {
    return data.sites.find((site) => site.id === siteId)?.name
  }

  const getEmployeeName = (employeeId: string | undefined) => {
    return data.employees.find((employee) => employee.id === employeeId)?.name
  }

  const entries = [...data.shiftLog].reverse()

  const describeAction = (entry: ShiftLogEntry, shift: Shift) => {
    const absentEmployeeName = getEmployeeName(shift.employeeId)

    if (entry.status === 'covered') {
      return `Tuurattu: ${absentEmployeeName} → ${getEmployeeName(shift.substituteId)}`
    }

    if (entry.status === 'postponed') {
      return `Siirretty päivälle ${formatDate(shift.date)}, poissa: ${absentEmployeeName}`
    }

    return `Ilmoitettava asiakkaalle, poissa: ${absentEmployeeName}`
  }

  const renderEntry = (entry: ShiftLogEntry) => {
    const shift = data.shifts.find((shift) => shift.id === entry.shiftId)

    if (shift === undefined) {
      return null
    }

    const shiftDescription = `${getSiteName(shift.siteId)}, ${formatDate(entry.originalDate)} klo ${shift.start}–${shift.end}`

    return (
      <ListItem key={entry.shiftId} divider>
        <ListItemText
          primary={shiftDescription}
          secondary={`${describeAction(entry, shift)} (kirjattu ${formatDateTime(entry.loggedAt)})`}
        />
      </ListItem>
    )
  }

  return (
    <>
      <Typography variant="h6" sx={{ marginBottom: 2 }}>
        Loki
      </Typography>

      {entries.length === 0 && <Typography color="text.secondary">Ei kirjauksia vielä.</Typography>}

      <List>{entries.map(renderEntry)}</List>
    </>
  )
}

export default ShiftLog