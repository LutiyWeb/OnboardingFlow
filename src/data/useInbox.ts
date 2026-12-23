import { createContext, useContext, useState } from 'react'
import { useToast } from '../toast'
import { addDays, formatDate, todayDate } from './dates'
import { createDemoInbox, newCards, readInbox, releaseCard, resolveCard, takeCard, writeInbox } from './inbox'
import { historyOf } from './history'
import type { InboxCard, InboxDecision, InboxState } from './inbox'
import type { Newcomer } from './newcomers'
import { useSaveCheck } from './useSaveCheck'

export function useInboxState(newcomers: Newcomer[]) {
  const today = todayDate()
  const [state, setState] = useState(() => readInbox() ?? createDemoInbox(newcomers, today))
  const toast = useToast()
  const checkSave = useSaveCheck()

  function change(next: InboxState, title: string, text: string) {
    setState(next)
    if (checkSave(writeInbox(next))) toast.show({ type: 'success', title, text })
  }

  return {
    history: (card: InboxCard) => historyOf(card, state),
    fresh: newCards(state, newcomers, today),
    working: state.decisions
      .filter((item): item is Extract<InboxDecision, { state: 'working' }> => item.state === 'working')
      .sort((a, b) => a.dueOn.localeCompare(b.dueOn)),
    done: state.decisions.filter((item): item is Extract<InboxDecision, { state: 'done' }> => item.state === 'done'),
    /** Беремо на себе з терміном до завтра, дату можна змінити на картці. */
    take: (card: InboxCard, dueOn = addDays(today, 1)) => change(takeCard(state, card, dueOn),
      state.decisions.some((item) => item.card.id === card.id) ? 'Термін змінено' : 'Взято в роботу', `${card.name}: вирішити до ${formatDate(dueOn)}`),
    release: (card: InboxCard) => change(releaseCard(state, card), 'Повернено в нові', card.name),
    resolve: (card: InboxCard, resolution: string) => change(resolveCard(state, card, resolution.trim(), today), 'Рішення збережено', card.name),
  }
}

export const InboxContext = createContext<ReturnType<typeof useInboxState> | null>(null)

export function useInbox() {
  const value = useContext(InboxContext)
  if (!value) throw new Error('useInbox потребує AppDataProvider')
  return value
}
