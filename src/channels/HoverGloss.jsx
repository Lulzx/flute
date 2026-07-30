import { useState } from 'react'
import { tok } from '../lib/corpus'
import { GLOSS } from '../lib/corpus2'
import { BUDGET, tally, feasible, fmt, useRate } from '../lib/model'
import { Collapse, Seams, Strip } from '../Seams'

export default function HoverGloss() {
  const [active, setActive] = useState(null)
  const [hovers, setHovers] = useState(0)
  const [spent, setSpent] = useState(0)
  const rate = useRate()

  const enter = (part) => {
    if (active?.term === part.term) return
    const cost = tok(part.def)
    tally(cost, { wasted: true })
    setActive(part)
    setHovers((n) => n + 1)
    setSpent((n) => n + cost)
  }

  const activeCost = active ? tok(active.def) : 0
  const terms = GLOSS.parts.filter((p) => typeof p !== 'string')
  // A hover has to resolve inside a frame or it is not a hover, it is a click.
  const onContact = feasible(activeCost || 40, rate, BUDGET.frame)

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH6</span>
        <h2>Every word is a footnote</h2>
        <span className="dim push">definitions written at hover time</span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          The idea: no glossary behind this paragraph. Each definition written at the moment
          your pointer arrives — for this word, in this sentence, at your level — and
          discarded when it leaves. At a rate where a definition costs less than a repaint,
          explanation stops being a document you maintain and becomes something the text
          does on contact.
        </p>

        <Seams
          kind="bank"
          fixtures={`there is, in fact, a glossary: ${terms.length} terms with one hand-written definition each, in corpus2.js.`}
          responds="nothing. The definition for a term is the same every time, for every reader."
        >
          This channel makes the strongest claim on the page and has the weakest machinery
          behind it. The real version — a definition written for <em>this</em> sentence and{' '}
          <em>your</em> level — is precisely the part that cannot be faked with a lookup
          table, because the whole point is that the text is not reusable.
        </Seams>

        <h3 style={{ textTransform: 'none' }}>{GLOSS.title}</h3>
        <p>
          {GLOSS.parts.map((part, i) =>
            typeof part === 'string' ? (
              part
            ) : (
              <button
                key={i}
                className="glossterm"
                onMouseEnter={() => enter(part)}
                onFocus={() => enter(part)}
              >
                {part.term}
              </button>
            ),
          )}
        </p>

        <div className="preview">
          {active === null ? (
            <p className="dim">Hover any underlined term.</p>
          ) : (
            <p>
              <strong>{active.term}</strong>{' '}
              <span className="dim">· {fmt(activeCost)} tok</span>
              <br />
              {active.def}
            </p>
          )}
        </div>

        {!onContact && (
          <Collapse
            cost={activeCost || 40}
            budget={BUDGET.frame}
            becomes="Explanation goes back to being infrastructure. You pre-write the glossary once, store it, link to it, and maintain it as the text drifts away from it — which is what the underlined term in every technical document you have ever read already is."
          />
        )}
      </div>

      <Strip
        cost={activeCost}
        budget={BUDGET.frame}
        per="this definition"
        extra={
          <>
            <span className="dim">hovers {fmt(hovers)}</span>
            <span className="dim">replaced unread {fmt(spent)} tok</span>
          </>
        }
      />
    </section>
  )
}
