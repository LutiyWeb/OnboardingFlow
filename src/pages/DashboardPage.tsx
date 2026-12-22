import { useState } from 'react'
import FinishChart from '../components/FinishChart'
import OpenedInboxCard from '../components/InboxPanel'
import InboxTile from '../components/InboxTile'
import OpenedNewcomer from '../components/OpenedNewcomer'
import PageHeader from '../components/PageHeader'
import StuckList from '../components/StuckList'
import { formatLongDate, todayDate } from '../data/dates'
import { overviewOf } from '../data/overview'
import { useInbox } from '../data/useInbox'
import { useNewcomers } from '../data/useNewcomers'

export default function DashboardPage() {
  const { newcomers, problem } = useNewcomers()
  const inbox = useInbox()
  const [openId, setOpenId] = useState<string | null>(null)
  const [openCardId, setOpenCardId] = useState<string | null>(null)
  const today = todayDate()
  const { stuck, finishes, activeCount, completedCount, averageProgress } = overviewOf(newcomers, today)
  // Затримки вже показано у списку вище, тому тут лише інші питання.
  const waiting = inbox.fresh.filter(({ kind }) => kind !== 'delay').slice(0, 3)
  const notice = problem || inbox.problem

  return (
    <div className="dashboard">
      <PageHeader title="Огляд" subtitle={formatLongDate(today)} />
      {notice && !openId && <p className="notice" role="alert">{notice}</p>}

      <div className="dashboard__top">
        <section className="dashboard__card" aria-labelledby="stuck-title">
          <h2 id="stuck-title">Застрягли на етапі</h2>
          <StuckList people={stuck} onOpen={setOpenId} />
        </section>
        <dl className="figures">
          <div><dt>В адаптації</dt><dd>{activeCount}</dd></div>
          {averageProgress !== null && <div><dt>Середній прогрес</dt><dd>{averageProgress}%</dd></div>}
          <div><dt>Завершили</dt><dd>{completedCount}</dd></div>
        </dl>
      </div>

      <section aria-labelledby="waiting-title">
        <div className="dashboard__heading">
          <h2 id="waiting-title">Чекають рішення</h2>
          <a className="text-link" href="#inbox">Відкрити всі</a>
        </div>
        {waiting.length === 0 ? <p className="dashboard__empty">Нових запитів немає</p> : (
          <ul className="dashboard__tiles">
            {waiting.map((card) => <InboxTile key={card.id} card={card} onOpen={setOpenId} onOpenCard={setOpenCardId} />)}
          </ul>
        )}
      </section>

      <section className="dashboard__card" aria-labelledby="finish-title">
        <h2 id="finish-title">Коли завершать</h2>
        {stuck.length > 0 && <p>Для тих, хто застряг, дата можлива, якщо закрити етап сьогодні</p>}
        <FinishChart people={finishes} today={today} onOpen={setOpenId} />
      </section>

      <OpenedInboxCard id={openCardId} onClose={() => setOpenCardId(null)}
        onOpenNewcomer={(id) => { setOpenCardId(null); setOpenId(id) }} />
      <OpenedNewcomer id={openId} onClose={() => setOpenId(null)} />
    </div>
  )
}
