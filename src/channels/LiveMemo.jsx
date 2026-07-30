import { useEffect, useMemo, useRef, useState } from 'react'
import { tok } from '../lib/corpus'
import { memoText } from '../lib/corpus2'
import { tally, feasible, fmt, useRate } from '../lib/model'
import { Collapse, Seams, Strip } from '../Seams'

const drift = (v, step, lo, hi) => Math.min(hi, Math.max(lo, v + (Math.random() - 0.5) * step))

export default function LiveMemo() {
  const [m, setM] = useState({ err: 0.3, p99: 160, queue: 900, dErr: 0 })
  const [running, setRunning] = useState(true)
  const [rewrites, setRewrites] = useState(0)
  const rate = useRate()
  const prevErr = useRef(0.3)

  // The telemetry drifts; the memo is rewritten, in full, every second.
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      setM((s) => {
        const err = drift(s.err, 0.5, 0.02, 4)
        prevErr.current = s.err
        return {
          err,
          p99: drift(s.p99, 140, 90, 900),
          queue: Math.round(drift(s.queue, 2200, 100, 12000)),
          dErr: err - s.err,
        }
      })
    }, 1000)
    return () => clearInterval(t)
  }, [running])

  const paras = useMemo(() => memoText(m), [m])
  const cost = useMemo(() => paras.reduce((n, p) => n + tok(p), 0), [paras])
  // A once-per-second view has to be written in well under a second.
  const perSecond = feasible(cost, rate, 1000)

  useEffect(() => {
    tally(cost, { wasted: true })
    setRewrites((n) => n + 1)
  }, [paras, cost])

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH15</span>
        <h2>Prose as a view</h2>
        <span className="dim push">the memo that is never stale</span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          Dashboards exist because prose goes stale: someone has to sit down and write the
          status update. The idea here is a memo that is not stored anywhere — a{' '}
          <em>view</em> over telemetry, re-written from a blank page every second, changing
          its structure and its recommendations as the numbers move, not just the digits.
        </p>

        <Seams
          kind="rule"
          fixtures="a hand-written memo template with branches on each metric, and a set of recommendation clauses."
          responds="the numbers below really do drive which branches fire, so the memo restructures rather than just re-printing digits."
        >
          The telemetry is fake too, and fake in the way this page has already apologised
          for once: <code>Math.random()</code> on a one-second interval. There is no
          service. The err/p99/queue figures are a random walk chosen to make the memo
          change its mind while you watch.
        </Seams>

        <p className="dim nums" style={{ margin: '0 0 var(--line-height)' }}>
          <span className="hot">synthetic telemetry ·</span> err {m.err.toFixed(2)}% · p99{' '}
          {Math.round(m.p99)} ms · queue {m.queue.toLocaleString('en-US')}
        </p>

        <div className="preview">
          <p><strong>Status, as of right now</strong> <span className="dim nums">· edition {fmt(rewrites)}</span></p>
          {paras.map((p, i) => (
            <p key={i} style={{ marginTop: 'calc(var(--line-height) / 2)' }}>{p}</p>
          ))}
        </div>

        <div className="row" style={{ marginTop: 'var(--line-height)' }}>
          <button onClick={() => setRunning((r) => !r)}>{running ? 'freeze telemetry' : 'resume telemetry'}</button>
          <span className="dim">
            {running ? 'the memo is being re-authored once per second' : 'frozen — this is what every status doc is, permanently'}
          </span>
        </div>

        {!perSecond && (
          <Collapse
            cost={cost}
            budget={1000}
            becomes="A memo that costs more than a second cannot be a view over anything; it is a document with a timestamp. So it gets written once a week by a person, and read by people making decisions about numbers that have since moved — which is the situation the dashboard was invented to paper over."
          />
        )}
      </div>

      <Strip
        cost={cost}
        budget={1000}
        per="one edition"
        extra={<span className="dim">editions {fmt(rewrites)}</span>}
      />
    </section>
  )
}
