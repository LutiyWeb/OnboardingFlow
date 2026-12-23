import { useState } from 'react'
import AppShell from './components/AppShell'
import InboxNotice from './components/InboxNotice'
import WatchNotice from './components/WatchNotice'
import AppDataProvider from './data/AppDataProvider'
import CalendarPage from './pages/CalendarPage'
import DashboardPage from './pages/DashboardPage'
import EmployeesPage from './pages/EmployeesPage'
import InboxPage from './pages/InboxPage'
import LoginPage from './pages/LoginPage'
import { hasSession, signOut } from './session'
import { usePage } from './usePage'

export default function App() {
  const [signedIn, setSignedIn] = useState(hasSession)
  const [justEntered, setJustEntered] = useState(false)
  const { page, cardId, onlyWatched } = usePage()

  function exit() {
    signOut()
    setSignedIn(false)
  }

  if (!signedIn) return <LoginPage onEnter={() => { setJustEntered(true); setSignedIn(true) }} />

  return (
    <AppDataProvider>
      <InboxNotice justEntered={justEntered} />
      <WatchNotice justEntered={justEntered} />
      <AppShell page={page} onExit={exit}>
        {page === 'overview' && <DashboardPage />}
        {page === 'inbox' && <InboxPage cardId={cardId} />}
        {page === 'employees' && <EmployeesPage onlyWatched={onlyWatched} />}
        {page === 'calendar' && <CalendarPage />}
      </AppShell>
    </AppDataProvider>
  )
}
