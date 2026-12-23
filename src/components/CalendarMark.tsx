import type { CalendarMark as Mark } from '../data/calendar'
import { formatDays } from '../data/dates'
import Icon from './Icon'

function markText({ kind, late }: Mark) {
  if (kind === 'forecast') return `прогноз, +${formatDays(late)}`
  return { 'on-time': 'встигає', plan: 'дата за планом', completed: 'завершено' }[kind]
}

export default function CalendarMark({ mark, onOpen }: { mark: Mark; onOpen: (id: string) => void }) {
  return (
    <button type="button" className={`mark mark--${mark.kind}`} aria-haspopup="dialog" onClick={() => onOpen(mark.person.id)}>
      <strong>{mark.person.name}</strong>{' '}
      <span>{mark.kind === 'completed' && <Icon name="check" size={16} />}{markText(mark)}</span>
    </button>
  )
}
