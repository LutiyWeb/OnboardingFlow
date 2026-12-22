import { formatDate, formatDays, formatLongDate } from '../data/dates'
import {
  currentDay, currentStage, elapsedDays, needsAttention, plannedProgress, stagesFor, statusOf, totalDays,
} from '../data/newcomers'
import type { Newcomer } from '../data/newcomers'

export default function OnboardingTimeline({ person, today }: { person: Newcomer; today: string }) {
  const status = statusOf(person, today)
  const completed = status === 'completed'
  const total = totalDays(person)
  const elapsed = elapsedDays(person, today)
  const planned = plannedProgress(person, today)
  const lag = needsAttention(status) ? Math.max(planned - person.progress, 0) : 0
  const dates = `Старт ${formatLongDate(person.startDate)}, фініш ${formatLongDate(person.finishDate)}.`
  const description = completed
    ? `${dates} Адаптацію завершено, виконано 100%.`
    : `${dates} День ${currentDay(person, today)} з ${total}, етап «${currentStage(person, today).name}». ` +
      `Виконано ${person.progress}%, за планом ${planned}%.`

  return (
    <div className="timeline">
      <div className="timeline__chart" role="img" aria-label={description}>
        <div className="timeline__stages">
          {stagesFor(person).map((stage, index) => {
            const length = stage.lastDay - stage.firstDay + 1
            const passed = Math.min(Math.max((elapsed - stage.firstDay + 1) / length, 0), 1)
            return (
              <span className={`timeline__stage stage-${index + 1}`} style={{ flexGrow: length }} key={stage.name}
                title={`${stage.name}: ${formatDays(length)}, з ${stage.firstDay} по ${stage.lastDay}`}>
                <i style={{ width: `${passed * 100}%` }} />
              </span>
            )
          })}
        </div>
        <div className="timeline__progress">
          <i className="timeline__done" style={{ width: `${person.progress}%` }} />
          {lag > 0 && <i className="timeline__lag" style={{ width: `${lag}%` }} />}
        </div>
        {!completed && <i className="timeline__today" style={{ left: `${(elapsed / total) * 100}%` }} />}
      </div>
      <div className="timeline__caption" aria-hidden="true">
        <span>{formatDate(person.startDate)}</span>
        <span className="timeline__numbers">
          Виконано <strong>{person.progress}%</strong>{!completed && <>, за планом {planned}%</>}
        </span>
        <span>{formatDate(person.finishDate)}</span>
      </div>
    </div>
  )
}
