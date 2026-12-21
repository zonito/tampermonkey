# X Feed Collector

Read-only Tampermonkey capture for X search feeds. Phase 1 prototype: it
captures tweets, it does not judge them. Filtering (Jev/Clef-2 noise vs
signal), validation against reliable sources, and Memos are Phase 2 and are
explicitly not in this script.

## What it does

- Runs only on `x.com/search` and `twitter.com/search`, logged in, with
  Tampermonkey on.
- Captures new tweets from the search feed with tweet id, author handle and
  name, text, created time, like/reply/repost/quote/view counts, cashtags,
  hashtags, urls and mentions.
- Dedupes by tweet id: the same tweet is never sent twice in one session.
- Queues unsent tweets in Tampermonkey storage and retries with backoff
  (5s, 15s, 30s, 60s, 120s, then 120s). A failed send never drops a tweet.
- Shows a small panel (bottom right): version, query, server query and
  chunk i/n, watched yes/no, queries fetched time with stale flag, query
  source, generated time, ticker count, captured,
  sent, queued, last capture time and source, collector status, plus
  auto-refresh
  state (on/off and interval, last refresh, next refresh, visible/hidden,
  the last rotation attempt, the next rotation target, the backfill outcome, and the last
  refresh/skip log line). Only three primary controls sit under the
  rows — Pause/Resume, Auto-refresh ON/OFF and one interval dropdown
  (5/10/15 min). Both URL settings hide behind the collapsed
  `⚙ Settings` gear, Download JSON is a small text link, and the bottom
  note is one short line (`Read-only. Minimized tabs refresh
  best-effort.`) with the full explanation behind the `?` toggle.
  Long values (chunk match, query source) wrap in full in the wider
  panel instead of truncating. Since v0.3.6 an amber warning box
  (hidden when all is well) surfaces stall / capture-health /
  backfill-health / unmatched / update warnings in plain words, and the rotation
  journal (last 3 attempts with outcomes) sits behind `?`.
- Auto-refresh (v0.2.0, default ON at 10 minutes): reloads the search
  page on a timestamp deadline so the feed keeps capturing while the
  window is minimized or in the background. Minimized running is
  best-effort, not guaranteed; see "Auto-refresh and background tabs"
  below before relying on it.
- Server-driven watchlist queries (v0.3.0, AH-2168): fetches cashtag
  chunks from Varuna (`GET /v1/vendors/x/search-queries`, default
  `http://127.0.0.1:8400/...`) on load and every 15 minutes, watches
  the tickers actually owned (shares plus open option underlyings,
  derived server-side from Kubera), and rotates one chunk per refresh
  interval. See "Dynamic server queries" below.
- Works standalone with no collector: capture, panel and Download JSON all
  work when nothing is listening on the collector URL.
- Capture fix (v0.3.2, AH-2262): follows X's jf frontend — search
  operation `SearchByRawQuery` (was `SearchTimeline`) matched by name
  plus a generic GraphQL parse net, and a link-centric DOM fallback
  for markup without testids. See "How capture works".
- Rotation fix (v0.3.3, AH-2274): chunk matching compares ticker sets,
  not raw strings — case, `OR`/`or` case, whitespace and ticker order
  are ignored, so an X-rewritten lowercase-`or` address bar still
  matches its chunk. On a page matching no chunk, the next refresh
  rotates from the persisted chunk instead of plain-reloading in
  place, and the panel shows `unmatched` instead of silently pinning.
- Rotation navigation fix (v0.3.4, AH-2277): v0.3.3 computed the right
  target but the tab kept reloading onto the same chunk — the
  sandbox `window.location.href` silently did not navigate the real
  page. Navigation now goes through `unsafeWindow` (window fallback),
  every attempt is persisted before navigating and shown in the
  panel Last rotation row, a target equal to the current URL is
  skipped, a 60s watchdog resets stuck navigating/reloadPending
  flags, and a post-navigation self-check re-navigates to the
  expected chunk (max 2 retries) if the landed page is wrong.
- Panel cleanup (v0.3.5, AH-2287): clean and uncluttered, detail behind
  a tap. The bottom note collapses to one short line with the full
  read-only/background explanation behind `?`; both URL inputs and
  their Save buttons move behind the collapsed `⚙ Settings` gear; the
  5/10/15 min button triple becomes one dropdown; Download JSON
  becomes a small text link; a Version row shows the running script
  version; a Next rotation row shows where the next refresh rotates
  (same target the refresh computes, fallback flagged) before it
  happens; and long values wrap in full instead of truncating. Every
  pre-existing row and all capture behaviour are unchanged.
- Robustness guards (v0.3.6, AH-2288): the panel gains a warning box
  (hidden until something is wrong) plus a rotation journal behind
  the same `?` toggle. Rotation stall detection warns when 2
  consecutive refreshes land on the same chunk (or stay unmatched)
  and attempts recovery by navigating via the page window; an hourly
  header-only check warns `Update available: vX.Y.Z` when the raw
  script is newer than the running one; the journal keeps the last 3
  rotation attempts (from, to, outcome, time) in GM storage; an
  unmatched tab is explained in plain words with the next chunk; and
  2 consecutive zero-capture refreshes with queries fetching fine
  warn about a likely X layout change. Every AH-2287 row and all
  capture behaviour (read-only, dedupe, queue+retry, cadence,
  server-driven queries) are unchanged. See "Robustness guards"
  below.
- Scroll-backfill after rotation (v0.3.7, AH-2289): rotation visits
  each chunk once per cycle (~15 min at 3 chunks × 5 min visible),
  but a fresh page shows only the newest ~20 tweets, so anything
  posted while the chunk was unobserved and already scrolled past
  the viewport was never captured. After every load (rotation,
  manual reload, first load) the collector now scrolls the timeline
  down in steps until the first already-seen tweet id appears or a
  cap hits. See "Scroll-backfill after rotation" below.
- Scroll-backfill (v0.3.7, AH-2289): after every load/rotation, once
  the initial capture settles, the timeline scrolls down in steps
  until an already-seen tweet id proves the gap closed (`42 new,
  gap closed`), capped at 100 new tweets / 30s of active scrolling /
  the rotation deadline. Busy chunks scroll more, quiet chunks stop
  at once, and tweets posted while a chunk was unobserved (~15 min)
  are no longer lost past the first viewport. See "Scroll-backfill"
  below.
- Scroll-backfill boundary (v0.3.8, AH-2301): after a material $NBIS
  tweet posted during the other chunk's rotation slot was never
  captured (16 Dec 21:00Z), gap closing became boundary-based: each
  chunk persists a boundary id (deepest contiguously covered tweet)
  that only a gap-closed finish advances, and backfill scrolls until
  a captured id reaches that boundary — a fresh first page from an
  earlier visit no longer seals an open hole below it. Scroll
  progress counts deepest-id advance (re-walking seen tweets above
  an open hole is progress), caps are 500 new / 120s active (raised in v0.3.13), and
  making the tab visible again re-runs an unclosed backfill (hidden
  timers are throttled to ~1/min and X does not paginate hidden).
  Varuna's search-feed status flags dense-surrounded capture holes.
- Scroll-backfill verdict hardening (v0.3.11, AH-2324): on 17 Dec
  evening the panel claimed `0 new, gap closed` with no scrolling
  while Varuna status showed 515-590s capture gaps on both chunks.
  Root cause: DOM capture emitted one tweet per `/status/` link, so
  a quote-card link to an ancient tweet inside a fresh first page
  satisfied the boundary test and sealed the hole below the page.
  DOM capture now emits only each cell's primary (timestamp) link;
  a batch closes the gap only when one connected timeline segment
  straddles the persisted boundary (legacy state: connected
  snapshot overlap, boundary set to the segment bottom); the
  visibility re-run keeps the frozen snapshot instead of
  re-freezing this load's captures; a server regroup purges
  per-chunk state for ticker sets that no longer exist; a scroll
  path that never engages (shortcut close without a boundary
  anchor while fresh tweets arrived, or scrolling that never moves
  the timeline) warns in the panel; GraphQL delivery is counted
  per load with a DOM-only warning, and interception injects a
  page-realm hook at document-start (direct patch as fallback).
- Live hole fix (v0.3.12, AH-2328): v0.3.11 still left ~520s holes
  on both chunks live (new chunk-1 hole 21:22:27-21:31:07, 17 Dec,
  tab alive and rotating). Two mechanisms: DOM scans handed the
  gap verdict one aggregated batch of every rendered cell, so a
  stray deep cell in a fresh viewport straddled the boundary and
  sealed the inter-visit window below the fold; and fixed 1.2s dig
  steps outran X pagination/rendering, ending digs `no-more` before
  the next page mounted. DOM cells now ingest as single-cell
  verdict batches, dig steps wait for the render to settle
  (deepest-id advance, up to 8s since v0.3.13) before scrolling again, and the
  page-realm GraphQL hook retries on load if document-start ran
  before `documentElement` existed.
- Dig reliability follow-up (v0.3.13, AH-2328): v0.3.12 still
  missed whole windows on several live visits (22:04-22:19Z
  top-only bursts, 436s/465s holes). The settle timeout rose to
  8s, caps rose to 500 new / 120s active, a container scroller
  that stops advancing the timeline falls back to window
  scrolling (a detached scroller is re-found), and a dig ending
  `no-more`/capped with over 30s left in the visit window
  restarts once in place on the same snapshot/coverage chain
  instead of leaving the hole for the next cycle.
- Both-surface dig steps (v0.3.14, AH-2328): single-surface steps
  only moved whichever surface was chosen, and the first overflow
  ancestor could be a decoy container — a window-scrolled timeline
  never paginated under container steps (and vice versa), reading
  as top-only visits. The scroller pick now takes the
  largest-overflow ancestor, every dig step scrolls both the
  container and the window (both restored at dig end), and
  window-only steps that stop advancing adopt a container
  scroller found mid-dig.
- Source-side search filters (v0.3.9, AH-2302): every search URL the
  collector builds now appends ` -filter:replies -filter:retweets
  lang:en` to the chunk query (keeping `&f=live`), so replies, reposts
  and non-English posts are filtered by X at the source instead of
  being captured and dropped server-side afterwards. No engagement
  floor, no verified filter and no date window are applied — they
  would kill early breaking-news signal or fight rotation/backfill.
  Chunk matching is unchanged: it compares ticker sets, and the suffix
  carries no cashtags, so a suffixed page query still resolves to its
  chunk (and keys the same per-chunk backfill state). The suffixed
  query is also the batch query sent to ingest, consistently for every
  capture from v0.3.9 on.
- Timer-stall instrumentation (v0.3.10, AH-2317): after the
  17 Dec overnight stall (last timer refresh 00:25, recovery only
  via the load-time stall detector at 07:58), every 15s auto-refresh
  tick persists its time, and long tick gaps, gate skips, the
  6h-hidden stop and catch-ups are kept in a persisted diagnostics
  ring exported in Download JSON (`timerDiagnostics`), so evidence
  survives reloads. The panel warns when no timer refresh has run
  for over 30 minutes while the tab is visible, and becoming
  visible (or loading) with an overdue refresh fires on the next
  tick. A frozen/discarded hidden tab still cannot tick — the
  tick-gap entry plus the catch-up on thaw are the visible trail.
- Deduplication and replay safety (v0.3.25, AH-2692): every captured
  record carries a stable `recordId` (`x:tweet:<tweet id>`, derived
  only from the tweet id, so GraphQL and DOM deliveries of the same
  tweet under different queries share one identity). Ingestion is
  idempotent (`ingestBatchIdempotent`): replaying a captured chunk
  or re-delivering the same records inserts zero duplicates in any
  order, invalid records are rejected with a reason (`not-a-record`,
  `missing-id`, `invalid-id`) instead of being silently dropped, and
  the seen-id set persists across reloads (bounded to 5000). A
  per-capture-session dedupe report (`seen`, `inserted`,
  `duplicate`, `rejected` with `rejectedByReason`) rides Download
  JSON (`dedupeReport`, plus the read-only `dedupeAudit` over the
  session's captured records) and the collector payload as data
  only — no panel or UI change, and capture/backfill behaviour is
  otherwise unchanged. No credential or cookie values are printed.
- Capture-health self-test (v0.3.24, AH-2603): reporting only. Pure
  helpers scan already-captured tweets per chunk for windows of at
  least 5 minutes with no capture, report each hole window
  (start, end, duration, surrounding tweet ids), and classify its
  likely cause — `429` (X rate-limited the search request),
  `pagination` (dig ran but pagination stalled or capped), or
  `idle` (no failure evidence; quiet feed or idle/hidden tab).
  `429` outranks `pagination`, which outranks `idle`. A synthetic
  self-test (`runCaptureHealthSelfTest`) proves continuous capture
  stays clean, sub-threshold gaps stay clean, and the known
  9-minute window is found exactly; Download JSON carries the same
  report as `captureHealth` over the session's captured tweets and
  per-chunk visit state. No capture, dig, rotation, hook or queue
  behaviour changes — the detector only reads what was captured.

## What it never does

- Never likes, follows, posts, reposts, bookmarks or DMs. Never clicks any
  X UI. Never POSTs anything to x.com.
- Never reads cookies, tokens or DMs. The only outbound POST is the captured
  tweets to the configured collector URL.
- Never sends the same tweet twice in a session.

## Install

1. Tampermonkey installed and on in your browser.
2. Open the raw script URL and Tampermonkey offers the install:
   `https://raw.githubusercontent.com/zonito/tampermonkey/main/scripts/x-feed-collector.user.js`
3. Confirm the install. No settings needed for the default behaviour.

## Test on live search (manual, about 2 minutes)

This VM has no logged-in X browser session, so the live test was not run
here. Run it in your own browser:

1. Open `https://x.com/search?q=%24CBRS%20OR%20%24NBIS&f=live` while logged
   in to X. The panel appears bottom right.
2. Scroll the feed slowly. Captured count rises, each new tweet appears once.
3. Open the same search in a second tab: tweets already captured in the
   first tab are not re-sent from the second tab in the same session only
   when the same Tampermonkey session is shared; each tab keeps its own
   seen set, so expect overlap across tabs, not within one tab.
4. With no collector running, Queued rises and Collector shows
   `unreachable`. Press Download JSON: the file holds every captured tweet.
5. Start a collector (see below) and reload the search page: the restored
   queue drains, Sent rises, Queued falls to 0, Collector shows `ok`.

## Manual test: auto-refresh minimized (Zonito)

No live X test has been run from the build VM (there is no logged-in X
session there); the node tests below are synthetic only. Run this in
your own browser and report the actual intervals observed:

1. Install from the raw URL:
   `https://raw.githubusercontent.com/zonito/tampermonkey/main/scripts/x-feed-collector.user.js`
2. Do the owner setup steps above (pin the tab, keep `x.com` active in
   Chrome Performance settings, Energy Saver off, Chrome stays open).
3. Open the `$CBRS OR $NBIS` live search
   (`https://x.com/search?q=%24CBRS%20OR%20%24NBIS&f=live`) and confirm
   the panel shows Auto-refresh ON at 10 min.
4. Minimize the window for 15 minutes. Return and check: the panel
   reload log shows a reload while hidden (Visibility row / log line),
   Last refresh advanced, and Captured grew (or stayed flat only if the
   feed itself was quiet, which the log timestamps help separate).
5. Minimize for 2 hours. Return and check again. Note the actual
   intervals between the logged reloads: expect roughly 10 minutes
   plus/minus 2 minutes of jitter, each possibly delayed by up to
   about a minute of timer throttling. Report what you actually
   observed, including any gap where Memory Saver discarded the tab
   (the page will simply have reloaded on return).
6. If reload proves flaky in this test, say so: the fallback on the
   table is clicking X's "new posts" button instead (see above), not a
   silent retry of the same design.


## Dynamic server queries (AH-2168)

The watched cashtags are no longer a hardcoded script constant. The
**server** derives them live from the portfolio source of truth
(Kubera metrics US Extended + Combined UK Taxables, the wheel summary,
and recent transactions; open option underlyings count as owned), and
serves priority-ordered chunks of at most 8 tickers at
`GET /v1/vendors/x/search-queries` on the same route base and client
allowlist as the ingest sink. The response carries cashtags and
per-ticker exposures only: no account numbers, no balances, no
personal data. No holding list is ever committed to this repo; queries
arrive at runtime only, and tests use synthetic tickers.

Behaviour:

- Fetch on load and every 15 minutes (`GM_xmlhttpRequest`). The
  Varuna host needs an `@connect` line before a non-localhost host can
  be fetched; the default `127.0.0.1` is already connected. The panel
  "Queries URL" setting overrides the default.
- Fallback: if the server is unreachable, the last known chunks from
  Tampermonkey storage stay active and the panel shows them as stale
  with their fetched time. Only before the first ever successful fetch
  does the script use its initial default `['$CBRS OR $NBIS']`. A fetch
  failure never clears the query list.
- Change handling: when the fetched chunks differ, the queue is
  flushed first, then the tab navigates to the next chunk in rotation.
  Queued tweets and deduped tweet ids survive the navigation. A tab on
  an unrelated hand-typed search is not hijacked; typing or an open
  composer defers the switch until the field clears.
- Rotation: each auto-refresh interval advances to the next chunk in
  priority order (highest priority first each cycle) instead of
  reloading the same search. Every owned ticker sits in exactly one
  chunk per cycle.
- Chunk matching (v0.3.3, AH-2274): the page query is compared to a
  chunk by ticker set, not raw string. Case of tickers and of the
  `OR` separator, extra or missing whitespace, and ticker order are
  all ignored, so a lowercase-`or` chip query the X frontend rewrites
  into the address bar still matches its uppercase-`OR` chunk. A page
  whose ticker set is not exactly one chunk (a subset, a superset, or
  a stale watchlist from a recent search) still matches nothing — no
  fuzzy matching. The panel `Chunk`/`Server query` rows show the
  matched chunk `n/N`, or `unmatched` with the page query when no
  chunk matches.
- Unmatched rotation fallback (v0.3.3, AH-2274): when the page query
  matches no chunk, the auto-refresh rotates from the persisted
  chunk index (advancing to the next chunk) and logs
  `auto-refresh rotation fallback: page query matches no chunk (...)`,
  instead of plain-reloading the same page. One unmatched page can
  therefore never pin the tab on one chunk. Single-chunk configs
  still plain-reload.
- Rotation attempts are observable (v0.3.4, AH-2277): before any
  chunk navigation, the script persists the attempt (from chunk,
  next chunk, target URL, timestamp, where) to GM storage and logs
  it (`rotation attempt persisted: ...`). The panel Last rotation
  row shows that record and survives the reload, so a rotation that
  fails to land is visible without DevTools Preserve log: compare
  the Last rotation target chunk with the Chunk row after the
  refresh. The full target URL is the row's tooltip.
- Navigation goes through the page window (v0.3.4, AH-2277): the
  script sets `unsafeWindow.location.href` (falling back to
  `window.location.href`), the same reason fetch/XHR patching uses
  `unsafeWindow` — the Tampermonkey sandbox window's `location`
  does not navigate the real page, which is why v0.3.3 refreshes
  kept landing back on the same query. Plain reloads likewise use
  the page window. If the target URL is already the current page
  (same origin/path and ticker set), the navigation is skipped
  instead of flagging a no-op navigation.
- Stuck-navigation watchdog (v0.3.4, AH-2277): if a
  navigation/reload sets its flags but no page load follows within
  60 seconds, the tick resets `navigating`/`reloadPending`, logs
  `navigation watchdog: no page load within ...`, and retries on
  the 30-second skip cadence — one stuck navigation can never
  silently kill every later refresh.
- Post-navigation self-check (v0.3.4, AH-2277): the rotation stores
  the expected chunk in GM storage. A few seconds after each load
  (and after SPA `pushState`/`replaceState`), the script compares
  the page's matched chunk with the expected one: a match clears
  the expectation (`post-navigation check OK`); a mismatch
  re-navigates to the expected chunk (`post-navigation self-check
  retry 1/2`, `2/2`) and then gives up loudly instead of looping.
  Typing or an open composer defers the check without consuming a
  retry.
- Next rotation target (v0.3.5, AH-2287): the panel Next rotation row
  (right after Last rotation) names the chunk the next auto-refresh
  will rotate to — e.g. `chunk 2/3`, `chunk 1/3 (fallback)` when the
  page matches no chunk, `chunk 1/1 (reload)` for single-chunk
  configs — using the same target computation as the refresh itself,
  with the target chunk text as the row tooltip.
- Robustness guards (v0.3.6, AH-2288): four silent December misses
  become visible panel warnings (amber box under the rows, hidden
  when all is well; order: stall, capture health, unmatched, update).
  - Stall detection: each load records the chunk it landed on
    (persisted streaks). Two consecutive landings on the same chunk
    warn `Rotation stuck on chunk 3/3, 2 refreshes on the same
    chunk`; two consecutive unmatched landings warn `Tab unmatched
    for 2 refreshes; next refresh moves to chunk 1/3`. On a stall the
    script attempts recovery by navigating through the page window
    (`unsafeWindow`) to the expected chunk (or the next rotation
    target); typing/composer defer it, and exhausted
    post-navigation retries log `rotation stall: still stuck`
    instead of looping, leaving the warning up for the next
    auto-refresh. A server regroup resets the streaks so renumbered
    chunks are never misread as a stall. Single-chunk configs reload
    in place by design and never stall-warn.
  - Stale-version warning: on load and once an hour the script
    fetches only the first bytes of the raw script (Range request,
    first 4 KB parsed for `@version`, `@connect
    raw.githubusercontent.com`) and compares with the running
    version. Newer shows `Update available: vX.Y.Z (running
    vA.B.C)` in the warning box and as the Version row tooltip; the
    running version also appears in the console ready line. The
    check is fire-and-forget and never blocks capture.
  - Rotation journal: the last 3 attempts (from chunk, to chunk,
    outcome `pending`/`landed`/`gave-up`/`stalled`/`unmatched`,
    time, where) persist in GM storage next to the AH-2277 Last
    rotation record and render behind the `?` details toggle as
    `Rotation history (last 3):` lines — a stall pattern is visible
    without DevTools.
  - Unmatched explainer: when no chunk matches the page query, the
    Chunk row reads `unmatched — next refresh moves to chunk n/N`,
    the Server query row carries the full sentence (e.g. `Chunk 3
    is now $CBRS OR $NVDA; this tab shows $NVDA only`), and the
    warning box repeats it with the next move (`Next refresh moves
    to chunk 1/3: ...`). No truncated labels; values wrap in full.
  - Capture health: at each auto-refresh, a load session that
    captured 0 tweets while the server queries fetch fine (fetched
    and not stale) increments a persisted streak; at 2 the panel
    warns `No captures in 2 refreshes, check X layout change` — the
    15 Dec rename-outage pattern. Any capture resets the streak;
    paused or stale-query sessions leave it untouched.
- Scroll-backfill after rotation (v0.3.7, AH-2289):
  - Per-chunk visit state: each chunk key (its ticker set, AH-2274
    normalization) persists in GM storage (`chunkVisitState`): last
    visit time, newest seen tweet id, and the most recent 500 seen
    ids in capture order. Fresh captures update it under the chunk
    being visited; it persists on the refresh tick, at backfill
    finish, before navigation, and on unload.
  - Snapshot freeze: on load the current chunk's seen ids are frozen
    as the backfill snapshot and seeded into the dedupe set, so
    boundary tweets from the last visit are recognized instead of
    re-captured and re-sent. The snapshot never changes during the
    load, which is what makes "first already-seen id" exact.
  - The scroll: ~4s after load (initial capture settled), steps of
    ~0.9 viewport every ~1.2s. Each step scrolls the timeline
    container when one is found (window position untouched), else
    the window via the page window; the starting position is saved
    and restored at the end. If the reader scrolls themselves
    (wheel/touch/scroll keys), the run aborts at once and their
    position is kept. A quiet chunk whose first viewport already
    reaches seen tweets never scrolls at all.
  - Stop conditions, whichever first: a connected captured segment
    straddles the persisted boundary (`gap closed` — legacy state
    without a boundary falls back to a connected snapshot overlap
    and takes the segment bottom as its first boundary); 500 newly
    captured tweets (`capped at 500 new`); 120s of active scrolling
    (`time cap (60s)` — timer-throttle gaps count at most 3s per
    step, so a hidden tab's ~1/min timers do not burn the budget);
    3 steps with neither a new tweet nor a deeper oldest id (`end
    of timeline`); or the wall-clock deadline 10s before the next
    auto-refresh (`aborted before refresh`) so rotation is never
    delayed. The backfill always finishes or aborts inside the
    current 5-minute window. Only a `gap closed` finish advances
    the boundary; every other outcome leaves it in place for the
    next visit (or the visibility-change re-run).
  - Gates: never scrolls while the user is typing or a composer/
    modal is open (the run waits, panel `waiting (typing)`, then
    resumes), while Paused (`stopped (paused)`), or while a
    navigation/reload is pending.
  - Same capture paths: scrolling only triggers X's own pagination.
    Tweets still arrive via the GraphQL interceptor and the DOM
    fallback into the same dedupe, queue+retry and send path — the
    backfill adds no fetches and no send path of its own.
  - Observation: the panel Backfill row (after Next rotation) shows
    e.g. `42 new, gap closed` or `capped at 500 new` (tooltip: chunk
    key, snapshot size, newest snapshot id); the console logs
    `backfill start:` / `backfill done:` with the same text. An SPA
    navigation onto a different chunk re-freezes the snapshot and
    backfills that chunk like a fresh load.
  - Single-cell DOM batches and render-settled steps (v0.3.12,
    AH-2328): DOM scans ingest each rendered cell as its own
    verdict batch, so a stray deep cell can never make an aggregate
    batch straddle the boundary and seal the window below the fold
    (the boundary cell still closes on its own single-id batch via
    the previous-segment anchor). After each scroll step the dig
    polls the DOM path until the deepest captured id advances or
    fresh tweets arrive (up to 8s since v0.3.13, no active time accrues while
    waiting) before scrolling again, so slow X pagination is waited
    out instead of being counted as three no-progress steps. The
    page-realm GraphQL hook also retries on load when
    document-start ran before `documentElement` existed. Since
    v0.3.13 the settle timeout is 8s, caps are 500 new / 120s
    active, a container scroller whose settled steps stop
    advancing the timeline falls back to window scrolling (a
    detached scroller is re-found), and a `no-more`/capped dig
    with over 30s of visit window left restarts once in place.
  - Dead-scroll and GraphQL health (v0.3.11, AH-2324): a visit that
    closes the gap without scrolling, without touching the previous
    visit's segment (no boundary anchor) while fresh tweets arrived
    in the initial capture, or one whose scroll steps never move
    the timeline, increments a persisted dead-scroll streak; at 2
    the warning box shows `Backfill scroll never engaged in 2
    visits, check X layout change`. Anchored shortcut closes,
    scrolling that demonstrably moves the timeline, quiet chunks
    with no fresh tweets, aborts and paused sessions reset or
    leave the streak untouched. Separately, a load carried entirely
    by DOM captures while the GraphQL interceptor parsed zero
    tweets increments a GraphQL streak; at 2 the box shows
    `GraphQL capture delivered nothing in 2 refreshes while DOM
    capture worked — backfill only sees the rendered viewport,
    check X GraphQL shape change`. Download JSON exports both
    streaks plus per-load GraphQL response/tweet counts and the
    captured-by-source mix (`graphqlDiagnostics`,
    `backfillDiagnostics`).
  - GraphQL-aware backfill warnings (v0.3.26, AH-2524): a visit
    where GraphQL capture delivered recently (fresh or parsed
    tweets this load, last GraphQL response within one ~15 min
    rotation cycle) and the boundary gap closed (`gap-closed`, or
    `no-more` end of timeline with nothing new) no longer counts
    toward either backfill counter — it resets both, clearing any
    streak persisted by the pre-fix logic. Live evidence 19 Dec
    2026 20:32 GMT: GraphQL delivering (`last capture (graphql)`),
    `0 new, end of timeline`, yet amber at 39 visits on both
    warnings. With GraphQL delivering, finding nothing new and
    never scrolling is the healthy state (the gap is already
    closed and the dig finishes without scrolling by design), so
    the panel reads green with no banner. DOM-only visits and
    stale-GraphQL visits (last GraphQL response older than one
    cycle) keep both warnings exactly as before.
  - Backfill health (AH-2288 pattern): a visit that scrolled with a
    snapshot present, found 0 new tweets and never closed the gap
    increments a persisted streak; at 2 the warning box shows
    `Backfill found no new tweets in 2 visits, check X layout
    change`. Quiet chunks (gap closed at once), first-ever visits
    (no snapshot), user take-overs and paused sessions reset or
    leave the streak untouched, so it only fires on a likely
    pagination/layout break.
  - First visit to a chunk has no snapshot: the run scrolls until
    the tweet cap or the end of the timeline, establishing the
    baseline the next visit measures its gap against.
- The AH-2166 deterministic pre-filter on the server reads this same
  ticker set; the collector fetch and the pre-filter share one source.

Manual test (Zonito, with Varuna running):

1. Install v0.3.0 from the raw URL and confirm the panel shows a
   `Server query` row with a multi-ticker chunk, `Chunk 1/n`, a
   `Queries fetched` time with no stale flag, the Kubera source label,
   a `Generated` time, and a ticker count.
2. Stop or block Varuna (for example stop the service), wait past the
   next 15-minute fetch, and confirm `Queries fetched` gains the stale
   flag while the same server query keeps capturing.
3. Start Varuna again; within 15 minutes the stale flag clears. If the
   config changed meanwhile, the tab flushes then switches chunk on
   its own; Queued/Sent counts carry over with no tweet sent twice.
4. Leave the tab through one refresh interval and confirm the search
   query rotates to the next chunk rather than reloading the same one.
5. Open a stale recent-search query (lowercase `or`, ticker set that
   is not one chunk) and confirm the panel shows `unmatched` with that
   query, then that the next refresh rotates to a configured chunk
   (panel log: `rotation fallback`) instead of reloading in place.
   Then watch two full cycles `1 -> 2 -> 3 -> 1` with `Chunk`
   showing the correct `n/N` each time.
6. Rotation evidence (v0.3.4, AH-2277): at each refresh the panel
   Last rotation row shows the persisted attempt (e.g. `3/3 -> 1/3`
   with its time and where; hover for the target URL) and the Chunk
   row after the reload must show that target chunk. If Chunk stays
   on the old chunk instead, the Last rotation row plus the
   `post-navigation check` log lines are the diagnosis — no Preserve
   log needed. Confirm two full cycles `1 -> 2 -> 3 -> 1` and that
   tweets from all three chunks reach Varuna ingest. Panel layout
   (v0.3.5, AH-2287): confirm the Version row reads `v0.3.5`, the Next
   rotation row (after Last rotation) names the upcoming chunk before
   the refresh, both URL inputs sit behind `⚙ Settings`, the interval
   is the single dropdown, Download JSON is a small link, the bottom
   shows only the one-line note until `?` is tapped, and long Chunk /
   Query source values wrap in full with no `...` clipping.
7. Robustness evidence (v0.3.6, AH-2288): confirm the Version row
   reads `v0.3.6` (the console ready line carries it too) and no
   amber warning box shows while rotation cycles normally. Tap `?`:
   Rotation history lists the last 3 attempts with outcomes
   (`landed` expected). Open a query matching no chunk (e.g. a single
   `$NVDA` search after a regroup to `$CBRS OR $NVDA`): the panel
   explains `Chunk 3 is now $CBRS OR $NVDA; this tab shows $NVDA
   only` plus `Next refresh moves to chunk 1/3: ...`, and the next
   refresh lands on a configured chunk. If a newer script is
   published while the tab stays open, within an hour the warning
   box shows `Update available: vX.Y.Z`. A stuck rotation shows
   `Rotation stuck on chunk n/N, 2 refreshes on the same chunk` and
   attempts recovery on its own; two capture-less refreshes with
   healthy queries show `No captures in 2 refreshes, check X layout
   change`.
8. Backfill evidence (v0.3.7, AH-2289): update Tampermonkey from the
   raw URL (panel Version reads `v0.3.7`) and reload a chunk search.
   On the first visit to a chunk the Backfill row ends at the tweet
   cap or `end of timeline` and Captured rises well past the first
   viewport (~20). Leave through one full rotation cycle (the chunk
   returns after ~15 min): the Backfill row should read `N new, gap
   closed` with N matching the tweets posted meanwhile, Captured
   must include tweets older than the first viewport, and Varuna
   ingest (`GET /v1/vendors/x/search-feed/status` advancing, scored
   tweets in the log) shows the same ids with no duplicates resent.
   A quiet chunk reads `0 new, gap closed` without the page visibly
   scrolling. While a run scrolls, scroll the mouse wheel yourself:
   the row reads `stopped (you scrolled)` and the page stays where
   you put it. Two visits that scroll yet find nothing new surface
   `Backfill found no new tweets in 2 visits, check X layout
   change` in the amber box. v0.3.11 controlled-hole check
   (AH-2324): with a hole open below the first page (Varuna status
   showing a capture gap), the returning visit must visibly scroll
   (`N new, scrolling`, then `N new, gap closed` with N including
   the hole tweets), captured ids must include tweets from below
   the first viewport, and the server gap must not reappear on the
   next visible-tab cycles. A visit that still reads `0 new, gap
   closed` without scrolling while status shows gaps is the bug
   pattern — Download JSON (`graphqlDiagnostics`,
   `backfillDiagnostics`, tweet sources) is the evidence to send
   back, and the panel should warn `Backfill scroll never engaged`
   or the GraphQL DOM-only warning within two visits.

## Collector

Default (v0.3.1, AH-2164): `http://127.0.0.1:8400/v1/vendors/x/search-feed`
— the Varuna ingest sink (AH-2160). Change it behind the panel
`⚙ Settings` gear and press Save
URL; set it back to `http://127.0.0.1:8765/v1/x-feed` for the standalone
test collector below. A browser that already saved a collector URL keeps
that saved value until it is changed in the panel. The script POSTs JSON:

```json
{
  "source": "x-feed-collector",
  "version": "0.3.7",
  "query": "$CBRS OR $NBIS",
  "capturedAtISO": "2026-12-14T19:55:00.000Z",
  "tweets": [
    {
      "id": "1000000000000000001",
      "url": "https://x.com/synth_trader/status/1000000000000000001",
      "authorHandle": "synth_trader",
      "authorName": "Synth Trader",
      "text": "...",
      "createdAt": "Mon Dec 14 19:00:00 +0000 2026",
      "createdAtISO": "2026-12-14T19:00:00.000Z",
      "likes": 42, "replies": 3, "reposts": 7, "quotes": 1, "views": null,
      "symbols": ["$CBRS", "$NBIS"],
      "hashtags": [], "urls": [], "mentions": [],
      "isRetweet": false, "isQuote": false,
      "query": "$CBRS OR $NBIS", "source": "graphql"
    }
  ]
}
```

A minimal test collector in Python (local only, for the manual test):

```python
# save as /tmp/xfeed-collector.py, run: python3 /tmp/xfeed-collector.py
import json
from http.server import BaseHTTPRequestHandler, HTTPServer

class H(BaseHTTPRequestHandler):
    def do_POST(self):
        n = int(self.headers.get('Content-Length') or 0)
        body = json.loads(self.rfile.read(n) or b'{}')
        print('got', len(body.get('tweets', [])), 'tweets, query:', body.get('query'))
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(b'{"ok":true}')
    def log_message(self, *a):
        pass

HTTPServer(('127.0.0.1', 8765), H).serve_forever()
```

Notes:

- The default URL uses `GM_xmlhttpRequest` with `@connect 127.0.0.1` and
  `localhost`, so it works from the x.com page. The Varuna host is
  `127.0.0.1`, already covered by that `@connect` line (AH-2164). A
  collector on another host (for example a LAN IP) needs that host added
  as an `@connect` line in the script header first.
- Varuna sink (AH-2160, live 14 Dec 2026; script default since v0.3.1):
  `http://127.0.0.1:8400/v1/vendors/x/search-feed`. Varuna stores tweets
  deduped by tweet id (durable across tabs and restarts) and returns
  `{received, accepted, duplicates}` per batch. Health read:
  `GET /v1/vendors/x/search-feed/status`. The standalone test collector
  stays available by setting the panel collector URL to
  `http://127.0.0.1:8765/v1/x-feed`. Varuna also has single-tweet lookup
  `GET /v1/vendors/x/tweet/{id}` and the Clef-2 route
  `POST /v1/varuna/clef2/ask`.

## How capture works

Primary: the script wraps the page's own `fetch` and `XMLHttpRequest`
(via `unsafeWindow` — patching the Tampermonkey sandbox window would
never see the page's requests) at `document-start` and watches for the
X search GraphQL operation (the request the search page itself makes).
It clones the response, parses the timeline JSON, and extracts tweets.
It never replays the request and never hardcodes the GraphQL queryId
hash: X rotates that hash, so the script matches whatever operation
the page itself requested.

Operation names (AH-2262, verified 16 Dec 2026): X's jf frontend
renamed `SearchTimeline` to `SearchByRawQuery` (persisted Relay
query; name in the URL path, e.g.
`/i/api/graphql/{queryId}/SearchByRawQuery?variables=...`, GET for
queries). Matching only the old name silently filtered out every
search response and capture read zero while the page showed fresh
tweets. v0.3.2 matches both names in URL or POST body, and also
parse-attempts every `/graphql/` response: the parser only reads the
search root, so other operations yield zero tweets and a future
rename degrades gracefully instead of zeroing capture.

Response path: `data.search_by_raw_query.search_timeline.timeline.instructions[].entries[]`
(unchanged by the rename). Tweet nesting handled:
`content.itemContent.tweet_results.result.legacy` (current),
`.tweet.legacy` for quoted/retweet wrappers, the older
`content.content.tweetResult.result.legacy`, tweets nested in module
items (`content.items[].item.itemContent...`), and replace-entry
tweets (`TimelineReplaceEntry.entry`).

Fallback: the script scans the DOM on load, every 10 seconds, and on
a debounced mutation observer. It tries legacy
`article[data-testid="tweet"]` cells first, then every rendered
`a[href*="/status/"]` link (the jf markup dropped the testid tweet
markup, so this path needs no testids: link gives id/handle/url, its
cell gives time and best-effort text). Rows from this path are tagged
`source: "dom"` and are only added when the GraphQL path has not
already seen the id. Counts are null on DOM rows. The v0.3.7
scroll-backfill (above) reuses both paths unchanged: its scroll
steps only trigger X's own pagination, and each step also runs this
DOM scan; nothing is fetched or parsed by a separate backfill path.

## Auto-refresh and background tabs

Correction (owner plan, 14 Dec 2026): the first draft of this design
refreshed only while the tab was visible. That does not run minimized,
because a minimized window is a hidden document
(`document.visibilityState` is `hidden`). The shipped mode therefore
allows reloads while hidden. Do not revive the visible-only variant: it
cannot do the job it was filed for.

Verified Chrome behaviour (Chrome 88+ timer throttling; Jake Archibald,
MDN, Chrome docs, checked 14 Dec 2026):

- Hidden under 5 minutes: timers are checked about once per second.
- Hidden 5+ minutes, chained timer, silent for 30 seconds, no WebRTC:
  intensive throttling checks timers about once per minute.
- `requestAnimationFrame` stops completely while hidden.
- Screen Wake Lock is released when the document becomes inactive, so
  no wake lock can keep a minimized tab running.
- Memory Saver can discard a hidden tab under memory pressure; on
  return the page reloads. A Tampermonkey userscript cannot change any
  of this; these are browser behaviours.
- X itself may also pause its own polling when hidden (unverified);
  treat as a risk, not a fact.

How the script copes, within those limits:

- One plain `setInterval` tick (15s) compares `Date.now()` against a
  `nextReloadAt` timestamp deadline. It never chains `setTimeout` for
  reloads and never counts ticks, so throttling delays a reload by at
  most about a minute and never loses it. At most one reload per
  interval: no catch-up burst after a long gap.
- Cadence: 5 minutes fixed while visible. While hidden, the panel
  choice (5 / 10 / 15 minutes, default 10, ON by default) plus
  plus/minus 2 minutes of jitter. Toggle and choice persist in
  Tampermonkey storage.
- A reload fires only when auto-refresh is on, the collector is not
  Paused, no text field is focused (nobody is typing, panel URL field
  included), and no composer or modal is open. Every reload and every
  skip (with its reason) is logged in the panel: last refresh time,
  next refresh time, hidden/visible state, and the last event line.
- Before reloading, the script attempts one queue flush to the
  collector. If the collector is unreachable the queue simply stays in
  Tampermonkey storage across the reload (as in v0.1.0) and tweet-id
  dedupe means the reload never re-sends a tweet.
- After 6 hours continuously hidden with no capture, auto-refresh
  stops and the panel logs "auto-refresh stopped after 6h hidden,
  reopen the tab to resume". The hidden/capture clocks persist across
  reloads, so a hidden reload cannot reset them. Bringing the tab back
  to visible resumes auto-refresh.

Minimized is best-effort, not guaranteed. The script makes no claim
that a minimized tab refreshes at a fixed cadence: Chrome may check
timers only about once a minute, Memory Saver may discard the tab, and
X may pause its own polling while hidden. The reliable options are:

1. Keep the window un-minimized with a corner visible (the document
   stays `visible`, timers run at normal speed), or
2. Move capture server-side to Varuna later (AH-2160 ingest plus a
   server-side poller, no browser needed).

Alternative considered and rejected as primary: clicking X's own "new
posts" button instead of a full reload. Rejected because the button
only appears when X notices new posts, which itself may pause when
hidden, and it does not reset a stale timeline. A full reload is
deterministic. Note the button-click only as a fallback if reload
proves flaky in the manual test below.

Owner setup (manual; the script cannot set any of these):

1. Pin the x.com tab.
2. Chrome Settings > Performance > Always keep these sites active >
   add `x.com` (prevents Memory Saver from discarding the tab).
3. Turn Energy Saver off when unplugged.
4. Keep Chrome running; do not quit it while capture is wanted.

## Research notes: verified vs unverified

Verified from live public sources, Dec 2026:

- Operation name was `SearchTimeline`; URL shape is
  `https://x.com/i/api/graphql/{queryId}/{operationName}`.
- Response path above, and the three tweet nestings, appear across
  independent sources (TwittrAPI docs, hermes-agent x-cookie-api skill,
  x-relay engine research, xplore search.rs).
- The queryId hash rotates with X deploys: at least three different hashes
  were published in 2026 (`g7SDsWwiaaKtRjngIIq-mA`, `ML-n2SfAxx5S_9QMqNejbg`,
  `Yw6L66Pw54NHKuq4Dp7b4Q`). The script therefore never hardcodes one.
- Variables are `rawQuery`, `count`, `querySource`, `product`
  (`Latest` for `f=live`, `Top` for `f=top`).

Verified 16 Dec 2026 from X's live jf bundles (AH-2262), after capture
read zero while the page showed fresh tweets:

- The search operation is now `SearchByRawQuery` (persisted Relay
  query, `text: null`): GET
  `/i/api/graphql/{queryId}/SearchByRawQuery?variables=...` for
  queries, POST `{queryId, variables}` for mutations. The terminal
  transport is a global `fetch` lookup at call time, so the
  `unsafeWindow` patch still intercepts; only the name matcher broke.
- The response root and tweet nesting are unchanged
  (`search_by_raw_query.search_timeline.timeline...`,
  `tweet_results.result` with `legacy` + `core.user_results`, `.tweet`
  wrapper), plus module-item nesting. The 429 seen that morning was
  on `smartTagAttachmentCardQuery` (cashtag cards), not search.
- The shipped bundles contain no `data-testid` literals at all: the
  jf markup dropped `article[data-testid="tweet"]` /
  `[data-testid="tweetText"]` / `[data-testid="User-Name"]`, which is
  why the old DOM fallback also read zero. v0.3.2 scans `/status/`
  links instead.

Still unverified:

- End-to-end capture on a real search page with v0.3.2 (GraphQL rows
  plus DOM rows, Varuna `tweet_count` advancing). That is the manual
  test above plus the AH-2262 live verification.

## Known limits

- The tab must be open and logged in to X. No tab, no feed. A minimized
  or background tab keeps auto-refreshing on a best-effort basis only:
  Chrome throttles hidden timers to about once a minute after 5+
  minutes hidden, Memory Saver may still discard the tab under memory
  pressure (the owner setup steps reduce but cannot remove this), and
  X may pause its own polling while hidden (unverified risk). No fixed
  cadence is promised while minimized; keep a corner of the window
  visible, or capture server-side later (AH-2160), for reliable capture.
- X search is not real time: new tweets arrive as the page polls and as you
  scroll. Expect seconds to a minute of lag, not milliseconds.
- X can change its GraphQL shape or DOM markup without notice. The script
  fails open: unknown shapes yield zero tweets and a console log, never a
  crash and never a write to X.
- Dedupe is per tab session. Two tabs can capture the same tweet; the
  collector should dedupe by tweet id as well.
- Only search pages are matched. Timelines, profiles and notifications are
  out of scope for this prototype.

## Tests

`node --test scripts/x-feed-collector.test.mjs` — 60 tests, synthetic
fixtures only (invented ids, handles and text; synthetic timestamps for
auto-refresh, no real X HTML, no credentials) plus v0.3.4 (AH-2277)
rotation-attempt records, same-URL detection, the 60s watchdog
decision, the post-navigation retry decision, and v0.3.5 (AH-2287)
panel helpers (version label, next-rotation target, short/details
notes) with wiring guards for the collapsed settings section, the
interval dropdown, the Download JSON text link, and wrapped
(non-truncating) panel values, plus v0.3.6 (AH-2288) stall/journal/
update/health helpers and v0.3.7 (AH-2289) backfill helpers
(chunk-state keys, 19-digit id ordering, per-chunk seen-id caps,
step decision priorities, active-time accrual under throttling, a
synthetic drain closing a 62-tweet gap at exactly 42 backfilled,
and wiring guards for snapshot seeding, container-first scrolling
with restore, user-scroll abort, and the rotation deadline). Covers GraphQL parsing
across all three nestings, cursor skipping, normalization, dedupe, queue
enqueue/ack, retry backoff, payload shape, query watching, malformed
payloads, the DOM fallback with stub elements, and (v0.2.0) the
auto-refresh deadline surviving a simulated 60-second throttle gap that
loses a tick-counting schedule, hidden jitter bounds, reload gating
(paused / typing / composer-or-modal / 6h stop), pre-reload flush queue
semantics, and source guards for the persisted toggle, interval choice
and clocks. The browser wiring (panel toggle, visibility handling,
flush-then-reload) was additionally exercised with a stubbed-runtime
probe outside the committed suite; the live minimized test above is
still Zonito's to run.
