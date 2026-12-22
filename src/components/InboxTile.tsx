import { useId } from 'react'
import type { CSSProperties, FormEvent, Ref } from 'react'
import { flushSync } from 'react-dom'
import type { DraggableSyntheticListeners } from '@dnd-kit/core'
import { formatDate, todayDate } from '../data/dates'
import { kindTitles, waitText } from '../data/inbox'
import type { InboxCard, InboxDecision } from '../data/inbox'
import { useInbox } from '../data/useInbox'
import DateButton from './DateButton'
import Icon from './Icon'

/** Картка плавно переїжджає в іншу колонку там, де браузер це вміє. */
function move(change: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return change()
  document.startViewTransition(() => flushSync(change))
}

export default function InboxTile({ card, decision, focused = false, landed = false, resolving = false, lifted = false, drag, onOpen, onOpenCard, onResolvingChange }: {
  card: InboxCard
  decision?: InboxDecision
  focused?: boolean
  /** Щойно перетягнули в цю колонку. */
  landed?: boolean
  /** Відкрито форму «Що вирішили». */
  resolving?: boolean
  /** Копія картки під курсором під час перетягування. */
  lifted?: boolean
  drag?: { ref: Ref<HTMLLIElement>; enabled: boolean; active: boolean; listeners: DraggableSyntheticListeners }
  onOpen: (newcomerId: string) => void
  /** Подробиці й історія самої картки. */
  onOpenCard: (cardId: string) => void
  onResolvingChange?: (open: boolean) => void
}) {
  const { take, resolve } = useInbox()
  const today = todayDate()
  const dueId = useId()
  const hintId = useId()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = String(new FormData(event.currentTarget).get('resolution')).trim()
    if (text) move(() => { resolve(card, text); onResolvingChange?.(false) })
  }

  return (
    // Клік по вільному місцю картки. З клавіатури те саме робить схована кнопка всередині.
    <li onClick={(event) => { if (!(event.target as Element).closest('button, a, input, label, form, .tile__due')) onOpenCard(card.id) }}
      ref={drag?.ref} {...drag?.listeners} id={lifted ? undefined : card.id} inert={lifted}
      className={'tile' + (focused ? ' is-focused' : '') + (landed ? ' is-landed' : '') + (lifted ? ' is-lifted' : '') +
        (drag?.enabled ? ' is-draggable' : '') + (drag?.active ? ' is-dragging' : '')}
      style={lifted ? undefined : { viewTransitionName: `tile-${card.id.replaceAll(/[^\w-]/g, '-')}` } as CSSProperties}>
      <div className="tile__meta">
        <span className={card.kind === 'delay' ? 'delay-text' : undefined}>{kindTitles[card.kind]}</span>
        <span>{decision?.state === 'done' ? formatDate(decision.doneOn) : waitText(card, today)}</span>
      </div>
      <button type="button" className="tile__open sr-only" aria-haspopup="dialog" onClick={() => onOpenCard(card.id)}>Подробиці й історія: {card.name}</button>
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
          <div className={'tile__due' + (decision.dueOn < today ? ' is-late' : '')}>
            <span id={dueId}>Взяли ви, вирішити до</span>
            <DateButton value={decision.dueOn} min={today} labelId={dueId}
              onChange={(value) => { if (value) take(card, value) }} />
          </div>
          {resolving ? (
            <form className="tile__form" onSubmit={submit}>
              <label className="field">Що вирішили
                <input name="resolution" required maxLength={160} autoFocus autoComplete="off" aria-describedby={hintId} />
              </label>
              <p id={hintId}>Напишіть рішення, і картка перейде у «Вирішено»</p>
              <div className="actions">
                <button type="submit" className="button button--primary">Зберегти</button>
                <button type="button" className="button button--soft" onClick={() => onResolvingChange?.(false)}>Скасувати</button>
              </div>
            </form>
          ) : <button type="button" className="button button--primary" onClick={() => onResolvingChange?.(true)}>Вирішити</button>}
        </>
      )}
    </li>
  )
}
