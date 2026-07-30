import ModelPanel from './ModelPanel'
import { Scrub } from './Scrub'
import { setSeams, useSeams, mtok, useRate } from './lib/model'
import { BASELINE_TPS } from './lib/corpus'
import Precognition from './channels/Precognition'
import SemanticZoom from './channels/SemanticZoom'
import BranchField from './channels/BranchField'
import GeneratedUI from './channels/GeneratedUI'
import Critic from './channels/Critic'
import HoverGloss from './channels/HoverGloss'
import TonePad from './channels/TonePad'
import Prefetch from './channels/Prefetch'
import Lookahead from './channels/Lookahead'
import FocusGroup from './channels/FocusGroup'
import CellTable from './channels/CellTable'
import Sculptor from './channels/Sculptor'
import BlendPad from './channels/BlendPad'
import InfiniteEssay from './channels/InfiniteEssay'
import LiveMemo from './channels/LiveMemo'
import Recap from './channels/Recap'

export default function App() {
  const seams = useSeams()
  const rate = useRate()

  return (
    <>
      <table className="header">
        <tbody>
          <tr>
            <td colSpan="2" rowSpan="2" className="width-auto">
              <h1>FLUTE</h1>
              <span className="dim">
                Sixteen interfaces that only exist above a million tokens per second
              </span>
            </td>
            <th className="width-min">Text</th>
            <td className="width-auto">written by hand, not generated</td>
          </tr>
          <tr>
            <th>Numbers</th>
            <td>arithmetic on a rate you set</td>
          </tr>
        </tbody>
      </table>

      <p className="disclosure">
        <strong>Nothing here is running a model.</strong> There is no network call on this
        page and no weights behind it. Every word you are about to read was written by
        hand into two files, or assembled from them by a rule that is also in those files.
        The interactions are real — the hovers, the drags, the per-keystroke recomputation
        all genuinely happen. What is simulated is the <em>generation</em>, and what is
        assumed is the <em>rate</em>. Both are labelled wherever they appear, and you can
        turn the labels up.
      </p>

      <ModelPanel />

      <hr />

      <p>
        Speed is usually sold as the same product arriving sooner. It isn't. Below a
        certain rate, generation is an <em>event</em>. You ask, you wait, you read, and
        the interface gets built around that wait: the spinner, the debounce, the
        regenerate button, the single answer you either accept or throw out. Above it,
        generation is closer to <em>drawing</em>. You can afford to run it on every
        keystroke, every hover, every animation frame, and on ninety-six possibilities you
        will never look at.
      </p>
      <p>
        That claim is the kind that should be testable rather than asserted, so the rate is
        yours: it is currently <Scrub />, and every channel below reads it. Each channel
        knows what its own pass costs, in estimated tokens, and reconfigures itself when
        the division stops fitting the interaction — a hover has one frame, a keystroke has
        a tenth of a second, a click has a second. Drag toward{' '}
        {mtok(BASELINE_TPS)} and watch sixteen interfaces collapse, one at a time, into the
        shapes you already recognise. That collapse is the argument. The interfaces are
        only the illustration.
      </p>

      <p className="row seams-toggle">
        <button aria-pressed={seams} onClick={() => setSeams(!seams)}>
          {seams ? 'hide the seams' : 'show the seams'}
        </button>
        <span className="dim">
          {seams
            ? 'each channel is declaring what its text actually is, and how much of it exists.'
            : 'labels hidden — the page now reads the way it would like to be believed.'}
        </span>
      </p>

      <Precognition />
      <SemanticZoom />
      <BranchField />
      <GeneratedUI />
      <Critic />
      <HoverGloss />
      <TonePad />
      <Prefetch />
      <Lookahead />
      <FocusGroup />
      <CellTable />
      <Sculptor />
      <BlendPad />
      <InfiniteEssay />
      <LiveMemo />
      <Recap />

      <h2>Notes</h2>
      <p>
        The honest summary of this page: it is a cost model with sixteen worked examples
        attached. The model is one division. Tokens are estimated from word count at a flat
        1.35 per word, which is wrong for any specific string and roughly right across
        English prose. That estimate is divided by the rate you set. Nothing is timed,
        nothing is measured, and no figure anywhere came from an engine, because there is
        no engine.
      </p>
      <p>
        The estimates are deliberately kept for text that was thrown away as well as text
        you read, because the ratio between those two is the whole thesis. An interface
        that can afford to generate ninety-six futures and show you one is not a faster
        version of an interface that generates one. It is a different kind of object, and
        the number marked <em>replaced unread</em> is what pays for it.
      </p>
      <p>
        What the page cannot show you is whether the text would be any good. Every channel
        here fakes that part, and fakes it flatteringly: a bank of hand-written answers is
        always relevant, never wrong, and never refuses. Read the collapse, not the prose.
      </p>
      <p className="dim">
        Styled with{' '}
        <a href="https://owickstrom.github.io/the-monospace-web/">The Monospace Web</a> by
        Oskar Wickström. Vite + React. Rate currently set to {mtok(rate)}.
      </p>
    </>
  )
}
