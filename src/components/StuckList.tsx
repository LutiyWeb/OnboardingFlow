import { formatDays } from '../data/dates'
import type { PersonView } from '../data/overview'
import { positionPlans } from '../data/plans'

export default function StuckList({ people, onOpen }: { people: PersonView[]; onOpen: (id: string) => void }) {
  if (people.length === 0) return <p className="dashboard__empty">Ніхто не застряг, усі йдуть за планом</p>

  return (
    <ul className="stuck">
      {people.map(({ person, view }) => {
        const { current } = view
        if (!current) return null
        const openItems = current.items.filter((item) => !current.record.doneItems.includes(item.id))
        return (
          <li className="stuck__row" key={person.id}>
            <div className="stuck__person">
              <h3>
                <button type="button" className="row-button" aria-haspopup="dialog" onClick={() => onOpen(person.id)}>
                  {person.name}
                </button>
              </h3>
              <p>{positionPlans[person.position].title}</p>
            </div>
            <div className="stuck__stage">
              <strong>{current.title}</strong>
              <p>Етап {view.stages.indexOf(current) + 1} з {view.stages.length}, веде {current.record.responsible}</p>
              {openItems.length > 0 && (
                <>
                  <p className="stuck__open">Ще не зроблено</p>
                  <ul>{openItems.map((item) => <li key={item.id}>{item.title}</li>)}</ul>
                </>
              )}
            </div>
            <div className="stuck__delay">
              <strong>Затримка {formatDays(view.delay)}</strong>
              <p>День {current.actualDays} замість {current.days}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
