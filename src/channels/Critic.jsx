import { useEffect, useMemo, useState } from 'react'
import { tok } from '../lib/corpus'
import { CRITIC_DEFAULT, critique } from '../lib/corpus2'
import { BUDGET, tally, feasible, fmt, useRate } from '../lib/model'
import { Collapse, Seams, Strip } from '../Seams'

const LENSES = [
  ['CLARITY', 'clarity'],
  ['EVIDENCE', 'evidence'],
  ['COUNTERARGUMENT', 'counter'],
]

export default function Critic() {
  const [text, setText] = useState(CRITIC_DEFAULT)
  const [passes, setPasses] = useState(0)
  const rate = useRate()

  const notes = useMemo(() => critique(text), [text])
  const cost = useMemo(
    () => tok(notes.clarity) + tok(notes.evidence) + tok(notes.counter) + tok(text || 'x'),
    [notes, text],
  )

  // Three editors re-reading the whole draft is a per-keystroke operation, or
  // it is not standing commentary at all.
  const standing = feasible(cost, rate, BUDGET.beat)
  const lenses = standing ? LENSES : LENSES.slice(0, 1)

  useEffect(() => {
    tally(cost, { wasted: true })
    setPasses((n) => n + 1)
  }, [text, cost])

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH5</span>
        <h2>The standing critique</h2>
        <span className="dim push">an editor who re-reads everything</span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          Three editors — clarity, evidence, counterargument — re-read your <em>entire</em>{' '}
          draft and rewrite their commentary from scratch on every keystroke. Not a grammar
          underline: full editorial prose, thrown away the moment you type again. Review
          stops being a phase of writing and becomes a property of the page.
        </p>

        <Seams
          kind="rule"
          fixtures="a hand-written analyser, about fifty lines, plus a list of hedge words, absolutes, and stock rebuttals."
          responds="genuinely, and on every keystroke: it counts sentences and average length, finds your hedges and absolutes by name, pulls out your figures, and quotes your longest sentence back at you."
        >
          This is the most honest channel here — the commentary really is derived from what
          you typed. It is also the clearest picture of the ceiling: it can tell you that
          you hedged, never whether you were right.
        </Seams>

        <label htmlFor="critic-in">Draft <span className="dim">edit it and watch the margin</span></label>
        <textarea
          id="critic-in"
          rows={4}
          value={text}
          spellCheck="false"
          onChange={(e) => setText(e.target.value)}
        />

        <div className="drafts">
          {lenses.map(([label, key]) => (
            <article className="draft" key={key}>
              <h3><span className="dim">{label}</span></h3>
              <p>{notes[key]}</p>
            </article>
          ))}
          {!standing &&
            LENSES.slice(1).map(([label]) => (
              <article className="draft" key={label} style={{ borderStyle: 'dashed' }}>
                <h3 className="dim">{label} / not run</h3>
                <p className="dim">
                  A second and third reading of the whole draft, on every keystroke, is the
                  first thing the budget takes. One lens, or none.
                </p>
              </article>
            ))}
        </div>

        {!standing && (
          <Collapse
            cost={cost}
            budget={BUDGET.beat}
            becomes="Review goes back to being a phase. You write, you stop, you press something, you wait, you read notes about a draft you have already moved on from — which is why nobody runs the second reading, and why the counterargument is the one that never gets written."
          />
        )}
      </div>

      <Strip
        cost={cost}
        budget={BUDGET.beat}
        per={standing ? 'three readings' : 'one reading'}
        extra={<span className="dim">re-reads {fmt(passes)}</span>}
      />
    </section>
  )
}
