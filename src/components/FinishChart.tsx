import type { CSSProperties } from 'react'
import { addDays, formatDate, formatLongDate } from '../data/dates'
import type { PersonView } from '../data/overview'

type Finish = PersonView & { daysLeft: number }

export default function FinishChart({ people, today, onOpen }: {
  people: Finish[]; today: string; onOpen: (id: string) => void
}) {
  if (people.length === 0) return <p className="dashboard__empty">Зараз ніхто не проходить адаптацію</p>

  const span = Math.max(...people.map(({ daysLeft }) => daysLeft), 1)
  const step = [7, 14, 28].find((days) => span / days <= 6) ?? 56
  const ticks = Array.from({ length: Math.floor(span / step) + 1 }, (_, index) => index * step)
  const at = (days: number) => ({ '--at': days / span }) as CSSProperties

  return (
    <div className="finishes">
      <div className="finishes__axis" aria-hidden="true">
        {ticks.map((days) => (
          <span key={days} style={at(days)}>{days === 0 ? 'Сьогодні' : formatDate(addDays(today, days))}</span>
        ))}
      </div>
      <ul>
        {people.map(({ person, view, daysLeft }) => (
          <li className={'finishes__row' + (view.delay > 0 ? ' is-stuck' : '')} key={person.id}>
            <div className="finishes__name">
              <button type="button" className="row-button" aria-haspopup="dialog" onClick={() => onOpen(person.id)}>
                {person.name}
              </button>
              {view.delay > 0 && <span>затримка</span>}
            </div>
            <div className="finishes__track" style={at(daysLeft)}>
              <i aria-hidden="true" />
              <span>
                <strong>Завершить {daysLeft === 0 ? 'сьогодні' : formatLongDate(view.finishDate)}</strong>
                {view.delay > 0 && <small>якщо закрити етап сьогодні</small>}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
