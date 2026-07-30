import { useEffect, useMemo, useState } from 'react'
import { tok } from '../lib/corpus'
import { AUDIENCES, NAV_PAGES } from '../lib/corpus2'
import { BUDGET, tally, feasible, fmt, useRate } from '../lib/model'
import { Collapse, Seams, Strip } from '../Seams'

export default function Prefetch() {
  const [audience, setAudience] = useState('newcomer')
  const [open, setOpen] = useState(NAV_PAGES[0].slug)
  const [emissions, setEmissions] = useState(0)
  const rate = useRate()

  // The whole site — all six pages, for this reader — regenerated whenever
  // the reader changes. Navigation is then free: everything already exists.
  const cost = useMemo(
    () => NAV_PAGES.reduce((n, p) => n + tok(p.title) + tok(p.lead[audience]) + tok(p.body), 0),
    [audience],
  )
  useEffect(() => {
    tally(cost, { wasted: true })
    setEmissions((n) => n + 1)
  }, [audience, cost])

  const page = NAV_PAGES.find((p) => p.slug === open)
  // Re-authoring the site on a reader switch is a click-budget operation.
  const prefetched = feasible(cost, rate, BUDGET.turn)

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH8</span>
        <h2>Speculative navigation</h2>
        <span className="dim push">every destination already written</span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          The idea: a documentation site with no stored pages. All six destinations written
          in full, for <em>you specifically</em>, before you click anything — so navigation
          costs nothing and a page never loads. Change who you are and the entire site is
          re-authored before the click lands.
        </p>

        <Seams
          kind="bank"
          fixtures={`${NAV_PAGES.length} pages. Each has one shared body and ${AUDIENCES.length} hand-written opening lines, one per reader type.`}
          responds="switching reader swaps the opening line."
        >
          Note how thin the personalisation actually is: {AUDIENCES.length} sentences per
          page, and the body every reader gets is identical. The claim in the copy above is
          that the <em>whole</em> site is re-authored per reader — that is the version worth
          wanting, and it is not the version running here.
        </Seams>

        <div className="row" style={{ marginBottom: 'var(--line-height)' }}>
          <span>reader:</span>
          <div className="chips">
            {AUDIENCES.map((a) => (
              <button key={a} className="chip" aria-pressed={audience === a} onClick={() => setAudience(a)}>
                {a}
              </button>
            ))}
          </div>
        </div>

        <div className="site">
          <nav className="navlist">
            {NAV_PAGES.map((p) => (
              <button
                key={p.slug}
                className="navlink"
                aria-pressed={open === p.slug}
                onMouseEnter={() => setOpen(p.slug)}
                onFocus={() => setOpen(p.slug)}
                onClick={() => setOpen(p.slug)}
              >
                {p.title} <span className="dim nums">{fmt(tok(p.lead[audience]) + tok(p.body))}t</span>
              </button>
            ))}
          </nav>
          <article className="pageview">
            <h3 style={{ textTransform: 'none', marginTop: 0 }}>{page.title}</h3>
            <p><em>{page.lead[audience]}</em></p>
            <p>{page.body}</p>
            <p className="dim">
              {prefetched
                ? 'Written before you arrived. Zero load time, because there was nothing to load.'
                : 'At this rate this page could not have been waiting for you. You would have clicked, and then watched a skeleton.'}
            </p>
          </article>
        </div>

        {!prefetched && (
          <Collapse
            cost={cost}
            budget={BUDGET.turn}
            becomes="Speculation is the first thing a slow engine gives up. Six pages cannot be written on the chance you visit one, so the site goes back to fetching on click — and, because the wait is now yours, back to being written once for everybody rather than for you."
          />
        )}
      </div>

      <Strip
        cost={cost}
        budget={BUDGET.turn}
        per={`all ${NAV_PAGES.length} pages`}
        extra={<span className="dim">editions {fmt(emissions)}</span>}
      />
    </section>
  )
}
