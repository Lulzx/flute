# FLUTE

Sixteen interfaces that only exist above a million tokens per second.

**Nothing in this project runs a model.** There is no network call, no API key,
no weights. Every word on the page was written by hand into `src/lib/corpus.js`
and `src/lib/corpus2.js`, or assembled from those files by a deterministic rule
that also lives in them. The interactions are real; the generation is a stand-in.

What the page actually is: a cost model with sixteen worked examples attached.
The model is one division —

```
words × 1.35 = tokens ÷ rate = milliseconds
```

— and the rate is not measured, it is **set by the reader**. Drag the number in
the header, or the track under it. Every duration, every verdict, and several of
the interfaces themselves recompute from whatever you drag it to.

## The argument

Each channel declares which interaction class it belongs to, and each class gets
a perceptual budget:

| Class | Budget | Because |
|---|---|---|
| per mousemove / drag frame | 16.7 ms | it has to land inside one repaint |
| per keystroke | 100 ms | past this it stops feeling instantaneous |
| per click | 1000 ms | past this it stops being a conversation |

A channel then asks one question — does my pass fit my budget at this rate? — and
reconfigures itself when the answer turns out to be no. Drag the rate down and
the collapse is not scripted: the branch field thins from 96 futures to one, the
focus group empties its chairs, the tone pad stops responding to the pointer, the
critique drops from three readings to one, and speculative navigation goes back
to fetching on click. The shapes it collapses into are the ones you already use
every day, which is the point.

## Show the seams

The page ships with a **show the seams** toggle, on by default. With it on, every
channel declares what its text actually is:

- **hand-written** — selected from a fixed bank. It cannot say anything nobody
  wrote, so it will not respond to input it was not written for.
- **rule-assembled** — built at runtime by a function that reads your input:
  counts words, matches keywords, scores, fills slots. It genuinely responds,
  within a range someone anticipated.

Roughly half the channels are each. The disclosure also gives real fixture
counts, and names the specific thing the stand-in cannot do — which is usually
the exact capability the channel is arguing for. CH6 claimed there was no
glossary behind its paragraph; there is a glossary, and saying so turned out to
be more interesting than the claim was.

## What it can't show you

Whether the text would be any good. Every channel fakes that part, and fakes it
flatteringly: a bank of hand-written answers is always relevant, never wrong, and
never refuses. Read the collapse, not the prose.

## Channels

| | Channel | The thing that costs too much at 1 kTok/s | Machinery |
|---|---|---|---|
| CH1 | Precognitive drafting | Three complete answers regenerated on every keystroke, all discarded on the next one | bank |
| CH2 | Semantic zoom | A document rewritten at a new level of detail on every drag frame | bank |
| CH3 | Branch field | 96 parallel continuations held open at once, respun the moment you commit to one | rule |
| CH4 | The interface is the output | A working UI emitted as markup per keystroke, optionally per animation frame | rule |
| CH5 | The standing critique | Three editors re-reading the whole draft and rewriting their commentary per keystroke | rule |
| CH6 | Every word is a footnote | A contextual definition written at hover time, discarded on leave | bank |
| CH7 | Tone is a coordinate | The same message fully rewritten at every position of a 2D formality × warmth pad | bank |
| CH8 | Speculative navigation | All six pages of a docs site authored for the current reader before any click | bank |
| CH9 | Conversation lookahead | Every candidate reply played two turns forward before you choose one | bank |
| CH10 | The synthetic focus group | 24 personas each writing a fresh reaction to your headline per keystroke | rule |
| CH11 | Every cell is an answer | A table whose columns are questions, answered for all rows the moment one is added | bank |
| CH12 | The word sculptor | Four complete sentence rewrites held ready behind every load-bearing word | bank |
| CH13 | Ideas as a surface | A sentence blending four corner concepts, written per mousemove | rule |
| CH14 | The bottomless document | An essay generated a paragraph ahead of your scrollbar, indefinitely | rule |
| CH15 | Prose as a view | A status memo re-authored from live telemetry every second | rule |
| CH16 | Total recap | The session narrating itself, rewritten continuously, counted like everything else | rule |

CH15's telemetry is also synthetic — `Math.random()` on a one-second interval,
labelled as such on the page.

## Run

```sh
npm install
npm run dev
```

## Layout

```
src/
  lib/model.js    the rate, the token estimate, the budgets, the division
  lib/corpus.js   question bank, zoom renditions, branch pools, UI schemas (CH1..CH4)
  lib/corpus2.js  critics, glossary, tone grid, personas, generators (CH5..CH16)
  Scrub.jsx       the rate as a draggable number, and as a track
  ModelPanel.jsx  the model with its own arithmetic printed
  Seams.jsx       per-channel disclosure, cost strip, collapse notice
  channels/       CH1..CH16
  demo.css        overrides on top of the-monospace-web
```

Styled with [The Monospace Web](https://owickstrom.github.io/the-monospace-web/)
by Oskar Wickström (MIT). Built with Vite and React.
