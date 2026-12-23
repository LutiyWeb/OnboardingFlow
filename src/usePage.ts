import { useEffect, useState } from 'react'

export type Page = 'overview' | 'inbox' | 'employees' | 'calendar'

const pages: Page[] = ['overview', 'inbox', 'employees', 'calendar']

/** Адреса `#inbox/<id>` відкриває розділ на конкретній картці. */
export const inboxCardHref = (id: string) => `#inbox/${encodeURIComponent(id)}`

/** Таблиця лише з тими, кого відстежує керівник. */
export const watchedHref = '#employees/mine'

function readHash() {
  const [name, id = ''] = location.hash.slice(1).split('/')
  return { page: pages.find((page) => page === name) ?? 'overview', cardId: decodeURIComponent(id) || null, onlyWatched: location.hash === watchedHref }
}

/** Сторінка живе в адресі, тому працюють «Назад» і перезавантаження. */
export function usePage() {
  const [route, setRoute] = useState(readHash)

  useEffect(() => {
    const sync = () => setRoute(readHash())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  return route
}
