import { List, ListItem, ListItemText, Typography } from '@mui/material'
import { formatDate, formatDateTime } from '../lib/format'
import type { DemoData, SubstitutionLogEntry } from '../lib/types'

type SubstitutionLogProps = {
  data: DemoData
}

const SubstitutionLog = ({ data }: SubstitutionLogProps) => {
  const getSiteName = (siteId: string) => {
    return data.sites.find((site) => site.id === siteId)?.name
  }

  const getEmployeeName = (employeeId: string) => {
    return data.employees.find((employee) => employee.id === employeeId)?.name
  }

  const entries = [...data.substitutionLog].reverse()

  const renderEntry = (entry: SubstitutionLogEntry) => {
    const shift = data.shifts.find((shift) => shift.id === entry.shiftId)

    if (shift === undefined) {
      return null
    }

    const shiftDescription = `${getSiteName(shift.siteId)}, ${formatDate(shift.date)} klo ${shift.start}–${shift.end}`
    const substitution = `${getEmployeeName(shift.employeeId)} → ${getEmployeeName(entry.substituteId)}`

    return (
      <ListItem key={entry.shiftId} divider>
        <ListItemText
          primary={shiftDescription}
          secondary={`${substitution} (kirjattu ${formatDateTime(entry.loggedAt)})`}
        />
      </ListItem>
    )
  }

  return (
    <>
      <Typography variant="h6" sx={{ marginBottom: 2 }}>
        Tuurausloki
      </Typography>

      {entries.length === 0 && <Typography color="text.secondary">Ei tuurauksia vielä.</Typography>}

      <List>{entries.map(renderEntry)}</List>
    </>
  )
}

export default SubstitutionLog