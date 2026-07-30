import { dur, feasible, fmt, ms, mtok, useRate, useSeams } from './lib/model'
import { BASELINE_TPS } from './lib/corpus'

/* What is actually behind each channel.
 *
 * Every channel on this page is a real interaction wrapped around fake
 * generation. The interaction is worth looking at; the generation is a stand-in
 * and should say so, in place, next to the thing it stands in for.
 *
 * Two kinds of machinery are in use, and the difference matters:
 *
 *   bank  — the text was written by hand and is selected. It cannot say
 *           anything that is not already in src/lib/corpus*.js, so it will
 *           not respond to input it was not written for.
 *
 *   rule  — the text is assembled at runtime by a deterministic function that
 *           reads your input: counts words, matches keywords, scores, fills
 *           slots. It genuinely responds, within the range someone anticipated.
 *
 * A real model would be neither. Saying which one you are looking at is the
 * least this page owes you. */

export function Seams({ kind, fixtures, responds, children }) {
  const on = useSeams()
  if (!on) return null

  return (
    <p className="seams">
      <span className={`seam-tag seam-${kind}`}>
        {kind === 'rule' ? 'rule-assembled' : 'hand-written'}
      </span>{' '}
      <span className="dim">
        {fixtures}
        {responds ? (
          <>
            {' '}
            <span className="seam-responds">Responds to your input:</span> {responds}
          </>
        ) : null}
        {children ? <> {children}</> : null}
      </span>
    </p>
  )
}

/* What a channel says when the arithmetic stops working.
 *
 * Every channel gates its interesting behaviour on the same test, so the
 * collapse is not scripted: it is the same division, run per channel, against
 * the budget that interaction class actually gets. */
export function Collapse({ cost, budget, becomes }) {
  const rate = useRate()
  return (
    <div className="degraded">
      <p className="nums">
        <span className="hot">over budget.</span> {fmt(cost)} tok ÷ {mtok(rate)} ={' '}
        {dur(ms(cost, rate))}, and this interaction gets {fmt(budget)} ms.
      </p>
      <p className="dim">{becomes}</p>
    </div>
  )
}

/* The cost strip every channel ends with.
 *
 * `budget` names the interaction class this channel belongs to, which is what
 * decides whether it can exist at the current rate. The verdict is arithmetic,
 * not an opinion: tokens ÷ rate, compared against the budget. */
export function Strip({ cost, budget, per, extra }) {
  const rate = useRate()
  const at = ms(cost, rate)
  const ok = feasible(cost, rate, budget)

  // Nothing selected yet: there is no pass to price, and saying "0 tok,
  // affordable" would be a verdict on a thing that has not happened.
  if (!cost) {
    return (
      <div className="strip nums">
        <span className="dim">nothing generated yet — hover or type to price a pass</span>
        {extra}
      </div>
    )
  }

  return (
    <div className="strip nums">
      <span>
        {per ?? 'this pass'} <strong>{fmt(cost)}</strong> tok
      </span>
      <span>
        @{mtok(rate)}{' '}
        <strong className={ok ? 'accent' : 'hot'}>{dur(at)}</strong>
      </span>
      {/* The baseline comparison is only informative while you are above it. */}
      {rate > BASELINE_TPS * 2 && (
        <span className="dim">
          @{mtok(BASELINE_TPS)} <strong>{dur(ms(cost, BASELINE_TPS))}</strong>
        </span>
      )}
      <span className={ok ? 'verdict-ok' : 'verdict-no'}>
        {ok ? 'affordable' : `over budget (${fmt(budget)} ms)`}
      </span>
      {extra}
    </div>
  )
}
