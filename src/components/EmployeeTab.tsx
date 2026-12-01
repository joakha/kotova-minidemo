import { Button, Typography } from '@mui/material'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { formatDate, statusLabels } from '../lib/format'
import { simulatedEmployeeId } from '../lib/seed'
import type { DemoData, Shift, ShiftStatus } from '../lib/types'

type EmployeeTabProps = {
  data: DemoData
  saveData: (newData: DemoData) => void
}

const EmployeeTab = ({ data, saveData }: EmployeeTabProps) => {
  const employee = data.employees.find((employee) => employee.id === simulatedEmployeeId)
  const employeeShifts = data.shifts.filter((shift) => shift.employeeId === simulatedEmployeeId)

  const getSiteName = (siteId: string) => {
    return data.sites.find((site) => site.id === siteId)?.name
  }

  const markAbsent = (shiftId: string) => {
    const updatedShifts = data.shifts.map((shift): Shift => {
      if (shift.id === shiftId) {
        return { ...shift, status: 'absent' }
      }
      return shift
    })

    saveData({ ...data, shifts: updatedShifts })
  }

  const columns: GridColDef<Shift>[] = [
    {
      field: 'date',
      headerName: 'Päivä',
      width: 120,
      valueFormatter: (date: string) => formatDate(date),
    },
    {
      field: 'time',
      headerName: 'Aika',
      width: 130,
      valueGetter: (_value, shift) => `${shift.start}-${shift.end}`,
    },
    {
      field: 'siteId',
      headerName: 'Kohde',
      flex: 1,
      valueGetter: (siteId: string) => getSiteName(siteId),
    },
    {
      field: 'status',
      headerName: 'Tila',
      width: 200,
      valueGetter: (status: ShiftStatus) => statusLabels[status],
    },
    {
      field: 'actions',
      headerName: '',
      width: 200,
      sortable: false,
      renderCell: (params) => {
        const shift = params.row

        if (shift.status !== 'scheduled') {
          return null
        }

        return (
          <Button size="small" color="error" onClick={() => markAbsent(shift.id)}>
            Merkitse poissaolo
          </Button>
        )
      },
    },
  ]

  return (
    <>
      <Typography variant="h6" sx={{ marginBottom: 2 }}>
        {employee?.name} - omat vuorot
      </Typography>

      <DataGrid rows={employeeShifts} columns={columns} autoHeight hideFooter />
    </>
  )
}

export default EmployeeTab