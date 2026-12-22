import { stageNames } from '../data/newcomers'

export default function TimelineLegend() {
  return (
    <div className="legend" aria-hidden="true">
      {stageNames.map((name, index) => (
        <span key={name}><i className={`legend__stage stage-${index + 1}`} />{name}</span>
      ))}
      <span><i className="legend__line legend__line--done" />Виконано</span>
      <span><i className="legend__line legend__line--lag" />Відставання</span>
      <span><i className="legend__today" />Сьогодні</span>
    </div>
  )
}
