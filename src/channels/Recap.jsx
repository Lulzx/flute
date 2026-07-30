import { useEffect, useMemo, useRef, useState } from 'react'
import { tok } from '../lib/corpus'
import { recapText } from '../lib/corpus2'
import { tally, feasible, fmt, useModel } from '../lib/model'
import { Collapse, Seams, Strip } from '../Seams'

export default function Recap() {
  const { estimated, wasted, passes: tallies, rate } = useModel()
  const [passes, setPasses] = useState(0)
  const [tick, setTick] = useState(0)
  const t0 = useRef(performance.now())

  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 1000)
    return () => clearInterval(t)
  }, [])

  const seconds = (performance.now() - t0.current) / 1000
  const paras = useMemo(
    () => recapText({ estimated, wasted, tallies, rate, seconds, passes }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tick],
  )
  const cost = useMemo(() => paras.reduce((n, p) => n + tok(p), 0), [paras])
  // "Forever current" means the rewrite fits inside its own refresh interval.
  const current = feasible(cost, rate, 1000)

  // The recap counts itself, on the same estimate as everything else.
  useEffect(() => {
    tally(cost, { wasted: true })
    setPasses((n) => n + 1)
  }, [paras, cost])

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH16</span>
        <h2>Total recap</h2>
        <span className="dim push">the session narrating itself</span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          The last interface is pointed at the other fifteen. This is a running account of
          your whole session — everything typed, hovered, scrolled, and replaced above —
          rewritten as prose once a second, forever current. “What just happened” stops
          being a question you ask and becomes a document that already exists.
        </p>

        <Seams
          kind="rule"
          fixtures="a four-paragraph template with slots, plus a list of books to measure your token estimate against."
          responds="every figure in it is the real running tally from this page: recomputations, estimated tokens, how much was replaced before you read it, and the rate you have set."
        >
          The numbers are honest and the sentences around them are not written by anything.
          A recap worth having would notice <em>what</em> you did — that you kept retyping
          the headline, that you never scrolled the essay — and that requires reading the
          session rather than counting it.
        </Seams>

        <div className="preview">
          {paras.map((p, i) => (
            <p key={i} style={i ? { marginTop: 'calc(var(--line-height) / 2)' } : undefined}>{p}</p>
          ))}
        </div>

        {!current && (
          <Collapse
            cost={cost}
            budget={1000}
            becomes="The account of your session costs more than the second it is supposed to cover, so it can no longer keep up with you. It becomes a thing you request when you have already forgotten what you did — a summary, arriving after the fact, about a session that has moved on."
          />
        )}
      </div>

      <Strip
        cost={cost}
        budget={1000}
        per="this recap"
        extra={<span className="dim">rewrites {fmt(passes)}</span>}
      />
    </section>
  )
}
