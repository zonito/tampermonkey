// Parser unit tests for scripts/x-feed-collector.user.js — synthetic data only.
// Run: node --test scripts/x-feed-collector.test.mjs
// Every fixture below is invented (fake ids, handles, text). No real X HTML,
// no real tweets, no credentials.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, 'x-feed-collector.user.js'), 'utf8');
const start = src.indexOf('// ================= PARSER START =================');
const end = src.indexOf('// ================= PARSER END =================');
assert.ok(start >= 0 && end > start, 'parser markers present');
const parserSrc = src.slice(start, end);
const mod = { exports: {} };
new Function('module', 'exports', parserSrc + '\nmodule.exports = { DEFAULT_COLLECTOR_URL, DEFAULT_QUERIES, MAX_BATCH, RETRY_DELAYS_MS, isSearchTimelineRequest, currentQueryFromSearch, parseCreatedAt, normalizeTweet, tweetIdFromEntry, resultFromEntry, extractTweetFromEntry, parseTimelineJson, extractDomTweet, dedupeNew, enqueueTweets, ackSent, retryDelayMs, buildCollectorPayload, queryIsWatchedPure };')(mod, mod.exports);
const P = mod.exports;

// --- Synthetic fixtures: invented tweets, never real data. ---

function legacyTweet(overrides) {
  return Object.assign({
    id_str: '1000000000000000001',
    user_id_str: '2000000000000000001',
    full_text: 'Synthetic check: $CBRS momentum is wild today, $NBIS also moving.',
    created_at: 'Mon Dec 14 19:00:00 +0000 2026',
    lang: 'en',
    favorite_count: 42,
    reply_count: 3,
    retweet_count: 7,
    quote_count: 1,
    conversation_id_str: '1000000000000000001',
    entities: {
      symbols: [{ text: 'CBRS' }, { text: 'NBIS' }],
      urls: [{ url: 'https://t.co/synth1', expanded_url: 'https://example.com/synth-story' }],
      hashtags: [{ text: 'synth' }],
      user_mentions: [{ screen_name: 'synth_other' }]
    }
  }, overrides || {});
}

function userLegacy(overrides) {
  return Object.assign({ id_str: '2000000000000000001', name: 'Synth Trader', screen_name: 'synth_trader' }, overrides || {});
}

function resultWith(legacy, user) {
  return {
    legacy: legacy,
    core: { user_results: { result: { legacy: user } } }
  };
}

// Variant A: content.itemContent.tweet_results.result (current shape)
function entryA() {
  return {
    entryId: 'tweet-1000000000000000001',
    content: {
      itemContent: { tweet_results: { result: resultWith(legacyTweet(), userLegacy()) } }
    }
  };
}

// Variant B: quoted/retweet wrapper, real tweet under .tweet
function entryB() {
  return {
    entryId: 'tweet-1000000000000000002',
    content: {
      itemContent: {
        tweet_results: {
          result: {
            tweet: resultWith(legacyTweet({ id_str: '1000000000000000002', full_text: 'Quoted synthetic $NBIS note.' }), userLegacy({ screen_name: 'synth_quoted', name: 'Synth Quoted' }))
          }
        }
      }
    }
  };
}

// Variant C: older content.content.tweetResult.result shape
function entryC() {
  return {
    entryId: 'tweet-1000000000000000003',
    content: {
      content: { tweetResult: { result: resultWith(legacyTweet({ id_str: '1000000000000000003', full_text: 'Old-shape synthetic $CBRS post.' }), userLegacy({ screen_name: 'synth_old', name: 'Synth Old' })) } }
    }
  };
}

function searchTimelineJson() {
  return {
    data: {
      search_by_raw_query: {
        search_timeline: {
          timeline: {
            instructions: [
              {
                type: 'TimelineAddEntries',
                entries: [
                  entryA(),
                  entryB(),
                  entryC(),
                  { entryId: 'cursor-bottom-abc', content: { cursorType: 'Bottom', value: 'synth-bottom-cursor' } },
                  { entryId: 'tweet-1000000000000000001', content: { itemContent: { tweet_results: { result: resultWith(legacyTweet(), userLegacy()) } } } }
                ]
              }
            ]
          }
        }
      }
    }
  };
}

test('header: search pages only, v0.1.0, GM grants, no secrets', () => {
  assert.match(src, /@version\s+0\.1\.0/);
  assert.match(src, /@match\s+https:\/\/x\.com\/search\*/);
  assert.match(src, /@match\s+https:\/\/twitter\.com\/search\*/);
  assert.doesNotMatch(src, /@match\s+https:\/\/x\.com\/(?!search)/);
  assert.match(src, /@grant\s+GM_xmlhttpRequest/);
  assert.match(src, /@grant\s+GM_setValue/);
  assert.match(src, /@grant\s+GM_getValue/);
  assert.equal(P.DEFAULT_COLLECTOR_URL, 'http://127.0.0.1:8765/v1/x-feed');
  assert.deepEqual(P.DEFAULT_QUERIES, ['$CBRS OR $NBIS']);
  assert.doesNotMatch(src, /sk-[A-Za-z0-9]/);
  assert.doesNotMatch(src, /Bearer\s+[A-Za-z0-9]/);
});

test('isSearchTimelineRequest matches only the search operation', () => {
  assert.equal(P.isSearchTimelineRequest('https://x.com/i/api/graphql/AbC123/SearchTimeline', ''), true);
  assert.equal(P.isSearchTimelineRequest('https://x.com/i/api/graphql/AbC123/HomeTimeline', ''), false);
  assert.equal(P.isSearchTimelineRequest('https://x.com/i/api/graphql/AbC123/TweetDetail', ''), false);
  assert.equal(P.isSearchTimelineRequest('https://x.com/i/api/graphql/AbC123/SearchTimeline', '{"operationName":"SearchTimeline"}'), true);
  assert.equal(P.isSearchTimelineRequest('https://x.com/i/api/graphql/AbC123/Other', '{"operationName":"SearchTimeline"}'), true);
  assert.equal(P.isSearchTimelineRequest('https://x.com/search?q=%24CBRS', ''), false);
});

test('parseTimelineJson handles all three nestings and skips cursors', () => {
  const parsed = P.parseTimelineJson(searchTimelineJson(), '$CBRS OR $NBIS');
  assert.equal(parsed.tweets.length, 4, '3 unique entries plus the duplicate id entry is still parsed here; dedupe is a separate step');
  assert.equal(parsed.bottomCursor, 'synth-bottom-cursor');
  const ids = parsed.tweets.map((t) => t.id);
  assert.ok(ids.includes('1000000000000000001'));
  assert.ok(ids.includes('1000000000000000002'));
  assert.ok(ids.includes('1000000000000000003'));
});

test('normalized tweet carries id, author, text, time, counts, symbols, urls', () => {
  const parsed = P.parseTimelineJson(searchTimelineJson(), '$CBRS OR $NBIS');
  const t = parsed.tweets.find((x) => x.id === '1000000000000000001');
  assert.equal(t.authorHandle, 'synth_trader');
  assert.equal(t.authorName, 'Synth Trader');
  assert.equal(t.text, 'Synthetic check: $CBRS momentum is wild today, $NBIS also moving.');
  assert.equal(t.createdAtISO, '2026-12-14T19:00:00.000Z');
  assert.equal(t.url, 'https://x.com/synth_trader/status/1000000000000000001');
  assert.equal(t.likes, 42);
  assert.equal(t.replies, 3);
  assert.equal(t.reposts, 7);
  assert.equal(t.quotes, 1);
  assert.deepEqual(t.symbols, ['$CBRS', '$NBIS']);
  assert.deepEqual(t.urls, ['https://example.com/synth-story']);
  assert.deepEqual(t.hashtags, ['synth']);
  assert.deepEqual(t.mentions, ['synth_other']);
  assert.equal(t.query, '$CBRS OR $NBIS');
  assert.equal(t.source, 'graphql');
  assert.ok(t.capturedAtISO);
});

test('quoted wrapper resolves to the inner tweet', () => {
  const parsed = P.parseTimelineJson(searchTimelineJson(), '$CBRS OR $NBIS');
  const t = parsed.tweets.find((x) => x.id === '1000000000000000002');
  assert.equal(t.authorHandle, 'synth_quoted');
  assert.equal(t.text, 'Quoted synthetic $NBIS note.');
});

test('dedupe: same tweet twice in a session is captured once', () => {
  const seen = new Set();
  const parsed = P.parseTimelineJson(searchTimelineJson(), '$CBRS OR $NBIS');
  const first = P.dedupeNew(parsed.tweets, seen);
  assert.equal(first.length, 3, 'duplicate id in one response collapses to 3 unique');
  const second = P.dedupeNew(P.parseTimelineJson(searchTimelineJson(), '$CBRS OR $NBIS').tweets, seen);
  assert.equal(second.length, 0, 'second identical page adds nothing');
  assert.equal(seen.size, 3);
});

test('queue: enqueue dedupes, ack removes only sent ids', () => {
  const parsed = P.parseTimelineJson(searchTimelineJson(), '$CBRS OR $NBIS');
  const unique = P.dedupeNew(parsed.tweets, new Set());
  let queue = [];
  queue = P.enqueueTweets(queue, unique);
  assert.equal(queue.length, 3);
  queue = P.enqueueTweets(queue, unique);
  assert.equal(queue.length, 3, 're-enqueue of the same ids adds nothing');
  queue = P.ackSent(queue, ['1000000000000000001', '1000000000000000002']);
  assert.equal(queue.length, 1);
  assert.equal(queue[0].id, '1000000000000000003');
  queue = P.ackSent(queue, ['1000000000000000003']);
  assert.equal(queue.length, 0);
});

test('retry delay grows then caps at 120s', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 10].map((f) => P.retryDelayMs(f)), [5000, 15000, 30000, 60000, 120000, 120000, 120000]);
});

test('payload shape: versioned, query-tagged, no credential fields', () => {
  const parsed = P.parseTimelineJson(searchTimelineJson(), '$CBRS OR $NBIS');
  const payload = P.buildCollectorPayload(P.dedupeNew(parsed.tweets, new Set()), { query: '$CBRS OR $NBIS' });
  assert.equal(payload.source, 'x-feed-collector');
  assert.equal(payload.version, '0.1.0');
  assert.equal(payload.query, '$CBRS OR $NBIS');
  assert.equal(payload.tweets.length, 3);
  assert.ok(!('token' in payload) && !('cookie' in payload) && !('password' in payload));
});

test('query watch: $CBRS OR $NBIS watches each leg', () => {
  const q = ['$CBRS OR $NBIS'];
  assert.equal(P.queryIsWatchedPure('$CBRS OR $NBIS', q), true);
  assert.equal(P.queryIsWatchedPure('$CBRS', q), true);
  assert.equal(P.queryIsWatchedPure('$NBIS', q), true);
  assert.equal(P.queryIsWatchedPure('$cbrs', q), true);
  assert.equal(P.queryIsWatchedPure('$MU', q), false);
  assert.equal(P.queryIsWatchedPure('', q), false);
  assert.equal(P.queryIsWatchedPure('$MU', []), true, 'empty list watches everything');
});

test('currentQueryFromSearch reads the q param', () => {
  assert.equal(P.currentQueryFromSearch('?q=%24CBRS%20OR%20%24NBIS&f=live'), '$CBRS OR $NBIS');
  assert.equal(P.currentQueryFromSearch('?f=live'), '');
  assert.equal(P.currentQueryFromSearch(''), '');
});

test('malformed payloads return zero tweets, never throw', () => {
  assert.deepEqual(P.parseTimelineJson(null, ''), { tweets: [], bottomCursor: null });
  assert.deepEqual(P.parseTimelineJson({}, ''), { tweets: [], bottomCursor: null });
  assert.deepEqual(P.parseTimelineJson({ data: {} }, ''), { tweets: [], bottomCursor: null });
  assert.equal(P.parseTimelineJson({ data: { search_by_raw_query: { search_timeline: { timeline: { instructions: [{ type: 'TimelineAddEntries', entries: [{ entryId: 'tweet-9', content: {} }] }] } } } } }, '').tweets.length, 0);
  assert.equal(P.parseCreatedAt('not a date'), null);
  assert.equal(P.parseCreatedAt(null), null);
});

test('DOM fallback extracts id, handle, text and time from a stub article', () => {
  function stubEl(attrs, text) {
    return { getAttribute: (k) => (attrs && attrs[k]) || null, textContent: text || '', href: (attrs && attrs.href) || '' };
  }
  const article = {
    querySelector: (sel) => {
      if (sel === 'a[href*="/status/"]') return stubEl({ href: '/synth_dom/status/1000000000000000009' });
      if (sel === '[data-testid="tweetText"]') return stubEl({}, 'Stub synthetic $CBRS dom post.');
      if (sel === 'time') return stubEl({ datetime: '2026-12-14T19:05:00.000Z' });
      if (sel === '[data-testid="User-Name"]') return stubEl({}, 'Synth Dom\n@synth_dom');
      return null;
    }
  };
  const t = P.extractDomTweet(article, '$CBRS');
  assert.equal(t.id, '1000000000000000009');
  assert.equal(t.authorHandle, 'synth_dom');
  assert.equal(t.authorName, 'Synth Dom');
  assert.equal(t.text, 'Stub synthetic $CBRS dom post.');
  assert.equal(t.createdAtISO, '2026-12-14T19:05:00.000Z');
  assert.deepEqual(t.symbols, ['$CBRS']);
  assert.equal(t.source, 'dom');
  assert.equal(P.extractDomTweet({ querySelector: () => null }, '$CBRS'), null, 'no status link means no tweet');
});

test('interception patches the page window via unsafeWindow, not the sandbox', () => {
  // Tampermonkey sandbox window.fetch patching never sees page requests;
  // the hook must target unsafeWindow (with a window fallback).
  assert.match(src, /@grant\s+unsafeWindow/);
  assert.match(src, /typeof unsafeWindow !== 'undefined'/);
  assert.match(src, /host\.fetch\s*=/);
  assert.match(src, /host\.XMLHttpRequest/);
  assert.doesNotMatch(src, /window\.fetch\s*=/);
  assert.doesNotMatch(src, /XMLHttpRequest\.prototype\.(open|send)\s*=/);
});
