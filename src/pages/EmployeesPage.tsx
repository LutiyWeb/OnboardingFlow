import { useState } from 'react'
import NewcomerPanel from '../components/NewcomerPanel'
import NewcomerRow from '../components/NewcomerRow'
import { TimelineLegend } from '../components/OnboardingTimeline'
import PageHeader from '../components/PageHeader'
import { plural, todayDate } from '../data/dates'
import { createDemoNewcomers } from '../data/newcomers'
import { compareByUrgency, viewOf } from '../data/progress'

export default function EmployeesPage() {
  const [newcomers, setNewcomers] = useState(() => createDemoNewcomers(todayDate()))
  const [openId, setOpenId] = useState<string | null>(null)
  const today = todayDate()
  const rows = newcomers.map((person) => ({ person, view: viewOf(person, today) }))
    .sort((a, b) => compareByUrgency(a.view, b.view))
  const opened = rows.find(({ person }) => person.id === openId)
  const delayed = rows.filter(({ view }) => view.status === 'delayed').length
  const summary = `${plural(rows.length, 'новачок', 'новачки', 'новачків')}, ` +
    (delayed ? `${plural(delayed, 'затримується', 'затримуються', 'затримуються')} на своєму етапі` : 'затримок немає')

  return (
    <>
      <PageHeader title="Співробітники" subtitle={summary} />
      <TimelineLegend />
      <section className="surface newcomers" aria-label="Новачки на адаптації">
        <div className="newcomers__head" aria-hidden="true">
          <span>Новачок</span><span>Поточний етап</span><span>Адаптація</span><span>Відповідальний</span><span>Статус</span>
        </div>
        <ul>
          {rows.map(({ person, view }) => (
            <NewcomerRow person={person} view={view} key={person.id} onOpen={() => setOpenId(person.id)} />
          ))}
        </ul>
      </section>
      {opened && (
        <NewcomerPanel key={opened.person.id} person={opened.person} view={opened.view} today={today}
          onChange={(change) => setNewcomers((people) => people.map((person) => person.id === opened.person.id ? change(person) : person))} onClose={() => setOpenId((id) => id === opened.person.id ? null : id)} />
      )}
    </>
  )
}
