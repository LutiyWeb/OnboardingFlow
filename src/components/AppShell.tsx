import { useState } from 'react'
import type { ReactNode } from 'react'
import type { Page } from '../usePage'
import Sidebar from './Sidebar'

const collapsedKey = 'onboardflow:sidebar-collapsed'

function readCollapsed() {
  try { return localStorage.getItem(collapsedKey) === 'true' } catch { return false }
}

export default function AppShell({ children, page, onExit }: {
  children: ReactNode; page: Page; onExit: () => void
}) {
  const [collapsed, setCollapsed] = useState(readCollapsed)

  function toggle() {
    setCollapsed(!collapsed)
    // Без сховища меню однаково згортається, лише не запам’ятовує вибір.
    try { localStorage.setItem(collapsedKey, String(!collapsed)) } catch { /* сховище недоступне */ }
  }

  return (
    <div className={'shell' + (collapsed ? ' is-collapsed' : '')}>
      <Sidebar page={page} collapsed={collapsed} onToggle={toggle} onExit={onExit} />
      <main className="workspace">
        <div className="workspace__inner">{children}</div>
      </main>
    </div>
  )
}
