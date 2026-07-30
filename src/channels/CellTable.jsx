import { useEffect, useMemo, useState } from 'react'
import { tok } from '../lib/corpus'
import { TABLE_COLS, TABLE_ROWS } from '../lib/corpus2'
import { BUDGET, tally, feasible, fmt, useRate } from '../lib/model'
import { Collapse, Seams, Strip } from '../Seams'

export default function CellTable() {
  const [cols, setCols] = useState(['pitch', 'wart'])
  const [editions, setEditions] = useState(0)
  const rate = useRate()

  const active = TABLE_COLS.filter((c) => cols.includes(c.key))
  const cost = useMemo(
    () => TABLE_ROWS.reduce((n, r) => n + active.reduce((m, c) => m + tok(r[c.key]), 0), 0),
    [active],
  )

  // Toggling a question re-answers it for every row, in one frame.
  useEffect(() => {
    tally(cost, { wasted: true })
    setEditions((n) => n + 1)
  }, [cols, cost])

  const toggle = (key) =>
    setCols((c) => (c.includes(key) ? c.filter((k) => k !== key) : [...c, key]))

  const cells = TABLE_ROWS.length * active.length
  // "Before the checkbox finishes depressing" is a click-budget promise.
  const instant = feasible(cost, rate, BUDGET.turn)

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH11</span>
        <h2>Every cell is an answer</h2>
        <span className="dim push">columns are questions</span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          A table where the rows are subjects and the columns are <em>questions</em>. Add a
          column and it is answered for every row before the checkbox finishes depressing —{' '}
          {TABLE_ROWS.length} researched answers, written in parallel. At a kilotoken a
          second this is a week of intern time; up here it is a click.
        </p>

        <Seams
          kind="bank"
          fixtures={`a fixed grid: ${TABLE_ROWS.length} subjects × ${TABLE_COLS.length} questions = ${TABLE_ROWS.length * TABLE_COLS.length} answers, all written by hand in advance.`}
          responds="toggling a column shows or hides a pre-written column."
        >
          The interaction being demonstrated is <em>adding a question nobody anticipated</em>
          , and that is the one thing this cannot do — there is no field to type a new
          column into, because a bank has no answer for a question it was not asked.
        </Seams>

        <div className="row" style={{ marginBottom: 'var(--line-height)' }}>
          <span>ask each language:</span>
          <div className="chips">
            {TABLE_COLS.map((c) => (
              <button key={c.key} className="chip" aria-pressed={cols.includes(c.key)} onClick={() => toggle(c.key)}>
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {active.length === 0 ? (
          <p className="dim">No questions asked, no cells generated. The table does not exist right now.</p>
        ) : (
          <table className="celltable">
            <thead>
              <tr>
                <th></th>
                {active.map((c) => <th key={c.key}>{c.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {TABLE_ROWS.map((r) => (
                <tr key={r.name}>
                  <th>{r.name}</th>
                  {active.map((c) => <td key={c.key}>{r[c.key]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {!instant && (
          <Collapse
            cost={cost}
            budget={BUDGET.turn}
            becomes="A column stops being a question you ask and becomes a job you queue. Tick the box, wait, come back — and because each column now has a price, you stop adding the speculative ones, which were the columns worth having."
          />
        )}
      </div>

      <Strip
        cost={cost}
        budget={BUDGET.turn}
        per={`${cells} cells`}
        extra={<span className="dim">editions {fmt(editions)}</span>}
      />
    </section>
  )
}
