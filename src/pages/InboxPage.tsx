import { useEffect, useState } from 'react'
import InboxTile from '../components/InboxTile'
import OpenedNewcomer from '../components/OpenedNewcomer'
import PageHeader from '../components/PageHeader'
import type { InboxCard, InboxDecision } from '../data/inbox'
import { useInbox } from '../data/useInbox'

export default function InboxPage({ cardId }: { cardId: string | null }) {
  const { fresh, working, done, problem } = useInbox()
  const [openId, setOpenId] = useState<string | null>(null)
  const columns: { title: string; empty: string; items: { card: InboxCard; decision?: InboxDecision }[] }[] = [
    { title: 'Нові', empty: 'Нових питань немає', items: fresh.map((card) => ({ card })) },
    { title: 'В роботі', empty: 'Нічого не взято в роботу', items: working.map((decision) => ({ card: decision.card, decision })) },
    { title: 'Вирішено', empty: 'Ще нічого не вирішено', items: done.map((decision) => ({ card: decision.card, decision })) },
  ]

  useEffect(() => {
    if (cardId) document.getElementById(cardId)?.scrollIntoView({ block: 'center' })
  }, [cardId])

  return (
    <>
      <PageHeader title="Чекають рішення" />
      {problem && <p className="notice" role="alert">{problem}</p>}
      <div className="board">
        {columns.map(({ title, empty, items }) => (
          <section className="board__column" key={title} aria-label={title}>
            <h2>{title} <span>{items.length}</span></h2>
            {items.length === 0 ? <p className="board__empty">{empty}</p> : (
              <ul>
                {items.map(({ card, decision }) => (
                  <InboxTile key={card.id} card={card} decision={decision} focused={card.id === cardId} onOpen={setOpenId} />
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
      <OpenedNewcomer id={openId} onClose={() => setOpenId(null)} />
    </>
  )
}
