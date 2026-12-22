import NewcomerRow from '../components/NewcomerRow'
import PageHeader from '../components/PageHeader'
import TimelineLegend from '../components/TimelineLegend'
import { plural, todayDate } from '../data/dates'
import { needsAttention, newcomers, sortByUrgency, statusOf } from '../data/newcomers'

export default function EmployeesPage() {
  const today = todayDate()
  const attention = newcomers.filter((person) => needsAttention(statusOf(person, today))).length
  const summary = `${plural(newcomers.length, 'новачок', 'новачки', 'новачків')}, ` +
    (attention ? `${plural(attention, 'потребує', 'потребують', 'потребують')} уваги` : 'усі йдуть за планом')

  return (
    <>
      <PageHeader title="Співробітники" subtitle={summary} />
      <TimelineLegend />
      <section className="surface newcomers" aria-label="Новачки на адаптації">
        <div className="newcomers__head" aria-hidden="true">
          <span>Новачок</span><span>Наставник</span><span>Етап</span><span>Адаптація</span><span>Залишилось</span><span>Статус</span>
        </div>
        <ul>
          {sortByUrgency(newcomers, today).map((person) => <NewcomerRow person={person} today={today} key={person.id} />)}
        </ul>
      </section>
    </>
  )
}
