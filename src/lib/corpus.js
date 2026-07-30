// The demo corpus: question bank, zoom renditions, branch pools, UI schemas.
//
// Everything in this file was written by hand. Nothing in it is generated at
// runtime; the channels select from it, or recombine it with rules that are
// also in this file. See src/lib/model.js for what the numbers mean.

export { tok } from './model'

// The rate the interfaces we already use were designed around.
export const BASELINE_TPS = 1_000

/* ── CH1 ─────────────────────────────────────────────────────────────────
   A question bank. As you type, the top matches are answered *in full*,
   before you finish the sentence. Every keystroke throws all of it away. */

export const QUESTIONS = [
  {
    q: 'how do i center a div',
    a: `Give the parent \`display: grid\` and the child \`place-self: center\`. Two declarations, no wrapper, works whether or not the parent has an explicit height, because grid resolves the free space in both axes at once. Flexbox needs three (\`display:flex; align-items:center; justify-content:center\`) and only centres along the axes you name. Reach for \`position:absolute\` with transforms only when the element must be removed from flow.`,
  },
  {
    q: 'how do i speed up a slow postgres query',
    a: `Run \`EXPLAIN (ANALYZE, BUFFERS)\` first and read it bottom-up. The innermost node with a large gap between estimated and actual rows is your problem. A sequential scan on a big table usually means either a missing index or a predicate the planner cannot use, such as a function applied to the indexed column. Bring the shared-hit versus shared-read ratio into it before you touch indexes: a query that is entirely disk-bound is a memory problem wearing a query costume.`,
  },
  {
    q: 'how do i cancel a rebase',
    a: `\`git rebase --abort\` returns you to the exact state before the rebase started, including the original branch tip. If the rebase already finished and you want it undone, \`git reflog\` will show the pre-rebase commit, and \`git reset --hard HEAD@{n}\` on that entry restores it. Nothing is lost until the reflog expires, which defaults to 90 days.`,
  },
  {
    q: 'how do i debounce an input in react',
    a: `Keep the input controlled and debounce only the *effect*, never the value. Store the raw value in state so typing stays responsive, then run a \`useEffect\` keyed on that value with a \`setTimeout\` and a cleanup that clears it. The cleanup is the whole mechanism: each keystroke cancels the pending timer. Debouncing the state setter itself makes the field lag behind the keyboard.`,
  },
  {
    q: 'how does speculative decoding work',
    a: `A small draft model proposes several tokens ahead; the large model then scores that whole proposed span in a single forward pass and accepts the longest prefix that matches what it would have produced anyway. Acceptance is provably distribution-preserving, so the output is identical to sampling from the large model alone. The win comes from arithmetic intensity: verifying eight tokens costs roughly what generating one costs, because decoding is memory-bandwidth-bound, not compute-bound.`,
  },
  {
    q: 'how does prompt caching reduce cost',
    a: `The attention keys and values for a prefix are deterministic given that prefix, so they can be computed once and reused across requests that share it. Subsequent calls skip the prefill for the cached span and pay a reduced rate for it. The practical consequence is ordering: put the stable material (system prompt, tool definitions, retrieved documents) at the front, and the volatile turn at the end. One character changed near the top invalidates everything after it.`,
  },
  {
    q: 'what is a kv cache',
    a: `During autoregressive decoding, every new token attends to all previous ones. Rather than recomputing keys and values for the whole prefix each step, they are stored and appended to, and that store is the KV cache. It converts generation from quadratic to linear in sequence length, and in exchange becomes the dominant consumer of accelerator memory: capacity, not compute, is what caps your batch size.`,
  },
  {
    q: 'what is the difference between throughput and latency',
    a: `Latency is how long one request takes; throughput is how many complete per unit time. They trade against each other because the usual way to raise throughput is batching, and batching makes an individual request wait for its cohort. A system can be excellent at both only if the per-request work is small enough that the batch fills faster than anyone notices.`,
  },
  {
    q: 'what causes tail latency in an api',
    a: `Rarely the median path. The usual sources are queueing behind a slow neighbour, garbage collection or compaction pauses, cold caches after a deploy, connection-pool exhaustion, and retries that arrive as a synchronised herd. Measure p99 per dependency rather than in aggregate. A tail is almost always one component's tail leaking into everyone else's.`,
  },
  {
    q: 'why is my docker image so large',
    a: `Usually the build toolchain shipped to production. Use a multi-stage build and copy only the artefact into a slim runtime stage. After that, check layer ordering, since a \`COPY . .\` above your dependency install invalidates the dependency layer on every source change. Then make sure the package manager cache is removed in the same \`RUN\` that created it, since deleting it in a later layer does not shrink the image.`,
  },
  {
    q: 'why does my css grid overflow',
    a: `Grid items default to \`min-width: auto\`, which refuses to shrink below the content's intrinsic size. A long unbroken string or a nested flex child then pushes the track wider than its \`1fr\` allowance. Set \`min-width: 0\` on the item (or \`minmax(0, 1fr)\` on the track) and the overflow disappears. Same fix applies to the vertical axis with \`min-height\`.`,
  },
  {
    q: 'why is my model output truncated',
    a: `Check the stop reason before anything else. \`max_tokens\` is the common cause and the fix is arithmetic, not prompting. If the stop reason is a stop sequence, something in your formatting collides with it. If the response ends mid-word with no stop reason at all, you have a transport problem, a proxy buffering or timing out the stream, rather than a model problem.`,
  },
  {
    q: 'should i use websockets or sse',
    a: `Server-sent events if the data flows one way. They are plain HTTP, survive proxies, reconnect automatically with \`Last-Event-ID\`, and need no special infrastructure. Choose WebSockets when the client must also push at high frequency: collaborative editing, presence, games. Bidirectionality is the only axis on which WebSockets clearly win; everything else is cost.`,
  },
  {
    q: 'should i normalize this database schema',
    a: `Normalise until it hurts, denormalise until it works. Start at third normal form so writes have exactly one place to go, then measure. Introduce redundancy only where a read path is demonstrably hot and the duplicated column changes rarely. When you do, write down what keeps the copies in agreement. Undocumented denormalisation is how data drifts.`,
  },
  {
    q: 'explain backpressure in streams',
    a: `Backpressure is the consumer telling the producer to slow down, propagated up the whole chain. Without it a fast source and a slow sink meet in an unbounded buffer, and the failure mode is memory exhaustion far from the actual bottleneck. Pull-based streams get it for free; push-based ones need an explicit credit or pause signal, and the bug is nearly always a hand-written transform that forgets to forward it.`,
  },
  {
    q: 'explain how tcp slow start works',
    a: `A new connection has no idea what the path can carry, so it begins with a small congestion window and doubles it every round trip until something is lost or a threshold is reached. The doubling is exponential but the clock is the RTT, which is why short high-latency connections never reach full bandwidth, because they spend their entire life in slow start. This is most of the reason connection reuse matters more than payload size on the open web.`,
  },
  {
    q: 'how do i store passwords securely',
    a: `Hash them with a memory-hard function, argon2id or scrypt, or bcrypt if that is what your platform ships, tuned so one verification costs about a hundred milliseconds. The salt is per-password and stored in the clear next to the hash; its job is defeating precomputed tables, not secrecy. Never encrypt passwords, because encryption implies decryption and a key that can leak. Store the algorithm parameters alongside each hash so you can raise the work factor later and rehash transparently on the next successful login.`,
  },
  {
    q: 'how do i handle timezones',
    a: `Store instants in UTC and convert at the edges, with one exception that matters: a future appointment must keep its wall-clock time and its IANA zone name, because "9 a.m. next March" is a promise about a wall clock, not about an instant, and governments edit timezone rules dozens of times a year. Never do arithmetic on local times. The bugs all cluster around the two hours per year that refuse to round-trip.`,
  },
  {
    q: 'how do i profile a memory leak in node',
    a: `Take three heap snapshots: a baseline, one after the suspect operation, one after running it again. Objects allocated in the second window and still alive in the third are your leak, and the DevTools comparison view exists for exactly this. Sort by retained size rather than shallow size, since a small object pinning a large graph is the usual shape. The culprits are boringly consistent: caches with no eviction policy, listeners registered per-request and never removed, and closures captured by something long-lived.`,
  },
  {
    q: 'how do i rate limit an api',
    a: `A token bucket per API key, enforced at the edge before the request touches your application. It permits short bursts while capping the sustained rate, which matches how real clients behave. Return 429 with a \`Retry-After\` header so well-behaved callers can back off without guessing. Key on the account rather than the IP, since one NAT can hide a university and one botnet can span a continent. Then decide what you are actually protecting, capacity or fairness, because those want different numbers.`,
  },
  {
    q: 'why does 0.1 plus 0.2 not equal 0.3',
    a: `Because 0.1 and 0.2 have no exact binary representation, the same way one third has none in decimal. A double stores the nearest representable value, both inputs arrive very slightly high, and the sum rounds to a neighbour of 0.3 rather than 0.3 itself. This is IEEE 754 behaving as specified, not a language bug; every language using hardware floats prints the same digits. Compare with a tolerance, and keep money in integer minor units.`,
  },
  {
    q: 'why is my react component rendering twice',
    a: `StrictMode does it deliberately, in development only. React double-invokes your render, and mounts effects twice, to flush out side effects hiding in code that should be pure, because those bugs otherwise surface only when concurrent rendering replays work. The fix is never to remove StrictMode; it is to make renders pure and effects idempotent with a real cleanup. If production genuinely renders twice, look for a state update during render or a parent recreating your props on every pass.`,
  },
  {
    q: 'why is dns taking so long to propagate',
    a: `Nothing is propagating; the word describes the wrong mental model. DNS is a pull system: every resolver caches your record until its TTL expires, and each resolver's countdown started whenever it last asked. What looks like a slow rollout is thousands of independent timers. The professional move is to drop the TTL to sixty seconds a day before the migration, make the change, verify, then raise it back. Negative caching bites too: querying a record before it exists caches the absence.`,
  },
  {
    q: 'should i use a monorepo',
    a: `It is a tooling decision wearing an architecture costume. The genuine win is atomic cross-cutting change: one commit updates a library and every caller, and nothing can drift. The genuine cost is that naive CI rebuilds the world, so you need change detection and enforced package boundaries from day one, or you inherit the downsides of both layouts. A polyrepo, meanwhile, is just a monorepo whose synchronisation tool is people filing upgrade tickets.`,
  },
  {
    q: 'should i build my own auth',
    a: `The login form is five percent of the work. The rest is the part that gets you breached: password reset without account enumeration, session revocation across devices, token rotation, rate limits on the endpoints attackers actually hit, MFA enrolment and, harder, MFA recovery. A session cookie you can write in an afternoon; the surrounding threat model is a product. Adopt the boring ninety-five percent and spend your novelty budget somewhere users can see it.`,
  },
  {
    q: 'what is the cap theorem actually saying',
    a: `Something much narrower than the slogan. It says only that during a network partition you must choose between serving possibly-stale answers and refusing to answer; consistency and availability are both yours whenever the network is healthy. It is not a menu where you pick two of three, because partition tolerance is not optional in a distributed system. The trade-off you live with daily is the one PACELC adds: even with no partition anywhere, consistency is paid for in latency.`,
  },
  {
    q: 'explain consistent hashing',
    a: `Hash both servers and keys onto the same circle; each key belongs to the first server clockwise from it. The payoff arrives on membership change: adding or removing a server moves only the keys in its arc, roughly one nth of them, where a plain modulo would reshuffle nearly everything and stampede your caches. Real systems place each server at many virtual points on the ring to even out the load. This single idea underpins Dynamo, Cassandra, and most CDNs.`,
  },
  {
    q: 'explain how git stores data',
    a: `As snapshots, not diffs. Every commit points to a tree that maps filenames to blob hashes, and identical content is stored exactly once because everything is addressed by its hash. A branch is a 41-byte file containing a commit id, which is why branching is instant. The delta compression you would expect happens later, inside packfiles, as a pure storage optimisation. It is also why rewriting history is invasive: change one byte in an old commit and every descendant hash changes with it.`,
  },
  {
    q: 'what is flash attention',
    a: `Exact attention, reorganised around the memory hierarchy. Standard attention materialises the full N-by-N score matrix in slow GPU memory; FlashAttention tiles the computation so each block stays in fast on-chip SRAM, folding partial results together with an online softmax so the whole matrix never exists at once. The arithmetic is unchanged and the output is exact. Memory falls from quadratic to linear in sequence length, and because attention is bandwidth-bound rather than compute-bound, wall-clock speed follows.`,
  },
  {
    q: 'how do i paginate an api properly',
    a: `Cursor pagination, not offset. \`OFFSET 100000\` makes the database walk and discard a hundred thousand rows before returning ten, and rows inserted mid-scroll shift every later page so clients see duplicates or gaps. A cursor is an opaque token encoding the last row's sort key: \`WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 10\` is an index seek at any depth. Always include a unique tiebreaker column, or equal timestamps will straddle a page boundary and repeat.`,
  },
  {
    q: 'how do i keep secrets out of git',
    a: `Layer the defences. Environment files stay in \`.gitignore\` with a committed \`.env.example\` documenting the shape; a pre-commit scanner like gitleaks catches the slips; production secrets never live in files at all but come from a manager that injects them at runtime and rotates them. The rule people learn the hard way: once a secret has been pushed anywhere, it is burned. Rotate it immediately, because scrubbing history with filter-repo cleans your repo, not the forks, clones, and scrapers that already saw it.`,
  },
  {
    q: 'how do i test code that calls the network',
    a: `Put a seam where the network is. Wrap the client in an interface you own, test your logic against a fake of that interface, and keep the wrapper itself so thin it barely needs testing. Stub at the HTTP boundary when you must, but assert on behaviour, not on request shape, or every refactor breaks green tests that were telling you nothing. Then add a handful of contract tests that hit the real service in CI, because the bug you actually ship is the one where your mock and reality quietly disagree.`,
  },
  {
    q: 'how do i choose between sql and nosql',
    a: `Start from your queries, not your data. If you can list the access patterns today and they will not change, a key-value or document store gives you those patterns at any scale. If you cannot, and most products cannot, the relational model is the only one that answers questions you have not asked yet, which is why the industry keeps crawling back to Postgres. The honest default: relational until a specific, measured access pattern forces something else, and then only for that pattern.`,
  },
  {
    q: 'why are my kubernetes pods restarting',
    a: `\`kubectl describe pod\` and read the last state, not the current one. Exit code 137 is the OOM killer, and the fix is a memory limit that reflects reality, not optimism, since the JVM and glibc both happily expand into whatever the cgroup allows. A failing liveness probe is the other usual suspect: a probe with a short timeout on an endpoint that does real work turns every latency blip into a restart, which sheds the cache and makes the next blip worse. Liveness should answer one question, "is this process wedged," and nothing else.`,
  },
  {
    q: 'why is my ci build so slow',
    a: `Measure before touching anything, because the answer is usually one stage, not a vibe. The common offenders, in order: dependency installs that ignore the lockfile cache, Docker builds whose layer ordering invalidates everything on each commit, test suites that run serially because nobody passed the parallel flag, and clean builds of code that has not changed. Cache by content hash rather than branch name. A team that waits twenty minutes for CI does not have a build problem; it has a batching problem, because everyone starts stacking untested commits.`,
  },
  {
    q: 'why does utf-8 encode text the way it does',
    a: `It is a self-synchronising variable-length code with ASCII as a strict subset, and each property was a deliberate trade. ASCII bytes stay single bytes, so every 1970s tool keeps working. Continuation bytes carry a distinct bit pattern (\`10xxxxxx\`), so you can drop into the middle of a stream and find the next character boundary without rewinding. Byte-wise sort order matches code-point order for free. It won because it never asked the installed base for permission, which is the whole playbook for replacing infrastructure.`,
  },
  {
    q: 'should i cache this',
    a: `Only after you can answer the second question: how will you invalidate it? A cache is a bet that stale data costs less than recomputation, so price the staleness first. TTLs are the honest default because they promise nothing they cannot keep; explicit invalidation is precise until the day a code path forgets to send it, and that bug is invisible until it matters. Cache as close to the consumer as staleness allows, one layer, not four, since stacked caches interact in ways nobody on the team can predict by the second quarter.`,
  },
  {
    q: 'should i use uuids or auto-increment ids',
    a: `Both, for different jobs. A random UUID in a B-tree primary key scatters every insert across the index, bloating it and evicting hot pages, and under btree-organised storage like InnoDB the damage compounds. So keep a compact integer or UUIDv7 as the internal, clustered key, and expose a separate random identifier at the API edge where unguessability and merge-safety matter. Sequential public ids leak your row counts to anyone who signs up twice; random internal keys tax every join. The split costs one column.`,
  },
  {
    q: 'what is a bloom filter',
    a: `A set that can say "definitely not present" or "probably present" in a few bits per element, no matter how large the elements are. Insertion hashes the key several ways and sets those bit positions; lookup checks them, and any zero means a guaranteed miss. The trick is what it buys: a database can skip reading a disk block, a CDN can skip a cache tier, a browser can check a URL against millions of known-bad ones, all in memory that would not hold one percent of the real set. You cannot delete from one, and the false-positive rate is a dial you pay for in bits.`,
  },
  {
    q: 'what is idempotency and why does it matter',
    a: `An operation is idempotent when doing it twice is the same as doing it once, and it matters because networks force the question. A timeout tells you nothing: the request may have failed, or succeeded with the reply lost, and the only safe response, retrying, will double-charge the card unless the operation tolerates repeats. The standard fix is an idempotency key: the client names the operation, the server stores the result under that name, and replays return the stored answer. Every "exactly-once" system you have heard of is at-least-once delivery wearing this trick.`,
  },
  {
    q: 'explain how the node event loop works',
    a: `One thread runs your JavaScript through a queue of phases: timers, pending callbacks, poll (where I/O completions land), check (\`setImmediate\`), then close handlers, with the microtask queue of promises drained after every single callback, before the loop advances. Nothing preempts you; the loop only proceeds when your callback returns. That is why a tight synchronous loop freezes the whole process, why \`await\` yields but a big \`JSON.parse\` does not, and why "non-blocking" describes the I/O, never your own code. Latency problems in Node are almost always one callback holding the loop hostage.`,
  },
]

/* ── CH2 ─────────────────────────────────────────────────────────────────
   One subject at six depths. Each slider position is a rewrite at that
   depth — its own register, structure, and emphasis — not a fold of a
   fixed text. */

export const ZOOM_DOC = {
  title: 'The Antikythera mechanism',
  levels: [
    `The Antikythera mechanism is a hand-cranked bronze computer, built by Greek engineers twenty-one centuries before such a machine should have been possible.`,

    `Recovered from a Roman-era shipwreck in 1901, the Antikythera mechanism is a geared bronze calculator from the second century BCE that predicted the positions of the sun and moon and the timing of eclipses. Its thirty surviving gears embody a mechanical sophistication that would not be seen again for fourteen hundred years.`,

    `In 1901, sponge divers working a Roman-era wreck off the Greek island of Antikythera hauled up a corroded lump of bronze that proved to be the most sophisticated machine surviving from antiquity. Built in the second century BCE, it packed at least thirty interlocking gears into a wooden case the size of a shoebox. Turning a hand crank swept pointers that tracked the sun, the moon, and the phase of the lunar month, while a spiral dial on the back counted down the 223-month Saros cycle to predict eclipses. A pin-and-slot linkage even reproduced the moon speeding up and slowing down along its orbit. Nothing of comparable complexity appears again in the record for fourteen centuries.`,

    `The lump of bronze that sponge divers raised from the Antikythera wreck in 1901 sat in a museum for decades before anyone grasped what it was: a geared astronomical computer, built in the second century BCE. At least thirty bronze gears survive, cut by hand and meshed into trains that once filled a wooden case no larger than a shoebox. A crank on the side drove the whole assembly, sweeping pointers for the sun and moon around a zodiac dial while a rotating ball showed the moon's phase. The machine knew the sky's irregularities: a pin sliding in a slotted wheel made the lunar pointer quicken and slacken across the month, mimicking what we now explain as an elliptical orbit. On the back, one spiral dial stepped through the 223 lunar months of the Saros cycle to forecast eclipses, and a second tracked the nineteen-year Metonic cycle that reconciles lunar months with the solar year. In 2005, X-ray tomography saw through the corrosion and read thousands of engraved Greek characters: an instruction manual, naming the cycles and explaining the dials. One small subsidiary dial even counted the four-year round of Panhellenic games, the Olympics among them. Nothing else like it survives from the next fourteen hundred years of human history.`,

    `On a spring day in 1901, sponge divers working the wreck of a Roman cargo ship off Antikythera brought up statues, coins, amphorae, and one unpromising lump of corroded bronze. Months later the lump split open in the National Archaeological Museum in Athens, exposing the unmistakable profile of gear teeth, and archaeology acquired its most stubborn anomaly. The device, built in the second century BCE, held at least thirty interlocking bronze gears in a wooden case the size of a shoebox. A hand crank drove pointers around a front zodiac dial for the sun and moon and spun a small silvered ball to show the lunar phase. Its makers engineered the sky's imperfections directly into the bronze: a pin-and-slot coupling between two wheels made the moon pointer run fast and slow across the month, a mechanical rendering of the lunar theory Hipparchus had worked out a generation earlier. The back face carried two great spirals, one stepping through the 223 lunar months of the Saros cycle to forecast eclipses, the other tracking the nineteen-year Metonic cycle that squares lunar months with solar years. X-ray tomography in 2005 finally read the thousands of characters engraved on its plates, a built-in manual naming the cycles and describing each display. The month names belong to a Corinthian family of calendars, hinting at Syracuse and, some argue, an engineering lineage running back to Archimedes. Tooth counts recovered from the scans, 223, 127, and 53 among them, encode the underlying astronomical ratios directly in the gearing, with the awkward 53 appearing twice, exactly where Hipparchan lunar theory demands it. A subsidiary dial counts the four-year cycle of the Panhellenic games. Fourteen centuries pass before anything of comparable mechanical ambition appears again.`,

    `The device now catalogued as the Antikythera mechanism survives as 82 fragments of corroded bronze, the seven largest designated A through G, recovered in 1901 from a first-century BCE Roman shipwreck off the island of Antikythera and held today by the National Archaeological Museum in Athens. Constructed in the late second century BCE, it is the only geared astronomical computer known from antiquity, and its existence forces a wholesale revision of what Hellenistic engineering is presumed capable of. Fragment A alone preserves 27 of the roughly 30 known gears, hand-cut with teeth about a millimetre across and originally housed in a wooden case comparable in size to a shoebox. A side crank drove the trains through the largest wheel, sweeping pointers for the sun and moon around a front zodiac dial ringed by an Egyptian calendar scale, while a rotating hemisphere displayed the phase of the moon. The first lunar anomaly was modelled by a pin-and-slot coupling between two wheels mounted on slightly offset axes, varying the lunar pointer's angular velocity in agreement with the lunar theory of Hipparchus; the epicyclic mounting of that assembly is engineering not otherwise attested for another millennium and a half. The rear face carried two spiral dials: an upper 235-month Metonic calendar with subsidiary dials for the 76-year Callippic refinement and the four-year cycle of Panhellenic games, and a lower 223-month Saros dial forecasting eclipse opportunities, its glyphs distinguishing solar from lunar events, corrected by a small Exeligmos dial for the eight-hour drift between successive Saros periods. Derek de Solla Price's 1974 study "Gears from the Greeks" established the first serious reconstruction of the gearing from radiographs; the decisive advance came in 2005, when microfocus X-ray computed tomography and surface imaging recovered more than three thousand characters of engraved Greek, published by Freeth and colleagues in Nature in 2006. Those inscriptions amount to a user's manual, naming the cycles, describing the displays, and listing risings and settings of stars keyed to the zodiac. The recovered tooth counts, 223, 127, and 53 among them, encode the period relations directly, and the otherwise inexplicable duplication of the 53-tooth gear falls precisely where Hipparchan lunar theory requires it. Month names on the Metonic dial belong to the Corinthian family of calendars, pointing to Corinth or its colonies, with Syracuse, the city of Archimedes, a much-debated candidate; Cicero, writing in the first century BCE, describes a comparable sphere of Archimedes carried to Rome in 212 BCE. The front-plate inscriptions imply a planetary display, and the 2021 UCL model reconstructs a ring system presenting the five known planets on concentric outputs, though no planetary gearing survives. Whether the object served as a teaching instrument, an astrological aid, an aristocratic showpiece, or all three at once remains unsettled; what is settled is that someone in the Greek world could compute the heavens in bronze, and that the tradition behind it left no other survivor.`,
  ],
}

export const ZOOM_LABELS = ['', 'HEADLINE', 'ABSTRACT', 'SUMMARY', 'ARTICLE', 'FEATURE', 'MONOGRAPH']

/* ── CH3 ─────────────────────────────────────────────────────────────────
   Continuation fragments, combined into a field of parallel futures.
   Each commit advances the story to its next stage — incident, discovery,
   root cause, resolution, epilogue — so a walked path reads as one tale. */

export const STEM = 'The team shipped it on a Friday and'

const STAGES = [
  [ // the incident (continues "…on a Friday and")
    ['nobody noticed until', 'the dashboards stayed green until', 'it held for sixty-one hours until',
     'the pager stayed silent until', 'traffic looked completely normal until', 'the error budget sat untouched until',
     'the weekend passed quietly until', 'even the flaky tests kept passing until'],
    ['the Monday batch window', 'a cache node in Frankfurt', 'the 04:00 retry storm',
     'an SDK three majors behind', 'the nightly reconciliation job', 'the first real autoscale event',
     'a single customer in Sydney', 'the billing cron'],
    ['found the off-by-one.', 'began replaying dead letters.', 'doubled every row it touched.',
     'timed out against the new index.', 'read a column that no longer existed.', 'exposed the migration nobody ran.',
     'quietly dropped a third of the events.', 'surfaced eleven months of clock skew.'],
  ],
  [ // the discovery
    ['The on-call engineer', 'A staff engineer on holiday', 'The intern who wrote the runbook',
     'Whoever still had a laptop open', 'The tech lead, phone at three percent,', 'A support agent in the Berlin office',
     'The newest hire on the team', 'Someone from an entirely different org'],
    ['traced it to', 'bisected the deploys down to', 'found the smoking graph next to',
     'correlated the spike with', 'pulled one thread and unravelled', 'diffed two configs and hit',
     'followed the request id into', 'grepped the logs straight into'],
    ['a feature flag stuck at fifty percent.', 'a mutex nobody remembered writing.', 'a TODO from 2019 that had become load-bearing.',
     'a timezone conversion applied twice.', 'a queue with no consumer since March.', 'an env var that differed by one character.',
     'a race that fired once per hundred thousand requests.', 'a cache key missing the tenant id.'],
  ],
  [ // the root cause
    ['The real cause was worse:', 'Underneath that sat another layer:', 'The postmortem opened with a confession:',
     'Slack went silent when someone posted the diff:', 'The whiteboard filled before anyone said it aloud:', 'Then came the part no one had budgeted for:',
     'The second hour of debugging told the truth:', 'It got very quiet on the call when they realised'],
    ['the fallback path', 'the "temporary" shim from last year', 'the disaster-recovery region',
     'the abstraction everyone had praised', 'the test that had never once failed', 'the monitoring pipeline itself',
     'the vendor SDK', 'the config service'],
    ['had been failing silently for weeks.', 'depended on the very thing it was guarding.', 'had never been exercised in production.',
     'was reading from a snapshot of last quarter.', 'held the only copy of the truth.', 'had retried itself into a feedback loop.',
     'was the single point of failure it existed to remove.', 'trusted an input nothing validated.'],
  ],
  [ // the resolution
    ['The fix shipped', 'The revert landed', 'A four-line patch went out',
     'The migration finally ran clean', 'The flag flipped back', 'The rollback completed',
     'A hotfix left main', 'The workaround went live'],
    ['at 02:40 with three reviewers watching,', 'behind a canary at one percent,', 'from an airport lounge over hotel wifi,',
     'with the CEO lurking in the incident channel,', 'after the third attempted rollback,', 'while the graphs were still falling,',
     'ninety seconds before the SLA breached,', 'with the whole team on the bridge,'],
    ['and the queues drained by sunrise.', 'and nobody dared touch main for a week.', 'and the runbook gained a chapter titled "never again."',
     'and the error rate fell off a cliff, the good way.', 'and the on-call rotation gained two names.', 'and the dashboards went boring again, which was the point.',
     'and someone framed a printout of the graph.', 'and the postmortem ran nineteen pages, all blameless.'],
  ],
  [ // the epilogue
    ['Two quarters later,', 'At the next offsite,', 'In the retro,',
     'A year on,', 'When the new hires asked about it,', "On the incident's first anniversary,",
     'By the time the next audit came around,', 'Long after everyone involved had changed teams,'],
    ['the outage had become', 'the graph resurfaced as', 'the whole night had hardened into',
     'the patch was being cited as', 'the story had grown into', 'the ticket lived on as',
     'the incident number was shorthand for', 'the fix was taught as'],
    ['a slide in the onboarding deck.', 'the reason the linter has that one strange rule.', 'a legend with three mutually exclusive versions.',
     'the canonical argument for staging parity.', 'a warning comment eleven lines long.', 'the reason Fridays are for docs now.',
     'proof that boring architecture wins.', 'a conference talk with a standing ovation.'],
  ],
]

// deterministic integer mixer — same seed, same field
const mix = (x) => {
  x = (x ^ 61) ^ (x >>> 16)
  x = (x + (x << 3)) | 0
  x = x ^ (x >>> 4)
  x = Math.imul(x, 0x27d4eb2d)
  x = x ^ (x >>> 15)
  return x >>> 0
}

export const branches = (seed, stage = 0, n = 48) => {
  const [A, B, C] = STAGES[Math.min(stage, STAGES.length - 1)]
  const out = []
  const seen = new Set()
  for (let i = 0; out.length < n && i < n * 8; i++) {
    const s = `${A[mix(seed * 131 + i * 7 + 1) % A.length]} ${B[mix(seed * 173 + i * 11 + 2) % B.length]} ${C[mix(seed * 197 + i * 13 + 3) % C.length]}`
    if (seen.has(s)) continue
    seen.add(s)
    out.push(s)
  }
  return out
}

/* ── CH4 ─────────────────────────────────────────────────────────────────
   Interface schemas. The panel is model output, re-emitted per keystroke,
   and the request text parameterises the controls: numbers, cities,
   colours, and durations in the prompt land in the fields. */

const firstNum = (t) => {
  const m = t.match(/(\d+(?:\.\d+)?)/)
  return m ? Number(m[1]) : null
}

const minutesIn = (t) => {
  let m = t.match(/(\d+)\s*(?:h\b|hours?|hrs?)/)
  if (m) return Number(m[1]) * 60
  m = t.match(/(\d+)\s*(?:m\b|min\b|mins?|minutes?)/)
  if (m) return Number(m[1])
  if (/hour and a half/.test(t)) return 90
  if (/half an hour/.test(t)) return 30
  if (/\bhour\b/.test(t)) return 60
  return null
}

const CITIES = {
  delhi: 'DEL', mumbai: 'BOM', bangalore: 'BLR', tokyo: 'HND', osaka: 'KIX',
  london: 'LHR', paris: 'CDG', 'new york': 'JFK', nyc: 'JFK', singapore: 'SIN',
  sydney: 'SYD', berlin: 'BER', dubai: 'DXB', 'san francisco': 'SFO', seoul: 'ICN',
  amsterdam: 'AMS', zurich: 'ZRH', istanbul: 'IST',
}

const HUES = {
  red: 5, orange: 30, yellow: 55, olive: 80, green: 140, teal: 180,
  cyan: 195, blue: 225, indigo: 250, purple: 275, violet: 285, magenta: 305, pink: 330,
}

export const SCHEMAS = [
  {
    keys: ['timer', 'pomodoro', 'focus', 'countdown', 'stopwatch'],
    name: 'focus timer',
    fields: [
      { t: 'range', label: 'session', min: 5, max: 90, step: 5, val: 25, unit: 'min' },
      { t: 'range', label: 'break', min: 1, max: 30, step: 1, val: 5, unit: 'min' },
      { t: 'chips', label: 'end of session', opts: ['chime', 'silence', 'speak'], val: 'chime' },
      { t: 'check', label: 'block notifications while running', val: true },
    ],
    action: 'start session',
    derive: (t) => ({
      session: minutesIn(t),
      'end of session': /quiet|silen/.test(t) ? 'silence' : /speak|voice|tell me/.test(t) ? 'speak' : null,
    }),
  },
  {
    keys: ['flight', 'fly', 'travel', 'trip', 'ticket', 'airport', 'nonstop', 'non-stop', 'red-eye', 'book', ...Object.keys(CITIES)],
    name: 'flight search',
    fields: [
      { t: 'text', label: 'from', val: 'DEL' },
      { t: 'text', label: 'to', val: 'HND' },
      { t: 'chips', label: 'cabin', opts: ['economy', 'premium', 'business'], val: 'economy' },
      { t: 'range', label: 'max stops', min: 0, max: 3, step: 1, val: 1, unit: '' },
      { t: 'check', label: 'only overnight departures', val: false },
    ],
    action: 'search 214 carriers',
    derive: (t) => {
      const found = []
      for (const [name, code] of Object.entries(CITIES)) {
        const i = t.indexOf(name)
        if (i >= 0) found.push({ i, code })
      }
      found.sort((a, b) => a.i - b.i)
      const o = {}
      for (const f of found) {
        const before = t.slice(Math.max(0, f.i - 6), f.i)
        if (/from\s*$/.test(before)) o.from = f.code
        else if (/to\s*$/.test(before)) o.to = f.code
      }
      if (o.from == null && o.to == null && found.length) {
        if (found[1]) { o.from = found[0].code; o.to = found[1].code }
        else o.to = found[0].code
      }
      if (/business/.test(t)) o.cabin = 'business'
      else if (/premium/.test(t)) o.cabin = 'premium'
      if (/non.?stop|direct/.test(t)) o['max stops'] = 0
      if (/overnight|red.?eye/.test(t)) o['only overnight departures'] = true
      return o
    },
  },
  {
    keys: ['pizza', 'order', 'food', 'lunch', 'dinner', 'eat'],
    name: 'order',
    fields: [
      { t: 'chips', label: 'base', opts: ['thin', 'pan', 'sourdough'], val: 'sourdough' },
      { t: 'range', label: 'size', min: 8, max: 18, step: 2, val: 12, unit: 'in' },
      { t: 'chips', label: 'heat', opts: ['none', 'medium', 'unwise'], val: 'medium' },
      { t: 'check', label: 'leave at door', val: true },
    ],
    action: 'place order',
    derive: (t) => {
      const m = t.match(/(\d+)\s*(?:in\b|inch|["”])/)
      return {
        size: m ? Number(m[1]) : null,
        base: /thin/.test(t) ? 'thin' : /pan|deep/.test(t) ? 'pan' : /sourdough/.test(t) ? 'sourdough' : null,
        heat: /extra hot|very spicy|unwise/.test(t) ? 'unwise' : /spicy|hot/.test(t) ? 'medium' : /mild|plain|no spice/.test(t) ? 'none' : null,
        'leave at door': /hand|in person|ring|doorbell/.test(t) ? false : null,
      }
    },
  },
  {
    keys: ['split', 'bill', 'budget', 'expense', 'money', 'owe'],
    name: 'split a bill',
    fields: [
      { t: 'range', label: 'total', min: 10, max: 500, step: 10, val: 180, unit: '' },
      { t: 'range', label: 'people', min: 2, max: 12, step: 1, val: 4, unit: '' },
      { t: 'chips', label: 'tip', opts: ['0%', '10%', '18%', '22%'], val: '18%' },
      { t: 'check', label: 'round up to whole units', val: true },
    ],
    action: 'settle',
    derive: (t) => {
      const WORDS = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 }
      const head = '(?:people|of us|friends|ways?|persons?)'
      let people = null
      const pd = t.match(new RegExp(`(\\d+)\\s*${head}`))
      const pw = t.match(new RegExp(`(${Object.keys(WORDS).join('|')})\\s*${head}`))
      if (pd) people = Number(pd[1])
      else if (pw) people = WORDS[pw[1]]
      const tip = t.match(/(\d+)\s*%/)
      const nums = [...t.matchAll(/(\d+(?:\.\d+)?)/g)].map((m) => Number(m[1]))
      const total = nums.find((n) => n !== people && (!tip || n !== Number(tip[1])))
      const tips = [0, 10, 18, 22]
      return {
        total: total ?? null,
        people,
        tip: tip ? `${tips.reduce((a, b) => (Math.abs(b - Number(tip[1])) < Math.abs(a - Number(tip[1])) ? b : a))}%` : /no tip/.test(t) ? '0%' : null,
      }
    },
  },
  {
    keys: ['color', 'colour', 'palette', 'theme', 'design'],
    name: 'palette',
    fields: [
      { t: 'range', label: 'hue', min: 0, max: 360, step: 5, val: 195, unit: '°' },
      { t: 'range', label: 'saturation', min: 0, max: 100, step: 5, val: 60, unit: '%' },
      { t: 'chips', label: 'harmony', opts: ['mono', 'analogous', 'triad', 'split'], val: 'analogous' },
      { t: 'check', label: 'check AA contrast', val: true },
    ],
    action: 'export tokens',
    derive: (t) => {
      const hue = Object.keys(HUES).find((c) => t.includes(c))
      return {
        hue: hue ? HUES[hue] : null,
        saturation: /muted|moody|dust|pastel|soft/.test(t) ? 35 : /vivid|neon|electric|bold/.test(t) ? 90 : null,
        harmony: /mono/.test(t) ? 'mono' : /triad/.test(t) ? 'triad' : /split/.test(t) ? 'split' : null,
      }
    },
  },
  {
    keys: ['workout', 'gym', 'run', 'exercise', 'train', 'lift'],
    name: 'workout builder',
    fields: [
      { t: 'range', label: 'duration', min: 10, max: 120, step: 5, val: 45, unit: 'min' },
      { t: 'chips', label: 'focus', opts: ['push', 'pull', 'legs', 'full body'], val: 'full body' },
      { t: 'range', label: 'intensity', min: 1, max: 10, step: 1, val: 6, unit: '/10' },
      { t: 'check', label: 'include warm-up and cool-down', val: true },
    ],
    action: 'build session',
    derive: (t) => ({
      duration: minutesIn(t),
      focus: /push|chest|shoulder/.test(t) ? 'push' : /pull|back\b|row/.test(t) ? 'pull' : /leg|squat/.test(t) ? 'legs' : null,
      intensity: /easy|light|recovery/.test(t) ? 3 : /hard|brutal|max/.test(t) ? 9 : null,
    }),
  },
  {
    keys: ['playlist', 'music', 'songs', 'mix', 'tracks'],
    name: 'playlist',
    fields: [
      { t: 'chips', label: 'mood', opts: ['focus', 'hype', 'late night', 'sunday'], val: 'focus' },
      { t: 'range', label: 'length', min: 15, max: 240, step: 15, val: 60, unit: 'min' },
      { t: 'range', label: 'discovery', min: 0, max: 100, step: 10, val: 30, unit: '%' },
      { t: 'check', label: 'no repeats from last week', val: true },
    ],
    action: 'assemble tracks',
    derive: (t) => ({
      length: minutesIn(t),
      mood: /hype|party|pump|energy/.test(t) ? 'hype' : /late|night|2am|dark/.test(t) ? 'late night' : /sunday|chill|lazy|slow/.test(t) ? 'sunday' : /focus|work|study|deep/.test(t) ? 'focus' : null,
      discovery: /new|discover|fresh|surprise/.test(t) ? 80 : /familiar|favourites|favorites|comfort/.test(t) ? 0 : null,
    }),
  },
  {
    keys: ['meeting', 'schedule', 'calendar', 'standup', 'sync', '1:1', 'invite'],
    name: 'find a slot',
    fields: [
      { t: 'range', label: 'length', min: 15, max: 90, step: 15, val: 30, unit: 'min' },
      { t: 'chips', label: 'when', opts: ['morning', 'afternoon', 'late'], val: 'morning' },
      { t: 'range', label: 'attendees', min: 2, max: 20, step: 1, val: 4, unit: '' },
      { t: 'check', label: 'agenda required to join', val: false },
    ],
    action: 'propose 3 slots',
    derive: (t) => {
      const a = t.match(/(\d+)\s*(?:people|attendees|folks|of us)/)
      return {
        length: minutesIn(t),
        when: /morning|early/.test(t) ? 'morning' : /afternoon/.test(t) ? 'afternoon' : /evening|late/.test(t) ? 'late' : null,
        attendees: a ? Number(a[1]) : null,
        'agenda required to join': /agenda/.test(t) ? true : null,
      }
    },
  },
]

export const DEFAULT_SCHEMA = {
  name: 'unit converter',
  fields: [
    { t: 'range', label: 'amount', min: 1, max: 100, step: 1, val: 42, unit: '' },
    { t: 'chips', label: 'from', opts: ['km', 'mi', 'nmi'], val: 'km' },
    { t: 'chips', label: 'to', opts: ['km', 'mi', 'nmi'], val: 'mi' },
  ],
  action: 'convert',
  derive: (t) => {
    const m = t.match(/(\d+(?:\.\d+)?)\s*(km|mi|nmi)\b(?:\s*(?:to|in|as|→)\s*(km|mi|nmi)\b)?/)
    if (!m) return { amount: firstNum(t) }
    return { amount: Number(m[1]), from: m[2], to: m[3] ?? null }
  },
}

const clampTo = (f, v) => Math.min(f.max, Math.max(f.min, Math.round(v / f.step) * f.step))

export const pickSchema = (text) => {
  const t = text.toLowerCase()
  const base = SCHEMAS.find((s) => s.keys.some((k) => t.includes(k))) ?? DEFAULT_SCHEMA
  const over = base.derive ? base.derive(t) : {}
  return {
    ...base,
    fields: base.fields.map((f) => {
      let val = over[f.label]
      if (val == null) return { ...f }
      if (f.t === 'range') val = clampTo(f, val)
      if (f.t === 'chips' && !f.opts.includes(val)) return { ...f }
      return { ...f, val }
    }),
  }
}
