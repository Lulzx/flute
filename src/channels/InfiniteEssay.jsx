import { useMemo, useRef, useState } from 'react'
import { tok } from '../lib/corpus'
import { ESSAY_TITLE, essayPara } from '../lib/corpus2'
import { BUDGET, tally, feasible, fmt, useRate } from '../lib/model'
import { Collapse, Seams, Strip } from '../Seams'

// A comfortable reading pace, for comparing against the writing pace.
const READING_TPS = 5

export default function InfiniteEssay() {
  const [count, setCount] = useState(4)
  const rate = useRate()
  const boxRef = useRef(null)

  const paras = useMemo(() => Array.from({ length: count }, (_, i) => essayPara(i)), [count])
  const total = useMemo(() => paras.reduce((n, p) => n + tok(p), 0), [paras])
  const last = tok(paras[paras.length - 1])
  // Stays ahead of you only while it writes faster than you read.
  const ahead = rate > READING_TPS && feasible(last, rate, BUDGET.turn)

  // The essay is written a little ahead of wherever you are — and nowhere else.
  const onScroll = () => {
    const el = boxRef.current
    if (el.scrollTop + el.clientHeight > el.scrollHeight - el.clientHeight * 1.5 && count < 500) {
      tally(tok(essayPara(count)), { wasted: false })
      setCount((n) => n + 1)
    }
  }

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH14</span>
        <h2>The bottomless document</h2>
        <span className="dim push">written just ahead of your scroll</span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          This essay has no end and no backlog: the next paragraph is written when your
          scrollbar approaches it, and never before. You read at perhaps {READING_TPS}{' '}
          tokens a second. Everything here turns on the ratio between that number and the
          one you set — get them the wrong way round and you outscroll the author on the
          second paragraph and sit waiting at the bottom of everything.
        </p>

        <Seams
          kind="rule"
          fixtures="a small pool of hand-written paragraphs, indexed by position."
          responds="scrolling near the bottom asks for the next index."
        >
          Scroll far enough and it repeats — the pool is not infinite, only the scrollbar
          is. This is the channel where the stand-in is least like the real thing: an essay
          that never ends and never repeats is exactly what a bank of paragraphs cannot be.
        </Seams>

        <div className="scroller" ref={boxRef} onScroll={onScroll} tabIndex={0}>
          <h3 style={{ textTransform: 'none', marginTop: 0 }}>{ESSAY_TITLE}</h3>
          {paras.map((p, i) => (
            <p key={i}>
              <span className="dim nums">¶{i + 1} </span>
              {p}
            </p>
          ))}
          <p className="dim caret"> </p>
        </div>

        {!ahead && (
          <Collapse
            cost={last}
            budget={BUDGET.turn}
            becomes={`Writing has fallen behind reading — ${fmt(Math.round(rate / READING_TPS))}× is the margin you need and you no longer have it. The document goes back to being finite and written in advance, which is the only reason "read more" buttons and pagination exist.`}
          />
        )}
      </div>

      <Strip
        cost={last}
        budget={BUDGET.turn}
        per="next paragraph"
        extra={
          <>
            <span className="dim">paragraphs {fmt(count)}</span>
            <span className="dim">essay so far {fmt(total)} tok</span>
          </>
        }
      />
    </section>
  )
}
