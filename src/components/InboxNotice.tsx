import { useEffect, useRef } from 'react'
import { formatQuestions } from '../data/dates'
import { useInbox } from '../data/useInbox'
import { useToast } from '../toast'
import { inboxCardHref } from '../usePage'

/** Повідомляє про питання після входу й про кожне нове, що з’явилося під час роботи. */
export default function InboxNotice({ justEntered }: { justEntered: boolean }) {
  const { fresh, working, done } = useInbox()
  const toast = useToast()
  const known = useRef<Set<string> | null>(null)

  useEffect(() => {
    const seen = known.current
    known.current = new Set([...(seen ?? []), ...fresh.map(({ id }) => id),
      // Картка, яку повернули до нових, не нове питання.
      ...[...working, ...done].map(({ card }) => card.id)])
    const added = seen ? fresh.filter(({ id }) => !seen.has(id)) : justEntered ? fresh : []
    if (added.length === 0) return
    toast.show({
      type: 'info',
      title: added.length === 1 ? 'Нове питання' : `${formatQuestions(added.length)} на рішення`,
      text: added.length === 1 ? `${added[0].name}: ${added[0].text}` : undefined,
      action: { label: 'Відкрити', onClick: () => { location.hash = inboxCardHref(added[0].id) } },
    })
  }, [fresh, working, done, justEntered, toast])

  return null
}
