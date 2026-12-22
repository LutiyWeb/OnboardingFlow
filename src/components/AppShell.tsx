import type { ReactNode } from 'react'
import type { Page } from '../usePage'
import Sidebar from './Sidebar'

export default function AppShell({ children, page, onExit }: {
  children: ReactNode; page: Page; onExit: () => void
}) {
  return (
    <div className="shell">
      <Sidebar page={page} onExit={onExit} />
      <main className="workspace">
        <div className="workspace__inner">{children}</div>
      </main>
    </div>
  )
}
