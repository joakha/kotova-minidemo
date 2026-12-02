import { useState } from 'react'
import { AppBar, Box, Button, CssBaseline, Tab, Tabs, Toolbar, Typography } from '@mui/material'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import 'dayjs/locale/fi'
import EmployeeTab from './components/EmployeeTab'
import ManagerTab from './components/ManagerTab'
import SubstitutionLog from './components/SubstitutionLog'
import { useDemoData } from './hooks/useDemoData'

type TabName = 'employee' | 'manager' | 'log'

const App = () => {
  const { data, saveData, resetData } = useDemoData()
  const [selectedTab, setSelectedTab] = useState<TabName>('employee')

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="fi">
      <CssBaseline />

      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Siivousvuorot - demo
          </Typography>
          <Button color="inherit" onClick={resetData}>
            Palauta testidata
          </Button>
        </Toolbar>
      </AppBar>

      <Tabs value={selectedTab} onChange={(_event, newTab) => setSelectedTab(newTab)}>
        <Tab label="Työntekijä" value="employee" />
        <Tab label="Työnjohtaja" value="manager" />
        <Tab label="Tuurausloki" value="log" />
      </Tabs>

      <Box sx={{ padding: 2 }}>
        {selectedTab === 'employee' && <EmployeeTab data={data} saveData={saveData} />}
        {selectedTab === 'manager' && <ManagerTab data={data} saveData={saveData} />}
        {selectedTab === 'log' && <SubstitutionLog data={data} />}
      </Box>
    </LocalizationProvider>
  )
}

export default App