import { statusLabels } from '../data/progress'
import type { Status } from '../data/progress'
import Icon from './Icon'

export default function StatusBadge({ status }: { status: Status }) {
  const delayed = status === 'delayed'
  return (
    <span className={'status' + (delayed ? ' status--attention' : '')}>
      {(delayed || status === 'completed') && <Icon name={delayed ? 'alert' : 'check'} size={14} />}
      {statusLabels[status]}
    </span>
  )
}
