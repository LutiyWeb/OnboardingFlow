import type { Newcomer } from '../data/newcomers'
import { useNewcomers } from '../data/useNewcomers'
import { canWatch, isWatched, toggleWatch } from '../data/watch'
import { demoUser } from '../session'
import Icon from './Icon'

/** Кнопка внизу панелі, поруч із головною дією. Після завершення адаптації відстежувати нічого. */
export default function WatchButton({ person }: { person: Newcomer }) {
  const { update } = useNewcomers()
  const watched = isWatched(person)
  return canWatch(person) && (
    <button type="button" className="button button--soft watch-button" aria-label="Відстежувати" aria-pressed={watched} title={watched ? 'Не відстежувати' : 'Відстежувати'}
      onClick={() => update(person.id, toggleWatch)}>
      <Icon name="bell" size={16} /><span>{watched ? 'Відстежується' : 'Відстежувати'}</span>
    </button>
  )
}

/** Підзаголовок панелі разом з іменем того, хто відстежує. Місце під підпис є завжди, щоб кнопка внизу не зсувалася під курсором. */
export function WatchSubtitle({ text, person }: { text: string; person: Newcomer | undefined }) {
  if (!person || !canWatch(person)) return text
  return <>{text} <span className={'panel__watcher' + (isWatched(person) ? '' : ' is-empty')}>Стежить: {person.watchedBy ?? demoUser.name}</span></>
}
