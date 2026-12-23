import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react'
import { leftText, shortDelay } from '../data/labels'
import { positionPlans } from '../data/plans'
import { searchNewcomers } from '../data/search'
import type { MatchRange } from '../data/search'
import Icon from './Icon'
import type { NewcomerRowData } from './NewcomerName'
import WatchMark from './WatchMark'

const limit = 8

/** Пошук із випадним списком. Таблиця під ним не змінюється. */
export default function EmployeeSearch({ rows, today, onOpen }: {
  rows: NewcomerRowData[]; today: string; onOpen: (id: string) => void
}) {
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const id = useId()
  const [query, setQuery] = useState('')
  // Останній непорожній запит: поки список згасає, його вміст не зникає.
  const [shownQuery, setShownQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [space, setSpace] = useState(0)

  const found = searchNewcomers(rows, shownQuery)
  const results = found.slice(0, limit)
  const optionId = (index: number) => `${id}-${index}`

  // На телефоні частину екрана займає клавіатура, тому висоту списку рахуємо від видимої області.
  useLayoutEffect(() => {
    if (!open) return
    const viewport = window.visualViewport
    const measure = () => {
      const bottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight
      setSpace(bottom - (input.current?.getBoundingClientRect().bottom ?? 0))
    }
    measure()
    viewport?.addEventListener('resize', measure)
    return () => viewport?.removeEventListener('resize', measure)
  }, [open])

  // Дотик повз поле не завжди забирає фокус, тому самого blur замало.
  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  function change(value: string) {
    const filled = value.trim() !== ''
    setQuery(value)
    setOpen(filled)
    if (!filled) return
    setShownQuery(value)
    setActive(0)
    list.current?.scrollTo(0, 0)
  }

  function choose(index: number) {
    const result = results[index]
    if (!result) return
    setOpen(false)
    onOpen(result.row.person.id)
  }

  function moveTo(index: number) {
    setActive(index)
    document.getElementById(optionId(index))?.scrollIntoView({ block: 'nearest' })
  }

  function handleKey(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing || query.trim() === '') return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) setOpen(true)
      else if (results.length > 0) moveTo((active + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (open) choose(active)
      else setOpen(true)
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      setOpen(false)
    }
  }

  const summary = found.length > 0 ? `Знайдено: ${found.length}` : 'Нікого не знайдено'

  return (
    <div className="field search" ref={root}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
      <Icon name="search" size={16} />
      <input type="text" ref={input} role="combobox" aria-label="Пошук співробітника" placeholder="Пошук співробітника"
        autoComplete="off" spellCheck={false} enterKeyHint="search" value={query}
        aria-autocomplete="list" aria-haspopup="listbox" aria-expanded={open && results.length > 0} aria-controls={`${id}-list`}
        aria-activedescendant={open && results.length > 0 ? optionId(active) : undefined}
        onChange={(event) => change(event.target.value)} onClick={() => setOpen(query.trim() !== '')} onKeyDown={handleKey} />
      {query && (
        <button type="button" className="icon-button search__clear" aria-label="Очистити пошук" title="Очистити пошук"
          onClick={() => { change(''); input.current?.focus() }}>
          <Icon name="close" size={16} />
        </button>
      )}
      {/* Натискання на список не забирає фокус із поля. */}
      <div className={'search__popup' + (open ? ' is-open' : '')} style={{ '--space': `${space}px` } as CSSProperties}
        onMouseDown={(event) => event.preventDefault()}>
        <ul role="listbox" id={`${id}-list`} aria-label="Знайдені співробітники" ref={list} hidden={results.length === 0}>
          {results.map(({ row: { person, view }, ranges }, index) => (
            <li role="option" key={person.id} id={optionId(index)} aria-selected={index === active}
              className={'search__option' + (index === active ? ' is-active' : '')}
              onMouseMove={() => setActive(index)} onClick={() => choose(index)}>
              <div className="search__name">
                <div className="search__person"><p>{highlight(person.name, ranges)}</p><WatchMark person={person} /></div>
                <p>{positionPlans[person.position].title}</p>
              </div>
              <div className="search__state">
                {view.delay > 0 && <p className="delay"><span className="sr-only">Затримка </span>{shortDelay(view)}</p>}
                <p>{leftText(view, today)}</p>
              </div>
            </li>
          ))}
        </ul>
        {results.length === 0 && <p className="search__note">Нікого не знайдено</p>}
        {found.length > limit && <p className="search__note">Ще {found.length - limit}, уточніть запит</p>}
      </div>
      <p className="sr-only" role="status">{open ? summary : ''}</p>
    </div>
  )
}

/** Збіг виділено вагою, а не кольором. */
function highlight(text: string, ranges: MatchRange[]) {
  const parts: ReactNode[] = []
  let end = 0
  for (const [from, to] of [...ranges].sort((a, b) => a[0] - b[0])) {
    if (to <= end) continue
    const start = Math.max(from, end)
    parts.push(text.slice(end, start), <b key={start}>{text.slice(start, to)}</b>)
    end = to
  }
  return [...parts, text.slice(end)]
}
