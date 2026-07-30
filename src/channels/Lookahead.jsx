import { useEffect, useMemo, useState } from 'react'
import { tok } from '../lib/corpus'
import { NEGOTIATION } from '../lib/corpus2'
import { BUDGET, tally, feasible, useRate } from '../lib/model'
import { Collapse, Seams, Strip } from '../Seams'

export default function Lookahead() {
  const [taken, setTaken] = useState([])
  const rate = useRate()

  const stage = taken.length
  const done = stage >= NEGOTIATION.stages.length
  const options = useMemo(() => (done ? [] : NEGOTIATION.stages[stage]), [done, stage])

  // Every candidate reply is played forward — their answer, your resulting
  // position — before you choose. The whole tree, regenerated per move.
  const cost = useMemo(
    () => options.reduce((n, o) => n + tok(o.say) + tok(o.theirs) + tok(o.then), 0),
    [options],
  )
  // Played forward before you choose means: inside the pause before you speak.
  const played = feasible(cost || 200, rate, BUDGET.turn)

  useEffect(() => {
    if (cost) tally(cost, { wasted: true })
  }, [stage, cost])

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH9</span>
        <h2>Conversation lookahead</h2>
        <span className="dim push">every reply played forward first</span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          A negotiation with the next moves pre-played. Before you choose a reply, each
          candidate has already been continued: their likely answer, and where that
          leaves you. Chess engines have worked this way for decades; conversation
          couldn't afford to, until the tree cost less than the pause before you speak.
        </p>

        <Seams
          kind="bank"
          fixtures={`one scripted negotiation, ${NEGOTIATION.stages.length} moves deep, with every reply, their answer, and the resulting position written by hand.`}
          responds="your choice advances the script."
        >
          A real lookahead searches; this one reads ahead in a story that was already
          written, which is why every branch is interesting and none of them is a dead end.
          Note also that it only ever plays one move forward — the “tree” is a row.
        </Seams>

        <p className="committed">
          {NEGOTIATION.opening}
          {taken.map((o, i) => (
            <span key={i}>
              <br />
              <span className="dim">you:</span> {o.say}
              <br />
              <span className="dim">them:</span> {o.theirs}
            </span>
          ))}
        </p>

        {done ? (
          <div className="preview">
            <p>
              <strong>{taken[taken.length - 1].then}</strong>
            </p>
            <p className="dim" style={{ marginTop: 'calc(var(--line-height) / 2)' }}>
              Nine futures were simulated for the three moves you made.
            </p>
          </div>
        ) : (
          <div className="drafts">
            {options.map((o, i) => (
              <article className="draft lookopt" key={i} onClick={() => setTaken((t) => [...t, o])}>
                <h3><span className="dim">REPLY {String(i + 1).padStart(2, '0')}</span></h3>
                <p>{o.say}</p>
                {played && (
                  <>
                    <p className="dim" style={{ marginTop: 'calc(var(--line-height) / 2)' }}>
                      ↳ they answer: {o.theirs}
                    </p>
                    <p className="accent" style={{ marginTop: 'calc(var(--line-height) / 2)' }}>
                      {o.then}
                    </p>
                  </>
                )}
              </article>
            ))}
          </div>
        )}

        {!played && (
          <Collapse
            cost={cost || 200}
            budget={BUDGET.turn}
            becomes="The consequences are gone: you can see what you might say, not where it leaves you. This is the ordinary condition of conversation, and it is why negotiation is a skill — the lookahead has to happen in your head, for free, badly."
          />
        )}

        <div className="row" style={{ marginTop: 'var(--line-height)' }}>
          <button onClick={() => setTaken([])}>restart negotiation</button>
          <span className="dim">
            {done ? 'settled — restart to walk a different line' : `move ${stage + 1} of ${NEGOTIATION.stages.length} · click a reply to make it real`}
          </span>
        </div>
      </div>

      <Strip
        cost={cost}
        budget={BUDGET.turn}
        per={`${options.length} replies, played forward`}
      />
    </section>
  )
}
