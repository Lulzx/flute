import { useState } from 'react'
import { tok } from '../lib/corpus'
import { SCULPT } from '../lib/corpus2'
import { BUDGET, tally, feasible, fmt, useRate } from '../lib/model'
import { Collapse, Seams, Strip } from '../Seams'

export default function Sculptor() {
  const [active, setActive] = useState(null)
  const [spent, setSpent] = useState(0)
  const rate = useRate()

  const enter = (part) => {
    if (active === part) return
    const cost = part.alts.reduce((n, a) => n + tok(a), 0)
    tally(cost, { wasted: true })
    setActive(part)
    setSpent((s) => s + cost)
  }

  const cost = active ? active.alts.reduce((n, a) => n + tok(a), 0) : 0
  const pivots = SCULPT.filter((p) => p.alts)
  const held = pivots.reduce((n, p) => n + p.alts.length, 0)
  // Held behind every word means precomputed before you hover: one frame.
  const ready = feasible(cost || 60, rate, BUDGET.frame)

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH12</span>
        <h2>The word sculptor</h2>
        <span className="dim push">each word already replaced</span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          Hover a load-bearing word and see the sentence it could have been — four
          complete rewrites per word, each with the grammar, emphasis, and sometimes the
          argument adjusted to fit. Not a thesaurus: swapping “sunset” for “keep” flips
          an <em>even though</em> into a <em>precisely because</em>, and only a full
          rewrite knows that.
        </p>

        <Seams
          kind="bank"
          fixtures={`one sentence with ${pivots.length} load-bearing words, and ${held} complete rewrites written by hand behind them.`}
          responds="hovering picks a word; the alternatives behind it are always the same four."
        >
          The claim here is real and the demonstration is a single sentence deep. Every
          rewrite you can reach was written in advance by someone who knew which four
          directions were interesting — which is the one thing the interface is supposed to
          be discovering for you.
        </Seams>

        <p className="sculptline">
          {SCULPT.map((part, i) =>
            part.alts ? (
              <button
                key={i}
                className="pivot"
                aria-pressed={active === part}
                onMouseEnter={() => enter(part)}
                onFocus={() => enter(part)}
              >
                {part.t}
              </button>
            ) : (
              <span key={i}>{part.t}</span>
            ),
          )}
        </p>

        <div className="preview">
          {active === null ? (
            <p className="dim">Hover an underlined word.</p>
          ) : (
            active.alts.map((a, i) => (
              <p key={i} style={i ? { marginTop: 'calc(var(--line-height) / 2)' } : undefined}>
                <span className="dim">{String(i + 1).padStart(2, '0')}/ </span>
                {a}
              </p>
            ))
          )}
        </div>

        {!ready && (
          <Collapse
            cost={cost || 60}
            budget={BUDGET.frame}
            becomes="Nothing can be held behind a word you might not hover. Rewriting becomes select-then-ask: highlight the phrase, choose a menu item, wait, get one alternative back. You stop seeing what the sentence could have been and start seeing what you already asked for."
          />
        )}
      </div>

      <Strip
        cost={cost}
        budget={BUDGET.frame}
        per={`${active ? active.alts.length : 0} alternatives`}
        extra={<span className="dim">replaced unread {fmt(spent)} tok</span>}
      />
    </section>
  )
}
