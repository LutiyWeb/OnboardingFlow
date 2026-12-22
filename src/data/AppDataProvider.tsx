import type { ReactNode } from 'react'
import { InboxContext, useInboxState } from './useInbox'
import { NewcomersContext, useNewcomersState } from './useNewcomers'

export default function AppDataProvider({ children }: { children: ReactNode }) {
  const newcomers = useNewcomersState()
  const inbox = useInboxState(newcomers.newcomers)
  return (
    <NewcomersContext value={newcomers}>
      <InboxContext value={inbox}>{children}</InboxContext>
    </NewcomersContext>
  )
}
