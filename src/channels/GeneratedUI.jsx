import { useEffect, useMemo, useRef, useState } from 'react'
import { pickSchema, SCHEMAS, tok } from '../lib/corpus'
import { BUDGET, tally, feasible, fmt, mtok, useRate } from '../lib/model'
import { Collapse, Seams, Strip } from '../Seams'

const schemaCost = (s) =>
  tok(s.name) + s.fields.reduce((n, f) => n + tok(f.label) + (f.opts ? f.opts.reduce((m, o) => m + tok(o), 0) : 2), 0) + 12

export default function GeneratedUI() {
  const [text, setText] = useState('help me focus for an hour')
  const [live, setLive] = useState(false)
  const [frames, setFrames] = useState(0)
  const [values, setValues] = useState({})
  const rate = useRate()

  const schema = useMemo(() => pickSchema(text), [text])
  const cost = useMemo(() => schemaCost(schema), [schema])

  // The panel is emitted, not rendered from a component that a human wrote.
  useEffect(() => {
    tally(cost, { wasted: true })
    setValues(Object.fromEntries(schema.fields.map((f) => [f.label, f.val])))
  }, [schema, cost])

  // Live mode: re-emit the entire interface once per animation frame.
  const raf = useRef(0)
  useEffect(() => {
    if (!live) return
    let last = 0
    const step = (t) => {
      if (t - last > 15) {
        last = t
        tally(cost, { wasted: true })
        setFrames((n) => n + 1)
      }
      raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf.current)
  }, [live, cost])

  const set = (k, v) => setValues((s) => ({ ...s, [k]: v }))
  const perFrame = Math.floor((BUDGET.frame / 1000) * rate)
  // Emitted per keystroke is the claim; per frame is the flex.
  const perKeystroke = feasible(cost, rate, BUDGET.beat)
  const perFrameOk = feasible(cost, rate, BUDGET.frame)

  return (
    <section className="ch">
      <div className="ch-head">
        <span className="ch-tag">CH4</span>
        <h2>The interface is the output</h2>
        <span className="dim push">no screen was designed for this</span>
      </div>

      <div className="ch-body">
        <p className="ch-note">
          Below the field is not a chat reply describing a tool. It is the tool, emitted as
          markup on every keystroke. At {mtok(rate)} a full interface costs less than a
          repaint, so “generate a UI” stops being a feature with a loading state and becomes
          the render loop.
        </p>

        <Seams
          kind="rule"
          fixtures={`${SCHEMAS.length} hand-written panel schemas — fields, ranges, option lists — plus a keyword matcher and a fallback.`}
          responds="your text is matched to a schema, and numbers in it (amounts, durations) are pulled out and used to seed the field values."
        >
          The controls are real React, driven by data. What is faked is the part that
          matters most: a schema nobody wrote in advance. Ask for something outside the{' '}
          {SCHEMAS.length} and you get the fallback, whereas the whole promise is that there
          is no fallback because there was never a fixed set.
        </Seams>

        <label htmlFor="gen-in">
          What do you need? <span className="dim">try: split 240 six ways · nonstop to tokyo, business · a moody teal palette · 45 min leg workout</span>
        </label>
        <input
          id="gen-in"
          value={text}
          autoComplete="off"
          spellCheck="false"
          onChange={(e) => setText(e.target.value)}
        />

        <div className="gen">
          <div className="row">
            <strong>{schema.name}</strong>
            <span className="dim push nums">
              {live ? `frame ${fmt(frames)} · re-emitted` : 'emitted on last keystroke'}
            </span>
          </div>

          {schema.fields.map((f) => (
            <div key={f.label} style={{ marginTop: 'var(--line-height)' }}>
              {f.t === 'range' && (
                <>
                  <label htmlFor={f.label}>
                    {f.label} <span className="dim nums">{values[f.label]}{f.unit}</span>
                  </label>
                  <input
                    id={f.label}
                    type="range"
                    min={f.min}
                    max={f.max}
                    step={f.step}
                    value={values[f.label] ?? f.val}
                    onChange={(e) => set(f.label, Number(e.target.value))}
                  />
                </>
              )}
              {f.t === 'chips' && (
                <>
                  <label>{f.label}</label>
                  <div className="chips">
                    {f.opts.map((o) => (
                      <button
                        key={o}
                        className="chip"
                        aria-pressed={values[f.label] === o}
                        onClick={() => set(f.label, o)}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {f.t === 'check' && (
                <label>
                  <input
                    type="checkbox"
                    checked={!!values[f.label]}
                    onChange={(e) => set(f.label, e.target.checked)}
                  />{' '}
                  {f.label}
                </label>
              )}
              {f.t === 'text' && (
                <>
                  <label htmlFor={f.label}>{f.label}</label>
                  <input
                    id={f.label}
                    value={values[f.label] ?? f.val}
                    onChange={(e) => set(f.label, e.target.value)}
                  />
                </>
              )}
            </div>
          ))}

          <div style={{ marginTop: 'var(--line-height)' }}>
            <button>{schema.action}</button>
          </div>
        </div>

        <div className="row" style={{ marginTop: 'var(--line-height)' }}>
          <button disabled={!perFrameOk} onClick={() => setLive((l) => !l)}>
            {live ? 'stop re-emitting' : 're-emit every frame'}
          </button>
          <span className="dim">
            {!perFrameOk
              ? `a frame buys ${fmt(perFrame)} tokens and this panel is ${fmt(cost)} — not even once`
              : live
                ? 'the panel is being written from scratch 60 times a second'
                : `one frame buys ${fmt(perFrame)} tokens, about ${Math.floor(perFrame / cost)} copies of this panel`}
          </span>
        </div>

        {!perKeystroke && (
          <Collapse
            cost={cost}
            budget={BUDGET.beat}
            becomes="The interface stops being the output and goes back to being the container. You get a chat reply describing a tool someone else will build, or a fixed form that was designed for the average of everyone who ever asked — which is what a form is."
          />
        )}
      </div>

      <Strip
        cost={cost}
        budget={BUDGET.beat}
        per="whole panel"
        extra={<span className="dim">frames {fmt(frames)}</span>}
      />
    </section>
  )
}
