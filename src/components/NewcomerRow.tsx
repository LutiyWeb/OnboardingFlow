import { formatDays, plural } from '../data/dates'
import { currentDay, currentStage, daysLeft, needsAttention, statusLabels, statusOf, totalDays } from '../data/newcomers'
import type { Newcomer } from '../data/newcomers'
import Icon from './Icon'
import OnboardingTimeline from './OnboardingTimeline'

function remaining(person: Newcomer, today: string) {
  const left = daysLeft(person, today)
  if (left < 0) return `Термін минув ${formatDays(-left)} тому`
  return left === 0 ? 'Останній день' : formatDays(left)
}

export default function NewcomerRow({ person, today }: { person: Newcomer; today: string }) {
  const status = statusOf(person, today)
  const completed = status === 'completed'
  const attention = needsAttention(status)
  const total = totalDays(person)

  return (
    <li className="newcomer">
      <div className="newcomer__name"><h2>{person.name}</h2><p>{person.position}</p></div>
      <div className="newcomer__mentor"><span className="newcomer__label">Наставник</span>{person.mentor}</div>
      <div className="newcomer__stage">
        <span className="newcomer__label">Етап</span>
        {completed ? 'Усі етапи пройдено' : currentStage(person, today).name}
        <small>{completed ? `Тривалість ${formatDays(total)}` : `День ${currentDay(person, today)} з ${total}`}</small>
      </div>
      <OnboardingTimeline person={person} today={today} />
      <div className="newcomer__left">
        {!completed && <><span className="newcomer__label">Залишилось</span>{remaining(person, today)}</>}
      </div>
      <div className="newcomer__status">
        <span className={'status' + (attention ? ' status--attention' : '')}>
          {(attention || completed) && <Icon name={attention ? 'alert' : 'check'} size={14} />}
          {statusLabels[status]}
        </span>
        {person.overdueTasks > 0 && (
          <small>{plural(person.overdueTasks, 'прострочена задача', 'прострочені задачі', 'прострочених задач')}</small>
        )}
      </div>
    </li>
  )
}
