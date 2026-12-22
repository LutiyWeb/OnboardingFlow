import { formatDays } from '../data/dates'
import type { Newcomer } from '../data/newcomers'
import { positionPlans } from '../data/plans'
import { delayText } from '../data/progress'
import type { NewcomerView } from '../data/progress'
import Icon from './Icon'
import OnboardingTimeline from './OnboardingTimeline'
import StatusBadge from './StatusBadge'

export default function NewcomerRow({ person, view, onOpen }: {
  person: Newcomer; view: NewcomerView; onOpen: () => void
}) {
  const { current } = view

  return (
    <li className="newcomer">
      <div className="newcomer__name">
        <h2><button type="button" aria-haspopup="dialog" onClick={onOpen}>{person.name}</button></h2>
        <p>{positionPlans[person.position].title}</p>
      </div>
      <div className="newcomer__stage">
        <span className="newcomer__label">Поточний етап</span>
        {current ? current.title : 'Усі етапи завершено'}
        {current && <small>{stageDay(current.actualDays, current.days)}</small>}
      </div>
      <OnboardingTimeline startDate={person.startDate} view={view} />
      <div className="newcomer__responsible">
        {current && <><span className="newcomer__label">Відповідальний</span>{current.record.responsible}</>}
      </div>
      <div className="newcomer__status">
        <StatusBadge status={view.status} />
        {view.delay > 0 && <small>{delayText(view)}</small>}
        {view.gaps.length > 0 && <small className="gap-note"><Icon name="question" size={13} />Є незрозуміле</small>}
      </div>
    </li>
  )
}

function stageDay(day: number, days: number) {
  return day === 0 ? `Почнеться завтра, орієнтовно ${formatDays(days)}` : `День ${day}, орієнтовно ${formatDays(days)}`
}
