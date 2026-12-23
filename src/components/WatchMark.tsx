import type { Newcomer } from '../data/newcomers'
import { isWatched } from '../data/watch'
import Icon from './Icon'

/** Дзвіночок біля імені того, кого відстежують. */
export default function WatchMark({ person, onClick }: { person: Newcomer; onClick?: () => void }) {
  return isWatched(person) && (
    <span className="watch-mark" title="Ви відстежуєте" onClick={onClick}>
      <Icon name="bell" size={16} /><span className="sr-only">Ви відстежуєте</span>
    </span>
  )
}
