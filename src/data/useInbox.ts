import { createContext, useContext, useState } from 'react'
import { addDays, todayDate } from './dates'
import { createDemoInbox, newCards, readInbox, releaseCard, resolveCard, takeCard, writeInbox } from './inbox'
import { historyOf } from './history'
import type { InboxCard, InboxDecision, InboxState } from './inbox'
import type { Newcomer } from './newcomers'

export function useInboxState(newcomers: Newcomer[]) {
  const today = todayDate()
  const [state, setState] = useState(() => readInbox() ?? createDemoInbox(newcomers, today))
  const [problem, setProblem] = useState('')

  function change(next: InboxState) {
    setState(next)
    setProblem(writeInbox(next) ? '' : 'Не вдалося зберегти зміни в цьому браузері. Після перезавантаження вони зникнуть.')
  }

  return {
    problem,
    history: (card: InboxCard) => historyOf(card, state),
    fresh: newCards(state, newcomers, today),
    working: state.decisions
      .filter((item): item is Extract<InboxDecision, { state: 'working' }> => item.state === 'working')
      .sort((a, b) => a.dueOn.localeCompare(b.dueOn)),
    done: state.decisions.filter((item): item is Extract<InboxDecision, { state: 'done' }> => item.state === 'done'),
    /** Беремо на себе з терміном до завтра, дату можна змінити на картці. */
    take: (card: InboxCard, dueOn = addDays(today, 1)) => change(takeCard(state, card, dueOn)),
    release: (card: InboxCard) => change(releaseCard(state, card)),
    resolve: (card: InboxCard, resolution: string) => change(resolveCard(state, card, resolution.trim(), today)),
  }
}

export const InboxContext = createContext<ReturnType<typeof useInboxState> | null>(null)

export function useInbox() {
  const value = useContext(InboxContext)
  if (!value) throw new Error('useInbox потребує AppDataProvider')
  return value
}
