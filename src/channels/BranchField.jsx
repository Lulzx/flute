import { useEffect, useMemo, useState } from 'react'
import { STEM, branches, tok } from '../lib/corpus'
import { BUDGET, tally, fmt, useRate } from '../lib/model'
import { Seams, Strip } from '../Seams'

const N = 96

// Measured, not guessed: the mean cost of a continuation in this corpus. The
// field width is derived from this, so it has to be the real number.
const PER = (() => {
  const sample = branches(1, 0, 24)
  return sample.reduce((n, f) => n + tok(f), 0) / sample.length
})()

export default function BranchField() {
  const [sentence, setSentence] = useState(STEM)
  const [seed, setSeed] = useState(1)
  const [hover, setHover] = useState(null)
  const [committed, setCommitted] = useState([])
  const rate = useRate()

  // This is the channel where the rate is legible as a *quantity*. The copy
  // promises the field is respun "before your finger leaves the mouse", so the
  // budget is a keystroke's worth of time, not a click's. Drag the rate down
  // and watch 96 futures become the one-at-a-time interface you already have.
  const afforded = Math.max(1, Math.min(N, Math.floor((BUDGET.beat / 1000) * rate / PER)))

  const stage = committed.length
  const futures = useMemo(() => branches(seed, stage, afforded), [seed, stage, afforded])
  const cost = useMemo(() => futures.reduce((n, f) => n + tok(f), 0), [futures])

  useEffect(() => {
    tally(cost, { wasted: true })
  }, [seed, cost])

  const commit = (i) => {
    setCommitted((c) => [...c, futures[i]])
    setSentence((s) => `${s} ${futures[i]}`)
    setSeed((x) => x + 1)
    setHover(null)
  }

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH3</span>
        <h2>Branch field</h2>
        <span className="dim push">
          {fmt(afforded)} {afforded === 1 ? 'future' : 'futures'}, all live
        </span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          Every square is a complete, different continuation of the sentence — not a ranked
          list you page through, but the whole neighbourhood held open at once. Hover to
          read one. Click to take it, and the field is rewritten from the new position
          before your finger leaves the mouse.
        </p>

        <Seams
          kind="rule"
          fixtures="five narrative stages, each with three slots of eight hand-written fragments — 512 possible sentences per stage, recombined by a seeded hash."
          responds="clicking advances the stage, so a walked path reads as one story."
        >
          The field is genuinely computed, and genuinely thins with the rate: its width is{' '}
          {BUDGET.beat} ms of generation at {fmt(Math.round(rate))} tok/s, divided by the{' '}
          {PER.toFixed(1)} tokens an average branch costs in this corpus. That is the one
          number on this page you can watch the argument happen inside of.
        </Seams>

        <p className="committed">
          {committed.length === 0 ? (
            <>{sentence} <span className="dim">…</span></>
          ) : (
            <>
              {STEM}{' '}
              {committed.map((c, i) => (
                <span key={i} className={i === committed.length - 1 ? 'new' : undefined}>{c} </span>
              ))}
            </>
          )}
        </p>

        <div className="field" role="group" aria-label="parallel continuations">
          {futures.map((f, i) => (
            <button
              key={i}
              className={`cell${hover === i ? ' warm' : ''}`}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onClick={() => commit(i)}
              title={f}
              aria-label={f}
            >
              {hover === i ? '#' : '·'}
            </button>
          ))}
        </div>

        <div className="preview">
          {hover === null ? (
            <p className="dim">Hover a square.</p>
          ) : (
            <p>
              <span className="dim">{String(hover + 1).padStart(2, '0')}/ </span>
              …{sentence.split(' ').slice(-4).join(' ')} <strong>{futures[hover]}</strong>
            </p>
          )}
        </div>

        <div className="row" style={{ marginTop: 'var(--line-height)' }}>
          <button onClick={() => setSeed((x) => x + 1)}>respin field</button>
          <button
            onClick={() => {
              setSentence(STEM)
              setCommitted([])
              setSeed(1)
            }}
          >
            reset
          </button>
        </div>

        {afforded < N && (
          <p className="degraded dim">
            {afforded === 1
              ? 'One continuation. No field, no neighbourhood, no hovering to compare — the interface can afford a single guess and a Regenerate button, which is the interface you already have.'
              : `${afforded} of ${N}. The neighbourhood is being rationed: at this rate a click buys ${afforded} futures, so the rest are never written and you choose from what fits the budget rather than from what exists.`}
          </p>
        )}
      </div>

      <Strip
        cost={cost}
        budget={BUDGET.beat}
        per={`${fmt(afforded)} branches`}
        extra={<span className="dim">generation {fmt(seed)}</span>}
      />
    </section>
  )
}
