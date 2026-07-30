import { useEffect, useMemo, useRef, useState } from 'react'
import { tok } from '../lib/corpus'
import { TONE_GRID, TONE_SUBJECT, TONE_X, TONE_Y } from '../lib/corpus2'
import { BUDGET, tally, feasible, fmt, useRate } from '../lib/model'
import { Collapse, Seams, Strip } from '../Seams'

export default function TonePad() {
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 })
  const [rewrites, setRewrites] = useState(0)
  const rate = useRate()
  const padRef = useRef(null)
  const dragging = useRef(false)

  const xi = Math.min(2, Math.floor(pos.x * 3))
  const yi = Math.min(2, Math.floor(pos.y * 3))
  const body = TONE_GRID[yi][xi]
  const cost = useMemo(() => tok(body), [body])

  // Each pointer position is the whole message, rewritten at that coordinate.
  const seen = useRef('')
  useEffect(() => {
    const key = `${xi},${yi}`
    if (seen.current === key) return
    seen.current = key
    tally(cost, { wasted: true })
    setRewrites((n) => n + 1)
  }, [xi, yi, cost])

  const onDrag = feasible(cost, rate, BUDGET.frame)

  const move = (e) => {
    const r = padRef.current.getBoundingClientRect()
    setPos({
      x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
    })
  }

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH7</span>
        <h2>Tone is a coordinate</h2>
        <span className="dim push">drag through voice-space</span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          The message — {TONE_SUBJECT} — is fixed. Its <em>voice</em> is the position of
          your pointer: formality left to right, warmth top to bottom. Every drag frame is
          a complete rewrite at that coordinate, not a template with adjectives swapped.
          “Make it friendlier” stops being a request and becomes a direction.
        </p>

        <Seams
          kind="bank"
          fixtures={`a ${TONE_GRID.length}×${TONE_GRID[0].length} grid — ${TONE_GRID.length * TONE_GRID[0].length} complete rewrites of one message, written by hand.`}
          responds="the pad quantises your pointer into whichever of the nine cells it is over."
        >
          The coordinate readout under the pad moves smoothly and the text jumps in nine
          steps, which is the tell. A real version would be continuous — that is the entire
          claim of “tone is a coordinate”, and nine samples is a claim about a grid.
        </Seams>

        <div
          ref={padRef}
          className="pad"
          onPointerDown={(e) => { dragging.current = true; padRef.current.setPointerCapture(e.pointerId); move(e) }}
          onPointerMove={(e) => dragging.current && move(e)}
          onPointerUp={() => { dragging.current = false }}
        >
          <span className="pad-mark" style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}>+</span>
          <span className="pad-label" style={{ left: '1ch', top: 0 }}>blunt·casual</span>
          <span className="pad-label" style={{ right: '1ch', top: 0 }}>blunt·formal</span>
          <span className="pad-label" style={{ left: '1ch', bottom: 0 }}>warm·casual</span>
          <span className="pad-label" style={{ right: '1ch', bottom: 0 }}>warm·formal</span>
        </div>

        <p className="dim nums" style={{ margin: `0 0 calc(var(--line-height) / 2)` }}>
          voice: {TONE_Y[yi]} · {TONE_X[xi]} ({pos.x.toFixed(2)}, {pos.y.toFixed(2)})
        </p>

        <div className="preview">
          <p>{body}</p>
        </div>

        {!onDrag && (
          <Collapse
            cost={cost}
            budget={BUDGET.frame}
            becomes="Voice stops being a place you can stand and goes back to being a request you file. You pick “more formal” from a menu, wait, read what came back, and decide whether to spend another wait on “but warmer” — which is why nobody explores tone, they just accept the second draft."
          />
        )}
      </div>

      <Strip
        cost={cost}
        budget={BUDGET.frame}
        per="one rewrite"
        extra={<span className="dim">rewrites {fmt(rewrites)}</span>}
      />
    </section>
  )
}
