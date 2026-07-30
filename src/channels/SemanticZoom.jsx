import { useEffect, useMemo, useRef, useState } from 'react'
import { ZOOM_DOC, ZOOM_LABELS, tok } from '../lib/corpus'
import { BUDGET, tally, feasible, fmt, useRate } from '../lib/model'
import { Collapse, Seams, Strip } from '../Seams'

// slider 0..120 → a continuous depth between 1 and 6
const depthOf = (v) => 1 + (v / 120) * 5

export default function SemanticZoom() {
  const [v, setV] = useState(24)
  const [rewrites, setRewrites] = useState(0)
  const rate = useRate()
  const seen = useRef(-1)

  const depth = depthOf(v)
  const tierIdx = Math.min(6, Math.max(1, Math.round(depth)))

  const body = ZOOM_DOC.levels[tierIdx - 1]
  const cost = useMemo(() => tok(body), [body])

  // A drag frame is the tightest budget on the page: one repaint.
  const live = feasible(cost, rate, BUDGET.frame)

  useEffect(() => {
    if (seen.current === v) return
    seen.current = v
    tally(cost, { wasted: true })
    setRewrites((n) => n + 1)
  }, [v, cost])

  const tier = ZOOM_LABELS[tierIdx]

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH2</span>
        <h2>Semantic zoom</h2>
        <span className="dim push">length is a control, not an outcome</span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          Drag the slider. The idea is that this is not an accordion revealing hidden text:
          at a rate where a document fits inside a repaint, each position of the handle is
          the whole thing rewritten at that level of detail. A summary stops being an
          artefact you generate and store, and becomes a camera setting.
        </p>

        <Seams
          kind="bank"
          fixtures={`${ZOOM_DOC.levels.length} complete renditions of one document, written by hand at ${ZOOM_DOC.levels.length} lengths.`}
          responds="the slider rounds to the nearest of them."
        >
          The handle moves continuously and the text does not — it steps. A rate that
          genuinely afforded this would give you every intermediate length too, and the
          honest way to show that here would be {ZOOM_DOC.levels.length} times more writing
          than anyone did.
        </Seams>

        <label htmlFor="zoom">
          Detail: <strong>{tier}</strong> <span className="dim">({depth.toFixed(2)}×)</span>
        </label>
        <input
          id="zoom"
          type="range"
          min="0"
          max="120"
          step="1"
          value={v}
          onChange={(e) => setV(Number(e.target.value))}
        />

        <h3 style={{ marginTop: 'var(--line-height)', textTransform: 'none' }}>{ZOOM_DOC.title}</h3>
        <p>{body}</p>

        {!live && (
          <Collapse
            cost={cost}
            budget={BUDGET.frame}
            becomes="A slider that rewrites on drag is the first thing to go. What survives is the control you have actually used: a length dropdown, a Summarise button, and a wait — length goes back to being an artefact you request, store, and regret."
          />
        )}
      </div>

      <Strip cost={cost} budget={BUDGET.frame} per="one rendition" extra={<span className="dim">rewrites {fmt(rewrites)}</span>} />
    </section>
  )
}
