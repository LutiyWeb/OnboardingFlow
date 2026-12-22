import { useInbox } from '../data/useInbox'
import { demoUser } from '../session'
import type { Page } from '../usePage'
import Brand from './Brand'
import Icon from './Icon'
import type { IconName } from './Icon'

const pages: { id: Page; title: string; icon: IconName }[] = [
  { id: 'overview', title: 'Огляд', icon: 'overview' },
  { id: 'inbox', title: 'Чекають рішення', icon: 'inbox' },
  { id: 'employees', title: 'Співробітники', icon: 'people' },
]

/** На комп’ютері меню збоку, його можна згорнути до іконок. На телефоні розділи стоять унизу екрана. */
export default function Sidebar({ page, collapsed, onToggle, onExit }: {
  page: Page; collapsed: boolean; onToggle: () => void; onExit: () => void
}) {
  const newCount = useInbox().fresh.length

  return (
    <aside className="sidebar">
      <Brand />
      <nav className="sidebar__nav" aria-label="Головне меню">
        {pages.map(({ id, title, icon }) => (
          <a key={id} href={`#${id}`} className={'nav-item' + (id === page ? ' is-active' : '')}
            aria-current={id === page ? 'page' : undefined}>
            <Icon name={icon} size={16} /><span className="nav-item__label">{title}</span>
            {id === 'inbox' && newCount > 0 && <span className="nav-item__count"><span className="sr-only">Нових: </span>{newCount}</span>}
          </a>
        ))}
      </nav>
      <button type="button" className="nav-item sidebar__toggle" onClick={onToggle}>
        <Icon name="sidebar" size={16} /><span className="nav-item__label">{collapsed ? 'Розгорнути меню' : 'Згорнути меню'}</span>
      </button>
      <div className="sidebar__footer">
        <div className="identity">
          <div><strong>{demoUser.name}</strong><small>{demoUser.email}</small></div>
        </div>
        <button type="button" className="nav-item sidebar__exit" onClick={onExit}>
          <Icon name="logout" size={16} /><span className="nav-item__label">Вийти</span>
        </button>
      </div>
    </aside>
  )
}
