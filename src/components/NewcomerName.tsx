import type { Newcomer } from '../data/newcomers'
import { positionPlans } from '../data/plans'
import type { NewcomerView } from '../data/progress'
import Icon from './Icon'
import WatchMark from './WatchMark'

export type NewcomerRowData = { person: Newcomer; view: NewcomerView }

export default function NewcomerName({ person, view, onOpen }: NewcomerRowData & { onOpen: () => void }) {
  return (
    <>
      <div>
        <button type="button" className="row-link" aria-haspopup="dialog" onClick={onOpen}>{person.name}</button>
        <WatchMark person={person} onClick={onOpen} />
        {view.weak.length > 0 ? (
          <span className="gap-icon gap-icon--weak" onClick={onOpen}
            title={view.weak.map((stage) => `${stage.title}: тест ${stage.record.test.correct} з ${stage.record.test.total}`).join('\n')}>
            <Icon name="question" size={16} /><span className="gap-icon__text">є прогалини</span>
          </span>
        ) : view.gaps.length > 0 && (
          <span className="gap-icon" title="Є незрозуміле" onClick={onOpen}>
            <Icon name="question" size={16} /><span className="sr-only">Є незрозуміле</span>
          </span>
        )}
      </div>
      <p>{positionPlans[person.position].title}</p>
    </>
  )
}
