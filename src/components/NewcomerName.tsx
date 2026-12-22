import type { Newcomer } from '../data/newcomers'
import { positionPlans } from '../data/plans'
import type { NewcomerView } from '../data/progress'
import Icon from './Icon'

export type NewcomerRowData = { person: Newcomer; view: NewcomerView }

export default function NewcomerName({ person, view, onOpen }: NewcomerRowData & { onOpen: () => void }) {
  return (
    <>
      <div>
        <button type="button" className="row-link" aria-haspopup="dialog" onClick={onOpen}>{person.name}</button>
        {view.gaps.length > 0 && (
          <span className="gap-icon" title="Є незрозуміле" onClick={onOpen}>
            <Icon name="question" size={16} /><span className="sr-only">Є незрозуміле</span>
          </span>
        )}
      </div>
      <p>{positionPlans[person.position].title}</p>
    </>
  )
}
