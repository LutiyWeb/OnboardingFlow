import { useEffect, useState } from 'react'

export type Page = 'inbox' | 'employees'

const pages: Page[] = ['inbox', 'employees']

/** Адреса `#inbox/<id>` відкриває розділ на конкретній картці. */
export const inboxCardHref = (id: string) => `#inbox/${encodeURIComponent(id)}`

function readHash() {
  const [name, id = ''] = location.hash.slice(1).split('/')
  return { page: pages.find((page) => page === name) ?? 'employees', cardId: decodeURIComponent(id) || null }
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
