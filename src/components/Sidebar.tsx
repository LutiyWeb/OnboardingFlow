import { demoUser } from '../session'
import Brand from './Brand'
import Icon from './Icon'

export default function Sidebar({ onExit }: { onExit: () => void }) {
  return (
    <aside className="sidebar">
      <Brand />
      <nav className="sidebar__nav" aria-label="Головне меню">
        <button type="button" className="nav-item is-active" aria-current="page">
          <Icon name="people" size={19} /><span>Співробітники</span>
        </button>
      </nav>
      <div className="sidebar__footer">
        <div className="identity">
          <span className="identity__avatar" aria-hidden="true">{demoUser.name.charAt(0)}</span>
          <div><strong>{demoUser.name}</strong><small>{demoUser.email}</small></div>
        </div>
        <button type="button" className="icon-button" aria-label="Вийти" title="Вийти" onClick={onExit}>
          <Icon name="logout" size={18} />
        </button>
      </div>
    </aside>
  )
}
