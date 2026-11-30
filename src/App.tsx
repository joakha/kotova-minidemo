import { useState } from 'react'
import { AppBar, Box, Button, CssBaseline, Tab, Tabs, Toolbar, Typography } from '@mui/material'
import { useDemoData } from './useDemoData'

type TabName = 'employee' | 'manager'

const App = () => {
  const { resetData } = useDemoData()
  const [selectedTab, setSelectedTab] = useState<TabName>('employee')

  return (
    <>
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
      </Tabs>

      <Box sx={{ padding: 2 }}>
        {selectedTab === 'employee' && <Typography>Työntekijän vuorot tulevat tähän.</Typography>}
        {selectedTab === 'manager' && <Typography>Työnjohtajan näkymä tulee tähän.</Typography>}
      </Box>
    </>
  )
}

export default App