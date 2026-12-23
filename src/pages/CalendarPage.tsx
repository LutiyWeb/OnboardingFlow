import { useState } from 'react'
import CalendarMark from '../components/CalendarMark'
import Icon from '../components/Icon'
import OpenedNewcomer from '../components/OpenedNewcomer'
import PageHeader from '../components/PageHeader'
import { calendarMarks, monthDays, shiftMonth } from '../data/calendar'
import { formatLongDate, formatMonth, todayDate } from '../data/dates'
import { useNewcomers } from '../data/useNewcomers'

const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд']

export default function CalendarPage() {
  const { newcomers, problem } = useNewcomers()
  const today = todayDate()
  const [month, setMonth] = useState(() => shiftMonth(today, 0))
  const [openId, setOpenId] = useState<string | null>(null)
  const marks = calendarMarks(newcomers, today)
  const days = monthDays(month)
  const inMonth = (date: string) => date.slice(0, 7) === month.slice(0, 7)
  const busyDays = days.filter((date) => marks.has(date))

  return (
    <>
      <PageHeader title="Календар" subtitle="Коли співробітники завершать онбординг" />
      {problem && !openId && <p className="notice" role="alert">{problem}</p>}

      <section className="calendar" aria-labelledby="calendar-month">
        <div className="calendar__bar">
          <h2 id="calendar-month" aria-live="polite">{formatMonth(month)}</h2>
          <button type="button" className="button button--soft" onClick={() => setMonth(shiftMonth(today, 0))}>Сьогодні</button>
          <button type="button" className="icon-button calendar__prev" aria-label="Попередній місяць" onClick={() => setMonth(shiftMonth(month, -1))}>
            <Icon name="chevron" size={16} />
          </button>
          <button type="button" className="icon-button" aria-label="Наступний місяць" onClick={() => setMonth(shiftMonth(month, 1))}>
            <Icon name="chevron" size={16} />
          </button>
        </div>

        <div className="calendar__weekdays" aria-hidden="true">{weekdays.map((name) => <span key={name}>{name}</span>)}</div>
        <ol className="calendar__grid">
          {days.map((date) => (
            <li key={date} className={'calendar__day' + (inMonth(date) ? '' : ' is-outside') + (date === today ? ' is-today' : '')}
              aria-current={date === today ? 'date' : undefined}>
              <time dateTime={date}>
                <span aria-hidden="true">{Number(date.slice(8))}</span><span className="sr-only">{formatLongDate(date)}</span>
              </time>
              {marks.get(date)?.map((mark) => <CalendarMark key={mark.person.id + mark.kind} mark={mark} onOpen={setOpenId} />)}
              <div className="calendar__dots" aria-hidden="true">
                {marks.get(date)?.map((mark) => <i key={mark.person.id + mark.kind} className={`mark--${mark.kind}`} />)}
              </div>
            </li>
          ))}
        </ol>

        {/* У вузькій клітинці ім’я не вміщається: там лишаються крапки, а імена стоять списком. */}
        <ul className="calendar__agenda">
          {busyDays.map((date) => (
            <li key={date}>
              <time dateTime={date}>{formatLongDate(date)}</time>
              <div>{marks.get(date)?.map((mark) => <CalendarMark key={mark.person.id + mark.kind} mark={mark} onOpen={setOpenId} />)}</div>
            </li>
          ))}
        </ul>
        {busyDays.length === 0 && <p className="calendar__empty">Цього місяця ніхто не завершує</p>}
      </section>

      <OpenedNewcomer id={openId} onClose={() => setOpenId(null)} />
    </>
  )
}
