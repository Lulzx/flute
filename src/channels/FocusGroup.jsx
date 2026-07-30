import { useEffect, useMemo, useState } from 'react'
import { tok } from '../lib/corpus'
import { PANEL, panelReactions } from '../lib/corpus2'
import { BUDGET, tally, fmt, useRate } from '../lib/model'
import { Seams, Strip } from '../Seams'

const GLYPH = { neg: '−', mid: '·', pos: '+' }
// average tokens in one reaction, used to size the room to the budget
const PER = 16

export default function FocusGroup() {
  const [headline, setHeadline] = useState('Ship 40% faster with the new batch scheduler')
  const [rounds, setRounds] = useState(0)
  const rate = useRate()

  // How many readers a keystroke pays for. The room empties as the rate falls.
  const seats = Math.max(
    1,
    Math.min(PANEL.length, Math.floor((BUDGET.beat / 1000) * rate / PER)),
  )

  const reactions = useMemo(
    () => panelReactions(headline).slice(0, seats),
    [headline, seats],
  )
  const cost = useMemo(() => reactions.reduce((n, r) => n + tok(r.line), 0) + tok(headline || 'x'), [reactions, headline])

  // The whole panel reconvenes on every keystroke.
  useEffect(() => {
    tally(cost, { wasted: true })
    setRounds((n) => n + 1)
  }, [headline, cost])

  const score = reactions.reduce((n, r) => n + (r.band === 'pos' ? 1 : r.band === 'neg' ? -1 : 0), 0)
  const pos = reactions.filter((r) => r.band === 'pos').length
  const neg = reactions.filter((r) => r.band === 'neg').length

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH10</span>
        <h2>The synthetic focus group</h2>
        <span className="dim push">{seats} readers per keystroke</span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          Readers — skeptics, editors, buyers, engineers, scrollers, founders — each writing
          a fresh reaction to your headline on every keystroke. A focus group used to be a
          week and a mirror-glass room; at this rate it is a rendering detail. Edit the line
          and watch opinion move.
        </p>

        <Seams
          kind="rule"
          fixtures={`${PANEL.length} named readers across 6 types, each type with 3 banks of 3 sentence templates — 54 lines in all, with a slot for whichever feature of your headline got picked.`}
          responds="a hand-written scorer reads your headline for digits, direct address, question marks, clickbait words, and length, then weights that per reader type to pick a mood."
        >
          The mood really does move with your text, and the wording really is only 54
          sentences deep. Twenty-four independent readers would disagree in ways a scoring
          function cannot: here, everyone of the same type who lands in the same mood is
          drawing from the same three lines.
        </Seams>

        <label htmlFor="fg-in">
          Headline <span className="dim">try adding a number, “free”, or the word “secret”</span>
        </label>
        <input
          id="fg-in"
          value={headline}
          autoComplete="off"
          spellCheck="false"
          onChange={(e) => setHeadline(e.target.value)}
        />

        <p className="nums" style={{ margin: 'var(--line-height) 0 0' }}>
          room: <strong className={score > 4 ? 'accent' : score < -4 ? 'hot' : undefined}>
            {pos} for · {neg} against · {seats - pos - neg} shrugging
          </strong>
        </p>

        <div className="panelgrid">
          {reactions.map((r) => (
            <article key={r.name} className={`panelist ${r.band}`}>
              <h3>
                <span className={r.band === 'pos' ? 'accent' : r.band === 'neg' ? 'hot' : 'dim'}>{GLYPH[r.band]}</span>{' '}
                {r.name} <span className="dim">{r.kind}</span>
              </h3>
              <p>{r.line}</p>
            </article>
          ))}
        </div>

        {seats < PANEL.length && (
          <p className="degraded dim">
            {seats} of {PANEL.length} seats filled. The room is sized to the budget, so the
            cheaper the engine the smaller the sample — and a focus group you can only
            afford to run on one person is a thing you stop calling a focus group. At the
            bottom of the range this is one stranger's opinion, delivered with confidence.
          </p>
        )}
      </div>

      <Strip
        cost={cost}
        budget={BUDGET.beat}
        per={`${seats} reactions`}
        extra={<span className="dim">rounds {fmt(rounds)}</span>}
      />
    </section>
  )
}
