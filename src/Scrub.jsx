import { useCallback, useEffect, useRef } from 'react'
import {
  RATE_MAX,
  RATE_MIN,
  mtok,
  posToRate,
  rateToPos,
  setRate,
  useRate,
} from './lib/model'

/* A number you can grab.
 *
 * The rate is the only assumption this page makes, so it is the only thing
 * you are given to hold. It is not a readout of anything — dragging it does
 * not make generation faster, it changes what the arithmetic assumes, and
 * every duration on the page follows within the frame.
 *
 * Drag across roughly 320 px to sweep the whole band, log-scaled. */
const SWEEP_PX = 320

export function Scrub({ label = true }) {
  const rate = useRate()
  const drag = useRef(null)

  const onPointerDown = (e) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, pos: rateToPos(rate) }
  }

  const onPointerMove = (e) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    setRate(posToRate(drag.current.pos + dx / SWEEP_PX))
  }

  const onPointerUp = (e) => {
    drag.current = null
    if (e.currentTarget.hasPointerCapture?.(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId)
  }

  const onKeyDown = (e) => {
    const step = e.shiftKey ? 0.08 : 0.02
    const pos = rateToPos(rate)
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') setRate(posToRate(pos + step))
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') setRate(posToRate(pos - step))
    else if (e.key === 'Home') setRate(RATE_MIN)
    else if (e.key === 'End') setRate(RATE_MAX)
    else return
    e.preventDefault()
  }

  return (
    <span className="scrub-wrap">
      <span
        className="scrub"
        role="slider"
        tabIndex={0}
        aria-label="assumed generation rate, tokens per second"
        aria-valuemin={RATE_MIN}
        aria-valuemax={RATE_MAX}
        aria-valuenow={Math.round(rate)}
        aria-valuetext={mtok(rate)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        {mtok(rate)}
      </span>
      {label && <span className="scrub-hint dim"> ↔ drag</span>}
    </span>
  )
}

/* The same variable as a full-width track, for the model panel. Some readers
 * will never think to drag a number in a sentence. */
export function RateTrack() {
  const rate = useRate()
  const pos = rateToPos(rate)
  const trackRef = useRef(null)
  const dragging = useRef(false)

  const fromEvent = useCallback((e) => {
    const box = trackRef.current?.getBoundingClientRect()
    if (!box) return
    setRate(posToRate((e.clientX - box.left) / box.width))
  }, [])

  useEffect(() => {
    const up = () => {
      dragging.current = false
    }
    window.addEventListener('pointerup', up)
    return () => window.removeEventListener('pointerup', up)
  }, [])

  // Where the interfaces we already use live, and where this page claims to.
  const marks = [
    [1_000, '1k'],
    [10_000, '10k'],
    [100_000, '100k'],
    [1_000_000, '1M'],
    [5_000_000, '5M'],
  ]

  return (
    <div className="track-wrap">
      <div
        className="track"
        ref={trackRef}
        onPointerDown={(e) => {
          dragging.current = true
          fromEvent(e)
        }}
        onPointerMove={(e) => dragging.current && fromEvent(e)}
      >
        <span className="track-fill" style={{ width: `${pos * 100}%` }} />
        <span className="track-thumb" style={{ left: `${pos * 100}%` }} />
      </div>
      <div className="track-marks dim nums" aria-hidden="true">
        {marks.map(([r, l], i) => {
          // Clamp the end labels so they sit inside the track, not half off it.
          const first = i === 0
          const last = i === marks.length - 1
          return (
            <span
              key={l}
              style={{
                left: `${rateToPos(r) * 100}%`,
                transform: first
                  ? 'translateX(0)'
                  : last
                    ? 'translateX(-100%)'
                    : 'translateX(-50%)',
              }}
            >
              {l}
            </span>
          )
        })}
      </div>
    </div>
  )
}
