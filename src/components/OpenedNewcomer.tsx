import { todayDate } from '../data/dates'
import { viewOf } from '../data/progress'
import { useNewcomers } from '../data/useNewcomers'
import NewcomerPanel from './NewcomerPanel'

/** Картка новачка поверх поточного екрана. */
export default function OpenedNewcomer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { newcomers, problem, update } = useNewcomers()
  const today = todayDate()
  const person = newcomers.find((item) => item.id === id)
  return person ? (
    <NewcomerPanel key={person.id} person={person} view={viewOf(person, today)} today={today} problem={problem}
      onChange={(change) => update(person.id, change)} onClose={onClose} />
  ) : null
}
