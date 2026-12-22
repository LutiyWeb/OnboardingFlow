import { useState } from 'react'
import NewcomerList from '../components/NewcomerList'
import NewcomerPanel from '../components/NewcomerPanel'
import PageHeader from '../components/PageHeader'
import { todayDate } from '../data/dates'
import { compareByUrgency, viewOf } from '../data/progress'
import { useNewcomers } from '../data/useNewcomers'

export default function EmployeesPage() {
  const { newcomers, problem, update } = useNewcomers()
  const [openId, setOpenId] = useState<string | null>(null)
  const today = todayDate()
  const rows = newcomers.map((person) => ({ person, view: viewOf(person, today) }))
    .sort((a, b) => compareByUrgency(a.view, b.view))
  const opened = rows.find(({ person }) => person.id === openId)

  return (
    <>
      <PageHeader title="Співробітники" />
      {problem && <p className="notice" role="alert">{problem}</p>}
      <NewcomerList rows={rows} today={today} openId={openId} onOpen={setOpenId} />
      {opened && (
        <NewcomerPanel key={opened.person.id} person={opened.person} view={opened.view} today={today} problem={problem}
          onChange={(change) => update(opened.person.id, change)}
          onClose={() => setOpenId((id) => id === opened.person.id ? null : id)} />
      )}
    </>
  )
}
