// Data + deterministic generators for CH5..CH16.

// deterministic integer mixer — same seed, same output
const mix = (x) => {
  x = (x ^ 61) ^ (x >>> 16)
  x = (x + (x << 3)) | 0
  x = x ^ (x >>> 4)
  x = Math.imul(x, 0x27d4eb2d)
  x = x ^ (x >>> 15)
  return x >>> 0
}

const strSeed = (s) => {
  let h = 7
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  return h >>> 0
}

const pick = (arr, seed) => arr[mix(seed) % arr.length]

const list = (xs) =>
  xs.length === 1 ? `“${xs[0]}”` : xs.map((x) => `“${x}”`).slice(0, -1).join(', ') + ` and “${xs[xs.length - 1]}”`

/* ── CH5 ─────────────────────────────────────────────────────────────────
   Three editors who re-read the entire draft on every keystroke. */

export const CRITIC_DEFAULT = `Our deploy process is maybe a bit slow. Everyone agrees the pipeline could obviously be faster, and it is clearly the tests. We should probably just delete the flaky ones and ship more often.`

const HEDGES = new Set(['maybe', 'perhaps', 'probably', 'quite', 'somewhat', 'arguably', 'fairly', 'rather', 'just', 'might', 'could', 'possibly', 'seems', 'basically', 'roughly', 'sort', 'kind', 'bit'])
const ABSOLUTES = new Set(['everyone', 'always', 'never', 'obviously', 'clearly', 'all', 'nobody', 'definitely', 'certainly', 'undoubtedly', 'every', 'none'])

const REBUTTALS = [
  'the same evidence supports the opposite conclusion if the baseline is wrong.',
  'this may have held last quarter; nothing here says it still does.',
  'it assumes the constraint is technical when it is probably organisational.',
  'whoever pays the cost of being wrong is not the person making the claim.',
  'a single counterexample collapses it, and counterexamples are cheap.',
]

export const critique = (raw) => {
  const text = raw.trim()
  if (!text)
    return {
      clarity: 'Nothing to read yet. The margin is waiting.',
      evidence: 'No claims made, so none checked.',
      counter: 'Nothing to argue with, which is its own kind of safety.',
    }
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean)
  const words = text.split(/\s+/).filter(Boolean)
  const wl = words.map((w) => w.toLowerCase().replace(/[^a-z']/g, ''))
  const hedges = [...new Set(wl.filter((w) => HEDGES.has(w)))]
  const abs = [...new Set(wl.filter((w) => ABSOLUTES.has(w)))]
  const nums = text.match(/\d+(?:\.\d+)?%?/g) ?? []
  const avg = Math.round(words.length / sentences.length)
  const longest = sentences.reduce((a, b) => (b.split(/\s+/).length > a.split(/\s+/).length ? b : a))
  const head = longest.split(/\s+/).slice(0, 14).join(' ')

  const clarity =
    `${sentences.length} sentence${sentences.length === 1 ? '' : 's'}, averaging ${avg} words. ` +
    (hedges.length
      ? `The hedging is doing a lot of work here — ${list(hedges)}. Cut ${hedges.length > 2 ? 'most of them' : hedges.length === 1 ? 'it' : 'them'} and see whether the claim still stands on its own. `
      : 'Very little hedging, which reads as either confidence or haste. ')
    + (avg > 22
      ? 'Sentences this long bury their verbs; break the longest at its second comma.'
      : avg < 7
        ? 'The rhythm is choppy — let two of these sentences merge.'
        : 'The rhythm is fine; the problems, if any, are elsewhere.')

  const evidence =
    (nums.length
      ? `${nums.length} figure${nums.length === 1 ? '' : 's'} cited (${nums.slice(0, 3).join(', ')}). The numbers are load-bearing — say where each comes from, or they read as decoration. `
      : 'No numbers anywhere. Every claim in this draft is a mood until one arrives. ')
    + (abs.length
      ? `Watch the absolutes: ${list(abs)}. Each is an open invitation to the one counterexample that unravels the paragraph.`
      : 'No universal claims, which will survive contact with a hostile reader.')

  const counter =
    `Strongest claim on the table: “${head}${longest.split(/\s+/).length > 14 ? '…' : ''}”. ` +
    `The obvious rebuttal: ${pick(REBUTTALS, strSeed(longest))} ` +
    'Answer it in the draft before someone answers it in the meeting.'

  return { clarity, evidence, counter }
}

/* ── CH6 ─────────────────────────────────────────────────────────────────
   A paragraph where every technical term explains itself on hover —
   the definition written at hover time, for this sentence. */

export const GLOSS = {
  title: 'How the fleet actually serves you',
  parts: [
    'A modern inference fleet is mostly hidden machinery. Incoming requests are gathered by a ',
    { term: 'scheduler', def: 'In this sentence: the component deciding which requests run together and when. It is playing Tetris with your latency — every request it delays makes some batch denser, and every batch it closes early wastes silicon. Most “model speed” complaints are actually scheduler policy.' },
    ' into ',
    { term: 'batches', def: 'Groups of unrelated requests pushed through the model in one pass. The accelerator barely notices the difference between one sequence and forty, so serving cost is largely a question of how full each batch is — which is why your tokens are cheap and your p99 is political.' },
    ', where the ',
    { term: 'prefill', def: 'The phase that ingests your whole prompt in parallel before the first output token exists. It is compute-bound and brutal, which is why long prompts tax time-to-first-token but barely touch the streaming rate that follows.' },
    ' and ',
    { term: 'decode', def: 'The one-token-at-a-time phase that produces the answer. Memory bandwidth, not arithmetic, is the ceiling here: the weights must be re-read for every token, so decode speed is roughly “how fast can we pour the model through the chip.”' },
    ' phases run on different budgets. The ',
    { term: 'KV cache', def: 'The stored attention keys and values for everything generated so far, kept so each new token avoids recomputing the whole prefix. In this fleet it is the dominant consumer of accelerator memory — capacity, not compute, caps the batch size.' },
    ' devours ',
    { term: 'accelerator memory', def: 'The fast on-package memory (HBM) the GPUs actually work from. Everything in serving is a negotiation over it: model weights, KV cache, and activation scratch space all bid for the same gigabytes, and the loser becomes your queue.' },
    ', while ',
    { term: 'speculative decoding', def: 'A small draft model sprints several tokens ahead and the big model verifies the whole run in one pass, accepting the prefix it agrees with. The output distribution is provably unchanged; the speed-up is real. Free lunch, paid for in draft-model tokens.' },
    ' lets a ',
    { term: 'draft model', def: 'The small, fast model doing the guessing in speculative decoding. It needs to agree with the big model just often enough — an 8× cheaper model accepted 70% of the time is a bargain; one accepted 20% of the time is pure overhead wearing a lab coat.' },
    ' sprint ahead and ',
    { term: 'quantization', def: 'Storing weights in fewer bits — 8, 4, sometimes fewer — trading a sliver of fidelity for a multiple of bandwidth. Since decode is bandwidth-bound, shrinking the weights is one of the few tricks that makes the model faster and cheaper at once.' },
    ' trades precision for bandwidth. Above it all sits the ',
    { term: 'router', def: 'The layer deciding which replica of the model eats which request: it weighs cache affinity (send the follow-up where the prefix is already cached), load, and blast radius. When one region has a bad day, this is the component having it.' },
    ', deciding which ',
    { term: 'replica', def: 'One complete, independently running copy of the model. The fleet is many of them; you never know which one you spoke to, and — because sampling is seeded per request — neither does the replica.' },
    ' eats which request, while the ',
    { term: 'tokenizer', def: 'The component that decided, years before this request, what a “word” is. Its vocabulary choices ripple through everything downstream: cost per sentence, why numbers and code tokenize badly, and why every count on this page is an estimate multiplied by 1.35.' },
    ' quietly decides what a word even is.',
  ],
}

/* ── CH7 ─────────────────────────────────────────────────────────────────
   The same message at nine coordinates in tone-space.
   Grid indexed [warmth 0..2][formality 0..2]. */

export const TONE_SUBJECT = 'telling a client the launch slips one week'

export const TONE_GRID = [
  [ // warmth 0 — blunt
    `heads up — launch slips a week. the data migration bit us harder than planned. new date is the 14th. nothing you need to do.`,
    `Quick update: the launch moves one week, to the 14th. The data migration surfaced integrity issues we won't ship on top of. No action needed on your side.`,
    `Please be advised that the launch date has been revised to the 14th, a one-week postponement, following the identification of data-integrity defects during migration. No action is required on your part at this time.`,
  ],
  [ // warmth 1 — even
    `so — not the email I wanted to send. the migration threw up some data issues and we're not shipping on top of those. we're moving launch to the 14th. happy to walk you through it if useful.`,
    `I'll be direct: we're moving the launch one week, to the 14th. The data migration surfaced integrity issues, and shipping on top of them would put your reporting at risk. The extra week fixes it properly. Glad to get on a call if you'd like the detail.`,
    `I am writing to inform you that we have taken the decision to reschedule the launch to the 14th. During migration our team identified data-integrity issues which we are unwilling to carry into production. We would welcome the opportunity to discuss the revised plan at your convenience.`,
  ],
  [ // warmth 2 — warm
    `hey — bit of awkward news, but the good kind of awkward. we found some data issues during migration and we're not going to ship you something wobbly, so launch moves to the 14th. one week. we're genuinely close, and I'd rather be a week late than explain a bad number in your board deck.`,
    `I want you to hear this from me directly: we're moving the launch to the 14th. During the migration we caught data-integrity issues, and I won't put your name on numbers we don't fully trust. The team is on it and one week buys a clean cutover. Thank you for the patience — I know the date mattered, and I don't move it lightly.`,
    `I hope this finds you well, and I regret that I am writing with a change of plan. In the course of the data migration our engineers identified integrity issues that we are not prepared to place into production under your name. We have therefore rescheduled the launch to the 14th. Please accept our apologies for the disruption; we remain fully committed to a launch you can stand behind.`,
  ],
]

export const TONE_X = ['casual', 'plain', 'formal']
export const TONE_Y = ['blunt', 'even', 'warm']

/* ── CH8 ─────────────────────────────────────────────────────────────────
   Six documentation pages, all fully written for the current reader
   before any of them is clicked. */

export const AUDIENCES = ['newcomer', 'operator', 'researcher']

export const NAV_PAGES = [
  {
    slug: 'quickstart',
    title: 'Quickstart',
    lead: {
      newcomer: `You need three things: a key, a request, and somewhere to put the stream. Everything else on this page is optional for the first hour.`,
      operator: `Assume you are wiring this into an existing service mesh: the interesting parts are the retry semantics and the streaming keep-alive, both below.`,
      researcher: `The quickstart hides the serving stack; what you likely care about is which parameters are honoured verbatim and which the scheduler treats as hints.`,
    },
    body: `Authenticate with a fleet key, open a stream, and write your prompt; tokens begin arriving before your TCP window finishes growing. The default profile targets the full megatoken band, so treat time-to-first-token as your only meaningful wait. Requests are stateless — anything you want remembered must ride along in the prompt or in a cache reference.`,
  },
  {
    slug: 'batching',
    title: 'Batching',
    lead: {
      newcomer: `You never see batches, but they explain almost every latency question you will ever have, so here is the five-minute version.`,
      operator: `Batch composition is the knob that trades your p50 against your p99; the defaults favour throughput, and this page tells you when to fight that.`,
      researcher: `Continuous batching with per-token admission: sequences join and leave the running batch at token boundaries, which changes how you should read every latency histogram we publish.`,
    },
    body: `The fleet packs unrelated requests into shared forward passes, admitting new sequences at every token boundary rather than waiting for a batch to drain. Practical consequence: your tokens interleave with strangers', and your instantaneous rate breathes with fleet load. The rate readout at the top of this demo is that breathing, made visible.`,
  },
  {
    slug: 'caching',
    title: 'Prompt cache',
    lead: {
      newcomer: `If you send the same beginning twice, you should not pay for it twice. That is the entire idea; the rest is bookkeeping.`,
      operator: `Cache hit rate is the single number that most changes your bill; structure prompts stable-prefix-first and monitor the hit ratio per route.`,
      researcher: `Prefix KV reuse is exact, not approximate: the cached span's keys and values are bit-identical to a recompute, so cached and uncached responses are drawn from the same distribution.`,
    },
    body: `Attention state for a shared prefix is computed once and reused by every request that starts the same way. One changed character invalidates everything after it, so put the stable material first and the volatile turn last. At megatoken rates the cache stops being a cost optimisation and becomes a latency floor: cached prefixes make time-to-first-token nearly independent of prompt length.`,
  },
  {
    slug: 'limits',
    title: 'Rate limits',
    lead: {
      newcomer: `You will hit a limit eventually; the good news is that the response tells you exactly how long to wait, and honesty is rewarded.`,
      operator: `Limits are enforced per account with a token bucket at the edge; burst headroom is real but shallow, and retry storms are detected and penalised.`,
      researcher: `The limiter operates on tokens, not requests, which makes adversarial request-splitting pointless and shifts the interesting question to how burst credit accrues.`,
    },
    body: `Every account holds a token bucket that refills continuously and permits short bursts above the sustained rate. Exceeding it returns a retry-after header that is precise, not decorative. Well-behaved backoff is measured and quietly increases your burst allowance; synchronised retries do the opposite.`,
  },
  {
    slug: 'pricing',
    title: 'Pricing',
    lead: {
      newcomer: `You pay for tokens, in and out, and nothing else. There is no per-request fee, which is why the interfaces in this demo are affordable at all.`,
      operator: `Budget against discarded tokens, not delivered ones: interfaces in the megatoken style routinely throw away fifty times what they show.`,
      researcher: `Marginal cost per token falls with batch density, which is why off-peak throughput is priced below peak; the curve is published quarterly.`,
    },
    body: `Metering is symmetrical and boring on purpose: a token generated is a token billed, whether the interface showed it, discarded it, or generated it purely so a hover would be instant. The channels on this page are honest about that — the number marked “thrown away” is the business model.`,
  },
  {
    slug: 'incidents',
    title: 'Incident history',
    lead: {
      newcomer: `Things break here too; this page exists so you find out from us. The short version: three incidents this year, none involving data.`,
      operator: `Subscribe to the feed rather than polling this page; the feed leads the page by about ninety seconds during an active incident.`,
      researcher: `The interesting failures are the partial ones — single-region cache poisoning and scheduler livelock — both written up below with timelines.`,
    },
    body: `The fleet degrades by shedding rate before it sheds requests: under stress your stream slows and stays coherent rather than dying mid-sentence. Postmortems are published blameless and unedited. The recurring lesson, three years running, is that the monitoring pipeline fails more interestingly than the thing it monitors.`,
  },
]

/* ── CH9 ─────────────────────────────────────────────────────────────────
   A negotiation where every candidate reply has been played forward
   before you choose it. */

export const NEGOTIATION = {
  opening: `PM: “Legal wants the data-export feature in Friday's release. Can your team commit to that?”`,
  stages: [
    [
      {
        say: `“Not by Friday. Export still fails on accounts over a gigabyte — I can show you the test matrix.”`,
        theirs: `“If it fails on large accounts, how many of Friday's launch customers are actually affected?”`,
        then: `You are now negotiating scope with data on the table, not dates.`,
      },
      {
        say: `“We can hit Friday if we cut CSV support and ship JSON-only.”`,
        theirs: `“Legal specifically asked for CSV — that's the format the regulator reads.”`,
        then: `You conceded the date, then discovered the requirement was the part you cut.`,
      },
      {
        say: `“We can stage it: schema and audit log on Friday, the exporter itself Wednesday after.”`,
        theirs: `“Would the Friday piece be enough for legal to certify that the process has started?”`,
        then: `The conversation is now about sequencing, which is a conversation you can win.`,
      },
    ],
    [
      {
        say: `“Eleven of the forty launch accounts are over the limit. I can list them by name.”`,
        theirs: `“Send me the eleven. If we exempt those from day one, does Friday hold?”`,
        then: `The deadline survives, but the risk is now shared, in writing.`,
      },
      {
        say: `“Give me one engineer from platform for two days and Friday is real.”`,
        theirs: `“I can free up Priya from Thursday. Is one day of her actually enough?”`,
        then: `You converted a date argument into a resourcing trade.`,
      },
      {
        say: `“What does legal do with the export on day one? Maybe the deadline is theirs, not ours.”`,
        theirs: `“…honestly, I'd have to ask. It might be a checkbox until the audit in March.”`,
        then: `The requirement is softening in real time; the true deadline may be months away.`,
      },
    ],
    [
      {
        say: `“Write it up as agreed and I'll confirm in the thread with the caveats attached.”`,
        theirs: `“Done. I'll flag the exemptions in the release notes myself.”`,
        then: `Closed: shipped on a defensible scope, dissent on the record.`,
      },
      {
        say: `“I want the fallback in the plan: if Thursday's canary shows errors, we pull it. No debate.”`,
        theirs: `“Agreed — kill-switch criteria in the doc by tomorrow morning.”`,
        then: `Closed: the date stands, and so does the exit.`,
      },
      {
        say: `“Let's take the March theory to legal together and see if they blink.”`,
        theirs: `“Meeting's on the calendar. If they blink, you get three extra weeks.”`,
        then: `Closed: the deadline itself is now under negotiation.`,
      },
    ],
  ],
}

/* ── CH10 ────────────────────────────────────────────────────────────────
   Twenty-four synthetic readers who react to the headline on
   every keystroke. */

const CLICKBAIT = ['secret', 'shocking', 'unbelievable', 'trick', 'hack', 'won’t believe', "won't believe", 'insane', 'destroyed']

export const headlineFeatures = (t) => {
  const lower = t.toLowerCase()
  const words = t.trim().split(/\s+/).filter(Boolean)
  const f = []
  if (/\d/.test(t)) f.push({ k: 'num', phrase: 'the number' })
  if (/\byou(r)?\b/.test(lower)) f.push({ k: 'you', phrase: 'the direct address' })
  if (/\?/.test(t)) f.push({ k: 'q', phrase: 'the question mark' })
  const bait = CLICKBAIT.filter((c) => lower.includes(c))
  if (bait.length) f.push({ k: 'bait', phrase: `the word “${bait[0]}”` })
  if (lower.includes('free')) f.push({ k: 'free', phrase: 'the word “free”' })
  if (words.length > 13) f.push({ k: 'long', phrase: `its ${words.length} words` })
  if (words.length && words.length <= 6) f.push({ k: 'short', phrase: 'how short it is' })
  if (!f.length) f.push({ k: 'plain', phrase: 'the plainness of it' })
  return f
}

const scoreHeadline = (t, kind) => {
  const lower = t.toLowerCase()
  const words = t.trim().split(/\s+/).filter(Boolean)
  let s = 0
  if (/\d/.test(t)) s += 2
  if (/\byou(r)?\b/.test(lower)) s += 1
  if (/\?/.test(t)) s += 1
  const baity = CLICKBAIT.some((c) => lower.includes(c))
  if (baity) s -= 2
  if (words.length >= 5 && words.length <= 9) s += 1
  if (words.length > 13) s -= 2
  if (kind === 'skeptic') s += /\d/.test(t) ? 1 : -2
  if (kind === 'editor') s += words.length <= 8 ? 1 : -1
  if (kind === 'buyer') s += lower.includes('free') ? 2 : 0
  if (kind === 'engineer') s += (/\d/.test(t) ? 1 : 0) - (baity ? 2 : 0)
  if (kind === 'scroller') s += baity ? 4 : 0
  if (kind === 'founder') s += /\byou(r)?\b/.test(lower) ? 1 : 0
  return s
}

const REACTIONS = {
  skeptic: {
    neg: ['Saw {f} and assumed a catch.', 'Read {f}, filed it under marketing, moved on.', '{f} is exactly what the last three disappointments led with.'],
    mid: ['Withholding judgement, but {f} is doing you no favours.', 'Not hostile to it; {f} keeps me from trusting it.', 'I want the footnote behind {f} before I feel anything.'],
    pos: ['Grudging respect — {f} reads like someone checked it.', 'Fine. {f} suggests an actual fact underneath.', 'Against my instincts, {f} lands. I hate that it works on me.'],
  },
  editor: {
    neg: ['Would cut this by half, starting with {f}.', 'The verb is missing and {f} is not helping.', 'Buried lede; {f} is standing where the point should be.'],
    mid: ['Publishable after one pass; {f} is the first thing I would touch.', 'It scans. {f} is a choice I would defend reluctantly.', 'Second read is better than the first — {f} grows on you.'],
    pos: ['Clean. {f} is carrying the line and earning it.', 'Would run as written; {f} does the work of a subhead.', 'No note. When {f} is the worst thing present, you ship it.'],
  },
  buyer: {
    neg: ['Nothing here says what it costs me — {f} makes me warier.', 'Feels like it wants my card; {f} confirms it.', 'I have been burned by lines exactly like this; {f} is the pattern.'],
    mid: ['Might click if the price were visible; {f} is neutral to me.', 'Interested, not convinced. {f} is neither here nor there.', 'Put a screenshot under it and {f} starts to matter.'],
    pos: ['This tells me the deal — {f} is exactly what I scan for.', 'Clicked. {f} answered my first question before I asked it.', 'Comparison-shopped in my head and this won; {f} tipped it.'],
  },
  engineer: {
    neg: ['Zero falsifiable content; {f} makes it worse.', 'Claims without units. {f} reads as noise.', 'Compared to what baseline? {f} does not say.'],
    mid: ['Could be true. {f} at least narrows the claim.', 'Needs a benchmark link, but {f} is a start.', 'Suspending disbelief pending a repro; {f} bought that much.'],
    pos: ['Specific and checkable — {f} is the tell.', 'Reads like an abstract, in a good way. {f} earns the click.', 'Someone measured something before writing this; {f} shows it.'],
  },
  scroller: {
    neg: ['Thumb did not stop. {f} blends into the feed.', 'Skipped it between two videos; {f} never registered.', 'Feed showed me eight of these today; {f} did not break the streak.'],
    mid: ['Paused half a beat on {f}, then kept scrolling.', 'Screenshotted it for later, mostly because of {f}. Won’t look again.', 'Liked it without reading past {f}. That counts, right?'],
    pos: ['Stopped the scroll — {f} got me, no shame.', 'Sent it to the group chat because of {f}.', 'Read it twice and showed my roommate; {f} is the hook.'],
  },
  founder: {
    neg: ['Would not put this on a slide; {f} undercuts the story.', 'Our comms lead would rewrite this on sight, beginning with {f}.', 'This is how you sound one round before the pivot; {f} especially.'],
    mid: ['Board-safe but forgettable; {f} is the only edge it has.', 'Fine for a changelog, thin for a launch. {f} almost saves it.', 'A/B it against something braver; {f} deserves the test.'],
    pos: ['Stealing this framing — {f} is the part I envy.', 'This is a positioning statement wearing a headline. {f} seals it.', 'Forwarded to marketing with the word “this”; {f} is why.'],
  },
}

export const PANEL = [
  ['Mara', 'skeptic'], ['Dmitri', 'skeptic'], ['June', 'skeptic'], ['Ansel', 'skeptic'],
  ['Priya', 'editor'], ['Tomás', 'editor'], ['Greta', 'editor'], ['Sam', 'editor'],
  ['Kofi', 'buyer'], ['Lena', 'buyer'], ['Hank', 'buyer'], ['Yuki', 'buyer'],
  ['Ada', 'engineer'], ['Björn', 'engineer'], ['Ravi', 'engineer'], ['Cleo', 'engineer'],
  ['Zoe', 'scroller'], ['Max', 'scroller'], ['Tia', 'scroller'], ['Deon', 'scroller'],
  ['Ingrid', 'founder'], ['Omar', 'founder'], ['Faye', 'founder'], ['Klaus', 'founder'],
]

export const panelReactions = (headline) => {
  const feats = headlineFeatures(headline)
  const seed = strSeed(headline)
  return PANEL.map(([name, kind], i) => {
    const s = scoreHeadline(headline, kind)
    const band = s < 0 ? 'neg' : s > 2 ? 'pos' : 'mid'
    const who = seed ^ strSeed(name)
    const f = feats[mix(who + i * 31) % feats.length]
    const line = pick(REACTIONS[kind][band], who)
      .replace('{f}', f.phrase)
      .replace(/(^|[.!?]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase())
    return { name, kind, band, line }
  })
}

/* ── CH11 ────────────────────────────────────────────────────────────────
   A table where every cell is a generated answer, and adding a column
   answers it for every row at once. */

export const TABLE_COLS = [
  { key: 'pitch', label: 'the pitch' },
  { key: 'really', label: 'actually used for' },
  { key: 'wart', label: 'famous wart' },
  { key: 'when', label: 'learn it when' },
  { key: 'mood', label: 'mood' },
]

export const TABLE_ROWS = [
  {
    name: 'Python',
    pitch: 'executable pseudocode that grew a trillion-dollar ecosystem',
    really: 'glue, data science, and every script that outlived its author',
    wart: 'packaging — a decade of tools, each the previous one’s apology',
    when: 'you need a working answer before lunch',
    mood: 'agreeable',
  },
  {
    name: 'JavaScript',
    pitch: 'the only language the browser ever agreed to run',
    really: 'everything, mostly against its will',
    wart: 'implicit coercion — `[] + {}` has an answer and it helps nobody',
    when: 'the deliverable is a URL',
    mood: 'improvised',
  },
  {
    name: 'Rust',
    pitch: 'memory safety without a garbage collector, enforced before runtime',
    really: 'infrastructure whose crashes would make the news',
    wart: 'the borrow checker rejecting programs you still believe are fine',
    when: 'the bug class you fear most is memory corruption',
    mood: 'righteous',
  },
  {
    name: 'Go',
    pitch: 'a deliberately small language that deploys as one binary',
    really: 'network services and every CLI tool since 2015',
    wart: 'error handling by copy-paste: `if err != nil`, forever',
    when: 'a team of twenty must read each other’s code',
    mood: 'plain',
  },
  {
    name: 'C',
    pitch: 'portable assembly with fifty years of muscle memory',
    really: 'kernels, firmware, and the runtimes of everything else in this table',
    wart: 'undefined behaviour — the compiler’s licence to do anything at all',
    when: 'you must know what the hardware actually does',
    mood: 'unforgiving',
  },
  {
    name: 'Haskell',
    pitch: 'if it compiles it usually works, for unusual values of usually',
    really: 'compilers, finance, and winning design reviews',
    wart: 'lazy evaluation making memory usage a research topic',
    when: 'the domain is hard and the deadline is soft',
    mood: 'ascetic',
  },
  {
    name: 'Erlang',
    pitch: 'let it crash: nine nines built from cheap failures',
    really: 'telecoms, message brokers, and WhatsApp’s first act',
    wart: 'syntax from a Prolog fever dream, terminators and all',
    when: 'restarting is cheaper than never failing',
    mood: 'serene',
  },
  {
    name: 'SQL',
    pitch: 'say what you want, not how to fetch it, since 1974',
    really: 'the only code that survives every rewrite around it',
    wart: 'NULL — a value that is not equal to itself',
    when: 'always; it was always when',
    mood: 'eternal',
  },
]

/* ── CH12 ────────────────────────────────────────────────────────────────
   One sentence where every load-bearing word has already been replaced —
   each alternative a full rewrite, with the rest of the sentence
   adjusted to fit. */

export const SCULPT = [
  { t: 'We should ' },
  {
    t: 'sunset',
    alts: [
      'We should freeze the legacy dashboard at its current feature set, even though two large customers still open it every day.',
      'We should open-source the legacy dashboard and step away, even though two large customers still open it every day.',
      'We should rebuild the legacy dashboard on the new stack, precisely because two large customers still open it every day.',
      'We should keep the legacy dashboard indefinitely, precisely because two large customers still open it every day.',
    ],
  },
  { t: ' the ' },
  {
    t: 'legacy',
    alts: [
      'We should sunset the unmaintained dashboard next quarter, even though two large customers still open it every day.',
      'We should sunset the beloved dashboard next quarter, even though — or perhaps because — two large customers still open it every day.',
      'We should sunset the internal dashboard next quarter; the two large customers using it were never supposed to have access anyway.',
      'We should sunset the ten-year-old dashboard next quarter, even though two large customers still open it every day.',
    ],
  },
  { t: ' dashboard ' },
  {
    t: 'next quarter',
    alts: [
      'We should sunset the legacy dashboard this sprint, even though two large customers still open it every day.',
      'We should sunset the legacy dashboard next year, giving the two large customers who still open it daily a long, well-lit exit.',
      'We should sunset the legacy dashboard after the audit closes, even though two large customers still open it every day.',
      'We should sunset the legacy dashboard the moment its usage dips, which — given two large customers still open it daily — may be never.',
    ],
  },
  { t: ', even though ' },
  {
    t: 'two large customers',
    alts: [
      'We should sunset the legacy dashboard next quarter, even though half of support’s tickets still route through it.',
      'We should sunset the legacy dashboard next quarter, even though one departing champion swears the renewal depends on it.',
      'We should sunset the legacy dashboard next quarter, even though the CEO still opens it every morning.',
      'We should sunset the legacy dashboard next quarter, even though a vocal minority treats it as load-bearing.',
    ],
  },
  { t: ' still open it ' },
  {
    t: 'every day',
    alts: [
      'We should sunset the legacy dashboard next quarter, even though two large customers still open it hourly, during their board meetings.',
      'We should sunset the legacy dashboard next quarter; two large customers open it maybe once a month, mostly by muscle memory.',
      'We should sunset the legacy dashboard next quarter, even though two large customers have it embedded in a wall display nobody can find the remote for.',
      'We should sunset the legacy dashboard next quarter, even though two large customers still open it daily — and screenshot it into slides.',
    ],
  },
  { t: '.' },
]

/* ── CH13 ────────────────────────────────────────────────────────────────
   Four concepts pinned to the corners of a surface; every pointer
   position is a sentence blending the nearest ones. */

export const CORNERS = [
  {
    name: 'gothic cathedral',
    noun: 'a nave of ribbed stone',
    detail: 'light falling through rose windows',
    verb: 'holds its breath for centuries',
    adj: 'vaulted',
  },
  {
    name: 'particle accelerator',
    noun: 'a ring of superconducting magnets',
    detail: 'collisions timed to the nanosecond',
    verb: 'hums at two kelvin',
    adj: 'cryogenic',
  },
  {
    name: 'tide pool',
    noun: 'a basin of trapped seawater',
    detail: 'anemones closing around a fingertip',
    verb: 'empties and refills twice a day',
    adj: 'brackish',
  },
  {
    name: 'night market',
    noun: 'a street of gas lamps and folding tables',
    detail: 'steam rising off a hundred grills',
    verb: 'haggles in four languages',
    adj: 'lantern-lit',
  },
]

const cap = (s) => s[0].toUpperCase() + s.slice(1)

export const blendSentence = (x, y) => {
  // bilinear weights over corners: [tl, tr, bl, br]
  const w = [(1 - x) * (1 - y), x * (1 - y), (1 - x) * y, x * y]
  const order = w.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0])
  const [wa, ia] = order[0]
  const [wb, ib] = order[1]
  const A = CORNERS[ia]
  const B = CORNERS[ib]
  const purity = wa / (wa + wb || 1)
  const qx = Math.round(x * 11)
  const qy = Math.round(y * 11)
  const seed = qx * 131 + qy * 173
  if (purity > 0.82)
    return pick(
      [
        `Almost pure ${A.name} here: ${A.noun}, ${A.detail}, only a trace of something ${B.adj} at the threshold.`,
        `${cap(A.noun)} that ${A.verb} — ${A.detail} — and, far off, a hint of the ${B.name}.`,
      ],
      seed,
    )
  return pick(
    [
      `${cap(A.noun)}, ${B.adj} at the edges: ${A.detail}, while somewhere beneath it ${B.noun} ${B.verb}.`,
      `Picture ${A.noun} that ${B.verb} — ${A.detail}, rendered ${B.adj}, with ${B.detail} underneath.`,
      `Half ${A.name}, half ${B.name}: ${A.detail} meeting ${B.detail}, and the whole thing ${B.verb}.`,
      `${cap(B.adj)} ${A.name} weather — ${A.noun} where ${B.noun} should be, and ${A.detail} that ${B.verb}.`,
    ],
    seed,
  )
}

/* ── CH14 ────────────────────────────────────────────────────────────────
   An essay generated a few paragraphs ahead of the reader's scroll,
   indefinitely. Deterministic by paragraph index. */

const ESSAY_SUBJECTS = [
  'the spinner', 'the scrollbar', 'the prompt box', 'the undo stack', 'the progress bar',
  'the blinking caret', 'the loading skeleton', 'autocomplete', 'the search field',
  'the notification badge', 'the save button', 'the pagination control', 'the hover preview',
  'the regenerate button', 'the character counter', 'the draft folder',
]

const ESSAY_QUALITIES = [
  'patience', 'latency', 'attention', 'hesitation', 'bandwidth', 'trust',
  'anticipation', 'waste', 'certainty', 'reversibility',
]

const ESSAY_MOVES = [
  (a, b) => `Consider ${a}. It exists because ${b} used to be expensive, and interfaces fossilise their economics: the constraint disappears but the gesture remains, taught to each new user as though it were a law of nature rather than the shape of an old invoice.`,
  (a, b) => `The counterargument writes itself: surely ${a} is not about cost at all, but about ${b} — about giving a person a moment to decide what they actually meant. There is something to this. Some waits are load-bearing. The question is whether the wait was designed, or merely billed.`,
  (a, b) => `Watch a novice and an expert use ${a} and you will see two different theories of ${b}. The novice treats it as a promise the machine has made; the expert treats it as a symptom to be routed around. Interfaces age precisely along this gap.`,
  (a, b) => `There is a version of ${a} that only exists above a million tokens per second, and it does not look like a faster version of the old one. It looks like the control disappearing entirely, the way ${b} stops being a feature and becomes an assumption.`,
  (a, b) => `Every generation of software rediscovers this the hard way: ${b} is not a resource you allocate, it is a resource the user brings, and ${a} is where they spend it. Waste it and no benchmark will save you; respect it and no benchmark will matter.`,
  (a, b) => `A brief concession. Not everything should be instant. ${cap(b)} has a texture, and ${a} — clumsy, slow, faintly ceremonial — sometimes protects that texture better than any deliberately designed pause could. The trick is knowing when the ceremony is the product.`,
]

export const essayPara = (i) => {
  const a = ESSAY_SUBJECTS[mix(i * 131 + 7) % ESSAY_SUBJECTS.length]
  const b = ESSAY_QUALITIES[mix(i * 173 + 11) % ESSAY_QUALITIES.length]
  return ESSAY_MOVES[i % ESSAY_MOVES.length](a, b)
}

export const ESSAY_TITLE = 'Against waiting: an essay with no last paragraph'

/* ── CH15 ────────────────────────────────────────────────────────────────
   A status memo that is a *view* over live telemetry, rewritten in
   full every tick. */

export const memoText = (m) => {
  const errB = m.err < 0.5 ? 0 : m.err < 1.5 ? 1 : 2
  const p99B = m.p99 < 220 ? 0 : m.p99 < 500 ? 1 : 2
  const qB = m.queue < 2000 ? 0 : m.queue < 7000 ? 1 : 2
  const worst = Math.max(errB, p99B, qB)
  const seed = Math.round(m.err * 100) * 131 + Math.round(m.p99) * 7 + m.queue

  const opener = [
    'All quiet, and not the suspicious kind.',
    'A fleet with one eyebrow raised.',
    'This is the memo nobody wants to be named in.',
  ][worst]

  const err = [
    `Errors are holding at ${m.err.toFixed(2)}%, which is to say inside the noise floor${m.dErr < 0 ? ', and drifting down' : ''}.`,
    `The error rate has crept to ${m.err.toFixed(2)}% — ${m.dErr > 0 ? 'and it is still climbing, gently but with intent' : 'though the last few minutes suggest it has stopped climbing'}.`,
    `Errors stand at ${m.err.toFixed(2)}%, which has a name in the runbook and a channel of its own${m.dErr > 0 ? '; the slope is the concerning part' : ', though the slope has finally flattened'}.`,
  ][errB]

  const p99 = [
    `Tail latency is a boring ${Math.round(m.p99)} ms at p99, the kind of number you stop checking.`,
    `p99 has stretched to ${Math.round(m.p99)} ms — nothing customer-visible yet, but the retries have noticed even if the customers have not.`,
    `p99 is at ${Math.round(m.p99)} ms, which means somewhere a timeout budget is being spent to the last millisecond, and the retry herd is saddling up.`,
  ][p99B]

  const q = [
    `Queues are shallow (${m.queue.toLocaleString('en-US')} deep) and draining faster than they fill.`,
    `The ingest queue sits at ${m.queue.toLocaleString('en-US')}, draining, but on the wrong side of comfortable.`,
    `The ingest queue has backed up to ${m.queue.toLocaleString('en-US')}; at current drain we are minutes from shedding, and the memo after this one writes itself.`,
  ][qB]

  const closer = [
    ['No action required. This paragraph exists so that its absence, one day, means something.',
      'Nothing needs doing; enjoy the rarest sentence in operations.'],
    ['Recommendation: nobody touches anything, and the person who was about to deploy waits an hour.',
      'Watch and wait. The graphs are more nervous than the systems are.'],
    ['Recommendation: hold deploys, warm the fallback region, and have the incident commander pick a name for this before Twitter does.',
      'Escalation is one bad minute away; the pager order has been checked twice.'],
  ][worst]

  return [opener, `${err} ${p99}`, `${q} ${pick(closer, seed)}`]
}

/* ── CH16 ────────────────────────────────────────────────────────────────
   The session, narrated by itself, rewritten continuously. */

const BOOKS = [
  ['Moby-Dick', 290_000],
  ['the complete Sherlock Holmes', 880_000],
  ['a decent PhD thesis', 110_000],
  ['the King James Bible', 1_050_000],
  ['every README you have ever actually read', 40_000],
]

export const recapText = ({ estimated, wasted, tallies, rate, seconds, passes }) => {
  const mins = seconds / 60
  const when = seconds < 90 ? `${Math.round(seconds)} seconds` : `${mins.toFixed(1)} minutes`
  const [bookName, bookTok] = BOOKS[mix(Math.floor(seconds / 7) + 3) % BOOKS.length]
  const copies = estimated / bookTok
  const copiesStr = copies >= 1 ? `${copies.toFixed(1)} copies of ${bookName}` : `${Math.round(copies * 100)}% of ${bookName}`
  const read = estimated - wasted
  const readPct = estimated ? Math.round((read / estimated) * 100) : 0

  return [
    `You have been on this page for ${when}. In that time the channels above recomputed ${tallies.toLocaleString('en-US')} times and put enough words on screen to estimate at ${Math.round(estimated).toLocaleString('en-US')} tokens — roughly ${copiesStr} — of which about ${readPct}% stayed long enough to read. The rest was replaced under your keystrokes: drafts you overtyped, futures you hovered past, definitions for words you never touched.`,
    `None of it was generated. Every word came from a file, or from a rule in a file, and the arithmetic is the honest part: ${Math.round(estimated).toLocaleString('en-US')} tokens at the ${(rate / 1_000_000).toFixed(2)} MTok/s you have the dial set to would be ${(estimated / rate).toFixed(2)} seconds of work. At one kilotoken per second the same words would be ${(estimated / 1_000 / 60).toFixed(1)} minutes of waiting — longer than you have been here, which is the entire argument.`,
    `This recap has been rebuilt ${passes.toLocaleString('en-US')} times, including this one, from a template four paragraphs long. Drag the rate down and watch the claim it makes about itself stop being true.`,
  ]
}
