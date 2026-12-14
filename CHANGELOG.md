# Changelog

## 2026-12-14 (v0.2.0)

- X Feed Collector auto-refresh (AH-2167): the $CBRS/$NBIS search page now
  reloads itself on a timestamp deadline (one non-chained `setInterval`
  tick compares `Date.now()` with `nextReloadAt`; never chained
  `setTimeout`, never tick counting, so Chrome's hidden-timer throttling
  delays a reload by at most about a minute and never loses it; at most
  one reload per interval, no catch-up burst). Reloads are allowed while
  hidden/minimized — the earlier visible-only draft cannot run minimized
  because a minimized window is a hidden document. Panel toggle
  Auto-refresh ON/OFF (default ON) and interval choice 5/10/15 min
  (default 10), persisted in GM storage: hidden cadence is the choice
  plus/minus 2 min jitter, visible cadence is fixed 5 min. A reload fires
  only when not Paused, nobody is typing in a focused text field, and no
  composer/modal is open; every reload and skip reason is logged in the
  panel (last/next refresh, visible/hidden, last event). Before reloading
  the script attempts one queue flush; an unreachable collector leaves the
  persisted GM queue intact and tweet-id dedupe prevents re-sends. After
  6h continuously hidden with no capture, auto-refresh stops ("auto-refresh
  stopped after 6h hidden, reopen the tab to resume") and resumes on
  visibility; hidden/capture clocks persist across reloads. Minimized
  running is best-effort, not guaranteed (timer throttling, Memory Saver
  discard, possibly X pausing its own polling): keep a window corner
  visible or move capture server-side (AH-2160) for reliability; the
  rejected "new posts" button-click is kept only as a fallback. Owner
  setup steps (pin tab, keep x.com active in Chrome Performance settings,
  Energy Saver off, keep Chrome running) and Zonito's minimized manual
  test plan are in `scripts/X-FEED-COLLECTOR.md`. Tests: 21 synthetic node
  tests (7 new auto-refresh cases: 60s-gap deadline vs tick counting,
  jitter bounds, gating, 6h stop, flush semantics, persistence guards)
  plus a stubbed-runtime probe of the browser wiring; no live X test was
  run from the VM.

## 2026-12-14 (v0.1.0)

- Add X Feed Collector (`scripts/x-feed-collector.user.js`) v0.1.0: read-only
  Tampermonkey capture for X search feeds (default $CBRS OR $NBIS).
  Primary GraphQL SearchTimeline interception (never hardcodes the rotating
  queryId), DOM fallback, dedupe by tweet id, persisted queue with retry,
  on-page panel with collector URL config and Download JSON. Default
  collector http://127.0.0.1:8765/v1/x-feed, configurable, works standalone
  with no collector. Tests in `scripts/x-feed-collector.test.mjs`
  (synthetic fixtures only, 13 tests); live X test still to run by Zonito,
  steps in `scripts/X-FEED-COLLECTOR.md`. Phase 2 (Jev/Clef-2 filtering,
  validation, Memos) explicitly out of scope.
- Follow-up same day: the fetch/XHR hook now patches the page window via
  `unsafeWindow` (new `@grant`) instead of the Tampermonkey sandbox window,
  which never sees the page's own requests; verified with a stubbed-runtime
  probe (page fetch intercepted, captured via GraphQL, POSTed) plus a
  source-guard test (14 tests total).

## 2026-10-23 (v0.11.0)

- IBKR Enhancer session guardian, built after the finding that the
  Client Portal UI runs its own inactivity logout (user setting,
  maximum 60 minutes) that the tickle does not reset: at the idle
  limit the portal offers "stay logged in" for ~30 seconds, and an
  unattended tab never takes it. Three layers, all under the "Keep
  IBKR session alive" master toggle. (1) Auto-extend (default on):
  a MutationObserver watches for a visible session dialog and
  clicks the portal's own stay-logged-in button — the one native
  click the enhancer is permitted, allowlist-based (dialog words
  must carry session semantics with button labels excluded; labels
  matching log out / sign out / cancel / submit / preview / buy /
  sell are never clicked; each dialog extended at most once).
  (2) Pre-emptive idle reload (default on, threshold setting
  default 50 minutes, minimum 5): one reload per idle period when
  the tickle has proven the session authenticated and no order
  ticket or visibly open modal is present. (3) Diagnostics: a
  50-entry local event log (timestamps and kinds only) with a gear
  panel session line and "Copy session log", including a start-up
  `gap` event when the page JS was not running for 10+ minutes, so
  the next logout can be classified from evidence. Tests: repo
  suite 31/31 (6 new guardian cases) plus an 11-check jsdom gate
  covering click safety, forbidden labels, hidden dialogs and the
  idle reload firing.

## 2026-10-21 (v0.10.1)

- IBKR Enhancer keepalive fix: the session tickle now POSTs to the
  relative path `/portal.proxy/v1/portal/tickle` with header
  `Content-Type: application/json; charset=utf-8`, mirroring the
  portal's own session tickle. Root cause: the portal serves its
  session API through the `portal.proxy` prefix, so the direct Web
  API path used in v0.10.0 fails from the Client Portal web app.
  The relative path works unchanged on `.co.uk` and `.com`. Cadence
  (4-minute timestamp-driven, first tickle at 15 seconds), lost-session
  stop, failure counting and the guarded reload fallback are unchanged.
  No fallback to the old path.

## 2026-10-21 (v0.10.0)

- IBKR Enhancer session keepalive ("Keep IBKR session alive", default
  on): a same-origin `fetch` POST to `/v1/api/tickle` every 4 minutes
  (timestamp-driven, first tickle within the first minute) resets the
  portal's inactivity timer. `iserver.authStatus.authenticated: false`
  stops the keepalive and the gear panel reads "session lost — log in
  again". Two consecutive tickle failures fall back to one page reload
  per idle period, only with 10+ idle minutes and no open order ticket
  or visible modal. One quiet gear-panel status line; never a toast.
  This is the enhancer's only page-origin network call; it targets the
  inactivity logout only — IBKR's absolute session expiry and
  competing sessions (mobile/TWS) still force re-login.

## 2026-10-21 (v0.9.1)

- IBKR Enhancer feed allowlist: new gear-panel setting "Feed accounts
  (comma-separated account ids)" (defaults to the two margin
  accounts). The account-values sender and the orders exporter send
  only allowlisted account ids; other accounts are silently not sent
  (no export, no toast, no status noise).


## 2026-10-21 (v0.9.0)

- IBKR Enhancer account-values sync (default off, independent of the
  orders export): streams the margin bar's own read to Kubera's
  broker-accounts feed about once a minute (first read and account
  change immediately, 5-minute heartbeat when unchanged), dashes as
  nulls, fallback reads as `complete: false`. Silent by design — no
  toast, no page line; one quiet status line in the gear panel.

## 2026-10-21 (v0.8.3)

- IBKR Enhancer: version bump so Tampermonkey delivers the bottom-left
  anchoring to installed copies; the settings panel opened from the
  bar's gear is anchored bottom-left above the bar (`left:16px`,
  `bottom:64px`), same corner as the bar, Details and dock chip. No
  behaviour change beyond the panel's corner.

## 2026-10-21 (v0.8.2)

- IBKR Enhancer margin bar moved to a fixed bottom-left overlay (16px
  from the left/bottom edges, content-sized to about 420px, below
  portal modals and the order ticket). Details opens upward from the
  bar, left-aligned and height-capped with internal scrolling; the
  collapsed dock chip lives in the same corner and re-expands in
  place. The export toast stays bottom right. (Shipped as the next
  patch rather than folded into v0.8.1, which was already pushed.)

## 2026-10-21 (v0.8.1)

- IBKR Enhancer toolbar polish: Copy and Export are icon-only pill
  buttons at the right end of the filter row on Orders (Copy also on
  Positions), with tooltips/`aria-label`s, in-flight pulse and
  transient check/X icon states. Export feedback is now a single
  bottom-right toast (success/failure, ~6s auto-dismiss, click/close
  dismiss, one at a time); the persistent export status line is gone.
  Auto-export stability now holds by row count over 500 ms instead of
  requiring a quiet page, so re-renders no longer starve the export.

## 2026-10-21 (v0.8.0)

- IBKR Enhancer Kubera export (Orders page, default off): stable-count
  auto-export plus "Export now", one snapshot per account grouped by the
  Account column, terminal orders excluded, Europe/London `captured_at`,
  pager-aware `complete` flag, one-line diff feedback, GM-queued retry.
  Transport is `GM_xmlhttpRequest` to local Kubera only; the ingest token
  is a gear-panel setting, never hard-coded.
- Riders: CSV buttons flip to "Copied" only on clipboard success ("Copy
  failed" on rejection); ticket immediate-fill warning reads the ticket's
  `.ask-price` element first with the text match as fallback.

## 2026-10-21 (v0.7.1)

- IBKR Enhancer: ticket summary's immediate-fill warning now reads the
  ticket's ask price (position Last remains the beyond-target warning).
  The confirmation/blocks/receipt/Undo wiring itself landed in v0.7.0.

## 2026-10-21 (v0.7.0)

- IBKR Enhancer ticket fill protection: confirmation summary in words
  before any write, hard blocks (no match, stale snapshot, alias mismatch,
  bad target) as reason text, post-fill receipt re-read with mismatch
  warning, and Undo restoring pre-fill values. Positions snapshot now
  records account alias, timestamp and Last.

## 2026-10-21 (v0.6.0)

- IBKR Enhancer order-ticket GTC fill: button on the Close tab for known
  short options fills quantity, 60% limit and GTC TIF only (native setter
  + events, listbox driven); never clicks Preview or Submit. Positions
  snapshot saved from Positions runs as fallback. Toggle in settings.

## 2026-10-21 (v0.5.2)

- IBKR Enhancer margin bar: × is now a collapse control folding the bar to
  a docked cushion chip (dot + "Margin" when unresolved); clicking the
  chip re-expands. Collapsed state persists in GM storage. The settings
  Margin bar toggle remains the only full off.

## 2026-10-21 (v0.5.1)

- IBKR Enhancer CC chip fix: covered-call coverage sources split. Only
  open short call positions render green; working Sell orders render a
  separate amber "CC order n/N working" (or combined) state, never green.

## 2026-10-21 (v0.5.0)

- IBKR Enhancer: anchor accepts ID + currency + non-clashing money without
  the signed gate (signed is confidence only), with a fallback scan of the
  account item's full text after the ID skipping clashing candidates.
- Margin bar redesigned: compact alias / NLV / cushion pill, Details
  overlay with masked ID, large cushion and the full field table.

## 2026-10-21 (v0.4.1)

- IBKR Enhancer fix: filter state hoisted to module level per table kind
  and re-applied to the current row set at the end of every run, so active
  filters hold across native Refresh and price-tick re-renders; rebuilt
  bars render from the persisted state. jsdom refresh regression gate on
  both fixtures.

## 2026-10-21 (v0.4.0) — Phase 2C

- IBKR Enhancer covered-call chips on equity rows: capacity floor(shares/100)
  vs short-call contracts plus Sell-call snapshot remain; green/amber/muted
  states with covering strikes in the tooltip.

## 2026-10-21 (v0.3.1)

- IBKR Enhancer anchor fix for live glued text: everything the anchor reads
  (ID counting, header slice, labelled values) now uses spaced-text
  extraction (TreeWalker joining text nodes with a separator), because live
  textContent concatenates leaf texts with no whitespace. Glued minified
  jsdom variant reproduced NO_ITEM_1ID before the fix, passes after it; the
  saved-fixture gate stays green.

## 2026-10-21 (v0.3.0) — Phase 2B

- IBKR Enhancer wing pairing: greedy quantity-consuming match of long
  options to shorts (nearest expiry, then strike), PAIRED / PARTIAL /
  ORPHAN chips (amber orphan-exit variant), WINGED markers on covered
  shorts. Unit tests + jsdom gate (independent orphan recomputation).

## 2026-10-21 (v0.2.0) — Phase 2A

- IBKR Enhancer cross-reference: open orders snapshot saved from the Orders
  page (GM storage, timestamped); short options on Positions get GTC chips
  (green >= 60% locked capture, amber below, red NO GTC with escalation at
  >= 60% captured, grey after 24h). Unit tests + synthetic jsdom gate for
  all three states.

## 2026-10-21 (v0.1.6)

- IBKR Enhancer cosmetics: filter search input styled to the pill system
  (dark surface, fully rounded, accent focus border); copy buttons become
  pills with a clipboard icon, hover lift and a 1.5s "Copied" label flip.

## 2026-10-21 (v0.1.5)

- IBKR Enhancer diagnostics: "Copy anchor debug" button in the settings
  panel copies one shapes-only line (label counts, ancestor depth, ID-token
  count, header length, currency/signed/money booleans, money digit-shape,
  clash flag, enumerated rejection reason). No anchor behaviour change.

## 2026-10-21 (v0.1.4)

- IBKR Enhancer filter bars redesigned: segmented controls for Type, Expiry
  and Side (single-scalar state, contradictory toggles impossible), pill
  toggles with filled/check/`aria-pressed` ON state, conditional "Clear all".

## 2026-10-21 (v0.1.3)

- IBKR Enhancer: terminal order statuses (Cancelled, ApiCancelled, Filled,
  Inactive, Expired, Rejected) are excluded from duplicate detection, the
  open-orders summary (count, notional, stale) and all order badges; the
  Buy/Sell/Stale filters use the same open set. Synthetic pair test added.

## 2026-10-21 (v0.1.2)

- IBKR Enhancer anchor correction (jsdom gate against both fixtures):
  headline walk up to 25 levels taking the largest ancestor with exactly one
  account-ID token, extended cut-label set, last-ID-token account segment,
  block-aware cell text fallback. Removed the remaining placeholder literal
  from the bar fallback chain. Positions bar in jsdom: alias, NLV, labelled
  fields and 19.7% cushion all render.

## 2026-10-21 (v0.1.1)

- IBKR Enhancer fix round after live proofread: re-anchor headline value on
  the sidebar account item (ID + currency + signed change, candidate rejected
  if equal to a labelled field); masked account ID instead of "unknown";
  margin bar moved to bottom-right, clear of the top-right nav icons.

## 2026-10-21

- Add IBKR Enhancer (`scripts/ibkr-enhancer.user.js`) v0.1.0: read-only Client
  Portal aids (margin bar with fail-safe cushion, option DTE/ITM/premium
  badges, grouping, filters, order age/notional, CSV copy, readability).
  Parser tests in `scripts/ibkr-enhancer.test.mjs`; notes in
  `scripts/IBKR-ENHANCER.md`. Validated offline against local fixtures:
  34 positions (13 equity, 21 options), 23 orders (21 Buy, 2 Sell, all GTC).
