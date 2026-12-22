import { describe } from '../data/labels'
import type { NewcomerView, StageView } from '../data/progress'

function passedShare(stage: StageView) {
  if (stage.state === 'completed' || stage.delay > 0) return 1
  return stage.state === 'current' ? stage.actualDays / stage.days : 0
}

/** Етапи пропорційні орієнтовним термінам, поточний із затримкою довший на неї. */
export default function StageBar({ startDate, view }: { startDate: string; view: NewcomerView }) {
  return (
    <div className="stage-bar" role="img" aria-label={describe(startDate, view)}>
      {view.stages.map((stage) => (
        <span className={stage.delay > 0 ? 'is-delayed' : undefined} style={{ flexGrow: stage.days + stage.delay }} key={stage.id}>
          <i style={{ width: `${passedShare(stage) * 100}%` }} />
        </span>
      ))}
    </div>
  )
}
