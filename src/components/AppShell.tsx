import type { ReactNode } from 'react'
import Sidebar from './Sidebar'

export default function AppShell({ children, onExit }: { children: ReactNode; onExit: () => void }) {
  return (
    <div className="shell">
      <Sidebar onExit={onExit} />
      <main className="workspace">
        <div className="workspace__inner">{children}</div>
      </main>
    </div>
  )
}
