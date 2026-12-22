import { delayText } from '../data/progress'
import type { Status } from '../data/progress'
import { leftText, shortDelay } from '../data/labels'
import NewcomerName from './NewcomerName'
import type { NewcomerRowData } from './NewcomerName'
import StageBar from './StageBar'

const groups: { title: string; statuses: Status[] }[] = [
  { title: 'Потребують уваги', statuses: ['delayed'] },
  { title: 'За планом', statuses: ['first-day', 'on-track'] },
  { title: 'Завершили', statuses: ['completed'] },
]

export default function NewcomerList({ rows, today, openId, onOpen }: {
  rows: NewcomerRowData[]; today: string; openId: string | null; onOpen: (id: string) => void
}) {
  return (
    <div className="surface list">
      {groups.map(({ title, statuses }) => {
        const members = rows.filter(({ view }) => statuses.includes(view.status))
        return members.length > 0 && (
          <section key={title}>
            <h2 className="list__group">{title} <span>{members.length}</span></h2>
            <ul>
              {members.map(({ person, view }) => (
                <li className={'list__row' + (person.id === openId ? ' is-open' : '')} key={person.id}>
                  <div className="list__name"><NewcomerName person={person} view={view} onOpen={() => onOpen(person.id)} /></div>
                  <div className="list__stage">
                    {view.current
                      ? <><span>{view.current.title}</span><span> · {view.stages.indexOf(view.current) + 1} з {view.stages.length}</span></>
                      : <span>Усі етапи пройдено</span>}
                  </div>
                  <div className="list__bar"><StageBar startDate={person.startDate} view={view} /></div>
                  <div className="list__left">{leftText(view, today)}</div>
                  <div className="list__delay delay" title={delayText(view) || undefined}>{shortDelay(view)}</div>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
