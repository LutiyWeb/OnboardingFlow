import { formatDate, formatLongDate } from '../data/dates'
import { delayText, itemsShare } from '../data/progress'
import type { NewcomerView } from '../data/progress'

export default function OnboardingTimeline({ startDate, view }: { startDate: string; view: NewcomerView }) {
  const { stages, current, delay, totalDays, progress, finishDate } = view
  // Затримка додає до шкали дні, яких не було в плані, тому позначка «сьогодні» стоїть у її кінці.
  const scale = totalDays + delay
  const passed = stages.reduce((sum, stage) => sum + (stage.state === 'completed' ? stage.days : 0), 0) +
    (current?.actualDays ?? 0)

  const description = [
    `Старт ${formatLongDate(startDate)}, ${current ? 'орієнтовний фініш' : 'фініш'} ${formatLongDate(finishDate)}.`,
    current ? `Поточний етап «${current.title}», ${stages.indexOf(current) + 1} з ${stages.length}.` : 'Усі етапи завершено.',
    `Виконано ${progress}%.`,
    delay > 0 ? `${delayText(view)}.` : '',
  ].filter(Boolean).join(' ')

  return (
    <div className="timeline">
      <div className="timeline__chart" role="img" aria-label={description}>
        {stages.map((stage) => (
          <span className={`timeline__stage timeline__stage--${stage.state}`} key={stage.id}
            style={{ width: `${((stage.days + stage.delay) / scale) * 100}%` }}>
            <span className="timeline__plan" style={{ flexGrow: stage.days }}>
              {stage.state === 'current' && <i style={{ width: `${itemsShare(stage) * 100}%` }} />}
            </span>
            {stage.delay > 0 && <span className="timeline__delay" style={{ flexGrow: stage.delay }} />}
          </span>
        ))}
        {current && <i className="timeline__today" style={{ left: `${(passed / scale) * 100}%` }} />}
      </div>
      <div className="timeline__caption" aria-hidden="true">
        <span>{formatDate(startDate)}</span>
        <span>Виконано <strong>{progress}%</strong></span>
        <span>{current && 'орієнтовно '}{formatDate(finishDate)}</span>
      </div>
    </div>
  )
}

export function TimelineLegend() {
  return (
    <div className="legend" aria-hidden="true">
      <span><i className="legend__box legend__box--completed" />Завершений етап</span>
      <span><i className="legend__box legend__box--done" />Виконані пункти</span>
      <span><i className="legend__box legend__box--current" />Поточний етап</span>
      <span><i className="legend__box legend__box--upcoming" />Попереду</span>
      <span><i className="legend__box legend__box--delay" />Затримка</span>
      <span><i className="legend__today" />Сьогодні</span>
    </div>
  )
}
