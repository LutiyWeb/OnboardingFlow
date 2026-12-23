import { useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { analyticsOf, isBottleneck } from '../data/analytics'
import type { PeriodId, PeriodStats, StageStat } from '../data/analytics'
import { createDemoArchive } from '../data/archive'
import { formatDate, formatDays } from '../data/dates'
import type { Newcomer } from '../data/newcomers'

const periods: { id: PeriodId; title: string; before: string }[] = [
  { id: 'week', title: 'Тиждень', before: 'Попередній тиждень' },
  { id: 'month', title: 'Місяць', before: 'Попередній місяць' },
]
const maxStages = 4

/** Менше значення краще: частка затримок або перевищення плану. */
function Verdict({ now, before }: { now: number | null; before: number | null }) {
  if (now === null || before === null) return null
  if (now === before) return <span className="verdict">без змін</span>
  return now < before
    ? <span className="verdict verdict--better">краще</span>
    : <span className="verdict verdict--worse">гірше</span>
}

const overrun = ({ averageDays, plannedDays }: PeriodStats) =>
  averageDays === null || plannedDays === null ? null : averageDays - plannedDays

export default function Analytics({ newcomers, today }: { newcomers: Newcomer[]; today: string }) {
  const [periodId, setPeriodId] = useState<PeriodId>('month')
  const period = periods.find(({ id }) => id === periodId) ?? periods[1]
  const { now, before } = useMemo(
    () => analyticsOf([...newcomers, ...createDemoArchive(today)], periodId, today), [newcomers, periodId, today])

  return (
    <section className="dashboard__card analytics" aria-labelledby="analytics-title">
      <div className="analytics__header">
        <div>
          <h2 id="analytics-title">Аналітика</h2>
          <p>{formatDate(now.from)} – {formatDate(now.to)}</p>
        </div>
        <div className="tabs" role="group" aria-label="Період">
          {periods.map(({ id, title }) => (
            <button type="button" key={id} aria-pressed={id === periodId} onClick={() => setPeriodId(id)}>{title}</button>
          ))}
        </div>
      </div>

      <dl className="metrics">
        <div>
          <dt>Завершили адаптацію</dt>
          <dd><strong>{now.finished}</strong> {now.finished > 0 && `${now.onTime}\u00a0у\u00a0строк`}</dd>
          <dd className="metrics__before">{period.before}: {before.finished}{before.finished > 0 && `, ${before.onTime}\u00a0у\u00a0строк`}</dd>
        </div>
        <div>
          <dt>Були із затримкою</dt>
          <dd><strong>{now.delayed} з {now.active}</strong> {now.delayedShare !== null && `${now.delayedShare}%`}</dd>
          <dd className="metrics__before">
            {period.before}: {before.delayedShare === null ? 'немає даних' : `${before.delayedShare}%`}
            <Verdict now={now.delayedShare} before={before.delayedShare} />
          </dd>
        </div>
        <div>
          <dt>Середня тривалість</dt>
          <dd>{now.averageDays === null || now.plannedDays === null ? 'Ніхто не завершив'
            : <><strong>{formatDays(now.averageDays)}</strong> план {now.plannedDays}</>}</dd>
          <dd className="metrics__before">
            {period.before}: {before.averageDays === null ? 'немає даних' : `${formatDays(before.averageDays)}, план ${before.plannedDays}`}
            <Verdict now={overrun(now)} before={overrun(before)} />
          </dd>
        </div>
      </dl>

      <div>
        <h3>Де застрягають</h3>
        <StageStats stages={now.stages.slice(0, maxStages)} />
      </div>
    </section>
  )
}

function StageStats({ stages }: { stages: StageStat[] }) {
  if (stages.length === 0) return <p className="dashboard__empty">За цей період затримок не було</p>
  const mostPeople = Math.max(...stages.map(({ people }) => people))

  return (
    <ul className="bottlenecks">
      {stages.map((stage, index) => {
        // Виділяємо лише найгірший етап, і тільки якщо справа справді в ньому.
        const worst = index === 0 && isBottleneck(stage)
        return (
          <li className={worst ? 'is-worst' : undefined} key={stage.title}>
            <div>
              {stage.title}
              <p>{worst ? 'Затримується щонайменше половина, перевірте сам етап' : stage.position ?? 'Усі позиції'}</p>
            </div>
            <div className="bottlenecks__bar" aria-hidden="true" style={{ '--people': stage.people / mostPeople } as CSSProperties}>
              <i style={{ flexGrow: stage.delayed }} />
              {stage.people > stage.delayed && <i style={{ flexGrow: stage.people - stage.delayed }} />}
            </div>
            <span>{stage.delayed} з {stage.people} із затримкою</span>
          </li>
        )
      })}
    </ul>
  )
}
