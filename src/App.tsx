import { useState } from 'react'
import AppShell from './components/AppShell'
import EmployeesPage from './pages/EmployeesPage'
import LoginPage from './pages/LoginPage'
import { hasSession, signOut } from './session'

export default function App() {
  const [signedIn, setSignedIn] = useState(hasSession)

  function exit() {
    signOut()
    setSignedIn(false)
  }

  if (!signedIn) return <LoginPage onEnter={() => setSignedIn(true)} />

  return (
    <AppShell onExit={exit}>
      <EmployeesPage />
    </AppShell>
  )
}
