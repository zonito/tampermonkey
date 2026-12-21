// ==UserScript==
// @name         X Feed Collector
// @namespace    https://github.com/zonito/tampermonkey
// @version      0.3.26
// @description  Read-only collector for X search feeds with server-driven watchlist queries (AH-2168): fetches cashtag chunks from Varuna every 15 minutes (fallback: last known queries from storage, else the initial default), captures new tweets from x.com/search with tweet id, author, text, time and counts, dedupes by tweet id, queues for the Varuna ingest sink (AH-2164 default; panel URL still overrides), auto-refreshes and rotates query chunks in the background (hidden-tab tolerant, best-effort), never posts, likes or follows. v0.3.6 (AH-2288): robustness against silent stalls — warns in the panel when rotation lands on the same chunk (or stays unmatched) across 2 refreshes and attempts recovery via unsafeWindow, checks hourly whether a newer script version exists (tiny header fetch, never blocks capture), keeps a 3-entry rotation journal (from/to/outcome/time) in GM storage behind the details toggle, explains unmatched tabs in plain words with the next chunk, and warns when 2 consecutive refreshes capture nothing while queries fetch fine. v0.3.5 (AH-2287): panel cleanup — one-line bottom note with details behind a toggle, URL settings behind a collapsed Settings section, 5/10/15 min buttons replaced by one interval dropdown, Download JSON demoted to a text link, Version and Next rotation rows added, long values wrap instead of truncating. v0.3.4 (AH-2277): rotation navigation made observable and self-healing — each rotation attempt is persisted to GM storage before navigating and shown in the panel, navigation goes through unsafeWindow (with window fallback) plus a same-URL skip and a 60s watchdog that resets stuck navigating/reloadPending flags, and a post-navigation self-check re-navigates to the expected chunk (max 2 retries) when the landed page is on the wrong chunk. v0.3.3 (AH-2274): normalization-tolerant chunk matching (ticker-set comparison: case, OR case and whitespace insensitive, order-free) so X rewriting the address bar to lowercase "or" no longer pins rotation; on an unmatched page the refresh rotates from the persisted chunk instead of plain-reloading, and the panel shows the match state. v0.3.2 (AH-2262): follow X frontend rename SearchTimeline -> SearchByRawQuery plus a generic GraphQL parse net, and a link-centric DOM fallback that no longer needs data-testid tweet markup. v0.3.7 (AH-2289): scroll-backfill after every load — once the initial capture settles, the timeline scrolls down in steps until an already-seen tweet id proves the gap closed or a cap hits (100 new tweets / 30s of active scrolling / the rotation deadline), reusing the GraphQL+DOM capture paths; per-chunk last-visit state (time, newest seen id, seen ids) persists in GM storage, the panel Backfill row shows the outcome, and typing, an open composer, or the reader scrolling always stops the scroll. v0.3.8 (AH-2301): boundary-contiguity gap closing after a missed material $NBIS tweet (2133306255624278083, posted 21:00:20Z during the other chunk's rotation slot, never ingested) — a visit that ends without closing its gap no longer lets the next visit seal the hole by stopping at the first already-seen id; each chunk persists a boundary id (deepest contiguously covered tweet) and backfill now scrolls until a captured id reaches that boundary, with scroll progress measured by the deepest id reached (re-walking seen tweets above an open hole counts as progress), caps raised to 250 new / 60s active, and becoming visible again re-runs an unclosed backfill with unthrottled timers. v0.3.9 (AH-2302): source-side search filters — every search URL appends ' -filter:replies -filter:retweets lang:en' (keeping &f=live) so replies, reposts and non-English posts are filtered at the source instead of after capture; no engagement, verified or date operators, and chunk matching is unchanged (ticker sets only). v0.3.10 (AH-2317): auto-refresh timer-stall instrumentation after the 00:25 -> 07:58 overnight stall on 17 Dec — every 15s tick persists its time, long tick gaps / gate skips / stopped trips / catch-ups are kept in a persisted diagnostics ring (exported in Download JSON, so evidence survives reloads), the panel warns when no timer refresh has run for over 30 minutes while the tab is visible, and becoming visible (or loading) with an overdue refresh fires on the next tick instead of waiting a full interval; backfill no-scroll behaviour is unchanged. v0.3.11 (AH-2324): gap-closed verdict hardening after the 17 Dec evening holes (server capture gaps 515-590s on both chunks while the panel claimed gap closed, 0 new, no scrolling) — DOM capture now emits only each cell's primary (timestamp) status link, so quote-card links to ancient tweets can no longer fake a boundary hit; a batch closes the gap only when one connected timeline segment straddles the persisted boundary (legacy state: overlaps the snapshot and sets the boundary to the segment bottom), the visibility re-run keeps the frozen snapshot instead of re-freezing this load's captures, a server regroup purges per-chunk state for ticker sets that no longer exist, a dead scroll path (gap closed without scrolling and without a boundary anchor, or scrolling that never moves the timeline) warns in the panel, GraphQL delivery is counted per load (responses, parsed tweets, source mix in Download JSON) with a DOM-only warning, and interception now injects a page-realm hook at document-start with the unsafeWindow patch as fallback. v0.3.12 (AH-2328): live rotation still left ~520s holes on both chunks after v0.3.11 (new chunk-1 hole 21:22:27-21:31:07 on 17 Dec, tab alive and rotating) — DOM scans handed the gap verdict ONE aggregated batch of every rendered cell, so a stray deep cell (quote/pinned) inside a fresh viewport made that batch straddle the persisted boundary and sealed the inter-visit window sitting below the fold, and fixed 1.2s dig steps outran X pagination/rendering so 3 no-progress steps ended the dig before the next page even mounted. DOM cells now ingest as single-cell verdict batches (a stray cell alone can never straddle anything), dig steps wait for the render to settle (deepest-id or fresh-count advance, up to 4s) before scrolling again, and the page-realm GraphQL hook retries on load when document-start ran before documentElement existed. v0.3.13 (AH-2328 follow-up): v0.3.12 still missed whole windows live on several visits (22:04-22:19Z top-only bursts, 436s/465s holes) — the 4s settle timeout was still shorter than X pagination latency on those visits, so 3 settled no-advance steps ended digs `no-more`, and the 250-new cap was consumed deep-walking flood backlog toward an ancient boundary before older holes were reached. Settle timeout raised to 8s, caps raised to 500 new / 120s active, the dig falls back from a container scroller that stops advancing the timeline to window scrolling, a detached scroller is re-found, and a dig that ends no-more/capped with over 30s left in the visit window restarts once in place (same snapshot/coverage chain) instead of leaving the hole for the next cycle. v0.3.14 (AH-2328 follow-up 2): digs still read top-only on several live visits — single-surface steps only moved whichever surface was chosen, and the first overflow ancestor could be a decoy container, so a window-scrolled timeline never paginated under container steps (and vice versa). The scroller pick now takes the largest-overflow ancestor, every dig step scrolls BOTH the container and the window (either surface moving counts, both restored at dig end), and window-only steps that stop advancing adopt a container scroller found mid-dig. v0.3.15 (AH-2332): GraphQL interception restored after the 18 Dec 2026 console proof that x.com CSP blocks the inline page-realm <script> (hook never installed, stage (a) interception dead, DOM-only capture since v0.3.9) — the page hook now injects via GM_addElement (Tampermonkey's CSP-exempt insert for script tags), with a nonce-carrying inline script and then the direct unsafeWindow fetch/XHR patch as fallbacks; the panel GraphQL warning now names the dead stage (interception, parsing, or delivery) and per-load hook/request/response counters ride along in Download JSON. v0.3.16 (AH-2332): Relay-shape GraphQL parsing restored after live evidence that responses arrive but parsed 0 tweets — X moved search timeline entries/payload fields to the Relay shape (entry_id, content.__typename, cursor_type, core.user_results.result.core, details.full_text/created_at_ms/entities, counts.*, views, url_entities, mention_entities, quoted_tweet_results, legacy.retweeted_status_results, TimelineAddToModule module_items), so the parser now reads both shapes, dumps full_text/counts/entities/time/author from details/counts/core, and handles new cursor fields (content/content.content) and module_items, and walks each entry structurally (bounded tweet_results search, nearest-author fallback) so wrapper-depth moves do not zero capture again. v0.3.17 (AH-2328 iteration 4): live gaps kept forming under v0.3.16 (132 server gaps, all over 300s; 5 over 480s started after the v0.3.16 install on 18 Dec) — the dig was abandoned mid-window at the rotation deadline (aborted-rotation / one restart only) and the next visit re-walked from the top, so whole inter-visit slices stayed uncaptured. A snapshot dig now dwells past the rotation deadline up to a hard cap (20 min from the visit dig start): the reload gate defers rotation while an unclosed dig runs, unclosed digs restart in place repeatedly until the hard deadline (no scroll restore between restarts, saved positions kept), and the hard deadline anchors at the first dig start so restarts cannot extend it forever. v0.3.18 (AH-2328 iteration 5): two consecutive ~558s holes on the MU-first chunk after the v0.3.17 install pointed at hidden-tab starvation, not dig tuning — the scroll dig needs throttled timers (~1 wake/minute hidden) and a painted virtualized timeline, neither of which a hidden tab provides, so visits captured the first page only and left whole inter-visit windows uncaptured. The dig now paginates by cursor first: X's own search request is captured as a template and replayed with the bottom cursor (fetch-driven, no scrolling/rendering/timers), falling back to the scroll dig when replay stops short; every batch also carries bounded visit diagnostics (visibility at dig start, mid-dig flips, widest tick gap, timer-diag tail, cursor/scroll dig shape) that Varuna serves on the status endpoint so the next hole attributes itself server-side. v0.3.19 (AH-2332 iteration 3): live v0.3.18 evidence (Varuna diagnostics 23:03 GMT: hook installed, 3-9 GraphQL requests/load, 0 parsed, search template never stored) proved the search first page never reaches the fetch hook at all — X's Nov 2026 x-web SSR delivers /search as an embedded Relay Result.Ok payload in the HTML, and the GM_addElement page hook can additionally lose the race against X's bundle capturing the native fetch. The direct unsafeWindow patch now installs FIRST (synchronous at document-start, before any page bundle can capture fetch), the page-realm hook is its fallback, the SSR payload is extracted from inline scripts and fed through the same parser (and its embedded SearchByRawQuery operation record seeds the cursor-dig template), the parser falls back to a bounded whole-payload instructions search when the data root moves, and GraphQL health staging now counts search-timeline responses separately from other GraphQL ops so interception vs parsing is diagnosed from operationsSeen/searchResponses counters in Download JSON and server-visible visit diagnostics.
// v0.3.20 (AH-2332 iteration 4): live v0.3.19 evidence (search responses arrive, timelineFound set, still 0 tweets parsed on every load) proved the entry holder path — not the documented Relay fields — is where live entries differ from the fixtures, so extraction now falls back to a bounded field-signature search for the tweet object itself (any holder key or wrapper depth, quoted/retweet/module subtrees excluded) plus a whole-payload tweet-object net when instructions yield zero, normalize reads flat restId/full_text/user shapes too, and the first search response's key skeleton (describeSearchShape: data/instruction/entry/content/result/tweet keys) rides server-visible visit diagnostics and Download JSON so the next shape move self-diagnoses without a screenshot.
// v0.3.21 (AH-2332 iteration 5): Zonito's 18 Dec 23:44 GMT console log on v0.3.20 proved the live failure was never a parser shape — api.x.com/graphql/.../SearchByRawQuery returned HTTP 429 (X rate limit) three times in one paste while the dig restart loop fired six times against it with the boundary unchanged, so the parser correctly yielded 0 tweets from 429 error payloads. The hook now carries HTTP status and the GraphQL errors field into diagnostics (visit diagnostics + Download JSON), the panel names rate-limiting as its own stage ahead of parsing, and reactions back off instead of hammering: the dig stops on 429 (scroll and cursor), in-visit restarts are capped, cursor pages are paced, rotation defers behind an exponential backoff gate, and the X "Something went wrong. Try reloading." error state is detected and recovered (Retry click, then reload) on the same backoff ladder instead of scrolling a dead timeline. The v0.3.20 structural tweet net and the AH-2328 dig code are otherwise unchanged; no new response shape is guessed.
// v0.3.22 (AH-2328 iteration 6): dig-loop residuals after v0.3.21 — the 429 backoff ladder now persists its consecutive count across rotation reloads (per-load counting collapsed the ladder to the 15s rung per incident; reset only on a successful search-timeline response, never on DOM capture, which works through 429s), and cursor-dig failure retries are paced like successful pages instead of firing back-to-back. Hook/parser and dig mechanics otherwise unchanged.
// v0.3.23 (AH-2355): panel declutter — the minimized bar now carries a status dot (green fresh / amber warning-or-stale / red paused-stopped-unreachable) plus a one-line summary naming the warning when one is active, the warning banner renders first in the expanded card, and version, both full query texts, query source and the rotation rows plus notes move behind one persisted Details toggle (health and cycle rows carry no query text). Panel-only; capture, dig, rotation, hook and parser logic unchanged, and the Download JSON export keeps every counter.
// v0.3.24 (AH-2603): capture-health self-test — pure hole detection over already-captured tweets (per chunk, ≥5 min windows) with 429/pagination/idle cause classification, a synthetic-pattern self-test, and a captureHealth report in Download JSON. Reporting only; capture, dig, rotation, hook and parser logic unchanged.
// v0.3.25 (AH-2692): deduplication and replay safety — every captured record carries a stable recordId (x:tweet:<id>, independent of query, source and capture time), ingestion is idempotent via ingestBatchIdempotent (replaying a captured chunk or re-delivering the same records inserts zero duplicates, in any order), the seen-id set persists across reloads (bounded), and a per-session dedupe report (seen, inserted, duplicate, rejected with reason) rides Download JSON and the collector payload as data only. No panel/UI change; capture and backfill behaviour otherwise unchanged.
// v0.3.26 (AH-2524): panel backfill warnings are GraphQL-aware — a visit where GraphQL capture delivered recently (fresh or parsed tweets this load, last GraphQL response within one rotation cycle) and the boundary gap closed (gap-closed, or end-of-timeline with nothing new to find) resets both backfill warning counters instead of counting toward them, so a healthy GraphQL collector reads green with no warning banner instead of amber at 39 visits (19 Dec 2026 20:32 GMT live evidence). DOM-only and stale-GraphQL visits keep both warnings exactly as before. Panel and warning logic only; capture, dig, rotation, hook and parser behaviour unchanged.
// @author       Zonito
// @match        https://x.com/search*
// @match        https://twitter.com/search*
// @run-at       document-start
// @grant        GM_addStyle
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @grant        GM_addElement
// @connect      127.0.0.1
// @connect      localhost
// @connect      raw.githubusercontent.com
// ==/UserScript==

(function () {
  'use strict';

  var LOG = '[X Feed Collector]';
  function log() {
    try { console.log.apply(console, [LOG].concat(Array.prototype.slice.call(arguments))); } catch (e) { /* silent */ }
  }

  // ================= PARSER START =================
  // Pure functions only: no DOM, no globals, no GM calls. Extracted by
  // x-feed-collector.test.mjs. They parse X SearchTimeline GraphQL
  // responses and manage dedupe/queue state. Everything here is testable
  // in plain node with synthetic fixtures only.

  var SCRIPT_VERSION = '0.3.26';
  // Raw script URL for the hourly stale-version check (AH-2288). The
  // check fetches only the header bytes (Range request, first 4 KB
  // parsed) and never blocks or delays capture.
  var SCRIPT_UPDATE_URL = 'https://raw.githubusercontent.com/zonito/tampermonkey/main/scripts/x-feed-collector.user.js';
  var VERSION_CHECK_MS = 60 * 60 * 1000;
  var VERSION_HEADER_BYTES = 4096;
  // Varuna ingest sink (AH-2160 route, made the default in AH-2164).
  // @connect 127.0.0.1 above covers this host; the panel URL setting
  // still overrides for the standalone test collector on port 8765.
  var DEFAULT_COLLECTOR_URL = 'http://127.0.0.1:8400/v1/vendors/x/search-feed';
  // Initial fallback ONLY, used before the first successful server fetch
  // (AH-2168). Live queries always come from the server at runtime; no
  // holding list is ever committed to this public repo.
  var DEFAULT_QUERIES = ['$CBRS OR $NBIS'];
  var DEFAULT_QUERIES_URL = 'http://127.0.0.1:8400/v1/vendors/x/search-queries';
  var QUERIES_FETCH_MS = 15 * 60 * 1000;
  var MAX_BATCH = 25;
  // Retry backoff in ms after consecutive send failures: 5s, 15s, 30s,
  // 60s, 120s, then 120s forever. Nothing is ever dropped for retrying.
  var RETRY_DELAYS_MS = [5000, 15000, 30000, 60000, 120000];

  // Search operations the page itself requests. X renamed the search
  // operation SearchTimeline -> SearchByRawQuery with its jf frontend
  // (persisted Relay query; the name rides in the request URL path,
  // e.g. /i/api/graphql/{queryId}/SearchByRawQuery?variables=..., while
  // POST bodies carry only {queryId, variables}). Matching only the old
  // name silently filtered out every search response (AH-2262), so both
  // names match, in the URL (path or query string) or the POST body.
  var SEARCH_OPERATION_NAMES = ['SearchTimeline', 'SearchByRawQuery'];

  function isSearchTimelineRequest(url, bodyText) {
    var u = String(url || '');
    var b = String(bodyText || '');
    for (var i = 0; i < SEARCH_OPERATION_NAMES.length; i++) {
      var name = SEARCH_OPERATION_NAMES[i];
      if (u.indexOf('/graphql/') !== -1 && u.indexOf(name) !== -1) return true;
      if (b && b.indexOf(name) !== -1) return true;
    }
    return false;
  }

  // Any GraphQL API request. The browser hook also parse-attempts these
  // (parseTimelineJson only reads the search root, so other operations
  // yield zero tweets): a future operation rename then degrades to the
  // name matcher instead of a silent total capture outage (AH-2262).
  function isGraphqlRequest(url) {
    return String(url || '').indexOf('/graphql/') !== -1;
  }

  // Operation name from a GraphQL request URL (/graphql/<queryId>/<Op>?...).
  // Bounded diagnostics only (AH-2332): lets the panel/Download JSON name
  // WHICH operations the hook actually saw, so a silent search timeline
  // can be told apart from a renamed operation or an SSR-only page.
  function operationNameFromUrl(url) {
    var u = String(url || '');
    var gi = u.indexOf('/graphql/');
    if (gi === -1) return null;
    var rest = u.slice(gi + '/graphql/'.length);
    var q = rest.indexOf('?');
    if (q !== -1) rest = rest.slice(0, q);
    var parts = rest.split('/').filter(function (p) { return p !== ''; });
    if (parts.length < 2) return null;
    var name = parts[1];
    try { name = decodeURIComponent(name); } catch (e) { /* keep raw */ }
    return /^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(name) ? name : null;
  }

  // Source of the page-realm GraphQL hook (AH-2324; CSP-safe delivery
  // AH-2332). Pure string builder so the hook logic is testable in node:
  // the browser section injects this text into the page realm, where it
  // patches fetch/XHR before X's bundle can capture the natives, emits
  // every /graphql/ response text as an 'xfc-graphql' window event, and
  // announces itself with 'xfc-graphql-ready'. Any /graphql/ request is
  // emitted; parseTimelineJson is the filter for search responses.
  function buildPageHookSource() {
    return [
      '(function () {',
      'try {',
      'if (window.__xfcPageHooked) return;',
      'window.__xfcPageHooked = true;',
      'try { window.dispatchEvent(new CustomEvent("xfc-graphql-ready", { detail: {} })); } catch (e) {}',
      'function isGql(url) { return String(url || "").indexOf("/graphql/") !== -1; }',
      'function isSearch(url, body) { var u = String(url || ""); var b = String(body || ""); return (u.indexOf("/graphql/") !== -1 && (u.indexOf("SearchTimeline") !== -1 || u.indexOf("SearchByRawQuery") !== -1)) || (b !== "" && (b.indexOf("SearchTimeline") !== -1 || b.indexOf("SearchByRawQuery") !== -1)); }',
      'function emit(url, text, status) { try { window.dispatchEvent(new CustomEvent("xfc-graphql", { detail: { url: String(url || ""), text: String(text || ""), status: Math.floor(Number(status)) || 0 } })); } catch (e) {} }',
      'function emitRequest(url, method, headers, body) { try { window.dispatchEvent(new CustomEvent("xfc-graphql-request", { detail: { url: String(url || ""), method: String(method || "GET"), headers: headers || {}, body: (typeof body === "string" && body) ? body : null } })); } catch (e) {} }',
      'function headersToObject(h) { var out = {}; try { if (!h) return out; if (typeof h.forEach === "function") { h.forEach(function (v, k) { out[String(k)] = String(v); }); return out; } if (typeof h === "object") { for (var k in h) { try { out[String(k)] = String(h[k]); } catch (e) {} } } } catch (e) {} return out; }',
      'var origFetch = window.fetch;',
      'if (origFetch) {',
      'window.fetch = function (input, init) {',
      'var url = "";',
      'try { if (typeof input === "string") url = input; else if (input && typeof input.href === "string") url = input.href; else if (input && input.url) url = String(input.url); else if (input) url = String(input); } catch (e) { url = ""; }',
      'try { var reqBody = (init && typeof init.body === "string") ? init.body : ""; if (isSearch(url, reqBody)) { emitRequest(url, (init && init.method) || (input && input.method) || "GET", headersToObject((init && init.headers) || (input && input.headers)), reqBody); } } catch (e) {}',
      'var p = origFetch.apply(this, arguments);',
      'if (isGql(url)) { try { p.then(function (resp) { try { var st = resp && resp.status; resp.clone().text().then(function (t) { emit(url, t, st); }).catch(function () {}); } catch (e) {} }).catch(function () {}); } catch (e) {} }',
      'return p;',
      '};',
      '}',
      'try {',
      'var proto = window.XMLHttpRequest && window.XMLHttpRequest.prototype;',
      'if (proto && !proto.__xfcHooked) {',
      'proto.__xfcHooked = true;',
      'var origOpen = proto.open;',
      'var origSend = proto.send;',
      'var origSetHeader = proto.setRequestHeader;',
      'proto.open = function (method, url) { try { this.__xfcUrl = String(url || ""); this.__xfcMethod = String(method || "GET"); this.__xfcHeaders = {}; } catch (e) { this.__xfcUrl = ""; } return origOpen.apply(this, arguments); };',
      'if (origSetHeader) { proto.setRequestHeader = function (k, v) { try { if (!this.__xfcHeaders) this.__xfcHeaders = {}; this.__xfcHeaders[String(k)] = String(v); } catch (e) {} return origSetHeader.apply(this, arguments); }; }',
      'proto.send = function (body) { var xhr = this; var bodyText = (typeof body === "string") ? body : ""; try { if (isSearch(xhr.__xfcUrl, bodyText)) emitRequest(xhr.__xfcUrl, xhr.__xfcMethod || "GET", xhr.__xfcHeaders || {}, bodyText); } catch (e) {} if (isGql(xhr.__xfcUrl)) { xhr.addEventListener("load", function () { try { if (xhr.responseText) emit(xhr.__xfcUrl, xhr.responseText, xhr.status); } catch (e) {} }); } return origSend.apply(this, arguments); };',
      '}',
      '} catch (e) {}',
      '} catch (e) {}',
      '})();'
    ].join('\n');
  }

  function currentQueryFromSearch(search) {
    try {
      var q = new URLSearchParams(String(search || '')).get('q');
      return q ? q : '';
    } catch (e) { return ''; }
  }

  function parseCreatedAt(raw) {
    if (!raw) return null;
    var d = new Date(String(raw));
    if (isNaN(d.getTime())) return null;
    return d.toISOString();
  }

  function toCount(v) {
    if (v === null || v === undefined || v === '') return null;
    var n = Number(v);
    return isFinite(n) ? n : null;
  }

  function symbolList(entities) {
    var out = [];
    var list = (entities && entities.symbols) || [];
    for (var i = 0; i < list.length; i++) {
      var t = list[i] && list[i].text;
      if (t) out.push('$' + String(t).toUpperCase());
    }
    return out;
  }

  function urlList(entities) {
    var out = [];
    var list = (entities && entities.urls) || [];
    for (var i = 0; i < list.length; i++) {
      var u = list[i] && (list[i].expanded_url || list[i].url);
      if (u) out.push(String(u));
    }
    return out;
  }

  function tagList(entities, key) {
    var out = [];
    var list = (entities && entities[key]) || [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i] || {};
      var t = item.text || item.screen_name;
      if (t) out.push(String(t));
    }
    return out;
  }

  function tweetCount(tweet, legacy, key) {
    var counts = tweet && tweet.counts;
    if (counts && counts[key] !== undefined && counts[key] !== null && counts[key] !== '') {
      return toCount(counts[key]);
    }
    return toCount(legacy && legacy[key]);
  }

  function pushUnique(list, value) {
    if (value === null || value === undefined) return;
    var v = String(value);
    if (!v) return;
    for (var i = 0; i < list.length; i++) if (list[i] === v) return;
    list.push(v);
  }

  function cashtagText(item) {
    if (!item) return '';
    var raw = item.text;
    if (raw === undefined || raw === null || raw === '') {
      var tag = item.tag || {};
      raw = tag.ticker ||
        (tag.info && (tag.info.ticker || (tag.info.info && tag.info.info.ticker))) || '';
    }
    var s = String(raw || '').trim();
    if (!s) return '';
    if (s.charAt(0) === '$') s = s.slice(1);
    return s ? '$' + s.toUpperCase() : '';
  }

  function hashtagText(item) {
    if (!item) return '';
    var raw = item.text !== undefined && item.text !== null ? item.text : item.tag;
    var s = String(raw === undefined || raw === null ? '' : raw).trim();
    if (s.charAt(0) === '#') s = s.slice(1);
    return s;
  }

  // Entities moved out of legacy.entities in the Relay shape:
  // details.hashtag_entities / cashtag_entities, top-level url_entities
  // and mention_entities. Merge both generations, old list first.
  function entityLists(tweet, legacy) {
    var entities = (legacy && legacy.entities) || {};
    var symbols = symbolList(entities);
    var hashtags = tagList(entities, 'hashtags');
    var urls = urlList(entities);
    var mentions = tagList(entities, 'user_mentions');
    var details = (tweet && tweet.details) || {};
    var i, item, s, list;

    list = details.cashtag_entities || [];
    for (i = 0; i < list.length; i++) {
      s = cashtagText(list[i]);
      if (s) pushUnique(symbols, s);
    }
    list = details.smarttags || [];
    for (i = 0; i < list.length; i++) {
      item = list[i] || {};
      if (item.text != null && String(item.text).charAt(0) === '$') {
        s = cashtagText(item);
        if (s) pushUnique(symbols, s);
      }
    }
    list = details.hashtag_entities || [];
    for (i = 0; i < list.length; i++) {
      s = hashtagText(list[i]);
      if (s) pushUnique(hashtags, s);
    }
    list = (tweet && tweet.url_entities) || details.url_entities || [];
    for (i = 0; i < list.length; i++) {
      item = list[i] || {};
      s = item.expanded_url || item.url;
      if (s) pushUnique(urls, s);
    }
    list = (tweet && tweet.mention_entities) || details.mention_entities || [];
    for (i = 0; i < list.length; i++) {
      item = list[i] || {};
      s = item.screen_name || item.text;
      if (s) pushUnique(mentions, s);
    }
    return { symbols: symbols, hashtags: hashtags, urls: urls, mentions: mentions };
  }

  // ---- Stable record identity + idempotent ingestion (AH-2692) ----
  // Every captured record carries a stable identity derived only from
  // its tweet id: the same tweet seen via GraphQL or DOM, under a
  // different chunk query, or at a different capture time always maps
  // to the same recordId, so replays and re-deliveries collapse to
  // zero new inserts. Identity never reads query, source, text,
  // author, counts or capturedAt, and never carries credential or
  // cookie values.
  var RECORD_ID_PREFIX = 'x:tweet:';
  var DEDUPE_SEEN_MAX = 5000;

  function recordIdForId(id) {
    var s = (id === null || id === undefined) ? '' : String(id).trim();
    return /^\d+$/.test(s) ? RECORD_ID_PREFIX + s : null;
  }

  function idFromRecordId(recordId) {
    var s = String(recordId || '');
    if (s.indexOf(RECORD_ID_PREFIX) !== 0) return null;
    var id = s.slice(RECORD_ID_PREFIX.length);
    return /^\d+$/.test(id) ? id : null;
  }

  function rawIdOfRecord(tweet) {
    if (!tweet || typeof tweet !== 'object') return null;
    var raw = tweet.id;
    if (raw === null || raw === undefined || raw === '') raw = tweet.tweet_id;
    if (raw === null || raw === undefined || raw === '') raw = tweet.tweetId;
    if (raw === null || raw === undefined || raw === '') {
      var fromRecord = idFromRecordId(tweet.recordId);
      if (fromRecord) return fromRecord;
    }
    return (raw === null || raw === undefined) ? null : raw;
  }

  function recordIdForTweet(tweet) {
    if (!tweet || typeof tweet !== 'object') return null;
    var fromField = idFromRecordId(tweet.recordId);
    if (fromField) return RECORD_ID_PREFIX + fromField;
    return recordIdForId(rawIdOfRecord(tweet));
  }

  // Rejection reason for a record that can never be ingested, or null
  // when the record is ingestible. Reasons are stable strings so the
  // dedupe report can count them without inspecting record content.
  function rejectedReasonForRecord(tweet) {
    if (!tweet || typeof tweet !== 'object' || Array.isArray(tweet)) return 'not-a-record';
    var raw = rawIdOfRecord(tweet);
    if (raw === null || raw === undefined || String(raw).trim() === '') return 'missing-id';
    if (!/^\d+$/.test(String(raw).trim())) return 'invalid-id';
    return null;
  }

  // Return a copy of the record stamped with its stable recordId
  // (the original is left untouched). Unidentifiable records are
  // returned unchanged so the caller can reject them with a reason.
  function withStableRecordId(tweet) {
    var rid = recordIdForTweet(tweet);
    if (!rid || !tweet || typeof tweet !== 'object') return tweet;
    var out = {};
    for (var k in tweet) {
      if (Object.prototype.hasOwnProperty.call(tweet, k)) out[k] = tweet[k];
    }
    out.id = idFromRecordId(rid);
    out.recordId = rid;
    return out;
  }

  function emptyDedupeSession() {
    return { seen: 0, inserted: 0, duplicate: 0, rejected: 0, rejectedByReason: {} };
  }

  function buildDedupeReport(session) {
    var s = session || {};
    var reasons = {};
    var src = (s.rejectedByReason && typeof s.rejectedByReason === 'object') ? s.rejectedByReason : {};
    for (var k in src) {
      if (Object.prototype.hasOwnProperty.call(src, k)) reasons[k] = Math.floor(Number(src[k])) || 0;
    }
    var seen = Math.floor(Number(s.seen)) || 0;
    var inserted = Math.floor(Number(s.inserted)) || 0;
    var duplicate = Math.floor(Number(s.duplicate)) || 0;
    var rejected = Math.floor(Number(s.rejected)) || 0;
    if (seen <= 0) seen = inserted + duplicate + rejected;
    return {
      seen: seen, inserted: inserted, duplicate: duplicate,
      rejected: rejected, rejectedByReason: reasons
    };
  }

  function formatDedupeReport(report) {
    var r = buildDedupeReport(report);
    var line = 'dedupe: seen=' + r.seen + ' inserted=' + r.inserted +
      ' duplicate=' + r.duplicate + ' rejected=' + r.rejected;
    var keys = Object.keys(r.rejectedByReason).sort();
    if (keys.length) {
      var parts = [];
      for (var i = 0; i < keys.length; i++) parts.push(keys[i] + '=' + r.rejectedByReason[keys[i]]);
      line += ' (' + parts.join(', ') + ')';
    }
    return line;
  }

  // Idempotent batch ingestion. `seen` is a Set of raw tweet ids
  // (the same contract as dedupeNew); inserted ids are added to it.
  // Records are classified exactly once regardless of input order:
  // the inserted id set and the report counts are identical for any
  // permutation of the same records, a replay of the whole batch
  // inserts zero, and invalid records are rejected with a reason
  // instead of being silently dropped or inserted.
  function ingestBatchIdempotent(tweets, seen) {
    var set = (seen && typeof seen.has === 'function' && typeof seen.add === 'function')
      ? seen : new Set();
    var inserted = [];
    var duplicates = [];
    var rejected = [];
    var rejectedByReason = {};
    var list = Array.isArray(tweets) ? tweets : (tweets ? [tweets] : []);
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      var reason = rejectedReasonForRecord(t);
      if (reason) {
        rejected.push({ id: null, recordId: null, reason: reason });
        rejectedByReason[reason] = (rejectedByReason[reason] || 0) + 1;
        continue;
      }
      var stamped = withStableRecordId(t);
      var id = stamped.id;
      if (set.has(id) || set.has(stamped.recordId)) {
        duplicates.push(stamped);
        continue;
      }
      set.add(id);
      inserted.push(stamped);
    }
    return {
      inserted: inserted,
      duplicates: duplicates,
      rejected: rejected,
      report: buildDedupeReport({
        seen: list.length, inserted: inserted.length,
        duplicate: duplicates.length, rejected: rejected.length,
        rejectedByReason: rejectedByReason
      })
    };
  }

  // Fold one batch result into a per-session accumulator and return
  // the cumulative session report.
  function recordDedupeOutcome(session, result) {
    var s = (session && typeof session === 'object') ? session : emptyDedupeSession();
    var r = (result && result.report) ? result.report : buildDedupeReport(result);
    s.seen = (Math.floor(Number(s.seen)) || 0) + r.seen;
    s.inserted = (Math.floor(Number(s.inserted)) || 0) + r.inserted;
    s.duplicate = (Math.floor(Number(s.duplicate)) || 0) + r.duplicate;
    s.rejected = (Math.floor(Number(s.rejected)) || 0) + r.rejected;
    if (!s.rejectedByReason || typeof s.rejectedByReason !== 'object') s.rejectedByReason = {};
    for (var k in r.rejectedByReason) {
      if (Object.prototype.hasOwnProperty.call(r.rejectedByReason, k)) {
        s.rejectedByReason[k] = (s.rejectedByReason[k] || 0) + r.rejectedByReason[k];
      }
    }
    return buildDedupeReport(s);
  }

  // Read-only audit over records already captured (recent capture
  // state): counts what a replay would do without mutating any
  // caller state. duplicate=0 proves the audited list holds each
  // stable identity exactly once.
  function auditRecordsForDuplicates(records) {
    var local = new Set();
    var result = ingestBatchIdempotent(Array.isArray(records) ? records : [], local);
    var duplicateIds = [];
    for (var i = 0; i < result.duplicates.length && duplicateIds.length < 20; i++) {
      duplicateIds.push(result.duplicates[i].recordId || result.duplicates[i].id);
    }
    var report = result.report;
    report.duplicateIds = duplicateIds;
    report.unique = result.inserted.length;
    return report;
  }

  // Bounded, de-duplicated persisted seen-id list (raw tweet ids).
  function sanitizeDedupeSeenIds(list) {
    var out = [];
    var kept = {};
    var raw = Array.isArray(list) ? list : [];
    for (var i = 0; i < raw.length; i++) {
      var id = raw[i] === null || raw[i] === undefined ? '' : String(raw[i]).trim();
      if (!/^\d+$/.test(id) || kept[id]) continue;
      kept[id] = true;
      out.push(id);
    }
    return out.slice(-DEDUPE_SEEN_MAX);
  }

  // Normalize a tweet object into the collector payload shape. Reads
  // both the Relay shape (details/counts/core/url_entities, live since
  // Nov 2026) and the legacy shape (legacy.*) so older responses keep
  // parsing (AH-2332). Returns null when there is no usable id.
  function normalizeTweetObject(tweet, userFallback, source, query, fallbackId) {
    if (!tweet) return null;
    var legacy = tweet.legacy || {};
    // Plain `id` on a Relay result can be an opaque global id, so it is
    // only trusted when numeric and only after the numeric rest_id /
    // holder / entry fallbacks (AH-2332).
    var id = tweet.rest_id || legacy.id_str || tweet.id_str || null;
    if (!id && tweet.restId != null && /^\d+$/.test(String(tweet.restId))) id = String(tweet.restId);
    if (!id && fallbackId != null) id = String(fallbackId);
    if (!id && tweet.id != null && /^\d+$/.test(String(tweet.id))) id = String(tweet.id);
    if (!id && legacy.id != null) id = String(legacy.id);
    if (!id) return null;
    var userResult = tweet.core && tweet.core.user_results && tweet.core.user_results.result;
    var userObj = (userResult && userResult.user) || userResult || null;
    var userCore = (userObj && userObj.core) || {};
    var userLegacy = (userObj && userObj.legacy) || {};
    // Fallback author may be a legacy user object (older callers) or a
    // full user result (core/legacy/rest_id) from the enclosing entry.
    var fb = userFallback || {};
    var fbUser = (fb.core || fb.legacy || fb.rest_id) ? fb : null;
    var fbCore = fbUser ? (fbUser.core || {}) : {};
    var fbLegacy = fbUser ? (fbUser.legacy || {}) : fb;
    var handle = userCore.screen_name || fbCore.screen_name ||
      userLegacy.screen_name || fbLegacy.screen_name || null;
    var authorName = userCore.name || fbCore.name ||
      userLegacy.name || fbLegacy.name || null;
    var authorRestId = (userResult && userResult.rest_id) || (userObj && userObj.rest_id) ||
      (fbUser && fbUser.rest_id) || null;
    var authorId = legacy.user_id_str || authorRestId ||
      userLegacy.id_str || fbLegacy.id_str || null;
    // Flat shapes (structural net salvages): author under .user.
    var flatUser = (tweet.user && typeof tweet.user === 'object' && !Array.isArray(tweet.user)) ? tweet.user : {};
    if (!handle && flatUser.screen_name) handle = String(flatUser.screen_name);
    if (!authorName && flatUser.name) authorName = String(flatUser.name);
    if (!authorId && flatUser.id_str) authorId = flatUser.id_str;
    if (!authorId && flatUser.id != null && /^\d+$/.test(String(flatUser.id))) authorId = String(flatUser.id);
    var details = tweet.details || {};
    var note = tweet.note_tweet && tweet.note_tweet.note_tweet_results &&
      tweet.note_tweet.note_tweet_results.result;
    var noteText = note && note.text != null ? String(note.text) : null;
    var text = noteText != null ? noteText :
      (details.full_text != null ? String(details.full_text) :
        (legacy.full_text != null ? String(legacy.full_text) :
          (tweet.full_text != null ? String(tweet.full_text) :
            (tweet.text != null ? String(tweet.text) :
              (details.text != null ? String(details.text) : null)))));

    var createdAt = null;
    var createdAtISO = null;
    var createdMs = details.created_at_ms;
    if (createdMs === undefined || createdMs === null || createdMs === '') {
      createdMs = tweet.created_at_ms;
    }
    if (createdMs !== undefined && createdMs !== null && createdMs !== '') {
      var ms = Number(createdMs);
      if (isFinite(ms) && ms > 0) {
        var d = new Date(ms);
        if (!isNaN(d.getTime())) {
          createdAtISO = d.toISOString();
          createdAt = createdAtISO;
        }
      }
    }
    if (!createdAt && details.created_at != null) {
      createdAt = String(details.created_at);
      createdAtISO = parseCreatedAt(details.created_at);
    }
    if (!createdAt && legacy.created_at != null) {
      createdAt = String(legacy.created_at);
      createdAtISO = parseCreatedAt(legacy.created_at);
    } else if (!createdAtISO && legacy.created_at != null) {
      createdAtISO = parseCreatedAt(legacy.created_at);
    }

    var viewsRaw = tweet.views && tweet.views.count;
    if (viewsRaw === undefined || viewsRaw === null || viewsRaw === '') {
      viewsRaw = legacy.views && legacy.views.count;
    }

    var rtHolder = legacy.retweeted_status_results || legacy.retweeted_status_result ||
      tweet.retweeted_status_results || tweet.retweeted_status_result;
    var rtInner = rtHolder && rtHolder.result ? rtHolder.result : null;
    for (var ri = 0; ri < 3 && rtInner && rtInner.tweet && !rtInner.legacy && !rtInner.details; ri++) {
      rtInner = rtInner.tweet;
    }
    var retweetedId = rtInner ? (rtInner.rest_id || (rtInner.legacy && rtInner.legacy.id_str) ||
      rtInner.id_str || null) : null;
    var isRetweet = !!(rtInner && (rtInner.rest_id || rtInner.legacy || rtInner.id_str));

    var qHolder = tweet.quoted_tweet_results || tweet.quoted_status_result ||
      legacy.quoted_tweet_results || legacy.quoted_status_result;
    var qInner = qHolder && qHolder.result ? qHolder.result : null;
    for (var qi = 0; qi < 3 && qInner && qInner.tweet && !qInner.legacy && !qInner.details; qi++) {
      qInner = qInner.tweet;
    }
    var isQuote = !!qInner || legacy.is_quote_status === true;

    var ents = entityLists(tweet, legacy);
    return {
      id: String(id),
      recordId: recordIdForId(String(id)),
      url: handle ? 'https://x.com/' + handle + '/status/' + String(id) : null,
      authorHandle: handle,
      authorName: authorName,
      authorId: authorId,
      text: text,
      createdAt: createdAt,
      createdAtISO: createdAtISO,
      lang: legacy.lang || tweet.lang || null,
      likes: tweetCount(tweet, legacy, 'favorite_count'),
      replies: tweetCount(tweet, legacy, 'reply_count'),
      reposts: tweetCount(tweet, legacy, 'retweet_count'),
      quotes: tweetCount(tweet, legacy, 'quote_count'),
      views: toCount(viewsRaw),
      symbols: ents.symbols,
      hashtags: ents.hashtags,
      urls: ents.urls,
      mentions: ents.mentions,
      isRetweet: isRetweet,
      retweetedId: retweetedId ? String(retweetedId) : null,
      isQuote: isQuote,
      conversationId: legacy.conversation_id_str || tweet.conversation_id_str || null,
      query: query || '',
      source: source || 'graphql',
      capturedAtISO: new Date().toISOString()
    };
  }

  // Backwards-compatible entry point: accepts either the legacy tweet
  // sub-object (with userLegacy) or a full Relay tweet object.
  function normalizeTweet(legacy, userLegacy, source, query) {
    if (!legacy) return null;
    if (legacy.legacy || legacy.rest_id || legacy.details || legacy.core || legacy.counts) {
      return normalizeTweetObject(legacy, userLegacy, source, query);
    }
    return normalizeTweetObject({ legacy: legacy }, userLegacy, source, query);
  }

  function tweetIdFromEntry(entry) {
    if (!entry) return null;
    var entryId = entry.entryId || entry.entry_id || '';
    var m = String(entryId).match(/(?:^|-)tweet-(\d+)$/);
    if (m) return m[1];
    return null;
  }

  // Resolve tweet_results/result from all entry content nestings:
  // itemContent.tweet_results (current), content.tweet_results,
  // content.tweetResult (older) and a direct tweet_results holder.
  function tweetResultsFromContent(c) {
    if (!c) return null;
    var candidates = [c.itemContent, c.content, c];
    for (var i = 0; i < candidates.length; i++) {
      var x = candidates[i];
      if (!x) continue;
      if (x.tweet_results) return x.tweet_results;
      if (x.tweetResult) return x.tweetResult;
    }
    return null;
  }

  // Bounded structural search for the first tweet_results holder inside
  // an entry. The Nov 2026 Relay shape nests the post one level deeper
  // (content.content.itemContent...), and wrapper depth keeps moving
  // across releases, so fixed paths alone zero capture (AH-2332).
  // Module subtrees (items/module_items) are not descended into here:
  // tweetsFromModuleEntry owns those, one item at a time.
  function findTweetResultsHolder(node, depth, budget) {
    if (!node || typeof node !== 'object' || depth > 6 || budget.n <= 0) return null;
    budget.n -= 1;
    var i, hit;
    if (Array.isArray(node)) {
      for (i = 0; i < node.length; i++) {
        hit = findTweetResultsHolder(node[i], depth + 1, budget);
        if (hit) return hit;
      }
      return null;
    }
    if (node.tweet_results && node.tweet_results.result) return node.tweet_results;
    if (node.tweetResult && node.tweetResult.result) return node.tweetResult;
    var keys = Object.keys(node);
    for (i = 0; i < keys.length; i++) {
      if (keys[i] === 'items' || keys[i] === 'module_items') continue;
      hit = findTweetResultsHolder(node[keys[i]], depth + 1, budget);
      if (hit) return hit;
    }
    return null;
  }

  // Nearest enclosing user_results.result, breadth-first so the
  // shallowest wrapper author wins over a quoted tweet's author
  // (retweets/promoted entries sometimes carry the author on the
  // wrapper, not the tweet itself).
  function findNearestUserResult(root, maxDepth, budget) {
    if (!root || typeof root !== 'object') return null;
    var queue = [{ node: root, depth: 0 }];
    var head = 0;
    while (head < queue.length && budget.n > 0) {
      var cur = queue[head++];
      budget.n -= 1;
      var node = cur.node;
      if (!node || typeof node !== 'object') continue;
      if (!Array.isArray(node) && node.user_results && node.user_results.result) {
        return node.user_results.result;
      }
      if (cur.depth >= maxDepth) continue;
      if (Array.isArray(node)) {
        for (var i = 0; i < node.length; i++) queue.push({ node: node[i], depth: cur.depth + 1 });
      } else {
        var keys = Object.keys(node);
        for (var k = 0; k < keys.length; k++) {
          if (keys[k] === 'items' || keys[k] === 'module_items') continue;
          queue.push({ node: node[keys[k]], depth: cur.depth + 1 });
        }
      }
    }
    return null;
  }

  function tweetResultsHolderFromEntry(entry) {
    if (!entry || !entry.content) return null;
    var fast = tweetResultsFromContent(entry.content);
    if (fast && fast.result) return fast;
    return findTweetResultsHolder(entry.content, 0, { n: 300 });
  }

  function resultFromEntry(entry) {
    var tr = tweetResultsHolderFromEntry(entry);
    return tr && tr.result ? tr.result : null;
  }

  // ---- Structural tweet-object net (AH-2332 v0.3.20) ----
  // Live v0.3.19 evidence (18 Dec 2026 23:36 GMT panel + Varuna
  // diagnostics): search responses arrive and timelineFound is set,
  // yet the parser yields 0 tweets on every load across v0.3.16-
  // v0.3.19. The documented Relay field locations (details/counts/
  // core) may be right, but the holder path
  // (tweet_results/tweetResult.result) misses whatever wrapper/key
  // live entries actually carry. So when the holder path finds
  // nothing, search the entry subtree by FIELD SIGNATURE instead of
  // key names: a tweet object carries payload fields (details,
  // counts, note_tweet, full_text, favorite_count, created_at_ms,
  // or legacy full_text/counts) plus a tweet id source (digit
  // rest_id/id_str/id/restId, or a Tweet __typename with the entry
  // id as fallback). User objects carry core/legacy but none of the
  // payload signature (and __typename User is excluded outright).
  // Quoted/retweet/reply/module subtrees are not descended into:
  // the main tweet is always shallower than its quoted/retweet
  // inners, and module items keep their one-at-a-time handler.
  var TWEET_NET_SKIP_KEYS = {
    quoted_tweet_results: 1, quoted_status_result: 1,
    retweeted_status_results: 1, retweeted_status_result: 1,
    reply_to_results: 1, reply_to_user_results: 1,
    note_tweet: 1, items: 1, module_items: 1
  };

  function tweetPayloadSignature(node) {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return false;
    if (node.details || node.counts || node.note_tweet) return true;
    if (node.full_text != null || node.favorite_count != null || node.created_at_ms != null) return true;
    var lg = node.legacy;
    return !!(lg && (lg.full_text != null || lg.favorite_count != null));
  }

  function tweetIdSignature(node) {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return false;
    var digits = function (v) { return v != null && /^\d+$/.test(String(v)); };
    if (digits(node.rest_id) || digits(node.id_str) || digits(node.id) || digits(node.restId)) return true;
    return node.__typename === 'Tweet' || node.__typename === 'TweetWithVisibilityResults';
  }

  function isTweetLikeObject(node) {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return false;
    if (node.__typename === 'User') return false;
    return tweetPayloadSignature(node) && tweetIdSignature(node);
  }

  // Unwrap payload-less .tweet/.data wrappers (visibility containers,
  // data holders) down to the object carrying the payload fields.
  function unwrapTweetWrapper(node) {
    var cur = node;
    for (var i = 0; i < 4 && cur && typeof cur === 'object' && !Array.isArray(cur) && !tweetPayloadSignature(cur); i++) {
      if (cur.tweet && typeof cur.tweet === 'object' && !Array.isArray(cur.tweet)) { cur = cur.tweet; continue; }
      if (cur.data && typeof cur.data === 'object' && !Array.isArray(cur.data)) { cur = cur.data; continue; }
      break;
    }
    return cur;
  }

  // Breadth-first: the shallowest tweet-like object wins, so a main
  // tweet beats anything nested inside it. Returns the unwrapped
  // tweet object or null within depth/budget.
  function findTweetObject(root, maxDepth, budget) {
    if (!root || typeof root !== 'object') return null;
    var queue = [{ node: root, depth: 0 }];
    var head = 0;
    while (head < queue.length && budget.n > 0) {
      var cur = queue[head++];
      budget.n -= 1;
      var node = cur.node;
      if (!node || typeof node !== 'object') continue;
      if (isTweetLikeObject(node)) return unwrapTweetWrapper(node);
      if (cur.depth >= maxDepth) continue;
      if (Array.isArray(node)) {
        for (var a = 0; a < node.length; a++) queue.push({ node: node[a], depth: cur.depth + 1 });
      } else {
        var keys = Object.keys(node);
        for (var k = 0; k < keys.length; k++) {
          if (TWEET_NET_SKIP_KEYS[keys[k]]) continue;
          queue.push({ node: node[keys[k]], depth: cur.depth + 1 });
        }
      }
    }
    return null;
  }

  // Whole-payload version for parseTimelineJson's last resort:
  // collect every tweet-like object (never descending into a
  // collected tweet, so quoted/retweet inners stay out), bounded by
  // depth, node budget and result cap.
  function collectTweetObjects(root, maxDepth, maxNodes, cap) {
    var out = [];
    if (!root || typeof root !== 'object') return out;
    var queue = [{ node: root, depth: 0 }];
    var head = 0;
    var budget = maxNodes;
    while (head < queue.length && budget > 0 && out.length < cap) {
      var cur = queue[head++];
      budget -= 1;
      var node = cur.node;
      if (!node || typeof node !== 'object') continue;
      if (isTweetLikeObject(node)) { out.push(unwrapTweetWrapper(node)); continue; }
      if (cur.depth >= maxDepth) continue;
      if (Array.isArray(node)) {
        for (var a = 0; a < node.length; a++) queue.push({ node: node[a], depth: cur.depth + 1 });
      } else {
        var keys = Object.keys(node);
        for (var k = 0; k < keys.length; k++) {
          if (TWEET_NET_SKIP_KEYS[keys[k]]) continue;
          queue.push({ node: node[keys[k]], depth: cur.depth + 1 });
        }
      }
    }
    return out;
  }

  function extractTweetFromEntry(entry, query) {
    var result = resultFromEntry(entry);
    var userFallback = null;
    if (result) {
      // Visibility/preview wrappers carry the real tweet under .tweet.
      var inner = result;
      for (var d = 0; d < 3 && inner && inner.tweet && !inner.legacy && !inner.details; d++) {
        inner = inner.tweet;
      }
      var tweetLike = !!(inner && (inner.legacy || inner.details || inner.rest_id ||
        inner.id_str || inner.counts || inner.core));
      if (tweetLike) {
        if (inner.core && inner.core.user_results && inner.core.user_results.result) {
          userFallback = inner.core.user_results.result;
        }
        // Fallback: some shapes put the author on the outer result.
        if (!userFallback && result.core && result.core.user_results && result.core.user_results.result) {
          userFallback = result.core.user_results.result;
        }
        // Last resort: nearest enclosing user_results in the entry.
        if (!userFallback && entry && entry.content) {
          userFallback = findNearestUserResult(entry.content, 6, { n: 300 });
        }
        var holder = tweetResultsHolderFromEntry(entry);
        var fallbackId = inner.rest_id || result.rest_id || (holder && holder.rest_id) || null;
        var tweet = normalizeTweetObject(inner, userFallback, 'graphql', query, fallbackId);
        if (tweet) return tweet;
      }
    }
    // Structural net (AH-2332 v0.3.20): the holder path found no
    // usable tweet (renamed holder key, deeper wrapper, .data
    // nesting — live shape, still 0 parsed on v0.3.19). Search the
    // entry subtree by field signature instead of key names.
    var found = (entry && entry.content) ? findTweetObject(entry.content, 8, { n: 400 }) : null;
    if (found) {
      var netFallback = null;
      if (found.core && found.core.user_results && found.core.user_results.result) {
        netFallback = found.core.user_results.result;
      }
      if (!netFallback) netFallback = findNearestUserResult(entry.content, 6, { n: 300 });
      var netTweet = normalizeTweetObject(found, netFallback, 'graphql', query, tweetIdFromEntry(entry));
      if (netTweet) return netTweet;
    }
    // No tweet shape at all in this entry (cursor/module candidate):
    // preserve the old null so module candidates can still resolve.
    if (!result && !found) return null;
    // Last resort: the entry id itself proves a tweet exists even when the
    // result object is missing fields; keep the id so the row is visible.
    var id = tweetIdFromEntry(entry);
    if (!id) return null;
    return {
      id: id, recordId: recordIdForId(id), url: null, authorHandle: null, authorName: null, authorId: null,
      text: null, createdAt: null, createdAtISO: null, lang: null,
      likes: null, replies: null, reposts: null, quotes: null, views: null,
      symbols: [], hashtags: [], urls: [], mentions: [],
      isRetweet: false, retweetedId: null, isQuote: false, conversationId: null,
      query: query || '', source: 'graphql', capturedAtISO: new Date().toISOString()
    };
  }

  // Tweets nested inside one module entry (content.items[].item...).
  // Search interleaves module cards whose items are full timeline items;
  // descend so those tweets are not silently dropped (AH-2262).
  function tweetsFromModuleEntry(entry, query, out) {
    var content = entry && entry.content;
    var items = (content && content.items) || [];
    var entryId = (entry && (entry.entryId || entry.entry_id)) || '';
    for (var i = 0; i < items.length; i++) {
      var item = items[i] || {};
      // items[].item is the nested timeline item; some shapes inline it
      // as the item itself. Present each candidate as an entry content.
      var candidates = [];
      if (item.item) candidates.push(item.item);
      candidates.push(item);
      var itemId = item.entry_id || item.entryId || entryId;
      var done = false;
      for (var c = 0; c < candidates.length && !done; c++) {
        var cand = candidates[c];
        if (!cand) continue;
        // Nested item keys are already itemContent-aliased; when the
        // candidate still wraps them under .content, unwrap one level.
        var holders = [cand];
        if (cand.content && cand.content.itemContent) holders.push(cand.content);
        for (var h = 0; h < holders.length; h++) {
          var t = extractTweetFromEntry({ entryId: itemId, content: holders[h] }, query);
          if (t) { out.push(t); done = true; break; }
        }
      }
    }
    return out;
  }

  // Bounded whole-payload search for timeline instruction arrays
  // (AH-2332): the fast path below reads the known search root, but a
  // data-root or operation rename must degrade to this structural net
  // instead of zeroing capture. An instruction array qualifies when
  // at least one item carries entries/entry/module_items (or the older
  // addEntries/pinEntry wrappers). Budgets keep pathological payloads
  // cheap; the same array object is collected once.
  function collectInstructionArrays(root) {
    var found = [];
    if (!root || typeof root !== 'object') return found;
    var queue = [{ node: root, depth: 0 }];
    var head = 0;
    var budget = 6000;
    var qualifies = function (arr) {
      for (var i = 0; i < arr.length; i++) {
        var it = arr[i];
        if (!it || typeof it !== 'object' || Array.isArray(it)) continue;
        if (it.entries || it.entry || it.module_items ||
          (it.addEntries && it.addEntries.entries) ||
          (it.pinEntry && it.pinEntry.entry)) return true;
      }
      return false;
    };
    while (head < queue.length && budget > 0) {
      var cur = queue[head++];
      budget -= 1;
      var node = cur.node;
      if (!node || typeof node !== 'object') continue;
      if (Array.isArray(node)) {
        if (node.length && qualifies(node) && found.indexOf(node) === -1) found.push(node);
        if (cur.depth >= 14) continue;
        for (var a = 0; a < node.length; a++) queue.push({ node: node[a], depth: cur.depth + 1 });
      } else {
        if (cur.depth >= 14) continue;
        var keys = Object.keys(node);
        for (var k = 0; k < keys.length; k++) queue.push({ node: node[keys[k]], depth: cur.depth + 1 });
      }
    }
    return found;
  }

  function instructionEntries(inst) {
    var out = [];
    if (inst.entries) out = out.concat(inst.entries);
    if (inst.addEntries && inst.addEntries.entries) out = out.concat(inst.addEntries.entries);
    if (inst.entry) out.push(inst.entry);
    if (inst.pinEntry && inst.pinEntry.entry) out.push(inst.pinEntry.entry);
    return out;
  }

  // Parse a full search GraphQL response object (SearchTimeline, now
  // SearchByRawQuery; same data root). Returns { tweets, bottomCursor,
  // timelineFound }. Supports both the Relay snake_case shape
  // (entry_id/cursor_type/__typename/TimelineAddToModule) and the
  // legacy shape. When the known root carries no instructions, a
  // bounded whole-payload search looks for instruction arrays anywhere
  // (root/operation renames). timelineFound reports whether any
  // instruction array with entries was present, so callers can count
  // search-timeline responses separately from other GraphQL traffic
  // (AH-2332 stage diagnosis). Unknown shapes return zero tweets,
  // never throw.
  function parseTimelineJson(json, query) {
    var out = { tweets: [], bottomCursor: null, timelineFound: false, entriesSeen: 0 };
    try {
      var data = json && json.data;
      var timeline = data && data.search_by_raw_query &&
        data.search_by_raw_query.search_timeline &&
        data.search_by_raw_query.search_timeline.timeline;
      var instructionLists = [];
      var rootInstructions = (timeline && timeline.instructions) || null;
      if (Array.isArray(rootInstructions) && rootInstructions.length) {
        instructionLists.push(rootInstructions);
      } else {
        instructionLists = collectInstructionArrays(json);
      }
      for (var li = 0; li < instructionLists.length; li++) {
        var instructions = instructionLists[li] || [];
        for (var i = 0; i < instructions.length; i++) {
          var inst = instructions[i] || {};
          // TimelineReplaceEntry / TimelinePinEntry carry the tweet under
          // .entry; parse it like any other entry (dedupe is separate).
          var entries = instructionEntries(inst);
          out.entriesSeen += entries.length;
          if (inst.module_items && inst.module_items.length) out.entriesSeen += inst.module_items.length;
          if (entries.length || (inst.module_items && inst.module_items.length)) {
            out.timelineFound = true;
          }
          for (var j = 0; j < entries.length; j++) {
            var entry = entries[j] || {};
            var content = entry.content || {};
            var entryId = String(entry.entry_id || entry.entryId || '');
            // Cursor fields ride on content or one level deeper
            // (content.content) in the Relay shape.
            var innerContent = content.content || {};
            var cursorType = content.cursor_type || content.cursorType ||
              innerContent.cursor_type || innerContent.cursorType || null;
            var cursorValue = content.value || innerContent.value || null;
            var looksBottom = cursorType === 'Bottom' ||
              /(?:^|-)(?:cursor-bottom|bottom-cursor)(?:-|$)/.test(entryId);
            var looksCursor = !!cursorType ||
              content.__typename === 'TimelineTimelineCursor' ||
              innerContent.__typename === 'TimelineTimelineCursor' ||
              /(?:^|-)(?:cursor-(?:top|bottom|showmore|gap)|(?:top|bottom|showmore)-cursor)(?:-|$)/.test(entryId);
            if (looksBottom) {
              if (cursorValue) out.bottomCursor = String(cursorValue);
              continue;
            }
            if (looksCursor) continue;
            var tweet = extractTweetFromEntry(entry, query);
            if (tweet) { out.tweets.push(tweet); continue; }
            tweetsFromModuleEntry(entry, query, out.tweets);
          }
          // TimelineAddToModule carries new items under module_items[].
          if (inst.module_items && inst.module_items.length) {
            tweetsFromModuleEntry({
              entry_id: inst.module_entry_id || '',
              content: { items: inst.module_items }
            }, query, out.tweets);
          }
        }
      }
      // Whole-payload tweet-object net (AH-2332 v0.3.20): a search
      // timeline was present (timelineFound) but neither the holder
      // paths nor the per-entry net yielded a tweet — collect
      // tweet-signature objects anywhere in the payload instead of
      // returning a silent zero. Deduped by id; quoted/retweet
      // inners are excluded by collectTweetObjects.
      if (out.timelineFound && !out.tweets.length) {
        var collected = collectTweetObjects(json, 14, 8000, 100);
        var seenIds = {};
        for (var fi = 0; fi < collected.length; fi++) {
          var fn = collected[fi];
          var ffb = (fn.core && fn.core.user_results && fn.core.user_results.result) ||
            findNearestUserResult(fn, 4, { n: 200 });
          var ft = normalizeTweetObject(fn, ffb, 'graphql', query, null);
          if (ft && !seenIds[ft.id]) { seenIds[ft.id] = true; out.tweets.push(ft); }
        }
      }
    } catch (e) { /* malformed payload: zero tweets, caller logs the shape */ }
    return out;
  }

  // Key skeleton of a search response (AH-2332 v0.3.20): bounded
  // key-name lists at each level — data root, instruction types,
  // first entry, its content, the inner wrapper, the holder result
  // and the tweet object the net found. Names only, never values,
  // so the next live shape move self-diagnoses from visit
  // diagnostics / Download JSON (which level renamed, which holder
  // key vanished) without a screenshot or a raw payload dump.
  function describeSearchShape(json) {
    try {
      var shortKeys = function (o, n) {
        if (!o || typeof o !== 'object' || Array.isArray(o)) return [];
        return Object.keys(o).slice(0, n).map(function (k) { return String(k).slice(0, 40); });
      };
      var lists = collectInstructionArrays(json);
      var instrTypes = [];
      var firstEntry = null;
      if (lists.length && lists[0].length) {
        for (var i = 0; i < lists[0].length && instrTypes.length < 4; i++) {
          var inst = lists[0][i];
          if (!inst || typeof inst !== 'object') continue;
          var tn = inst.__typename || inst.type;
          if (tn) instrTypes.push(String(tn).slice(0, 40));
          if (!firstEntry) {
            var es = instructionEntries(inst);
            if (es.length) firstEntry = es[0];
          }
        }
      }
      var content = (firstEntry && typeof firstEntry === 'object') ? firstEntry.content : null;
      var inner = (content && typeof content === 'object')
        ? (content.content || content.itemContent || content) : null;
      var res = firstEntry ? resultFromEntry(firstEntry) : null;
      var tweetNode = res ? unwrapTweetWrapper(res)
        : ((firstEntry && content) ? findTweetObject(content, 8, { n: 400 }) : null);
      return {
        dataKeys: shortKeys(json && json.data, 8),
        instrTypes: instrTypes,
        entryKeys: shortKeys(firstEntry, 8),
        contentKeys: shortKeys(content, 8),
        innerKeys: shortKeys(inner, 10),
        resultKeys: shortKeys(res, 12),
        tweetKeys: shortKeys(tweetNode, 14)
      };
    } catch (e) { return null; }
  }

  // ---- SSR payload capture (AH-2332) ----
  // X's Nov 2026 x-web frontend server-renders /search: the first page
  // arrives as embedded Relay result records in inline scripts —
  //   $R[n]={kind:"Result.Ok",value:"{\"data\":{...}}"}
  // — and is hydrated without any client fetch, so a fetch/XHR hook
  // never sees the search response (live proof 18 Dec 2026: hook
  // installed, 3-9 other GraphQL responses/load, 0 parsed, search
  // request template never stored). These pure helpers extract those
  // payloads (and the page's own SearchByRawQuery operation record,
  // format A/B) from script text so the browser section can feed them
  // through the same parser and seed the cursor-dig template.
  // Everything is bounded: literal size, match count, payload count.

  // Slice the JS string literal whose opening quote is at `start`.
  // Returns { literal, end } (end = index of closing quote) or null.
  function sliceJsStringLiteral(text, start) {
    if (!text || text.charAt(start) !== '"') return null;
    var i = start + 1;
    while (i < text.length) {
      var ch = text.charAt(i);
      if (ch === '\\') { i += 2; continue; }
      if (ch === '"') return { literal: text.slice(start, i + 1), end: i };
      i += 1;
    }
    return null;
  }

  function extractSsrGraphqlPayloads(scriptText) {
    var out = [];
    var text = String(scriptText || '');
    if (text.indexOf('Result.Ok') === -1) return out;
    var re = /kind\s*:\s*"Result\.Ok"\s*,\s*value\s*:\s*"/g;
    var m;
    var tried = 0;
    while ((m = re.exec(text)) !== null && tried < 24 && out.length < 8) {
      tried += 1;
      var sliced = sliceJsStringLiteral(text, m.index + m[0].length - 1);
      if (!sliced || sliced.literal.length > 4000000) continue;
      var decoded;
      try { decoded = JSON.parse(sliced.literal); } catch (e) { continue; }
      if (typeof decoded !== 'string') continue;
      if (decoded.indexOf('tweet_results') === -1 && decoded.indexOf('instructions') === -1) continue;
      try {
        var obj = JSON.parse(decoded);
        if (obj && typeof obj === 'object') out.push(obj);
      } catch (e) { /* not a JSON payload: skip */ }
    }
    return out;
  }

  // Slice the balanced {...} object starting at `start` (string-aware).
  function sliceBalancedObject(text, start) {
    var depth = 0;
    var quote = null;
    for (var i = start; i < text.length; i++) {
      var ch = text.charAt(i);
      if (quote) {
        if (ch === '\\') i += 1;
        else if (ch === quote) quote = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue; }
      if (ch === '{') depth += 1;
      else if (ch === '}') {
        depth -= 1;
        if (depth === 0) return text.slice(start, i + 1);
      }
    }
    return text.slice(start);
  }

  // Repair a JS object literal (bare keys, !0/!1, void 0, $R[n]
  // back-references degrade to null) and parse it as JSON.
  function ssrLiteralToJsonObject(literal) {
    var text = String(literal || '')
      .replace(/!0\b/g, 'true')
      .replace(/!1\b/g, 'false')
      .replace(/:void 0\b/g, ':null')
      .replace(/([{,]\s*)([A-Za-z_$][A-Za-z0-9_$]*)\s*:/g, '$1"$2":')
      .replace(/:\s*\$R\[\d+\]/g, ':null');
    try {
      var parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      return parsed;
    } catch (e) { return null; }
  }

  // Find the page's own search operation record in SSR script text:
  //   A. id:"<queryId>",name:"<Op>",variables:{...}
  //   B. key:"<queryId>{<JSON>}",name:"<Op>"
  // Returns { queryId, operationName, variables } or null.
  function findSearchOperationInSsr(scriptText) {
    var text = String(scriptText || '');
    var i, m;
    var reA = /id:"([A-Za-z0-9_-]{10,44})",name:"([A-Za-z][A-Za-z0-9_]*)",variables:/g;
    while ((m = reA.exec(text)) !== null) {
      if (SEARCH_OPERATION_NAMES.indexOf(m[2]) === -1) continue;
      var open = text.indexOf('{', m.index + m[0].length);
      if (open === -1) continue;
      var variables = ssrLiteralToJsonObject(sliceBalancedObject(text, open));
      if (variables) return { queryId: m[1], operationName: m[2], variables: variables };
    }
    var reB = /key:"([A-Za-z0-9_-]{10,44})\{/g;
    while ((m = reB.exec(text)) !== null) {
      // Match ends at the '{' inside the string; the opening quote is
      // queryId-length + 1 before it.
      var braceAt = m.index + m[0].length - 1;
      var sliced = sliceJsStringLiteral(text, braceAt - m[1].length - 1);
      if (!sliced) continue;
      var named = /^,name:"([A-Za-z][A-Za-z0-9_]*)"/.exec(text.slice(sliced.end + 1, sliced.end + 200));
      if (!named || SEARCH_OPERATION_NAMES.indexOf(named[1]) === -1) continue;
      var decoded;
      try { decoded = JSON.parse(sliced.literal); } catch (e) { continue; }
      if (typeof decoded !== 'string') continue;
      var innerBrace = decoded.indexOf('{');
      if (innerBrace === -1) continue;
      try {
        var parsedB = JSON.parse(decoded.slice(innerBrace));
        if (parsedB && typeof parsedB === 'object' && !Array.isArray(parsedB)) {
          return { queryId: m[1], operationName: named[1], variables: parsedB };
        }
      } catch (e) { /* keep searching */ }
    }
    return null;
  }

  // Build a cursor-dig request template from an SSR-discovered search
  // operation: the page's variable template verbatim (relay switches
  // included) with rawQuery overridden to the watched query. Headers
  // are whatever the hook captured from X's own GraphQL calls (may be
  // empty; replay then simply fails and the scroll dig carries).
  function buildSsrSearchTemplate(operation, rawQuery, headers) {
    if (!operation || !operation.queryId || !operation.operationName || !operation.variables) return null;
    var vars = {};
    var srcVars = operation.variables;
    for (var k in srcVars) {
      if (Object.prototype.hasOwnProperty.call(srcVars, k)) vars[k] = srcVars[k];
    }
    if (rawQuery) vars.rawQuery = String(rawQuery);
    var params;
    try { params = new URLSearchParams({ variables: JSON.stringify(vars) }); }
    catch (e) { return null; }
    return {
      url: 'https://x.com/i/api/graphql/' + operation.queryId + '/' + operation.operationName + '?' + params.toString(),
      method: 'GET',
      headers: headers || {},
      body: null
    };
  }

  // DOM fallback. The jf frontend dropped the data-testid tweet markup
  // (no tweetText/User-Name testids in the shipped bundles), so the
  // fallback is link-centric: every rendered /status/ link proves a
  // tweet id + handle, and its cell supplies time and best-effort text.
  // The old article path stays as the first source when present.
  // Containers are any objects with querySelector (real DOM nodes in
  // the page, stubs in tests). All helpers return null/'' on no match.

  function statusRefFromHref(href) {
    var m = String(href || '').match(/\/([^\/]+)\/status\/(\d+)/);
    if (!m) return null;
    return { handle: m[1], id: m[2] };
  }

  // The one status link that IS the cell's own tweet (AH-2324). A cell
  // carries several /status/ links: the timestamp link wrapping the
  // <time> element is the cell's tweet; quote-card links point at the
  // quoted (often ancient) tweet. Emitting a tweet per link sent bogus
  // quote ids to the server and, worse, let idsReachBoundary fire on a
  // fresh first page sitting above an open hole. Primary = the first
  // /status/ link containing a <time> descendant; without one (legacy
  // stubs, unusual markup) the first /status/ link stands. Links are
  // stubs or real anchors (getAttribute/querySelector).
  function primaryStatusRef(container) {
    if (!container) return null;
    var links = [];
    try {
      if (typeof container.querySelectorAll === 'function') {
        links = container.querySelectorAll('a[href*="/status/"]') || [];
      }
    } catch (e) { links = []; }
    if (!links.length && typeof container.querySelector === 'function') {
      try {
        var single = container.querySelector('a[href*="/status/"]');
        if (single) links = [single];
      } catch (e) { links = []; }
    }
    var firstRef = null;
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      if (!link) continue;
      var href = '';
      try { href = link.getAttribute ? (link.getAttribute('href') || '') : (link.href || ''); } catch (e) { href = ''; }
      var ref = statusRefFromHref(href);
      if (!ref) continue;
      if (!firstRef) firstRef = ref;
      try {
        if (link.querySelector && link.querySelector('time')) return ref;
      } catch (e) { /* keep the first-link fallback */ }
    }
    return firstRef;
  }

  // Best visible prose for a tweet cell: the dedicated text block when
  // present, else the longest descendant block (UI chrome lines stay
  // short; tweet prose is the long block). Best-effort by design: the
  // GraphQL path is exact, this path guarantees id/handle/url/time.
  function domTextFromContainer(container) {
    if (!container || typeof container.querySelector !== 'function') return '';
    var textEl = null;
    try { textEl = container.querySelector('[data-testid="tweetText"]'); } catch (e) { textEl = null; }
    if (textEl && textEl.textContent) return String(textEl.textContent);
    var best = '';
    try {
      var nodes = (typeof container.querySelectorAll === 'function')
        ? container.querySelectorAll('div, span, p') : [];
      for (var i = 0; i < nodes.length; i++) {
        var tx = (nodes[i] && nodes[i].textContent) ? String(nodes[i].textContent) : '';
        if (tx.length > best.length) best = tx;
      }
    } catch (e) { /* stubs without block lists: text stays empty */ }
    return best;
  }

  function extractDomTweetFromRef(container, ref, query) {
    if (!container || !ref || !ref.id) return null;
    var text = domTextFromContainer(container);
    var createdAtISO = null;
    try {
      var timeEl = container.querySelector('time');
      if (timeEl && timeEl.getAttribute) createdAtISO = timeEl.getAttribute('datetime') || null;
    } catch (e) { createdAtISO = null; }
    var authorName = null;
    try {
      var nameEl = container.querySelector('[data-testid="User-Name"]');
      if (nameEl && nameEl.textContent) authorName = String(nameEl.textContent).split('\n')[0].trim() || null;
    } catch (e) { authorName = null; }
    var symbols = [];
    var symRe = /\$[A-Za-z]{1,5}\b/g;
    var sm;
    while ((sm = symRe.exec(text)) !== null) symbols.push(sm[0].toUpperCase());
    return {
      id: ref.id,
      recordId: recordIdForId(ref.id),
      url: ref.handle ? 'https://x.com/' + ref.handle + '/status/' + ref.id : null,
      authorHandle: ref.handle || null,
      authorName: authorName,
      authorId: null,
      text: text,
      createdAt: createdAtISO,
      createdAtISO: createdAtISO,
      lang: null,
      likes: null, replies: null, reposts: null, quotes: null, views: null,
      symbols: symbols, hashtags: [], urls: [], mentions: [],
      isRetweet: false, retweetedId: null, isQuote: false, conversationId: null,
      query: query || '', source: 'dom', capturedAtISO: new Date().toISOString()
    };
  }

  // Extract a tweet from one rendered <article> (legacy testid markup).
  // Only the cell's primary status link counts (AH-2324): a quote-card
  // link inside the article must never become this cell's tweet.
  // Returns null when no primary /status/ link is found.
  function extractDomTweet(article, query) {
    if (!article || typeof article.querySelector !== 'function') return null;
    var ref = primaryStatusRef(article);
    if (!ref) return null;
    return extractDomTweetFromRef(article, ref, query);
  }

  // Keep only tweets whose id is not in `seen`; adds fresh ids to `seen`.
  function dedupeNew(tweets, seen) {
    var fresh = [];
    for (var i = 0; i < (tweets || []).length; i++) {
      var t = tweets[i];
      if (!t || !t.id) continue;
      if (seen.has(t.id)) continue;
      seen.add(t.id);
      fresh.push(t);
    }
    return fresh;
  }

  // Append tweets to the send queue, skipping ids already queued.
  function enqueueTweets(queue, tweets) {
    var ids = {};
    for (var i = 0; i < queue.length; i++) ids[queue[i].id] = true;
    for (var j = 0; j < (tweets || []).length; j++) {
      var t = tweets[j];
      if (!t || !t.id || ids[t.id]) continue;
      ids[t.id] = true;
      queue.push(t);
    }
    return queue;
  }

  // Remove acknowledged ids from the queue. Returns the remaining queue.
  function ackSent(queue, sentIds) {
    var sent = {};
    for (var i = 0; i < (sentIds || []).length; i++) sent[sentIds[i]] = true;
    var rest = [];
    for (var j = 0; j < queue.length; j++) {
      if (!sent[queue[j].id]) rest.push(queue[j]);
    }
    return rest;
  }

  function retryDelayMs(failures) {
    var idx = Math.max(0, Math.min(failures - 1, RETRY_DELAYS_MS.length - 1));
    return RETRY_DELAYS_MS[idx];
  }

  function buildCollectorPayload(tweets, meta) {
    return {
      source: 'x-feed-collector',
      version: SCRIPT_VERSION,
      query: (meta && meta.query) || '',
      capturedAtISO: new Date().toISOString(),
      tweets: tweets || [],
      // AH-2328 v0.3.18: server-visible visit diagnostics (visibility,
      // tick gaps, dig shape). Varuna stores the last report per query
      // and serves it on the status endpoint, so a capture hole can be
      // attributed (hidden-tab starvation vs dig failure) without the
      // owner exporting Download JSON.
      diagnostics: (meta && meta.diagnostics) || null,
      // AH-2692: per-session dedupe report as data only (counts and
      // rejection reasons; never record content or credentials).
      dedupeReport: (meta && meta.dedupeReport) ? buildDedupeReport(meta.dedupeReport) : null
    };
  }

  // ---- Cursor-pagination dig (AH-2328 v0.3.18) ----
  // The scroll dig needs timers (throttled to ~1/min in a hidden tab)
  // and a rendered, virtualized timeline to paginate (a hidden tab
  // does not paint). Cursor pagination needs neither: replay the
  // search request X itself just made, with the bottom cursor from
  // the previous response, and parse the next page directly. The
  // loop is driven by fetch promises, so one hidden-tab timer wake
  // can run a whole dig. Replay can be rejected (single-use
  // transaction headers); the caller counts failures and falls back
  // to the scroll dig.
  var CURSOR_DIG_MAX_PAGES = 60;
  var CURSOR_DIG_MAX_FAILURES = 3;

  // ---- Rate limiting (AH-2332 v0.3.21) ----
  // Live root cause (18 Dec 2026 23:44 GMT console log on v0.3.20):
  // api.x.com/graphql/.../SearchByRawQuery returned HTTP 429 three
  // times in one paste, the responses were 429 error payloads, and
  // the parser correctly yielded 0 tweets — while the dig restart
  // loop fired six times against the limit with the boundary
  // unchanged. Rate-limiting is therefore its own pipeline stage,
  // ahead of parsing: a 429 error payload proves the server refused
  // the request, not that the response shape changed.
  var RATE_LIMIT_BACKOFF_BASE_MS = 15000;
  var RATE_LIMIT_BACKOFF_CAP_MS = 300000;
  // Minimum spacing between cursor-pagination requests the dig
  // replays itself (AH-2332): fire-and-forget promise chains could
  // otherwise hit a throttling X back-to-back.
  var CURSOR_DIG_PACE_MS = 1500;

  // Bounded GraphQL `errors` messages from a parsed payload (or []):
  // diagnostics only — status/Download JSON show what X actually
  // said instead of a guessed shape.
  function graphqlErrorsOf(payload) {
    var out = [];
    try {
      var errs = payload && payload.errors;
      if (!Array.isArray(errs)) return out;
      for (var i = 0; i < errs.length && out.length < 3; i++) {
        var e = errs[i];
        var m = (typeof e === 'string') ? e : ((e && (e.message || e.code)) || '');
        m = String(m || '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '').slice(0, 120);
        if (m) out.push(m);
      }
    } catch (e) { /* diagnostics are best-effort */ }
    return out;
  }

  // True when a response is an X rate-limit refusal: HTTP 429, a
  // GraphQL error code 429/88, a rate-limit error message, or a
  // rate-limit extensions code. `payload` may be parsed JSON or raw
  // body text (non-JSON 429 bodies carry no errors field).
  function isRateLimitResponse(status, payload) {
    if (Math.floor(Number(status)) === 429) return true;
    try {
      if (typeof payload === 'string') {
        return /rate.?limit|too many requests/i.test(payload.slice(0, 4000));
      }
      var errs = payload && payload.errors;
      if (!Array.isArray(errs)) return false;
      for (var i = 0; i < errs.length; i++) {
        var e = errs[i];
        if (!e || typeof e !== 'object') continue;
        if (Math.floor(Number(e.code)) === 429 || Math.floor(Number(e.code)) === 88) return true;
        if (/rate.?limit|too many requests/i.test(String(e.message || ''))) return true;
        var ext = (e.extensions && e.extensions.code) || '';
        if (/rate.?limit/i.test(String(ext))) return true;
      }
    } catch (e) { /* fall through */ }
    return false;
  }

  // Exponential backoff after n consecutive rate-limit signals:
  // 15s, 30s, 60s, 120s, 240s, then the 5-minute cap forever.
  function rateLimitBackoffMs(consecutive) {
    var n = Math.floor(Number(consecutive)) || 0;
    if (n <= 0) return 0;
    var d = RATE_LIMIT_BACKOFF_BASE_MS * Math.pow(2, n - 1);
    return d > RATE_LIMIT_BACKOFF_CAP_MS ? RATE_LIMIT_BACKOFF_CAP_MS : Math.floor(d);
  }

  // Ladder reset (AH-2332 v0.3.22): only a successful search-timeline
  // response proves X accepts search GraphQL again — parser found the
  // timeline, the response was not a rate-limit refusal, and HTTP was
  // ok (or unknown: 0, the SSR/legacy no-status paths). DOM/fresh
  // capture deliberately does NOT reset: DOM capture works through
  // 429s (18 Dec console proof), so it proves nothing about the limit.
  function rateLimitSuccessResetsBackoff(input) {
    var o = input || {};
    if (o.limited) return false;
    if (!o.timelineFound) return false;
    var st = Math.floor(Number(o.status)) || 0;
    return st === 0 || (st >= 200 && st < 300);
  }

  // Milliseconds to wait before the next self-issued cursor page so
  // replayed requests keep at least paceMs spacing (0 when already
  // spaced, or when nothing has been fetched yet this dig).
  function cursorPacingDelayMs(input) {
    var o = input || {};
    var pace = Math.floor(Number(o.paceMs)) || 0;
    if (pace <= 0) pace = CURSOR_DIG_PACE_MS;
    var last = Number(o.lastFetchAtMs);
    var now = Number(o.nowMs);
    if (!(last > 0) || !(now > 0)) return 0;
    var wait = pace - (now - last);
    return wait > 0 ? Math.floor(wait) : 0;
  }

  // ---- X timeline error state (AH-2332 v0.3.21) ----
  // X renders "Something went wrong. Try reloading." with a Retry
  // button when the timeline request failed (often the same
  // rate-limit refusal). Scrolling against that dead timeline
  // paginates nothing; recovery clicks Retry first, then reloads,
  // gated by the same exponential backoff ladder.
  function isTimelineErrorText(text) {
    var t = String(text || '');
    return /something went wrong/i.test(t) && /try reloading/i.test(t);
  }

  // Recovery decision from prior attempts this visit chain:
  // first sighting clicks Retry when one exists (else reloads);
  // every later attempt waits out rateLimitBackoffMs(attempts)
  // since the last attempt, then reloads.
  function errorRecoveryDecision(input) {
    var o = input || {};
    var attempts = Math.floor(Number(o.attempts)) || 0;
    if (attempts < 0) attempts = 0;
    var now = Number(o.nowMs);
    var last = Number(o.lastAttemptAtMs);
    if (attempts > 0 && last > 0 && now > 0) {
      var wait = rateLimitBackoffMs(attempts) - (now - last);
      if (wait > 0) return { action: 'wait', waitMs: Math.floor(wait) };
    }
    if (attempts === 0 && o.hasRetry) return { action: 'click-retry', waitMs: 0 };
    return { action: 'reload', waitMs: 0 };
  }

  // Immediate panel line while this load is rate-limited (named
  // before any streak-based stage warning can appear at reload).
  function rateLimitWarningText(input) {
    var o = input || {};
    var n = Math.floor(Number(o.rateLimitedCount)) || 0;
    if (n <= 0) return '';
    var until = o.backedOffUntilISO ? String(o.backedOffUntilISO) : '';
    return 'X rate-limited this load (HTTP 429 x' + n + ') — dig paused, backing off' +
      (until ? ' until ' + until : '') +
      '; search GraphQL responses are rate-limit errors, DOM capture only meanwhile';
  }

  // Build the next-page request from a captured search request
  // template {url, method, headers, body} and a bottom cursor.
  // Variables ride in the POST body JSON (.variables) or the GET
  // `variables` query param; a bare `cursor` query param is also
  // honoured. Returns {url, method, headers, body} or null when the
  // template carries no parseable variables (caller falls back).
  function buildCursorPageRequest(template, cursor) {
    var t = template || {};
    var cur = String(cursor || '');
    if (!t.url || !cur) return null;
    var method = String(t.method || 'GET').toUpperCase();
    var headers = {};
    var rawHeaders = t.headers || {};
    for (var hk in rawHeaders) {
      if (Object.prototype.hasOwnProperty.call(rawHeaders, hk)) headers[hk] = rawHeaders[hk];
    }
    var body = (typeof t.body === 'string' && t.body) ? t.body : null;
    try {
      var url = null;
      try { url = new URL(String(t.url)); }
      catch (e) { url = new URL(String(t.url), 'https://x.com'); }
      if (method !== 'GET' && body) {
        var parsedBody = JSON.parse(body);
        if (!parsedBody || typeof parsedBody !== 'object' || Array.isArray(parsedBody)) return null;
        var vars = parsedBody.variables;
        if (typeof vars === 'string') {
          var inner = JSON.parse(vars);
          if (!inner || typeof inner !== 'object') return null;
          inner.cursor = cur;
          parsedBody.variables = JSON.stringify(inner);
        } else if (vars && typeof vars === 'object' && !Array.isArray(vars)) {
          vars.cursor = cur;
        } else {
          return null;
        }
        return { url: url.href, method: method, headers: headers, body: JSON.stringify(parsedBody) };
      }
      var varParam = url.searchParams.get('variables');
      if (varParam) {
        var getVars = JSON.parse(varParam);
        if (!getVars || typeof getVars !== 'object') return null;
        getVars.cursor = cur;
        url.searchParams.set('variables', JSON.stringify(getVars));
        return { url: url.href, method: method, headers: headers, body: null };
      }
      if (url.searchParams.has('cursor')) {
        url.searchParams.set('cursor', cur);
        return { url: url.href, method: method, headers: headers, body: null };
      }
      return null;
    } catch (e) { return null; }
  }

  // One cursor-dig decision. Priority: aborted (paused / past the
  // deadline), gap closed, tweet cap, page cap, failure budget,
  // cursor stall (empty or unchanged — the timeline stopped moving),
  // else fetch the next page. Reader scrolling and typing do NOT stop
  // a fetch dig: it moves nothing on screen (unlike the scroll dig).
  function cursorDigDecision(input) {
    var o = input || {};
    var stop = function (reason) { return { action: 'stop', reason: reason }; };
    if (o.paused) return stop('aborted-paused');
    // Rate-limit stop (AH-2332 v0.3.21): a 429 ends the cursor dig
    // at once — no scroll fallback either, which would paginate
    // against the same refusal. The visit finishes rate-limited.
    if (o.rateLimited) return stop('rate-limited');
    var now = Number(o.nowMs);
    var deadline = Number(o.deadlineMs);
    if (deadline > 0 && now > 0 && now >= deadline) return stop('past-deadline');
    if (o.gapHit) return stop('gap-closed');
    var newCount = Math.floor(Number(o.newCount)) || 0;
    if (newCount < 0) newCount = 0;
    if (newCount >= BACKFILL_MAX_NEW) return stop('capped-tweets');
    var pages = Math.floor(Number(o.pagesFetched)) || 0;
    if (pages < 0) pages = 0;
    var maxPages = Math.floor(Number(o.maxPages)) || 0;
    if (maxPages <= 0) maxPages = CURSOR_DIG_MAX_PAGES;
    if (pages >= maxPages) return stop('capped-pages');
    var failures = Math.floor(Number(o.failures)) || 0;
    if (failures < 0) failures = 0;
    var maxFailures = Math.floor(Number(o.maxFailures)) || 0;
    if (maxFailures <= 0) maxFailures = CURSOR_DIG_MAX_FAILURES;
    if (failures >= maxFailures) return stop('failed');
    var cursor = String(o.cursor || '');
    if (!cursor) return stop('no-cursor');
    if (o.prevCursor && cursor === String(o.prevCursor)) return stop('cursor-stalled');
    return { action: 'fetch', reason: '' };
  }

  // Server-visible visit diagnostics (AH-2328 v0.3.18): one bounded
  // snapshot per batch telling Varuna (and the status read) whether
  // this visit ran hidden, how badly ticks were throttled, and how
  // the dig went — the evidence that separates hidden-tab starvation
  // from dig mechanics on the next capture hole. Everything is
  // derived from caller-supplied values; malformed pieces degrade
  // to null/empty instead of throwing.
  function buildVisitDiagnostics(input) {
    var o = input || {};
    var bf = o.backfill || {};
    var tail = [];
    var rawTail = Array.isArray(o.timerDiagTail) ? o.timerDiagTail : [];
    for (var i = rawTail.length - 1; i >= 0 && tail.length < 10; i--) {
      var e = rawTail[i];
      if (!e || typeof e !== 'object') continue;
      var at = Number(e.atMs);
      if (!(at > 0) || !e.event) continue;
      tail.unshift({
        atISO: new Date(at).toISOString(),
        event: String(e.event).slice(0, 40),
        detail: String(e.detail || '').slice(0, 200)
      });
    }
    var numOrNull = function (v) {
      var n = Number(v);
      return (v === null || v === undefined || !isFinite(n)) ? null : n;
    };
    var gql = o.graphql || {};
    var cur = o.cursor || {};
    return {
      version: String(o.version || SCRIPT_VERSION),
      sentAtISO: new Date().toISOString(),
      visibility: o.visibility === 'hidden' ? 'hidden' : 'visible',
      visibilityChangedDuringDig: !!bf.visibilityChangedDuringDig,
      visibleAtDigStart: (bf.visibleAtDigStart === null || bf.visibleAtDigStart === undefined)
        ? null : !!bf.visibleAtDigStart,
      maxTickGapMs: numOrNull(o.maxTickGapMs),
      backfill: {
        outcome: backfillOutcome(bf.outcome) || (bf.running ? 'running' : null),
        newCount: Math.max(0, Math.floor(Number(bf.newCount)) || 0),
        stepsDone: Math.max(0, Math.floor(Number(bf.stepsDone)) || 0),
        scrollMovedSteps: Math.max(0, Math.floor(Number(bf.scrollMovedSteps)) || 0),
        hadSnapshot: !!bf.hadSnapshot,
        chunkKey: bf.chunkKey ? String(bf.chunkKey).slice(0, 200) : null,
        digMode: bf.digMode ? String(bf.digMode).slice(0, 40) : null
      },
      cursor: {
        pagesFetched: Math.max(0, Math.floor(Number(cur.pagesFetched)) || 0),
        failures: Math.max(0, Math.floor(Number(cur.failures)) || 0),
        stopReason: cur.stopReason ? String(cur.stopReason).slice(0, 40) : null,
        templateStored: !!cur.templateStored
      },
      graphql: {
        responses: Math.max(0, Math.floor(Number(gql.responses)) || 0),
        tweetsParsed: Math.max(0, Math.floor(Number(gql.tweets)) || 0),
        requests: Math.max(0, Math.floor(Number(gql.requests)) || 0),
        hookInstalled: !!gql.hookInstalled,
        hookMethod: gql.hookMethod ? String(gql.hookMethod).slice(0, 40) : null,
        searchResponses: Math.max(0, Math.floor(Number(gql.searchResponses)) || 0),
        ssrPayloads: Math.max(0, Math.floor(Number(gql.ssrPayloads)) || 0),
        operationsSeen: (function () {
          var ops = gql.operationsSeen;
          if (!ops || typeof ops !== 'object') return null;
          var names = Object.keys(ops).sort();
          if (!names.length) return null;
          return names.slice(0, 12).map(function (n) {
            return String(n).slice(0, 40) + 'x' + (Math.max(0, Math.floor(Number(ops[n])) || 0));
          }).join(',').slice(0, 200) || null;
        })(),
        lastDataKeys: (function () {
          var keys = gql.lastDataKeys;
          if (!Array.isArray(keys) || !keys.length) return null;
          return keys.slice(0, 8).map(function (k) { return String(k).slice(0, 40); });
        })(),
        searchEntries: Math.max(0, Math.floor(Number(gql.searchEntries)) || 0),
        searchShape: (function () {
          var s = gql.searchShape;
          if (!s) return null;
          var text = typeof s === 'string' ? s : JSON.stringify(s);
          return text ? text.slice(0, 400) : null;
        })(),
        capturedDom: Math.max(0, Math.floor(Number(o.capturedDom)) || 0),
        capturedGraphql: Math.max(0, Math.floor(Number(o.capturedGraphql)) || 0),
        // Rate-limit evidence (AH-2332 v0.3.21): count, last HTTP
        // status seen on a GraphQL response, the errors field X
        // actually sent, and when the limit last bit — Varuna
        // status shows a 429 storm without a browser screenshot.
        rateLimited: Math.max(0, Math.floor(Number(gql.rateLimited)) || 0),
        lastHttpStatus: (function () {
          var s = Math.floor(Number(gql.lastHttpStatus)) || 0;
          return s > 0 ? s : null;
        })(),
        lastGraphqlErrors: (function () {
          var errs = gql.lastGraphqlErrors;
          if (!Array.isArray(errs) || !errs.length) return null;
          return errs.slice(0, 3).map(function (e) { return String(e).slice(0, 120); });
        })(),
        rateLimitedAtISO: (function () {
          var at = Number(gql.rateLimitedAtMs);
          return at > 0 ? new Date(at).toISOString() : null;
        })(),
        // Persisted consecutive-429 count (v0.3.22): the ladder rung
        // across reloads, unlike the per-load rateLimited count above.
        rateLimitConsecutive: Math.max(0, Math.floor(Number(gql.rateLimitConsecutive)) || 0)
      },
      timerDiagTail: tail
    };
  }

  // Pure query-watch check. A page query is watched when any $token from
  // a configured query appears in it. '$CBRS OR $NBIS' watches '$CBRS',
  // '$NBIS' and '$CBRS OR $NBIS'. Case-insensitive, ignores '$', and
  // goes through tickerSetFromQuery so lowercase-or / reordered /
  // oddly-spaced page queries count the same as the configured chunk.
  function queryIsWatchedPure(q, queries) {
    var list = queries || [];
    if (!list.length) return true;
    var page = tickerSetFromQuery(q);
    if (!page.length) return false;
    var pageSet = {};
    for (var p = 0; p < page.length; p++) pageSet[page[p]] = true;
    for (var i = 0; i < list.length; i++) {
      var tokens = tickerSetFromQuery(list[i]);
      for (var j = 0; j < tokens.length; j++) {
        if (pageSet[tokens[j]]) return true;
      }
    }
    return false;
  }

  // ---- Auto-refresh (background-tolerant, best-effort) ----
  // Chrome throttles hidden timers: about once a second under 5 minutes
  // hidden, about once a minute after 5+ minutes hidden (intensive
  // throttling); requestAnimationFrame stops entirely while hidden.
  // Reloads are therefore scheduled by timestamp deadline on a plain
  // setInterval, never by chained setTimeout and never by counting
  // ticks: throttling delays a reload by at most about a minute and
  // never loses it. Visible cadence is fixed at 5 minutes; the chosen
  // interval (5/10/15 min, default 10) sets the hidden cadence with
  // plus/minus 2 minutes of jitter. At most one reload per interval:
  // there is no catch-up burst after a long throttle gap.
  var REFRESH_INTERVALS_MIN = [5, 10, 15];
  var DEFAULT_REFRESH_INTERVAL_MIN = 10;
  var VISIBLE_REFRESH_MS = 5 * 60 * 1000;
  var HIDDEN_JITTER_MS = 2 * 60 * 1000;
  var REFRESH_TICK_MS = 15 * 1000;
  var SKIP_RETRY_MS = 30 * 1000;
  var SIX_HOURS_MS = 6 * 60 * 60 * 1000;
  // Timer-stall instrumentation (AH-2317, v0.3.10): overnight on
  // 17 Dec the 15s tick went quiet 00:25 -> 07:58 while hidden and
  // only the load-time stall detector forced a recovery. A frozen
  // or discarded tab runs no ticks at all, so the tick path must
  // leave persisted evidence: last tick time, tick gaps, gate
  // decisions, and a panel warning when no timer refresh has run
  // for over 30 minutes while the tab is visible.
  var TIMER_STALL_WARN_MS = 30 * 60 * 1000;
  var TICK_GAP_WARN_MS = 2 * 60 * 1000;
  var TIMER_DIAG_MAX = 30;

  function normalizeRefreshIntervalMin(v) {
    var n = Number(v);
    for (var i = 0; i < REFRESH_INTERVALS_MIN.length; i++) {
      if (REFRESH_INTERVALS_MIN[i] === n) return n;
    }
    return DEFAULT_REFRESH_INTERVAL_MIN;
  }

  // Effective reload interval in ms. `rand` is injectable for tests and
  // must return [0, 1); the hidden jitter maps it to +/- 2 minutes.
  function resolveRefreshIntervalMs(intervalMin, isHidden, rand) {
    if (!isHidden) return VISIBLE_REFRESH_MS;
    var base = normalizeRefreshIntervalMin(intervalMin) * 60 * 1000;
    var r = (typeof rand === 'function') ? rand() : Math.random();
    if (!(r >= 0 && r <= 1)) r = 0.5;
    var ms = base + Math.round((r * 2 - 1) * HIDDEN_JITTER_MS);
    return ms < 60 * 1000 ? 60 * 1000 : ms;
  }

  function computeNextReloadAt(nowMs, intervalMin, isHidden, rand) {
    return nowMs + resolveRefreshIntervalMs(intervalMin, isHidden, rand);
  }

  // Deadline check: compare wall-clock timestamps, never tick counts.
  function isReloadDue(nowMs, nextReloadAtMs) {
    return nextReloadAtMs !== null && nextReloadAtMs !== undefined && nowMs >= nextReloadAtMs;
  }

  // Reload gate. Priority order is the log order: off, stopped, paused,
  // typing, composer/modal, backfill dwell. `typing` means a text field
  // is focused; `composerOpen` means a composer or modal is present in
  // the page. The dwell deferral (AH-2328 v0.3.17) holds rotation while
  // an unclosed snapshot dig runs before its hard deadline, so the
  // rotation deadline cannot abandon the dig mid-window; it expires at
  // the hard deadline itself, and every other outcome (gap closed, user
  // scroll, pause) lets rotation proceed on the next tick.
  function evaluateReloadGate(s) {
    var g = s || {};
    if (!g.autoRefreshOn) return { allow: false, reason: 'auto-refresh off' };
    if (g.stopped) return { allow: false, reason: 'auto-refresh stopped after 6h hidden, reopen the tab to resume' };
    if (g.paused) return { allow: false, reason: 'paused' };
    // Rate-limit backoff (AH-2332 v0.3.21): while a 429 backoff is
    // running, rotation waits — reloading/rotating into X during
    // the limit only deepens it. The gate-skip retry re-checks on
    // the next tick, so the deferral ends itself at the deadline.
    var rlUntil = Number(g.rateLimitedUntilMs);
    var rlNow = Number(g.nowMs);
    if (rlUntil > 0 && rlNow > 0 && rlNow < rlUntil) return { allow: false, reason: 'rate-limited backoff' };
    if (g.typing) return { allow: false, reason: 'typing' };
    if (g.composerOpen) return { allow: false, reason: 'composer or modal open' };
    if (g.backfillRunning) {
      var dl = Number(g.backfillDeadlineMs);
      var nw = Number(g.nowMs);
      if (dl > 0 && nw > 0 && nw < dl) return { allow: false, reason: 'backfill running' };
    }
    return { allow: true, reason: '' };
  }

  // True after 6 hours continuously hidden with no capture in that
  // window. A capture within the last 6 hours keeps auto-refresh alive
  // (the feed is demonstrably still flowing); visibility resumes it.
  function shouldStopAfterHidden(nowMs, hiddenSinceMs, lastCaptureMs) {
    if (!hiddenSinceMs) return false;
    if (nowMs - hiddenSinceMs < SIX_HOURS_MS) return false;
    if (lastCaptureMs && (nowMs - lastCaptureMs) < SIX_HOURS_MS) return false;
    return true;
  }

  // ---- Timer-stall instrumentation (AH-2317, v0.3.10) ----
  // Plain-words elapsed time for panel/log lines: "42s", "45m",
  // "7h 33m". Invalid or negative ages read as "0s".
  function formatElapsedHuman(ms) {
    var n = Math.floor(Number(ms));
    if (!(n > 0)) return '0s';
    if (n < 60000) return Math.floor(n / 1000) + 's';
    var minsTotal = Math.floor(n / 60000);
    if (minsTotal < 60) return minsTotal + 'm';
    return Math.floor(minsTotal / 60) + 'h ' + (minsTotal % 60) + 'm';
  }

  // True when the last timer-driven refresh is older than the
  // threshold (default TIMER_STALL_WARN_MS). A missing stamp is
  // never "overdue": a fresh install has nothing to be stale yet.
  function isRefreshOverdue(nowMs, lastReloadAtMs, thresholdMs) {
    var last = Number(lastReloadAtMs);
    var now = Number(nowMs);
    if (!(last > 0) || !(now > 0)) return false;
    var th = (typeof thresholdMs === 'number' && thresholdMs >= 0) ? thresholdMs : TIMER_STALL_WARN_MS;
    return (now - last) > th;
  }

  // Panel warning (AH-2317): no timer refresh for over 30 minutes
  // while the tab is visible means the tick path itself is broken
  // (stuck gate, dead deadline, stopped flag) — visible tabs are
  // not throttled, so silence here is a bug, not Chrome. Hidden
  // tabs stay quiet: a frozen hidden tab cannot run ticks and the
  // tick-gap diagnostics carry that evidence instead.
  function describeTimerStallWarning(input) {
    var o = input || {};
    if (!o.autoRefreshOn || o.stopped || !o.visible) return '';
    var last = Number(o.lastReloadAtMs);
    var now = Number(o.nowMs);
    if (!(last > 0) || !(now > 0)) return '';
    var age = now - last;
    if (age <= TIMER_STALL_WARN_MS) return '';
    return 'Auto-refresh stalled: no timer refresh for ' + formatElapsedHuman(age) +
      ' while this tab is visible (last timer refresh ' + formatElapsedHuman(age) + ' ago)';
  }

  // Tick-gap evidence line (AH-2317): two consecutive ticks further
  // apart than TICK_GAP_WARN_MS mean the browser did not run the
  // 15s tick on schedule (intensive throttling wakes hidden tabs
  // about once a minute; a frozen or discarded tab runs nothing
  // until it is shown again). Returns '' for normal cadence.
  function describeTickGap(prevTickMs, nowMs, isHidden) {
    var prev = Number(prevTickMs);
    var now = Number(nowMs);
    if (!(prev > 0) || !(now > prev)) return '';
    var gap = now - prev;
    if (gap <= TICK_GAP_WARN_MS) return '';
    var where = isHidden
      ? ' (tab hidden; Chrome froze, discarded or heavily throttled timers)'
      : ' (tab visible; ticks went missing)';
    return 'auto-refresh tick gap ' + formatElapsedHuman(gap) + where;
  }

  // Deadline after a visibility change (AH-2317). Becoming visible
  // with an already-overdue deadline fires on the next tick
  // (catch-up) instead of postponing a full interval; a deadline
  // still in the future is kept when it is sooner than the fresh
  // visible cadence. Hidden transitions keep the hidden cadence.
  function nextReloadAfterVisibility(nowMs, prevNextReloadAtMs, intervalMin, isHidden, rand) {
    var now = Number(nowMs);
    if (!isHidden && prevNextReloadAtMs !== null && prevNextReloadAtMs !== undefined) {
      var prev = Number(prevNextReloadAtMs);
      if (prev > 0 && prev <= now) return now;
      var freshVisible = computeNextReloadAt(now, intervalMin, false, rand);
      return (prev > now) ? Math.min(prev, freshVisible) : freshVisible;
    }
    return computeNextReloadAt(now, intervalMin, !!isHidden, rand);
  }

  // Persisted timer diagnostics (AH-2317): a small ring of tick /
  // gate / catch-up events in GM storage, so overnight evidence
  // survives the reloads that wipe the console log. Entries are
  // {atMs, event, detail}; anything malformed is dropped.
  function sanitizeTimerDiagLog(list) {
    var out = [];
    if (!Array.isArray(list)) return out;
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (!e || typeof e !== 'object') continue;
      var at = Number(e.atMs);
      var ev = String(e.event || '');
      if (!(at > 0) || !ev) continue;
      out.push({ atMs: at, event: ev, detail: String(e.detail || '') });
    }
    return out.length > TIMER_DIAG_MAX ? out.slice(out.length - TIMER_DIAG_MAX) : out;
  }

  // Append one diagnostics event. Consecutive duplicates (a gate
  // stuck on "typing" re-deciding every 30s) collapse into the
  // existing entry so one stuck gate cannot flood the ring and
  // push out the tick-gap evidence.
  function appendTimerDiagLog(list, atMs, event, detail, max) {
    var out = sanitizeTimerDiagLog(list);
    var at = Number(atMs);
    var ev = String(event || '');
    var det = String(detail || '');
    if (!(at > 0) || !ev) return out;
    var last = out[out.length - 1];
    if (last && last.event === ev && last.detail === det) return out;
    out.push({ atMs: at, event: ev, detail: det });
    var cap = (Math.floor(Number(max)) > 0) ? Math.floor(Number(max)) : TIMER_DIAG_MAX;
    return out.length > cap ? out.slice(out.length - cap) : out;
  }

  // ---- Server-driven search queries (AH-2168) ----
  // Pure helpers for the Varuna GET /v1/vendors/x/search-queries config.
  // The endpoint answers in the standard Varuna envelope ({ok, data}) or
  // as the raw config object; both shapes parse here. An invalid or
  // empty chunk list parses to null so callers keep the last known
  // queries instead of watching nothing.
  function parseSearchQueryConfig(payload) {
    var data = (payload && payload.data && typeof payload.data === 'object') ? payload.data : payload;
    if (!data || typeof data !== 'object') return null;
    var rawChunks = data.chunks;
    if (!Array.isArray(rawChunks) || !rawChunks.length) return null;
    var chunks = [];
    for (var i = 0; i < rawChunks.length; i++) {
      var chunk = String(rawChunks[i] || '').trim();
      if (chunk) chunks.push(chunk);
    }
    if (!chunks.length) return null;
    var tickers = [];
    var rawTickers = Array.isArray(data.tickers) ? data.tickers : [];
    for (var j = 0; j < rawTickers.length; j++) {
      var t = rawTickers[j] || {};
      var name = String(t.ticker || '').trim().toUpperCase().replace(/^\$/, '');
      if (!name) continue;
      tickers.push({
        ticker: name,
        exposureUsd: (typeof t.exposure_usd === 'number') ? t.exposure_usd : null,
        accounts: Array.isArray(t.accounts) ? t.accounts.map(String) : [],
        via: t.via || null,
        catalyst: t.catalyst || null
      });
    }
    return {
      chunks: chunks,
      tickers: tickers,
      generatedAt: data.generated_at || null,
      source: data.source || null,
      stale: !!data.stale,
      chunkCount: chunks.length,
      ttlSeconds: (typeof data.ttl_seconds === 'number') ? data.ttl_seconds : null
    };
  }

  function queriesEqual(a, b) {
    var left = a || [];
    var right = b || [];
    if (left.length !== right.length) return false;
    for (var i = 0; i < left.length; i++) {
      if (String(left[i]) !== String(right[i])) return false;
    }
    return true;
  }

  // Ticker set of a search query string, as a sorted deduped array of
  // uppercase cashtag names without '$' (AH-2274). X tokenizes searches
  // into chips and rewrites the address bar (lowercase "or", spacing,
  // order), so raw-string equality against a configured chunk silently
  // stopped matching and pinned rotation on one chunk. Comparing the
  // ticker SET is normalization-tolerant: case, OR/or case, missing or
  // extra whitespace around $, and ticker order are all ignored, while
  // a different ticker set (subset, superset, stale watchlist) is
  // still a different set. $-prefixed tokens win when present; the
  // bare fallback covers $-less chunk strings ("AAAA OR BBBB").
  function tickerSetFromQuery(q) {
    var s = String(q || '');
    var seen = {};
    var out = [];
    var re = /\$([A-Za-z][A-Za-z0-9.]*)/g;
    var m;
    while ((m = re.exec(s)) !== null) {
      var tick = m[1].toUpperCase();
      if (!seen[tick]) { seen[tick] = true; out.push(tick); }
    }
    if (!out.length) {
      var parts = s.split(/\bOR\b/i);
      for (var i = 0; i < parts.length; i++) {
        var tok = parts[i].replace(/^\s+|\s+$/g, '').replace(/^\$/, '').toUpperCase();
        if (/^[A-Z][A-Z0-9.]*$/.test(tok) && !seen[tok]) { seen[tok] = true; out.push(tok); }
      }
    }
    out.sort();
    return out;
  }

  function tickerSetsEqual(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }

  // Normalization-tolerant chunk index for a page query (AH-2274):
  // the page query's ticker set must equal exactly one configured
  // chunk's ticker set. Returns -1 when no chunk matches — a subset,
  // superset or stale different watchlist never fuzzy-matches.
  function chunkIndexForQuery(q, chunks) {
    var page = tickerSetFromQuery(q);
    if (!page.length) return -1;
    var list = chunks || [];
    for (var i = 0; i < list.length; i++) {
      var cand = tickerSetFromQuery(list[i]);
      if (cand.length && tickerSetsEqual(page, cand)) return i;
    }
    return -1;
  }

  function nextChunkIndex(currentIndex, count) {
    var n = Number(count) || 0;
    if (n <= 0) return 0;
    var i = Number(currentIndex);
    if (!(i >= 0) || i >= n) return 0;
    return (i + 1) % n;
  }

  // Rotation target for one auto-refresh (AH-2274). Matched page:
  // advance from the matched chunk. Unmatched page (-1): advance from
  // the persisted chunkIndex instead of plain-reloading the same page,
  // so one unmatched page (stale recent search, X-rewritten address
  // bar) can never pin the tab. Returns null for single-chunk configs
  // (nothing to rotate to). `fallback` marks the unmatched path.
  function nextRotationTarget(matchedIndex, persistedIndex, count) {
    var n = Number(count) || 0;
    if (n <= 1) return null;
    var fallback = !(matchedIndex >= 0 && matchedIndex < n);
    var from = fallback ? Number(persistedIndex) : Number(matchedIndex);
    if (!(from >= 0) || from >= n) from = 0;
    from = Math.floor(from);
    return { fromIndex: from, nextIndex: nextChunkIndex(from, n), fallback: fallback };
  }

  // Plain-words unmatched explainer (AH-2288; builds on AH-2274).
  // A server regroup can leave the tab on a query that is no chunk any
  // more (e.g. chunk 3 became "$CBRS OR $NVDA" while the tab still
  // shows "$NVDA" only). The panel must say why, in full sentences,
  // and what happens next — never a truncated label. The persisted
  // chunk is the rotation base, so it is the chunk named first.
  function describeUnmatchedExplainer(q, chunks, persistedIndex) {
    var list = chunks || [];
    var idx = chunkIndexForQuery(q, list);
    if (!list.length || idx >= 0) {
      return { isUnmatched: false, fromIndex: null, nextIndex: null, explainer: '', nextText: '', warning: '' };
    }
    var from = Math.floor(Number(persistedIndex));
    if (!(from >= 0) || from >= list.length) from = 0;
    var pageQuery = String(q || '').trim();
    var shown = pageQuery ? ('this tab shows ' + pageQuery + ' only') : 'this tab has no search query';
    var explainer = 'Chunk ' + (from + 1) + ' is now ' + String(list[from]) + '; ' + shown;
    var rot = nextRotationTarget(-1, from, list.length);
    var nextText = rot
      ? 'Next refresh moves to chunk ' + (rot.nextIndex + 1) + '/' + list.length + ': ' + String(list[rot.nextIndex])
      : 'Next refresh reloads this tab';
    return {
      isUnmatched: true,
      fromIndex: from,
      nextIndex: rot ? rot.nextIndex : null,
      explainer: explainer,
      nextText: nextText,
      warning: explainer + ' · ' + nextText
    };
  }

  // Panel match state (AH-2274): matched chunk "n/N" plus the chunk
  // text, or an explicit unmatched state. Since AH-2288 the unmatched
  // labels are the plain-words explainer in full (no truncation): the
  // Chunk row names the next-refresh target and the Server query row
  // carries the explainer sentence.
  function describeChunkMatch(q, chunks, persistedIndex) {
    var list = chunks || [];
    var idx = chunkIndexForQuery(q, list);
    if (!list.length) {
      return { matchedIndex: -1, isMatched: false, chunkLabel: '-', queryLabel: '-', explainer: '', nextText: '' };
    }
    if (idx >= 0) {
      return {
        matchedIndex: idx,
        isMatched: true,
        chunkLabel: (idx + 1) + '/' + list.length,
        queryLabel: String(list[idx]),
        explainer: '',
        nextText: ''
      };
    }
    var exp = describeUnmatchedExplainer(q, list, persistedIndex);
    return {
      matchedIndex: -1,
      isMatched: false,
      chunkLabel: 'unmatched — ' + (exp.nextIndex !== null && exp.nextIndex !== undefined
        ? 'next refresh moves to chunk ' + (exp.nextIndex + 1) + '/' + list.length
        : 'next refresh reloads this tab'),
      queryLabel: exp.explainer,
      explainer: exp.explainer,
      nextText: exp.nextText
    };
  }

  // ---- Panel cleanup (AH-2287, v0.3.5) ----
  // One short bottom line by default; the full read-only / background
  // explanation stays available behind the "?" details toggle. Pure
  // constants so tests pin the short line without a browser.
  var PANEL_SHORT_NOTE = 'Read-only. Minimized tabs refresh best-effort.';
  var PANEL_DETAILS_TEXT = 'Read-only. Never likes, posts, follows or DMs. Tweets stay queued until the collector answers. Minimized tab: auto-refresh is best-effort, not guaranteed (Chrome throttles hidden timers; Memory Saver may discard the tab). For reliable capture keep a corner of the window visible, or capture server-side later.';

  // Version row label (AH-2287): "0.3.5" -> "v0.3.5", idempotent.
  function formatVersionLabel(version) {
    var v = String((version === null || version === undefined) ? SCRIPT_VERSION : version).trim();
    if (!v) v = SCRIPT_VERSION;
    return v.charAt(0) === 'v' ? v : 'v' + v;
  }

  // Next rotation target for the panel (AH-2287): where the next
  // auto-refresh will rotate to, computed with the same target as
  // doAutoReload (matched chunk, else persisted fallback). Single-
  // chunk configs reload in place; empty configs have no target.
  function describeNextRotation(q, chunks, persistedIndex) {
    var list = chunks || [];
    if (!list.length) {
      return { nextIndex: null, label: '-', queryLabel: '-', fallback: false, fromIndex: null };
    }
    if (list.length === 1) {
      return { nextIndex: 0, label: 'chunk 1/1 (reload)', queryLabel: String(list[0]), fallback: false, fromIndex: 0 };
    }
    var rot = nextRotationTarget(chunkIndexForQuery(q, list), persistedIndex, list.length);
    if (!rot) {
      return { nextIndex: null, label: '-', queryLabel: '-', fallback: false, fromIndex: null };
    }
    return {
      nextIndex: rot.nextIndex,
      label: 'chunk ' + (rot.nextIndex + 1) + '/' + list.length + (rot.fallback ? ' (fallback)' : ''),
      queryLabel: String(list[rot.nextIndex]),
      fallback: rot.fallback,
      fromIndex: rot.fromIndex
    };
  }

  // Source-side search filters (AH-2302, v0.3.9): replies are the bulk
  // of cashtag search noise while signal comes from original posts,
  // reposts are pure duplicates, and non-English posts were already
  // dropped by the server prefilter after capture — filtering at the
  // source saves ingest instead. No min_faves/min_retweets (breaking
  // news starts at zero likes), no verified filters (signal passes
  // came from non-verified accounts), and no since:/until: windows
  // (they fight rotation and backfill recency handling). The suffix
  // carries no cashtags, so ticker-set chunk matching is unchanged.
  var SEARCH_FILTER_SUFFIX = ' -filter:replies -filter:retweets lang:en';

  function buildSearchUrl(query) {
    return 'https://x.com/search?q=' + encodeURIComponent(String(query || '') + SEARCH_FILTER_SUFFIX) + '&f=live';
  }

  function tickerCountOf(config) {
    if (!config) return 0;
    if (Array.isArray(config.tickers) && config.tickers.length) return config.tickers.length;
    var n = 0;
    var chunks = config.chunks || [];
    for (var i = 0; i < chunks.length; i++) {
      var parts = String(chunks[i]).split(/\s+OR\s+/);
      for (var j = 0; j < parts.length; j++) if (parts[j].trim()) n++;
    }
    return n;
  }

  // ---- Rotation navigation hardening (AH-2277) ----
  // v0.3.3 computed the right rotation target live, but the tab still
  // reloaded onto the same query every refresh: the navigation itself
  // (window.location.href from the Tampermonkey sandbox) silently did
  // not land, and with the console clearing on navigation the failed
  // decision was unobservable. These pure helpers make every attempt
  // observable (persisted before navigating, shown in the panel) and
  // self-healing (same-URL skip, 60s stuck-flag watchdog, and a
  // post-navigation check that re-navigates to the expected chunk).
  var NAV_WATCHDOG_MS = 60 * 1000;
  var MAX_POSTNAV_RETRIES = 2;

  // One rotation attempt record: from chunk, next chunk, target URL,
  // timestamp and where. Persisted to GM storage BEFORE navigating so
  // the evidence survives the reload. Returns null on invalid input.
  function buildRotationAttempt(input) {
    var o = input || {};
    if (o.nextIndex === null || o.nextIndex === undefined || o.nextIndex === '') return null;
    var nextIndex = Math.floor(Number(o.nextIndex));
    var fromIndex = Math.floor(Number(o.fromIndex));
    var targetUrl = String(o.targetUrl || '').trim();
    if (!(nextIndex >= 0) || !targetUrl) return null;
    if (!(fromIndex >= 0)) fromIndex = nextIndex;
    var retries = Math.floor(Number(o.retries));
    if (!(retries >= 0)) retries = 0;
    var atMs = Number(o.nowMs);
    if (!(atMs > 0)) atMs = Date.now();
    return {
      fromIndex: fromIndex,
      nextIndex: nextIndex,
      targetUrl: targetUrl,
      where: String(o.where || 'rotation'),
      atMs: atMs,
      retries: retries
    };
  }

  // Panel label for the last persisted attempt: chunks, time, where.
  // The full target URL stays in the persisted record and the log.
  function formatRotationAttempt(attempt, chunkCount) {
    if (!attempt || !(attempt.nextIndex >= 0)) return '-';
    var n = Number(chunkCount) || 0;
    var label = (Number(attempt.fromIndex) + 1) + '/' + n + ' -> ' + (Number(attempt.nextIndex) + 1) + '/' + n;
    var when = '';
    try { when = new Date(Number(attempt.atMs)).toLocaleTimeString(); } catch (e) { when = ''; }
    var where = String(attempt.where || '');
    return label + (when ? ' · ' + when : '') + (where ? ' · ' + where : '');
  }

  // True when the target URL is the page already showing: same origin
  // and path, and the same ticker set in q (AH-2274 normalization, so
  // a lowercase-or address bar counts as the same chunk). Navigating
  // to the current URL must be skipped instead of setting the
  // navigating flag on a no-op (AH-2277).
  function urlsEquivalentForNavigation(currentHref, targetUrl) {
    var a = String(currentHref || '').trim();
    var b = String(targetUrl || '').trim();
    if (!a || !b) return false;
    try {
      var ua = new URL(a);
      var ub = new URL(b);
      if (ua.origin !== ub.origin || ua.pathname !== ub.pathname) return false;
      return tickerSetsEqual(
        tickerSetFromQuery(ua.searchParams.get('q') || ''),
        tickerSetFromQuery(ub.searchParams.get('q') || '')
      );
    } catch (e) {
      var norm = function (s) { return s.replace(/\/+$/, ''); };
      return norm(a) === norm(b);
    }
  }

  // Watchdog decision: a navigation that produced no page load within
  // NAV_WATCHDOG_MS is stuck; its flags must reset so one failed
  // navigation can never silently kill every later refresh (AH-2277).
  function shouldResetStuckNav(nowMs, startedAtMs) {
    if (!startedAtMs) return false;
    return (Number(nowMs) - Number(startedAtMs)) >= NAV_WATCHDOG_MS;
  }

  // Post-navigation self-check decision (AH-2277). The rotation wrote
  // the expected chunk to GM storage; on load the page's matched chunk
  // is compared: equal means landed (clear, retries reset), different
  // means re-navigate to the expected chunk until MAX_POSTNAV_RETRIES
  // is exhausted, then give up loudly instead of looping forever.
  function decidePostNavCheck(expectedIndex, matchedIndex, retriesUsed) {
    if (expectedIndex === null || expectedIndex === undefined || expectedIndex === '') {
      return { action: 'clear', landed: false, retries: 0 };
    }
    var exp = Math.floor(Number(expectedIndex));
    if (!(exp >= 0)) return { action: 'clear', landed: false, retries: 0 };
    if (Number(matchedIndex) === exp) return { action: 'clear', landed: true, retries: 0 };
    var used = Math.floor(Number(retriesUsed));
    if (!(used >= 0)) used = 0;
    if (used >= MAX_POSTNAV_RETRIES) return { action: 'giveup', landed: false, retries: used };
    return { action: 'navigate', landed: false, retries: used + 1 };
  }

  // ---- Robustness guards (AH-2288, v0.3.6) ----
  // The December misses were all silent: rotation reloading onto the
  // same chunk for hours, a zero-capture outage after an X frontend
  // rename, a stale script version nobody could confirm in the tab,
  // and an "unmatched" tab explained only by a truncated label. These
  // pure helpers turn each pattern into a visible panel warning (and,
  // for stalls, a recovery navigation) instead of silent success.

  // Stale-version check: parse @version out of the first bytes of the
  // raw script only, so the hourly fetch stays tiny.
  function parseScriptVersion(text) {
    var head = String(text || '').slice(0, VERSION_HEADER_BYTES);
    var m = head.match(/@version\s+([0-9]+(?:\.[0-9]+)*)/);
    return m ? m[1] : null;
  }

  function compareVersions(a, b) {
    var pa = String(a || '0').split('.');
    var pb = String(b || '0').split('.');
    var len = Math.max(pa.length, pb.length);
    for (var i = 0; i < len; i++) {
      var na = Number(pa[i]);
      var nb = Number(pb[i]);
      if (!(na >= 0)) na = 0;
      if (!(nb >= 0)) nb = 0;
      if (na > nb) return 1;
      if (na < nb) return -1;
    }
    return 0;
  }

  function isNewerVersion(candidate, current) {
    if (!candidate) return false;
    return compareVersions(candidate, current || SCRIPT_VERSION) > 0;
  }

  // "Update available: vX.Y.Z (running vA.B.C)", or '' when current.
  function describeUpdateWarning(runningVersion, latestVersion) {
    var running = String(runningVersion || SCRIPT_VERSION);
    if (!isNewerVersion(latestVersion, running)) return '';
    return 'Update available: ' + formatVersionLabel(latestVersion) + ' (running ' + formatVersionLabel(running) + ')';
  }

  // ---- Rotation journal (last 3 attempts with outcomes) ----
  var ROTATION_JOURNAL_MAX = 3;
  var JOURNAL_OUTCOMES = ['pending', 'landed', 'gave-up', 'stalled', 'unmatched'];

  function journalOutcome(v) {
    var o = String(v || 'pending');
    for (var i = 0; i < JOURNAL_OUTCOMES.length; i++) {
      if (JOURNAL_OUTCOMES[i] === o) return o;
    }
    return 'pending';
  }

  // One journal entry from a rotation attempt (buildRotationAttempt
  // shape) plus its outcome. Returns null on invalid attempt input.
  function buildRotationJournalEntry(attempt, outcome) {
    if (!attempt || !(Number(attempt.nextIndex) >= 0)) return null;
    var nextIndex = Math.floor(Number(attempt.nextIndex));
    var fromIndex = Math.floor(Number(attempt.fromIndex));
    if (!(fromIndex >= 0)) fromIndex = nextIndex;
    var atMs = Number(attempt.atMs);
    if (!(atMs > 0)) atMs = Date.now();
    var retries = Math.floor(Number(attempt.retries));
    if (!(retries >= 0)) retries = 0;
    return {
      fromIndex: fromIndex,
      nextIndex: nextIndex,
      targetUrl: String(attempt.targetUrl || ''),
      where: String(attempt.where || 'rotation'),
      atMs: atMs,
      retries: retries,
      outcome: journalOutcome(outcome)
    };
  }

  function sanitizeRotationJournal(journal) {
    var list = Array.isArray(journal) ? journal : [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var e = buildRotationJournalEntry(list[i], list[i] && list[i].outcome);
      if (e) out.push(e);
    }
    return out.slice(-ROTATION_JOURNAL_MAX);
  }

  function appendRotationJournal(journal, entry) {
    var out = sanitizeRotationJournal(journal);
    if (entry) out.push(entry);
    return out.slice(-ROTATION_JOURNAL_MAX);
  }

  function updateLatestRotationOutcome(journal, outcome) {
    var out = sanitizeRotationJournal(journal);
    if (!out.length) return out;
    var last = out[out.length - 1];
    out[out.length - 1] = {
      fromIndex: last.fromIndex, nextIndex: last.nextIndex, targetUrl: last.targetUrl,
      where: last.where, atMs: last.atMs, retries: last.retries, outcome: journalOutcome(outcome)
    };
    return out;
  }

  // Multi-line panel text (behind the details toggle): one line per
  // attempt, newest last — "3/3 -> 1/3 · landed · 10:19 · where".
  function formatRotationJournal(journal, chunkCount) {
    var list = sanitizeRotationJournal(journal);
    if (!list.length) return '-';
    var n = Number(chunkCount) || 0;
    var lines = [];
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      var label = (e.fromIndex + 1) + '/' + n + ' -> ' + (e.nextIndex + 1) + '/' + n;
      var when = '';
      try { when = new Date(Number(e.atMs)).toLocaleTimeString(); } catch (err) { when = ''; }
      lines.push(label + ' · ' + e.outcome + (when ? ' · ' + when : '') + (e.where ? ' · ' + e.where : ''));
    }
    return lines.join('\n');
  }

  // ---- Stall detection ----
  // Each load records where it landed (matched chunk index, or -1 for
  // unmatched). Normal rotation cycles 1 -> 2 -> 3 -> 1, so every
  // landing differs from the previous one. Two consecutive landings
  // on the same chunk — or two consecutive unmatched landings — mean
  // refreshes are firing without moving: the stall pattern that left
  // Varuna ingest NVDA-only for hours on 16 Dec.
  function describeStallWarning(landed, chunkCount, persistedIndex) {
    var n = Math.floor(Number(chunkCount)) || 0;
    if (n <= 1 || !landed) return '';
    var same = Math.floor(Number(landed.consecutiveSame)) || 0;
    var unm = Math.floor(Number(landed.consecutiveUnmatched)) || 0;
    if (same >= 2 && Number(landed.lastLandedIndex) >= 0) {
      return 'Rotation stuck on chunk ' + (Math.floor(Number(landed.lastLandedIndex)) + 1) + '/' + n + ', ' + same + ' refreshes on the same chunk';
    }
    if (unm >= 2) {
      var rot = nextRotationTarget(-1, persistedIndex, n);
      var target = rot ? ('chunk ' + (rot.nextIndex + 1) + '/' + n) : ('chunk ' + (n) + '/' + n);
      return 'Tab unmatched for ' + unm + ' refreshes; next refresh moves to ' + target;
    }
    return '';
  }

  function evaluateRotationOutcome(prev, matchedIndex, chunkCount, persistedIndex) {
    var n = Math.floor(Number(chunkCount)) || 0;
    var matched = Math.floor(Number(matchedIndex));
    if (!(matched >= 0)) matched = -1;
    var p = prev || {};
    var last = (p.lastLandedIndex === null || p.lastLandedIndex === undefined) ? null : Math.floor(Number(p.lastLandedIndex));
    if (n <= 1) {
      var single = { lastLandedIndex: matched, consecutiveSame: 0, consecutiveUnmatched: 0 };
      return {
        lastLandedIndex: single.lastLandedIndex, consecutiveSame: 0, consecutiveUnmatched: 0,
        stalled: false, stallKind: null, warning: ''
      };
    }
    var same = 0;
    var unm = 0;
    if (matched < 0) {
      unm = (last === -1) ? (Math.floor(Number(p.consecutiveUnmatched)) || 0) + 1 : 1;
      same = 0;
    } else if (last === matched) {
      same = (Math.floor(Number(p.consecutiveSame)) || 0) + 1;
      if (!(same >= 2)) same = 2;
      unm = 0;
    } else {
      same = 1;
      unm = 0;
    }
    var landed = { lastLandedIndex: matched, consecutiveSame: same, consecutiveUnmatched: unm };
    var warning = describeStallWarning(landed, n, persistedIndex);
    return {
      lastLandedIndex: matched,
      consecutiveSame: same,
      consecutiveUnmatched: unm,
      stalled: !!warning,
      stallKind: same >= 2 ? 'same' : (unm >= 2 ? 'unmatched' : null),
      warning: warning
    };
  }

  // Recovery decision for a detected stall: navigate (via the page
  // window, in navigateToQuery) to the expected chunk when one is
  // pending, else to the next rotation target. Typing/composer defer
  // without consuming anything; exhausted post-navigation retries
  // mean "log it loudly and let the next auto-refresh retry" instead
  // of looping navigations on every load.
  function decideStallRecovery(input) {
    var o = input || {};
    var n = Math.floor(Number(o.chunkCount)) || 0;
    var landed = o.landed || {};
    var same = Math.floor(Number(landed.consecutiveSame)) || 0;
    var unm = Math.floor(Number(landed.consecutiveUnmatched)) || 0;
    var stalled = n > 1 && (same >= 2 || unm >= 2);
    if (!stalled) return { action: 'none', targetIndex: null };
    if (o.typing || o.composerOpen) return { action: 'defer', targetIndex: null };
    var matched = Math.floor(Number(o.matchedIndex));
    if (!(matched >= 0)) matched = -1;
    var expected = Math.floor(Number(o.expectedIndex));
    var hasExpected = (o.expectedIndex !== null && o.expectedIndex !== undefined && expected >= 0 && expected < n);
    var target = null;
    if (hasExpected) {
      target = expected;
    } else {
      var rot = nextRotationTarget(matched, o.persistedIndex, n);
      target = rot ? rot.nextIndex : null;
    }
    if (target === null || target === undefined) return { action: 'none', targetIndex: null };
    if (hasExpected) {
      var used = Math.floor(Number(o.expectedRetries)) || 0;
      if (used >= MAX_POSTNAV_RETRIES) return { action: 'log-stuck', targetIndex: target };
    }
    return { action: 'navigate', targetIndex: target };
  }

  // ---- Capture health (the 15 Dec zero-capture outage pattern) ----
  // Evaluated at each auto-refresh: a session that captured nothing
  // while the server queries fetch fine points at an X layout/rename
  // change, not at the collector. Paused sessions and stale-query
  // sessions prove nothing and leave the streak untouched.
  function captureHealthWarning(zeroStreak) {
    var z = Math.floor(Number(zeroStreak)) || 0;
    if (z < 2) return '';
    return 'No captures in ' + z + ' refreshes, check X layout change';
  }

  function evaluateCaptureHealth(input) {
    var o = input || {};
    var streak = Math.floor(Number(o.zeroStreak)) || 0;
    if (streak < 0) streak = 0;
    if (o.paused || !o.queriesOk) {
      return { zeroStreak: streak, warn: streak >= 2, warning: captureHealthWarning(streak) };
    }
    if (Number(o.capturedThisLoad) > 0) {
      return { zeroStreak: 0, warn: false, warning: '' };
    }
    streak += 1;
    return { zeroStreak: streak, warn: streak >= 2, warning: captureHealthWarning(streak) };
  }

  // GraphQL delivery health (AH-2324): DOM capture works but the
  // GraphQL interceptor delivered zero tweets this load, twice in a
  // row. The backfill then only ever sees the rendered viewport, so
  // pagination digs are blind below the fold. Counted separately from
  // capture health (which covers total capture failure); any parsed
  // GraphQL tweet resets the streak. Paused sessions prove nothing.
  // Which GraphQL pipeline stage died (AH-2332), from this load's
  // counters: interception = no SEARCH-TIMELINE response ever reached
  // the parser (hook not installed — e.g. CSP-blocked — X captured
  // the native fetch before it, or the search page is SSR-rendered
  // so no search fetch exists; other GraphQL ops arriving does NOT
  // count, which mislabeled the v0.3.15-0.3.18 live failure as
  // parsing); rate-limited = the search responses that arrived were
  // HTTP 429 rate-limit refusals (v0.3.21: the 18 Dec 23:44 GMT
  // console proof — 429 error payloads parse to zero tweets by
  // design, so this stage outranks parsing and the parser is not
  // accused of a shape change it never saw); parsing = search-
  // timeline responses reached the parser but yielded zero tweets
  // (empty bodies, JSON parse failures, or a response-shape change);
  // delivery = tweets were parsed but none
  // were fresh enough to reach the queue while DOM capture kept
  // delivering. '' when no stage is dead. Legacy callers that only
  // supply responsesThisLoad keep the old responses>0 = parsing rule.
  function graphqlFailureStage(input) {
    var o = input || {};
    var parsed = Number(o.graphqlTweetsThisLoad) || 0;
    var searchResponses = typeof o.searchResponsesThisLoad !== 'undefined'
      ? (Number(o.searchResponsesThisLoad) || 0)
      : (Number(o.responsesThisLoad) || 0);
    var rateLimited = Number(o.rateLimitedThisLoad) || 0;
    if (parsed > 0) {
      var freshProvided = typeof o.freshGraphqlThisLoad !== 'undefined';
      if (freshProvided && !(Number(o.freshGraphqlThisLoad) > 0)) {
        return rateLimited > 0 ? 'rate-limited' : 'delivery';
      }
      return '';
    }
    if (rateLimited > 0) return 'rate-limited';
    if (searchResponses > 0) return 'parsing';
    return 'interception';
  }

  function graphqlHealthWarning(zeroStreak, stage) {
    var z = Math.floor(Number(zeroStreak)) || 0;
    if (z < 2) return '';
    var lead = 'GraphQL capture delivered nothing in ' + z + ' refreshes while DOM capture worked';
    if (stage === 'interception') {
      return lead + ' — interception dead (no search-timeline response reached the hook), backfill only sees the rendered viewport, check SSR capture / hook install';
    }
    if (stage === 'rate-limited') {
      return lead + ' — rate-limited (X returned HTTP 429 rate-limit errors on the search GraphQL request, so responses carried no tweets by design), dig paused with exponential backoff because retrying would deepen the limit';
    }
    if (stage === 'parsing') {
      return lead + ' — parsing dead (search GraphQL responses arrived but yielded 0 tweets), backfill only sees the rendered viewport, check X GraphQL shape change';
    }
    if (stage === 'delivery') {
      return lead + ' — delivery dead (tweets parsed but none reached the queue), backfill only sees the rendered viewport, check ingest/queue path';
    }
    return lead + ' — backfill only sees the rendered viewport, check X GraphQL shape change';
  }

  function evaluateGraphqlHealth(input) {
    var o = input || {};
    var streak = Math.floor(Number(o.zeroStreak)) || 0;
    if (streak < 0) streak = 0;
    var stage = graphqlFailureStage(o);
    if (o.paused) {
      return { zeroStreak: streak, warn: streak >= 2, warning: graphqlHealthWarning(streak, stage), stage: stage };
    }
    // Healthy = fresh GraphQL tweets captured this load. Callers that
    // only supply the parsed count (legacy/tests) keep the parsed>0
    // reset, so parsed-but-all-duplicate loads are not delivery alarms
    // unless the caller reports the fresh count explicitly.
    var healthy = typeof o.freshGraphqlThisLoad !== 'undefined'
      ? Number(o.freshGraphqlThisLoad) > 0
      : Number(o.graphqlTweetsThisLoad) > 0;
    if (healthy) {
      return { zeroStreak: 0, warn: false, warning: '', stage: '' };
    }
    if (!(Number(o.domCapturedThisLoad) > 0)) {
      // Nothing captured from either source this load (quiet chunk):
      // proves nothing about GraphQL delivery; keep the streak.
      return { zeroStreak: streak, warn: streak >= 2, warning: graphqlHealthWarning(streak, stage), stage: stage };
    }
    streak += 1;
    return { zeroStreak: streak, warn: streak >= 2, warning: graphqlHealthWarning(streak, stage), stage: stage };
  }

  // ---- Panel warnings (AH-2288) ----
  // Fixed order, plain words: stall first (rotation not moving), then
  // capture health, then the unmatched explainer, then the update
  // notice. Empty strings drop out; the panel hides the box entirely
  // when nothing is wrong.
  function buildPanelWarnings(input) {
    var o = input || {};
    var out = [];
    var keys = ['stallWarning', 'captureWarning', 'graphqlWarning', 'rateLimitWarning', 'backfillWarning', 'deadScrollWarning', 'unmatchedWarning', 'updateWarning', 'timerStallWarning'];
    for (var i = 0; i < keys.length; i++) {
      var v = o[keys[i]];
      if (typeof v === 'string' && v.trim()) out.push(v);
    }
    return out;
  }

  // ---- Panel health glance (AH-2355, v0.3.23) ----
  // The minimized bar answers one question without expanding: is
  // capture working right now, and if not, why. These pure helpers
  // derive the status dot and the one-line summary from panel state
  // so the derivation is testable without a browser. Dot semantics:
  // green = last capture fresh and no warning active; amber = a
  // warning is active or the last capture is stale (or never
  // happened); red = the collector is paused, auto-refresh stopped,
  // or the collector is unreachable. Red outranks amber. Freshness
  // uses one maximum hidden interval (15 min): a capture older than
  // a full rotation cycle with no warning is already worth amber.
  var PANEL_STALE_MS = 15 * 60 * 1000;

  function panelCaptureIsFresh(nowMs, lastCaptureAtMs, staleMs) {
    var now = Number(nowMs);
    var last = Number(lastCaptureAtMs);
    if (!(now > 0) || !(last > 0)) return false;
    var limit = (typeof staleMs === 'number' && staleMs >= 0) ? staleMs : PANEL_STALE_MS;
    return (now - last) <= limit;
  }

  function derivePanelStatus(input) {
    var o = input || {};
    if (o.paused || o.stopped || o.collectorStatus === 'unreachable' || o.collectorStatus === 'paused') return 'red';
    if (o.hasWarning) return 'amber';
    if (!panelCaptureIsFresh(o.nowMs, o.lastCaptureAtMs, o.staleMs)) return 'amber';
    return 'green';
  }

  // Short headline for a full warning line, used in the minimized
  // summary while a warning is active. GraphQL stage checks apply
  // only to GraphQL-shaped warnings (the delivered-nothing lead or
  // an HTTP 429 line), so a stall warning can never be mislabeled
  // by a stale graphqlStage from state.
  function panelWarningHeadline(warning, graphqlStage) {
    var w = String(warning || '');
    if (!w.trim()) return '';
    var isGqlWarn = w.indexOf('GraphQL capture delivered nothing') !== -1 || w.indexOf('HTTP 429') !== -1;
    if (isGqlWarn) {
      if (w.indexOf('HTTP 429') !== -1 || graphqlStage === 'rate-limited' || w.indexOf('rate-limited (X returned') !== -1) return 'GraphQL rate-limited';
      if (graphqlStage === 'parsing' || w.indexOf('parsing dead') !== -1) return 'GraphQL parsing dead';
      if (graphqlStage === 'interception' || w.indexOf('interception dead') !== -1) return 'GraphQL interception dead';
      if (graphqlStage === 'delivery' || w.indexOf('delivery dead') !== -1) return 'GraphQL delivery dead';
    }
    if (w.indexOf('Rotation stuck') !== -1) return 'Rotation stuck';
    if (w.indexOf('Tab unmatched') !== -1 || w.indexOf(' is now ') !== -1) return 'Tab unmatched';
    if (w.indexOf('No captures in ') !== -1) return 'No captures';
    if (w.indexOf('Backfill scroll never engaged') !== -1) return 'Backfill scroll dead';
    if (w.indexOf('Backfill found no new') !== -1) return 'Backfill found nothing';
    if (w.indexOf('Auto-refresh stalled') !== -1) return 'Auto-refresh stalled';
    if (w.indexOf('Update available') !== -1) return 'Update available';
    var head = w.split(' — ')[0].trim();
    return head.length > 48 ? head.slice(0, 47).trim() + '…' : head;
  }

  // "11:35" local clock time for the summary line, "-" when unset.
  function formatPanelClock(ms) {
    var n = Number(ms);
    if (!(n > 0)) return '-';
    try {
      var d = new Date(n);
      var hh = String(d.getHours());
      if (hh.length < 2) hh = '0' + hh;
      var mm = String(d.getMinutes());
      if (mm.length < 2) mm = '0' + mm;
      return hh + ':' + mm;
    } catch (e) { return '-'; }
  }

  // One-line minimized summary. A red condition names itself first
  // (paused / stopped / unreachable), then an active warning names
  // itself by headline; otherwise the healthy line carries the
  // captured count, last capture time+source and chunk position —
  // never any query text.
  function formatPanelSummary(input) {
    var o = input || {};
    if (o.paused) return 'Paused';
    if (o.stopped) return 'Auto-refresh stopped';
    if (o.collectorStatus === 'unreachable') return 'Collector unreachable';
    var warnings = Array.isArray(o.warnings) ? o.warnings : (o.warning ? [o.warning] : []);
    for (var i = 0; i < warnings.length; i++) {
      if (typeof warnings[i] === 'string' && warnings[i].trim()) {
        return panelWarningHeadline(warnings[i], o.graphqlStage);
      }
    }
    var n = Math.floor(Number(o.capturedCount)) || 0;
    if (n < 0) n = 0;
    var clock = formatPanelClock(o.lastCaptureAtMs);
    var src = String(o.lastCaptureSource || '').trim();
    var lastPart = clock === '-' ? 'last -' : ('last ' + clock + (src ? ' (' + src + ')' : ''));
    var chunk = String(o.chunkLabel || '').trim();
    var chunkPart = (chunk && chunk !== '-') ? ', chunk ' + chunk : '';
    return n + ' captured, ' + lastPart + chunkPart;
  }

  // ---- Scroll-backfill after rotation (AH-2289, v0.3.7) ----
  // Rotation visits each chunk once per cycle (about 15 min), but a
  // fresh timeline page shows only the newest ~20 tweets: anything
  // posted while the chunk was unobserved and already past the first
  // viewport was never captured. After every load, once the initial
  // capture settles, the timeline scrolls down in steps until a tweet
  // id from the persisted per-chunk snapshot appears (the gap is
  // closed) or a cap hits. Scrolling only triggers the page's own
  // pagination; capture still flows through the GraphQL interceptor
  // plus DOM fallback, the same dedupe/queue/send path as live tweets.
  // These helpers are pure; the scroller lives in the browser section.
  // AH-2301: caps raised from 100 new / 30s — a 10-minute rotation
  // gap at surge flow holds more tweets than the old caps could
  // walk back to the boundary in one visit.
  var BACKFILL_MAX_NEW = 500;
  var BACKFILL_TIME_CAP_MS = 120 * 1000;
  var BACKFILL_STEP_MS = 1200;
  var BACKFILL_START_DELAY_MS = 4000;
  var BACKFILL_NO_PROGRESS_MAX = 3;
  // A throttled hidden timer can delay a step by about a minute;
  // gaps past this count as this much active scrolling, not wall
  // time, so the 30s cap measures scrolling rather than Chrome's
  // timer throttle. The rotation deadline (wall clock) still bounds
  // the whole run.
  var BACKFILL_ACTIVE_GAP_CAP_MS = 3000;
  var BACKFILL_ROTATION_BUFFER_MS = 10000;
  var BACKFILL_FALLBACK_WINDOW_MS = 120000;
  // Render-settle gate (AH-2328): after a dig scroll step, wait for
  // X pagination to fetch+render the next page (deepest captured id
  // advances, or fresh tweets arrive) before scrolling again, up to
  // this long; poll on the shorter cadence meanwhile. Fixed 1.2s
  // steps outran slow pagination — 3 no-progress steps in ~4s ended
  // the dig (`no-more`) before the next page mounted, leaving the
  // inter-visit window uncaptured while visits kept rotating.
  var BACKFILL_RENDER_SETTLE_MS = 8000;
  var BACKFILL_SETTLE_POLL_MS = 300;
  // In-visit dig restart (AH-2328 follow-up): a dig that ends
  // no-more/capped with at least this much wall time left before
  // the rotation deadline restarts once in place instead of
  // leaving the hole for the next cycle.
  var BACKFILL_RESTART_MIN_REMAINING_MS = 30000;
  // In-visit restart cap (AH-2332 v0.3.21): the v0.3.20 live log
  // showed "restarting dig in place" six times in one visit against
  // an unchanged boundary — each restart re-scrolled/re-fetched
  // into the same 429 wall. Restarts now stop after this many per
  // visit; the next rotation visit digs again (after backoff).
  var BACKFILL_MAX_RESTARTS = 2;
  // Dwell extension (AH-2328 v0.3.17): live gaps kept forming under
  // v0.3.16 because the rotation deadline abandoned the dig
  // mid-window (aborted-rotation, or one restart then capped/
  // no-more) and the next visit re-walked from the top. A dig with
  // a snapshot now runs to this hard cap from the visit dig start
  // (anchored at the FIRST dig start, so in-place restarts cannot
  // extend it forever); the reload gate defers rotation while it
  // runs. Snapshot-less first visits keep the legacy deadline.
  var BACKFILL_HARD_DWELL_MS = 20 * 60 * 1000;
  var CHUNK_SEEN_IDS_MAX = 500;

  // Per-chunk state key: the ticker SET (AH-2274 normalization), so a
  // lowercase-or address bar keys the same state as its chunk.
  // Queries without tickers fall back to the trimmed lowercase query.
  function chunkStateKeyForQuery(q) {
    var tickers = tickerSetFromQuery(q);
    if (tickers.length) return tickers.join('+');
    var raw = String(q || '').trim().toLowerCase();
    return raw ? ('q:' + raw) : 'q:';
  }

  // Tweet ids are numeric snowflakes: order by digit count then
  // digits, so 19-digit ids compare exactly without float loss.
  function compareTweetIds(a, b) {
    var sa = String(a === null || a === undefined ? '' : a).replace(/^0+(?=\d)/, '');
    var sb = String(b === null || b === undefined ? '' : b).replace(/^0+(?=\d)/, '');
    if (/^\d+$/.test(sa) && /^\d+$/.test(sb)) {
      if (sa.length !== sb.length) return sa.length < sb.length ? -1 : 1;
      if (sa === sb) return 0;
      return sa < sb ? -1 : 1;
    }
    if (sa === sb) return 0;
    return sa < sb ? -1 : 1;
  }

  // Newest (largest) id in a list of id strings or tweet-like objects.
  function newestTweetId(list) {
    var best = null;
    var items = list || [];
    for (var i = 0; i < items.length; i++) {
      var raw = items[i] && items[i].id !== undefined ? items[i].id : items[i];
      if (raw === null || raw === undefined || raw === '') continue;
      var id = String(raw);
      if (best === null || compareTweetIds(id, best) > 0) best = id;
    }
    return best;
  }

  // Oldest (smallest) id in a list of id strings or tweet-like objects.
  function oldestTweetId(list) {
    var best = null;
    var items = list || [];
    for (var i = 0; i < items.length; i++) {
      var raw = items[i] && items[i].id !== undefined ? items[i].id : items[i];
      if (raw === null || raw === undefined || raw === '') continue;
      var id = String(raw);
      if (best === null || compareTweetIds(id, best) < 0) best = id;
    }
    return best;
  }

  function idListOf(ids) {
    if (ids instanceof Set) return Array.from(ids);
    return ids || [];
  }

  // Id strings of a batch (tweet-like objects or raw ids), in order.
  function tweetIdsOf(ids) {
    var list = idListOf(ids);
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var raw = list[i] && list[i].id !== undefined ? list[i].id : list[i];
      if (raw === null || raw === undefined || raw === '') continue;
      out.push(String(raw));
    }
    return out;
  }

  // AH-2301 boundary-contiguity gap test, hardened in AH-2324. Each
  // chunk persists a boundary id: the deepest tweet id such that
  // coverage from the newest capture down to it is contiguous. The
  // gap closes only when ONE timeline segment straddles the boundary
  // (ids on both sides of it, or the boundary id itself): the segment
  // is contiguous by construction (one GraphQL page, one rendered
  // window), so a straddle proves the captured stream crosses the
  // boundary with no hole inside the segment. The pre-AH-2324 test
  // (ANY id at/below the boundary anywhere in the batch) fired on a
  // single stray deep id — e.g. a quote-card link to an ancient tweet
  // inside a fresh DOM batch — and sealed the hole below the page.
  // With no boundary yet (legacy state), fall back to the
  // snapshot-overlap test; batchClosesGap adds the connection proof
  // the browser verdict needs on top of this local test.
  function idsReachBoundary(ids, boundaryId, snapshotIds) {
    var list = tweetIdsOf(ids);
    var boundary = boundaryId ? String(boundaryId) : '';
    if (boundary && /^\d+$/.test(boundary)) {
      if (!list.length) return false;
      var lo = oldestTweetId(list);
      var hi = newestTweetId(list);
      return compareTweetIds(lo, boundary) <= 0 && compareTweetIds(hi, boundary) >= 0;
    }
    return idsIntersectSnapshot(list, snapshotIds);
  }

  // True when a batch touches the PREVIOUS visit's contiguous
  // coverage: it contains the boundary id itself, or a snapshot id
  // inside [boundary, previous newest]. Such a batch connects to the
  // persisted segment even when this visit's own chain has not
  // reached it yet (a deep paginated page landing first). Legacy
  // state (no boundary) anchors on any snapshot id in the batch.
  function batchHasPrevAnchor(ids, boundaryId, snapshotIds, prevNewestId) {
    var list = tweetIdsOf(ids);
    if (!list.length) return false;
    var boundary = boundaryId ? String(boundaryId) : '';
    var snap = (snapshotIds instanceof Set) ? snapshotIds : null;
    if (!snap) {
      snap = new Set();
      var snapList = snapshotIds || [];
      for (var s = 0; s < snapList.length; s++) snap.add(String(snapList[s]));
    }
    var prevNewest = prevNewestId ? String(prevNewestId) : '';
    for (var i = 0; i < list.length; i++) {
      var id = list[i];
      if (!snap.has(id) && id !== boundary) continue;
      if (!boundary || !/^\d+$/.test(boundary)) return true;
      if (compareTweetIds(id, boundary) < 0) continue;
      if (prevNewest && /^\d+$/.test(prevNewest) && compareTweetIds(id, prevNewest) > 0) continue;
      return true;
    }
    return false;
  }

  // The browser gap verdict (AH-2324): a batch closes the gap only
  // when it (a) locally reaches across the boundary (straddle, or
  // legacy snapshot overlap) AND (b) connects to what this visit has
  // already covered — it is this visit's first timeline batch, it
  // shares an id with earlier batches this visit, its id interval
  // overlaps the covered interval, or it anchors on the previous
  // visit's segment. A deep batch landing below an unfilled segment
  // therefore cannot seal anything: the dig must walk down through
  // the hole, batch by overlapping batch, until a connected segment
  // crosses the boundary.
  function batchClosesGap(ids, boundaryId, snapshotIds, coveredIds, prevNewestId) {
    var list = tweetIdsOf(ids);
    if (!list.length) return false;
    if (!idsReachBoundary(list, boundaryId, snapshotIds)) return false;
    var covered = tweetIdsOf(coveredIds || []);
    if (!covered.length) return true;
    var covSet = new Set(covered);
    for (var i = 0; i < list.length; i++) {
      if (covSet.has(list[i])) return true;
    }
    var lo = oldestTweetId(list);
    var hi = newestTweetId(list);
    var covLo = oldestTweetId(covered);
    var covHi = newestTweetId(covered);
    if (compareTweetIds(hi, covLo) >= 0 && compareTweetIds(lo, covHi) <= 0) return true;
    // Previous-segment anchor connects a batch landing below this
    // visit's chain — boundary mode only: in legacy state any
    // snapshot overlap would anchor, which is exactly the AH-2301
    // hole-sealing pattern, so legacy batches must chain instead.
    var boundaryRaw = boundaryId ? String(boundaryId) : '';
    if (boundaryRaw && /^\d+$/.test(boundaryRaw)) {
      return batchHasPrevAnchor(list, boundaryId, snapshotIds, prevNewestId);
    }
    return false;
  }

  // The boundary a gap-closed visit leaves behind, from the ids of
  // the batch that closed the gap: with a previous boundary, the
  // largest closing id at or below it (the crossing point nearest
  // the old boundary — deeper ids in the same page are below the
  // crossing and stray ancient quote ids never win); legacy state
  // without a boundary takes the closing segment's oldest id
  // (AH-2324: the segment itself is contiguous down to its bottom,
  // so the bottom is the sound claim — the old smallest-snapshot-id
  // choice could sit above a hole below the segment and seal it).
  // No trigger keeps the previous boundary.
  function boundaryOnGapClosed(prevBoundaryId, closingIds, snapshotIds) {
    var prev = prevBoundaryId ? String(prevBoundaryId) : '';
    var hasPrev = !!(prev && /^\d+$/.test(prev));
    var snap = (snapshotIds instanceof Set) ? snapshotIds : null;
    if (!snap) {
      snap = new Set();
      var snapList = snapshotIds || [];
      for (var s = 0; s < snapList.length; s++) snap.add(String(snapList[s]));
    }
    var list = tweetIdsOf(closingIds);
    var best = null;
    for (var i = 0; i < list.length; i++) {
      var id = list[i];
      if (hasPrev) {
        if (compareTweetIds(id, prev) > 0) continue;
        if (best === null || compareTweetIds(id, best) > 0) best = id;
      } else {
        // Legacy advance needs the snapshot overlap that proved the
        // close; the value is the segment bottom (see header).
        if (!snap.has(id)) continue;
        if (best === null || compareTweetIds(id, best) < 0) best = id;
      }
    }
    if (hasPrev) return best !== null ? best : prev;
    if (best === null) return null;
    return oldestTweetId(list) || best;
  }

  var BACKFILL_OUTCOMES = ['gap-closed', 'capped-tweets', 'capped-time', 'no-more', 'rate-limited', 'aborted-rotation', 'aborted-user', 'aborted-paused'];

  function backfillOutcome(v) {
    var o = String(v || '');
    for (var i = 0; i < BACKFILL_OUTCOMES.length; i++) {
      if (BACKFILL_OUTCOMES[i] === o) return o;
    }
    return null;
  }

  function sanitizeBackfillSummary(s) {
    if (!s || typeof s !== 'object') return null;
    var outcome = backfillOutcome(s.outcome);
    if (!outcome) return null;
    var n = Math.floor(Number(s.newCount)) || 0;
    if (n < 0) n = 0;
    var at = Number(s.atMs);
    var dur = Math.floor(Number(s.durationMs)) || 0;
    if (dur < 0) dur = 0;
    return { outcome: outcome, newCount: n, atMs: at > 0 ? at : null, durationMs: dur };
  }

  function sanitizeChunkVisitEntry(key, entry) {
    if (!entry || typeof entry !== 'object') return null;
    var seenIds = [];
    var mark = {};
    var rawIds = Array.isArray(entry.seenIds) ? entry.seenIds : [];
    for (var i = 0; i < rawIds.length; i++) {
      var id = (rawIds[i] === null || rawIds[i] === undefined) ? '' : String(rawIds[i]);
      if (!id || mark[id]) continue;
      mark[id] = true;
      seenIds.push(id);
    }
    seenIds = seenIds.slice(-CHUNK_SEEN_IDS_MAX);
    var newest = entry.newestSeenId ? String(entry.newestSeenId) : newestTweetId(seenIds);
    // AH-2301: persisted contiguity boundary (digit id or null).
    var boundaryRaw = entry.boundaryId ? String(entry.boundaryId) : '';
    var boundaryId = /^\d+$/.test(boundaryRaw) ? boundaryRaw : null;
    var lastVisit = Number(entry.lastVisitAtMs);
    var lastSeen = Number(entry.lastSeenAtMs);
    var tickers = [];
    var rawTickers = Array.isArray(entry.tickers) ? entry.tickers : [];
    for (var t = 0; t < rawTickers.length; t++) tickers.push(String(rawTickers[t]));
    return {
      key: String(key || entry.key || ''),
      tickers: tickers,
      queryLabel: String(entry.queryLabel || ''),
      lastVisitAtMs: lastVisit > 0 ? lastVisit : null,
      lastSeenAtMs: lastSeen > 0 ? lastSeen : null,
      newestSeenId: newest,
      boundaryId: boundaryId,
      seenIds: seenIds,
      lastBackfill: sanitizeBackfillSummary(entry.lastBackfill)
    };
  }

  function sanitizeChunkVisitState(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object') return out;
    var keys = Object.keys(raw);
    for (var i = 0; i < keys.length; i++) {
      var e = sanitizeChunkVisitEntry(keys[i], raw[keys[i]]);
      if (e && e.key) out[e.key] = e;
    }
    return out;
  }

  function cloneChunkVisitMap(map) {
    var out = {};
    var src = map || {};
    var keys = Object.keys(src);
    for (var i = 0; i < keys.length; i++) out[keys[i]] = src[keys[i]];
    return out;
  }

  // Record freshly captured ids under one chunk key: the newest id
  // only grows, seenIds keep the most recent CHUNK_SEEN_IDS_MAX in
  // capture order (the recent end is the next backfill boundary).
  function upsertChunkSeenIds(map, key, ids, nowMs, queryLabel) {
    var out = cloneChunkVisitMap(map);
    var entry = sanitizeChunkVisitEntry(key, out[key] || null);
    if (!entry) entry = sanitizeChunkVisitEntry(key, { key: key });
    var merged = entry.seenIds.slice();
    var mark = {};
    for (var m = 0; m < merged.length; m++) mark[merged[m]] = true;
    var list = ids || [];
    for (var j = 0; j < list.length; j++) {
      var raw = list[j] && list[j].id !== undefined ? list[j].id : list[j];
      if (raw === null || raw === undefined || raw === '') continue;
      var id = String(raw);
      if (mark[id]) continue;
      mark[id] = true;
      merged.push(id);
    }
    entry.seenIds = merged.slice(-CHUNK_SEEN_IDS_MAX);
    var newest = newestTweetId(merged);
    if (newest && (!entry.newestSeenId || compareTweetIds(newest, entry.newestSeenId) > 0)) {
      entry.newestSeenId = newest;
    }
    var at = Number(nowMs);
    if (at > 0) entry.lastSeenAtMs = at;
    if (queryLabel) entry.queryLabel = String(queryLabel);
    out[key] = entry;
    return out;
  }

  // Stamp a finished visit (last visit time + backfill outcome)
  // without touching the seen list. A digit-string boundaryId
  // advances the persisted contiguity boundary (AH-2301); anything
  // else (including visits that did not close their gap) leaves
  // the previous boundary untouched, so the hole stays open.
  function recordChunkBackfill(map, key, summary, nowMs, boundaryId) {
    var out = cloneChunkVisitMap(map);
    var entry = sanitizeChunkVisitEntry(key, out[key] || null);
    if (!entry) entry = sanitizeChunkVisitEntry(key, { key: key });
    var at = Number(nowMs);
    if (at > 0) entry.lastVisitAtMs = at;
    var clean = sanitizeBackfillSummary(summary);
    if (clean) entry.lastBackfill = clean;
    var bnd = boundaryId ? String(boundaryId) : '';
    if (/^\d+$/.test(bnd)) entry.boundaryId = bnd;
    out[key] = entry;
    return out;
  }

  // Drop per-chunk visit state whose ticker-set key is not one of the
  // given chunks (AH-2324). Keys ARE ticker sets, so a regroup that
  // removes a ticker or moves one between chunks orphans the old
  // entries; purging them stops a later composition that recreates a
  // key from resurrecting a stale boundary/snapshot from the earlier
  // composition. Returns a new map; entries kept are sanitized.
  function pruneChunkVisitStateForChunks(map, chunks) {
    var keep = {};
    var list = chunks || [];
    for (var i = 0; i < list.length; i++) keep[chunkStateKeyForQuery(list[i])] = true;
    var out = {};
    var src = map || {};
    var keys = Object.keys(src);
    for (var k = 0; k < keys.length; k++) {
      if (!keep[keys[k]]) continue;
      var e = sanitizeChunkVisitEntry(keys[k], src[keys[k]]);
      if (e) out[keys[k]] = e;
    }
    return out;
  }

  // True when any incoming id is already in the frozen snapshot: the
  // scroll has crossed from missed tweets into previously seen ones.
  function idsIntersectSnapshot(ids, snapshotIds) {
    var snap = (snapshotIds instanceof Set) ? snapshotIds : null;
    if (!snap) {
      snap = new Set();
      var list = snapshotIds || [];
      for (var i = 0; i < list.length; i++) snap.add(String(list[i]));
    }
    var incoming = ids || [];
    for (var j = 0; j < incoming.length; j++) {
      var raw = incoming[j] && incoming[j].id !== undefined ? incoming[j].id : incoming[j];
      if (raw !== null && raw !== undefined && snap.has(String(raw))) return true;
    }
    return false;
  }

  // Active scrolling time: the wall gap capped, so one throttled
  // hidden-timer gap (about a minute) cannot burn the whole budget.
  function accrueBackfillActiveMs(activeMs, prevStepAtMs, nowMs) {
    var prev = Math.floor(Number(activeMs)) || 0;
    if (prev < 0) prev = 0;
    var gap = Number(nowMs) - Number(prevStepAtMs);
    if (!(gap > 0)) return prev;
    if (gap > BACKFILL_ACTIVE_GAP_CAP_MS) gap = BACKFILL_ACTIVE_GAP_CAP_MS;
    return prev + Math.floor(gap);
  }

  // Render-settle decision for one dig step (AH-2328). `awaiting` is
  // the browser's post-step settle state; `advanced` means the
  // deepest captured id dropped or the fresh count grew since the
  // step (the next page fetched+rendered and was captured). A gap
  // hit settles immediately (the dig is about to finish); no advance
  // waits until the settle timeout, after which the step counts as
  // settled-without-progress for the no-progress accounting.
  function renderSettleDecision(input) {
    var o = input || {};
    if (!o.awaiting) return { wait: false, advanced: false };
    if (o.gapHit || o.advanced) return { wait: false, advanced: true };
    var waited = Math.floor(Number(o.waitedMs)) || 0;
    if (waited < 0) waited = 0;
    var timeout = Math.floor(Number(o.timeoutMs)) || 0;
    if (timeout <= 0) timeout = BACKFILL_RENDER_SETTLE_MS;
    if (waited < timeout) return { wait: true, advanced: false };
    return { wait: false, advanced: false };
  }

  // In-visit dig restart decision (AH-2328 follow-up, v0.3.17): a
  // dig that ends no-more or capped (tweets/time) with enough wall
  // time left before its deadline restarts in place — same frozen
  // snapshot and coverage chain, fresh step counters — so a
  // slow-pagination or cap-bound run does not leave the hole for
  // the next cycle. V0.3.17 dropped the one-restart limit: live
  // evidence under v0.3.16 (gaps still forming after install) showed
  // one restart then a capped/no-more finish still abandoned the
  // window, and the restart re-walked from the top after a scroll
  // restore, burning the visit. Restarts looped until the
  // effective deadline — until AH-2332 v0.3.21 capped them per
  // visit and barred them outright under a 429 backoff (the live
  // restart loop against the rate limit, boundary unchanged).
  // Gap-closed finishes never restart (nothing left open); aborts
  // never restart (the visit is ending anyway).
  function shouldRestartBackfill(input) {
    var o = input || {};
    var outcome = backfillOutcome(o.outcome);
    if (outcome !== 'no-more' && outcome !== 'capped-tweets' && outcome !== 'capped-time') return false;
    // Rate-limited (AH-2332 v0.3.21): never restart into a 429
    // backoff — the restart loop is exactly what deepened the
    // live limit on 18 Dec. The dig resumes next visit instead.
    if (o.rateLimited) return false;
    // Restart cap (AH-2332 v0.3.21): bounded restarts per visit.
    // Legacy callers without restartCount keep the deadline-only
    // rule (count defaults to 0, under any positive cap).
    var maxRestarts = Math.floor(Number(o.maxRestarts)) || 0;
    if (maxRestarts <= 0) maxRestarts = BACKFILL_MAX_RESTARTS;
    var restarts = Math.floor(Number(o.restartCount)) || 0;
    if (restarts < 0) restarts = 0;
    if (restarts >= maxRestarts) return false;
    var deadline = Number(o.deadlineMs);
    var now = Number(o.nowMs);
    if (!(deadline > 0) || !(now > 0)) return false;
    var minRemaining = Math.floor(Number(o.minRemainingMs)) || 0;
    if (minRemaining <= 0) minRemaining = BACKFILL_RESTART_MIN_REMAINING_MS;
    return (deadline - now) > minRemaining;
  }

  // Scroller fallback decision (AH-2328 follow-up): when the dig
  // scrolls a timeline CONTAINER that has stopped advancing the
  // rendered timeline (settled steps with no deepest-id/fresh
  // advance — wrong container, or X ignoring it), fall back to
  // window scrolling for the rest of the visit instead of burning
  // the no-progress budget on a scroller that moves nothing.
  function shouldSwitchScroller(input) {
    var o = input || {};
    if (!o.hasScroller) return false;
    var n = Math.floor(Number(o.noProgressSteps)) || 0;
    if (n < 0) n = 0;
    return n >= 2;
  }

  // One backfill decision. Priority: paused / user / navigating
  // aborts, then the wall-clock rotation deadline (finish or abort
  // before the next auto-refresh), then gap-closed, the tweet cap and
  // the active-time cap, then typing/composer waits (pause without
  // scrolling or burning active time), then no-progress, else scroll.
  function decideBackfillStep(input) {
    var o = input || {};
    var newCount = Math.floor(Number(o.newCount)) || 0;
    if (newCount < 0) newCount = 0;
    var finish = function (outcome) { return { action: 'finish', outcome: outcome, newCount: newCount }; };
    if (o.paused) return finish('aborted-paused');
    if (o.userScrolled) return finish('aborted-user');
    if (o.navigating) return finish('aborted-rotation');
    // Rate-limit stop (AH-2332 v0.3.21): X refused the search
    // request with 429 — stop scrolling against it now; the visit
    // ends rate-limited and the boundary stays open for next visit.
    if (o.rateLimited) return finish('rate-limited');
    var now = Number(o.nowMs);
    var deadline = Number(o.deadlineMs);
    if (deadline > 0 && now > 0 && now >= deadline) return finish('aborted-rotation');
    // AH-2301: boundaryHit (a captured id at/below the persisted
    // boundary) replaces the v0.3.7 snapshotHit; snapshotHit is
    // still accepted so older callers keep their meaning.
    if (o.boundaryHit || o.snapshotHit) return finish('gap-closed');
    if (newCount >= BACKFILL_MAX_NEW) return finish('capped-tweets');
    var active = Math.floor(Number(o.activeMs)) || 0;
    if (active >= BACKFILL_TIME_CAP_MS) return finish('capped-time');
    if (o.typing || o.composerOpen) return { action: 'wait', outcome: null, newCount: newCount };
    var noProg = Math.floor(Number(o.noProgressSteps)) || 0;
    if (noProg >= BACKFILL_NO_PROGRESS_MAX) return finish('no-more');
    return { action: 'scroll', outcome: null, newCount: newCount };
  }

  // Wall-clock backfill deadline: shortly before the next
  // auto-refresh, else a fixed fallback window from the start.
  function backfillDeadlineMs(nextReloadAtMs, startAtMs, bufferMs) {
    var buf = Number(bufferMs);
    if (!(buf >= 0)) buf = BACKFILL_ROTATION_BUFFER_MS;
    var next = Number(nextReloadAtMs);
    if (next > 0) return next - buf;
    var start = Number(startAtMs);
    if (start > 0) return start + BACKFILL_FALLBACK_WINDOW_MS;
    return 0;
  }

  // Hard dwell deadline (AH-2328 v0.3.17): startAtMs + dwell
  // (default BACKFILL_HARD_DWELL_MS), or 0 without a start.
  function backfillHardDeadlineMs(startAtMs, dwellMs) {
    var start = Number(startAtMs);
    if (!(start > 0)) return 0;
    var dwell = Math.floor(Number(dwellMs)) || 0;
    if (dwell <= 0) dwell = BACKFILL_HARD_DWELL_MS;
    return start + dwell;
  }

  // Effective dig deadline: the legacy rotation deadline, extended
  // for snapshot digs to the hard dwell cap anchored at the visit
  // dig start (first dig start of the visit, so in-place restarts
  // cannot push it out). Never shorter than the legacy deadline.
  // Snapshot-less first visits keep the legacy deadline exactly.
  function effectiveBackfillDeadlineMs(input) {
    var o = input || {};
    var legacy = backfillDeadlineMs(o.nextReloadAtMs, o.startAtMs, o.bufferMs);
    if (!o.hadSnapshot) return legacy;
    var anchor = Number(o.visitStartAtMs) || Number(o.startAtMs) || 0;
    var hard = backfillHardDeadlineMs(anchor, o.dwellMs);
    if (!(hard > 0)) return legacy;
    return hard > legacy ? hard : legacy;
  }

  // Panel Backfill row text. status: idle (never ran), waiting
  // (typing/composer deferral), running, done (outcome set).
  function formatBackfillLabel(summary) {
    if (!summary || typeof summary !== 'object') return '-';
    var n = Math.floor(Number(summary.newCount)) || 0;
    if (n < 0) n = 0;
    var status = String(summary.status || '');
    if (status === 'running' && summary.scrollDead) return n + ' new, scroll not moving';
    if (status === 'running') return n + ' new, scrolling';
    if (status === 'waiting') return 'waiting (typing)';
    var outcome = backfillOutcome(summary.outcome);
    if (!outcome) return '-';
    if (outcome === 'gap-closed') return n + ' new, gap closed';
    if (outcome === 'capped-tweets') return 'capped at ' + BACKFILL_MAX_NEW + ' new';
    if (outcome === 'capped-time') return n + ' new, time cap (' + Math.round(BACKFILL_TIME_CAP_MS / 1000) + 's)';
    if (outcome === 'no-more') return n + ' new, end of timeline';
    if (outcome === 'rate-limited') return n + ' new, rate-limited (backed off)';
    if (outcome === 'aborted-rotation') return n + ' new, aborted before refresh';
    if (outcome === 'aborted-user') return n + ' new, stopped (you scrolled)';
    if (outcome === 'aborted-paused') return n + ' new, stopped (paused)';
    return '-';
  }

  // GraphQL-aware backfill health (AH-2524, v0.3.26): the two
  // backfill warning counters below predate working GraphQL capture
  // and cried wolf on a healthy collector — 19 Dec 2026 20:32 GMT
  // live evidence showed amber with both warnings at 39 visits
  // while GraphQL delivered (last capture graphql), backfill found
  // 0 new at end of timeline and the dig never needed to scroll.
  // With GraphQL delivering, finding nothing new and never
  // scrolling is the healthy state: the gap is already closed and
  // the dig finishes without scrolling by design. So a visit where
  // GraphQL capture delivered recently AND the boundary gap closed
  // must not count toward either counter — it resets both, which
  // also clears a streak persisted by the pre-fix logic. DOM-only
  // visits (no GraphQL tweets this load) and stale-GraphQL visits
  // (last GraphQL response older than one rotation cycle) keep
  // counting exactly as before: there, backfill producing nothing
  // really does mean capture is broken.
  // Delivered recently = fresh GraphQL captures this load OR
  // GraphQL tweets parsed this load (evaluateGraphqlHealth's
  // healthy definition), with the last GraphQL response no older
  // than one rotation cycle when both timestamps are supplied
  // (a load that delivered this load is recent by construction).
  var BACKFILL_GRAPHQL_RECENT_MS = 15 * 60 * 1000;

  function graphqlDeliveredRecently(input) {
    var o = input || {};
    var delivered = Number(o.freshGraphqlThisLoad) > 0 || Number(o.graphqlTweetsThisLoad) > 0;
    if (!delivered) return false;
    var now = Number(o.nowMs);
    var last = Number(o.lastGraphqlAtMs);
    if (!(now > 0) || !(last > 0)) return true;
    var limit = (typeof o.recentMs === 'number' && o.recentMs >= 0) ? o.recentMs : BACKFILL_GRAPHQL_RECENT_MS;
    return (now - last) <= limit;
  }

  // Gap closed for warning purposes: the dig proved the boundary
  // reached (gap-closed), or it ran to the end of the timeline
  // (no-more — nothing left below to miss), or the caller states
  // the gap closed outright. Capped and aborted finishes never
  // count as closed here.
  function graphqlBackfillHealthy(input) {
    var o = input || {};
    if (!graphqlDeliveredRecently(o)) return false;
    if (o.gapClosed) return true;
    var outcome = backfillOutcome(o.outcome);
    return outcome === 'gap-closed' || outcome === 'no-more';
  }

  // Backfill capture health (the AH-2288 pattern, counted separately
  // so a healthy initial capture with a dead scroll path still
  // warns): a visit that scrolled with a snapshot present yet found
  // nothing new and never closed the gap points at a layout or
  // pagination break, not a quiet chunk — quiet chunks close the
  // gap at once. Paused sessions prove nothing and keep the streak.
  function backfillHealthWarning(zeroStreak) {
    var z = Math.floor(Number(zeroStreak)) || 0;
    if (z < 2) return '';
    return 'Backfill found no new tweets in ' + z + ' visits, check X layout change';
  }

  // Dead scroll path (AH-2324): the path that never engages is
  // invisible to evaluateBackfillHealth above, which only counts
  // visits that scrolled and found nothing. A visit is dead-scroll
  // evidence when (a) it scrolled (steps > 0) but the timeline never
  // moved (no step changed the scroll position), or (b) it closed
  // the gap without scrolling, without touching the previous
  // visit's segment (no boundary anchor), while fresh tweets had
  // arrived in the initial capture — the shortcut pattern from the
  // 17 Dec evening, where every visit claimed gap closed and the
  // server kept showing the holes. Anchored shortcut closes (the
  // initial segment contains the boundary or previous-coverage ids)
  // and visits whose scrolling demonstrably moved the timeline
  // reset the streak. Paused visits and snapshot-less first visits
  // prove nothing and leave it untouched; aborts prove nothing
  // about the scroll path itself. Since AH-2524 a visit with recent
  // GraphQL delivery and a closed gap also resets: under working
  // GraphQL capture the no-scroll shortcut is the design, so only
  // DOM-only or stale-GraphQL visits count as dead-scroll evidence.
  function deadScrollWarning(streak) {
    var z = Math.floor(Number(streak)) || 0;
    if (z < 2) return '';
    return 'Backfill scroll never engaged in ' + z + ' visits, check X layout change';
  }

  function evaluateDeadScrollHealth(input) {
    var o = input || {};
    var streak = Math.floor(Number(o.deadStreak)) || 0;
    if (streak < 0) streak = 0;
    var calm = function () { return { deadStreak: 0, warn: false, warning: '' }; };
    var keep = function () { return { deadStreak: streak, warn: streak >= 2, warning: deadScrollWarning(streak) }; };
    if (o.paused || !o.hadSnapshot) return keep();
    var outcome = backfillOutcome(o.outcome);
    if (outcome === 'aborted-rotation' || outcome === 'aborted-user' || outcome === 'aborted-paused' || outcome === 'rate-limited') return keep();
    // GraphQL-aware (AH-2524): recent GraphQL delivery with the
    // gap closed is the healthy no-scroll dig, not a dead scroll
    // path — reset even the shortcut pattern this counter exists
    // to catch under DOM-only capture. Paused visits kept above.
    if (graphqlBackfillHealthy(o)) return calm();
    var steps = Math.floor(Number(o.stepsDone)) || 0;
    if (steps < 0) steps = 0;
    var moved = Math.floor(Number(o.scrollMovedSteps)) || 0;
    if (moved < 0) moved = 0;
    var dead = false;
    if (steps > 0 && moved === 0) dead = true;
    if (outcome === 'gap-closed' && steps === 0 && !o.closeAnchored && Number(o.initialFreshCount) > 0) dead = true;
    if (!dead) return calm();
    streak += 1;
    return { deadStreak: streak, warn: streak >= 2, warning: deadScrollWarning(streak) };
  }

  function evaluateBackfillHealth(input) {
    var o = input || {};
    var streak = Math.floor(Number(o.zeroStreak)) || 0;
    if (streak < 0) streak = 0;
    if (o.paused) {
      return { zeroStreak: streak, warn: streak >= 2, warning: backfillHealthWarning(streak) };
    }
    // GraphQL-aware (AH-2524): recent GraphQL delivery with the
    // gap closed (or run to end of timeline) and nothing new is
    // the healthy state, not a layout break — reset the streak
    // instead of counting the visit. Paused visits kept above.
    if (graphqlBackfillHealthy(o)) {
      return { zeroStreak: 0, warn: false, warning: '' };
    }
    var outcome = backfillOutcome(o.outcome);
    var suspicious = !!(o.hadSnapshot && outcome && outcome !== 'gap-closed' &&
      outcome !== 'aborted-rotation' && outcome !== 'aborted-user' && outcome !== 'aborted-paused' &&
      outcome !== 'rate-limited' &&
      !(Number(o.newCount) > 0));
    if (!suspicious) return { zeroStreak: 0, warn: false, warning: '' };
    streak += 1;
    return { zeroStreak: streak, warn: streak >= 2, warning: backfillHealthWarning(streak) };
  }

  // ---- Capture-health self-test: chunk hole detection (AH-2603) ----
  // Reporting only: these pure helpers never change capture, dig,
  // rotation or queue behaviour. They read tweets the collector has
  // already captured (per chunk/query) plus the visit/diagnostic
  // evidence those visits already produced, find time windows where
  // a chunk captured nothing for at least CAPTURE_HOLE_THRESHOLD_MS,
  // and classify each window's likely cause:
  //   '429'        — X rate-limited the search GraphQL request in
  //                  the window (HTTP 429, rate-limited dig outcome,
  //                  or a rate-limit GraphQL error/stage);
  //   'pagination' — the dig ran but pagination stalled: no-more /
  //                  capped finishes, cursor failures/stalls, or
  //                  scroll steps that never moved the timeline;
  //   'idle'       — no failure evidence: the feed was quiet, the
  //                  tab was hidden/idle, or the chunk simply had
  //                  no visit in the window.
  // '429' outranks 'pagination' (a 429 error payload parses to zero
  // tweets by design, so pagination counters under a 429 prove
  // nothing about pagination), and 'pagination' outranks 'idle'.
  var CAPTURE_HOLE_THRESHOLD_MS = 5 * 60 * 1000;
  var CAPTURE_HOLE_CAUSES = ['429', 'pagination', 'idle'];

  function captureTimeMs(v) {
    if (v === null || v === undefined || v === '') return null;
    if (typeof v === 'number') {
      if (!isFinite(v) || v <= 0) return null;
      // Seconds-scale epochs (< year 33658 in ms terms) read as s.
      return v < 100000000000 ? Math.floor(v * 1000) : Math.floor(v);
    }
    var s = String(v).trim();
    if (!s) return null;
    if (/^\d+$/.test(s)) {
      var n = Number(s);
      if (!isFinite(n) || n <= 0) return null;
      return n < 100000000000 ? Math.floor(n * 1000) : Math.floor(n);
    }
    var ms = Date.parse(s);
    return isFinite(ms) && ms > 0 ? ms : null;
  }

  function tweetTimeMs(t) {
    if (!t || typeof t !== 'object') return captureTimeMs(t);
    var fields = [t.createdAtISO, t.createdAt, t.created_at, t.capturedAtISO, t.capturedAt, t.atMs, t.timeMs];
    for (var i = 0; i < fields.length; i++) {
      var ms = captureTimeMs(fields[i]);
      if (ms !== null) return ms;
    }
    return null;
  }

  function holeEvidenceText(e) {
    if (!e || typeof e !== 'object') return '';
    var parts = [];
    var push = function (v) { if (v !== null && v !== undefined && String(v) !== '') parts.push(String(v)); };
    push(e.backfillOutcome); push(e.outcome); push(e.cursorStopReason); push(e.stopReason);
    push(e.graphqlStage); push(e.stage); push(e.digMode);
    var errs = e.lastGraphqlErrors || e.graphqlErrors || e.errors;
    if (Array.isArray(errs)) { for (var i = 0; i < errs.length && i < 3; i++) push(errs[i]); }
    else if (errs) push(errs);
    if (e.lastGraphqlError) push(e.lastGraphqlError);
    return parts.join(' ');
  }

  function classifyHoleCause(evidence) {
    var e = evidence || {};
    var text = holeEvidenceText(e);
    var rateLimitedCount = Math.floor(Number(e.rateLimited)) || 0;
    if (rateLimitedCount < 0) rateLimitedCount = 0;
    var consecutive = Math.floor(Number(e.rateLimitConsecutive)) || 0;
    if (consecutive < 0) consecutive = 0;
    var httpStatus = Math.floor(Number(e.lastHttpStatus !== undefined ? e.lastHttpStatus : e.httpStatus)) || 0;
    var outcome = backfillOutcome(e.backfillOutcome || e.outcome || '');
    var cursorStop = String(e.cursorStopReason || e.stopReason || '');
    if (rateLimitedCount > 0 || consecutive > 0 || httpStatus === 429 ||
        outcome === 'rate-limited' || cursorStop === 'rate-limited' ||
        String(e.graphqlStage || e.stage || '') === 'rate-limited' ||
        /429|rate.?limit|too many requests/i.test(text)) {
      return { cause: '429', detail: 'X rate-limited the search request (HTTP 429) in this window; responses carried no tweets by design' };
    }
    var steps = Math.floor(Number(e.stepsDone)) || 0;
    if (steps < 0) steps = 0;
    var moved = Math.floor(Number(e.scrollMovedSteps)) || 0;
    if (moved < 0) moved = 0;
    var failures = Math.floor(Number(e.failures !== undefined ? e.failures : e.cursorFailures)) || 0;
    if (failures < 0) failures = 0;
    var pages = Math.floor(Number(e.pagesFetched)) || 0;
    if (pages < 0) pages = 0;
    if (outcome === 'no-more' || outcome === 'capped-tweets' || outcome === 'capped-time' ||
        cursorStop === 'failed' || cursorStop === 'cursor-stalled' || cursorStop === 'no-cursor' ||
        cursorStop === 'capped-pages' || cursorStop === 'capped-tweets' ||
        failures > 0 || (steps > 0 && moved === 0) ||
        /no-more|capped|cursor-stalled|pagination/i.test(text)) {
      return { cause: 'pagination', detail: 'dig ran but pagination stalled or capped before reaching the boundary in this window' };
    }
    return { cause: 'idle', detail: 'no rate-limit or pagination failure evidence; feed quiet or tab idle/hidden in this window' };
  }

  function evidenceForChunk(chunkKey, options) {
    var o = options || {};
    var merged = {};
    var apply = function (src) {
      if (!src || typeof src !== 'object') return;
      var keys = Object.keys(src);
      for (var i = 0; i < keys.length; i++) merged[keys[i]] = src[keys[i]];
    };
    apply(o.diagnostics);
    apply(o.evidence);
    if (o.evidenceByChunk && typeof o.evidenceByChunk === 'object') apply(o.evidenceByChunk[chunkKey]);
    if (o.chunkVisitState && typeof o.chunkVisitState === 'object') {
      var entry = o.chunkVisitState[chunkKey];
      if (entry && typeof entry === 'object') {
        var lb = entry.lastBackfill || {};
        if (merged.backfillOutcome === undefined && lb.outcome) merged.backfillOutcome = lb.outcome;
        if (merged.lastVisitAtMs === undefined && entry.lastVisitAtMs) merged.lastVisitAtMs = entry.lastVisitAtMs;
      }
    }
    if (o.visitsByChunk && typeof o.visitsByChunk === 'object') apply(o.visitsByChunk[chunkKey]);
    return merged;
  }

  // Detect holes in one flat tweet list (or a {chunkKey: tweets} map).
  // Tweets group by chunkStateKeyForQuery(query); each group's
  // created-time order defines the windows, so a hole window is
  // exactly [previous tweet time, next tweet time]. Tweets without a
  // parseable time are ignored for windowing but counted per chunk.
  function detectChunkHoles(tweets, options) {
    var o = options || {};
    var threshold = Math.floor(Number(o.thresholdMs)) || 0;
    if (threshold <= 0) threshold = CAPTURE_HOLE_THRESHOLD_MS;
    var groups = {};
    var order = [];
    var addTweet = function (t, forcedKey) {
      if (!t || typeof t !== 'object') return;
      var q = t.query !== undefined && t.query !== null ? String(t.query) : '';
      var key = forcedKey || (t.chunkKey ? String(t.chunkKey) : chunkStateKeyForQuery(q));
      if (!groups[key]) { groups[key] = { chunkKey: key, query: q, timed: [], untimed: 0 }; order.push(key); }
      if (q && !groups[key].query) groups[key].query = q;
      var ms = tweetTimeMs(t);
      if (ms === null) { groups[key].untimed += 1; return; }
      groups[key].timed.push({ ms: ms, id: t.id !== undefined && t.id !== null ? String(t.id) : null });
    };
    if (Array.isArray(tweets)) {
      for (var i = 0; i < tweets.length; i++) addTweet(tweets[i], null);
    } else if (tweets && typeof tweets === 'object') {
      var keys = Object.keys(tweets);
      for (var k = 0; k < keys.length; k++) {
        var list = tweets[keys[k]];
        if (!Array.isArray(list)) continue;
        for (var j = 0; j < list.length; j++) addTweet(list[j], keys[k]);
      }
    }
    var holes = [];
    for (var g = 0; g < order.length; g++) {
      var grp = groups[order[g]];
      grp.timed.sort(function (a, b) { return a.ms - b.ms; });
      var evidence = evidenceForChunk(grp.chunkKey, o);
      for (var w = 1; w < grp.timed.length; w++) {
        var duration = grp.timed[w].ms - grp.timed[w - 1].ms;
        if (duration < threshold) continue;
        var classified = classifyHoleCause(evidence);
        holes.push({
          chunkKey: grp.chunkKey,
          query: grp.query,
          startMs: grp.timed[w - 1].ms,
          endMs: grp.timed[w].ms,
          startISO: new Date(grp.timed[w - 1].ms).toISOString(),
          endISO: new Date(grp.timed[w].ms).toISOString(),
          durationMs: duration,
          durationSec: Math.round(duration / 1000),
          beforeId: grp.timed[w - 1].id,
          afterId: grp.timed[w].id,
          cause: classified.cause,
          causeDetail: classified.detail
        });
      }
    }
    holes.sort(function (a, b) { return (a.startMs - b.startMs) || (a.chunkKey < b.chunkKey ? -1 : (a.chunkKey > b.chunkKey ? 1 : 0)); });
    return holes;
  }

  function buildCaptureHealthReport(input) {
    var o = input || {};
    var tweets = Array.isArray(o.tweets) ? o.tweets : [];
    var threshold = Math.floor(Number(o.thresholdMs)) || 0;
    if (threshold <= 0) threshold = CAPTURE_HOLE_THRESHOLD_MS;
    var holes = detectChunkHoles(tweets, o);
    var byCause = { '429': 0, pagination: 0, idle: 0 };
    for (var i = 0; i < holes.length; i++) {
      if (byCause[holes[i].cause] === undefined) byCause[holes[i].cause] = 0;
      byCause[holes[i].cause] += 1;
    }
    var chunkMap = {};
    var chunkOrder = [];
    for (var t = 0; t < tweets.length; t++) {
      var tw = tweets[t];
      if (!tw || typeof tw !== 'object') continue;
      var q = tw.query !== undefined && tw.query !== null ? String(tw.query) : '';
      var key = tw.chunkKey ? String(tw.chunkKey) : chunkStateKeyForQuery(q);
      if (!chunkMap[key]) { chunkMap[key] = { chunkKey: key, query: q, tweetCount: 0, holeCount: 0, maxHoleMs: 0, firstMs: null, lastMs: null }; chunkOrder.push(key); }
      var c = chunkMap[key];
      c.tweetCount += 1;
      var ms = tweetTimeMs(tw);
      if (ms !== null) {
        if (c.firstMs === null || ms < c.firstMs) c.firstMs = ms;
        if (c.lastMs === null || ms > c.lastMs) c.lastMs = ms;
      }
    }
    if (o.chunkVisitState && typeof o.chunkVisitState === 'object') {
      var visitKeys = Object.keys(o.chunkVisitState);
      for (var v = 0; v < visitKeys.length; v++) {
        if (!chunkMap[visitKeys[v]]) {
          chunkMap[visitKeys[v]] = { chunkKey: visitKeys[v], query: '', tweetCount: 0, holeCount: 0, maxHoleMs: 0, firstMs: null, lastMs: null };
          chunkOrder.push(visitKeys[v]);
        }
      }
    }
    for (var h = 0; h < holes.length; h++) {
      var hc = chunkMap[holes[h].chunkKey];
      if (hc) {
        hc.holeCount += 1;
        if (holes[h].durationMs > hc.maxHoleMs) hc.maxHoleMs = holes[h].durationMs;
      }
    }
    var chunks = chunkOrder.map(function (key) {
      var cc = chunkMap[key];
      return {
        chunkKey: cc.chunkKey, query: cc.query,
        tweetCount: cc.tweetCount, holeCount: cc.holeCount, maxHoleMs: cc.maxHoleMs,
        firstISO: cc.firstMs !== null ? new Date(cc.firstMs).toISOString() : null,
        lastISO: cc.lastMs !== null ? new Date(cc.lastMs).toISOString() : null
      };
    });
    chunks.sort(function (a, b) { return a.chunkKey < b.chunkKey ? -1 : (a.chunkKey > b.chunkKey ? 1 : 0); });
    var actionable = 0;
    for (var a = 0; a < holes.length; a++) if (holes[a].cause !== 'idle') actionable += 1;
    var nowMs = captureTimeMs(o.nowMs) || Date.now();
    return {
      generatedAtISO: new Date(nowMs).toISOString(),
      thresholdMs: threshold,
      tweetCount: tweets.length,
      chunkCount: chunks.length,
      holeCount: holes.length,
      actionableHoleCount: actionable,
      healthy: actionable === 0,
      byCause: byCause,
      holes: holes,
      chunks: chunks
    };
  }

  function formatCaptureHealthReport(report) {
    var r = report || {};
    var holes = Array.isArray(r.holes) ? r.holes : [];
    var thresholdSec = Math.round((Number(r.thresholdMs) || CAPTURE_HOLE_THRESHOLD_MS) / 1000);
    if (!holes.length) {
      return 'capture-health: ok — no holes ≥' + thresholdSec + 's in ' +
        (Math.floor(Number(r.tweetCount)) || 0) + ' tweets across ' +
        (Math.floor(Number(r.chunkCount)) || 0) + ' chunks';
    }
    var lines = ['capture-health: ' + holes.length + ' hole(s) ≥' + thresholdSec + 's (' +
      (Math.floor(Number(r.actionableHoleCount)) || 0) + ' actionable) in ' +
      (Math.floor(Number(r.tweetCount)) || 0) + ' tweets across ' +
      (Math.floor(Number(r.chunkCount)) || 0) + ' chunks'];
    for (var i = 0; i < holes.length; i++) {
      var h = holes[i];
      lines.push('hole chunk=' + h.chunkKey + ' ' + h.startISO + ' → ' + h.endISO +
        ' (' + h.durationSec + 's, cause=' + h.cause + ')');
    }
    return lines.join('\n');
  }

  // Self-test on synthetic patterns only (no live data): continuous
  // capture stays clean, the known 9-minute window is found exactly,
  // sub-threshold gaps stay clean, and each cause classifies. The
  // browser never calls this on the capture path; tests and the
  // Download JSON report use it to prove the detector itself.
  function runCaptureHealthSelfTest() {
    var base = Date.UTC(2026, 11, 17, 21, 0, 0);
    var mk = function (offsetSec, query, id) {
      var ms = base + offsetSec * 1000;
      return { id: String(id), query: query, createdAtISO: new Date(ms).toISOString(), capturedAtISO: new Date(ms).toISOString() };
    };
    var checks = [];
    var check = function (name, passed, detail) { checks.push({ name: name, passed: !!passed, detail: String(detail || '') }); };
    var continuous = [];
    for (var i = 0; i < 10; i++) continuous.push(mk(i * 60, '$CBRS OR $NBIS', 1000 + i));
    var cleanHoles = detectChunkHoles(continuous, {});
    check('continuous-no-hole', cleanHoles.length === 0, 'expected 0 holes, got ' + cleanHoles.length);
    // Known 9-minute hole: dense capture, 540s silence, dense again.
    var holed = [];
    var offsets = [0, 60, 120, 180, 720, 780, 840];
    for (var j = 0; j < offsets.length; j++) holed.push(mk(offsets[j], '$CBRS OR $NBIS', 2000 + j));
    var found = detectChunkHoles(holed, {});
    var nineMin = found.length === 1 && found[0].durationMs === 540000 &&
      found[0].startMs === base + 180000 && found[0].endMs === base + 720000;
    check('nine-minute-hole-window', nineMin,
      found.length ? ('window ' + found[0].startISO + ' → ' + found[0].endISO + ' (' + found[0].durationSec + 's)') : 'no hole found');
    var sub = [mk(0, '$CBRS OR $NBIS', 3001), mk(240, '$CBRS OR $NBIS', 3002), mk(300, '$CBRS OR $NBIS', 3003)];
    check('sub-threshold-gap-clean', detectChunkHoles(sub, {}).length === 0, '240s gap stays under the 300s threshold');
    var with429 = detectChunkHoles(holed, { evidenceByChunk: { 'CBRS+NBIS': { rateLimited: 2, lastHttpStatus: 429 } } });
    check('cause-429', with429.length === 1 && with429[0].cause === '429', 'got ' + (with429[0] ? with429[0].cause : 'none'));
    var withPag = detectChunkHoles(holed, { evidenceByChunk: { 'CBRS+NBIS': { backfillOutcome: 'no-more', stepsDone: 4, scrollMovedSteps: 4 } } });
    check('cause-pagination', withPag.length === 1 && withPag[0].cause === 'pagination', 'got ' + (withPag[0] ? withPag[0].cause : 'none'));
    var withIdle = detectChunkHoles(holed, {});
    check('cause-idle', withIdle.length === 1 && withIdle[0].cause === 'idle', 'got ' + (withIdle[0] ? withIdle[0].cause : 'none'));
    var passedCount = 0;
    for (var c = 0; c < checks.length; c++) if (checks[c].passed) passedCount += 1;
    return { passed: passedCount === checks.length, total: checks.length, passedCount: passedCount, checks: checks };
  }

  // ================= PARSER END =================

  // ================= BROWSER SECTION =================
  // Runs only in the page. No X UI is ever clicked and nothing is ever
  // POSTed to x.com: the script only reads GraphQL responses the page
  // itself requested, plus rendered articles. The only outbound POST is
  // to the configured collector URL.

  var STORE_PREFIX = 'xfc_';

  function gmGet(key, fallback) {
    try {
      if (typeof GM_getValue === 'function') {
        var v = GM_getValue(STORE_PREFIX + key, undefined);
        return v === undefined ? fallback : v;
      }
    } catch (e) { /* fall through to localStorage */ }
    try {
      var raw = localStorage.getItem(STORE_PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }

  function gmSet(key, value) {
    try {
      if (typeof GM_setValue === 'function') { GM_setValue(STORE_PREFIX + key, value); return; }
    } catch (e) { /* fall through */ }
    try { localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value)); } catch (e) { /* storage full or blocked */ }
  }

  var settings = {
    collectorUrl: gmGet('collectorUrl', DEFAULT_COLLECTOR_URL),
    queriesUrl: gmGet('queriesUrl', DEFAULT_QUERIES_URL),
    queries: gmGet('queries', DEFAULT_QUERIES.slice()),
    paused: gmGet('paused', false),
    collapsed: gmGet('collapsed', false),
    autoRefresh: gmGet('autoRefresh', true),
    refreshIntervalMin: normalizeRefreshIntervalMin(gmGet('refreshIntervalMin', DEFAULT_REFRESH_INTERVAL_MIN)),
    detailsOpen: gmGet('detailsOpen', false)
  };

  var state = {
    seen: new Set(),
    captured: [],
    sentCount: 0,
    queue: [],
    failures: 0,
    lastCaptureAt: null,
    lastCaptureAtMs: null,
    lastCaptureSource: null,
    collectorStatus: 'idle',
    flushTimer: null,
    domTimer: null,
    refreshTimer: null,
    nextReloadAt: null,
    lastReloadAt: null,
    lastTickAtMs: null,
    timerDiagLog: [],
    hiddenSinceAt: null,
    stopped: false,
    reloadPending: false,
    lastRefreshLog: '',
    queriesFetchedAtMs: null,
    queriesStale: true,
    queriesSource: null,
    queriesGeneratedAt: null,
    queriesTickerCount: 0,
    chunkIndex: 0,
    pendingNavigate: false,
    navigating: false,
    navStartedAt: null,
    lastRotationAttempt: null,
    expectedChunk: null,
    queriesTimer: null,
    rotationJournal: [],
    landedState: null,
    zeroCaptureStreak: 0,
    latestVersion: null,
    versionTimer: null,
    chunkVisitState: {},
    chunkVisitDirty: false,
    backfillZeroStreak: 0,
    backfillDeadStreak: 0,
    graphqlZeroStreak: 0,
    capturedThisLoadIds: new Set(),
    // Per-capture-session dedupe report accumulator (AH-2692): data
    // only, surfaced in Download JSON, the collector payload and the
    // console log — never in the panel.
    dedupeSession: emptyDedupeSession(),
    capturedBySource: { graphql: 0, dom: 0 },
    graphqlStage: '',
    graphqlStats: { responses: 0, tweets: 0, empty: 0, parseFailures: 0, lastAtMs: null, requests: 0, hookInstalled: false, hookMethod: null, lastUrl: '', searchResponses: 0, operationsSeen: {}, lastDataKeys: [], ssrPayloads: 0, lastSearchUrl: '', lastGraphqlHeaders: null, searchEntries: 0, searchShape: null, rateLimited: 0, lastHttpStatus: null, lastGraphqlErrors: [], rateLimitedAtMs: null },
    // Rate-limit backoff horizon (AH-2332 v0.3.21): while now <
    // this, the dig does not start/continue/restart and rotation
    // defers at the reload gate. Persisted across reloads below.
    rateLimitedUntilMs: null,
    // Consecutive 429 count driving the backoff ladder (AH-2332
    // v0.3.22): persisted across rotation reloads so the ladder
    // escalates per incident, not per load; reset only on a
    // successful search-timeline response (see noteRateLimitSignal).
    rateLimitConsecutive: 0,
    // X error-state recovery attempts (persisted: a reload resets
    // memory but must not reset the backoff ladder).
    timelineErrorAttempts: 0,
    timelineErrorLastAttemptAtMs: null,
    // AH-2328 v0.3.18: last search request X itself made (cursor-dig
    // template), newest bottom cursor seen, widest tick gap this load.
    searchRequestTemplate: null,
    lastBottomCursor: null,
    maxTickGapThisLoadMs: null,
    backfill: {
      status: 'idle',
      phase: 'initial',
      running: false,
      started: false,
      snapshotReady: false,
      chunkKey: '',
      snapshot: new Set(),
      snapshotSize: 0,
      hadSnapshot: false,
      snapshotNewestId: null,
      boundaryId: null,
      closingIds: null,
      deepestScrollId: null,
      deepestAtLastStep: null,
      awaitingRender: false,
      renderWaitStartMs: null,
      deepestAtStepStart: null,
      countAtStepStart: 0,
      restartedThisVisit: false,
      restartCount: 0,
      visitDigStartAtMs: null,
      visitPositionsSaved: false,
      scrollerSwitched: false,
      initialGapClosed: false,
      gapHit: false,
      coveredIds: new Set(),
      initialFreshCount: 0,
      closeAnchored: false,
      scrollMovedSteps: 0,
      scrollFailures: 0,
      userScrolled: false,
      newCount: 0,
      activeMs: 0,
      noProgressSteps: 0,
      countAtLastStep: 0,
      stepsDone: 0,
      lastStepAtMs: null,
      lastWait: false,
      startAtMs: null,
      outcome: null,
      timer: null,
      startTimer: null,
      scrollerEl: null,
      savedWindowY: 0,
      savedContainerTop: 0,
      scrolledWindow: false,
      scrolledContainer: false,
      listenersOn: false
    }
  };

  // Restore the last server query config (AH-2168). It stays flagged
  // stale until the first successful fetch this session; the initial
  // DEFAULT_QUERIES fallback applies only when nothing was ever saved.
  try {
    var savedServerQueries = gmGet('serverQueries', null);
    var restoredConfig = parseSearchQueryConfig(savedServerQueries && savedServerQueries.config);
    if (restoredConfig && restoredConfig.chunks.length) {
      settings.queries = restoredConfig.chunks.slice();
      gmSet('queries', settings.queries);
      state.queriesFetchedAtMs = savedServerQueries.fetchedAtMs || null;
      state.queriesSource = restoredConfig.source;
      state.queriesGeneratedAt = restoredConfig.generatedAt;
      state.queriesTickerCount = tickerCountOf(restoredConfig);
      state.chunkIndex = Number(gmGet('chunkIndex', 0)) || 0;
    }
  } catch (e) { /* default queries stand */ }

  // Restore the last rotation attempt + expected chunk (AH-2277) so the
  // panel row and the post-navigation self-check survive the reload.
  try {
    state.lastRotationAttempt = gmGet('lastRotationAttempt', null);
    state.expectedChunk = gmGet('expectedChunk', null);
  } catch (e) { /* no attempt recorded yet */ }

  // Restore AH-2288 robustness state: rotation journal (last 3), the
  // landed-chunk streaks behind stall detection, the zero-capture
  // streak, and the last fetched script version (shown immediately,
  // refreshed hourly in the background).
  try {
    state.rotationJournal = sanitizeRotationJournal(gmGet('rotationJournal', []));
    var savedLanded = gmGet('landedState', null);
    if (savedLanded && typeof savedLanded === 'object') state.landedState = savedLanded;
    var savedZero = Math.floor(Number(gmGet('zeroCaptureStreak', 0))) || 0;
    state.zeroCaptureStreak = savedZero > 0 ? savedZero : 0;
    var savedLatest = String(gmGet('latestScriptVersion', '') || '');
    if (/^[0-9]+(?:\.[0-9]+)*$/.test(savedLatest)) state.latestVersion = savedLatest;
  } catch (e) { /* fresh robustness state */ }

  // Restore per-chunk visit state + backfill health streak (AH-2289).
  // The snapshot for this load is frozen lazily from this map (see
  // ensureBackfillSnapshot) so early GraphQL captures cannot race it.
  try {
    state.chunkVisitState = sanitizeChunkVisitState(gmGet('chunkVisitState', {}));
    var savedBfZero = Math.floor(Number(gmGet('backfillZeroStreak', 0))) || 0;
    state.backfillZeroStreak = savedBfZero > 0 ? savedBfZero : 0;
    var savedDead = Math.floor(Number(gmGet('backfillDeadStreak', 0))) || 0;
    state.backfillDeadStreak = savedDead > 0 ? savedDead : 0;
    var savedGqlZero = Math.floor(Number(gmGet('graphqlZeroStreak', 0))) || 0;
    state.graphqlZeroStreak = savedGqlZero > 0 ? savedGqlZero : 0;
    var savedGqlStage = String(gmGet('graphqlStage', '') || '');
    state.graphqlStage = (savedGqlStage === 'interception' || savedGqlStage === 'parsing' || savedGqlStage === 'delivery' || savedGqlStage === 'rate-limited') ? savedGqlStage : '';
    var savedRlUntil = Math.floor(Number(gmGet('rateLimitedUntilMs', 0))) || 0;
    state.rateLimitedUntilMs = savedRlUntil > Date.now() ? savedRlUntil : null;
    var savedRlConsec = Math.floor(Number(gmGet('rateLimitConsecutive', 0))) || 0;
    state.rateLimitConsecutive = savedRlConsec > 0 ? savedRlConsec : 0;
    var savedErrAttempts = Math.floor(Number(gmGet('timelineErrorAttempts', 0))) || 0;
    state.timelineErrorAttempts = savedErrAttempts > 0 ? savedErrAttempts : 0;
    var savedErrAt = Math.floor(Number(gmGet('timelineErrorLastAttemptAtMs', 0))) || 0;
    state.timelineErrorLastAttemptAtMs = savedErrAt > 0 ? savedErrAt : null;
  } catch (e) { state.chunkVisitState = {}; }

  // Restore the unsent queue so a reload never silently loses tweets.
  try {
    var savedQueue = gmGet('queue', []);
    if (Array.isArray(savedQueue)) {
      state.queue = savedQueue.filter(function (t) { return t && t.id; });
      for (var qi = 0; qi < state.queue.length; qi++) state.seen.add(state.queue[qi].id);
    }
  } catch (e) { state.queue = []; }

  // Restore persisted dedupe seen ids (AH-2692) so replaying an
  // already-sent chunk after a reload still inserts zero duplicates.
  // Bounded by DEDUPE_SEEN_MAX; chunk snapshots seed the same set.
  try {
    var savedDedupeSeen = sanitizeDedupeSeenIds(gmGet('dedupeSeenIds', []));
    for (var di = 0; di < savedDedupeSeen.length; di++) state.seen.add(savedDedupeSeen[di]);
  } catch (e) { /* fresh seen set stands */ }

  function persistDedupeSeen() {
    try { gmSet('dedupeSeenIds', sanitizeDedupeSeenIds(Array.from(state.seen))); } catch (e) { /* best-effort */ }
  }

  // Restore auto-refresh clocks so they survive reloads: a hidden reload
  // every interval must not reset the 6-hour hidden clock, and the panel
  // shows the previous reload after the page comes back.
  try {
    state.lastReloadAt = gmGet('lastReloadAt', null);
    state.lastTickAtMs = gmGet('lastTickAtMs', null);
    state.timerDiagLog = sanitizeTimerDiagLog(gmGet('timerDiagLog', []));
    state.lastCaptureAtMs = gmGet('lastCaptureAtMs', null);
    var savedHiddenSince = gmGet('hiddenSinceAt', null);
    if (document.visibilityState === 'hidden' && savedHiddenSince) {
      state.hiddenSinceAt = savedHiddenSince;
    } else if (savedHiddenSince) {
      state.hiddenSinceAt = null;
      gmSet('hiddenSinceAt', null);
    }
    if (state.hiddenSinceAt && shouldStopAfterHidden(Date.now(), state.hiddenSinceAt, state.lastCaptureAtMs)) {
      state.stopped = true;
    }
  } catch (e) { /* fresh clocks */ }

  function persistQueue() {
    gmSet('queue', state.queue);
  }

  function currentQuery() {
    return currentQueryFromSearch(window.location.search);
  }

  function queryIsWatched(q) {
    return queryIsWatchedPure(q, settings.queries || []);
  }

  // ================= SERVER QUERIES (AH-2168) =================
  // Fetch on load and every 15 minutes. Failure never clears the query
  // list: the last known chunks stay active, flagged stale in the panel
  // with their fetched time. A changed config flushes the queue first,
  // then navigates to the next chunk in rotation; queued tweets and
  // deduped ids survive the navigation (queue persisted, seen restored).

  // Persisted rotation position, validated against the chunk count.
  // This is the fallback base when the page query matches no chunk:
  // rotation advances from here instead of plain-reloading (AH-2274).
  function persistedChunkIndex() {
    var count = (settings.queries || []).length;
    var saved = Math.floor(Number(state.chunkIndex) || 0);
    return (count > 0 && saved >= 0 && saved < count) ? saved : 0;
  }

  function currentChunkIndex() {
    var idx = chunkIndexForQuery(currentQuery(), settings.queries);
    if (idx >= 0) return idx;
    return persistedChunkIndex();
  }

  function flushAllBeforeNavigate(roundsLeft) {
    var rounds = (typeof roundsLeft === 'number') ? roundsLeft : 12;
    if (settings.paused || !state.queue.length || rounds <= 0) return Promise.resolve();
    var batch = state.queue.slice(0, MAX_BATCH);
    var ids = batch.map(function (t) { return t.id; });
    var sendP;
    try { sendP = sendBatch(batch); } catch (e) { return Promise.resolve(); }
    var waitP = new Promise(function (resolve) { setTimeout(resolve, 3000); });
    return Promise.race([sendP, waitP]).then(function (result) {
      if (result && result.ok) {
        state.queue = ackSent(state.queue, ids);
        state.sentCount += ids.length;
        state.failures = 0;
        state.collectorStatus = 'ok';
        persistQueue();
        log('pre-navigation flush sent', ids.length, 'tweets to collector');
        return flushAllBeforeNavigate(rounds - 1);
      }
      log('pre-navigation flush did not complete; queue kept:', state.queue.length);
      return undefined;
    }).catch(function () {
      log('pre-navigation flush error; queue kept:', state.queue.length);
    });
  }

  // The real page window (AH-2277): Tampermonkey sandbox
  // window.location.href silently does not navigate the page — the
  // same reason fetch/XHR patching targets unsafeWindow. Navigation
  // and reload go through unsafeWindow with a window fallback.
  function pageWindow() {
    try { if (typeof unsafeWindow !== 'undefined' && unsafeWindow) return unsafeWindow; } catch (e) { /* window fallback */ }
    return window;
  }

  // Persist one rotation attempt BEFORE navigating (AH-2277): the
  // record (from chunk, next chunk, target URL, timestamp, where)
  // survives the reload, drives the panel row, and its nextIndex
  // becomes the expected chunk for the post-navigation self-check.
  function persistRotationAttempt(attempt) {
    if (!attempt) return;
    state.lastRotationAttempt = attempt;
    gmSet('lastRotationAttempt', attempt);
    // Rotation journal (AH-2288): last 3 attempts with outcomes,
    // persisted alongside so a stall pattern survives the reload and
    // is visible in the panel details without DevTools.
    state.rotationJournal = appendRotationJournal(
      state.rotationJournal, buildRotationJournalEntry(attempt, 'pending'));
    gmSet('rotationJournal', state.rotationJournal);
    state.expectedChunk = {
      index: attempt.nextIndex,
      retries: attempt.retries || 0,
      targetUrl: attempt.targetUrl,
      atMs: attempt.atMs,
      fromIndex: attempt.fromIndex,
      where: attempt.where
    };
    gmSet('expectedChunk', state.expectedChunk);
    log('rotation attempt persisted:', formatRotationAttempt(attempt, (settings.queries || []).length), attempt.targetUrl);
    updatePanel();
  }

  function clearExpectedChunk() {
    state.expectedChunk = null;
    gmSet('expectedChunk', null);
  }

  var postNavTimer = null;
  function schedulePostNavCheck(delayMs) {
    if (postNavTimer) clearTimeout(postNavTimer);
    postNavTimer = setTimeout(function () {
      postNavTimer = null;
      checkPostNavigation('scheduled');
    }, (typeof delayMs === 'number') ? delayMs : 2500);
  }

  // Post-navigation self-check (AH-2277): if the GM-stored expected
  // chunk differs from the chunk this page actually matched, the
  // navigation did not land — re-navigate to the expected chunk (max
  // MAX_POSTNAV_RETRIES per cycle) and log it. A match clears the
  // expectation and resets retries. Typing/composer defers without
  // consuming a retry.
  function checkPostNavigation(where) {
    var exp = state.expectedChunk || gmGet('expectedChunk', null);
    if (!exp || !(Number(exp.index) >= 0)) return;
    var chunks = settings.queries || [];
    if (exp.index >= chunks.length) {
      log('post-navigation check (' + where + '): expected chunk ' + (exp.index + 1) + ' no longer exists (only ' + chunks.length + ' chunks); clearing expectation');
      clearExpectedChunk();
      return;
    }
    if (isUserTyping() || isComposerOrModalOpen()) {
      log('post-navigation check deferred (typing or composer open)');
      schedulePostNavCheck(30000);
      return;
    }
    var matched = chunkIndexForQuery(currentQuery(), chunks);
    var decision = decidePostNavCheck(exp.index, matched, exp.retries || 0);
    if (decision.action === 'clear') {
      clearExpectedChunk();
      if (decision.landed) {
        state.rotationJournal = updateLatestRotationOutcome(state.rotationJournal, 'landed');
        gmSet('rotationJournal', state.rotationJournal);
        log('post-navigation check OK: landed on expected chunk', exp.index + 1 + '/' + chunks.length, '(' + where + ')');
        setRefreshLog('Rotation landed on chunk ' + (exp.index + 1) + '/' + chunks.length + ' (' + where + ')');
      }
      updatePanel();
      return;
    }
    if (decision.action === 'giveup') {
      state.rotationJournal = updateLatestRotationOutcome(state.rotationJournal, 'gave-up');
      gmSet('rotationJournal', state.rotationJournal);
      log('post-navigation check FAILED: expected chunk', exp.index + 1 + '/' + chunks.length,
        'but page matched', matched >= 0 ? (matched + 1 + '/' + chunks.length) : 'no chunk',
        '(' + currentQuery() + '); exhausted ' + MAX_POSTNAV_RETRIES + ' retries, giving up');
      setRefreshLog('Rotation did not land on chunk ' + (exp.index + 1) + '/' + chunks.length + ' after ' + MAX_POSTNAV_RETRIES + ' retries; see last rotation row');
      clearExpectedChunk();
      updatePanel();
      return;
    }
    log('post-navigation check (' + where + '): expected chunk', exp.index + 1 + '/' + chunks.length,
      'but page matched', matched >= 0 ? (matched + 1 + '/' + chunks.length) : 'no chunk',
      '(' + currentQuery() + '); re-navigating to expected chunk, retry ' + decision.retries + '/' + MAX_POSTNAV_RETRIES);
    setRefreshLog('Landed on wrong chunk; re-navigating to expected chunk ' + (exp.index + 1) + '/' + chunks.length + ' (retry ' + decision.retries + '/' + MAX_POSTNAV_RETRIES + ')');
    navigateToQuery(chunks[exp.index], 'post-navigation self-check retry ' + decision.retries,
      { fromIndex: matched >= 0 ? matched : exp.fromIndex, nextIndex: exp.index, retries: decision.retries });
    // If the re-navigation is an SPA pushState with no page load, the
    // landed page never re-runs this check on its own: re-check here.
    setTimeout(function () { checkPostNavigation('retry-recheck'); }, 10000);
  }

  // ---- Stall detection on load (AH-2288) ----
  // Records where this load landed against the persisted streaks. A
  // stall (2 landings on the same chunk, or 2 unmatched landings)
  // warns in the panel and attempts recovery: navigate via the page
  // window (navigateToQuery) to the expected/next chunk. When the
  // post-navigation retries are already exhausted it logs "still
  // stuck" instead of looping, and the next auto-refresh retries.
  function recordLandedOnLoad() {
    var chunks = settings.queries || [];
    if (!chunks.length) return;
    // A navigation initiated moments ago in this same page (SPA
    // pushState, no reload) must not double-count the landing.
    if (state.navigating) return;
    var matched = chunkIndexForQuery(currentQuery(), chunks);
    var persisted = persistedChunkIndex();
    var outcome = evaluateRotationOutcome(state.landedState, matched, chunks.length, persisted);
    state.landedState = {
      lastLandedIndex: outcome.lastLandedIndex,
      consecutiveSame: outcome.consecutiveSame,
      consecutiveUnmatched: outcome.consecutiveUnmatched
    };
    gmSet('landedState', state.landedState);
    var exp = state.expectedChunk || gmGet('expectedChunk', null);
    var landedOnExpected = !!(exp && Number(exp.index) >= 0 && matched === Math.floor(Number(exp.index)));
    if (!landedOnExpected && state.rotationJournal.length) {
      var journalOutcomeNow = outcome.stalled ? 'stalled' : (matched < 0 ? 'unmatched' : null);
      if (journalOutcomeNow) {
        state.rotationJournal = updateLatestRotationOutcome(state.rotationJournal, journalOutcomeNow);
        gmSet('rotationJournal', state.rotationJournal);
      }
    }
    if (!outcome.stalled) { updatePanel(); return; }
    log('rotation stall detected:', outcome.warning);
    setRefreshLog(outcome.warning + '; attempting recovery');
    var decision = decideStallRecovery({
      landed: state.landedState,
      matchedIndex: matched,
      expectedIndex: (exp && Number(exp.index) >= 0) ? exp.index : null,
      expectedRetries: exp ? (exp.retries || 0) : 0,
      chunkCount: chunks.length,
      persistedIndex: persisted,
      typing: isUserTyping(),
      composerOpen: isComposerOrModalOpen()
    });
    if (decision.action === 'navigate' && chunks[decision.targetIndex]) {
      log('rotation stall recovery: navigating to chunk', decision.targetIndex + 1 + '/' + chunks.length);
      navigateToQuery(chunks[decision.targetIndex], 'stall recovery', {
        fromIndex: matched >= 0 ? matched : persisted,
        nextIndex: decision.targetIndex,
        retries: exp ? Math.floor(Number(exp.retries)) || 0 : 0
      });
    } else if (decision.action === 'log-stuck') {
      log('rotation stall: still stuck — recovery exhausted (expected chunk ' +
        (decision.targetIndex + 1) + '/' + chunks.length + '), next auto-refresh will retry; warning stays in panel');
    } else if (decision.action === 'defer') {
      log('rotation stall recovery deferred (typing or composer open); warning stays in panel');
    }
    updatePanel();
  }

  // ---- Stale-version check (AH-2288) ----
  // On load and hourly: fetch only the first bytes of the raw script
  // (Range request; parser also slices defensively) and compare its
  // @version with the running one. Fire-and-forget: failures are
  // logged and ignored, capture is never blocked or delayed.
  function checkForUpdate() {
    var done = function (ok, text) {
      if (!ok) { log('update check failed (ignored; capture unaffected)'); return; }
      var latest = parseScriptVersion(text);
      if (!latest) { log('update check: no @version in script header (ignored)'); return; }
      state.latestVersion = latest;
      gmSet('latestScriptVersion', latest);
      if (isNewerVersion(latest, SCRIPT_VERSION)) {
        log('update check:', describeUpdateWarning(SCRIPT_VERSION, latest));
      }
      updatePanel();
    };
    try {
      if (typeof GM_xmlhttpRequest === 'function') {
        GM_xmlhttpRequest({
          method: 'GET',
          url: SCRIPT_UPDATE_URL,
          headers: { 'Range': 'bytes=0-' + (VERSION_HEADER_BYTES - 1) },
          timeout: 10000,
          onload: function (resp) { done(resp.status >= 200 && resp.status < 300, resp.responseText || ''); },
          onerror: function () { done(false, ''); },
          ontimeout: function () { done(false, ''); }
        });
        return;
      }
    } catch (e) { /* fall through to fetch */ }
    try {
      fetch(SCRIPT_UPDATE_URL, { headers: { 'Range': 'bytes=0-' + (VERSION_HEADER_BYTES - 1) } })
        .then(function (resp) { return resp.text().then(function (text) { done(resp.ok, text); }); })
        .catch(function () { done(false, ''); });
    } catch (e) { done(false, ''); }
  }

  function navigateToQuery(query, where, rotation) {
    if (state.navigating) return;
    var target = buildSearchUrl(query);
    var rot = rotation || {};
    var nextIdx = Math.floor(Number(rot.nextIndex));
    if (!(nextIdx >= 0)) {
      var byQuery = chunkIndexForQuery(query, settings.queries || []);
      nextIdx = byQuery >= 0 ? byQuery : currentChunkIndex();
    }
    var fromIdx = Math.floor(Number(rot.fromIndex));
    if (!(fromIdx >= 0)) fromIdx = currentChunkIndex();
    // Record the attempt BEFORE navigating so it survives the reload
    // and is visible in the panel even when the console clears.
    persistRotationAttempt(buildRotationAttempt({
      fromIndex: fromIdx,
      nextIndex: nextIdx,
      targetUrl: target,
      where: where,
      nowMs: Date.now(),
      retries: Math.floor(Number(rot.retries)) || 0
    }));
    var currentHref = '';
    try { currentHref = pageWindow().location.href || window.location.href; } catch (e) { currentHref = ''; }
    if (urlsEquivalentForNavigation(currentHref, target)) {
      // Already on the target chunk: skip the navigation instead of
      // setting navigating on a no-op, and re-arm the next deadline
      // (no page load will do it) so the cadence keeps running.
      log('navigation skipped: target equals current URL (already on chunk', nextIdx + 1 + '):', target);
      setRefreshLog('Already on chunk ' + (nextIdx + 1) + '/' + (settings.queries || []).length + '; navigation skipped (' + where + ')');
      clearExpectedChunk();
      state.navigating = false;
      state.reloadPending = false;
      state.navStartedAt = null;
      if (settings.autoRefresh) {
        state.nextReloadAt = computeNextReloadAt(Date.now(), settings.refreshIntervalMin, isHiddenDoc(), Math.random);
      }
      updatePanel();
      return;
    }
    state.navigating = true;
    state.navStartedAt = Date.now();
    log('navigating to server query (' + where + '):', query, '->', target);
    setRefreshLog('Switching search query (' + where + '); flushing queue first');
    persistQueue();
    persistChunkVisitStateIfDirty();
    flushAllBeforeNavigate().then(function () {
      try {
        pageWindow().location.href = target;
      } catch (e) {
        try { window.location.href = target; } catch (e2) {
          state.navigating = false;
          state.navStartedAt = null;
          log('navigation failed:', e2);
        }
      }
    });
  }

  function applyServerQueries(config) {
    var fetchedAtMs = Date.now();
    var changed = !queriesEqual(settings.queries, config.chunks);
    var previousQueries = (settings.queries || []).slice();
    settings.queries = config.chunks.slice();
    gmSet('queries', settings.queries);
    state.queriesFetchedAtMs = fetchedAtMs;
    state.queriesStale = !!config.stale;
    state.queriesSource = config.source;
    state.queriesGeneratedAt = config.generatedAt;
    state.queriesTickerCount = tickerCountOf(config);
    if (state.chunkIndex >= settings.queries.length) state.chunkIndex = 0;
    gmSet('chunkIndex', state.chunkIndex);
    gmSet('serverQueries', { config: config, fetchedAtMs: fetchedAtMs });
    log('server queries fetched:', config.chunks.length, 'chunk(s),',
      state.queriesTickerCount, 'tickers, generated', config.generatedAt || '-',
      config.stale ? '(server stale)' : '', changed ? '(changed)' : '');
    updatePanel();
    if (!changed) return;
    // Regrouped chunks renumber what "same chunk" means (AH-2288):
    // reset the landed streaks so a server regroup is never reported
    // as a rotation stall. The next landing re-baselines the streak.
    state.landedState = null;
    gmSet('landedState', null);
    // AH-2324: purge per-chunk backfill state for ticker sets the new
    // composition no longer contains, so a stale boundary/snapshot
    // from an earlier composition can never fire a verdict later.
    var prunedState = pruneChunkVisitStateForChunks(state.chunkVisitState, settings.queries);
    if (Object.keys(prunedState).length !== Object.keys(state.chunkVisitState || {}).length) {
      log('query config changed: purged per-chunk backfill state for ticker sets no longer configured');
    }
    state.chunkVisitState = prunedState;
    state.chunkVisitDirty = true;
    persistChunkVisitState();
    // Navigate only when this tab is watching an old or new chunk; a
    // hand-typed different search is never hijacked. Typing/composer
    // defer until the refresh tick sees the gate clear.
    var pageQuery = currentQuery();
    var watching = queryIsWatchedPure(pageQuery, previousQueries) ||
      queryIsWatchedPure(pageQuery, settings.queries);
    if (!watching) { log('query config changed; tab is on an unrelated search, not navigating'); return; }
    if (isUserTyping() || isComposerOrModalOpen()) {
      state.pendingNavigate = true;
      log('query config changed; navigation deferred (typing or composer open)');
      return;
    }
    var idx = currentChunkIndex();
    state.chunkIndex = idx;
    gmSet('chunkIndex', idx);
    navigateToQuery(settings.queries[idx], 'config changed', { fromIndex: idx, nextIndex: idx });
  }

  function fetchServerQueries() {
    var url = settings.queriesUrl || DEFAULT_QUERIES_URL;
    var done = function (ok, text) {
      if (!ok) {
        state.queriesStale = true;
        log('server query fetch failed; keeping last known queries (stale)');
        updatePanel();
        return;
      }
      var payload;
      try { payload = JSON.parse(text); } catch (e) {
        state.queriesStale = true;
        log('server query response was not JSON; keeping last known queries (stale)');
        updatePanel();
        return;
      }
      var config = parseSearchQueryConfig(payload);
      if (!config) {
        state.queriesStale = true;
        log('server query config invalid or empty; keeping last known queries (stale)');
        updatePanel();
        return;
      }
      applyServerQueries(config);
    };
    try {
      if (typeof GM_xmlhttpRequest === 'function') {
        GM_xmlhttpRequest({
          method: 'GET',
          url: url,
          timeout: 15000,
          onload: function (resp) { done(resp.status >= 200 && resp.status < 300, resp.responseText || ''); },
          onerror: function () { done(false, ''); },
          ontimeout: function () { done(false, ''); }
        });
        return;
      }
    } catch (e) { /* fall through to fetch */ }
    try {
      fetch(url).then(function (resp) {
        resp.text().then(function (text) { done(resp.ok, text); }).catch(function () { done(false, ''); });
      }).catch(function () { done(false, ''); });
    } catch (e) { done(false, ''); }
  }

  function ingestTweets(tweets, source) {
    if (!tweets || !tweets.length) return 0;
    // Backfill bookkeeping (AH-2289): freeze the snapshot before the
    // first capture of this load shapes it, flag already-seen
    // boundary tweets (checked pre-dedupe, since snapshot ids
    // are seeded into `seen` and arrive as duplicates), and count
    // scroll-caused fresh tweets against the backfill cap. Capture
    // itself is unchanged: same dedupe, queue and send path.
    ensureBackfillSnapshot();
    var bf = state.backfill;
    // AH-2301 + AH-2324: the gap closes only when this batch is a
    // connected timeline segment straddling the persisted boundary
    // (legacy snapshot-overlap while no boundary exists yet). The
    // pre-AH-2324 any-id-at-or-below test fired on single stray deep
    // ids (quote-card links in DOM batches) and sealed holes below
    // the page while the server kept showing capture gaps.
    // Connection to this visit's covered chain (or to the previous
    // visit's segment via a boundary anchor) is required for every
    // batch after the first, so a deep batch landing below an
    // unfilled segment cannot close anything either.
    if ((bf.hadSnapshot || bf.boundaryId) &&
        batchClosesGap(tweets, bf.boundaryId, bf.snapshot, bf.coveredIds, bf.snapshotNewestId)) {
      if (!bf.closingIds) {
        bf.closingIds = tweetIdsOf(tweets);
        bf.closeAnchored = batchHasPrevAnchor(tweets, bf.boundaryId, bf.snapshot, bf.snapshotNewestId);
      }
      if (bf.running && !bf.gapHit) {
        bf.gapHit = true;
        log('backfill: boundary tweet reached; gap closing for chunk', bf.chunkKey);
      } else if (!bf.started && !bf.initialGapClosed) {
        bf.initialGapClosed = true;
        log('backfill: initial capture already reached the boundary for chunk', bf.chunkKey, '; gap closed without scrolling');
      }
    }
    // Coverage chain for the verdict above: every timeline batch of
    // this load joins it (duplicates included — overlap is the proof).
    if (bf.coveredIds) {
      var batchIds = tweetIdsOf(tweets);
      for (var bi = 0; bi < batchIds.length; bi++) bf.coveredIds.add(batchIds[bi]);
    }
    // Scroll progress (AH-2301): track the deepest id encountered
    // while scrolling, duplicates included — re-walking seen tweets
    // above an open hole still advances the deepest id.
    if (bf.running) {
      var batchOldest = oldestTweetId(tweets);
      if (batchOldest && (!bf.deepestScrollId || compareTweetIds(batchOldest, bf.deepestScrollId) < 0)) {
        bf.deepestScrollId = batchOldest;
      }
    }
    // Idempotent ingestion (AH-2692): replaying this batch or
    // re-delivering its records inserts zero duplicates, in any
    // order; invalid records are counted as rejected with a reason.
    var dedupeResult = ingestBatchIdempotent(tweets, state.seen);
    var sessionReport = recordDedupeOutcome(state.dedupeSession, dedupeResult);
    persistDedupeSeen();
    if (dedupeResult.duplicates.length || dedupeResult.rejected.length) {
      log(formatDedupeReport(sessionReport), '| batch duplicates:', dedupeResult.duplicates.length,
        'rejected:', dedupeResult.rejected.length);
    }
    var fresh = dedupeResult.inserted;
    if (!fresh.length) return 0;
    if (bf.running) bf.newCount += fresh.length;
    if (!bf.running && bf.phase === 'initial') bf.initialFreshCount = (bf.initialFreshCount || 0) + fresh.length;
    if (state.capturedBySource && (source === 'graphql' || source === 'dom')) {
      state.capturedBySource[source] += fresh.length;
    }
    var freshIds = [];
    for (var fi = 0; fi < fresh.length; fi++) {
      freshIds.push(fresh[fi].id);
      if (state.capturedThisLoadIds) state.capturedThisLoadIds.add(String(fresh[fi].id));
    }
    state.chunkVisitState = upsertChunkSeenIds(state.chunkVisitState, bf.chunkKey, freshIds, Date.now(), (fresh[0] && fresh[0].query) || currentQuery());
    state.chunkVisitDirty = true;
    for (var i = 0; i < fresh.length; i++) state.captured.push(fresh[i]);
    enqueueTweets(state.queue, fresh);
    persistQueue();
    state.lastCaptureAt = new Date();
    state.lastCaptureAtMs = state.lastCaptureAt.getTime();
    gmSet('lastCaptureAtMs', state.lastCaptureAtMs);
    state.lastCaptureSource = source;
    // A live capture proves the timeline is back: reset the X
    // error-state recovery ladder (AH-2332 v0.3.21).
    if (state.timelineErrorAttempts > 0) {
      state.timelineErrorAttempts = 0;
      state.timelineErrorLastAttemptAtMs = null;
      gmSet('timelineErrorAttempts', 0);
      gmSet('timelineErrorLastAttemptAtMs', 0);
    }
    log('captured', fresh.length, 'new tweets via', source, '| queued:', state.queue.length);
    updatePanel();
    scheduleFlush(0);
    return fresh.length;
  }

  // Record which GraphQL operation a request/response belonged to
  // (bounded diagnostics, AH-2332): the live failure mode is the hook
  // seeing plenty of GraphQL but never the search operation, and the
  // stage diagnosis needs the operation names to prove it.
  function noteGraphqlOperation(url) {
    try {
      var op = operationNameFromUrl(url);
      if (!op) return;
      var ops = state.graphqlStats.operationsSeen;
      if (!ops || typeof ops !== 'object') { ops = {}; state.graphqlStats.operationsSeen = ops; }
      if (Object.keys(ops).length >= 24 && !ops[op]) return;
      ops[op] = (ops[op] || 0) + 1;
    } catch (e) { /* diagnostics are best-effort */ }
  }

  // Rate-limit signal bookkeeping (AH-2332 v0.3.21): every
  // intercepted GraphQL response lands here with its HTTP status
  // and parsed payload (or raw text when JSON parsing failed).
  // Records the errors field + status into diagnostics always;
  // on a 429-class refusal it also counts the hit and pushes the
  // backoff horizon (dig stops, restarts barred, rotation defers
  // at the gate, nextReloadAt pushed out). Returns true when the
  // response was a rate-limit refusal.
  function noteRateLimitSignal(status, payload) {
    var st = Math.floor(Number(status)) || 0;
    try {
      if (st > 0) state.graphqlStats.lastHttpStatus = st;
      var errs = graphqlErrorsOf(payload);
      if (errs.length) state.graphqlStats.lastGraphqlErrors = errs;
    } catch (e) { /* diagnostics are best-effort */ }
    var limited = false;
    try { limited = isRateLimitResponse(status, payload); } catch (e) { limited = false; }
    if (!limited) return false;
    state.graphqlStats.rateLimited += 1;
    state.graphqlStats.rateLimitedAtMs = Date.now();
    // Ladder rung from the persisted consecutive count (v0.3.22),
    // not the per-load hit count: rotation reloads every visit, so
    // per-load counting collapsed the ladder to 15s per incident.
    state.rateLimitConsecutive = (Math.floor(Number(state.rateLimitConsecutive)) || 0) + 1;
    gmSet('rateLimitConsecutive', state.rateLimitConsecutive);
    var delay = rateLimitBackoffMs(state.rateLimitConsecutive);
    var until = state.graphqlStats.rateLimitedAtMs + delay;
    if (!state.rateLimitedUntilMs || until > state.rateLimitedUntilMs) {
      state.rateLimitedUntilMs = until;
    }
    gmSet('rateLimitedUntilMs', state.rateLimitedUntilMs);
    if (state.nextReloadAt && state.rateLimitedUntilMs > state.nextReloadAt) {
      state.nextReloadAt = state.rateLimitedUntilMs;
    }
    var errsNow = state.graphqlStats.lastGraphqlErrors || [];
    log('graphql rate-limited (HTTP ' + (st || 429) + (errsNow.length ? ', errors: ' + errsNow.join('; ') : '') +
      '); dig backing off ' + Math.round(delay / 1000) + 's, no restart into the limit');
    return true;
  }

  function isRateLimitedNow() {
    return !!(state.rateLimitedUntilMs && Date.now() < state.rateLimitedUntilMs);
  }

  // Successful search response (v0.3.22): clear the persisted ladder
  // and horizon. The per-load rateLimited count stays as evidence.
  function resetRateLimitBackoff() {
    if (!state.rateLimitConsecutive && !state.rateLimitedUntilMs) return;
    state.rateLimitConsecutive = 0;
    state.rateLimitedUntilMs = null;
    gmSet('rateLimitConsecutive', 0);
    gmSet('rateLimitedUntilMs', 0);
    log('graphql search succeeded; rate-limit backoff reset');
  }

  function handleTimelineJson(json, sourceUrl, status) {
    // 429-class refusals are noted before parsing (AH-2332
    // v0.3.21): the parser correctly yields 0 tweets from them,
    // and the stage diagnosis must name rate-limiting, not parsing.
    var limitedNow = false;
    try { limitedNow = noteRateLimitSignal(status, json); } catch (e) { /* best-effort */ }
    var q = currentQuery();
    var parsed;
    try { parsed = parseTimelineJson(json, q); } catch (e) { log('parse error', e); return; }
    // Delivery counters (AH-2324): parsed pre-dedupe, so the panel and
    // the Download JSON export can prove whether GraphQL is delivering
    // at all, or whether DOM capture is carrying every visit.
    state.graphqlStats.responses += 1;
    state.graphqlStats.tweets += parsed.tweets.length;
    state.graphqlStats.lastAtMs = Date.now();
    // Search-timeline responses counted separately from all GraphQL
    // (AH-2332): other operations (viewer, sidebar, ...) arriving is
    // not evidence the search response reached the parser.
    if (parsed.timelineFound) {
      state.graphqlStats.searchResponses += 1;
      state.graphqlStats.searchEntries += Number(parsed.entriesSeen) || 0;
      // First search response's key skeleton per load (AH-2332
      // v0.3.20): if parsing ever zeros again, visit diagnostics
      // name the level that moved without needing a raw dump.
      if (!state.graphqlStats.searchShape) {
        try { state.graphqlStats.searchShape = describeSearchShape(json); } catch (e) { /* diagnostics are best-effort */ }
      }
      if (sourceUrl) state.graphqlStats.lastSearchUrl = String(sourceUrl);
      try {
        if (json && json.data && typeof json.data === 'object') {
          state.graphqlStats.lastDataKeys = Object.keys(json.data).slice(0, 8);
        }
      } catch (e) { /* diagnostics are best-effort */ }
    }
    // Rate-limit ladder reset (AH-2332 v0.3.22): a successful
    // search-timeline response proves X accepts search GraphQL
    // again, so the persisted consecutive count and horizon clear.
    try {
      if (rateLimitSuccessResetsBackoff({ limited: limitedNow, timelineFound: parsed.timelineFound, status: status })) resetRateLimitBackoff();
    } catch (e) { /* best-effort */ }
    // AH-2328 v0.3.18: freshest bottom cursor feeds the cursor dig.
    if (parsed.bottomCursor) state.lastBottomCursor = parsed.bottomCursor;
    if (!parsed.tweets.length) { state.graphqlStats.empty += 1; return; }
    ingestTweets(parsed.tweets, 'graphql');
  }

  function handleTimelineText(text, sourceUrl, status) {
    if (!text) {
      // Empty body on a 429 still proves the refusal (v0.3.21).
      if (Math.floor(Number(status)) === 429) {
        try { noteRateLimitSignal(status, null); } catch (e) { /* best-effort */ }
      }
      return;
    }
    var json;
    try { json = JSON.parse(text); } catch (e) {
      state.graphqlStats.parseFailures += 1;
      // Non-JSON bodies: HTTP 429 / "too many requests" text is a
      // rate-limit refusal, not a parse failure (AH-2332 v0.3.21).
      try { noteRateLimitSignal(status, text); } catch (e2) { /* best-effort */ }
      return;
    }
    handleTimelineJson(json, sourceUrl, status);
  }

  // Cursor-dig template capture (AH-2328 v0.3.18): serialize any
  // request-header shape (Headers instance, plain object, pair list)
  // to a plain object the replay fetch can reuse verbatim.
  function serializeRequestHeaders(h) {
    var out = {};
    try {
      if (!h) return out;
      if (typeof h.forEach === 'function') {
        h.forEach(function (v, k) { out[String(k)] = String(v); });
        return out;
      }
      if (Array.isArray(h)) {
        for (var i = 0; i < h.length; i++) {
          if (h[i] && h[i].length >= 2) out[String(h[i][0])] = String(h[i][1]);
        }
        return out;
      }
      if (typeof h === 'object') {
        for (var k in h) {
          if (Object.prototype.hasOwnProperty.call(h, k) && h[k] !== null && h[k] !== undefined) out[String(k)] = String(h[k]);
        }
      }
    } catch (e) { /* partial headers still replay best-effort */ }
    return out;
  }

  // Keep the latest search request X itself issued as the cursor-dig
  // template, but only when a cursor page can actually be built from
  // it (parseable variables). Header values (auth bearer, transaction
  // ids) are captured fresh every load and never persisted or sent
  // anywhere — they only ride the replay back to x.com itself.
  function noteSearchRequestTemplate(detail) {
    try {
      if (!detail || typeof detail.url !== 'string' || !detail.url) return;
      var template = {
        url: detail.url,
        method: String(detail.method || 'GET').toUpperCase(),
        headers: serializeRequestHeaders(detail.headers),
        body: (typeof detail.body === 'string' && detail.body) ? detail.body : null
      };
      if (!buildCursorPageRequest(template, 'xfc-probe-cursor')) return;
      var changed = !state.searchRequestTemplate || state.searchRequestTemplate.url !== template.url;
      state.searchRequestTemplate = template;
      if (changed) log('cursor dig: search request template captured (' + template.method + ')');
    } catch (e) { /* template capture is best-effort; scroll dig remains */ }
  }

  // SSR GraphQL capture (AH-2332): the x-web /search first page is
  // server-rendered — its Relay payload sits in inline scripts as
  // Result.Ok records and no search fetch ever happens on load.
  // Extract those payloads and run them through the same parser as
  // fetched responses; also seed the cursor-dig template from the
  // page's own embedded SearchByRawQuery operation record when no
  // live request template has been captured. Returns payloads fed.
  function captureSsrTimeline() {
    var fed = 0;
    try {
      var scripts = document.scripts;
      if (!scripts) return 0;
      var scanned = 0;
      for (var i = 0; i < scripts.length && scanned < 40; i++) {
        var t = '';
        try { t = scripts[i].textContent || ''; } catch (e) { continue; }
        if (!t || (t.indexOf('Result.Ok') === -1 && t.indexOf('SearchByRawQuery') === -1 && t.indexOf('SearchTimeline') === -1)) continue;
        scanned += 1;
        var payloads = [];
        try { payloads = extractSsrGraphqlPayloads(t); } catch (e) { payloads = []; }
        for (var p = 0; p < payloads.length; p++) {
          state.graphqlStats.ssrPayloads += 1;
          handleTimelineJson(payloads[p], 'ssr');
          fed += 1;
        }
        if (!state.searchRequestTemplate) {
          var op = null;
          try { op = findSearchOperationInSsr(t); } catch (e) { op = null; }
          if (op) {
            var tpl = buildSsrSearchTemplate(op, currentQuery(), state.graphqlStats.lastGraphqlHeaders || {});
            if (tpl && buildCursorPageRequest(tpl, 'xfc-probe-cursor')) {
              state.searchRequestTemplate = tpl;
              log('cursor dig: search request template seeded from SSR operation record ' + op.operationName);
            }
          }
        }
      }
      if (fed) log('SSR GraphQL capture fed', fed, 'embedded payload(s) through the parser');
    } catch (e) { /* SSR capture is best-effort; DOM capture still runs */ }
    return fed;
  }

  // Live visit diagnostics snapshot for the next batch (AH-2328
  // v0.3.18): visibility now + at dig start, throttled-tick evidence,
  // dig shape (cursor pages/steps/outcome), GraphQL counters.
  function currentVisitDiagnostics() {
    var bf = state.backfill || {};
    return buildVisitDiagnostics({
      version: SCRIPT_VERSION,
      visibility: isHiddenDoc() ? 'hidden' : 'visible',
      maxTickGapMs: state.maxTickGapThisLoadMs,
      timerDiagTail: state.timerDiagLog,
      backfill: {
        outcome: bf.outcome,
        running: bf.running,
        newCount: bf.newCount,
        stepsDone: bf.stepsDone,
        scrollMovedSteps: bf.scrollMovedSteps,
        hadSnapshot: bf.hadSnapshot,
        chunkKey: bf.chunkKey,
        digMode: bf.digMode,
        visibleAtDigStart: bf.visibleAtDigStart,
        visibilityChangedDuringDig: bf.visibilityChangedDuringDig
      },
      cursor: {
        pagesFetched: bf.cursorPagesFetched,
        failures: bf.cursorFailures,
        stopReason: bf.cursorStopReason,
        templateStored: !!state.searchRequestTemplate
      },
      graphql: Object.assign({}, state.graphqlStats, { rateLimitConsecutive: state.rateLimitConsecutive || 0 }),
      capturedDom: state.capturedBySource ? state.capturedBySource.dom : 0,
      capturedGraphql: state.capturedBySource ? state.capturedBySource.graphql : 0
    });
  }

  // Page-realm hook (AH-2324): patching unsafeWindow.fetch from the
  // sandbox is not always enough — if X's bundle captured the native
  // fetch before this script ran, the patch never sees a request and
  // capture silently degrades to DOM-only (viewport-only backfill).
  // A script element inserted at document-start executes in the page
  // realm before X's bundle, patches fetch/XHR there, and posts raw
  // GraphQL response texts back through a window event. Returns true
  // only when the hook demonstrably ran (its flag is set synchronously
  // on execution); a CSP-blocked inline script leaves the flag unset
  // and the caller falls back to the direct unsafeWindow patch below.
  //
  // AH-2332 (console evidence 18 Dec 2026 07:22 GMT): x.com CSP blocks
  // inline <script> execution ("Executing inline script violates …
  // Content Security Policy … blocked" at the old injection line), so
  // this hook never installed live and stage (a) interception was dead
  // while DOM capture worked. Delivery now goes through
  // GM_addElement first — Tampermonkey's documented CSP workaround for
  // adding script tags ("if the page limits these elements with a
  // CSP"): the manager inserts the element from its privileged
  // context, exempt from page CSP. A nonce-carrying inline script
  // (stealing the page's own script nonce) is the next fallback. The
  // event listeners register BEFORE any injection attempt, so a hook
  // that executes asynchronously still delivers responses.
  function installPageRealmHook(host) {
    try {
      if (!host) return false;
      if (!host.__xfcPageListener) {
      host.__xfcPageListener = true;
      host.addEventListener('xfc-graphql', function (ev) {
        try {
          var detail = ev && ev.detail;
          if (detail && typeof detail.text === 'string') {
            state.graphqlStats.requests += 1;
            if (typeof detail.url === 'string' && detail.url) state.graphqlStats.lastUrl = detail.url;
            try { noteGraphqlOperation(detail.url); } catch (e) { /* diagnostics best-effort */ }
            handleTimelineText(detail.text, detail.url, detail.status);
          }
        } catch (e) { /* a bad payload never breaks the page hook */ }
      });
      host.addEventListener('xfc-graphql-request', function (ev) {
        try { noteSearchRequestTemplate(ev && ev.detail); } catch (e) { /* best-effort */ }
      });
      host.addEventListener('xfc-graphql-ready', function () {
        state.graphqlStats.hookInstalled = true;
        if (!state.graphqlStats.hookMethod) state.graphqlStats.hookMethod = 'page-realm';
      });
      }
      var hookSrc = buildPageHookSource();
      var via = null;
      // Primary: GM_addElement inserts the script from the manager's
      // privileged context, exempt from page CSP (AH-2332).
      try {
        if (typeof GM_addElement === 'function') {
          var gmEl = GM_addElement('script', { type: 'text/javascript', textContent: hookSrc });
          if (gmEl) {
            via = 'gm_add_element';
            try { gmEl.remove(); } catch (e) { /* inert once run */ }
          }
        }
      } catch (e) { via = null; }
      // Fallback: inline script carrying the page's own nonce when one
      // is present (a matching nonce satisfies script-src even without
      // 'unsafe-inline'). Without a usable nonce this is exactly what
      // x.com CSP blocked live — the flag check below is the proof.
      if (!host.__xfcPageHooked) {
        try {
          var root = document.documentElement || document.head;
          if (root) {
            var el = document.createElement('script');
            try {
              var nonceEl = document.querySelector('script[nonce]');
              var nonce = nonceEl ? (nonceEl.getAttribute('nonce') || nonceEl.nonce || '') : '';
              if (nonce) el.setAttribute('nonce', nonce);
            } catch (e) { /* nonce is best effort */ }
            el.textContent = hookSrc;
            root.appendChild(el);
            try { el.remove(); } catch (e) { /* the hook already ran; the node is inert */ }
            if (!via) via = 'inline_script';
          }
        } catch (e) { /* fall through to the direct patch */ }
      }
      if (!host.__xfcPageHooked) return false;
      state.graphqlStats.hookInstalled = true;
      state.graphqlStats.hookMethod = via || 'page-realm';
      log('page-realm GraphQL hook installed via', state.graphqlStats.hookMethod);
      return true;
    } catch (e) { return false; }
  }

  function installInterceptors() {
    // Interception order (AH-2332, v0.3.19): the direct unsafeWindow
    // patch installs FIRST, synchronously at document-start. Assigning
    // unsafeWindow.fetch from the userscript context is not inline
    // script execution (page CSP cannot block it), and because it
    // lands before any page bundle executes, a bundle that captures
    // `window.fetch` at init captures the WRAPPED function. The
    // GM_addElement page-realm hook (CSP-exempt delivery, AH-2332)
    // is the fallback for when the direct patch cannot wrap fetch —
    // installing it first was the v0.3.15-0.3.18 live failure mode:
    // GM_addElement execution can lag the entry bundle, which then
    // kept the native fetch, and the search request never reached
    // the hook (no template stored, 0 parsed, other ops arriving).
    // Note the fetch hook alone can never see the SSR first page;
    // captureSsrTimeline covers that path at init.
    var host = window;
    try { if (typeof unsafeWindow !== 'undefined' && unsafeWindow) host = unsafeWindow; } catch (e) { /* window fallback */ }
    if (host.__xfcHooked) return;
    host.__xfcHooked = true;
    if (installDirectPatch(host)) return;
    if (installPageRealmHook(host)) return;
  }

  // Direct unsafeWindow patch (primary since v0.3.19, AH-2332): wrap
  // the page window's fetch/XHR from the userscript context,
  // synchronously at document-start so X's bundle captures the
  // wrapped fetch even when it saves a reference at init. X calls
  // the search GraphQL operation over fetch on the search page;
  // clone the response so the page keeps its own copy. Returns true
  // when fetch was wrapped. Request/response counters feed the
  // stage diagnosis (AH-2332): searchResponses seen but no tweets
  // parsed names parsing downstream, zero search responses names
  // interception (other GraphQL ops still counted in operationsSeen).
  // NOTE: extracted verbatim by x-feed-collector.test.mjs — new
  // cross-section helpers must be typeof-guarded here.
  function installDirectPatch(host) {
    var wrappedAny = false;
    var wrappedFetch = false;
    try {
      var origFetch = host.fetch;
      if (origFetch && origFetch.__xfcDirectWrapped) return true;
      if (origFetch) {
        wrappedAny = true;
        wrappedFetch = true;
        host.fetch = function (input, init) {
          var url = '';
          try {
            if (typeof input === 'string') url = input;
            else if (input && typeof input.href === 'string') url = input.href;
            else if (input && input.url) url = String(input.url);
            else if (input) url = String(input);
          } catch (e) { url = ''; }
          var bodyText = '';
          try { bodyText = (init && typeof init.body === 'string') ? init.body : ''; } catch (e) { bodyText = ''; }
          // AH-2328 v0.3.18: keep X's own search request as the
          // cursor-dig template (validated before storing).
          try {
            if (isSearchTimelineRequest(url, bodyText)) {
              noteSearchRequestTemplate({
                url: url,
                method: (init && init.method) || (input && input.method) || 'GET',
                headers: (init && init.headers) || (input && input.headers),
                body: bodyText || null
              });
            }
          } catch (e) { /* best-effort */ }
          var p = origFetch.apply(this, arguments);
          // Name-matched search requests, plus a generic GraphQL net:
          // other operations yield zero tweets (counted in
          // operationsSeen) and a future rename cannot silently zero
          // capture again (AH-2262, AH-2332 generic parser fallback).
          if (isSearchTimelineRequest(url, bodyText) || isGraphqlRequest(url)) {
            state.graphqlStats.requests += 1;
            if (url) state.graphqlStats.lastUrl = url;
            try { if (typeof noteGraphqlOperation === 'function') noteGraphqlOperation(url); } catch (e) { /* ignore */ }
            // Keep the freshest auth-bearing GraphQL headers so an
            // SSR-seeded cursor template can replay (AH-2332).
            try {
              var hdrs = (init && init.headers) || (input && input.headers);
              var plain = (hdrs && typeof serializeRequestHeaders === 'function') ? serializeRequestHeaders(hdrs) : null;
              if (plain) {
                var hasAuth = false;
                for (var hk in plain) { if (String(hk).toLowerCase() === 'authorization') hasAuth = true; }
                if (hasAuth) state.graphqlStats.lastGraphqlHeaders = plain;
              }
            } catch (e) { /* headers are best-effort */ }
            p.then(function (resp) {
              try {
                var respStatus = resp && resp.status;
                resp.clone().text().then(function (t) { handleTimelineText(t, url, respStatus); }).catch(function () { /* ignore */ });
              } catch (e) { /* ignore */ }
            }).catch(function () { /* network error is the page's problem */ });
          }
          return p;
        };
        try { host.fetch.__xfcDirectWrapped = true; } catch (e) { /* ignore */ }
      }
    } catch (e) { log('fetch wrap failed', e); }

    // XHR: same interception for older XHR-based timeline loads.
    try {
      var proto = host.XMLHttpRequest && host.XMLHttpRequest.prototype;
      if (!proto) throw new Error('no page XMLHttpRequest');
      if (proto.__xfcHooked) throw new Error('xhr already hooked');
      proto.__xfcHooked = true;
      wrappedAny = true;
      var origOpen = proto.open;
      var origSend = proto.send;
      var origSetHeader = proto.setRequestHeader;
      proto.open = function (method, url) {
        try { this.__xfcUrl = String(url || ''); this.__xfcMethod = String(method || 'GET'); this.__xfcHeaders = {}; } catch (e) { this.__xfcUrl = ''; }
        return origOpen.apply(this, arguments);
      };
      if (origSetHeader) {
        proto.setRequestHeader = function (k, v) {
          try { if (!this.__xfcHeaders) this.__xfcHeaders = {}; this.__xfcHeaders[String(k)] = String(v); } catch (e) { /* ignore */ }
          return origSetHeader.apply(this, arguments);
        };
      }
      proto.send = function (body) {
        var xhr = this;
        var bodyText = '';
        try { bodyText = typeof body === 'string' ? body : ''; } catch (e) { bodyText = ''; }
        try {
          if (isSearchTimelineRequest(xhr.__xfcUrl, bodyText)) {
            noteSearchRequestTemplate({ url: xhr.__xfcUrl, method: xhr.__xfcMethod || 'GET', headers: xhr.__xfcHeaders || {}, body: bodyText || null });
          }
        } catch (e) { /* best-effort */ }
        if (isSearchTimelineRequest(xhr.__xfcUrl, bodyText) || isGraphqlRequest(xhr.__xfcUrl)) {
          state.graphqlStats.requests += 1;
          if (xhr.__xfcUrl) state.graphqlStats.lastUrl = xhr.__xfcUrl;
          try { if (typeof noteGraphqlOperation === 'function') noteGraphqlOperation(xhr.__xfcUrl); } catch (e) { /* ignore */ }
          xhr.addEventListener('load', function () {
            try {
              if (xhr.responseText) handleTimelineText(xhr.responseText, xhr.__xfcUrl, xhr.status);
              else if (xhr.__xfcUrl && Math.floor(Number(xhr.status)) === 429) handleTimelineText('', xhr.__xfcUrl, xhr.status);
              else if (xhr.response && typeof xhr.response === 'object') handleTimelineJson(xhr.response, xhr.__xfcUrl, xhr.status);
            } catch (e) { /* ignore */ }
          });
        }
        return origSend.apply(this, arguments);
      };
    } catch (e) { log('xhr wrap failed', e); }
    if (wrappedAny) {
      state.graphqlStats.hookInstalled = true;
      if (!state.graphqlStats.hookMethod) state.graphqlStats.hookMethod = 'unsafeWindow';
    }
    return wrappedFetch;
  }

  // Late page-realm hook retry (AH-2328): installInterceptors runs at
  // document-start, where documentElement may not exist yet — the
  // hook then fails silently, the direct patch stands, and if X's
  // bundle captured the native fetch before the patch landed,
  // GraphQL capture stays dead for the whole session (DOM-only
  // digs). Retrying once the DOM exists (init) installs the
  // page-realm hook alongside the direct patch; duplicate emits on
  // the overlap are deduped by tweet id at ingest like any repeat.
  function retryPageRealmHook() {
    try {
      var host = pageWindow();
      if (!host || host.__xfcPageHooked) return;
      // Direct patch already wraps fetch (v0.3.19 primary path): a page
      // hook on top would double-emit every response. Only retry the
      // page-realm hook when fetch is still unwrapped.
      if (host.fetch && host.fetch.__xfcDirectWrapped) return;
      // Re-attempts injection only (the listener from the first attempt
      // is reused); a CSP-blocked first attempt can still succeed here
      // once the DOM exists for GM_addElement/inline insertion.
      if (installPageRealmHook(host)) host.__xfcHooked = true;
    } catch (e) { /* direct patch already in place */ }
  }

  function sendBatch(batch) {
    var payload = buildCollectorPayload(batch, { query: currentQuery(), diagnostics: currentVisitDiagnostics(), dedupeReport: buildDedupeReport(state.dedupeSession) });
    var url = settings.collectorUrl || DEFAULT_COLLECTOR_URL;
    return new Promise(function (resolve) {
      var done = function (ok, status) { resolve({ ok: !!ok, status: status || 0 }); };
      try {
        if (typeof GM_xmlhttpRequest === 'function') {
          GM_xmlhttpRequest({
            method: 'POST',
            url: url,
            headers: { 'Content-Type': 'application/json' },
            data: JSON.stringify(payload),
            timeout: 15000,
            onload: function (resp) { done(resp.status >= 200 && resp.status < 300, resp.status); },
            onerror: function () { done(false, 0); },
            ontimeout: function () { done(false, 0); }
          });
          return;
        }
      } catch (e) { /* fall through to fetch */ }
      try {
        fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function (resp) { done(resp.ok, resp.status); }).catch(function () { done(false, 0); });
      } catch (e) { done(false, 0); }
    });
  }

  function scheduleFlush(delayMs) {
    if (state.flushTimer) return;
    state.flushTimer = setTimeout(function () {
      state.flushTimer = null;
      flushQueue();
    }, delayMs);
  }

  function flushQueue() {
    if (settings.paused) { state.collectorStatus = 'paused'; updatePanel(); return; }
    if (!state.queue.length) { if (state.collectorStatus !== 'ok') { state.collectorStatus = 'idle'; updatePanel(); } return; }
    state.collectorStatus = 'sending';
    updatePanel();
    var batch = state.queue.slice(0, MAX_BATCH);
    var ids = batch.map(function (t) { return t.id; });
    sendBatch(batch).then(function (result) {
      if (result.ok) {
        state.queue = ackSent(state.queue, ids);
        state.sentCount += ids.length;
        state.failures = 0;
        state.collectorStatus = 'ok';
        persistQueue();
        log('sent', ids.length, 'tweets to collector');
      } else {
        state.failures += 1;
        state.collectorStatus = 'unreachable';
        log('collector unreachable, retry in', retryDelayMs(state.failures), 'ms');
        setTimeout(function () { scheduleFlush(0); }, retryDelayMs(state.failures));
      }
      updatePanel();
      if (state.queue.length && state.collectorStatus === 'ok') scheduleFlush(500);
    });
  }

  // Tweet cell for one /status/ link: closest article when present,
  // else the first ancestor (within 8 levels) that holds a timestamp
  // plus prose; the link itself is the last resort (id/handle/url are
  // still exact). Read-only: only ancestor reads, never any writes.
  function tweetContainerForLink(link) {
    try {
      var art = (link && link.closest) ? link.closest('article') : null;
      if (art) return art;
    } catch (e) { /* fall through to the climb */ }
    var node = link;
    for (var i = 0; i < 8 && node; i++) {
      var parent = node.parentElement;
      if (!parent || parent === document.body || parent === document.documentElement) break;
      node = parent;
      try {
        if (node.querySelector && node.querySelector('time')) {
          var tx = node.textContent ? String(node.textContent) : '';
          if (tx.length >= 40) return node;
        }
      } catch (e) { break; }
    }
    return node || link;
  }

  // DOM fallback: runs on an interval (plus a debounced mutation
  // observer) and only ever adds tweets the GraphQL path has not seen.
  // Every row it adds is tagged source 'dom'. Two sources, deduped by
  // ingest: legacy article[data-testid="tweet"] cells when present,
  // then every rendered /status/ link (the jf markup has no testids).
  function scanDom() {
    if (settings.paused) return;
    var q = currentQuery();
    // Single-cell verdict batches (AH-2328): each rendered cell
    // ingests as its OWN batch, never one aggregate of every mounted
    // cell. An aggregate batch straddles the boundary whenever any
    // stray deep cell (quote/pinned primary) sits in the same DOM
    // as fresh top tweets — the dig then claimed gap-closed and
    // sealed the inter-visit window below the fold (the recurring
    // ~520s server holes while rotation looked healthy). A lone
    // stray cell can never straddle anything, and the boundary cell
    // still closes via its own single-id batch. Capture itself is
    // unchanged: same dedupe, queue and send path per tweet.
    var added = 0;
    var ingestCell = function (tweet) {
      if (!tweet) return;
      added += ingestTweets([tweet], 'dom');
    };
    var seenContainers = new Set();
    try {
      var articles = document.querySelectorAll('article[data-testid="tweet"]');
      for (var i = 0; i < articles.length; i++) {
        if (seenContainers.has(articles[i])) continue;
        seenContainers.add(articles[i]);
        ingestCell(extractDomTweet(articles[i], q));
      }
    } catch (e) { /* legacy markup gone: link path below still runs */ }
    try {
      // One tweet per cell (AH-2324): gather the cell behind every
      // /status/ link, dedupe cells, then emit only each cell's
      // primary (timestamp) link — quote-card links inside a cell
      // previously became bogus tweets with ancient ids.
      var links = document.querySelectorAll('a[href*="/status/"]');
      var containers = [];
      for (var j = 0; j < links.length; j++) {
        var container = tweetContainerForLink(links[j]);
        if (!container || seenContainers.has(container)) continue;
        seenContainers.add(container);
        containers.push(container);
      }
      for (var k = 0; k < containers.length; k++) {
        var ref = primaryStatusRef(containers[k]);
        if (!ref) continue;
        ingestCell(extractDomTweetFromRef(containers[k], ref, q));
      }
    } catch (e) { /* link markup changed: fallback just finds nothing */ }
    if (added) log('dom fallback added', added, 'tweets');
  }

  var domWatchTimer = null;
  function scheduleDomScan() {
    if (domWatchTimer) return;
    domWatchTimer = setTimeout(function () {
      domWatchTimer = null;
      scanDom();
    }, 800);
  }

  // ================= SCROLL-BACKFILL (AH-2289) =================
  // After every load, once the initial capture settles, scroll the
  // timeline down in steps until a snapshot tweet appears (gap
  // closed) or a cap hits. Scrolling only moves the timeline; every
  // tweet still arrives through the GraphQL interceptor and the DOM
  // fallback above (same dedupe, queue+retry, send path — no separate
  // capture path). The scroll prefers the timeline container over the
  // window, records the position first and restores it at the end,
  // and stops the moment the reader scrolls themselves. Typing, an
  // open composer and Paused gate every step like the auto-refresh
  // gate; the wall-clock deadline aborts before the next rotation so
  // the 5-minute cadence is never delayed.

  function persistChunkVisitState() {
    state.chunkVisitDirty = false;
    gmSet('chunkVisitState', state.chunkVisitState);
  }

  function persistChunkVisitStateIfDirty() {
    if (state.chunkVisitDirty) persistChunkVisitState();
  }

  // Freeze this load's snapshot from persisted per-chunk state and
  // seed it into the dedupe set: boundary tweets from the last visit
  // are then recognized instead of re-captured and re-sent, and the
  // first snapshot hit means the gap is closed. Runs lazily before
  // the first ingest so document-start captures cannot race it.
  function ensureBackfillSnapshot() {
    var bf = state.backfill;
    if (!bf || bf.snapshotReady) return;
    var key = chunkStateKeyForQuery(currentQuery());
    var entry = sanitizeChunkVisitEntry(key, (state.chunkVisitState || {})[key] || null);
    if (!entry) entry = sanitizeChunkVisitEntry(key, { key: key });
    bf.chunkKey = key;
    // AH-2324: the snapshot freezes the PREVIOUS visits' ids only.
    // Ids captured earlier in this same load are already in the live
    // map (upserted at ingest); excluding them keeps a re-freeze
    // (chunk change) from anchoring the verdict on this load's own
    // captures — the hole-sealing pattern from AH-2301.
    var frozenIds = [];
    for (var fi = 0; fi < entry.seenIds.length; fi++) {
      if (state.capturedThisLoadIds && state.capturedThisLoadIds.has(entry.seenIds[fi])) continue;
      frozenIds.push(entry.seenIds[fi]);
    }
    bf.snapshot = new Set(frozenIds);
    bf.snapshotSize = frozenIds.length;
    bf.hadSnapshot = frozenIds.length > 0;
    bf.snapshotNewestId = entry.newestSeenId || null;
    // AH-2301: freeze the persisted contiguity boundary for this
    // load; it only advances when a visit finishes gap-closed.
    bf.boundaryId = entry.boundaryId || null;
    bf.closingIds = null;
    bf.coveredIds = new Set();
    bf.initialFreshCount = 0;
    bf.closeAnchored = false;
    bf.deepestScrollId = null;
    bf.deepestAtLastStep = null;
    bf.snapshotReady = true;
    for (var i = 0; i < frozenIds.length; i++) state.seen.add(frozenIds[i]);
    if (bf.hadSnapshot) {
      log('backfill snapshot for chunk', key, ':', bf.snapshotSize, 'seen ids, newest', bf.snapshotNewestId || '-', ', boundary', bf.boundaryId || '-', ', last visit', entry.lastVisitAtMs ? fmtTime(entry.lastVisitAtMs) : '-');
    }
  }

  // The timeline's own scroll container when one exists (scrolling it
  // leaves the window position alone), else null = scroll the window.
  function findTimelineScroller() {
    try {
      var link = document.querySelector('a[href*="/status/"]');
      var node = link;
      var best = null;
      var bestOverflow = 0;
      for (var i = 0; node && i < 12; i++) {
        node = node.parentElement;
        if (!node || node === document.documentElement) break;
        var sh = node.scrollHeight || 0;
        var ch = node.clientHeight || 0;
        if (sh > ch + 50) {
          var cs = null;
          try { cs = window.getComputedStyle(node); } catch (e) { cs = null; }
          var oy = cs && cs.overflowY ? cs.overflowY : '';
          // Largest scrollable overflow wins (AH-2328 v0.3.14): the
          // timeline scrollport dwarfs sidebars/headers; the FIRST
          // overflow ancestor can be a decoy container whose scroll
          // moves nothing that paginates (top-only dig pattern).
          if ((oy === 'auto' || oy === 'scroll' || oy === 'overlay') && (sh - ch) > bestOverflow) {
            best = node;
            bestOverflow = sh - ch;
          }
        }
      }
      return best;
    } catch (e) { /* window fallback below */ }
    return null;
  }

  function doBackfillScrollStep() {
    var bf = state.backfill;
    try {
      // Scroll BOTH surfaces every step (AH-2328 v0.3.14): whichever
      // one X actually paginates on — a timeline container or the
      // window — moves; the other is restored at dig end like
      // before. Container-only steps left window-scrolled timelines
      // unmoved and window-only steps left container-scrolled
      // timelines unmoved; both read as top-only visits live.
      var moved = false;
      if (bf.scrollerEl) {
        var step = Math.max(200, Math.floor(((bf.scrollerEl.clientHeight || 600)) * 0.9));
        var cBefore = bf.scrollerEl.scrollTop || 0;
        bf.scrollerEl.scrollTop = cBefore + step;
        bf.scrolledContainer = true;
        if ((bf.scrollerEl.scrollTop || 0) !== cBefore) moved = true;
      }
      var winStep = Math.max(200, Math.floor(((window.innerHeight || 600)) * 0.9));
      var pw = pageWindow();
      var wBefore = 0;
      try { wBefore = (pw && pw.scrollY) || window.scrollY || 0; } catch (e) { wBefore = 0; }
      if (pw && typeof pw.scrollBy === 'function') pw.scrollBy(0, winStep);
      else window.scrollBy(0, winStep);
      bf.scrolledWindow = true;
      var wAfter = wBefore;
      try { wAfter = (pw && pw.scrollY) || window.scrollY || wBefore; } catch (e) { wAfter = wBefore; }
      if (wAfter !== wBefore) moved = true;
      return moved;
    } catch (e) { return false; }
  }

  // Put the viewport back where the reader left it. When the reader
  // scrolled themselves the backfill already aborted and their
  // position wins — never yank it back.
  function restoreBackfillScroll() {
    var bf = state.backfill;
    if (bf.userScrolled) return;
    try {
      if (bf.scrollerEl && bf.scrolledContainer) bf.scrollerEl.scrollTop = bf.savedContainerTop || 0;
    } catch (e) { /* container gone with the page */ }
    if (bf.scrolledWindow) {
      try {
        var pw = pageWindow();
        if (pw && typeof pw.scrollTo === 'function') pw.scrollTo(0, bf.savedWindowY || 0);
        else window.scrollTo(0, bf.savedWindowY || 0);
      } catch (e) { /* ignore */ }
    }
  }

  function onBackfillUserInput() {
    if (state.backfill && state.backfill.running) state.backfill.userScrolled = true;
  }

  function onBackfillUserInputKey(ev) {
    if (!state.backfill || !state.backfill.running) return;
    var k = ev && ev.key ? String(ev.key) : '';
    if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'PageDown' || k === 'PageUp' || k === ' ' || k === 'End' || k === 'Home') {
      onBackfillUserInput();
    }
  }

  function attachBackfillInputListeners() {
    var bf = state.backfill;
    if (!bf || bf.listenersOn) return;
    bf.listenersOn = true;
    try {
      window.addEventListener('wheel', onBackfillUserInput, { passive: true });
      window.addEventListener('touchmove', onBackfillUserInput, { passive: true });
      window.addEventListener('touchstart', onBackfillUserInput, { passive: true });
      window.addEventListener('keydown', onBackfillUserInputKey);
    } catch (e) { /* abort-on-input is best-effort; caps still bound the run */ }
  }

  function detachBackfillInputListeners() {
    var bf = state.backfill;
    if (!bf || !bf.listenersOn) return;
    bf.listenersOn = false;
    try {
      window.removeEventListener('wheel', onBackfillUserInput);
      window.removeEventListener('touchmove', onBackfillUserInput);
      window.removeEventListener('touchstart', onBackfillUserInput);
      window.removeEventListener('keydown', onBackfillUserInputKey);
    } catch (e) { /* listeners die with the page anyway */ }
  }

  function currentBackfillSummary() {
    var bf = state.backfill;
    if (!bf) return null;
    if (bf.running) return { status: bf.status === 'waiting' ? 'waiting' : 'running', newCount: bf.newCount, scrollDead: !!(bf.stepsDone >= 3 && (bf.scrollMovedSteps || 0) === 0) };
    if (bf.status === 'done' && bf.outcome) return { status: 'done', outcome: bf.outcome, newCount: bf.newCount };
    return null;
  }

  function scheduleBackfillTick(delayMs) {
    var bf = state.backfill;
    if (bf.timer) clearTimeout(bf.timer);
    var delay = Math.floor(Number(delayMs)) || 0;
    if (delay <= 0) delay = BACKFILL_STEP_MS;
    bf.timer = setTimeout(backfillTick, delay);
  }

  function scheduleBackfillStart() {
    var bf = state.backfill;
    if (!bf || bf.started) return;
    if (bf.startTimer) clearTimeout(bf.startTimer);
    bf.startTimer = setTimeout(function () {
      bf.startTimer = null;
      startBackfill();
    }, BACKFILL_START_DELAY_MS);
  }

  // Effective deadline for the current dig (AH-2328 v0.3.17):
  // snapshot digs dwell to the hard cap anchored at the visit dig
  // start; the rotation gate defers while this deadline is ahead.
  function bfDeadline(bf) {
    var b = bf || {};
    return effectiveBackfillDeadlineMs({
      nextReloadAtMs: state.nextReloadAt,
      startAtMs: b.startAtMs,
      visitStartAtMs: b.visitDigStartAtMs,
      hadSnapshot: !!b.hadSnapshot
    });
  }

  // X timeline error state (AH-2332 v0.3.21): "Something went
  // wrong. Try reloading." with a Retry button means the timeline
  // request failed — scrolling it paginates a dead timeline. Detect
  // it (error text present AND no rendered tweet cells), then
  // recover on the backoff ladder: click Retry once, reload after
  // that, each attempt gated by exponential backoff. Attempts are
  // persisted so a recovery reload cannot reset the ladder into a
  // reload loop; a fresh capture resets it (see ingestTweets).
  function findRetryControl() {
    try {
      var els = document.querySelectorAll('button, a, [role="button"]');
      for (var i = 0; i < els.length; i++) {
        var t = '';
        try { t = String(els[i].textContent || '').replace(/^\s+|\s+$/g, ''); } catch (e) { continue; }
        if (/^retry$/i.test(t)) return els[i];
      }
    } catch (e) { /* no DOM, no recovery */ }
    return null;
  }

  function timelineErrorVisible() {
    try {
      if (!document.body) return false;
      var cells = document.querySelectorAll('[data-testid="cellInnerDiv"]');
      if (cells && cells.length) return false;
      var main = document.querySelector('main') || document.body;
      var t = String(main.textContent || '');
      if (t.length > 20000) t = t.slice(0, 20000);
      return isTimelineErrorText(t);
    } catch (e) { return false; }
  }

  // Returns true when the dead error state is showing (caller must
  // not scroll/dig against it this tick). Acts at most once per
  // backoff window: first a Retry click when one exists, else a
  // reload; later attempts wait out the ladder, then reload.
  function maybeRecoverTimelineError() {
    try {
      if (settings.paused) return false;
      if (!timelineErrorVisible()) return false;
      var retry = findRetryControl();
      var decision = errorRecoveryDecision({
        attempts: state.timelineErrorAttempts,
        lastAttemptAtMs: state.timelineErrorLastAttemptAtMs,
        nowMs: Date.now(),
        hasRetry: !!retry
      });
      if (decision.action === 'wait') {
        log('timeline error state: recovery backing off ' + Math.round(decision.waitMs / 1000) + 's (attempt ' + state.timelineErrorAttempts + ')');
        return true;
      }
      state.timelineErrorAttempts = (state.timelineErrorAttempts || 0) + 1;
      state.timelineErrorLastAttemptAtMs = Date.now();
      gmSet('timelineErrorAttempts', state.timelineErrorAttempts);
      gmSet('timelineErrorLastAttemptAtMs', state.timelineErrorLastAttemptAtMs);
      log('timeline error state detected (Something went wrong); recovery attempt ' +
        state.timelineErrorAttempts + ': ' + decision.action);
      setRefreshLog('X timeline error; recovering (' + decision.action + ', attempt ' + state.timelineErrorAttempts + ')');
      if (decision.action === 'click-retry' && retry) {
        try { retry.click(); } catch (e) { /* reload path below on next sighting */ }
      } else {
        try { pageWindow().location.reload(); } catch (e) {
          try { window.location.reload(); } catch (e2) { /* reload unavailable */ }
        }
      }
      return true;
    } catch (e) { return false; }
  }

  // Cursor-pagination dig (AH-2328 v0.3.18): walk older pages by
  // replaying X's own search request with the bottom cursor, instead
  // of scrolling. Fetch-driven, so a hidden tab's throttled timers
  // (~1 wake/minute) and unpainted virtualized timeline cannot starve
  // it — one wake runs the whole promise chain to the boundary.
  // Ingest rides the same handleTimelineText path as live capture
  // (the hook/patch also emits the response; dedupe by tweet id makes
  // any double delivery a no-op). Any stop short of a gap hit falls
  // back to the scroll dig for the rest of the visit.
  function runCursorDig() {
    var bf = state.backfill;
    var token = (bf.cursorDigToken = (bf.cursorDigToken || 0) + 1);
    bf.cursorDigRunning = true;
    bf.digMode = 'cursor';
    var pages = 0;
    var failures = 0;
    var lastFetchAtMs = 0;
    var lastRespStatus = 0;
    var prevCursor = null;
    var cursor = state.lastBottomCursor || '';
    var host = pageWindow();
    var alive = function () {
      return bf.running && bf.cursorDigToken === token && !!(host && typeof host.fetch === 'function');
    };
    var endCursorDig = function (reason) {
      if (bf.cursorDigToken !== token) return;
      bf.cursorDigRunning = false;
      bf.cursorStopReason = reason;
      if (!bf.running) return;
      if (bf.gapHit) { finishBackfill('gap-closed'); return; }
      // Rate-limited (AH-2332 v0.3.21): the visit ends here — a
      // scroll fallback would paginate against the same 429 wall.
      if (reason === 'rate-limited') {
        log('backfill cursor dig stopped: rate-limited | pages', pages, '| failures', failures, '| backing off, no scroll fallback');
        finishBackfill('rate-limited');
        return;
      }
      bf.digMode = pages > 0 ? 'cursor+scroll' : 'scroll';
      log('backfill cursor dig stopped:', reason, '| pages', pages, '| failures', failures, '| scrolling for the rest of the visit');
      scheduleBackfillTick();
    };
    var step = function () {
      if (!alive()) { endCursorDig('stopped'); return; }
      var decision = cursorDigDecision({
        paused: settings.paused,
        rateLimited: isRateLimitedNow(),
        nowMs: Date.now(),
        deadlineMs: bfDeadline(bf),
        gapHit: bf.gapHit,
        newCount: bf.newCount,
        pagesFetched: pages,
        failures: failures,
        cursor: cursor,
        prevCursor: prevCursor
      });
      if (decision.action === 'stop') { endCursorDig(decision.reason); return; }
      var req = buildCursorPageRequest(state.searchRequestTemplate, cursor);
      if (!req) { endCursorDig('no-template'); return; }
      // Pacing (AH-2332 v0.3.21): self-issued cursor pages keep at
      // least CURSOR_DIG_PACE_MS spacing — the promise chain would
      // otherwise fire the next page the instant the last resolves.
      var paceWait = cursorPacingDelayMs({ lastFetchAtMs: lastFetchAtMs, nowMs: Date.now() });
      if (paceWait > 0) {
        setTimeout(function () { if (alive()) step(); }, paceWait);
        return;
      }
      prevCursor = cursor;
      lastFetchAtMs = Date.now();
      var p;
      try {
        p = host.fetch(req.url, {
          method: req.method,
          headers: req.headers,
          body: req.body,
          credentials: 'include'
        });
      } catch (e) {
        failures += 1;
        bf.cursorFailures = failures;
        step();
        return;
      }
      Promise.resolve(p).then(function (resp) {
        lastRespStatus = resp ? (Math.floor(Number(resp.status)) || 0) : 0;
        // 429 stop (AH-2332 v0.3.21): note the signal and end the
        // dig at once — retrying into the limit (the old failures
        // budget loop) only deepens it. Null text marks "handled".
        if (resp && Math.floor(Number(resp.status)) === 429) {
          try { noteRateLimitSignal(resp.status, null); } catch (e) { /* best-effort */ }
          endCursorDig('rate-limited');
          return null;
        }
        if (!resp || resp.ok === false) throw new Error('cursor page request rejected');
        return resp.text();
      }).then(function (text) {
        if (text === null || text === undefined) return;
        if (!alive()) return;
        pages += 1;
        bf.cursorPagesFetched = pages;
        try {
          var parsed = parseTimelineJson(JSON.parse(text), currentQuery());
          if (parsed && parsed.bottomCursor) {
            state.lastBottomCursor = parsed.bottomCursor;
            cursor = parsed.bottomCursor;
          }
        } catch (e) { /* unparseable page: ingest below still counts it */ }
        // Url+status carried through (v0.3.22) so a successful cursor
        // page also resets the rate-limit ladder like any search hit.
        handleTimelineText(text, req.url, lastRespStatus);
        step();
      }).catch(function () {
        if (bf.cursorDigToken !== token) return;
        failures += 1;
        bf.cursorFailures = failures;
        // Pacing (AH-2332 v0.3.22): failure retries keep the same
        // spacing as successful pages — the error path is exactly
        // where back-to-back requests deepen a limit.
        var failPaceWait = cursorPacingDelayMs({ lastFetchAtMs: lastFetchAtMs, nowMs: Date.now() });
        if (failPaceWait > 0) {
          setTimeout(function () { if (alive()) step(); }, failPaceWait);
          return;
        }
        step();
      });
    };
    step();
  }

  function startBackfill() {
    var bf = state.backfill;
    if (!bf || bf.started || bf.running) return;
    ensureBackfillSnapshot();
    bf.started = true;
    if (bf.initialGapClosed) {
      log('backfill: gap already closed by the initial capture for chunk', bf.chunkKey, '(' + bf.snapshotSize + ' seen ids); no scrolling needed');
      finishBackfill('gap-closed');
      return;
    }
    // Rate-limit backoff (AH-2332 v0.3.21): never start a dig into
    // a running 429 backoff — the visit ends rate-limited (boundary
    // stays open) and the next rotation visit digs after the pause.
    if (isRateLimitedNow()) {
      log('backfill: rate-limited backoff running; dig not started for chunk', bf.chunkKey);
      finishBackfill('rate-limited');
      return;
    }
    bf.running = true;
    bf.status = 'running';
    bf.phase = 'scrolling';
    bf.startAtMs = Date.now();
    bf.lastStepAtMs = bf.startAtMs;
    bf.gapHit = false;
    bf.userScrolled = false;
    bf.newCount = 0;
    bf.activeMs = 0;
    bf.noProgressSteps = 0;
    bf.countAtLastStep = 0;
    bf.deepestScrollId = null;
    bf.deepestAtLastStep = null;
    bf.awaitingRender = false;
    bf.renderWaitStartMs = null;
    bf.deepestAtStepStart = null;
    bf.countAtStepStart = 0;
    bf.stepsDone = 0;
    bf.scrollMovedSteps = 0;
    bf.scrollFailures = 0;
    bf.closeAnchored = false;
    bf.closingIds = null;
    bf.lastWait = false;
    bf.outcome = null;
    // Scroller fallback memory (AH-2328 follow-up): a container
    // that stopped advancing the timeline earlier this visit stays
    // dropped across an in-visit restart; window scrolling resumes.
    bf.scrollerEl = bf.scrollerSwitched ? null : findTimelineScroller();
    // Dwell anchor + saved positions (AH-2328 v0.3.17): the hard
    // deadline anchors at the FIRST dig start of this visit, and
    // the reader's original scroll positions are captured once —
    // in-place restarts continue from the current scroll depth
    // instead of restoring to the top and re-walking the covered
    // segment, which burned the visit under v0.3.16.
    if (!bf.visitDigStartAtMs) bf.visitDigStartAtMs = bf.startAtMs;
    if (!bf.visitPositionsSaved) {
      try { bf.savedWindowY = pageWindow().scrollY || window.scrollY || 0; } catch (e) { bf.savedWindowY = 0; }
      bf.savedContainerTop = bf.scrollerEl ? (bf.scrollerEl.scrollTop || 0) : 0;
      bf.visitPositionsSaved = true;
    }
    bf.scrolledWindow = false;
    bf.scrolledContainer = false;
    // AH-2328 v0.3.18 diagnostics/dig-mode evidence: visibility when
    // the dig started, whether it changed mid-dig, cursor counters.
    bf.visibleAtDigStart = !isHiddenDoc();
    bf.visibilityChangedDuringDig = false;
    bf.digMode = 'scroll';
    bf.cursorPagesFetched = 0;
    bf.cursorFailures = 0;
    bf.cursorStopReason = null;
    bf.cursorDigRunning = false;
    attachBackfillInputListeners();
    log('backfill start: chunk', bf.chunkKey, '| snapshot', bf.snapshotSize, 'seen, newest', bf.snapshotNewestId || '-', ', boundary', bf.boundaryId || '-', '| scroller', bf.scrollerEl ? 'timeline container' : 'window');
    updatePanel();
    // Cursor dig first (AH-2328 v0.3.18): fetch-driven pagination
    // that hidden-tab throttling cannot starve. Falls back to the
    // scroll dig inside runCursorDig when replay stops short.
    if (bf.hadSnapshot && state.searchRequestTemplate && state.lastBottomCursor) {
      runCursorDig();
    } else {
      scheduleBackfillTick();
    }
  }

  function backfillTick() {
    var bf = state.backfill;
    bf.timer = null;
    if (!bf.running) return;
    // Dead error timeline (AH-2332 v0.3.21): recover (Retry/reload
    // on backoff) instead of scrolling a timeline X refuses to
    // paginate. The dig idles while the error state shows; the
    // deadline still bounds the visit if recovery never lands.
    if (maybeRecoverTimelineError()) {
      bf.lastStepAtMs = Date.now();
      scheduleBackfillTick(5000);
      return;
    }
    var now = Date.now();
    // Render-settle gate (AH-2328): the previous scroll step counts
    // only once X has fetched+rendered the next page — deepest
    // captured id advanced or fresh tweets arrived since the step.
    // Poll the DOM path meanwhile (no active time accrues, like a
    // typing wait); fixed-cadence steps outran pagination and the
    // 3-step no-progress stop ended digs before any page mounted.
    if (bf.awaitingRender) {
      try { scanDom(); } catch (e) { /* interval/observer scans still run */ }
      var advancedNow = bf.newCount > (bf.countAtStepStart || 0) ||
        (bf.deepestScrollId && (!bf.deepestAtStepStart || compareTweetIds(bf.deepestScrollId, bf.deepestAtStepStart) < 0));
      var settle = renderSettleDecision({
        awaiting: true,
        gapHit: bf.gapHit,
        advanced: advancedNow,
        waitedMs: bf.renderWaitStartMs ? now - bf.renderWaitStartMs : 0,
        timeoutMs: BACKFILL_RENDER_SETTLE_MS
      });
      if (settle.wait) {
        bf.lastStepAtMs = now;
        scheduleBackfillTick(BACKFILL_SETTLE_POLL_MS);
        return;
      }
      bf.awaitingRender = false;
      bf.renderWaitStartMs = null;
    }
    if (!bf.lastWait) bf.activeMs = accrueBackfillActiveMs(bf.activeMs, bf.lastStepAtMs, now);
    bf.lastStepAtMs = now;
    // Yield of the previous scroll step (first tick has none yet):
    // a step counts toward the no-progress stop (end of the
    // timeline) only when it neither captured a fresh tweet nor
    // advanced the deepest id reached (AH-2301: re-walking seen
    // tweets above an open hole advances the deepest id and must
    // not abort the dig).
    if (bf.stepsDone > 0 && !bf.gapHit) {
      var progressed = bf.newCount > bf.countAtLastStep ||
        (bf.deepestScrollId && (!bf.deepestAtLastStep || compareTweetIds(bf.deepestScrollId, bf.deepestAtLastStep) < 0));
      if (progressed) bf.noProgressSteps = 0;
      else bf.noProgressSteps += 1;
    }
    var decision = decideBackfillStep({
      newCount: bf.newCount,
      activeMs: bf.activeMs,
      nowMs: now,
      deadlineMs: bfDeadline(bf),
      boundaryHit: bf.gapHit,
      noProgressSteps: bf.noProgressSteps,
      userScrolled: bf.userScrolled,
      navigating: !!(state.navigating || state.reloadPending),
      paused: settings.paused,
      rateLimited: isRateLimitedNow(),
      typing: isUserTyping(),
      composerOpen: isComposerOrModalOpen()
    });
    if (decision.action === 'finish') { finishBackfill(decision.outcome); return; }
    if (decision.action === 'wait') {
      if (bf.status !== 'waiting') {
        bf.status = 'waiting';
        log('backfill waiting: typing or composer open');
        updatePanel();
      }
      bf.lastWait = true;
      scheduleBackfillTick();
      return;
    }
    bf.lastWait = false;
    bf.status = 'running';
    // Scroller health (AH-2328 follow-up): a container scroller
    // detached by a re-render is re-found; a container whose
    // settled steps stopped advancing the timeline (2 no-progress
    // steps) is dropped for window scrolling this visit — burning
    // the dig on a scroller that moves nothing was the top-only
    // visit pattern after the v0.3.12 install.
    if (bf.scrollerEl && bf.scrollerEl.isConnected === false) {
      bf.scrollerEl = findTimelineScroller();
      bf.savedContainerTop = bf.scrollerEl ? (bf.scrollerEl.scrollTop || 0) : 0;
    }
    if (bf.scrollerEl && shouldSwitchScroller({ hasScroller: true, noProgressSteps: bf.noProgressSteps })) {
      log('backfill: container scroller stopped advancing the timeline; falling back to window scrolling for this visit');
      bf.scrollerEl = null;
      bf.scrollerSwitched = true;
      bf.noProgressSteps = 0;
    }
    // Reverse retry (AH-2328 v0.3.14): window-only steps that stop
    // advancing the timeline (container-scrolled timeline missed
    // at dig start) adopt a container scroller found now.
    if (!bf.scrollerEl && !bf.scrollerSwitched && bf.noProgressSteps >= 2) {
      var retryEl = findTimelineScroller();
      if (retryEl) {
        bf.scrollerEl = retryEl;
        try { bf.savedContainerTop = retryEl.scrollTop || 0; } catch (e) { bf.savedContainerTop = 0; }
        bf.noProgressSteps = 0;
        log('backfill: window scrolling stopped advancing the timeline; adopting container scroller');
      }
    }
    // Movement proof (AH-2324): a step only counts as engaging the
    // timeline when the scroll position actually changed. Steps that
    // leave the position untouched (wrong scroller, X ignoring the
    // scroll, already clamped) feed the dead-scroll health warning
    // instead of looking like a dig.
    // Both surfaces measured (AH-2328 v0.3.14): steps scroll the
    // container and the window, so either position changing counts.
    var readPos = function () {
      var cTop = 0;
      var wY = 0;
      try { cTop = bf.scrollerEl ? (bf.scrollerEl.scrollTop || 0) : 0; } catch (e) { cTop = 0; }
      try { wY = pageWindow().scrollY || window.scrollY || 0; } catch (e) { wY = 0; }
      return cTop + ':' + wY;
    };
    var posBefore = readPos();
    var scrolled = doBackfillScrollStep();
    var posAfter = readPos();
    if (!scrolled) bf.scrollFailures = (bf.scrollFailures || 0) + 1;
    else if (posAfter !== posBefore) bf.scrollMovedSteps = (bf.scrollMovedSteps || 0) + 1;
    bf.stepsDone += 1;
    bf.countAtLastStep = bf.newCount;
    bf.deepestAtLastStep = bf.deepestScrollId;
    // Same DOM path as live capture: pagination renders are picked
    // up here at once, and via the observer/interval afterwards.
    if (scrolled) { try { scanDom(); } catch (e) { /* next scheduled scan still runs */ } }
    // Settle gate (AH-2328): hold the next step until this step's
    // page has rendered (or the settle timeout passes), instead of
    // blindly scrolling again on the fixed cadence.
    if (scrolled) {
      bf.awaitingRender = true;
      bf.renderWaitStartMs = Date.now();
      bf.deepestAtStepStart = bf.deepestScrollId;
      bf.countAtStepStart = bf.newCount;
    }
    updatePanel();
    scheduleBackfillTick(scrolled ? BACKFILL_SETTLE_POLL_MS : BACKFILL_STEP_MS);
  }

  function finishBackfill(outcome) {
    var bf = state.backfill;
    if (bf.timer) { clearTimeout(bf.timer); bf.timer = null; }
    if (bf.startTimer) { clearTimeout(bf.startTimer); bf.startTimer = null; }
    var wasRunning = bf.running;
    bf.running = false;
    bf.started = true;
    bf.status = 'done';
    bf.phase = 'done';
    bf.outcome = outcome;
    detachBackfillInputListeners();
    // In-visit restart (AH-2328 follow-up, v0.3.17 loop): a
    // no-more/capped dig with wall time left before the effective
    // deadline restarts in place (same frozen snapshot + coverage
    // chain; startBackfill resets only the step counters) instead
    // of leaving the hole for the next cycle. The health/record
    // path below runs only on the FINAL finish, so a restarted dig
    // is one visit. Restarts no longer restore the scroll (v0.3.17):
    // the dig continues downward from its current depth and the
    // reader's saved positions stay captured for the final restore.
    if (shouldRestartBackfill({
      outcome: outcome,
      restarted: bf.restartedThisVisit,
      restartCount: bf.restartCount || 0,
      rateLimited: isRateLimitedNow(),
      deadlineMs: bfDeadline(bf),
      nowMs: Date.now()
    })) {
      bf.restartedThisVisit = true;
      bf.restartCount = (bf.restartCount || 0) + 1;
      bf.started = false;
      bf.status = 'idle';
      bf.phase = 'initial';
      bf.outcome = null;
      bf.awaitingRender = false;
      bf.renderWaitStartMs = null;
      log('backfill: restarting dig in place after', outcome, 'for chunk', bf.chunkKey, '(restart ' + bf.restartCount + '/' + BACKFILL_MAX_RESTARTS + ', boundary', bf.boundaryId || '-', ')');
      scheduleBackfillStart();
      updatePanel();
      return;
    }
    if (wasRunning) restoreBackfillScroll();
    bf.visitDigStartAtMs = null;
    bf.visitPositionsSaved = false;
    bf.restartCount = 0;
    var summary = {
      outcome: outcome,
      newCount: bf.newCount,
      atMs: Date.now(),
      durationMs: bf.startAtMs ? (Date.now() - bf.startAtMs) : 0
    };
    // AH-2301: only a gap-closed finish advances the persisted
    // boundary; capped / no-more / aborted visits leave it in
    // place so the next visit keeps digging toward the same hole.
    var newBoundary = outcome === 'gap-closed'
      ? boundaryOnGapClosed(bf.boundaryId, bf.closingIds, bf.snapshot)
      : null;
    if (newBoundary) bf.boundaryId = newBoundary;
    state.chunkVisitState = recordChunkBackfill(state.chunkVisitState, bf.chunkKey, summary, Date.now(), newBoundary);
    state.chunkVisitDirty = true;
    persistChunkVisitState();
    var health = evaluateBackfillHealth({
      zeroStreak: state.backfillZeroStreak,
      outcome: outcome,
      newCount: bf.newCount,
      hadSnapshot: bf.hadSnapshot,
      paused: settings.paused,
      // GraphQL-aware counters (AH-2524): this load's GraphQL
      // delivery evidence rides along so a healthy GraphQL visit
      // with a closed gap resets instead of counting.
      freshGraphqlThisLoad: state.capturedBySource.graphql,
      graphqlTweetsThisLoad: state.graphqlStats.tweets,
      lastGraphqlAtMs: state.graphqlStats.lastAtMs,
      nowMs: summary.atMs
    });
    if (health.zeroStreak !== state.backfillZeroStreak) {
      state.backfillZeroStreak = health.zeroStreak;
      gmSet('backfillZeroStreak', health.zeroStreak);
      if (health.warn) log('backfill health:', health.warning);
    }
    // Dead-scroll health (AH-2324): visits whose scroll path never
    // engaged — gap closed without scrolling and without a boundary
    // anchor while fresh tweets had arrived, or scrolling that never
    // moved the timeline — warn in the panel after 2 in a row.
    var deadHealth = evaluateDeadScrollHealth({
      deadStreak: state.backfillDeadStreak,
      outcome: outcome,
      stepsDone: bf.stepsDone,
      scrollMovedSteps: bf.scrollMovedSteps,
      closeAnchored: bf.closeAnchored,
      initialFreshCount: bf.initialFreshCount,
      hadSnapshot: bf.hadSnapshot,
      paused: settings.paused,
      // GraphQL-aware counters (AH-2524): same delivery evidence
      // as the backfill-health call above.
      freshGraphqlThisLoad: state.capturedBySource.graphql,
      graphqlTweetsThisLoad: state.graphqlStats.tweets,
      lastGraphqlAtMs: state.graphqlStats.lastAtMs,
      nowMs: summary.atMs
    });
    if (deadHealth.deadStreak !== state.backfillDeadStreak) {
      state.backfillDeadStreak = deadHealth.deadStreak;
      gmSet('backfillDeadStreak', deadHealth.deadStreak);
      if (deadHealth.warn) log('backfill dead-scroll health:', deadHealth.warning);
    }
    log('backfill done: chunk', bf.chunkKey, '| ' + formatBackfillLabel({ status: 'done', outcome: outcome, newCount: bf.newCount }) + ' | boundary', bf.boundaryId || '-');
    updatePanel();
  }

  // SPA navigation onto a different chunk (no page load): stop the
  // old run, re-freeze the snapshot for the new chunk key and
  // backfill it like a fresh load.
  function restartBackfillForChunkChange() {
    var bf = state.backfill;
    if (!bf || !bf.snapshotReady) return;
    if (chunkStateKeyForQuery(currentQuery()) === bf.chunkKey) return;
    if (bf.timer) { clearTimeout(bf.timer); bf.timer = null; }
    if (bf.startTimer) { clearTimeout(bf.startTimer); bf.startTimer = null; }
    var wasRunning = bf.running;
    bf.running = false;
    detachBackfillInputListeners();
    if (wasRunning) restoreBackfillScroll();
    persistChunkVisitStateIfDirty();
    bf.status = 'idle';
    bf.phase = 'initial';
    bf.started = false;
    bf.snapshotReady = false;
    bf.snapshot = new Set();
    bf.snapshotSize = 0;
    bf.hadSnapshot = false;
    bf.snapshotNewestId = null;
    bf.initialGapClosed = false;
    bf.gapHit = false;
    bf.coveredIds = new Set();
    bf.initialFreshCount = 0;
    bf.closeAnchored = false;
    bf.scrollMovedSteps = 0;
    bf.scrollFailures = 0;
    bf.userScrolled = false;
    bf.newCount = 0;
    bf.activeMs = 0;
    bf.noProgressSteps = 0;
    bf.countAtLastStep = 0;
    bf.boundaryId = null;
    bf.closingIds = null;
    bf.deepestScrollId = null;
    bf.deepestAtLastStep = null;
    bf.awaitingRender = false;
    bf.renderWaitStartMs = null;
    bf.deepestAtStepStart = null;
    bf.countAtStepStart = 0;
    bf.restartedThisVisit = false;
    bf.restartCount = 0;
    bf.cursorDigToken = (bf.cursorDigToken || 0) + 1;
    bf.cursorDigRunning = false;
    bf.visitDigStartAtMs = null;
    bf.visitPositionsSaved = false;
    bf.scrollerSwitched = false;
    bf.stepsDone = 0;
    bf.lastStepAtMs = null;
    bf.lastWait = false;
    bf.startAtMs = null;
    bf.outcome = null;
    bf.scrollerEl = null;
    bf.scrolledWindow = false;
    bf.scrolledContainer = false;
    ensureBackfillSnapshot();
    scheduleBackfillStart();
    log('backfill: chunk changed to', bf.chunkKey, '; snapshot re-frozen with', bf.snapshotSize, 'seen ids');
    updatePanel();
  }

  // AH-2301: becoming visible again re-runs a backfill that ended
  // without closing its gap. While hidden, Chrome's intensive timer
  // throttling starves the 1.2s scroll steps (about one wake a
  // minute) and X does not paginate a hidden virtualized timeline,
  // so the visit ends capped/no-more having reached nothing; the
  // persisted boundary keeps the hole open and the visible tab —
  // unthrottled timers, live pagination — digs to it now instead
  // of waiting for the next rotation visit to fail the same way.
  function restartBackfillOnVisible() {
    var bf = state.backfill;
    if (!bf || bf.running || settings.paused) return;
    if (bf.status !== 'done' || !bf.outcome || bf.outcome === 'gap-closed') return;
    if (!bf.snapshotReady) return;
    // AH-2324: keep THIS load's frozen snapshot/boundary/covered
    // chain. Re-freezing from the live visit map here re-anchored
    // the verdict on ids captured earlier in this same load (the
    // fresh first page above the hole), letting the re-run close
    // instantly without digging — the AH-2301 hole-sealing pattern.
    bf.started = false;
    bf.phase = 'initial';
    bf.initialFreshCount = 0;
    bf.initialGapClosed = false;
    bf.awaitingRender = false;
    bf.renderWaitStartMs = null;
    bf.restartedThisVisit = false;
    bf.restartCount = 0;
    bf.gapHit = false;
    bf.closeAnchored = false;
    bf.closingIds = null;
    bf.outcome = null;
    bf.status = 'idle';
    bf.visitDigStartAtMs = null;
    bf.visitPositionsSaved = false;
    // Rate-limit backoff (AH-2332 v0.3.21): becoming visible does
    // not restart a dig into a running 429 pause.
    if (isRateLimitedNow()) {
      log('backfill: tab visible but rate-limited backoff running; unclosed backfill stays parked for chunk', bf.chunkKey);
      updatePanel();
      return;
    }
    scheduleBackfillStart();
    log('backfill: tab visible again; re-running unclosed backfill for chunk', bf.chunkKey, '(boundary', bf.boundaryId || '-', ')');
    updatePanel();
  }

  // ================= AUTO-REFRESH =================
  // Background-tolerant by design: reloads are allowed while hidden.
  // A minimized window is a hidden document and Chrome throttles its
  // timers (about once a minute under intensive throttling), so the
  // reload is scheduled by timestamp deadline on one plain setInterval
  // tick, never chained setTimeout and never tick counting. Minimized
  // running is best-effort, not guaranteed (see X-FEED-COLLECTOR.md).

  function isHiddenDoc() {
    try { return document.visibilityState === 'hidden' || document.hidden === true; } catch (e) { return false; }
  }

  function isUserTyping() {
    try {
      var el = document.activeElement;
      if (!el) return false;
      if (el.isContentEditable) return true;
      var tag = (el.tagName || '').toUpperCase();
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    } catch (e) { return false; }
  }

  // Best-effort composer/modal detector: X renders compose boxes and
  // dialogs into the page only while they are open. A false negative
  // here at worst reloads over an unusually-shaped dialog; the typing
  // check above still protects every focused text field.
  function isComposerOrModalOpen() {
    try {
      if (document.querySelector('[data-testid="tweetTextarea_0"]')) return true;
      if (document.querySelector('[role="dialog"]')) return true;
      return false;
    } catch (e) { return false; }
  }

  // Persist one timer-diagnostics event (AH-2317) and mirror it to
  // the console. GM storage is what survives the reloads that wipe
  // the console, so overnight tick evidence stays readable in the
  // panel export after the fact.
  function recordTimerDiag(event, detail) {
    var atMs = Date.now();
    state.timerDiagLog = appendTimerDiagLog(state.timerDiagLog, atMs, event, detail);
    gmSet('timerDiagLog', state.timerDiagLog);
    log('timer diag:', event, detail || '');
  }

  function setRefreshLog(msg) {
    state.lastRefreshLog = (msg || '') + ' · ' + fmtTime(new Date());
    if (panelEls && panelEls.refreshLogEl) panelEls.refreshLogEl.textContent = state.lastRefreshLog;
  }

  // One best-effort send attempt before reloading. The queue is already
  // persisted in GM storage and tweet-id dedupe survives the reload, so
  // a failed attempt loses nothing: after the reload the restored queue
  // drains through the normal retry loop.
  function attemptFlushBeforeReload() {
    if (settings.paused || !state.queue.length) return Promise.resolve();
    var batch = state.queue.slice(0, MAX_BATCH);
    var ids = batch.map(function (t) { return t.id; });
    var sendP;
    try { sendP = sendBatch(batch); } catch (e) { return Promise.resolve(); }
    var waitP = new Promise(function (resolve) { setTimeout(resolve, 3000); });
    return Promise.race([sendP, waitP]).then(function (result) {
      if (result && result.ok) {
        state.queue = ackSent(state.queue, ids);
        state.sentCount += ids.length;
        state.failures = 0;
        state.collectorStatus = 'ok';
        persistQueue();
        log('pre-reload flush sent', ids.length, 'tweets to collector');
      } else {
        log('pre-reload flush did not complete; queue kept for after reload:', state.queue.length);
      }
    }).catch(function () {
      log('pre-reload flush error; queue kept for after reload:', state.queue.length);
    });
  }

  function doAutoReload(where) {
    if (state.reloadPending || state.navigating) return;
    // Capture health (AH-2288): this refresh ends the current load
    // session. Zero captures this load while the server queries fetch
    // fine is the 15 Dec outage pattern (X renamed its search
    // operation and every response was filtered out) — count it
    // across refreshes and warn in the panel at 2.
    var health = evaluateCaptureHealth({
      capturedThisLoad: state.captured.length,
      zeroStreak: state.zeroCaptureStreak,
      queriesOk: !!(state.queriesFetchedAtMs && !state.queriesStale),
      paused: settings.paused
    });
    if (health.zeroStreak !== state.zeroCaptureStreak) {
      state.zeroCaptureStreak = health.zeroStreak;
      gmSet('zeroCaptureStreak', health.zeroStreak);
      if (health.warn) log('capture health:', health.warning);
    }
    // GraphQL delivery health (AH-2324): DOM captures carried this
    // load but the interceptor parsed zero GraphQL tweets — the
    // backfill only ever sees the rendered viewport then.
    var gqlHealth = evaluateGraphqlHealth({
      zeroStreak: state.graphqlZeroStreak,
      graphqlTweetsThisLoad: state.graphqlStats.tweets,
      freshGraphqlThisLoad: state.capturedBySource.graphql,
      responsesThisLoad: state.graphqlStats.responses,
      searchResponsesThisLoad: state.graphqlStats.searchResponses,
      rateLimitedThisLoad: state.graphqlStats.rateLimited,
      requestsThisLoad: state.graphqlStats.requests,
      hookInstalled: state.graphqlStats.hookInstalled,
      domCapturedThisLoad: state.capturedBySource.dom,
      paused: settings.paused
    });
    if (gqlHealth.zeroStreak !== state.graphqlZeroStreak || gqlHealth.stage !== state.graphqlStage) {
      state.graphqlZeroStreak = gqlHealth.zeroStreak;
      state.graphqlStage = gqlHealth.stage || '';
      gmSet('graphqlZeroStreak', gqlHealth.zeroStreak);
      gmSet('graphqlStage', state.graphqlStage);
      if (gqlHealth.warn) log('graphql health:', gqlHealth.warning);
    }
    // Chunk rotation (AH-2168): on a configured chunk page, the refresh
    // interval moves to the NEXT chunk in priority order instead of
    // reloading the same search. Single-chunk configs just reload.
    // AH-2274: matching is ticker-set tolerant now, and when the page
    // query still matches no chunk, rotation falls back to advancing
    // from the persisted chunkIndex instead of silently plain-reloading
    // the same page — one unmatched page can never pin the tab.
    var chunks = settings.queries || [];
    var pageQuery = currentQuery();
    var idx = chunkIndexForQuery(pageQuery, chunks);
    var rotation = nextRotationTarget(idx, persistedChunkIndex(), chunks.length);
    if (rotation) {
      var nextIdx = rotation.nextIndex;
      state.reloadPending = true;
      state.chunkIndex = nextIdx;
      gmSet('chunkIndex', nextIdx);
      state.lastReloadAt = Date.now();
      gmSet('lastReloadAt', Date.now());
      recordTimerDiag('reload', 'auto-refresh rotation (' + where + ')');
      if (rotation.fallback) {
        log('auto-refresh rotation fallback: page query matches no chunk (' + pageQuery + '); rotating from persisted chunk ' + (rotation.fromIndex + 1) + '/' + chunks.length + ' -> ' + (nextIdx + 1) + '/' + chunks.length);
        setRefreshLog('Page query unmatched (' + pageQuery + '); rotating from persisted chunk ' + (rotation.fromIndex + 1) + '/' + chunks.length + ' to chunk ' + (nextIdx + 1) + '/' + chunks.length + ' (' + where + ')');
        navigateToQuery(chunks[nextIdx], 'auto-refresh rotation (unmatched fallback)', rotation);
      } else {
        log('auto-refresh rotating chunk', rotation.fromIndex + 1 + '/' + chunks.length, '->', nextIdx + 1 + '/' + chunks.length);
        setRefreshLog('Rotating search chunk ' + (nextIdx + 1) + '/' + chunks.length + ' (' + where + ')');
        navigateToQuery(chunks[nextIdx], 'auto-refresh rotation', rotation);
      }
      return;
    }
    state.reloadPending = true;
    state.navStartedAt = Date.now();
    var now = Date.now();
    state.lastReloadAt = now;
    gmSet('lastReloadAt', now);
    recordTimerDiag('reload', 'auto-refresh reload (' + where + ')');
    log('auto-refresh reload (' + where + '), queued:', state.queue.length);
    setRefreshLog('Reloading (' + where + '); queue kept if collector is unreachable');
    persistQueue();
    attemptFlushBeforeReload().then(function () {
      // Reload through the page window too (AH-2277): the sandbox
      // window's reload need not reload the real page.
      try { pageWindow().location.reload(); } catch (e) {
        try { window.location.reload(); } catch (e2) { /* reload unavailable in this context */ }
      }
    });
  }

  function checkAutoRefresh() {
    // Tick stamp (AH-2317): persist every tick so a later load can
    // prove whether ticks ran at all, and log long gaps (frozen /
    // discarded / throttled tab) as persisted diagnostics.
    var tickNow = Date.now();
    var tickGapMsg = describeTickGap(state.lastTickAtMs, tickNow, isHiddenDoc());
    // AH-2328 v0.3.18: widest tick gap this load rides the batch
    // diagnostics, so the server can see throttling severity.
    if (state.lastTickAtMs && tickNow > state.lastTickAtMs) {
      var thisGap = tickNow - state.lastTickAtMs;
      if (!state.maxTickGapThisLoadMs || thisGap > state.maxTickGapThisLoadMs) {
        state.maxTickGapThisLoadMs = thisGap;
      }
    }
    state.lastTickAtMs = tickNow;
    gmSet('lastTickAtMs', tickNow);
    if (tickGapMsg) {
      recordTimerDiag('tick-gap', tickGapMsg);
      setRefreshLog(tickGapMsg);
    }
    // Per-chunk backfill state dirtied by captures persists on this
    // tick (and at backfill finish / before navigation / unload).
    persistChunkVisitStateIfDirty();
    // X error state (AH-2332 v0.3.21): recover even when no dig is
    // running — Retry click / backed-off reload instead of leaving
    // a dead timeline on screen until the next rotation reload.
    maybeRecoverTimelineError();
    // Navigation watchdog (AH-2277): if a navigation/reload set its
    // flags but no page load followed within NAV_WATCHDOG_MS, the
    // navigation did not land (e.g. sandbox location.href no-op).
    // Reset the stuck flags and retry on the skip cadence so one
    // stuck navigation can never silently kill later refreshes.
    if ((state.navigating || state.reloadPending) && state.navStartedAt &&
        shouldResetStuckNav(Date.now(), state.navStartedAt)) {
      var waitedSec = Math.round((Date.now() - state.navStartedAt) / 1000);
      log('navigation watchdog: no page load within ' + waitedSec + 's; resetting stuck navigating/reloadPending flags',
        state.lastRotationAttempt ? ('(last attempt: ' + formatRotationAttempt(state.lastRotationAttempt, (settings.queries || []).length) + ' ' + state.lastRotationAttempt.targetUrl + ')') : '');
      setRefreshLog('Navigation did not land within ' + waitedSec + 's; flags reset, retrying');
      state.navigating = false;
      state.reloadPending = false;
      state.navStartedAt = null;
      state.nextReloadAt = Date.now() + SKIP_RETRY_MS;
      if (state.expectedChunk) schedulePostNavCheck(5000);
      updatePanel();
      return;
    }
    if (state.pendingNavigate && !state.navigating) {
      if (!isUserTyping() && !isComposerOrModalOpen()) {
        state.pendingNavigate = false;
        var deferredIdx = currentChunkIndex();
        navigateToQuery(settings.queries[deferredIdx], 'deferred config change', { fromIndex: deferredIdx, nextIndex: deferredIdx });
        return;
      }
    }
    if (!settings.autoRefresh) return;
    var now = Date.now();
    var hidden = isHiddenDoc();
    if (hidden && shouldStopAfterHidden(now, state.hiddenSinceAt, state.lastCaptureAtMs)) {
      if (!state.stopped) {
        state.stopped = true;
        gmSet('autoRefreshStopped', true);
        recordTimerDiag('stopped', 'auto-refresh stopped after 6h hidden; timer path off until tab visible');
        log('auto-refresh stopped after 6h hidden, reopen the tab to resume');
        setRefreshLog('auto-refresh stopped after 6h hidden, reopen the tab to resume');
      }
      updatePanel();
      return;
    }
    if (!isReloadDue(now, state.nextReloadAt)) return;
    var gate = evaluateReloadGate({
      autoRefreshOn: settings.autoRefresh,
      paused: settings.paused,
      stopped: state.stopped,
      typing: isUserTyping(),
      composerOpen: isComposerOrModalOpen(),
      backfillRunning: !!(state.backfill && state.backfill.running),
      backfillDeadlineMs: state.backfill ? bfDeadline(state.backfill) : 0,
      rateLimitedUntilMs: state.rateLimitedUntilMs,
      nowMs: now
    });
    if (!gate.allow) {
      state.nextReloadAt = now + SKIP_RETRY_MS;
      recordTimerDiag('gate-skip', gate.reason);
      log('auto-refresh skipped:', gate.reason);
      setRefreshLog('Refresh skipped: ' + gate.reason);
      updatePanel();
      return;
    }
    doAutoReload(hidden ? 'hidden' : 'visible');
  }

  function onVisibilityChange() {
    var now = Date.now();
    // AH-2328 v0.3.18: a mid-dig visibility flip is hole-attribution
    // evidence (dig started hidden, reader showed the tab, etc.).
    if (state.backfill && state.backfill.running) state.backfill.visibilityChangedDuringDig = true;
    if (isHiddenDoc()) {
      if (!state.hiddenSinceAt) {
        state.hiddenSinceAt = now;
        gmSet('hiddenSinceAt', now);
      }
      log('tab hidden; auto-refresh continues in background (best-effort while minimized)');
    } else {
      state.hiddenSinceAt = null;
      gmSet('hiddenSinceAt', null);
      if (state.stopped) {
        state.stopped = false;
        gmSet('autoRefreshStopped', false);
        log('tab visible; auto-refresh resumed');
        setRefreshLog('Auto-refresh resumed (tab visible)');
      }
      restartBackfillOnVisible();
    }
    if (settings.autoRefresh) {
      var prevNextReloadAt = state.nextReloadAt;
      state.nextReloadAt = nextReloadAfterVisibility(now, prevNextReloadAt, settings.refreshIntervalMin, isHiddenDoc(), Math.random);
      // Catch-up (AH-2317): an overdue refresh fires on the next
      // tick instead of waiting out a fresh interval after thaw.
      if (!isHiddenDoc() && state.nextReloadAt === now && prevNextReloadAt && prevNextReloadAt <= now) {
        recordTimerDiag('catch-up', 'refresh overdue on visible; firing next tick');
        log('auto-refresh catch-up: refresh was overdue; firing on next tick');
      }
    }
    updatePanel();
  }

  // ================= PANEL =================

  var panelEls = null;

  function makeEl(tag, text) {
    var n = document.createElement(tag);
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function fmtTime(d) {
    if (!d) return '-';
    try {
      var dt = (d instanceof Date) ? d : new Date(d);
      return dt.toLocaleTimeString();
    } catch (e) { return String(d); }
  }

  function createPanel() {
    if (panelEls || !document.body) return;
    try { GM_addStyle('#xfc-panel{position:fixed;right:12px;bottom:12px;z-index:999999;background:#15202b;color:#e7e9ea;border:1px solid #38444d;border-radius:10px;padding:10px 12px;font:13px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;width:300px;box-shadow:0 4px 16px rgba(0,0,0,.4)}#xfc-panel h3{margin:0 0 6px;font-size:13px}#xfc-panel .xfc-row{display:flex;justify-content:space-between;gap:10px;padding:1px 0}#xfc-panel .xfc-row span:first-child{flex:0 0 auto;color:#8b98a5}#xfc-panel .xfc-row span:last-child{font-weight:700;text-align:right;flex:1 1 auto;min-width:0;overflow-wrap:anywhere;font-size:12px}#xfc-panel input{width:100%;box-sizing:border-box;margin:6px 0;padding:4px 6px;border-radius:6px;border:1px solid #38444d;background:#0f1419;color:#e7e9ea}#xfc-panel button{margin:4px 4px 0 0;padding:4px 8px;border-radius:9999px;border:1px solid #38444d;background:#1d9bf0;color:#fff;cursor:pointer}#xfc-panel button.xfc-ghost{background:transparent;color:#e7e9ea}#xfc-panel .xfc-note{margin-top:6px;font-size:11px;color:#8b98a5;overflow-wrap:anywhere}#xfc-panel button.xfc-on{background:#e7e9ea;color:#15202b}#xfc-panel select{background:#0f1419;color:#e7e9ea;border:1px solid #38444d;border-radius:9999px;padding:3px 6px;font:inherit;font-size:12px}#xfc-panel .xfc-actions{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:8px}#xfc-panel .xfc-actions button{margin:0}#xfc-panel button.xfc-link{background:none;border:none;color:#8b98a5;font-size:12px;padding:2px 4px;margin:0;text-decoration:underline;cursor:pointer}#xfc-panel .xfc-util{display:flex;gap:12px;align-items:center;margin-top:6px}#xfc-panel .xfc-settings{display:none;margin-top:6px;border-top:1px solid #38444d;padding-top:2px}#xfc-panel .xfc-details{display:none}#xfc-panel .xfc-warnings{display:none;background:#3b2f0b;color:#ffd479;border:1px solid #8a6d1a;border-radius:6px;padding:6px 8px;margin:6px 0;font-size:12px;overflow-wrap:anywhere}#xfc-panel .xfc-warnings div{padding:2px 0}#xfc-panel .xfc-journal{white-space:pre-line}#xfc-panel .xfc-statusdot{width:10px;height:10px;border-radius:50%;flex:0 0 auto;background:#8b98a5}#xfc-panel .xfc-summary{font-size:12px;color:#e7e9ea;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}#xfc-panel .xfc-detailsbox{display:none;margin-top:6px;border-top:1px solid #38444d;padding-top:6px}'); } catch (e) { /* styling is best effort */ }
    var panel = makeEl('div');
    panel.id = 'xfc-panel';
    var head = makeEl('div');
    head.style.display = 'flex';
    head.style.justifyContent = 'space-between';
    head.style.alignItems = 'center';
    head.style.gap = '8px';
    // Status dot + one-line summary (AH-2355): always visible, even
    // minimized, so health is judgeable without expanding. Both live
    // on the panel itself, never inside the collapsible body.
    var statusDot = makeEl('span');
    statusDot.className = 'xfc-statusdot';
    statusDot.title = 'amber';
    var title = makeEl('h3', 'X Feed Collector');
    title.style.margin = '0';
    title.style.flex = '1 1 auto';
    title.style.minWidth = '0';
    var collapseBtn = makeEl('button', settings.collapsed ? '+' : '-');
    collapseBtn.className = 'xfc-ghost';
    collapseBtn.addEventListener('click', function () {
      settings.collapsed = !settings.collapsed;
      gmSet('collapsed', settings.collapsed);
      body.style.display = settings.collapsed ? 'none' : 'block';
      collapseBtn.textContent = settings.collapsed ? '+' : '-';
    });
    head.appendChild(statusDot);
    head.appendChild(title);
    head.appendChild(collapseBtn);
    panel.appendChild(head);
    var summaryEl = makeEl('div', '-');
    summaryEl.className = 'xfc-summary';
    summaryEl.style.marginTop = '2px';
    panel.appendChild(summaryEl);

    var body = makeEl('div');
    var rows = {};
    function addRow(pair, parent) {
      var row = makeEl('div');
      row.className = 'xfc-row';
      row.appendChild(makeEl('span', pair[0]));
      var val = makeEl('span', '-');
      row.appendChild(val);
      rows[pair[1]] = val;
      parent.appendChild(row);
    }
    // Expanded order (AH-2355): warning banner first (AH-2288 box,
    // hidden when nothing is wrong), then the health row, then the
    // cycle row. Health and cycle rows carry no query text. Every
    // other row is demoted behind the persisted Details toggle
    // (detailsWrap, appended after the controls below); nothing is
    // deleted, only reorganized.
    var warningsEl = makeEl('div');
    warningsEl.className = 'xfc-warnings';
    warningsEl.style.display = 'none';
    body.appendChild(warningsEl);
    // Health row: is capture working right now?
    [['Last capture', 'last'], ['Captured', 'captured'], ['Sent', 'sent']].forEach(function (pair) { addRow(pair, body); });
    // Cycle row: where are we in the rotation cycle?
    [['Chunk', 'chunk'], ['Backfill', 'backfill'], ['Next refresh', 'nextRefresh']].forEach(function (pair) { addRow(pair, body); });
    var detailsWrap = makeEl('div');
    detailsWrap.className = 'xfc-detailsbox';
    detailsWrap.style.display = settings.detailsOpen ? 'block' : 'none';
    [['Version', 'version'], ['Query', 'query'], ['Server query', 'serverQuery'], ['Watched', 'watched'], ['Queued', 'queued'], ['Collector', 'collector'], ['Queries fetched', 'queriesFetched'], ['Query source', 'queriesSource'], ['Generated', 'queriesGenerated'], ['Tickers', 'tickers'], ['Auto-refresh', 'autoRefresh'], ['Last refresh', 'lastRefresh'], ['Visibility', 'visibility'], ['Last rotation', 'lastRotation'], ['Next rotation', 'nextRotation']].forEach(function (pair) { addRow(pair, detailsWrap); });

    // Visible controls (AH-2287): Pause, Auto-refresh and one interval
    // dropdown only. URL inputs live in the collapsed Settings section;
    // Download JSON and the Details toggle are small text links.
    var actions = makeEl('div');
    actions.className = 'xfc-actions';

    var pauseBtn = makeEl('button', settings.paused ? 'Resume' : 'Pause');
    pauseBtn.className = 'xfc-ghost';
    pauseBtn.addEventListener('click', function () {
      settings.paused = !settings.paused;
      gmSet('paused', settings.paused);
      pauseBtn.textContent = settings.paused ? 'Resume' : 'Pause';
      if (!settings.paused) scheduleFlush(0);
      updatePanel();
    });
    actions.appendChild(pauseBtn);

    var autoBtn = makeEl('button', settings.autoRefresh ? 'Auto-refresh: ON' : 'Auto-refresh: OFF');
    autoBtn.addEventListener('click', function () {
      settings.autoRefresh = !settings.autoRefresh;
      gmSet('autoRefresh', settings.autoRefresh);
      if (settings.autoRefresh) {
        state.stopped = false;
        gmSet('autoRefreshStopped', false);
        state.nextReloadAt = computeNextReloadAt(Date.now(), settings.refreshIntervalMin, isHiddenDoc(), Math.random);
        setRefreshLog('Auto-refresh on (' + settings.refreshIntervalMin + ' min hidden ±2 min jitter, 5 min visible)');
      } else {
        setRefreshLog('Auto-refresh off');
      }
      refreshAutoControls();
      updatePanel();
    });
    actions.appendChild(autoBtn);

    var intervalSelect = document.createElement('select');
    intervalSelect.setAttribute('aria-label', 'Refresh interval (minutes, hidden)');
    intervalSelect.title = 'Hidden-tab refresh interval (visible is 5 min)';
    [5, 10, 15].forEach(function (mins) {
      var opt = document.createElement('option');
      opt.value = String(mins);
      opt.textContent = mins + ' min';
      intervalSelect.appendChild(opt);
    });
    intervalSelect.value = String(normalizeRefreshIntervalMin(settings.refreshIntervalMin));
    intervalSelect.addEventListener('change', function () {
      settings.refreshIntervalMin = normalizeRefreshIntervalMin(intervalSelect.value);
      gmSet('refreshIntervalMin', settings.refreshIntervalMin);
      if (settings.autoRefresh) {
        state.nextReloadAt = computeNextReloadAt(Date.now(), settings.refreshIntervalMin, isHiddenDoc(), Math.random);
      }
      setRefreshLog('Refresh interval set to ' + settings.refreshIntervalMin + ' min (hidden, ±2 min jitter; visible is 5 min)');
      refreshAutoControls();
      updatePanel();
    });
    actions.appendChild(intervalSelect);
    body.appendChild(actions);

    var util = makeEl('div');
    util.className = 'xfc-util';
    var settingsBtn = makeEl('button', '⚙ Settings');
    settingsBtn.className = 'xfc-link';
    settingsBtn.setAttribute('aria-expanded', 'false');
    var settingsWrap = makeEl('div');
    settingsWrap.className = 'xfc-settings';
    settingsBtn.addEventListener('click', function () {
      var open = settingsWrap.style.display !== 'block';
      settingsWrap.style.display = open ? 'block' : 'none';
      settingsBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    util.appendChild(settingsBtn);

    var dlBtn = makeEl('button', 'Download JSON');
    dlBtn.className = 'xfc-link';
    dlBtn.addEventListener('click', function () {
      var data = { source: 'x-feed-collector', version: SCRIPT_VERSION, query: currentQuery(), exportedAtISO: new Date().toISOString(), tweets: state.captured, timerDiagnostics: { lastTickAtISO: state.lastTickAtMs ? new Date(state.lastTickAtMs).toISOString() : null, lastReloadAtISO: state.lastReloadAt ? new Date(state.lastReloadAt).toISOString() : null, nextReloadAtISO: state.nextReloadAt ? new Date(state.nextReloadAt).toISOString() : null, stopped: !!state.stopped, hidden: isHiddenDoc(), log: state.timerDiagLog }, graphqlDiagnostics: { responses: state.graphqlStats.responses, tweetsParsed: state.graphqlStats.tweets, emptyResponses: state.graphqlStats.empty, parseFailures: state.graphqlStats.parseFailures, lastGraphqlAtISO: state.graphqlStats.lastAtMs ? new Date(state.graphqlStats.lastAtMs).toISOString() : null, requestsSeen: state.graphqlStats.requests, hookInstalled: !!state.graphqlStats.hookInstalled, hookMethod: state.graphqlStats.hookMethod || null, lastGraphqlUrl: state.graphqlStats.lastUrl || null, failureStage: state.graphqlStage || null, rateLimited: state.graphqlStats.rateLimited, lastHttpStatus: state.graphqlStats.lastHttpStatus || null, lastGraphqlErrors: state.graphqlStats.lastGraphqlErrors, rateLimitedAtISO: state.graphqlStats.rateLimitedAtMs ? new Date(state.graphqlStats.rateLimitedAtMs).toISOString() : null, rateLimitConsecutive: state.rateLimitConsecutive || 0, searchResponses: state.graphqlStats.searchResponses, operationsSeen: state.graphqlStats.operationsSeen, lastDataKeys: state.graphqlStats.lastDataKeys, searchEntries: state.graphqlStats.searchEntries, searchShape: state.graphqlStats.searchShape, ssrPayloads: state.graphqlStats.ssrPayloads, lastSearchUrl: state.graphqlStats.lastSearchUrl || null, capturedBySource: { graphql: state.capturedBySource.graphql, dom: state.capturedBySource.dom }, graphqlZeroStreak: state.graphqlZeroStreak }, backfillDiagnostics: { zeroStreak: state.backfillZeroStreak, deadStreak: state.backfillDeadStreak, chunk: state.backfill.chunkKey || null, boundaryId: state.backfill.boundaryId || null, snapshotSize: state.backfill.snapshotSize || 0, stepsDone: state.backfill.stepsDone || 0, scrollMovedSteps: state.backfill.scrollMovedSteps || 0, initialFreshCount: state.backfill.initialFreshCount || 0, closeAnchored: !!state.backfill.closeAnchored }, dedupeReport: buildDedupeReport(state.dedupeSession), dedupeAudit: auditRecordsForDuplicates(state.captured), captureHealth: buildCaptureHealthReport({ tweets: state.captured, chunkVisitState: state.chunkVisitState, diagnostics: { rateLimited: state.graphqlStats.rateLimited, lastHttpStatus: state.graphqlStats.lastHttpStatus, lastGraphqlErrors: state.graphqlStats.lastGraphqlErrors, rateLimitConsecutive: state.rateLimitConsecutive || 0, graphqlStage: state.graphqlStage || '', backfillOutcome: (state.backfill && state.backfill.lastOutcome) || (state.backfill && state.backfill.outcome) || '', stepsDone: state.backfill ? state.backfill.stepsDone || 0 : 0, scrollMovedSteps: state.backfill ? state.backfill.scrollMovedSteps || 0 : 0 } }) };
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'x-feed-' + Date.now() + '.json';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    });
    util.appendChild(dlBtn);

    // Details toggle (AH-2355): one persisted switch for everything
    // demoted — version, full query texts, rotation rows and notes.
    // Settings and Download JSON above stay visible but small.
    var detailsBtn = makeEl('button', 'Details');
    detailsBtn.className = 'xfc-link';
    detailsBtn.title = 'Version, queries, rotation history and notes';
    detailsBtn.setAttribute('aria-expanded', settings.detailsOpen ? 'true' : 'false');
    util.appendChild(detailsBtn);
    body.appendChild(util);

    // Settings (collapsed by default): both URL inputs and their saves.
    var urlInput = makeEl('input');
    urlInput.type = 'text';
    urlInput.value = settings.collectorUrl;
    urlInput.placeholder = 'Collector URL';
    urlInput.title = 'POST target for captured tweets. Default is local only. A non-localhost host needs an added @connect line in the script.';
    settingsWrap.appendChild(urlInput);
    var saveBtn = makeEl('button', 'Save URL');
    saveBtn.addEventListener('click', function () {
      var v = urlInput.value.trim();
      if (!v) { urlInput.value = settings.collectorUrl; return; }
      settings.collectorUrl = v;
      gmSet('collectorUrl', v);
      state.failures = 0;
      state.collectorStatus = 'idle';
      updatePanel();
      scheduleFlush(0);
    });
    settingsWrap.appendChild(saveBtn);

    var queriesInput = makeEl('input');
    queriesInput.type = 'text';
    queriesInput.value = settings.queriesUrl;
    queriesInput.placeholder = 'Queries URL';
    queriesInput.title = 'GET target for the server-driven watchlist queries (AH-2168). A non-localhost host needs an added @connect line in the script.';
    settingsWrap.appendChild(queriesInput);
    var queriesBtn = makeEl('button', 'Save Queries URL');
    queriesBtn.addEventListener('click', function () {
      var v = queriesInput.value.trim();
      if (!v) { queriesInput.value = settings.queriesUrl; return; }
      settings.queriesUrl = v;
      gmSet('queriesUrl', v);
      fetchServerQueries();
    });
    settingsWrap.appendChild(queriesBtn);
    body.appendChild(settingsWrap);

    var refreshLogEl = makeEl('div', state.lastRefreshLog || '-');
    refreshLogEl.className = 'xfc-note';
    detailsWrap.appendChild(refreshLogEl);

    var shortNote = makeEl('div', PANEL_SHORT_NOTE);
    shortNote.className = 'xfc-note';
    detailsWrap.appendChild(shortNote);
    var detailsEl = makeEl('div', PANEL_DETAILS_TEXT);
    detailsEl.className = 'xfc-note xfc-details';
    detailsEl.style.display = settings.detailsOpen ? 'block' : 'none';
    detailsWrap.appendChild(detailsEl);
    // Rotation journal (AH-2288): last 3 attempts with outcomes,
    // behind the same Details toggle (AH-2355) as the demoted rows.
    var journalEl = makeEl('div', '-');
    journalEl.className = 'xfc-note xfc-details xfc-journal';
    journalEl.style.display = settings.detailsOpen ? 'block' : 'none';
    detailsWrap.appendChild(journalEl);
    body.appendChild(detailsWrap);
    detailsBtn.addEventListener('click', function () {
      var open = detailsWrap.style.display !== 'block';
      settings.detailsOpen = open;
      gmSet('detailsOpen', open);
      detailsWrap.style.display = open ? 'block' : 'none';
      detailsEl.style.display = open ? 'block' : 'none';
      journalEl.style.display = open ? 'block' : 'none';
      detailsBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    body.style.display = settings.collapsed ? 'none' : 'block';
    panel.appendChild(body);
    document.body.appendChild(panel);
    panelEls = { rows: rows, pauseBtn: pauseBtn, urlInput: urlInput, queriesInput: queriesInput, body: body, autoBtn: autoBtn, intervalSelect: intervalSelect, refreshLogEl: refreshLogEl, settingsWrap: settingsWrap, detailsEl: detailsEl, warningsEl: warningsEl, journalEl: journalEl, statusDot: statusDot, summaryEl: summaryEl, detailsBtn: detailsBtn, detailsWrap: detailsWrap };
    refreshAutoControls();
  }

  function refreshAutoControls() {
    if (!panelEls) return;
    if (panelEls.autoBtn) {
      panelEls.autoBtn.textContent = settings.autoRefresh ? 'Auto-refresh: ON' : 'Auto-refresh: OFF';
      panelEls.autoBtn.className = settings.autoRefresh ? '' : 'xfc-ghost';
    }
    if (panelEls.intervalSelect) {
      panelEls.intervalSelect.value = String(normalizeRefreshIntervalMin(settings.refreshIntervalMin));
    }
  }

  function updatePanel() {
    if (!panelEls) return;
    var q = currentQuery();
    var r = panelEls.rows;
    // Warnings first (AH-2355): the banner at the top, the status
    // dot and the minimized summary all derive from this one list.
    var warnings = buildPanelWarnings({
      stallWarning: describeStallWarning(state.landedState, (settings.queries || []).length, persistedChunkIndex()),
      captureWarning: captureHealthWarning(state.zeroCaptureStreak),
      graphqlWarning: graphqlHealthWarning(state.graphqlZeroStreak, state.graphqlStage),
      rateLimitWarning: rateLimitWarningText({
        rateLimitedCount: state.rateLimitConsecutive ? state.graphqlStats.rateLimited : 0,
        backedOffUntilISO: isRateLimitedNow() && state.rateLimitedUntilMs ? new Date(state.rateLimitedUntilMs).toISOString() : ''
      }),
      backfillWarning: backfillHealthWarning(state.backfillZeroStreak),
      deadScrollWarning: deadScrollWarning(state.backfillDeadStreak),
      unmatchedWarning: describeUnmatchedExplainer(q, settings.queries || [], persistedChunkIndex()).warning,
      updateWarning: describeUpdateWarning(SCRIPT_VERSION, state.latestVersion),
      timerStallWarning: describeTimerStallWarning({
        nowMs: Date.now(),
        lastReloadAtMs: state.lastReloadAt,
        visible: !isHiddenDoc(),
        autoRefreshOn: !!settings.autoRefresh,
        stopped: !!state.stopped
      })
    });
    if (panelEls.warningsEl) {
      var warnEl = panelEls.warningsEl;
      while (warnEl.firstChild) warnEl.removeChild(warnEl.firstChild);
      for (var wi = 0; wi < warnings.length; wi++) warnEl.appendChild(makeEl('div', warnings[wi]));
      warnEl.style.display = warnings.length ? 'block' : 'none';
    }
    var panelStatus = derivePanelStatus({
      paused: !!settings.paused,
      stopped: !!state.stopped,
      collectorStatus: state.collectorStatus,
      hasWarning: warnings.length > 0,
      nowMs: Date.now(),
      lastCaptureAtMs: state.lastCaptureAtMs
    });
    if (panelEls.statusDot) {
      panelEls.statusDot.style.background = panelStatus === 'green' ? '#00ba7c' : (panelStatus === 'red' ? '#f4212e' : '#ffad1f');
      panelEls.statusDot.title = panelStatus;
    }
    if (panelEls.summaryEl) {
      var summaryText = formatPanelSummary({
        paused: !!settings.paused,
        stopped: !!state.stopped,
        collectorStatus: state.collectorStatus,
        warnings: warnings,
        graphqlStage: state.graphqlStage,
        capturedCount: state.captured.length,
        lastCaptureAtMs: state.lastCaptureAtMs,
        lastCaptureSource: state.lastCaptureSource,
        chunkLabel: describeChunkMatch(q, settings.queries || [], persistedChunkIndex()).chunkLabel
      });
      panelEls.summaryEl.textContent = summaryText;
      panelEls.summaryEl.title = warnings.length ? warnings[0] : summaryText;
    }
    if (r.version) {
      r.version.textContent = formatVersionLabel(SCRIPT_VERSION);
      r.version.title = describeUpdateWarning(SCRIPT_VERSION, state.latestVersion) || formatVersionLabel(SCRIPT_VERSION);
    }
    r.query.textContent = q || '-';
    r.watched.textContent = queryIsWatched(q) ? 'yes' : 'not in list';
    r.captured.textContent = String(state.captured.length);
    r.sent.textContent = String(state.sentCount);
    r.queued.textContent = String(state.queue.length);
    r.last.textContent = state.lastCaptureAt ? fmtTime(state.lastCaptureAt) + ' (' + (state.lastCaptureSource || '') + ')' : '-';
    r.collector.textContent = state.collectorStatus;
    if (r.autoRefresh) {
      r.autoRefresh.textContent = !settings.autoRefresh ? 'OFF' : (state.stopped ? 'stopped (6h hidden)' : 'ON · ' + settings.refreshIntervalMin + ' min');
    }
    if (r.lastRefresh) r.lastRefresh.textContent = state.lastReloadAt ? fmtTime(state.lastReloadAt) : '-';
    if (r.nextRefresh) {
      r.nextRefresh.textContent = !settings.autoRefresh ? 'off' : (state.stopped ? 'stopped' : (state.nextReloadAt ? fmtTime(state.nextReloadAt) : '-'));
    }
    if (r.visibility) r.visibility.textContent = isHiddenDoc() ? 'hidden' : 'visible';
    // Last rotation attempt (AH-2277): persisted before navigating, so
    // this row is the evidence that survives the reload — compare its
    // target chunk with the Chunk row to see whether it landed.
    if (r.lastRotation) {
      r.lastRotation.textContent = formatRotationAttempt(state.lastRotationAttempt, (settings.queries || []).length);
      r.lastRotation.title = state.lastRotationAttempt ? state.lastRotationAttempt.targetUrl : '';
    }
    // Next rotation target (AH-2287): where the next refresh rotates
    // to, shown before it happens. Same target doAutoReload computes.
    var nextState = describeNextRotation(q, settings.queries || [], persistedChunkIndex());
    if (r.nextRotation) {
      r.nextRotation.textContent = nextState.label;
      r.nextRotation.title = nextState.queryLabel;
    }
    // Backfill outcome (AH-2289): new count plus how the run ended
    // (gap closed / capped / aborted), from the same summary the
    // console log line uses. Tooltip names the chunk + snapshot size.
    if (r.backfill) {
      r.backfill.textContent = formatBackfillLabel(currentBackfillSummary());
      var bfPanel = state.backfill;
      r.backfill.title = bfPanel && bfPanel.chunkKey
        ? ('chunk ' + bfPanel.chunkKey + ' · snapshot ' + bfPanel.snapshotSize + ' seen · newest ' + (bfPanel.snapshotNewestId || '-'))
        : '';
    }
    // Match state (AH-2274): show the chunk this page actually matched,
    // or "unmatched" with the page query plus the persisted chunk the
    // next refresh will rotate from — never silently display the
    // persisted chunk as if this page were on it.
    var matchState = describeChunkMatch(q, settings.queries || [], persistedChunkIndex());
    if (r.serverQuery) { r.serverQuery.textContent = matchState.queryLabel; r.serverQuery.title = matchState.queryLabel; }
    if (r.chunk) { r.chunk.textContent = matchState.chunkLabel; r.chunk.title = matchState.chunkLabel; }
    if (r.queriesFetched) {
      r.queriesFetched.textContent = state.queriesFetchedAtMs
        ? fmtTime(state.queriesFetchedAtMs) + (state.queriesStale ? ' · stale' : '')
        : ('never' + (state.queriesStale ? ' · stale' : ''));
    }
    if (r.queriesSource) { r.queriesSource.textContent = state.queriesSource || 'local default (not fetched yet)'; r.queriesSource.title = r.queriesSource.textContent; }
    if (r.queriesGenerated) r.queriesGenerated.textContent = state.queriesGeneratedAt ? fmtTime(state.queriesGeneratedAt) : '-';
    if (r.tickers) r.tickers.textContent = state.queriesTickerCount ? String(state.queriesTickerCount) : '-';
    // (Warnings banner, status dot and summary are rendered at the
    // top of updatePanel since AH-2355, from the same warnings list.)
    // Rotation journal (AH-2288) behind the details toggle: last 3
    // attempts, from -> to, outcome and time.
    if (panelEls.journalEl) {
      panelEls.journalEl.textContent = 'Rotation history (last 3):\n' +
        formatRotationJournal(state.rotationJournal, (settings.queries || []).length);
    }
    if (panelEls.refreshLogEl && state.lastRefreshLog) panelEls.refreshLogEl.textContent = state.lastRefreshLog;
    if (panelEls.pauseBtn) panelEls.pauseBtn.textContent = settings.paused ? 'Resume' : 'Pause';
    refreshAutoControls();
  }

  function init() {
    createPanel();
    updatePanel();
    if (isHiddenDoc() && !state.hiddenSinceAt) {
      state.hiddenSinceAt = Date.now();
      gmSet('hiddenSinceAt', state.hiddenSinceAt);
    }
    var initNow = Date.now();
    state.lastTickAtMs = initNow;
    gmSet('lastTickAtMs', initNow);
    // Catch-up on load (AH-2317): if no timer refresh has run for
    // over 30 minutes (frozen/discarded tab reloading, stall
    // recovery landing), fire on the first tick instead of arming
    // a fresh full interval and going quiet again.
    if (settings.autoRefresh && isRefreshOverdue(initNow, state.lastReloadAt, TIMER_STALL_WARN_MS)) {
      state.nextReloadAt = initNow;
      recordTimerDiag('catch-up', 'refresh overdue on load (last timer refresh ' + formatElapsedHuman(initNow - Number(state.lastReloadAt)) + ' ago); firing next tick');
    } else {
      state.nextReloadAt = computeNextReloadAt(initNow, settings.refreshIntervalMin, isHiddenDoc(), Math.random);
    }
    state.refreshTimer = setInterval(checkAutoRefresh, REFRESH_TICK_MS);
    document.addEventListener('visibilitychange', onVisibilityChange);
    if (!state.lastRefreshLog) {
      setRefreshLog(settings.autoRefresh
        ? 'Auto-refresh on (' + settings.refreshIntervalMin + ' min hidden ±2 min jitter, 5 min visible); minimized is best-effort, not guaranteed'
        : 'Auto-refresh off');
    }
    updatePanel();
    // Post-navigation self-check (AH-2277): a few seconds after load
    // (SPA URL rewrites settle by then) verify the landed chunk is the
    // expected one; re-navigate if it is not.
    schedulePostNavCheck(4000);
    // Stall detection (AH-2288): record where this load landed; warn
    // in the panel and attempt recovery when refreshes stop moving.
    recordLandedOnLoad();
    state.domTimer = setInterval(scanDom, 10000);
    // SSR GraphQL capture first (AH-2332): the x-web search first page
    // is embedded in the document, not fetched; feeding it before the
    // DOM scan makes (graphql) the last-capture source on a normal
    // load and seeds the cursor-dig template + bottom cursor. One
    // delayed rescan covers payloads streamed in after DOMContentLoaded.
    var ssrFed = captureSsrTimeline();
    if (!ssrFed) {
      setTimeout(function () { captureSsrTimeline(); }, 3000);
    }
    // Catch already-rendered tweets immediately, then watch for new
    // cells (observer callbacks are not timer-throttled when hidden).
    scanDom();
    try {
      if (document.body && typeof MutationObserver === 'function') {
        var domObserver = new MutationObserver(scheduleDomScan);
        domObserver.observe(document.body, { childList: true, subtree: true });
      }
    } catch (e) { /* interval scan still runs */ }
    scheduleFlush(2000);
    // Server queries (AH-2168): fetch on load, then every 15 minutes.
    fetchServerQueries();
    state.queriesTimer = setInterval(fetchServerQueries, QUERIES_FETCH_MS);
    // Stale-version check (AH-2288): on load and hourly, tiny header
    // fetch only, never blocking capture.
    checkForUpdate();
    state.versionTimer = setInterval(checkForUpdate, VERSION_CHECK_MS);
    // Page-realm GraphQL hook retry (AH-2328): document-start may
    // have run before documentElement existed; install now that the
    // DOM is here so pagination responses are captured whole.
    retryPageRealmHook();
    // Scroll-backfill (AH-2289): freeze the snapshot (seeded into
    // dedupe) and start scrolling once the initial capture settles.
    ensureBackfillSnapshot();
    scheduleBackfillStart();
    try { window.addEventListener('beforeunload', persistChunkVisitStateIfDirty); } catch (e) { /* best effort */ }
    // X is a single-page app: refresh the panel query when it navigates.
    try {
      var origPush = history.pushState;
      history.pushState = function () { var r = origPush.apply(this, arguments); updatePanel(); restartBackfillForChunkChange(); schedulePostNavCheck(2500); return r; };
      var origReplace = history.replaceState;
      history.replaceState = function () { var r = origReplace.apply(this, arguments); updatePanel(); restartBackfillForChunkChange(); schedulePostNavCheck(2500); return r; };
      window.addEventListener('popstate', function () { updatePanel(); restartBackfillForChunkChange(); });
    } catch (e) { /* navigation hooks are best effort */ }
    log('ready. version:', formatVersionLabel(SCRIPT_VERSION), '| queries:', settings.queries.join(', '), '| queries source:', state.queriesSource || 'local default', '| collector:', settings.collectorUrl, '| queued from last session:', state.queue.length, '| update:', describeUpdateWarning(SCRIPT_VERSION, state.latestVersion) || 'current');
  }

  installInterceptors();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
