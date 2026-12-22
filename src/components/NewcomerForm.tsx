import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { addDays, daysBetween, formatDate, formatDays, formatLongDate, isDate } from '../data/dates'
import { defaultMentors, mentors } from '../data/mentors'
import { createNewcomer } from '../data/newcomers'
import type { Newcomer } from '../data/newcomers'
import { positionPlans } from '../data/plans'
import type { PositionId } from '../data/plans'
import { viewOf } from '../data/progress'
import { useToastsInside } from '../toast'
import DateButton from './DateButton'
import Icon from './Icon'

const positions = Object.keys(positionPlans) as PositionId[]

export default function NewcomerForm({ today, onAdd, onClose }: {
  today: string; onAdd: (person: Newcomer) => void; onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const [name, setName] = useState('')
  const [position, setPosition] = useState<PositionId | ''>('')
  const [startDate, setStartDate] = useState(today)
  const [responsible, setResponsible] = useState<string[]>([])
  const [checked, setChecked] = useState(false)
  const [closing, setClosing] = useState(false)
  const close = () => setClosing(true)

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
    // showModal ставить фокус на хрестик, а заповнення починається з імені.
    form.current?.querySelector('input')?.focus()
  }, [])
  useToastsInside(dialog)

  // Як і в картки новачка: форма спершу виїжджає, а потім закривається й повертає фокус.
  useEffect(() => {
    const panel = dialog.current
    if (!closing || !panel) return
    void Promise.allSettled(panel.getAnimations().map((animation) => animation.finished)).then(() => panel.close())
  }, [closing])

  const validDate = isDate(startDate) && Math.abs(daysBetween(today, startDate)) <= 365
  const errors = {
    name: name.trim() ? '' : 'Вкажіть ім’я та прізвище',
    position: position ? '' : 'Виберіть позицію',
    startDate: validDate ? '' : 'Вкажіть дату в межах року від сьогодні',
  }
  const plan = position && validDate ? planOf(position, startDate) : null
  const finishDate = position && validDate
    ? viewOf(createNewcomer({ name, position, startDate, responsible }), today).finishDate : null

  function choosePosition(value: PositionId | '') {
    setPosition(value)
    setResponsible(value ? defaultMentors[value] : [])
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (closing) return
    if (!position || Object.values(errors).some(Boolean) || responsible.some((value) => !value.trim())) {
      setChecked(true)
      // Помилки з'являються після рендеру, тоді ж фокус іде на перше поле з помилкою.
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    onAdd(createNewcomer({ name, position, startDate, responsible }))
    close()
  }

  const errorOf = (key: keyof typeof errors) => checked ? errors[key] : ''
  const describe = (key: keyof typeof errors) => ({
    'aria-invalid': errorOf(key) !== '', 'aria-describedby': errorOf(key) ? `new-${key}-error` : undefined,
  })
  const errorText = (key: keyof typeof errors) => errorOf(key) &&
    <span className="field__error" id={`new-${key}-error`}>{errorOf(key)}</span>

  return (
    <dialog className={'panel' + (closing ? ' is-closing' : '')} ref={dialog} aria-labelledby="new-title" onClose={onClose}
      onCancel={(event) => { event.preventDefault(); close() }}>
      <div className="panel__inner">
        <header className="panel__header">
          <h2 id="new-title">Новий співробітник</h2>
          <button type="button" className="icon-button" aria-label="Закрити" title="Закрити" onClick={close}>
            <Icon name="close" size={16} />
          </button>
        </header>
        <form className="panel__body" ref={form} onSubmit={submit} noValidate>
          <label className="field">Ім’я та прізвище
            <input value={name} maxLength={80} autoComplete="off" required {...describe('name')}
              onChange={(event) => setName(event.target.value)} />
            {errorText('name')}
          </label>
          <div className="new-newcomer__pair">
            <label className="field">Позиція
              <select value={position} required {...describe('position')}
                onChange={(event) => choosePosition(event.target.value as PositionId | '')}>
                <option value="" disabled>Виберіть</option>
                {positions.map((id) => <option key={id} value={id}>{positionPlans[id].title}</option>)}
              </select>
              {errorText('position')}
            </label>
            <div className="field"><span id="new-start-label">Дата старту</span>
              <DateButton className="date-button--field" value={startDate} min={addDays(today, -365)} max={addDays(today, 365)}
                labelId="new-start-label" errorId={errorOf('startDate') ? 'new-startDate-error' : undefined} onChange={setStartDate} />
              {errorText('startDate')}
            </div>
          </div>

          <section className="new-newcomer__plan" aria-labelledby="new-plan-title">
            <h3 id="new-plan-title">План адаптації</h3>
            {plan && finishDate ? (
              <>
                <p>Орієнтовний фініш {formatLongDate(finishDate)}, разом {formatDays(plan.totalDays)}</p>
                <ol>
                  {plan.stages.map((stage, index) => {
                    const missing = checked && !responsible[index]?.trim()
                    return (
                      <li key={stage.id}>
                        <div>
                          <strong>{index + 1}. {stage.title}</strong>
                          <p>{formatDate(stage.from)} – {formatDate(stage.to)}, {formatDays(stage.days)}</p>
                        </div>
                        <label className="field">Відповідальний
                          <input value={responsible[index] ?? ''} list="mentors" maxLength={80} autoComplete="off" required
                            aria-invalid={missing} aria-describedby={missing ? `new-mentor-${index}-error` : undefined}
                            onChange={(event) => setResponsible((list) => list.map((item, i) => i === index ? event.target.value : item))} />
                          {missing && <span className="field__error" id={`new-mentor-${index}-error`}>Вкажіть, хто веде етап</span>}
                        </label>
                      </li>
                    )
                  })}
                </ol>
                <datalist id="mentors">{mentors.map((mentor) => <option key={mentor} value={mentor} />)}</datalist>
              </>
            ) : <p>{position ? 'Вкажіть дату старту, щоб побачити план' : 'Виберіть позицію, і тут з’являться етапи, терміни й відповідальні'}</p>}
          </section>

          <div className="actions">
            <button type="submit" className="button button--primary">Додати</button>
            <button type="button" className="button button--outline" onClick={close}>Скасувати</button>
          </div>
        </form>
      </div>
    </dialog>
  )
}

/** Дати етапів, якщо кожен триватиме стільки, скільки заплановано. */
function planOf(position: PositionId, startDate: string) {
  let totalDays = 0
  const stages = positionPlans[position].stages.map((stage) => {
    const from = addDays(startDate, totalDays)
    totalDays += stage.days
    return { ...stage, from, to: addDays(startDate, totalDays - 1) }
  })
  return { stages, totalDays }
}
