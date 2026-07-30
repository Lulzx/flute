import { useMemo, useRef, useState } from 'react'
import { tok } from '../lib/corpus'
import { blendSentence, CORNERS } from '../lib/corpus2'
import { BUDGET, tally, feasible, fmt, useRate } from '../lib/model'
import { Collapse, Seams, Strip } from '../Seams'

export default function BlendPad() {
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 })
  const [writes, setWrites] = useState(0)
  const rate = useRate()
  const padRef = useRef(null)
  const lastSentence = useRef('')

  const sentence = useMemo(() => blendSentence(pos.x, pos.y), [pos])
  const cost = tok(sentence)
  const onMove = feasible(cost, rate, BUDGET.frame)

  const move = (e) => {
    const r = padRef.current.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
    setPos({ x, y })
    const s = blendSentence(x, y)
    if (s !== lastSentence.current) {
      lastSentence.current = s
      tally(tok(s), { wasted: true })
      setWrites((n) => n + 1)
    }
  }

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH13</span>
        <h2>Ideas as a surface</h2>
        <span className="dim push">mousemove is a prompt</span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          Four concepts are pinned to the corners. Every position of your pointer is a
          sentence blending the nearest ones, weighted by distance, written on the
          mousemove event. Prompting by <em>location</em>: the space between ideas
          becomes somewhere you can stand.
        </p>

        <Seams
          kind="rule"
          fixtures={`${CORNERS.length} corner concepts, each with hand-written clause fragments, plus a blending function that weights them by distance.`}
          responds="continuously — the sentence really is assembled from your exact coordinates, and moving a few pixels changes which fragments win."
        >
          Of the two pads on this page, this is the one doing real work: no grid, no
          quantising. What it cannot do is mean anything it was not given fragments for, so
          the space is genuinely continuous and genuinely small.
        </Seams>

        <div ref={padRef} className="pad tall" onPointerMove={move}>
          <span className="pad-mark" style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}>+</span>
          <span className="pad-label" style={{ left: '1ch', top: 0 }}>{CORNERS[0].name}</span>
          <span className="pad-label" style={{ right: '1ch', top: 0 }}>{CORNERS[1].name}</span>
          <span className="pad-label" style={{ left: '1ch', bottom: 0 }}>{CORNERS[2].name}</span>
          <span className="pad-label" style={{ right: '1ch', bottom: 0 }}>{CORNERS[3].name}</span>
        </div>

        <div className="preview">
          <p>{sentence}</p>
        </div>

        {!onMove && (
          <Collapse
            cost={cost}
            budget={BUDGET.frame}
            becomes="Without a sentence per mousemove there is no surface — just four buttons and a wait. The idea that you could feel your way between concepts, rather than name the one you wanted in advance, depends entirely on the pointer being cheap."
          />
        )}
      </div>

      <Strip
        cost={cost}
        budget={BUDGET.frame}
        per="this sentence"
        extra={<span className="dim">written {fmt(writes)}</span>}
      />
    </section>
  )
}
