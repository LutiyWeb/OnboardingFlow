import { useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { formatDate, todayDate } from '../data/dates'
import { waitText } from '../data/inbox'
import type { InboxCard, InboxDecision } from '../data/inbox'
import { useInbox } from '../data/useInbox'
import Icon from './Icon'

const kinds: Record<InboxCard['kind'], string> = { delay: 'Затримка', request: 'Запит', test: 'Результат тесту' }

/** Картка плавно переїжджає в іншу колонку там, де браузер це вміє. */
function move(change: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return change()
  document.startViewTransition(() => flushSync(change))
}

export default function InboxTile({ card, decision, focused = false, onOpen }: {
  card: InboxCard; decision?: InboxDecision; focused?: boolean; onOpen: (newcomerId: string) => void
}) {
  const { take, resolve } = useInbox()
  const [resolving, setResolving] = useState(false)
  const today = todayDate()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = String(new FormData(event.currentTarget).get('resolution')).trim()
    if (text) move(() => resolve(card, text))
  }

  return (
    <li className={'tile' + (focused ? ' is-focused' : '')} id={card.id}
      style={{ viewTransitionName: `tile-${card.id.replaceAll(/[^\w-]/g, '-')}` } as CSSProperties}>
      <div className="tile__meta">
        <span className={card.kind === 'delay' ? 'delay-text' : undefined}>{kinds[card.kind]}</span>
        <span>{decision?.state === 'done' ? formatDate(decision.doneOn) : waitText(card, today)}</span>
      </div>
      <button type="button" className="tile__name" aria-haspopup="dialog" onClick={() => onOpen(card.newcomerId)}>{card.name}</button>
      <p>{card.text}</p>
      {decision?.state === 'done'
        ? <p className="tile__resolution"><span><Icon name="check" size={16} />Рішення</span>{decision.resolution}</p>
        : <p className="tile__reason">{card.reason}</p>}
      {!decision && (
        <button type="button" className="button button--soft" onClick={() => move(() => take(card))}>Взяти в роботу</button>
      )}
      {decision?.state === 'working' && (
        <>
          <label className={'tile__due' + (decision.dueOn < today ? ' is-late' : '')}>Взяли ви, вирішити до
            <input type="date" value={decision.dueOn} min={today} required
              onChange={(event) => { if (event.target.value) take(card, event.target.value) }} />
          </label>
          {resolving ? (
            <form className="tile__form" onSubmit={submit}>
              <label className="field">Що вирішили
                <input name="resolution" required maxLength={160} autoFocus autoComplete="off" />
              </label>
              <div className="actions">
                <button type="submit" className="button button--primary">Зберегти</button>
                <button type="button" className="button button--outline" onClick={() => setResolving(false)}>Скасувати</button>
              </div>
            </form>
          ) : <button type="button" className="button button--primary" onClick={() => setResolving(true)}>Вирішити</button>}
        </>
      )}
    </li>
  )
}
