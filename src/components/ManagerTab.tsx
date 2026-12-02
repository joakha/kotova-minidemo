import { useState } from 'react'
import { Button, Chip, Typography } from '@mui/material'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { formatDate, statusLabels } from '../lib/format'
import SubstituteDialog from './SubstituteDialog'
import type { DemoData, Shift, ShiftStatus } from '../lib/types'

const statusColors: Record<ShiftStatus, 'default' | 'error' | 'success' | 'warning'> = {
  scheduled: 'default',
  absent: 'error',
  covered: 'success',
  postponed: 'warning',
  notifyClient: 'warning',
}

type ManagerTabProps = {
  data: DemoData
  saveData: (newData: DemoData) => void
}

const ManagerTab = ({ data, saveData }: ManagerTabProps) => {
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null)

  const getSiteName = (siteId: string) => {
    return data.sites.find((site) => site.id === siteId)?.name
  }

  const getEmployeeName = (employeeId: string) => {
    return data.employees.find((employee) => employee.id === employeeId)?.name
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
      field: 'employeeId',
      headerName: 'Työntekijä',
      width: 180,
      valueGetter: (employeeId: string) => getEmployeeName(employeeId),
    },
    {
      field: 'substituteId',
      headerName: 'Tuuraaja',
      width: 180,
      valueGetter: (substituteId: string | undefined) => {
        if (substituteId === undefined) {
          return ''
        }
        return getEmployeeName(substituteId)
      },
    },
    {
      field: 'status',
      headerName: 'Tila',
      width: 220,
      valueGetter: (status: ShiftStatus) => statusLabels[status],
      renderCell: (params) => {
        const shift = params.row

        return <Chip size="small" label={statusLabels[shift.status]} color={statusColors[shift.status]} />
      },
    },
    {
      field: 'actions',
      headerName: '',
      width: 160,
      sortable: false,
      renderCell: (params) => {
        const shift = params.row

        if (shift.status !== 'absent') {
          return null
        }

        return (
          <Button size="small" variant="contained" onClick={() => setSelectedShift(shift)}>
            Etsi tuuraaja
          </Button>
        )
      },
    },
  ]

  return (
    <>
      <Typography variant="h6" sx={{ marginBottom: 2 }}>
        Kaikki vuorot
      </Typography>

      <DataGrid rows={data.shifts} columns={columns} autoHeight hideFooter />

      {selectedShift !== null && (
        <SubstituteDialog
          shift={selectedShift}
          data={data}
          saveData={saveData}
          onClose={() => setSelectedShift(null)}
        />
      )}
    </>
  )
}

export default ManagerTab