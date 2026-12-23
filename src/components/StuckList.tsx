import { formatDays } from '../data/dates'
import type { PersonView } from '../data/overview'
import { positionPlans } from '../data/plans'

// Абревіатури на кшталт «UI» лишаються великими літерами.
function lowerFirst(text: string) {
  return /^\p{Lu}\p{Ll}/u.test(text) ? text[0].toLowerCase() + text.slice(1) : text
}

/** Одне речення замість списку: усі пункти видно в картці співробітника. */
function describeOpenItems(titles: string[]) {
  if (titles.length === 0) return 'Усі пункти зроблено, етап не закрито'
  return `Лишилося ${titles.length}: ${lowerFirst(titles[0])}${titles.length > 1 ? ' та інше' : ''}`
}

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
              {current.title} <span>· {view.stages.indexOf(current) + 1} з {view.stages.length}</span>
              <p>{describeOpenItems(openItems.map((item) => item.title))}</p>
            </div>
            <div className="stuck__term">
              <div className="stuck__scale" aria-hidden="true">
                <i style={{ flexGrow: current.days }} />
                <i style={{ flexGrow: view.delay }} />
              </div>
              <p>План {formatDays(current.days)}</p>
              <span className="delay"><span className="sr-only">Затримка </span>+{formatDays(view.delay)}</span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
