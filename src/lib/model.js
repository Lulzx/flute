import { useSyncExternalStore } from 'react'

/* This module is a model, not a meter.
 *
 * Nothing on this page generates text. Every word you will read was either
 * written by hand into src/lib/corpus*.js or assembled by a deterministic
 * rule in the same files. There is no network call, no weights, no engine.
 *
 * What this module does is arithmetic. It counts the words in the text a
 * channel just put on screen, estimates how many tokens that would have been,
 * and divides by a rate that *you* choose. Every duration printed anywhere in
 * this page is that division and nothing else. The rate is an assumption you
 * are steering, not a measurement anyone took.
 *
 * The honest reading of any number here: "if generation ran this fast, this
 * interaction would cost about this much." */

export const RATE_MIN = 1_000
export const RATE_MAX = 5_000_000
export const RATE_DEFAULT = 2_400_000

/* The one unverified constant in the model. Real tokenisers vary with
 * punctuation, casing and code; 1.35 tokens per word is a rough average for
 * English prose and is wrong in both directions for any specific string. */
export const TOKENS_PER_WORD = 1.35

export const tok = (s) =>
  Math.max(1, Math.round(s.trim().split(/\s+/).length * TOKENS_PER_WORD))

/* Perceptual budgets, in milliseconds. These are the thresholds that decide
 * whether an interaction can exist at a given rate. They are conventional
 * numbers from interaction research, not something measured here. */
export const BUDGET = {
  frame: 16.7, // must land within one repaint: hover, drag, mousemove
  beat: 100, // feels instantaneous: per keystroke
  turn: 1000, // still a conversation: per click
}

/* Wall-clock cost of n tokens at a given rate, in milliseconds. */
export const ms = (tokens, tps) => (tokens / tps) * 1000

/* The question every channel asks: can this interaction afford to exist?
 * A channel that fails this reconfigures itself into the shape you already
 * recognise — debounce, one guess, a spinner, a stream. */
export const feasible = (tokens, tps, budgetMs = BUDGET.beat) =>
  ms(tokens, tps) <= budgetMs

const state = {
  rate: RATE_DEFAULT,
  estimated: 0, // tokens the model says these words would have cost
  wasted: 0, // of which: put on screen and replaced before anyone read it
  passes: 0, // times a channel recomputed
  seams: true, // show each channel's actual machinery
}
const subs = new Set()

let dirty = true
const notify = () => {
  dirty = true
  subs.forEach((f) => f())
}

/* Counts what a channel just rendered. Nothing was emitted, spent, or
 * charged — the name is `tally` because all it does is add up an estimate. */
export const tally = (tokens, { wasted = false } = {}) => {
  state.estimated += tokens
  state.passes += 1
  if (wasted) state.wasted += tokens
  notify()
}

export const setRate = (r) => {
  state.rate = Math.max(RATE_MIN, Math.min(RATE_MAX, r))
  notify()
}

export const setSeams = (on) => {
  state.seams = on
  notify()
}

const subscribe = (f) => {
  subs.add(f)
  return () => subs.delete(f)
}

let snap = { ...state }

export const useModel = () =>
  useSyncExternalStore(subscribe, () => {
    if (dirty) {
      snap = { ...state }
      dirty = false
    }
    return snap
  })

export const useRate = () => useModel().rate
export const useSeams = () => useModel().seams

export const fmt = (n) => Math.round(n).toLocaleString('en-US')

export const mtok = (r) =>
  r >= 1_000_000
    ? `${(r / 1_000_000).toFixed(2)} MTok/s`
    : `${Math.round(r / 1_000).toLocaleString('en-US')} kTok/s`

export const dur = (milli) =>
  milli < 1
    ? `${(milli * 1000).toFixed(0)} µs`
    : milli < 1000
      ? `${milli.toFixed(milli < 10 ? 2 : 0)} ms`
      : `${(milli / 1000).toFixed(1)} s`

/* Rate lives on a log scale: the interesting range spans three and a half
 * orders of magnitude, and the shape of the collapse is what matters. */
const L_MIN = Math.log(RATE_MIN)
const L_MAX = Math.log(RATE_MAX)

export const rateToPos = (r) => (Math.log(r) - L_MIN) / (L_MAX - L_MIN)
export const posToRate = (p) =>
  Math.exp(L_MIN + Math.max(0, Math.min(1, p)) * (L_MAX - L_MIN))
