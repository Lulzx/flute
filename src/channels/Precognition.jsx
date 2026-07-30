import { useEffect, useMemo, useRef, useState } from 'react'
import { QUESTIONS, tok } from '../lib/corpus'
import { BUDGET, TOKENS_PER_WORD, tally, dur, feasible, fmt, ms, useRate } from '../lib/model'
import { Seams, Strip } from '../Seams'

const rank = (text) => {
  const t = text.trim().toLowerCase()
  if (!t) return QUESTIONS.slice(0, 3)
  const words = t.split(/\s+/).filter(Boolean)
  const starts = QUESTIONS.filter((q) => q.q.startsWith(t))
  const loose = QUESTIONS
    .map((q) => {
      const qws = q.q.split(' ')
      const s = words.reduce((n, w) => {
        if (q.q.includes(w)) return n + w.length
        if (w.length > 2 && qws.some((x) => x.startsWith(w.slice(0, 3)))) return n + 2
        return n
      }, 0)
      return { q, s }
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.q)
  const out = []
  for (const q of [...starts, ...loose]) if (!out.includes(q)) out.push(q)
  return out.slice(0, 3)
}

export default function Precognition() {
  const [text, setText] = useState('')
  const [passes, setPasses] = useState(0)
  const [thrown, setThrown] = useState(0)
  const rate = useRate()

  const drafts = useMemo(() => rank(text), [text])
  const cost = useMemo(() => drafts.reduce((n, d) => n + tok(d.a) + tok(d.q), 0), [drafts])

  // Not a toggle any more. Three answers per keystroke is affordable or it
  // isn't, and the rate you set decides which — same test every channel runs.
  const fast = feasible(cost, rate, BUDGET.beat)

  useEffect(() => {
    if (!fast) return
    tally(cost, { wasted: true })
    setPasses((n) => n + 1)
    setThrown((n) => n + cost)
  }, [text, fast, cost])

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH1</span>
        <h2>Precognitive drafting</h2>
        <span className="dim push">answers before the question</span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          The field below is not a prompt box. It is a <em>filter over answers that already exist</em>.
          At a rate where three full answers fit inside a keystroke, there is no reason to
          wait for you to finish asking: the interface answers the questions you might be
          typing, all of them, and throws the lot away when you press the next key.
        </p>

        <Seams
          kind="bank"
          fixtures={`${QUESTIONS.length} question-and-answer pairs, written by hand.`}
          responds="your prefix is matched against them, first by literal prefix and then by a loose word-overlap score, and the top three are shown."
        >
          Type something outside the bank and it has nothing to say, which is exactly the
          failure a real model would not have.
        </Seams>

        <label htmlFor="pre-in">
          Start typing a question. <span className="dim">try "how do i", "why is", "should i"</span>
        </label>
        <input
          id="pre-in"
          value={text}
          autoComplete="off"
          spellCheck="false"
          placeholder="how do i…"
          onChange={(e) => setText(e.target.value)}
        />

        {fast ? <FastDrafts drafts={drafts} /> : <SlowDraft draft={drafts[0]} rate={rate} />}

        <p className="dim" style={{ maxWidth: '74ch' }}>
          {fast
            ? `Currently: regenerate all three, every keystroke. ${dur(ms(cost, rate))} a pass, inside the ${BUDGET.beat} ms a keystroke gets.`
            : `Currently: wait for a pause, commit to one guess, stream it. A full pass is ${dur(ms(cost, rate))} — past the ${BUDGET.beat} ms budget, so the interface stops speculating and starts apologising. Drag the rate up to undo this.`}
        </p>
      </div>

      <Strip
        cost={cost}
        budget={BUDGET.beat}
        per="three answers"
        extra={
          <>
            <span className="dim">pass {fmt(passes)}</span>
            <span className="dim">replaced unread {fmt(thrown)} tok</span>
          </>
        }
      />
    </section>
  )
}

function FastDrafts({ drafts }) {
  return (
    <div className="drafts">
      {drafts.map((d, i) => (
        <article className="draft" key={d.q}>
          <h3>
            <span className="dim">{String(i + 1).padStart(2, '0')} </span>
            {d.q}?
          </h3>
          <p>{d.a}</p>
        </article>
      ))}
      {drafts.length === 0 && <p className="dim">No candidate question matches that prefix.</p>}
    </div>
  )
}

/* What the same interaction has to become once a full pass no longer fits in
   a keystroke: wait for a pause, pick one candidate, stream it in.

   The stream is played out at the rate you set, so this is the one place on
   the page where the model is dramatised in real time rather than printed. */
function SlowDraft({ draft, rate }) {
  const [shown, setShown] = useState('')
  const [state, setState] = useState('idle')
  const raf = useRef(0)

  useEffect(() => {
    cancelAnimationFrame(raf.current)
    setShown('')
    if (!draft) return
    setState('waiting')
    const t = setTimeout(() => {
      setState('streaming')
      tally(tok(draft.a))
      const full = draft.a
      // characters per second implied by the assumed rate
      const cps = (rate / TOKENS_PER_WORD) * 5.2
      const t0 = performance.now()
      const step = () => {
        const n = Math.floor(((performance.now() - t0) / 1000) * cps)
        setShown(full.slice(0, n))
        if (n < full.length) raf.current = requestAnimationFrame(step)
        else setState('done')
      }
      raf.current = requestAnimationFrame(step)
    }, 450)
    return () => {
      clearTimeout(t)
      cancelAnimationFrame(raf.current)
    }
  }, [draft, rate])

  if (!draft) return <p className="dim">No candidate question matches that prefix.</p>

  return (
    <div className="drafts">
      <article className="draft">
        <h3>
          <span className="dim">01 </span>
          {draft.q}?
        </h3>
        <p className={state === 'streaming' ? 'caret' : undefined}>
          {state === 'waiting' ? <span className="dim">waiting for you to stop typing…</span> : shown}
        </p>
      </article>
      <article className="draft" style={{ borderStyle: 'dashed' }}>
        <h3 className="dim">02 / not attempted</h3>
        <p className="dim">
          A second candidate would add {dur(ms(tok(draft.a), rate))} to every keystroke. At
          this rate the interface cannot afford to be wrong, so it commits to one guess and
          hides the others.
        </p>
      </article>
      <article className="draft" style={{ borderStyle: 'dashed' }}>
        <h3 className="dim">03 / not generated</h3>
        <p className="dim">
          Everything you recognise as "AI product feel" (the debounce, the spinner, the
          single answer, the regenerate button) is a workaround for this line item.
        </p>
      </article>
    </div>
  )
}
