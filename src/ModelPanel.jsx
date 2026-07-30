import { RateTrack, Scrub } from './Scrub'
import {
  BUDGET,
  TOKENS_PER_WORD,
  dur,
  fmt,
  ms,
  mtok,
  useModel,
} from './lib/model'
import { BASELINE_TPS } from './lib/corpus'

/* The instrument panel, with the instrument taken out.
 *
 * The previous version of this component drew a live-looking gauge and a
 * burst sparkline over a random walk, under a header announcing a fleet of
 * eight B300s. None of that existed. What follows is the actual model: one
 * assumption you set, one constant, and a division. */

// A worked example, so the arithmetic is on the page rather than behind it.
const SAMPLE = 300

export default function ModelPanel() {
  const m = useModel()
  const waste = m.estimated ? (m.wasted / m.estimated) * 100 : 0
  const perFrame = Math.floor((BUDGET.frame / 1000) * m.rate)

  // Which interaction classes can afford a 300-token pass at this rate.
  const classes = [
    ['per mousemove or drag frame', BUDGET.frame],
    ['per keystroke', BUDGET.beat],
    ['per click', BUDGET.turn],
  ]
  const cost300 = ms(SAMPLE, m.rate)

  return (
    <section className="model">
      <div className="row model-head">
        <div>
          <p className="model-label dim">the one assumption on this page</p>
          <p className="meter-num nums">
            <Scrub label={false} />
          </p>
          <p className="dim">
            tokens per second — <strong>assumed</strong>, not measured. Drag the number,
            or the track below.
          </p>
        </div>
        <div className="push model-tally" style={{ textAlign: 'right' }}>
          <p className="nums">
            <strong>{fmt(m.estimated)}</strong> tok <span className="dim">estimated</span>
          </p>
          <p className="nums dim">
            of which <span className="hot">{fmt(m.wasted)}</span> was replaced before you
            read it
          </p>
          <p className="nums dim">
            {fmt(m.passes)} recomputations, {fmt(waste)}% discarded
          </p>
        </div>
      </div>

      <RateTrack />

      <p className="derivation nums">
        <span className="dim">how every duration below is produced: </span>
        words × {TOKENS_PER_WORD} = tokens ÷ <span className="accent">{fmt(m.rate)}</span>{' '}
        = ms
      </p>

      <table>
        <thead>
          <tr>
            <th className="width-auto">Modelled cost of a {SAMPLE}-token pass</th>
            <th className="width-min">at {mtok(BASELINE_TPS)}</th>
            <th className="width-min">at {mtok(m.rate)}</th>
          </tr>
        </thead>
        <tbody className="nums">
          <tr>
            <td>tokens inside one {BUDGET.frame} ms frame</td>
            <td>{fmt((BUDGET.frame / 1000) * BASELINE_TPS)}</td>
            <td>{fmt(perFrame)}</td>
          </tr>
          <tr>
            <td>one {SAMPLE}-token answer</td>
            <td>{dur(ms(SAMPLE, BASELINE_TPS))}</td>
            <td>{dur(cost300)}</td>
          </tr>
          <tr>
            <td>96 of them, in parallel</td>
            <td>{dur(ms(SAMPLE * 96, BASELINE_TPS))}</td>
            <td>{dur(ms(SAMPLE * 96, m.rate))}</td>
          </tr>
          {classes.map(([what, budget]) => (
            <tr key={what}>
              <td className="dim">…so a pass {what} is</td>
              <td>
                {ms(SAMPLE, BASELINE_TPS) <= budget ? (
                  <span className="accent">affordable</span>
                ) : (
                  <span className="hot">out of reach</span>
                )}
              </td>
              <td>
                {cost300 <= budget ? (
                  <span className="accent">affordable</span>
                ) : (
                  <span className="hot">out of reach</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="dim caveat">
        Three things in that table are guesses, and it is worth knowing which.
        The {TOKENS_PER_WORD} tokens-per-word constant is a rough English-prose
        average and is wrong for code and punctuation. The {BUDGET.frame}/
        {BUDGET.beat}/{BUDGET.turn} ms budgets are conventional interaction-design
        thresholds, not something timed here. And the rate is whatever you have just
        dragged it to. Only the division is solid.
      </p>
    </section>
  )
}
