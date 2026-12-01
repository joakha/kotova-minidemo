import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItem,
  ListItemText,
  Typography,
} from '@mui/material'
import { formatDate } from '../lib/format'
import { getCandidates } from '../lib/substitutes'
import type { DemoData, Shift } from '../lib/types'

type SubstituteDialogProps = {
  shift: Shift | null
  data: DemoData
  saveData: (newData: DemoData) => void
  onClose: () => void
}

const SubstituteDialog = ({ shift, data, saveData, onClose }: SubstituteDialogProps) => {
  if (shift === null) {
    return null
  }

  const site = data.sites.find((site) => site.id === shift.siteId)
  const absentEmployee = data.employees.find((employee) => employee.id === shift.employeeId)
  const candidates = getCandidates(shift, data)

  const assignSubstitute = (substituteId: string) => {
    const updatedShifts = data.shifts.map((otherShift): Shift => {
      if (otherShift.id === shift.id) {
        return { ...otherShift, status: 'covered', substituteId: substituteId }
      }
      return otherShift
    })

    saveData({ ...data, shifts: updatedShifts })
    onClose()
  }

  return (
    <Dialog open onClose={onClose} fullWidth>
      <DialogTitle>Etsi tuuraaja</DialogTitle>

      <DialogContent>
        <Typography>{site?.name}</Typography>
        <Typography>
          {formatDate(shift.date)} klo {shift.start}–{shift.end}
        </Typography>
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
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Sulje</Button>
      </DialogActions>
    </Dialog>
  )
}

export default SubstituteDialog