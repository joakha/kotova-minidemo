import { useState } from 'react'
import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import dayjs, { type Dayjs } from 'dayjs'
import { formatDate } from '../lib/format'
import { getCandidates } from '../lib/substitutes'
import type { DemoData, Shift, SubstitutionLogEntry } from '../lib/types'

type SubstituteDialogProps = {
  shift: Shift
  data: DemoData
  saveData: (newData: DemoData) => void
  onClose: () => void
}

const SubstituteDialog = ({ shift, data, saveData, onClose }: SubstituteDialogProps) => {
  const [newDate, setNewDate] = useState<Dayjs | null>(null)

  const site = data.sites.find((site) => site.id === shift.siteId)
  const absentEmployee = data.employees.find((employee) => employee.id === shift.employeeId)
  const candidates = getCandidates(shift, data)

  const hasSuitableCandidate = candidates.some((candidate) => candidate.isSuitable)
  const isLowPriority = site?.priority === 'low'
  const requiredPermits = site?.requiredPermits ?? []

  const saveShift = (updatedShift: Shift) => {
    const updatedShifts = data.shifts.map((otherShift) => {
      if (otherShift.id === updatedShift.id) {
        return updatedShift
      }
      return otherShift
    })

    saveData({ ...data, shifts: updatedShifts })
    onClose()
  }

  const assignSubstitute = (substituteId: string) => {
    const coveredShift: Shift = { ...shift, status: 'covered', substituteId: substituteId }

    const updatedShifts = data.shifts.map((otherShift) => {
      if (otherShift.id === coveredShift.id) {
        return coveredShift
      }
      return otherShift
    })

    const logEntry: SubstitutionLogEntry = {
      shiftId: shift.id,
      substituteId: substituteId,
      loggedAt: dayjs().toISOString(),
    }

    saveData({ ...data, shifts: updatedShifts, substitutionLog: [...data.substitutionLog, logEntry] })
    onClose()
  }

  const postponeShift = () => {
    if (newDate === null) {
      return
    }

    saveShift({ ...shift, status: 'postponed', date: newDate.format('YYYY-MM-DD') })
  }

  const markNotifyClient = () => {
    saveShift({ ...shift, status: 'notifyClient' })
  }

  return (
    <Dialog open onClose={onClose} fullWidth>
      <DialogTitle>Etsi tuuraaja</DialogTitle>

      <DialogContent>
        <Typography>{site?.name}</Typography>
        <Typography>
          {formatDate(shift.date)} klo {shift.start}–{shift.end}
        </Typography>
        <Typography>Prioriteetti: {isLowPriority ? 'matala' : 'korkea'}</Typography>
        {requiredPermits.length > 0 && <Typography>Vaaditut luvat: {requiredPermits.join(', ')}</Typography>}
        <Typography>Poissa: {absentEmployee?.name}</Typography>

        <List>
          {candidates.map((candidate, index) => {
            const isBestSuggestion = index === 0 && candidate.isSuitable

            const selectButton = (
              <Button
                variant={isBestSuggestion ? 'contained' : 'outlined'}
                size="small"
                onClick={() => assignSubstitute(candidate.employee.id)}
              >
                Valitse
              </Button>
            )

            const name = (
              <>
                {candidate.employee.name}
                {isBestSuggestion && <Chip label="Ehdotus" color="primary" size="small" sx={{ marginLeft: 1 }} />}
              </>
            )

            const details = candidate.isSuitable
              ? `Viikkotunteja jäljellä ${candidate.remainingHours} h`
              : candidate.reason

            return (
              <ListItem
                key={candidate.employee.id}
                divider
                secondaryAction={candidate.isSuitable && selectButton}
                sx={{ opacity: candidate.isSuitable ? 1 : 0.5 }}
              >
                <ListItemText primary={name} secondary={details} />
              </ListItem>
            )
          })}
        </List>

        {!hasSuitableCandidate && (
          <Stack spacing={2} sx={{ marginTop: 2 }}>
            <Alert severity="warning">Sopivaa tuuraajaa ei löytynyt. Valitse, miten vuoron kanssa toimitaan.</Alert>

            {isLowPriority && (
              <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                <DatePicker
                  label="Uusi päivä"
                  value={newDate}
                  onChange={(date) => setNewDate(date)}
                  minDate={dayjs(shift.date).add(1, 'day')}
                />
                <Button variant="contained" disabled={newDate === null} onClick={postponeShift}>
                  Siirrä toiselle päivälle
                </Button>
              </Stack>
            )}

            {!isLowPriority && (
              <Typography variant="body2">
                Korkean prioriteetin kohteen siivousta ei voi siirtää toiselle päivälle.
              </Typography>
            )}

            <Button variant="outlined" color="warning" onClick={markNotifyClient}>
              Merkitse asiakkaalle ilmoitettavaksi
            </Button>
          </Stack>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Sulje</Button>
      </DialogActions>
    </Dialog>
  )
}

export default SubstituteDialog