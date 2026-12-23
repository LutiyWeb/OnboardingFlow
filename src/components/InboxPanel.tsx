import { useId, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { formatDate, todayDate } from '../data/dates'
import { formatStamp, statusTitles } from '../data/history'
import { kindTitles, waitText } from '../data/inbox'
import type { InboxCard, InboxDecision } from '../data/inbox'
import type { Newcomer } from '../data/newcomers'
import { useInbox } from '../data/useInbox'
import { useNewcomers } from '../data/useNewcomers'
import { demoUser } from '../session'
import SidePanel from './SidePanel'
import WatchButton, { WatchSubtitle } from './WatchButton'

const tabs = [{ id: 'details', title: 'Деталі' }, { id: 'history', title: 'Історія' }] as const
type TabId = typeof tabs[number]['id']

/** Подробиці картки з інбоксу поверх поточного екрана. */
export default function OpenedInboxCard({ id, onClose, onOpenNewcomer }: {
  id: string | null; onClose: () => void; onOpenNewcomer: (newcomerId: string) => void
}) {
  const { fresh, working, done } = useInbox()
  const decision = [...working, ...done].find((item) => item.card.id === id)
  const card = decision?.card ?? fresh.find((item) => item.id === id)
  return card ? <InboxPanel key={card.id} card={card} decision={decision} onClose={onClose} onOpenNewcomer={onOpenNewcomer} /> : null
}

function InboxPanel({ card, decision, onClose, onOpenNewcomer }: {
  card: InboxCard; decision?: InboxDecision; onClose: () => void; onOpenNewcomer: (newcomerId: string) => void
}) {
  const [tab, setTab] = useState<TabId>('details')
  const baseId = useId()
  const person = useNewcomers().newcomers.find(({ id }) => id === card.newcomerId)

  function switchTab(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const next = tab === 'details' ? 'history' : 'details'
    setTab(next)
    document.getElementById(`${baseId}-${next}`)?.focus()
  }

  return (
    <SidePanel title={card.name} onClose={onClose}
      subtitle={<WatchSubtitle text={kindTitles[card.kind]} person={person} />}>
      <div className="tabs" role="tablist" aria-label="Картка" onKeyDown={switchTab}>
        {tabs.map(({ id, title }) => (
          <button type="button" role="tab" key={id} id={`${baseId}-${id}`} aria-selected={tab === id}
            aria-controls={`${baseId}-panel`} tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)}>{title}</button>
        ))}
      </div>
      <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-${tab}`}>
        {tab === 'details'
          ? <Details card={card} decision={decision} person={person} onOpenNewcomer={() => onOpenNewcomer(card.newcomerId)} />
          : <History card={card} />}
      </div>
    </SidePanel>
  )
}

function Details({ card, decision, person, onOpenNewcomer }: {
  card: InboxCard; decision?: InboxDecision; person?: Newcomer; onOpenNewcomer: () => void
}) {
  const today = todayDate()
  return (
    <div className="card-details">
      <div>
        <p>{card.text}</p>
        <p className="card-details__reason">{card.reason}</p>
      </div>
      <dl className="facts">
        <div><dt>Статус</dt><dd>{statusTitles[decision?.state ?? 'new']}</dd></div>
        <div><dt>З’явилося</dt><dd>{formatDate(card.since)}</dd></div>
        {!decision && <div><dt>Очікування</dt><dd>{waitText(card, today)}</dd></div>}
        {decision?.state === 'working' && (
          <div><dt>Вирішити до</dt><dd className={decision.dueOn < today ? 'delay-text' : undefined}>{formatDate(decision.dueOn)}</dd></div>
        )}
        {decision?.state === 'done' && <div><dt>Закрито</dt><dd>{formatDate(decision.doneOn)}</dd></div>}
      </dl>
      {decision?.state === 'done' && <dl><dt>Рішення</dt><dd>{decision.resolution}</dd></dl>}
      <div className="actions actions--pair">
        <button type="button" className="button button--soft" onClick={onOpenNewcomer}>Відкрити картку новачка</button>
        {person && <WatchButton person={person} />}
      </div>
    </div>
  )
}

function History({ card }: { card: InboxCard }) {
  const lines = useInbox().history(card)
  return (
    <ol className="history">
      {lines.map(({ at, by, title, note }, index) => (
        <li key={`${at}-${lines.length - index}`}>
          <strong>{title}</strong>
          {note && <p>{note}</p>}
          <p className="history__meta">{by === demoUser.name ? 'Ви' : by} · <time dateTime={at}>{formatStamp(at)}</time></p>
        </li>
      ))}
    </ol>
  )
}
