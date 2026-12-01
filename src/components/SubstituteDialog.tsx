import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material'
import { formatDate } from '../lib/format'
import type { DemoData, Shift } from '../lib/types'

type SubstituteDialogProps = {
  shift: Shift | null
  data: DemoData
  onClose: () => void
}

const SubstituteDialog = ({ shift, data, onClose }: SubstituteDialogProps) => {
  if (shift === null) {
    return null
  }

  const site = data.sites.find((site) => site.id === shift.siteId)
  const absentEmployee = data.employees.find((employee) => employee.id === shift.employeeId)

  return (
    <Dialog open onClose={onClose} fullWidth>
      <DialogTitle>Etsi tuuraaja</DialogTitle>

      <DialogContent>
        <Typography>{site?.name}</Typography>
        <Typography>
          {formatDate(shift.date)} klo {shift.start}–{shift.end}
        </Typography>
        <Typography>Poissa: {absentEmployee?.name}</Typography>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Sulje</Button>
      </DialogActions>
    </Dialog>
  )
}

export default SubstituteDialog