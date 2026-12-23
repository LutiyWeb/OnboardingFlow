import { useState } from 'react'
import EmployeeSearch from '../components/EmployeeSearch'
import NewcomerForm from '../components/NewcomerForm'
import NewcomerList from '../components/NewcomerList'
import NewcomerPanel from '../components/NewcomerPanel'
import PageHeader from '../components/PageHeader'
import { todayDate } from '../data/dates'
import { compareByUrgency, viewOf } from '../data/progress'
import { useNewcomers } from '../data/useNewcomers'
import { useToast } from '../toast'

export default function EmployeesPage() {
  const { newcomers, problem, update, add } = useNewcomers()
  const [openId, setOpenId] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const toast = useToast()
  const today = todayDate()
  const rows = newcomers.map((person) => ({ person, view: viewOf(person, today) }))
    .sort((a, b) => compareByUrgency(a.view, b.view))
  const opened = rows.find(({ person }) => person.id === openId)

  return (
    <>
      <PageHeader title="Співробітники"
        action={
          <>
            <EmployeeSearch rows={rows} today={today} onOpen={setOpenId} />
            <button type="button" className="button button--primary" onClick={() => setAdding(true)}>Додати новачка</button>
          </>
        } />
      {problem && <p className="notice" role="alert">{problem}</p>}
      <NewcomerList rows={rows} today={today} openId={openId} onOpen={setOpenId} />
      {adding && (
        <NewcomerForm today={today} onClose={() => setAdding(false)}
          onAdd={(person) => {
            add(person)
            toast.show({
              type: 'success', title: 'Новачка додано', text: person.name,
              action: { label: 'Відкрити картку', onClick: () => { setAdding(false); setOpenId(person.id) } },
            })
          }} />
      )}
      {opened && (
        <NewcomerPanel key={opened.person.id} person={opened.person} view={opened.view} today={today} problem={problem}
          onChange={(change) => update(opened.person.id, change)}
          onClose={() => setOpenId((id) => id === opened.person.id ? null : id)} />
      )}
    </>
  )
}
