// ==UserScript==
// @name         X Feed Collector
// @namespace    https://github.com/zonito/tampermonkey
// @version      0.1.0
// @description  Read-only collector for X search feeds ($CBRS, $NBIS): captures new tweets from x.com/search with tweet id, author, text, time and counts, dedupes by tweet id, queues for a local collector, never posts, likes or follows.
// @author       Zonito
// @match        https://x.com/search*
// @match        https://twitter.com/search*
// @run-at       document-start
// @grant        GM_addStyle
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      127.0.0.1
// @connect      localhost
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

  var DEFAULT_COLLECTOR_URL = 'http://127.0.0.1:8765/v1/x-feed';
  var DEFAULT_QUERIES = ['$CBRS OR $NBIS'];
  var MAX_BATCH = 25;
  // Retry backoff in ms after consecutive send failures: 5s, 15s, 30s,
  // 60s, 120s, then 120s forever. Nothing is ever dropped for retrying.
  var RETRY_DELAYS_MS = [5000, 15000, 30000, 60000, 120000];

  function isSearchTimelineRequest(url, bodyText) {
    var u = String(url || '');
    if (u.indexOf('/graphql/') !== -1 && u.indexOf('SearchTimeline') !== -1) return true;
    var b = String(bodyText || '');
    if (b && b.indexOf('SearchTimeline') !== -1) return true;
    return false;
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

  // Normalize one legacy tweet object plus its author legacy object into
  // the collector payload shape. Returns null when there is no usable id.
  function normalizeTweet(legacy, userLegacy, source, query) {
    if (!legacy) return null;
    var id = legacy.id_str || (legacy.id != null ? String(legacy.id) : null);
    if (!id) return null;
    var user = userLegacy || {};
    var handle = user.screen_name || null;
    var entities = legacy.entities || {};
    var retweeted = legacy.retweeted_status_result &&
      legacy.retweeted_status_result.result &&
      legacy.retweeted_status_result.result.legacy;
    var quoted = legacy.quoted_status_result &&
      legacy.quoted_status_result.result &&
      legacy.quoted_status_result.result.legacy;
    var views = legacy.views && legacy.views.count;
    return {
      id: String(id),
      url: handle ? 'https://x.com/' + handle + '/status/' + String(id) : null,
      authorHandle: handle,
      authorName: user.name || null,
      authorId: legacy.user_id_str || (user.id_str || null),
      text: legacy.full_text != null ? String(legacy.full_text) : null,
      createdAt: legacy.created_at || null,
      createdAtISO: parseCreatedAt(legacy.created_at),
      lang: legacy.lang || null,
      likes: toCount(legacy.favorite_count),
      replies: toCount(legacy.reply_count),
      reposts: toCount(legacy.retweet_count),
      quotes: toCount(legacy.quote_count),
      views: toCount(views),
      symbols: symbolList(entities),
      hashtags: tagList(entities, 'hashtags'),
      urls: urlList(entities),
      mentions: tagList(entities, 'user_mentions'),
      isRetweet: !!retweeted,
      retweetedId: retweeted && retweeted.id_str ? String(retweeted.id_str) : null,
      isQuote: !!quoted,
      conversationId: legacy.conversation_id_str || null,
      query: query || '',
      source: source || 'graphql',
      capturedAtISO: new Date().toISOString()
    };
  }

  function tweetIdFromEntry(entry) {
    if (!entry) return null;
    var entryId = entry.entryId || '';
    var m = String(entryId).match(/^tweet-(\d+)$/);
    if (m) return m[1];
    return null;
  }

  // Unwrap the tweet result object from one timeline entry. X ships three
  // nestings for the same data; all three are handled so a shape change in
  // one path does not silently drop tweets.
  function resultFromEntry(entry) {
    if (!entry || !entry.content) return null;
    var c = entry.content;
    // Variant A (current): content.itemContent.tweet_results.result
    if (c.itemContent && c.itemContent.tweet_results && c.itemContent.tweet_results.result) {
      return c.itemContent.tweet_results.result;
    }
    // Variant B (older TimelineAddEntries): content.content.tweetResult.result
    if (c.content && c.content.tweetResult && c.content.tweetResult.result) {
      return c.content.tweetResult.result;
    }
    // Variant C: content.itemContent directly holds tweet_results under a
    // different key, or the entry itself is a tweet entry.
    if (c.tweet_results && c.tweet_results.result) return c.tweet_results.result;
    return null;
  }

  function extractTweetFromEntry(entry, query) {
    var result = resultFromEntry(entry);
    if (!result) return null;
    // Quoted / retweet wrappers carry the real tweet under .tweet.
    var inner = result.tweet || result;
    var legacy = inner.legacy;
    if (!legacy) return null;
    var userLegacy = null;
    if (inner.core && inner.core.user_results && inner.core.user_results.result) {
      var u = inner.core.user_results.result;
      userLegacy = (u.legacy) || null;
    }
    // Fallback: some shapes put the author on the outer result.
    if (!userLegacy && result.core && result.core.user_results && result.core.user_results.result) {
      userLegacy = result.core.user_results.result.legacy || null;
    }
    var tweet = normalizeTweet(legacy, userLegacy, 'graphql', query);
    if (tweet) return tweet;
    // Last resort: the entry id itself proves a tweet exists even when the
    // legacy object is missing fields; keep the id so the row is visible.
    var id = tweetIdFromEntry(entry);
    if (!id) return null;
    return {
      id: id, url: null, authorHandle: null, authorName: null, authorId: null,
      text: null, createdAt: null, createdAtISO: null, lang: null,
      likes: null, replies: null, reposts: null, quotes: null, views: null,
      symbols: [], hashtags: [], urls: [], mentions: [],
      isRetweet: false, retweetedId: null, isQuote: false, conversationId: null,
      query: query || '', source: 'graphql', capturedAtISO: new Date().toISOString()
    };
  }

  // Parse a full SearchTimeline GraphQL response object. Returns
  // { tweets, bottomCursor }. Unknown shapes return zero tweets, never throw.
  function parseTimelineJson(json, query) {
    var out = { tweets: [], bottomCursor: null };
    try {
      var data = json && json.data;
      var timeline = data && data.search_by_raw_query &&
        data.search_by_raw_query.search_timeline &&
        data.search_by_raw_query.search_timeline.timeline;
      var instructions = (timeline && timeline.instructions) || [];
      for (var i = 0; i < instructions.length; i++) {
        var inst = instructions[i] || {};
        if (inst.type === 'TimelineReplaceEntry') continue;
        var entries = inst.entries || (inst.entry ? [inst.entry] : []);
        for (var j = 0; j < entries.length; j++) {
          var entry = entries[j] || {};
          var content = entry.content || {};
          if (content.cursorType === 'Bottom' || entry.entryId === 'cursor-bottom') {
            if (content.value) out.bottomCursor = String(content.value);
            continue;
          }
          if (content.cursorType) continue;
          var tweet = extractTweetFromEntry(entry, query);
          if (tweet) out.tweets.push(tweet);
        }
      }
    } catch (e) { /* malformed payload: zero tweets, caller logs the shape */ }
    return out;
  }

  // DOM fallback: extract a tweet from one rendered <article>. The article
  // is any object with querySelector (a real DOM node in the page, a stub
  // in tests). Returns null when no /status/ link is found.
  function extractDomTweet(article, query) {
    if (!article || typeof article.querySelector !== 'function') return null;
    var link = article.querySelector('a[href*="/status/"]');
    if (!link) return null;
    var href = link.getAttribute ? link.getAttribute('href') : (link.href || '');
    var m = String(href || '').match(/\/([^\/]+)\/status\/(\d+)/);
    if (!m) return null;
    var handle = m[1];
    var id = m[2];
    var textEl = article.querySelector('[data-testid="tweetText"]');
    var text = textEl ? (textEl.textContent || '') : '';
    var timeEl = article.querySelector('time');
    var createdAtISO = null;
    if (timeEl && timeEl.getAttribute) createdAtISO = timeEl.getAttribute('datetime') || null;
    var nameEl = article.querySelector('[data-testid="User-Name"]');
    var authorName = null;
    if (nameEl && nameEl.textContent) authorName = String(nameEl.textContent).split('\n')[0].trim() || null;
    var symbols = [];
    var symRe = /\$[A-Za-z]{1,5}\b/g;
    var sm;
    while ((sm = symRe.exec(text)) !== null) symbols.push(sm[0].toUpperCase());
    return {
      id: id,
      url: 'https://x.com/' + handle + '/status/' + id,
      authorHandle: handle,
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
      version: '0.1.0',
      query: (meta && meta.query) || '',
      capturedAtISO: new Date().toISOString(),
      tweets: tweets || []
    };
  }

  // Pure query-watch check. A page query is watched when any $token from
  // a configured query appears in it. '$CBRS OR $NBIS' watches '$CBRS',
  // '$NBIS' and '$CBRS OR $NBIS'. Case-insensitive, ignores '$'.
  function queryIsWatchedPure(q, queries) {
    var list = queries || [];
    if (!list.length) return true;
    var page = String(q || '').toUpperCase().replace(/\$/g, '');
    for (var i = 0; i < list.length; i++) {
      var tokens = String(list[i]).toUpperCase().replace(/\$/g, '').split(/\s+OR\s+/);
      for (var j = 0; j < tokens.length; j++) {
        var tok = tokens[j].trim();
        if (tok && page.indexOf(tok) !== -1) return true;
      }
    }
    return false;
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
    queries: gmGet('queries', DEFAULT_QUERIES.slice()),
    paused: gmGet('paused', false),
    collapsed: gmGet('collapsed', false)
  };

  var state = {
    seen: new Set(),
    captured: [],
    sentCount: 0,
    queue: [],
    failures: 0,
    lastCaptureAt: null,
    lastCaptureSource: null,
    collectorStatus: 'idle',
    flushTimer: null,
    domTimer: null
  };

  // Restore the unsent queue so a reload never silently loses tweets.
  try {
    var savedQueue = gmGet('queue', []);
    if (Array.isArray(savedQueue)) {
      state.queue = savedQueue.filter(function (t) { return t && t.id; });
      for (var qi = 0; qi < state.queue.length; qi++) state.seen.add(state.queue[qi].id);
    }
  } catch (e) { state.queue = []; }

  function persistQueue() {
    gmSet('queue', state.queue);
  }

  function currentQuery() {
    return currentQueryFromSearch(window.location.search);
  }

  function queryIsWatched(q) {
    return queryIsWatchedPure(q, settings.queries || []);
  }

  function ingestTweets(tweets, source) {
    if (!tweets || !tweets.length) return 0;
    var fresh = dedupeNew(tweets, state.seen);
    if (!fresh.length) return 0;
    for (var i = 0; i < fresh.length; i++) state.captured.push(fresh[i]);
    enqueueTweets(state.queue, fresh);
    persistQueue();
    state.lastCaptureAt = new Date();
    state.lastCaptureSource = source;
    log('captured', fresh.length, 'new tweets via', source, '| queued:', state.queue.length);
    updatePanel();
    scheduleFlush(0);
    return fresh.length;
  }

  function handleTimelineJson(json) {
    var q = currentQuery();
    var parsed;
    try { parsed = parseTimelineJson(json, q); } catch (e) { log('parse error', e); return; }
    if (!parsed.tweets.length) return;
    ingestTweets(parsed.tweets, 'graphql');
  }

  function handleTimelineText(text) {
    if (!text) return;
    var json;
    try { json = JSON.parse(text); } catch (e) { return; }
    handleTimelineJson(json);
  }

  function installInterceptors() {
    // Tampermonkey userscripts run in a sandbox, so patching the sandbox
    // window.fetch never sees the page's own requests. Patch the page
    // window (unsafeWindow) instead, falling back to window when that
    // grant is unavailable. X calls SearchTimeline over fetch on the
    // search page; clone the response so the page keeps its own copy.
    var host = window;
    try { if (typeof unsafeWindow !== 'undefined' && unsafeWindow) host = unsafeWindow; } catch (e) { /* window fallback */ }
    if (host.__xfcHooked) return;
    host.__xfcHooked = true;
    try {
      var origFetch = host.fetch;
      if (origFetch) {
        host.fetch = function (input, init) {
          var url = '';
          try { url = typeof input === 'string' ? input : (input && input.url) || ''; } catch (e) { url = ''; }
          var bodyText = '';
          try { bodyText = (init && typeof init.body === 'string') ? init.body : ''; } catch (e) { bodyText = ''; }
          var p = origFetch.apply(this, arguments);
          if (isSearchTimelineRequest(url, bodyText)) {
            p.then(function (resp) {
              try {
                resp.clone().text().then(handleTimelineText).catch(function () { /* ignore */ });
              } catch (e) { /* ignore */ }
            }).catch(function () { /* network error is the page's problem */ });
          }
          return p;
        };
      }
    } catch (e) { log('fetch wrap failed', e); }

    // XHR: same interception for older XHR-based timeline loads.
    try {
      var proto = host.XMLHttpRequest && host.XMLHttpRequest.prototype;
      if (!proto) throw new Error('no page XMLHttpRequest');
      var origOpen = proto.open;
      var origSend = proto.send;
      proto.open = function (method, url) {
        try { this.__xfcUrl = String(url || ''); } catch (e) { this.__xfcUrl = ''; }
        return origOpen.apply(this, arguments);
      };
      proto.send = function (body) {
        var xhr = this;
        var bodyText = '';
        try { bodyText = typeof body === 'string' ? body : ''; } catch (e) { bodyText = ''; }
        if (isSearchTimelineRequest(xhr.__xfcUrl, bodyText)) {
          xhr.addEventListener('load', function () {
            try {
              if (xhr.responseText) handleTimelineText(xhr.responseText);
              else if (xhr.response && typeof xhr.response === 'object') handleTimelineJson(xhr.response);
            } catch (e) { /* ignore */ }
          });
        }
        return origSend.apply(this, arguments);
      };
    } catch (e) { log('xhr wrap failed', e); }
  }

  function sendBatch(batch) {
    var payload = buildCollectorPayload(batch, { query: currentQuery() });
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

  // DOM fallback: runs on an interval and only ever adds tweets the
  // GraphQL path has not seen. Every row it adds is tagged source 'dom'.
  function scanDom() {
    if (settings.paused) return;
    var q = currentQuery();
    var found = [];
    try {
      var articles = document.querySelectorAll('article[data-testid="tweet"]');
      for (var i = 0; i < articles.length; i++) {
        var t = extractDomTweet(articles[i], q);
        if (t) found.push(t);
      }
    } catch (e) { /* X markup changed: fallback just finds nothing */ }
    if (found.length) {
      var n = ingestTweets(found, 'dom');
      if (n) log('dom fallback added', n, 'tweets');
    }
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
    try { return d.toLocaleTimeString(); } catch (e) { return String(d); }
  }

  function createPanel() {
    if (panelEls || !document.body) return;
    try { GM_addStyle('#xfc-panel{position:fixed;right:12px;bottom:12px;z-index:999999;background:#15202b;color:#e7e9ea;border:1px solid #38444d;border-radius:10px;padding:10px 12px;font:13px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;width:250px;box-shadow:0 4px 16px rgba(0,0,0,.4)}#xfc-panel h3{margin:0 0 6px;font-size:13px}#xfc-panel .xfc-row{display:flex;justify-content:space-between;gap:8px}#xfc-panel .xfc-row span:last-child{font-weight:700;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:150px}#xfc-panel input{width:100%;box-sizing:border-box;margin:6px 0;padding:4px 6px;border-radius:6px;border:1px solid #38444d;background:#0f1419;color:#e7e9ea}#xfc-panel button{margin:4px 4px 0 0;padding:4px 8px;border-radius:9999px;border:1px solid #38444d;background:#1d9bf0;color:#fff;cursor:pointer}#xfc-panel button.xfc-ghost{background:transparent;color:#e7e9ea}#xfc-panel .xfc-note{margin-top:6px;font-size:11px;color:#8b98a5}'); } catch (e) { /* styling is best effort */ }
    var panel = makeEl('div');
    panel.id = 'xfc-panel';
    var head = makeEl('div');
    head.style.display = 'flex';
    head.style.justifyContent = 'space-between';
    var title = makeEl('h3', 'X Feed Collector');
    var collapseBtn = makeEl('button', settings.collapsed ? '+' : '-');
    collapseBtn.className = 'xfc-ghost';
    collapseBtn.addEventListener('click', function () {
      settings.collapsed = !settings.collapsed;
      gmSet('collapsed', settings.collapsed);
      body.style.display = settings.collapsed ? 'none' : 'block';
      collapseBtn.textContent = settings.collapsed ? '+' : '-';
    });
    head.appendChild(title);
    head.appendChild(collapseBtn);
    panel.appendChild(head);

    var body = makeEl('div');
    var rows = {};
    [['Query', 'query'], ['Watched', 'watched'], ['Captured', 'captured'], ['Sent', 'sent'], ['Queued', 'queued'], ['Last capture', 'last'], ['Collector', 'collector']].forEach(function (pair) {
      var row = makeEl('div');
      row.className = 'xfc-row';
      row.appendChild(makeEl('span', pair[0]));
      var val = makeEl('span', '-');
      row.appendChild(val);
      rows[pair[1]] = val;
      body.appendChild(row);
    });

    var urlInput = makeEl('input');
    urlInput.type = 'text';
    urlInput.value = settings.collectorUrl;
    urlInput.placeholder = 'Collector URL';
    urlInput.title = 'POST target for captured tweets. Default is local only. A non-localhost host needs an added @connect line in the script.';
    body.appendChild(urlInput);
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
    body.appendChild(saveBtn);

    var dlBtn = makeEl('button', 'Download JSON');
    dlBtn.addEventListener('click', function () {
      var data = { source: 'x-feed-collector', version: '0.1.0', query: currentQuery(), exportedAtISO: new Date().toISOString(), tweets: state.captured };
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'x-feed-' + Date.now() + '.json';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    });
    body.appendChild(dlBtn);

    var pauseBtn = makeEl('button', settings.paused ? 'Resume' : 'Pause');
    pauseBtn.className = 'xfc-ghost';
    pauseBtn.addEventListener('click', function () {
      settings.paused = !settings.paused;
      gmSet('paused', settings.paused);
      pauseBtn.textContent = settings.paused ? 'Resume' : 'Pause';
      if (!settings.paused) scheduleFlush(0);
      updatePanel();
    });
    body.appendChild(pauseBtn);

    var note = makeEl('div', 'Read-only. Never likes, posts, follows or DMs. Tweets stay queued until the collector answers.');
    note.className = 'xfc-note';
    body.appendChild(note);

    body.style.display = settings.collapsed ? 'none' : 'block';
    panel.appendChild(body);
    document.body.appendChild(panel);
    panelEls = { rows: rows, pauseBtn: pauseBtn, urlInput: urlInput, body: body };
  }

  function updatePanel() {
    if (!panelEls) return;
    var q = currentQuery();
    var r = panelEls.rows;
    r.query.textContent = q || '-';
    r.watched.textContent = queryIsWatched(q) ? 'yes' : 'not in list';
    r.captured.textContent = String(state.captured.length);
    r.sent.textContent = String(state.sentCount);
    r.queued.textContent = String(state.queue.length);
    r.last.textContent = state.lastCaptureAt ? fmtTime(state.lastCaptureAt) + ' (' + (state.lastCaptureSource || '') + ')' : '-';
    r.collector.textContent = state.collectorStatus;
  }

  function init() {
    createPanel();
    updatePanel();
    state.domTimer = setInterval(scanDom, 10000);
    scheduleFlush(2000);
    // X is a single-page app: refresh the panel query when it navigates.
    try {
      var origPush = history.pushState;
      history.pushState = function () { var r = origPush.apply(this, arguments); updatePanel(); return r; };
      var origReplace = history.replaceState;
      history.replaceState = function () { var r = origReplace.apply(this, arguments); updatePanel(); return r; };
      window.addEventListener('popstate', updatePanel);
    } catch (e) { /* navigation hooks are best effort */ }
    log('ready. queries:', settings.queries.join(', '), '| collector:', settings.collectorUrl, '| queued from last session:', state.queue.length);
  }

  installInterceptors();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
