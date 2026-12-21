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
new Function('module', 'exports', parserSrc + '\nmodule.exports = { SCRIPT_VERSION, SCRIPT_UPDATE_URL, VERSION_CHECK_MS, VERSION_HEADER_BYTES, DEFAULT_COLLECTOR_URL, DEFAULT_QUERIES, DEFAULT_QUERIES_URL, QUERIES_FETCH_MS, parseSearchQueryConfig, queriesEqual, chunkIndexForQuery, tickerSetFromQuery, tickerSetsEqual, nextRotationTarget, describeChunkMatch, describeUnmatchedExplainer, PANEL_SHORT_NOTE, PANEL_DETAILS_TEXT, formatVersionLabel, describeNextRotation, nextChunkIndex, buildSearchUrl, SEARCH_FILTER_SUFFIX, tickerCountOf, NAV_WATCHDOG_MS, MAX_POSTNAV_RETRIES, buildRotationAttempt, formatRotationAttempt, urlsEquivalentForNavigation, shouldResetStuckNav, decidePostNavCheck, ROTATION_JOURNAL_MAX, buildRotationJournalEntry, sanitizeRotationJournal, appendRotationJournal, updateLatestRotationOutcome, formatRotationJournal, evaluateRotationOutcome, describeStallWarning, decideStallRecovery, evaluateCaptureHealth, captureHealthWarning, buildPanelWarnings, parseScriptVersion, compareVersions, isNewerVersion, describeUpdateWarning, MAX_BATCH, RETRY_DELAYS_MS, SEARCH_OPERATION_NAMES, isSearchTimelineRequest, isGraphqlRequest, buildPageHookSource, operationNameFromUrl, extractSsrGraphqlPayloads, findSearchOperationInSsr, buildSsrSearchTemplate, currentQueryFromSearch, parseCreatedAt, normalizeTweet, tweetIdFromEntry, resultFromEntry, extractTweetFromEntry, tweetsFromModuleEntry, parseTimelineJson, describeSearchShape, isTweetLikeObject, findTweetObject, collectTweetObjects, statusRefFromHref, domTextFromContainer, extractDomTweetFromRef, extractDomTweet, RECORD_ID_PREFIX, DEDUPE_SEEN_MAX, recordIdForId, idFromRecordId, recordIdForTweet, rejectedReasonForRecord, withStableRecordId, emptyDedupeSession, buildDedupeReport, formatDedupeReport, ingestBatchIdempotent, recordDedupeOutcome, auditRecordsForDuplicates, sanitizeDedupeSeenIds, dedupeNew, enqueueTweets, ackSent, retryDelayMs, buildCollectorPayload, queryIsWatchedPure, REFRESH_INTERVALS_MIN, DEFAULT_REFRESH_INTERVAL_MIN, VISIBLE_REFRESH_MS, HIDDEN_JITTER_MS, REFRESH_TICK_MS, SKIP_RETRY_MS, SIX_HOURS_MS, normalizeRefreshIntervalMin, resolveRefreshIntervalMs, computeNextReloadAt, isReloadDue, evaluateReloadGate, shouldStopAfterHidden, TIMER_STALL_WARN_MS, TICK_GAP_WARN_MS, TIMER_DIAG_MAX, formatElapsedHuman, isRefreshOverdue, describeTimerStallWarning, describeTickGap, nextReloadAfterVisibility, sanitizeTimerDiagLog, appendTimerDiagLog, BACKFILL_MAX_NEW, BACKFILL_TIME_CAP_MS, BACKFILL_STEP_MS, BACKFILL_START_DELAY_MS, BACKFILL_NO_PROGRESS_MAX, BACKFILL_ACTIVE_GAP_CAP_MS, BACKFILL_ROTATION_BUFFER_MS, BACKFILL_FALLBACK_WINDOW_MS, BACKFILL_RENDER_SETTLE_MS, BACKFILL_SETTLE_POLL_MS, BACKFILL_RESTART_MIN_REMAINING_MS, BACKFILL_MAX_RESTARTS, BACKFILL_HARD_DWELL_MS, renderSettleDecision, shouldRestartBackfill, RATE_LIMIT_BACKOFF_BASE_MS, RATE_LIMIT_BACKOFF_CAP_MS, CURSOR_DIG_PACE_MS, graphqlErrorsOf, isRateLimitResponse, rateLimitBackoffMs, rateLimitSuccessResetsBackoff, cursorPacingDelayMs, isTimelineErrorText, errorRecoveryDecision, rateLimitWarningText, shouldSwitchScroller, CHUNK_SEEN_IDS_MAX, BACKFILL_OUTCOMES, chunkStateKeyForQuery, compareTweetIds, newestTweetId, sanitizeBackfillSummary, sanitizeChunkVisitEntry, sanitizeChunkVisitState, upsertChunkSeenIds, recordChunkBackfill, idsIntersectSnapshot, accrueBackfillActiveMs, decideBackfillStep, backfillDeadlineMs, backfillHardDeadlineMs, effectiveBackfillDeadlineMs, formatBackfillLabel, BACKFILL_GRAPHQL_RECENT_MS, graphqlDeliveredRecently, graphqlBackfillHealthy, backfillHealthWarning, evaluateBackfillHealth, oldestTweetId, idsReachBoundary, boundaryOnGapClosed, primaryStatusRef, tweetIdsOf, batchHasPrevAnchor, batchClosesGap, pruneChunkVisitStateForChunks, deadScrollWarning, evaluateDeadScrollHealth, graphqlFailureStage, evaluateGraphqlHealth, graphqlHealthWarning, CURSOR_DIG_MAX_PAGES, CURSOR_DIG_MAX_FAILURES, buildCursorPageRequest, cursorDigDecision, buildVisitDiagnostics, PANEL_STALE_MS, panelCaptureIsFresh, derivePanelStatus, panelWarningHeadline, formatPanelClock, formatPanelSummary, CAPTURE_HOLE_THRESHOLD_MS, CAPTURE_HOLE_CAUSES, classifyHoleCause, detectChunkHoles, buildCaptureHealthReport, formatCaptureHealthReport, runCaptureHealthSelfTest };')(mod, mod.exports);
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

// Current Relay-shape search response (live x-web, Dec 2026): snake_case
// entry ids, content.__typename, details/counts/core, no legacy text/id.
function relayUserResult(handle, name) {
  return {
    __typename: 'User',
    rest_id: 'u-' + handle,
    core: { screen_name: handle, name: name || handle }
  };
}

function relayTweet(id, handle, name, text, overrides) {
  const base = {
    __typename: 'Tweet',
    rest_id: id,
    core: { user_results: { result: relayUserResult(handle, name) } },
    details: {
      created_at_ms: Date.UTC(2026, 11, 18, 11, 5, 0),
      full_text: text,
      display_text_range: [0, text.length],
      hashtag_entities: [{ indices: [0, 9], text: 'relaytag' }],
      cashtag_entities: [{ indices: [10, 16], text: 'RELAY', tag: { info: { info: { ticker: 'RELAY' } } } }]
    },
    counts: { reply_count: 2, retweet_count: 3, favorite_count: 11, quote_count: 1 },
    legacy: { lang: 'en', conversation_id_str: id },
    views: { count: '420' },
    url_entities: [{
      url: 'https://t.co/relay1',
      expanded_url: 'https://example.com/relay-story',
      display_url: 'example.com/relay-story',
      indices: [40, 56]
    }],
    media_entities2: [{ type: 'photo', media_url_https: 'https://pbs.twimg.com/media/synth-relay.jpg' }],
    mention_entities: [{ id_str: 'u-other', screen_name: 'synth_other', indices: [0, 5] }],
    reply_to_results: { rest_id: '1000000000000000000' },
    reply_to_user_results: { result: { core: { screen_name: 'synth_parent' } } }
  };
  return Object.assign(base, overrides || {});
}

function relayEntry(id, tweet, opts) {
  const o = opts || {};
  const result = o.visibility
    ? { __typename: 'TweetWithVisibilityResults', tweet: tweet }
    : tweet;
  const tweetResults = { rest_id: id, id: 'opaque-' + id, result: result };
  if (o.module) {
    return {
      entry_id: 'tweet-' + id,
      sort_index: id,
      content: {
        __typename: 'TimelineTimelineModule',
        items: [{
          entry_id: 'conv-1-tweet-' + id,
          item: { itemContent: { __typename: 'TimelineTweet', tweet_results: tweetResults } }
        }]
      }
    };
  }
  return {
    entry_id: 'tweet-' + id,
    sort_index: id,
    content: {
      __typename: 'TimelineTimelineItem',
      itemContent: { __typename: 'TimelineTweet', tweet_results: tweetResults }
    }
  };
}

function relaySearchTimelineJson() {
  const t101 = relayTweet('1000000000000000101', 'synth_relay', 'Synth Relay', 'Relay shape $RELAY synthetic post #relaytag');
  const t102 = relayTweet('1000000000000000102', 'synth_hidden', 'Synth Hidden', 'Synthetic visibility-wrapper tweet.');
  const t103 = relayTweet('1000000000000000103', 'synth_relay', 'Synth Relay', 'Synthetic quote commentary.', {
    quoted_tweet_results: {
      result: relayTweet('1000000000000000113', 'synth_quoted', 'Synth Quoted', 'Synthetic quoted relay post.')
    }
  });
  const t104 = relayTweet('1000000000000000104', 'synth_relay', 'Synth Relay', 'Synthetic repost wrapper text.', {
    legacy: {
      lang: 'en',
      conversation_id_str: '1000000000000000104',
      retweeted_status_results: {
        result: relayTweet('1000000000000000114', 'synth_orig', 'Synth Orig', 'Synthetic original repost text.')
      }
    }
  });
  const t105 = relayTweet('1000000000000000105', 'synth_module', 'Synth Module', 'Synthetic module-card reply.');
  const t106 = relayTweet('1000000000000000106', 'synth_added', 'Synth Added', 'Synthetic add-to-module tweet.');
  const t107 = relayTweet('1000000000000000107', 'synth_pin', 'Synth Pin', 'Synthetic pinned tweet.');
  const t108 = relayTweet('1000000000000000108', 'synth_replace', 'Synth Replace', 'Synthetic replaced tweet.');
  return {
    data: {
      search_by_raw_query: {
        search_timeline: {
          timeline: {
            instructions: [
              {
                __typename: 'TimelinePinEntry',
                entry: relayEntry('1000000000000000107', t107)
              },
              {
                __typename: 'TimelineAddEntries',
                entries: [
                  {
                    entry_id: 'cursor-top-1',
                    sort_index: '1',
                    content: { __typename: 'TimelineTimelineCursor', cursor_type: 'Top', value: 'synth-relay-top' }
                  },
                  relayEntry('1000000000000000101', t101),
                  relayEntry('1000000000000000102', t102, { visibility: true }),
                  relayEntry('1000000000000000103', t103),
                  relayEntry('1000000000000000104', t104),
                  relayEntry('1000000000000000105', t105, { module: true }),
                  {
                    entry_id: 'cursor-bottom-1',
                    sort_index: '9',
                    content: {
                      __typename: 'TimelineTimelineCursor',
                      cursor_type: 'Bottom',
                      value: 'synth-relay-bottom',
                      stop_on_empty_response: false
                    }
                  }
                ]
              },
              {
                __typename: 'TimelineAddToModule',
                module_entry_id: 'module-1',
                module_item_entry_id: 'module-1-tweet-1000000000000000106',
                prepend: false,
                module_items: [{
                  entry_id: 'module-1-tweet-1000000000000000106',
                  item: {
                    itemContent: {
                      __typename: 'TimelineTweet',
                      tweet_results: {
                        rest_id: '1000000000000000106',
                        id: 'opaque-1000000000000000106',
                        result: t106
                      }
                    }
                  }
                }]
              },
              {
                __typename: 'TimelineReplaceEntry',
                entry_id_to_replace: 'tweet-old',
                entry: relayEntry('1000000000000000108', t108)
              }
            ]
          }
        }
      }
    }
  };
}

test('header: search pages only, v0.3.26, GM grants, no secrets', () => {
  assert.match(src, /@version\s+0\.3\.26/);
  assert.doesNotMatch(src, /@version\s+0\.3\.25(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.24(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.23(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.22(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.21(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.20(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.19(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.18(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.17(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.16(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.15(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.14(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.13(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.12(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.11(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.10(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.9(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.7(\s|$)/);
  assert.doesNotMatch(src, /@version\s+0\.3\.6/);
  assert.doesNotMatch(src, /@version\s+0\.3\.5/);
  assert.match(src, /@match\s+https:\/\/x\.com\/search\*/);
  assert.match(src, /@match\s+https:\/\/twitter\.com\/search\*/);
  assert.doesNotMatch(src, /@match\s+https:\/\/x\.com\/(?!search)/);
  assert.match(src, /@grant\s+GM_xmlhttpRequest/);
  assert.match(src, /@grant\s+GM_setValue/);
  assert.match(src, /@grant\s+GM_getValue/);
  assert.match(src, /@grant\s+GM_addElement/);
  assert.equal(P.DEFAULT_COLLECTOR_URL, 'http://127.0.0.1:8400/v1/vendors/x/search-feed');
  assert.match(src, /@connect\s+localhost/);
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

test('AH-2262: renamed SearchByRawQuery operation matches (GET path and POST body)', () => {
  assert.deepEqual(P.SEARCH_OPERATION_NAMES, ['SearchTimeline', 'SearchByRawQuery']);
  // jf frontend: persisted Relay query, GET with variables in the query
  // string and the operation name in the URL path.
  const getUrl = 'https://x.com/i/api/graphql/r366Do04o3UcgDhSGjgmOg/SearchByRawQuery?variables=%7B%22rawQuery%22%3A%22%24NVDA%22%7D';
  assert.equal(P.isSearchTimelineRequest(getUrl, ''), true);
  // POST persisted form carries only {queryId, variables} (no name):
  // the name matcher misses it, the generic GraphQL net catches it.
  const postBody = '{"queryId":"r366Do04o3UcgDhSGjgmOg","variables":{"rawQuery":"$NVDA"}}';
  assert.equal(P.isSearchTimelineRequest('https://x.com/i/api/graphql/r366Do04o3UcgDhSGjgmOg/SearchByRawQuery', postBody), true, 'name in URL path still matches');
  assert.equal(P.isSearchTimelineRequest('https://x.com/i/api/graphql/r366Do04o3UcgDhSGjgmOg', postBody), false, 'nameless POST body misses the name matcher');
  assert.equal(P.isGraphqlRequest('https://x.com/i/api/graphql/r366Do04o3UcgDhSGjgmOg'), true, 'generic net inspects it; parser decides');
  assert.equal(P.isGraphqlRequest(getUrl), true);
  assert.equal(P.isGraphqlRequest('https://x.com/search?q=%24NVDA'), false);
  assert.equal(P.isSearchTimelineRequest('https://x.com/i/api/graphql/AbC123/HomeTimeline', '{"operationName":"HomeTimeline"}'), false, 'other operations stay unmatched by name');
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

test('AH-2692: stable recordId is independent of query, source and capture time', () => {
  const parsed = P.parseTimelineJson(searchTimelineJson(), '$CBRS OR $NBIS');
  const t = parsed.tweets.find((x) => x.id === '1000000000000000001');
  assert.equal(t.recordId, 'x:tweet:1000000000000000001');
  assert.equal(P.RECORD_ID_PREFIX, 'x:tweet:');
  assert.equal(P.recordIdForId('1000000000000000001'), 'x:tweet:1000000000000000001');
  assert.equal(P.idFromRecordId('x:tweet:1000000000000000001'), '1000000000000000001');
  // Same tweet re-delivered via another source/query/time keeps identity.
  const redelivered = { id: '1000000000000000001', query: '$MU', source: 'dom', capturedAtISO: '2030-01-01T00:00:00.000Z', text: 'different text' };
  assert.equal(P.recordIdForTweet(redelivered), t.recordId);
  assert.equal(P.recordIdForTweet({ tweet_id: '1000000000000000002' }), 'x:tweet:1000000000000000002');
  assert.equal(P.withStableRecordId(redelivered).recordId, t.recordId);
  assert.equal(redelivered.recordId, undefined, 'withStableRecordId does not mutate the original');
});

test('AH-2692: seeded duplicate record inserts exactly once', () => {
  const seen = new Set();
  const rec = { id: '1000000000000000101', text: 'seeded duplicate' };
  const first = P.ingestBatchIdempotent([rec, rec, Object.assign({}, rec)], seen);
  assert.equal(first.inserted.length, 1);
  assert.equal(first.inserted[0].recordId, 'x:tweet:1000000000000000101');
  assert.deepEqual(first.report, { seen: 3, inserted: 1, duplicate: 2, rejected: 0, rejectedByReason: {} });
  const again = P.ingestBatchIdempotent([rec], seen);
  assert.equal(again.inserted.length, 0, 're-delivery of the same record inserts zero');
  assert.equal(again.report.duplicate, 1);
  assert.equal(seen.size, 1);
});

test('AH-2692: full-chunk replay inserts exactly once', () => {
  const seen = new Set();
  const session = P.emptyDedupeSession();
  const chunk = P.parseTimelineJson(searchTimelineJson(), '$CBRS OR $NBIS').tweets;
  assert.equal(chunk.length, 4, 'fixture chunk carries one in-chunk duplicate id');
  const first = P.ingestBatchIdempotent(chunk, seen);
  P.recordDedupeOutcome(session, first);
  assert.equal(first.inserted.length, 3);
  const replay = P.ingestBatchIdempotent(P.parseTimelineJson(searchTimelineJson(), '$CBRS OR $NBIS').tweets, seen);
  const report = P.recordDedupeOutcome(session, replay);
  assert.equal(replay.inserted.length, 0, 'replaying the whole captured chunk inserts zero duplicates');
  assert.equal(replay.report.duplicate, 4);
  assert.deepEqual(report, { seen: 8, inserted: 3, duplicate: 5, rejected: 0, rejectedByReason: {} });
  assert.equal(P.formatDedupeReport(report), 'dedupe: seen=8 inserted=3 duplicate=5 rejected=0');
  // Queue-level re-delivery is likewise a no-op.
  let queue = [];
  queue = P.enqueueTweets(queue, first.inserted);
  queue = P.enqueueTweets(queue, first.inserted);
  assert.equal(queue.length, 3);
});

test('AH-2692: out-of-order fixtures insert exactly once with identical reports', () => {
  const chunk = P.parseTimelineJson(searchTimelineJson(), '$CBRS OR $NBIS').tweets;
  const forwardSeen = new Set();
  const forward = P.ingestBatchIdempotent(chunk, forwardSeen);
  const shuffled = [chunk[3], chunk[1], chunk[0], chunk[2], chunk[1], chunk[3]];
  const shuffledSeen = new Set();
  const shuffledResult = P.ingestBatchIdempotent(shuffled, shuffledSeen);
  assert.deepEqual(shuffledResult.inserted.map((t) => t.id).sort(), forward.inserted.map((t) => t.id).sort());
  assert.deepEqual(
    { seen: shuffledResult.report.seen, inserted: shuffledResult.report.inserted, duplicate: shuffledResult.report.duplicate, rejected: shuffledResult.report.rejected },
    { seen: 6, inserted: 3, duplicate: 3, rejected: 0 }
  );
  // Interleaved re-delivery in a different order still adds nothing.
  const late = P.ingestBatchIdempotent([chunk[2], chunk[0]], shuffledSeen);
  assert.equal(late.inserted.length, 0);
  assert.equal(late.report.duplicate, 2);
});

test('AH-2692: rejected records carry reasons and are never inserted', () => {
  const seen = new Set();
  const result = P.ingestBatchIdempotent([null, {}, { id: '' }, { id: 'not-numeric' }, { id: '1000000000000000201' }], seen);
  assert.equal(result.inserted.length, 1);
  assert.equal(result.rejected.length, 4);
  assert.deepEqual(result.report.rejectedByReason, { 'not-a-record': 1, 'missing-id': 2, 'invalid-id': 1 });
  assert.deepEqual(result.rejected.map((r) => r.reason), ['not-a-record', 'missing-id', 'missing-id', 'invalid-id']);
  assert.equal(P.rejectedReasonForRecord({ id: '1000000000000000201' }), null);
  assert.equal(P.rejectedReasonForRecord(null), 'not-a-record');
  assert.equal(seen.has('1000000000000000201'), true);
  assert.equal(P.formatDedupeReport(result.report), 'dedupe: seen=5 inserted=1 duplicate=0 rejected=4 (invalid-id=1, missing-id=2, not-a-record=1)');
  assert.doesNotMatch(JSON.stringify(result.report), /cookie|token|password/i, 'report carries counts only, no credential values');
});

test('AH-2692: read-only audit names duplicates or proves none, persisted seen sanitizes', () => {
  const chunk = P.parseTimelineJson(searchTimelineJson(), '$CBRS OR $NBIS').tweets;
  const unique = P.dedupeNew(chunk, new Set());
  const clean = P.auditRecordsForDuplicates(unique);
  assert.equal(clean.duplicate, 0, 'unique recent capture state proves no duplicates');
  assert.equal(clean.unique, 3);
  const dirty = P.auditRecordsForDuplicates(unique.concat([unique[0], unique[0]]));
  assert.equal(dirty.duplicate, 2);
  assert.deepEqual(dirty.duplicateIds, ['x:tweet:1000000000000000001', 'x:tweet:1000000000000000001']);
  assert.deepEqual(P.sanitizeDedupeSeenIds(['1000000000000000001', '1000000000000000001', 'bad', '1000000000000000002']), ['1000000000000000001', '1000000000000000002']);
  assert.ok(P.DEDUPE_SEEN_MAX >= 1000);
  const payload = P.buildCollectorPayload(unique, { query: '$CBRS OR $NBIS', dedupeReport: dirty });
  assert.equal(payload.dedupeReport.duplicate, 2);
  assert.doesNotMatch(JSON.stringify(payload.dedupeReport), /cookie|token/i);
});

test('retry delay grows then caps at 120s', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 10].map((f) => P.retryDelayMs(f)), [5000, 15000, 30000, 60000, 120000, 120000, 120000]);
});

test('payload shape: versioned, query-tagged, no credential fields', () => {
  const parsed = P.parseTimelineJson(searchTimelineJson(), '$CBRS OR $NBIS');
  const payload = P.buildCollectorPayload(P.dedupeNew(parsed.tweets, new Set()), { query: '$CBRS OR $NBIS' });
  assert.equal(payload.source, 'x-feed-collector');
  assert.equal(payload.version, '0.3.26');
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
  assert.deepEqual(P.parseTimelineJson(null, ''), { tweets: [], bottomCursor: null, timelineFound: false, entriesSeen: 0 });
  assert.deepEqual(P.parseTimelineJson({}, ''), { tweets: [], bottomCursor: null, timelineFound: false, entriesSeen: 0 });
  assert.deepEqual(P.parseTimelineJson({ data: {} }, ''), { tweets: [], bottomCursor: null, timelineFound: false, entriesSeen: 0 });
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

test('AH-2262: module items and replace entries yield their tweets', () => {
  const moduleEntry = {
    entryId: 'module-1000000000000000007',
    content: {
      items: [
        { item: { itemContent: { tweet_results: { result: resultWith(legacyTweet({ id_str: '1000000000000000007', full_text: 'Module synthetic $CBRS post.' }), userLegacy({ screen_name: 'synth_module' })) } } } },
        { item: { itemContent: { tweet_results: { result: resultWith(legacyTweet({ id_str: '1000000000000000008', full_text: 'Second module synthetic.' }), userLegacy({ screen_name: 'synth_module2' })) } } } }
      ]
    }
  };
  const json = {
    data: {
      search_by_raw_query: {
        search_timeline: {
          timeline: {
            instructions: [
              { type: 'TimelineAddEntries', entries: [moduleEntry] },
              { type: 'TimelineReplaceEntry', entry_id_to_replace: 'tweet-1000000000000000009', entry: entryA() }
            ]
          }
        }
      }
    }
  };
  const parsed = P.parseTimelineJson(json, '$CBRS');
  const ids = parsed.tweets.map((t) => t.id);
  assert.ok(ids.includes('1000000000000000007'), 'module item 1 extracted');
  assert.ok(ids.includes('1000000000000000008'), 'module item 2 extracted');
  assert.ok(ids.includes('1000000000000000001'), 'replace-entry tweet extracted');
});

test('AH-2262: DOM link-centric path needs no testids (jf markup)', () => {
  assert.deepEqual(P.statusRefFromHref('/synth_user/status/1000000000000000010'), { handle: 'synth_user', id: '1000000000000000010' });
  assert.deepEqual(P.statusRefFromHref('https://x.com/synth_user/status/1000000000000000010?s=20'), { handle: 'synth_user', id: '1000000000000000010' });
  assert.equal(P.statusRefFromHref('/synth_user'), null);
  assert.equal(P.statusRefFromHref(''), null);

  function block(text) { return { textContent: text, getAttribute: () => null }; }
  // No testid elements: querySelector returns null for them, time exists,
  // prose blocks come from querySelectorAll (short chrome vs long tweet).
  const container = {
    querySelector: (sel) => {
      if (sel === 'time') return { getAttribute: (k) => (k === 'datetime' ? '2026-12-16T07:00:00.000Z' : null), textContent: '2h' };
      return null;
    },
    querySelectorAll: (sel) => {
      assert.equal(sel, 'div, span, p');
      return [block('Synth User'), block('@synth_user · 2h'), block('Link-centric synthetic $NVDA post with enough prose to win.'), block('12')];
    }
  };
  assert.equal(P.domTextFromContainer(container), 'Link-centric synthetic $NVDA post with enough prose to win.');
  const t = P.extractDomTweetFromRef(container, { handle: 'synth_user', id: '1000000000000000010' }, '$NVDA');
  assert.equal(t.id, '1000000000000000010');
  assert.equal(t.authorHandle, 'synth_user');
  assert.equal(t.url, 'https://x.com/synth_user/status/1000000000000000010');
  assert.equal(t.createdAtISO, '2026-12-16T07:00:00.000Z');
  assert.deepEqual(t.symbols, ['$NVDA']);
  assert.equal(t.source, 'dom');
  assert.equal(P.extractDomTweetFromRef(container, null, '$NVDA'), null);
  assert.equal(P.domTextFromContainer({ querySelector: () => null }), '');
});

test('AH-2262 wiring: generic GraphQL net, URL-instance input, link scan, observer', () => {
  // Fetch wrapper inspects every GraphQL request; parser is the filter.
  assert.match(src, /isGraphqlRequest\(url\)/);
  assert.match(src, /isGraphqlRequest\(xhr\.__xfcUrl\)/);
  // URL instances (Relay passes a URL object) resolve before matching.
  assert.match(src, /typeof input\.href === 'string'/);
  // DOM fallback: legacy articles plus link-centric scan for jf markup.
  assert.match(src, /querySelectorAll\('article\[data-testid="tweet"\]'\)/);
  assert.match(src, /querySelectorAll\('a\[href\*="\/status\/"\]'\)/);
  assert.match(src, /tweetContainerForLink/);
  assert.match(src, /new MutationObserver\(scheduleDomScan\)/);
  assert.match(src, /setInterval\(scanDom, 10000\)/);
});

test('interception patches the page window via unsafeWindow, not the sandbox', () => {
  // Tampermonkey sandbox window.fetch patching never sees page requests;
  // the hook must target unsafeWindow (with a window fallback).
  assert.match(src, /@grant\s+unsafeWindow/);
  assert.match(src, /typeof unsafeWindow !== 'undefined'/);
  assert.match(src, /host\.fetch\s*=/);
  assert.match(src, /host\.XMLHttpRequest/);
  assert.doesNotMatch(src, /XMLHttpRequest\.prototype\.(open|send)\s*=/);
});

test('AH-2324 wiring: page-realm hook first, direct patch as fallback', () => {
  // A document-start script element executes in the page realm before
  // X's bundle can capture the native fetch; its flag proves it ran.
  // The direct unsafeWindow patch stays as the fallback, and
  // tweet-level dedupe makes any double delivery harmless.
  // AH-2332: delivery is GM_addElement first (CSP-exempt), inline
  // nonce script second — see the behavioural AH-2332 tests below.
  assert.match(src, /function installPageRealmHook\(host\)/);
  assert.match(src, /document\.createElement\('script'\)/);
  assert.match(src, /__xfcPageHooked/);
  assert.match(src, /addEventListener\('xfc-graphql'/);
  assert.match(src, /if \(installPageRealmHook\(host\)\) return;/);
  assert.match(src, /installDirectPatch\(host\)/);
  assert.match(src, /handleTimelineText\(detail\.text, detail\.url, detail\.status\)/, 'page-hook listener forwards HTTP status (v0.3.21)');
  const icOrder = src.slice(src.indexOf('function installInterceptors()'), src.indexOf('function installDirectPatch(host)'));
  assert.ok(icOrder.indexOf('installDirectPatch(host)') !== -1 && icOrder.indexOf('installPageRealmHook(host)') !== -1 &&
    icOrder.indexOf('installDirectPatch(host)') < icOrder.indexOf('installPageRealmHook(host)'),
    'installInterceptors tries the direct patch before the page hook (v0.3.19)');
  const initSlice = src.slice(src.indexOf('function init()'));
  assert.ok(initSlice.indexOf('captureSsrTimeline();') !== -1 &&
    initSlice.indexOf('captureSsrTimeline();') < initSlice.indexOf('scanDom();'),
    'SSR capture runs before the first DOM scan in init');
});

// --- Auto-refresh (v0.2.0, rotation AH-2168): synthetic timestamps only, no browser. ---

test('refresh interval: choices 5/10/15 normalize, anything else falls back to 10', () => {
  assert.deepEqual(P.REFRESH_INTERVALS_MIN, [5, 10, 15]);
  assert.equal(P.DEFAULT_REFRESH_INTERVAL_MIN, 10);
  assert.equal(P.normalizeRefreshIntervalMin(5), 5);
  assert.equal(P.normalizeRefreshIntervalMin(10), 10);
  assert.equal(P.normalizeRefreshIntervalMin(15), 15);
  assert.equal(P.normalizeRefreshIntervalMin('15'), 15);
  assert.equal(P.normalizeRefreshIntervalMin(7), 10);
  assert.equal(P.normalizeRefreshIntervalMin(0), 10);
  assert.equal(P.normalizeRefreshIntervalMin(null), 10);
  assert.equal(P.normalizeRefreshIntervalMin(undefined), 10);
  assert.equal(P.normalizeRefreshIntervalMin('junk'), 10);
});

test('refresh interval resolution: visible is fixed 5 min, hidden is chosen ±2 min jitter', () => {
  const rand0 = () => 0;
  const randHalf = () => 0.5;
  const rand1 = () => 1;
  // Visible: always 5 minutes, whatever the choice or jitter draw.
  assert.equal(P.resolveRefreshIntervalMs(10, false, rand0), 5 * 60 * 1000);
  assert.equal(P.resolveRefreshIntervalMs(15, false, rand1), 5 * 60 * 1000);
  assert.equal(P.VISIBLE_REFRESH_MS, 300000);
  // Hidden: base plus jitter mapped from [0,1] to [-2min, +2min].
  assert.equal(P.resolveRefreshIntervalMs(10, true, randHalf), 10 * 60 * 1000);
  assert.equal(P.resolveRefreshIntervalMs(10, true, rand0), 8 * 60 * 1000);
  assert.equal(P.resolveRefreshIntervalMs(10, true, rand1), 12 * 60 * 1000);
  assert.equal(P.resolveRefreshIntervalMs(5, true, rand0), 3 * 60 * 1000);
  assert.equal(P.resolveRefreshIntervalMs(15, true, rand1), 17 * 60 * 1000);
  assert.equal(P.resolveRefreshIntervalMs(99, true, randHalf), 10 * 60 * 1000, 'bad choice normalizes to the 10 min default');
  // Every draw stays within base ±2 min and never below one minute.
  for (let r = 0; r <= 1.0001; r += 0.05) {
    const ms = P.resolveRefreshIntervalMs(5, true, () => r);
    assert.ok(ms >= 3 * 60 * 1000 && ms <= 7 * 60 * 1000, 'hidden 5 min stays within ±2 min at rand ' + r);
    assert.ok(ms >= 60000);
  }
});

test('timestamp deadline survives a 60s throttle gap that loses a tick-counting schedule', () => {
  // Deadline model (what the script does): nextReloadAt is a wall-clock
  // timestamp; the first tick at or after it fires, however late.
  const t0 = 1000000000000;
  const next = P.computeNextReloadAt(t0, 5, true, () => 0.5);
  assert.equal(next, t0 + 300000, 'hidden 5 min with neutral jitter');
  assert.equal(P.isReloadDue(next - 1, next), false);
  assert.equal(P.isReloadDue(next, next), true);
  assert.equal(P.isReloadDue(null, next), false);
  assert.equal(P.isReloadDue(t0, null), false);

  // Simulate 10s ticks with a 60s silence straddling the deadline
  // (Chrome intensive throttling checks hidden timers ~once a minute).
  const tickTimes = [];
  for (let t = t0; t <= t0 + 60000; t += 10000) tickTimes.push(t);
  tickTimes.push(t0 + 360000); // first tick after the gap, 60s past the deadline
  let deadlineFiredAt = null;
  for (const t of tickTimes) {
    if (deadlineFiredAt === null && P.isReloadDue(t, next)) deadlineFiredAt = t;
  }
  assert.equal(deadlineFiredAt, t0 + 360000, 'deadline fires on the first tick after the gap, at most ~1 min late');

  // Tick-counting model (what the script must NOT do): it needs
  // 300s / 10s = 30 ticks. The gap delivers only 8 ticks by t0+360s,
  // so the reload is lost until 22 more ticks eventually arrive.
  const ticksNeeded = 30;
  let tickCount = 0;
  let tickModelFired = false;
  for (const t of tickTimes) {
    tickCount += 1;
    if (tickCount >= ticksNeeded) tickModelFired = true;
  }
  assert.equal(tickCount, 8);
  assert.equal(tickModelFired, false, 'tick counting has not fired after the same gap: the deadline model wins');

  // No catch-up burst: after firing once, the next deadline is a full
  // interval ahead, so exactly one reload happens per interval.
  const following = P.computeNextReloadAt(deadlineFiredAt, 5, true, () => 0.5);
  assert.equal(P.isReloadDue(deadlineFiredAt, following), false, 'no immediate second reload after a late fire');
  assert.equal(P.isReloadDue(following, following), true);
});

test('reload gate: paused, typing, composer/modal, off and stopped each block with a reason', () => {
  const clear = { autoRefreshOn: true, paused: false, stopped: false, typing: false, composerOpen: false };
  assert.deepEqual(P.evaluateReloadGate(clear), { allow: true, reason: '' });
  assert.deepEqual(P.evaluateReloadGate({ ...clear, paused: true }), { allow: false, reason: 'paused' });
  assert.deepEqual(P.evaluateReloadGate({ ...clear, typing: true }), { allow: false, reason: 'typing' });
  assert.deepEqual(P.evaluateReloadGate({ ...clear, composerOpen: true }), { allow: false, reason: 'composer or modal open' });
  assert.deepEqual(P.evaluateReloadGate({ ...clear, autoRefreshOn: false }), { allow: false, reason: 'auto-refresh off' });
  assert.deepEqual(
    P.evaluateReloadGate({ ...clear, stopped: true }),
    { allow: false, reason: 'auto-refresh stopped after 6h hidden, reopen the tab to resume' }
  );
  // Priority: off beats stopped beats paused beats typing beats composer.
  assert.equal(P.evaluateReloadGate({ autoRefreshOn: false, stopped: true, paused: true, typing: true, composerOpen: true }).reason, 'auto-refresh off');
  assert.equal(P.evaluateReloadGate({ ...clear, stopped: true, paused: true, typing: true }).reason, 'auto-refresh stopped after 6h hidden, reopen the tab to resume');
  assert.equal(P.evaluateReloadGate({ ...clear, paused: true, typing: true, composerOpen: true }).reason, 'paused');
  assert.equal(P.evaluateReloadGate({ ...clear, typing: true, composerOpen: true }).reason, 'typing');
  assert.deepEqual(P.evaluateReloadGate(null), { allow: false, reason: 'auto-refresh off' });
  // Dwell deferral (v0.3.17): a running snapshot dig before its hard
  // deadline holds rotation; at/past the deadline, or not running,
  // rotation proceeds. Typing still outranks the dwell reason.
  assert.deepEqual(
    P.evaluateReloadGate({ ...clear, backfillRunning: true, backfillDeadlineMs: 100000, nowMs: 40000 }),
    { allow: false, reason: 'backfill running' }
  );
  assert.deepEqual(
    P.evaluateReloadGate({ ...clear, backfillRunning: true, backfillDeadlineMs: 100000, nowMs: 100000 }),
    { allow: true, reason: '' },
    'dwell expires at the hard deadline'
  );
  assert.deepEqual(
    P.evaluateReloadGate({ ...clear, backfillRunning: false, backfillDeadlineMs: 100000, nowMs: 40000 }),
    { allow: true, reason: '' },
    'finished dig never holds rotation'
  );
  assert.equal(
    P.evaluateReloadGate({ ...clear, typing: true, backfillRunning: true, backfillDeadlineMs: 100000, nowMs: 40000 }).reason,
    'typing',
    'typing outranks the dwell reason'
  );
});

test('6h stop: only after 6h continuously hidden with no capture in that window', () => {
  const H = P.SIX_HOURS_MS;
  assert.equal(H, 6 * 60 * 60 * 1000);
  const t0 = 2000000000000;
  assert.equal(P.shouldStopAfterHidden(t0 + H, t0, null), true, 'exactly 6h hidden, never captured');
  assert.equal(P.shouldStopAfterHidden(t0 + H - 1, t0, null), false, 'just under 6h hidden');
  assert.equal(P.shouldStopAfterHidden(t0 + 2 * H, t0, t0 + 2 * H - 3600000), false, 'capture 1h ago keeps it alive');
  assert.equal(P.shouldStopAfterHidden(t0 + 2 * H, t0, t0), true, 'last capture was at hide time, 12h ago');
  assert.equal(P.shouldStopAfterHidden(t0 + 2 * H, null, null), false, 'no hidden-since stamp means not hidden');
  assert.equal(P.shouldStopAfterHidden(t0 + 2 * H, 0, null), false, 'falsy hidden-since is treated as visible/unknown');
});

test('pre-reload flush semantics: unacked queue survives, acked ids leave (dedupe across reload)', () => {
  // Models the reload contract with pure queue helpers: if the collector
  // is unreachable the flush acks nothing and the persisted queue keeps
  // every tweet; after the reload the same ids dedupe instead of
  // re-sending. No browser or network involved.
  const parsed = P.parseTimelineJson(searchTimelineJson(), '$CBRS OR $NBIS');
  const unique = P.dedupeNew(parsed.tweets, new Set());
  let queue = [];
  queue = P.enqueueTweets(queue, unique);
  assert.equal(queue.length, 3);
  // Unreachable collector: no ack, queue intact across the simulated reload.
  const afterFailedFlush = P.ackSent(queue, []);
  assert.equal(afterFailedFlush.length, 3);
  // After reload the feed replays the same tweets; dedupe by id plus
  // queue membership means nothing is enqueued or sent twice.
  const replayed = P.dedupeNew(P.parseTimelineJson(searchTimelineJson(), '$CBRS OR $NBIS').tweets, new Set(unique.map((t) => t.id)));
  assert.equal(replayed.length, 0);
  queue = P.enqueueTweets(queue, replayed);
  assert.equal(queue.length, 3);
  // Reachable collector before reload: ack removes exactly the sent ids.
  assert.equal(P.ackSent(queue, unique.map((t) => t.id)).length, 0);
});

test('auto-refresh wiring: setInterval deadline tick, hidden allowed, persisted toggle/interval/clocks', () => {
  // One plain setInterval driving a timestamp deadline; never a chained
  // countdown for reloads and never tick counting.
  assert.match(src, /setInterval\(checkAutoRefresh, REFRESH_TICK_MS\)/);
  assert.match(src, /isReloadDue\(now, state\.nextReloadAt\)/);
  assert.doesNotMatch(src, /tickCount|ticksUntilReload|reloadCountdown/);
  // Reloads are allowed while hidden (the corrected background mode):
  // the gate has no visibility input that could block a hidden reload.
  assert.match(src, /document\.visibilityState === 'hidden'/);
  assert.match(src, /addEventListener\('visibilitychange', onVisibilityChange\)/);
  assert.match(src, /pageWindow\(\)\.location\.reload\(\)/);
  assert.match(src, /window\.location\.reload\(\)/, 'sandbox reload stays only as the fallback');
  // Defaults: ON at 10 minutes, both persisted in GM storage.
  assert.match(src, /autoRefresh: gmGet\('autoRefresh', true\)/);
  assert.match(src, /refreshIntervalMin: normalizeRefreshIntervalMin\(gmGet\('refreshIntervalMin', DEFAULT_REFRESH_INTERVAL_MIN\)\)/);
  assert.match(src, /gmSet\('autoRefresh', settings\.autoRefresh\)/);
  assert.match(src, /gmSet\('refreshIntervalMin', settings\.refreshIntervalMin\)/);
  // Clocks persist across reloads so the 6h hidden rule is continuous.
  assert.match(src, /gmGet\('hiddenSinceAt', null\)/);
  assert.match(src, /gmSet\('hiddenSinceAt', now\)/);
  assert.match(src, /gmGet\('lastReloadAt', null\)/);
  assert.match(src, /gmSet\('lastReloadAt', now\)/);
  assert.match(src, /gmSet\('lastCaptureAtMs', state\.lastCaptureAtMs\)/);
  // Gate inputs come from the real page state.
  assert.match(src, /typing: isUserTyping\(\)/);
  assert.match(src, /composerOpen: isComposerOrModalOpen\(\)/);
  assert.match(src, /activeElement/);
  assert.match(src, /\[role="dialog"\]/);
  // A flush is attempted before reloading; the queue persists either way.
  assert.match(src, /attemptFlushBeforeReload\(\)\.then/);
  assert.match(src, /persistQueue\(\);/);
  // Panel surface: toggle, interval choice, last/next refresh, visibility, log line.
  assert.match(src, /Auto-refresh: ON/);
  assert.match(src, /'Auto-refresh', 'autoRefresh'/);
  assert.match(src, /'Next refresh', 'nextRefresh'/);
  assert.match(src, /'Visibility', 'visibility'/);
  assert.match(src, /best-effort, not guaranteed/);
  // The exact 6h stop wording.
  assert.match(src, /auto-refresh stopped after 6h hidden, reopen the tab to resume/);
});

// --- Server-driven queries (AH-2168): synthetic tickers only, no browser. ---

function syntheticConfig() {
  return {
    ok: true,
    code: 200,
    data: {
      generated_at: '2026-12-15T07:00:00+00:00',
      source: 'synthetic source label',
      source_last_updated: '2026-12-14',
      stale: false,
      tickers: [
        { ticker: 'AAAA', exposure_usd: 1234.5, accounts: ['synthetic profile'], via: 'both', catalyst: null },
        { ticker: '$BBBB', exposure_usd: 10, accounts: [], via: 'options', catalyst: 'earnings 2026-12-20' },
        { ticker: 'CCCC', exposure_usd: 5, accounts: [], via: 'shares', catalyst: null }
      ],
      chunks: ['$AAAA OR $BBBB', '$CCCC'],
      chunk_count: 2,
      max_tickers_per_query: 8,
      ttl_seconds: 900
    }
  };
}

test('server queries: envelope and raw shapes parse, tickers sanitized', () => {
  const fromEnvelope = P.parseSearchQueryConfig(syntheticConfig());
  assert.deepEqual(fromEnvelope.chunks, ['$AAAA OR $BBBB', '$CCCC']);
  assert.equal(fromEnvelope.generatedAt, '2026-12-15T07:00:00+00:00');
  assert.equal(fromEnvelope.source, 'synthetic source label');
  assert.equal(fromEnvelope.stale, false);
  assert.equal(fromEnvelope.tickers.length, 3);
  assert.equal(fromEnvelope.tickers[1].ticker, 'BBBB');
  assert.equal(fromEnvelope.tickers[1].exposureUsd, 10);
  const raw = P.parseSearchQueryConfig(syntheticConfig().data);
  assert.deepEqual(raw.chunks, fromEnvelope.chunks);
  assert.equal(P.tickerCountOf(raw), 3);
});

test('server queries: invalid or empty chunks parse to null (keep last known)', () => {
  assert.equal(P.parseSearchQueryConfig(null), null);
  assert.equal(P.parseSearchQueryConfig({}), null);
  assert.equal(P.parseSearchQueryConfig({ data: { chunks: [] } }), null);
  assert.equal(P.parseSearchQueryConfig({ data: { chunks: ['  ', ''] } }), null);
  assert.equal(P.parseSearchQueryConfig('garbage'), null);
});

test('server queries: stale flag passes through', () => {
  const cfg = syntheticConfig();
  cfg.data.stale = true;
  assert.equal(P.parseSearchQueryConfig(cfg).stale, true);
});

test('server queries: defaults are loopback Varuna, 15-minute fetch', () => {
  assert.equal(P.DEFAULT_QUERIES_URL, 'http://127.0.0.1:8400/v1/vendors/x/search-queries');
  assert.equal(P.QUERIES_FETCH_MS, 15 * 60 * 1000);
  assert.deepEqual(P.DEFAULT_QUERIES, ['$CBRS OR $NBIS']);
});

test('server queries: rotation index, exact chunk match, search URL', () => {
  const chunks = ['$AAAA OR $BBBB', '$CCCC', '$DDDD OR $EEEE'];
  assert.equal(P.chunkIndexForQuery('$CCCC', chunks), 1);
  assert.equal(P.chunkIndexForQuery('$ZZZZ', chunks), -1);
  assert.equal(P.chunkIndexForQuery('', chunks), -1);
  assert.equal(P.nextChunkIndex(0, 3), 1);
  assert.equal(P.nextChunkIndex(2, 3), 0);
  assert.equal(P.nextChunkIndex(-1, 3), 0);
  assert.equal(P.nextChunkIndex(0, 0), 0);
  assert.equal(P.buildSearchUrl('$AAAA OR $BBBB'), 'https://x.com/search?q=%24AAAA%20OR%20%24BBBB%20-filter%3Areplies%20-filter%3Aretweets%20lang%3Aen&f=live');
});

test('AH-2302: built search URL carries replies/retweets/lang filters plus f=live, suffixed chunk still resolves', () => {
  assert.equal(P.SEARCH_FILTER_SUFFIX, ' -filter:replies -filter:retweets lang:en');
  const chunks = ['$AAAA OR $BBBB', '$CCCC', '$DDDD OR $EEEE'];
  const url = P.buildSearchUrl('$AAAA OR $BBBB');
  const u = new URL(url);
  assert.equal(u.pathname, '/search');
  assert.equal(u.searchParams.get('f'), 'live', 'f=live kept');
  const q = u.searchParams.get('q');
  assert.equal(q, '$AAAA OR $BBBB -filter:replies -filter:retweets lang:en');
  assert.ok(q.includes('-filter:replies'), 'replies filtered at source');
  assert.ok(q.includes('-filter:retweets'), 'reposts filtered at source');
  assert.ok(q.includes('lang:en'), 'English only at source');
  // No engagement, verified, or date operators sneak in.
  assert.doesNotMatch(q, /min_faves|min_retweets|filter:verified|filter:blue_verified|filter:news|since:|until:/);
  // Chunk matching reads cashtags only: the suffix changes nothing.
  assert.deepEqual(P.tickerSetFromQuery(q), ['AAAA', 'BBBB'], 'ticker set unchanged by suffix');
  assert.equal(P.chunkIndexForQuery(q, chunks), 0, 'suffixed chunk 1 query resolves to chunk 0');
  assert.equal(P.chunkIndexForQuery(new URLSearchParams(new URL(P.buildSearchUrl('$CCCC')).search).get('q'), chunks), 1, 'suffixed single-ticker query resolves to chunk 1');
  assert.equal(P.chunkIndexForQuery(new URLSearchParams(new URL(P.buildSearchUrl('$DDDD OR $EEEE')).search).get('q'), chunks), 2, 'suffixed chunk 3 query resolves to chunk 2');
  assert.equal(P.chunkStateKeyForQuery(q), P.chunkStateKeyForQuery('$AAAA OR $BBBB'), 'per-chunk backfill state key unchanged by suffix');
  assert.equal(P.queryIsWatchedPure(q, chunks), true, 'suffixed page query is still watched');
  // The suffixed page query is what ingest receives as the batch query
  // (buildCollectorPayload carries currentQuery()), so server-side
  // grouping sees one consistent suffixed string per chunk.
  const payload = P.buildCollectorPayload([], { query: q });
  assert.equal(payload.query, '$AAAA OR $BBBB -filter:replies -filter:retweets lang:en');
});

test('AH-2274: ticker-set extraction normalizes case, $ and whitespace', () => {
  assert.deepEqual(P.tickerSetFromQuery('$AAAA OR $BBBB'), ['AAAA', 'BBBB']);
  assert.deepEqual(P.tickerSetFromQuery('$aaaa or $bbbb'), ['AAAA', 'BBBB'], 'lowercase tickers and lowercase or');
  assert.deepEqual(P.tickerSetFromQuery('$BBBB OR $AAAA'), ['AAAA', 'BBBB'], 'order-free sorted set');
  assert.deepEqual(P.tickerSetFromQuery('  $AAAA   OR\t$BBBB  '), ['AAAA', 'BBBB'], 'extra whitespace');
  assert.deepEqual(P.tickerSetFromQuery('$AAAA OR$BBBB'), ['AAAA', 'BBBB'], 'missing whitespace after OR');
  assert.deepEqual(P.tickerSetFromQuery('$AAAA or $AAAA OR $BBBB'), ['AAAA', 'BBBB'], 'duplicates collapse into the set');
  assert.deepEqual(P.tickerSetFromQuery('AAAA OR BBBB'), ['AAAA', 'BBBB'], 'bare tickers without $');
  assert.deepEqual(P.tickerSetFromQuery(''), []);
  assert.deepEqual(P.tickerSetFromQuery(null), []);
  assert.equal(P.tickerSetsEqual(['AAAA', 'BBBB'], ['AAAA', 'BBBB']), true);
  assert.equal(P.tickerSetsEqual(['AAAA'], ['AAAA', 'BBBB']), false);
});

test('AH-2274: chunk matching is normalization-tolerant but never fuzzy', () => {
  const chunks = ['$AAAA OR $BBBB OR $CCCC', '$DDDD', '$EEEE OR $FFFF'];
  // Exact configured form.
  assert.equal(P.chunkIndexForQuery('$AAAA OR $BBBB OR $CCCC', chunks), 0);
  // Lowercase-or query as X surfaces chip-tokenized searches (the bug).
  assert.equal(P.chunkIndexForQuery('$aaaa or $bbbb or $cccc', chunks), 0, 'lowercase or + lowercase tickers match uppercase-OR chunk');
  assert.equal(P.chunkIndexForQuery('$EEEE or $FFFF', chunks), 2);
  // Same tickers, different order.
  assert.equal(P.chunkIndexForQuery('$CCCC OR $AAAA OR $BBBB', chunks), 0, 'reordered tickers match');
  assert.equal(P.chunkIndexForQuery('$FFFF or $EEEE', chunks), 2);
  // Extra / missing whitespace.
  assert.equal(P.chunkIndexForQuery('  $AAAA   OR   $BBBB\tOR $CCCC  ', chunks), 0, 'extra whitespace matches');
  assert.equal(P.chunkIndexForQuery('$AAAA OR$BBBB OR $CCCC', chunks), 0, 'missing whitespace around OR matches');
  assert.equal(P.chunkIndexForQuery(' $dddd ', chunks), 1);
  // Stale 6-ticker lowercase-or query (recent-search shape): its set is
  // not exactly one chunk, so it must NOT match any chunk.
  assert.equal(P.chunkIndexForQuery('$AAAA or $BBBB or $CCCC or $DDDD or $EEEE or $FFFF', chunks), -1, 'stale 6-ticker query matches no chunk');
  assert.equal(P.chunkIndexForQuery('$AAAA or $BBBB or $CCCC or $DDDD or $EEEE or $FFFF or $GGGG', chunks), -1);
  // Subsets and supersets never fuzzy-match a different watchlist.
  assert.equal(P.chunkIndexForQuery('$AAAA OR $BBBB', chunks), -1, 'subset of chunk 1 does not match');
  assert.equal(P.chunkIndexForQuery('$AAAA OR $BBBB OR $CCCC OR $DDDD', chunks), -1, 'superset across chunks does not match');
  assert.equal(P.chunkIndexForQuery('$AAAA OR $ZZZZ', chunks), -1);
  assert.equal(P.chunkIndexForQuery('', chunks), -1);
  assert.equal(P.chunkIndexForQuery(null, chunks), -1);
  assert.equal(P.chunkIndexForQuery('$AAAA', []), -1);
  assert.equal(P.chunkIndexForQuery('$AAAA', null), -1);
});

test('AH-2274: rotation target advances from match, or from persisted chunk on unmatched', () => {
  // Matched page advances from the matched chunk.
  assert.deepEqual(P.nextRotationTarget(0, 2, 3), { fromIndex: 0, nextIndex: 1, fallback: false });
  assert.deepEqual(P.nextRotationTarget(2, 0, 3), { fromIndex: 2, nextIndex: 0, fallback: false });
  // Unmatched page (-1) advances from the persisted chunkIndex instead
  // of plain-reloading in place — one unmatched page cannot pin the tab.
  assert.deepEqual(P.nextRotationTarget(-1, 2, 3), { fromIndex: 2, nextIndex: 0, fallback: true }, 'persisted 3/3 rotates to 1/3');
  assert.deepEqual(P.nextRotationTarget(-1, 0, 3), { fromIndex: 0, nextIndex: 1, fallback: true });
  // Two unmatched cycles keep advancing (no pinning): persisted feeds next.
  let persisted = 2;
  const seen = [];
  for (let i = 0; i < 3; i++) {
    const t = P.nextRotationTarget(-1, persisted, 3);
    seen.push(t.nextIndex);
    persisted = t.nextIndex;
  }
  assert.deepEqual(seen, [0, 1, 2], 'unmatched fallback cycles 3/3 -> 1/3 -> 2/3 -> 3/3');
  // Bad persisted values normalize to chunk 1 as the rotation base.
  assert.deepEqual(P.nextRotationTarget(-1, 99, 3), { fromIndex: 0, nextIndex: 1, fallback: true });
  assert.deepEqual(P.nextRotationTarget(-1, NaN, 3), { fromIndex: 0, nextIndex: 1, fallback: true });
  // Single-chunk and empty configs have nothing to rotate to.
  assert.equal(P.nextRotationTarget(0, 0, 1), null);
  assert.equal(P.nextRotationTarget(-1, 0, 1), null);
  assert.equal(P.nextRotationTarget(-1, 0, 0), null);
});

test('AH-2274: panel match state names matched chunk or unmatched query', () => {
  const chunks = ['$AAAA OR $BBBB', '$CCCC', '$DDDD OR $EEEE'];
  assert.deepEqual(P.describeChunkMatch('$BBBB or $AAAA', chunks, 2), {
    matchedIndex: 0, isMatched: true, chunkLabel: '1/3', queryLabel: '$AAAA OR $BBBB', explainer: '', nextText: ''
  }, 'lowercase-or reordered page shows its matched chunk, not the persisted one');
  assert.deepEqual(P.describeChunkMatch('$CCCC', chunks, 0), {
    matchedIndex: 1, isMatched: true, chunkLabel: '2/3', queryLabel: '$CCCC', explainer: '', nextText: ''
  });
  const unmatched = P.describeChunkMatch('$AAAA or $BBBB or $CCCC or $DDDD or $EEEE or $FFFF', chunks, 2);
  assert.equal(unmatched.matchedIndex, -1);
  assert.equal(unmatched.isMatched, false);
  // AH-2288: plain-words explainer replaces the truncated label.
  assert.equal(unmatched.chunkLabel, 'unmatched — next refresh moves to chunk 1/3', 'stale query shows unmatched state with next chunk');
  assert.equal(unmatched.queryLabel, 'Chunk 3 is now $DDDD OR $EEEE; this tab shows $AAAA or $BBBB or $CCCC or $DDDD or $EEEE or $FFFF only');
  assert.equal(unmatched.nextText, 'Next refresh moves to chunk 1/3: $AAAA OR $BBBB');
  assert.deepEqual(P.describeChunkMatch('$AAAA', [], 0), {
    matchedIndex: -1, isMatched: false, chunkLabel: '-', queryLabel: '-', explainer: '', nextText: ''
  });
});

test('AH-2274 wiring: fallback rotation and panel match state in the browser section', () => {
  assert.match(src, /nextRotationTarget\(idx, persistedChunkIndex\(\), chunks\.length\)/);
  assert.match(src, /auto-refresh rotation fallback: page query matches no chunk/);
  assert.match(src, /auto-refresh rotation \(unmatched fallback\)/);
  assert.match(src, /describeChunkMatch\(q, settings\.queries \|\| \[\], persistedChunkIndex\(\)\)/);
  assert.match(src, /unmatched — /, 'unmatched chunk label present');
  assert.match(src, /next refresh moves to chunk/, 'next-chunk wording present');
  assert.match(src, /describeUnmatchedExplainer/);
  // doAutoReload no longer degrades to plain reload on -1 when >1 chunk:
  // the plain-reload tail is only reached when rotation is null (<=1 chunk).
  assert.match(src, /var rotation = nextRotationTarget/);
  assert.match(src, /if \(rotation\) \{/);
});

test('server queries: equality drives change detection', () => {
  assert.equal(P.queriesEqual(['$AAAA'], ['$AAAA']), true);
  assert.equal(P.queriesEqual(['$AAAA'], ['$BBBB']), false);
  assert.equal(P.queriesEqual(null, []), true);
});

test('server queries wiring: fetch on load + interval, fallback never clears, panel rows', () => {
  assert.match(src, /@connect\s+127\.0\.0\.1/);
  assert.match(src, /fetchServerQueries\(\);/);
  assert.match(src, /setInterval\(fetchServerQueries, QUERIES_FETCH_MS\)/);
  assert.match(src, /GM_xmlhttpRequest/);
  assert.match(src, /keeping last known queries \(stale\)/);
  assert.match(src, /'Server query', 'serverQuery'/);
  assert.match(src, /'Queries fetched', 'queriesFetched'/);
  assert.match(src, /'Query source', 'queriesSource'/);
  assert.match(src, /'Generated', 'queriesGenerated'/);
  assert.match(src, /'Tickers', 'tickers'/);
  assert.match(src, /flushAllBeforeNavigate/);
  assert.match(src, /buildSearchUrl\(query\)/);
  assert.match(src, /nextRotationTarget\(idx, persistedChunkIndex\(\), chunks\.length\)/);
  assert.match(src, /nextChunkIndex\(from, n\)/);
});

// --- Rotation navigation hardening (AH-2277): synthetic fixtures only. ---

test('AH-2277: rotation attempt record carries from/next/url/time/where, validates input', () => {
  const a = P.buildRotationAttempt({
    fromIndex: 2, nextIndex: 0,
    targetUrl: 'https://x.com/search?q=%24AAAA&f=live',
    where: 'auto-refresh rotation', nowMs: 1765870000000, retries: 1
  });
  assert.deepEqual(a, {
    fromIndex: 2, nextIndex: 0,
    targetUrl: 'https://x.com/search?q=%24AAAA&f=live',
    where: 'auto-refresh rotation', atMs: 1765870000000, retries: 1
  });
  assert.equal(P.buildRotationAttempt({ fromIndex: 0, nextIndex: -1, targetUrl: 'https://x.com/search' }), null, 'negative next chunk rejected');
  assert.equal(P.buildRotationAttempt({ fromIndex: 0, nextIndex: 1, targetUrl: '  ' }), null, 'blank target rejected');
  assert.equal(P.buildRotationAttempt(null), null);
  assert.equal(P.buildRotationAttempt({ nextIndex: null, targetUrl: 'https://x.com/search?q=%24AAAA' }), null, 'null next chunk is not chunk 0');
  const d = P.buildRotationAttempt({ nextIndex: 1, targetUrl: 'https://x.com/search?q=%24BBBB' });
  assert.equal(d.fromIndex, 1, 'missing fromIndex defaults to nextIndex');
  assert.equal(d.retries, 0, 'missing retries defaults to 0');
  assert.equal(d.where, 'rotation');
  assert.ok(d.atMs > 0, 'missing timestamp defaults to now');
});

test('AH-2277: panel label formats from -> next with time and where', () => {
  const a = P.buildRotationAttempt({ fromIndex: 2, nextIndex: 0, targetUrl: 'https://x.com/search?q=%24AAAA', where: 'auto-refresh rotation', nowMs: 1765870000000 });
  const label = P.formatRotationAttempt(a, 3);
  assert.match(label, /^3\/3 -> 1\/3/, 'chunk transition leads the label');
  assert.ok(label.includes('auto-refresh rotation'), 'where is shown');
  assert.equal(P.formatRotationAttempt(null, 3), '-');
  assert.equal(P.formatRotationAttempt({ nextIndex: -1 }, 3), '-');
});

test('AH-2277: same-URL detection is ticker-set tolerant, different chunk is not skipped', () => {
  const target = 'https://x.com/search?q=%24AAAA%20OR%20%24BBBB&f=live';
  assert.equal(P.urlsEquivalentForNavigation(target, target), true, 'identical URL');
  assert.equal(P.urlsEquivalentForNavigation('https://x.com/search?q=%24bbbb%20or%20%24aaaa&f=live', target), true, 'lowercase-or reordered address bar is the same chunk');
  assert.equal(P.urlsEquivalentForNavigation('https://x.com/search?q=%24CCCC&f=live', target), false, 'different chunk must navigate');
  assert.equal(P.urlsEquivalentForNavigation('https://twitter.com/search?q=%24AAAA%20OR%20%24BBBB&f=live', target), false, 'different origin must navigate');
  assert.equal(P.urlsEquivalentForNavigation('', target), false);
  assert.equal(P.urlsEquivalentForNavigation(target, ''), false);
  assert.equal(P.urlsEquivalentForNavigation('not a url', 'not a url'), true, 'unparseable fallback compares normalized strings');
  assert.equal(P.urlsEquivalentForNavigation('not a url/', 'not a url'), true, 'trailing slash normalized in fallback');
});

test('AH-2277: watchdog resets only after 60s with a start stamp', () => {
  assert.equal(P.NAV_WATCHDOG_MS, 60000);
  const t0 = 1765870000000;
  assert.equal(P.shouldResetStuckNav(t0 + 59999, t0), false, 'just under 60s: still waiting for the load');
  assert.equal(P.shouldResetStuckNav(t0 + 60000, t0), true, 'at 60s the navigation is declared stuck');
  assert.equal(P.shouldResetStuckNav(t0 + 3600000, t0), true);
  assert.equal(P.shouldResetStuckNav(t0 + 3600000, null), false, 'no start stamp means nothing is pending');
  assert.equal(P.shouldResetStuckNav(t0 + 3600000, 0), false);
});

test('AH-2277: post-navigation decision lands, retries twice, then gives up', () => {
  assert.equal(P.MAX_POSTNAV_RETRIES, 2);
  // Landed on the expected chunk: clear, retries reset.
  assert.deepEqual(P.decidePostNavCheck(0, 0, 0), { action: 'clear', landed: true, retries: 0 });
  assert.deepEqual(P.decidePostNavCheck(0, 0, 2), { action: 'clear', landed: true, retries: 0 }, 'landing on the last retry still counts as landed');
  // Wrong chunk: navigate, consuming one retry each time.
  assert.deepEqual(P.decidePostNavCheck(0, 2, 0), { action: 'navigate', landed: false, retries: 1 });
  assert.deepEqual(P.decidePostNavCheck(0, 2, 1), { action: 'navigate', landed: false, retries: 2 });
  assert.deepEqual(P.decidePostNavCheck(0, -1, 1), { action: 'navigate', landed: false, retries: 2 }, 'unmatched page also re-navigates');
  // Exhausted: give up instead of looping forever.
  assert.deepEqual(P.decidePostNavCheck(0, 2, 2), { action: 'giveup', landed: false, retries: 2 });
  // No expectation stored: clear quietly.
  assert.deepEqual(P.decidePostNavCheck(-1, 0, 0), { action: 'clear', landed: false, retries: 0 });
  assert.deepEqual(P.decidePostNavCheck(null, 0, 0), { action: 'clear', landed: false, retries: 0 });
  assert.deepEqual(P.decidePostNavCheck(1, 0, 'junk'), { action: 'navigate', landed: false, retries: 1 }, 'junk retry count restarts at 0 then increments');
});

test('AH-2277 wiring: unsafeWindow navigation, pre-navigate persistence, watchdog, self-check, panel row', () => {
  // Navigation targets the page window, sandbox only as fallback.
  assert.match(src, /function pageWindow\(\)/);
  assert.match(src, /typeof unsafeWindow !== 'undefined'/);
  assert.match(src, /pageWindow\(\)\.location\.href = target/);
  assert.match(src, /window\.location\.href = target/, 'sandbox href remains only in the catch fallback');
  // Attempt persisted (GM storage) before the flush/navigation, and logged.
  assert.match(src, /gmSet\('lastRotationAttempt', attempt\)/);
  assert.match(src, /gmSet\('expectedChunk', state\.expectedChunk\)/);
  assert.match(src, /rotation attempt persisted:/);
  const navBody = src.slice(src.indexOf('function navigateToQuery'), src.indexOf('function applyServerQueries'));
  assert.ok(navBody.indexOf('persistRotationAttempt(') >= 0 &&
    navBody.indexOf('persistRotationAttempt(') < navBody.indexOf('flushAllBeforeNavigate()'),
    'attempt is persisted before any flush/navigation');
  assert.ok(navBody.indexOf('urlsEquivalentForNavigation(currentHref, target)') >= 0, 'same-URL skip present');
  assert.ok(navBody.indexOf('pageWindow().location.href = target') > navBody.indexOf('flushAllBeforeNavigate'), 'navigation happens after the flush');
  // Watchdog in the refresh tick resets stuck flags.
  assert.match(src, /shouldResetStuckNav\(Date\.now\(\), state\.navStartedAt\)/);
  assert.match(src, /navigation watchdog: no page load within/);
  assert.match(src, /state\.navStartedAt = Date\.now\(\)/);
  // Post-navigation self-check against the GM-stored expected chunk.
  assert.match(src, /function checkPostNavigation\(where\)/);
  assert.match(src, /decidePostNavCheck\(exp\.index, matched, exp\.retries \|\| 0\)/);
  assert.match(src, /post-navigation self-check retry/);
  assert.match(src, /schedulePostNavCheck\(4000\)/, 'self-check scheduled on load');
  assert.match(src, /MAX_POSTNAV_RETRIES/);
  // Panel row survives the reload and shows the persisted attempt.
  assert.match(src, /'Last rotation', 'lastRotation'/);
  assert.match(src, /formatRotationAttempt\(state\.lastRotationAttempt/);
  assert.match(src, /gmGet\('lastRotationAttempt', null\)/, 'attempt restored on load');
  // doAutoReload passes its computed rotation through to the attempt record.
  assert.match(src, /navigateToQuery\(chunks\[nextIdx\], 'auto-refresh rotation \(unmatched fallback\)', rotation\)/);
  assert.match(src, /navigateToQuery\(chunks\[nextIdx\], 'auto-refresh rotation', rotation\)/);
});

// --- Panel cleanup (AH-2287, v0.3.5): synthetic fixtures only. ---

test('AH-2287: panel helpers — version label, next rotation target, short note', () => {
  assert.equal(P.SCRIPT_VERSION, '0.3.26');
  assert.equal(P.formatVersionLabel('0.3.5'), 'v0.3.5');
  assert.equal(P.formatVersionLabel('v0.3.5'), 'v0.3.5', 'already-prefixed version stays single-v');
  assert.equal(P.formatVersionLabel(), 'v0.3.26', 'missing version falls back to the running script version');
  assert.equal(P.formatVersionLabel(''), 'v0.3.26');
  const chunks = ['$AAAA OR $BBBB', '$CCCC', '$DDDD OR $EEEE'];
  assert.deepEqual(P.describeNextRotation('$AAAA OR $BBBB', chunks, 2), {
    nextIndex: 1, label: 'chunk 2/3', queryLabel: '$CCCC', fallback: false, fromIndex: 0
  }, 'matched page targets the following chunk');
  assert.equal(P.describeNextRotation('$bbbb or $aaaa', chunks, 0).label, 'chunk 2/3', 'lowercase-or matched page still targets the next chunk');
  const fb = P.describeNextRotation('$ZZZZ', chunks, 2);
  assert.equal(fb.nextIndex, 0);
  assert.equal(fb.label, 'chunk 1/3 (fallback)', 'unmatched page targets rotation from the persisted chunk');
  assert.equal(fb.queryLabel, '$AAAA OR $BBBB');
  assert.equal(fb.fallback, true);
  assert.deepEqual(P.describeNextRotation('$AAAA', ['$AAAA'], 0), {
    nextIndex: 0, label: 'chunk 1/1 (reload)', queryLabel: '$AAAA', fallback: false, fromIndex: 0
  }, 'single chunk reloads in place');
  assert.deepEqual(P.describeNextRotation('$AAAA', [], 0), {
    nextIndex: null, label: '-', queryLabel: '-', fallback: false, fromIndex: null
  }, 'empty config has no next target');
  assert.equal(P.PANEL_SHORT_NOTE, 'Read-only. Minimized tabs refresh best-effort.');
  assert.ok(P.PANEL_DETAILS_TEXT.length > P.PANEL_SHORT_NOTE.length, 'full explanation lives behind the toggle');
  assert.ok(P.PANEL_DETAILS_TEXT.includes('best-effort, not guaranteed'));
  assert.ok(P.PANEL_DETAILS_TEXT.includes('Memory Saver'));
});

test('AH-2287 wiring: collapsed settings, dropdown interval, link download, wrapped values, all rows kept', () => {
  // Every pre-existing row is kept, plus the two new rows (AH-2287).
  const rows = [
    ['Version', 'version'], ['Query', 'query'], ['Server query', 'serverQuery'], ['Chunk', 'chunk'],
    ['Watched', 'watched'], ['Captured', 'captured'], ['Sent', 'sent'], ['Queued', 'queued'],
    ['Last capture', 'last'], ['Collector', 'collector'], ['Queries fetched', 'queriesFetched'],
    ['Query source', 'queriesSource'], ['Generated', 'queriesGenerated'], ['Tickers', 'tickers'],
    ['Auto-refresh', 'autoRefresh'], ['Last refresh', 'lastRefresh'], ['Next refresh', 'nextRefresh'],
    ['Visibility', 'visibility'], ['Last rotation', 'lastRotation'], ['Next rotation', 'nextRotation']
  ];
  for (const [label, key] of rows) {
    assert.ok(src.includes("'" + label + "', '" + key + "'"), 'panel row kept: ' + label);
  }
  // Both URL inputs and their Save buttons behind the collapsed gear section.
  assert.match(src, /⚙ Settings/);
  assert.match(src, /\.xfc-settings\{display:none/, 'settings section starts collapsed');
  assert.match(src, /settingsWrap\.appendChild\(urlInput\)/);
  assert.match(src, /settingsWrap\.appendChild\(queriesInput\)/);
  assert.match(src, /settingsWrap\.appendChild\(saveBtn\)/);
  assert.match(src, /settingsWrap\.appendChild\(queriesBtn\)/);
  // One interval dropdown replaces the 5/10/15 button triple.
  assert.match(src, /document\.createElement\('select'\)/);
  assert.match(src, /intervalSelect\.addEventListener\('change'/);
  assert.doesNotMatch(src, /intervalBtns/);
  assert.doesNotMatch(src, /makeEl\('button', mins \+ ' min'\)/);
  // Download JSON demoted to a small text link; Pause/Auto-refresh stay buttons.
  assert.match(src, /makeEl\('button', 'Download JSON'\)/);
  assert.match(src, /dlBtn\.className = 'xfc-link'/);
  assert.match(src, /Auto-refresh: ON/);
  // One short bottom line; full text behind the "?" toggle.
  assert.match(src, /makeEl\('div', PANEL_SHORT_NOTE\)/);
  assert.match(src, /\.xfc-details\{display:none/, 'details start collapsed');
  assert.match(src, /detailsEl\.style\.display = open \? 'block' : 'none'/);
  // No truncation: wider panel, values wrap in full. AH-2355 scopes
  // the one-line ellipsis treatment to the minimized summary only;
  // panel rows keep wrapping in full.
  assert.match(src, /width:300px/);
  assert.match(src, /overflow-wrap:anywhere/);
  const rowRule = (src.match(/\.xfc-row span:last-child\{[^}]+\}/) || [''])[0];
  assert.doesNotMatch(rowRule, /text-overflow:ellipsis/, 'panel rows still wrap in full (AH-2355)');
  assert.doesNotMatch(rowRule, /white-space:nowrap/, 'panel rows still wrap in full (AH-2355)');
  assert.match(src, /\.xfc-summary\{[^}]*white-space:nowrap/, 'AH-2355: summary line is one line by design');
  assert.match(src, /\.xfc-summary\{[^}]*text-overflow:ellipsis/, 'AH-2355: summary clips, never overflows');
  assert.doesNotMatch(src, /max-width:150px/);
  // Version and next-rotation rows are wired into the panel update.
  assert.match(src, /formatVersionLabel\(SCRIPT_VERSION\)/);
  assert.match(src, /describeNextRotation\(q, settings\.queries/);
});

// --- Robustness guards (AH-2288, v0.3.6): synthetic fixtures only. ---

test('AH-2288: stale-version parse/compare/warning from header bytes only', () => {
  const header = '// ==UserScript==\n// @name X\n// @version      0.3.7\n// @description synthetic\n';
  assert.equal(P.parseScriptVersion(header), '0.3.7');
  assert.equal(P.parseScriptVersion('no version here'), null);
  assert.equal(P.parseScriptVersion(null), null);
  assert.equal(P.parseScriptVersion('x'.repeat(5000) + '@version 9.9.9'), null, 'only the first bytes are parsed');
  assert.equal(P.compareVersions('0.3.7', '0.3.6'), 1);
  assert.equal(P.compareVersions('0.3.6', '0.3.6'), 0);
  assert.equal(P.compareVersions('0.3.10', '0.3.6'), 1, 'numeric parts, not string order');
  assert.equal(P.compareVersions('1.0.0', '0.9.9'), 1);
  assert.equal(P.compareVersions('0.3', '0.3.0'), 0, 'missing parts read as zero');
  assert.equal(P.compareVersions('0.2.9', '0.3.6'), -1);
  assert.equal(P.isNewerVersion('0.3.7', '0.3.6'), true);
  assert.equal(P.isNewerVersion('0.3.6', '0.3.6'), false);
  assert.equal(P.isNewerVersion(null, '0.3.6'), false);
  assert.equal(P.describeUpdateWarning('0.3.7', '0.3.8'), 'Update available: v0.3.8 (running v0.3.7)');
  assert.equal(P.describeUpdateWarning('0.3.6', '0.3.6'), '');
  assert.equal(P.describeUpdateWarning('0.3.6', null), '');
  assert.equal(P.SCRIPT_UPDATE_URL, 'https://raw.githubusercontent.com/zonito/tampermonkey/main/scripts/x-feed-collector.user.js');
  assert.equal(P.VERSION_CHECK_MS, 60 * 60 * 1000);
  assert.ok(P.VERSION_HEADER_BYTES >= 1024 && P.VERSION_HEADER_BYTES <= 8192, 'header fetch stays tiny');
  assert.match(P.parseScriptVersion(src), /^0\./, 'the shipped header itself parses');
  assert.equal(P.parseScriptVersion(src), '0.3.26');
});

test('AH-2288: rotation journal keeps last 3 with outcomes, formats for panel', () => {
  assert.equal(P.ROTATION_JOURNAL_MAX, 3);
  const mk = (from, next, outcome, at) => P.buildRotationJournalEntry(
    P.buildRotationAttempt({ fromIndex: from, nextIndex: next, targetUrl: 'https://x.com/search?q=%24AAAA', where: 'auto-refresh rotation', nowMs: at }), outcome);
  assert.equal(P.buildRotationJournalEntry(null, 'landed'), null);
  assert.equal(P.buildRotationJournalEntry({ nextIndex: -1 }, 'landed'), null);
  assert.equal(mk(2, 0, 'bogus', 1765870000000).outcome, 'pending', 'unknown outcomes normalize to pending');
  let j = [];
  j = P.appendRotationJournal(j, mk(0, 1, 'landed', 1765870000000));
  j = P.appendRotationJournal(j, mk(1, 2, 'landed', 1765873600000));
  j = P.appendRotationJournal(j, mk(2, 0, 'pending', 1765877200000));
  assert.equal(j.length, 3);
  j = P.appendRotationJournal(j, mk(0, 1, 'gave-up', 1765880800000));
  assert.equal(j.length, 3, 'journal is capped at the last 3');
  assert.equal(j[0].fromIndex, 1, 'oldest entry dropped first');
  assert.deepEqual(P.sanitizeRotationJournal([{ nextIndex: -1 }, null, 'junk']), []);
  j = P.updateLatestRotationOutcome(j, 'landed');
  assert.equal(j[j.length - 1].outcome, 'landed');
  assert.equal(P.updateLatestRotationOutcome([], 'landed').length, 0);
  const text = P.formatRotationJournal(j, 3);
  assert.match(text, /2\/3 -> 3\/3 · landed/, 'from -> to with outcome leads each line');
  assert.ok(text.includes('gave-up') === false, 'updated outcome replaces gave-up on the latest line');
  assert.equal(P.formatRotationJournal([], 3), '-');
  assert.equal(P.formatRotationJournal(j, 3).split('\n').length, 3);
});

test('AH-2288: stall detection — same chunk twice and unmatched twice both warn', () => {
  // Normal rotation 1 -> 2 -> 3 -> 1 never stalls.
  let s = null;
  for (const landed of [0, 1, 2, 0]) {
    const r = P.evaluateRotationOutcome(s, landed, 3, landed);
    assert.equal(r.stalled, false, 'normal rotation landing ' + landed + ' is not a stall');
    s = r;
  }
  // The 16 Dec miss: refreshes fire but every reload lands on chunk 3.
  let a = P.evaluateRotationOutcome(null, 2, 3, 2);
  assert.equal(a.stalled, false, 'first landing on chunk 3 only baselines');
  assert.equal(a.consecutiveSame, 1);
  let b = P.evaluateRotationOutcome(a, 2, 3, 2);
  assert.equal(b.stalled, true, 'second consecutive landing on chunk 3 is a stall');
  assert.equal(b.stallKind, 'same');
  assert.equal(b.warning, 'Rotation stuck on chunk 3/3, 2 refreshes on the same chunk');
  let c = P.evaluateRotationOutcome(b, 2, 3, 2);
  assert.equal(c.consecutiveSame, 3, 'streak keeps counting while stuck');
  assert.match(c.warning, /3 refreshes on the same chunk/);
  // Recovery clears the streak when rotation moves again.
  const moved = P.evaluateRotationOutcome(c, 0, 3, 0);
  assert.equal(moved.stalled, false);
  assert.equal(moved.consecutiveSame, 1);
  // Unmatched across 2 refreshes stalls too, naming the next chunk.
  let u1 = P.evaluateRotationOutcome(null, -1, 3, 2);
  assert.equal(u1.stalled, false, 'first unmatched landing only baselines');
  let u2 = P.evaluateRotationOutcome(u1, -1, 3, 2);
  assert.equal(u2.stalled, true);
  assert.equal(u2.stallKind, 'unmatched');
  assert.equal(u2.warning, 'Tab unmatched for 2 refreshes; next refresh moves to chunk 1/3');
  // A matched landing resets the unmatched streak.
  assert.equal(P.evaluateRotationOutcome(u2, 1, 3, 1).consecutiveUnmatched, 0);
  // Single-chunk configs reload in place by design: never a stall.
  const single = P.evaluateRotationOutcome(P.evaluateRotationOutcome(null, 0, 1, 0), 0, 1, 0);
  assert.equal(single.stalled, false);
  assert.equal(single.warning, '');
  assert.equal(P.describeStallWarning(null, 3, 0), '');
  assert.equal(P.describeStallWarning({ lastLandedIndex: 2, consecutiveSame: 1, consecutiveUnmatched: 0 }, 3, 0), '');
});

test('AH-2288: stall recovery decision — navigate, defer, log-stuck, none', () => {
  const stuckSame = { lastLandedIndex: 2, consecutiveSame: 2, consecutiveUnmatched: 0 };
  // No pending expectation: recovery targets the next rotation chunk.
  assert.deepEqual(P.decideStallRecovery({
    landed: stuckSame, matchedIndex: 2, expectedIndex: null, expectedRetries: 0,
    chunkCount: 3, persistedIndex: 2, typing: false, composerOpen: false
  }), { action: 'navigate', targetIndex: 0 });
  // Pending expectation wins over the generic next chunk.
  assert.deepEqual(P.decideStallRecovery({
    landed: stuckSame, matchedIndex: 2, expectedIndex: 1, expectedRetries: 1,
    chunkCount: 3, persistedIndex: 2, typing: false, composerOpen: false
  }), { action: 'navigate', targetIndex: 1 });
  // Exhausted retries: log it, do not loop navigations.
  assert.deepEqual(P.decideStallRecovery({
    landed: stuckSame, matchedIndex: 2, expectedIndex: 1, expectedRetries: 2,
    chunkCount: 3, persistedIndex: 2, typing: false, composerOpen: false
  }), { action: 'log-stuck', targetIndex: 1 });
  // Typing or an open composer defers without consuming anything.
  assert.equal(P.decideStallRecovery({
    landed: stuckSame, matchedIndex: 2, expectedIndex: 1, expectedRetries: 0,
    chunkCount: 3, persistedIndex: 2, typing: true, composerOpen: false
  }).action, 'defer');
  assert.equal(P.decideStallRecovery({
    landed: stuckSame, matchedIndex: 2, expectedIndex: null, expectedRetries: 0,
    chunkCount: 3, persistedIndex: 2, typing: false, composerOpen: true
  }).action, 'defer');
  // Not stalled: nothing to do. Single chunk: nothing to rotate to.
  assert.equal(P.decideStallRecovery({
    landed: { lastLandedIndex: 1, consecutiveSame: 1, consecutiveUnmatched: 0 },
    matchedIndex: 1, expectedIndex: null, expectedRetries: 0,
    chunkCount: 3, persistedIndex: 1, typing: false, composerOpen: false
  }).action, 'none');
  assert.equal(P.decideStallRecovery({
    landed: stuckSame, matchedIndex: 0, expectedIndex: null, expectedRetries: 0,
    chunkCount: 1, persistedIndex: 0, typing: false, composerOpen: false
  }).action, 'none');
});

test('AH-2288: unmatched explainer names the regrouped chunk and the next move', () => {
  // The 16:19 regroup miss: chunk 3 became $CBRS OR $NVDA, tab on $NVDA.
  const chunks = ['$AAAA OR $BBBB', '$CCCC', '$CBRS OR $NVDA'];
  const exp = P.describeUnmatchedExplainer('$NVDA', chunks, 2);
  assert.equal(exp.isUnmatched, true);
  assert.equal(exp.explainer, 'Chunk 3 is now $CBRS OR $NVDA; this tab shows $NVDA only');
  assert.equal(exp.nextText, 'Next refresh moves to chunk 1/3: $AAAA OR $BBBB');
  assert.equal(exp.warning, 'Chunk 3 is now $CBRS OR $NVDA; this tab shows $NVDA only · Next refresh moves to chunk 1/3: $AAAA OR $BBBB');
  assert.equal(exp.fromIndex, 2);
  assert.equal(exp.nextIndex, 0);
  // Matched and empty configs explain nothing.
  assert.equal(P.describeUnmatchedExplainer('$CBRS OR $NVDA', chunks, 0).isUnmatched, false);
  assert.equal(P.describeUnmatchedExplainer('$CBRS OR $NVDA', chunks, 0).warning, '');
  assert.equal(P.describeUnmatchedExplainer('$NVDA', [], 0).isUnmatched, false);
  // Blank page query still reads plainly, with no overflow words.
  const blank = P.describeUnmatchedExplainer('', chunks, 1);
  assert.equal(blank.explainer, 'Chunk 2 is now $CCCC; this tab has no search query');
  // Single chunk: next refresh reloads in place.
  const single = P.describeUnmatchedExplainer('$ZZZZ', ['$AAAA'], 0);
  assert.equal(single.nextText, 'Next refresh reloads this tab');
  assert.equal(single.nextIndex, null);
});

test('AH-2288: capture health — zero captures twice with fine queries warns', () => {
  // The 15 Dec outage pattern: queries fetch fine, nothing captured.
  let r1 = P.evaluateCaptureHealth({ capturedThisLoad: 0, zeroStreak: 0, queriesOk: true, paused: false });
  assert.deepEqual(r1, { zeroStreak: 1, warn: false, warning: '' });
  let r2 = P.evaluateCaptureHealth({ capturedThisLoad: 0, zeroStreak: r1.zeroStreak, queriesOk: true, paused: false });
  assert.equal(r2.zeroStreak, 2);
  assert.equal(r2.warn, true);
  assert.equal(r2.warning, 'No captures in 2 refreshes, check X layout change');
  let r3 = P.evaluateCaptureHealth({ capturedThisLoad: 0, zeroStreak: r2.zeroStreak, queriesOk: true, paused: false });
  assert.equal(r3.warning, 'No captures in 3 refreshes, check X layout change');
  // A capture resets the streak immediately.
  assert.deepEqual(
    P.evaluateCaptureHealth({ capturedThisLoad: 5, zeroStreak: 3, queriesOk: true, paused: false }),
    { zeroStreak: 0, warn: false, warning: '' });
  // Stale/unfetched queries or a paused session prove nothing.
  assert.equal(P.evaluateCaptureHealth({ capturedThisLoad: 0, zeroStreak: 1, queriesOk: false, paused: false }).zeroStreak, 1);
  assert.equal(P.evaluateCaptureHealth({ capturedThisLoad: 0, zeroStreak: 1, queriesOk: true, paused: true }).zeroStreak, 1);
  assert.equal(P.captureHealthWarning(0), '');
  assert.equal(P.captureHealthWarning(1), '');
  assert.equal(P.captureHealthWarning(2), 'No captures in 2 refreshes, check X layout change');
});

test('AH-2288: panel warnings assemble in fixed plain-words order', () => {
  assert.deepEqual(P.buildPanelWarnings({}), []);
  assert.deepEqual(P.buildPanelWarnings({
    updateWarning: 'Update available: v0.4.0 (running v0.3.6)',
    unmatchedWarning: 'Chunk 3 is now $CBRS OR $NVDA; this tab shows $NVDA only · Next refresh moves to chunk 1/3: $AAAA',
    captureWarning: 'No captures in 2 refreshes, check X layout change',
    stallWarning: 'Rotation stuck on chunk 3/3, 2 refreshes on the same chunk'
  }), [
    'Rotation stuck on chunk 3/3, 2 refreshes on the same chunk',
    'No captures in 2 refreshes, check X layout change',
    'Chunk 3 is now $CBRS OR $NVDA; this tab shows $NVDA only · Next refresh moves to chunk 1/3: $AAAA',
    'Update available: v0.4.0 (running v0.3.6)'
  ], 'stall, capture, unmatched, update — regardless of input key order');
  assert.deepEqual(P.buildPanelWarnings({ stallWarning: '  ', updateWarning: '' }), [], 'blank warnings drop out');
});

test('AH-2288: synthetic stall drive — landings, recovery and warning text', () => {
  // Drive the pure pieces exactly as a stalled tab would: chunk 3
  // baselines, two refreshes land back on chunk 3, recovery targets
  // chunk 1, and the panel warning names the stall.
  const chunks = ['$AAAA', '$BBBB', '$NVDA'];
  let landed = P.evaluateRotationOutcome(null, P.chunkIndexForQuery('$NVDA', chunks), 3, 2);
  landed = P.evaluateRotationOutcome(landed, P.chunkIndexForQuery('$NVDA', chunks), 3, 2);
  assert.equal(landed.stalled, true);
  assert.equal(landed.warning, 'Rotation stuck on chunk 3/3, 2 refreshes on the same chunk');
  const decision = P.decideStallRecovery({
    landed: landed, matchedIndex: 2, expectedIndex: null, expectedRetries: 0,
    chunkCount: 3, persistedIndex: 2, typing: false, composerOpen: false
  });
  assert.equal(decision.action, 'navigate');
  assert.equal(chunks[decision.targetIndex], '$AAAA', 'recovery navigates to the next chunk in rotation');
  const warnings = P.buildPanelWarnings({
    stallWarning: P.describeStallWarning(landed, 3, 2),
    unmatchedWarning: P.describeUnmatchedExplainer('$NVDA', chunks, 2).warning
  });
  assert.equal(warnings.length, 1, 'matched-but-stuck tab shows only the stall warning');
  assert.match(warnings[0], /Rotation stuck on chunk 3\/3, 2 refreshes/);
});

test('AH-2288 wiring: hourly tiny version check, journal storage, stall + health state, panel boxes', () => {
  assert.match(src, /@connect\s+raw\.githubusercontent\.com/);
  assert.match(src, /function checkForUpdate\(\)/);
  assert.match(src, /checkForUpdate\(\);/, 'version check runs on load');
  assert.match(src, /setInterval\(checkForUpdate, VERSION_CHECK_MS\)/, 'version check repeats hourly');
  assert.match(src, /'Range': 'bytes=0-'/, 'version fetch asks for header bytes only');
  assert.match(src, /parseScriptVersion\(text\)/);
  assert.match(src, /gmSet\('latestScriptVersion', latest\)/);
  assert.match(src, /gmGet\('latestScriptVersion', ''\)/, 'latest version restored for instant panel state');
  // Journal persisted with every attempt and closed out on landing.
  assert.match(src, /gmSet\('rotationJournal', state\.rotationJournal\)/);
  assert.match(src, /updateLatestRotationOutcome\(state\.rotationJournal, 'landed'\)/);
  assert.match(src, /updateLatestRotationOutcome\(state\.rotationJournal, 'gave-up'\)/);
  assert.match(src, /sanitizeRotationJournal\(gmGet\('rotationJournal', \[\]\)\)/, 'journal restored on load');
  // Stall detection persists streaks, navigates for recovery, logs still-stuck.
  assert.match(src, /function recordLandedOnLoad\(\)/);
  assert.match(src, /recordLandedOnLoad\(\);/, 'landing recorded on load');
  assert.match(src, /evaluateRotationOutcome\(state\.landedState, matched, chunks\.length, persisted\)/);
  assert.match(src, /gmSet\('landedState', state\.landedState\)/);
  assert.match(src, /navigateToQuery\(chunks\[decision\.targetIndex\], 'stall recovery'/);
  assert.match(src, /rotation stall: still stuck/);
  assert.match(src, /pageWindow\(\)\.location\.href = target/, 'recovery navigation goes through the page window');
  // Regroup resets streaks so it is never misread as a stall.
  assert.match(src, /Regrouped chunks renumber/, 'regroup comment present');
  assert.match(src, /gmSet\('landedState', null\)/);
  // Capture health evaluated at refresh, persisted across reloads.
  assert.match(src, /evaluateCaptureHealth\(\{/);
  assert.match(src, /gmSet\('zeroCaptureStreak', health\.zeroStreak\)/);
  assert.match(src, /gmGet\('zeroCaptureStreak', 0\)/);
  // Panel: warnings box + journal behind the existing details toggle.
  assert.match(src, /warningsEl\.className = 'xfc-warnings'/);
  assert.match(src, /\.xfc-warnings\{display:none/, 'warnings box starts hidden');
  assert.match(src, /buildPanelWarnings\(\{/);
  assert.match(src, /journalEl\.className = 'xfc-note xfc-details xfc-journal'/, 'journal lives behind the details toggle');
  assert.match(src, /journalEl\.style\.display = open \? 'block' : 'none'/);
  assert.match(src, /formatRotationJournal\(state\.rotationJournal/);
  assert.match(src, /Rotation history \(last 3\):/);
  // Running version visible in the ready line as well as the panel row.
  assert.match(src, /log\('ready\. version:', formatVersionLabel\(SCRIPT_VERSION\)/);
  // Every AH-2287 row survives the new panel boxes.
  for (const key of ['version', 'query', 'serverQuery', 'chunk', 'watched', 'captured', 'sent', 'queued', 'lastRotation', 'nextRotation']) {
    assert.ok(src.includes("'" + key + "'"), 'row key kept: ' + key);
  }
});

// --- Scroll-backfill after rotation (AH-2289, v0.3.7): synthetic fixtures only. ---

test('AH-2289: chunk state keys follow ticker sets; tweet id ordering is exact at 19 digits', () => {
  assert.equal(P.chunkStateKeyForQuery('$AAAA OR $BBBB'), 'AAAA+BBBB');
  assert.equal(P.chunkStateKeyForQuery('$bbbb or $aaaa'), 'AAAA+BBBB', 'lowercase-or reordered query keys the same chunk state');
  assert.equal(P.chunkStateKeyForQuery('$CCCC'), 'CCCC');
  assert.equal(P.chunkStateKeyForQuery('plain words here'), 'q:plain words here', 'ticker-less queries fall back to the lowercase query string');
  assert.equal(P.chunkStateKeyForQuery(''), 'q:');
  assert.equal(P.chunkStateKeyForQuery(null), 'q:');
  assert.equal(P.compareTweetIds('100', '99'), 1, 'more digits means newer');
  assert.equal(P.compareTweetIds('99', '100'), -1);
  assert.equal(P.compareTweetIds('100', '100'), 0);
  assert.equal(P.compareTweetIds('007', '7'), 0, 'leading zeros do not change the id');
  assert.equal(P.compareTweetIds('2000000000000000001', '1999999999999999999'), 1, 'equal-length 19-digit ids compare by digits, not float');
  assert.equal(P.compareTweetIds('a', 'b'), -1);
  assert.equal(P.newestTweetId(['100', '99', '101']), '101');
  assert.equal(P.newestTweetId([{ id: '5' }, { id: '9' }]), '9', 'tweet-like objects accepted');
  assert.equal(P.newestTweetId([]), null);
  assert.equal(P.newestTweetId(null), null);
  assert.equal(P.newestTweetId(['', null, '42']), '42');
});

test('AH-2289: per-chunk visit state sanitizes, upserts newest-monotonic, caps seen ids at 500', () => {
  assert.deepEqual(P.sanitizeChunkVisitState(null), {});
  assert.deepEqual(P.sanitizeChunkVisitState('junk'), {});
  const cleaned = P.sanitizeChunkVisitState({ 'A+B': null, C: { seenIds: ['1', '1', '2', ''] } });
  assert.deepEqual(Object.keys(cleaned), ['C'], 'null entries drop out');
  assert.deepEqual(cleaned.C.seenIds, ['1', '2'], 'duplicate and empty ids collapse');
  assert.equal(cleaned.C.newestSeenId, '2');
  const many = [];
  for (let i = 1000; i < 1600; i++) many.push(String(i));
  const capped = P.sanitizeChunkVisitState({ K: { seenIds: many } }).K;
  assert.equal(capped.seenIds.length, 500, 'seen ids capped at the last 500 in capture order');
  assert.equal(capped.seenIds[0], '1100');
  assert.equal(capped.seenIds[499], '1599');
  assert.equal(capped.newestSeenId, '1599');

  let m = P.upsertChunkSeenIds({}, 'AAAA+BBBB', ['100', '102'], 1765870000000, '$AAAA OR $BBBB');
  assert.deepEqual(m['AAAA+BBBB'].seenIds, ['100', '102']);
  assert.equal(m['AAAA+BBBB'].newestSeenId, '102');
  assert.equal(m['AAAA+BBBB'].lastSeenAtMs, 1765870000000);
  assert.equal(m['AAAA+BBBB'].queryLabel, '$AAAA OR $BBBB');
  const before = m;
  m = P.upsertChunkSeenIds(m, 'AAAA+BBBB', [{ id: '101' }, '103', '102'], 1765870600000);
  assert.deepEqual(m['AAAA+BBBB'].seenIds, ['100', '102', '101', '103'], 're-captured ids are not re-added');
  assert.equal(m['AAAA+BBBB'].newestSeenId, '103');
  assert.deepEqual(before['AAAA+BBBB'].seenIds, ['100', '102'], 'upsert does not mutate the previous map entry');
  m = P.upsertChunkSeenIds(m, 'AAAA+BBBB', ['99'], 1765871200000);
  assert.equal(m['AAAA+BBBB'].newestSeenId, '103', 'an older id never shrinks the newest seen id');

  m = P.recordChunkBackfill(m, 'AAAA+BBBB', { outcome: 'gap-closed', newCount: 42, atMs: 1765873600000, durationMs: 9000 }, 1765873600000);
  assert.equal(m['AAAA+BBBB'].lastVisitAtMs, 1765873600000, 'finished visit stamps last-visit time');
  assert.deepEqual(m['AAAA+BBBB'].lastBackfill, { outcome: 'gap-closed', newCount: 42, atMs: 1765873600000, durationMs: 9000 });
  assert.equal(m['AAAA+BBBB'].seenIds.length, 5, 'recording an outcome keeps the seen list');
  m = P.recordChunkBackfill(m, 'AAAA+BBBB', { outcome: 'bogus', newCount: 1 }, 1765877200000);
  assert.equal(m['AAAA+BBBB'].lastBackfill.outcome, 'gap-closed', 'invalid outcomes never overwrite the last good summary');
  assert.deepEqual(P.sanitizeBackfillSummary({ outcome: 'capped-tweets', newCount: 100 }), { outcome: 'capped-tweets', newCount: 100, atMs: null, durationMs: 0 });
  assert.equal(P.sanitizeBackfillSummary({ outcome: 'nope' }), null);
  assert.equal(P.sanitizeChunkVisitEntry('K', null), null);
});

test('AH-2289: backfill decision — gap, caps, rotation deadline, typing wait, priority order', () => {
  assert.equal(P.BACKFILL_MAX_NEW, 500);
  assert.equal(P.BACKFILL_TIME_CAP_MS, 120000);
  assert.equal(P.BACKFILL_STEP_MS, 1200);
  assert.equal(P.BACKFILL_START_DELAY_MS, 4000);
  assert.equal(P.BACKFILL_NO_PROGRESS_MAX, 3);
  assert.equal(P.BACKFILL_ACTIVE_GAP_CAP_MS, 3000);
  assert.equal(P.BACKFILL_ROTATION_BUFFER_MS, 10000);
  assert.equal(P.BACKFILL_FALLBACK_WINDOW_MS, 120000);
  assert.equal(P.CHUNK_SEEN_IDS_MAX, 500);
  assert.deepEqual(P.BACKFILL_OUTCOMES, ['gap-closed', 'capped-tweets', 'capped-time', 'no-more', 'rate-limited', 'aborted-rotation', 'aborted-user', 'aborted-paused']);
  const base = { newCount: 0, activeMs: 0, nowMs: 100000, deadlineMs: 0, snapshotHit: false, noProgressSteps: 0, userScrolled: false, navigating: false, paused: false, typing: false, composerOpen: false };
  const dec = (over) => P.decideBackfillStep({ ...base, ...over });
  assert.deepEqual(dec({}), { action: 'scroll', outcome: null, newCount: 0 });
  assert.deepEqual(dec({ snapshotHit: true }), { action: 'finish', outcome: 'gap-closed', newCount: 0 });
  assert.deepEqual(dec({ newCount: 500 }), { action: 'finish', outcome: 'capped-tweets', newCount: 500 });
  assert.equal(dec({ newCount: 249 }).action, 'scroll', '249 new is still under the cap');
  assert.deepEqual(dec({ activeMs: 120000 }), { action: 'finish', outcome: 'capped-time', newCount: 0 });
  assert.equal(dec({ snapshotHit: true, newCount: 150 }).outcome, 'gap-closed', 'gap-closed beats the tweet cap when both land together');
  assert.equal(dec({ nowMs: 190000, deadlineMs: 190000 }).outcome, 'aborted-rotation', 'at the deadline the run aborts before the refresh');
  assert.equal(dec({ nowMs: 189999, deadlineMs: 190000, snapshotHit: true }).outcome, 'gap-closed', 'just before the deadline a closed gap still counts');
  assert.equal(dec({ paused: true, snapshotHit: true }).outcome, 'aborted-paused');
  assert.equal(dec({ userScrolled: true }).outcome, 'aborted-user');
  assert.equal(dec({ paused: true, userScrolled: true }).outcome, 'aborted-paused', 'paused outranks user-scroll');
  assert.equal(dec({ navigating: true }).outcome, 'aborted-rotation', 'a started navigation ends the run');
  assert.deepEqual(dec({ typing: true }), { action: 'wait', outcome: null, newCount: 0 }, 'typing waits without scrolling');
  assert.equal(dec({ composerOpen: true }).action, 'wait', 'an open composer waits too');
  assert.equal(dec({ typing: true, activeMs: 120000 }).outcome, 'capped-time', 'the time cap outranks the typing wait');
  assert.equal(dec({ typing: true, snapshotHit: true }).outcome, 'gap-closed', 'a closed gap outranks the typing wait');
  assert.deepEqual(dec({ noProgressSteps: 3 }), { action: 'finish', outcome: 'no-more', newCount: 0 });
  assert.equal(dec({ noProgressSteps: 2 }).action, 'scroll');
  assert.equal(dec({ typing: true, noProgressSteps: 3 }).action, 'wait', 'waiting outranks the no-progress stop');
  // Active-time accrual: normal gaps count fully, a throttled 60s gap counts one capped step.
  assert.equal(P.accrueBackfillActiveMs(0, 1000, 2200), 1200);
  assert.equal(P.accrueBackfillActiveMs(1200, 2200, 62200), 4200, '60s throttle gap accrues as one 3s step, not 60s');
  assert.equal(P.accrueBackfillActiveMs(4200, 62200, 100), 4200, 'backwards clocks never subtract');
  assert.equal(P.accrueBackfillActiveMs('junk', null, null), 0);
  // Deadline: 10s before the next auto-refresh, else start + 2 min.
  assert.equal(P.backfillDeadlineMs(200000, 100000), 190000);
  assert.equal(P.backfillDeadlineMs(null, 100000), 220000);
  assert.equal(P.backfillDeadlineMs(0, 0), 0);
  assert.equal(P.backfillDeadlineMs(200000, 100000, 5000), 195000);
  assert.equal(P.backfillDeadlineMs('junk', 'junk'), 0);
});

test('AH-2289: snapshot hit, panel labels, backfill health reuses the capture-health pattern', () => {
  assert.equal(P.idsIntersectSnapshot([{ id: '1' }, { id: '2' }], ['2', '3']), true);
  assert.equal(P.idsIntersectSnapshot(['1'], new Set(['9'])), false);
  assert.equal(P.idsIntersectSnapshot([], ['1']), false);
  assert.equal(P.idsIntersectSnapshot(['7'], null), false);
  assert.equal(P.formatBackfillLabel(null), '-');
  assert.equal(P.formatBackfillLabel({}), '-');
  assert.equal(P.formatBackfillLabel({ status: 'running', newCount: 3 }), '3 new, scrolling');
  assert.equal(P.formatBackfillLabel({ status: 'waiting', newCount: 0 }), 'waiting (typing)');
  assert.equal(P.formatBackfillLabel({ status: 'done', outcome: 'gap-closed', newCount: 42 }), '42 new, gap closed');
  assert.equal(P.formatBackfillLabel({ status: 'done', outcome: 'capped-tweets', newCount: 500 }), 'capped at 500 new');
  assert.equal(P.formatBackfillLabel({ status: 'done', outcome: 'capped-time', newCount: 7 }), '7 new, time cap (120s)');
  assert.equal(P.formatBackfillLabel({ status: 'done', outcome: 'no-more', newCount: 0 }), '0 new, end of timeline');
  assert.equal(P.formatBackfillLabel({ status: 'done', outcome: 'aborted-rotation', newCount: 5 }), '5 new, aborted before refresh');
  assert.equal(P.formatBackfillLabel({ status: 'done', outcome: 'aborted-user', newCount: 5 }), '5 new, stopped (you scrolled)');
  assert.equal(P.formatBackfillLabel({ status: 'done', outcome: 'aborted-paused', newCount: 0 }), '0 new, stopped (paused)');
  assert.equal(P.formatBackfillLabel({ status: 'done', outcome: 'bogus', newCount: 0 }), '-');
  // Health: scrolled with a snapshot, found nothing, never closed the gap — twice warns.
  let h1 = P.evaluateBackfillHealth({ zeroStreak: 0, outcome: 'no-more', newCount: 0, hadSnapshot: true });
  assert.deepEqual(h1, { zeroStreak: 1, warn: false, warning: '' });
  let h2 = P.evaluateBackfillHealth({ zeroStreak: h1.zeroStreak, outcome: 'capped-time', newCount: 0, hadSnapshot: true });
  assert.equal(h2.zeroStreak, 2);
  assert.equal(h2.warn, true);
  assert.equal(h2.warning, 'Backfill found no new tweets in 2 visits, check X layout change');
  assert.equal(P.backfillHealthWarning(1), '');
  assert.equal(P.backfillHealthWarning(2), 'Backfill found no new tweets in 2 visits, check X layout change');
  // A quiet chunk closes its gap at once: not suspicious, streak resets.
  assert.deepEqual(P.evaluateBackfillHealth({ zeroStreak: 3, outcome: 'gap-closed', newCount: 0, hadSnapshot: true }), { zeroStreak: 0, warn: false, warning: '' });
  assert.equal(P.evaluateBackfillHealth({ zeroStreak: 3, outcome: 'capped-time', newCount: 4, hadSnapshot: true }).zeroStreak, 0, 'any new tweet resets');
  assert.equal(P.evaluateBackfillHealth({ zeroStreak: 2, outcome: 'no-more', newCount: 0, hadSnapshot: false }).zeroStreak, 0, 'first-ever visit without a snapshot proves nothing');
  assert.equal(P.evaluateBackfillHealth({ zeroStreak: 2, outcome: 'aborted-user', newCount: 0, hadSnapshot: true }).zeroStreak, 0, 'the reader took over: not a layout signal');
  assert.equal(P.evaluateBackfillHealth({ zeroStreak: 2, outcome: 'no-more', newCount: 0, hadSnapshot: true, paused: true }).zeroStreak, 2, 'paused sessions leave the streak untouched');
});

test('AH-2289: synthetic drain — busy chunk closes at 42 new, quiet at 0, busy past cap stops at 500', () => {
  // Drive the pure pieces as the browser loop does, boundary-aware
  // (AH-2301): the snapshot is seeded into dedupe, the initial
  // viewport settles first, then 20-tweet pages arrive newest-first
  // until a captured id reaches the persisted boundary. Scroll
  // progress is fresh captures OR a deeper oldest id reached.
  function rangeDesc(hi, lo) {
    const out = [];
    for (let id = hi; id >= lo; id--) out.push(String(id));
    return out;
  }
  function driveVisit(opts) {
    const snapshot = new Set(opts.snapshotIds);
    const boundaryId = opts.boundaryId || null;
    const seen = new Set(opts.snapshotIds);
    let idx = 0;
    const takeBatch = () => {
      const batch = opts.streamIds.slice(idx, idx + 20).map((id) => ({ id }));
      idx += batch.length;
      return batch;
    };
    const initial = [];
    while (initial.length < (opts.initialCount || 20) && idx < opts.streamIds.length) initial.push(...takeBatch());
    const captured = P.dedupeNew(initial, seen).map((t) => t.id);
    let newCount = 0;
    let outcome = null;
    let closingIds = null;
    if (P.idsReachBoundary(initial, boundaryId, snapshot)) {
      outcome = 'gap-closed';
      closingIds = initial.map((t) => t.id);
    }
    let activeMs = 0;
    let noProgress = 0;
    let now = 100000;
    let deepest = null;
    let deepestAtLastStep = null;
    let steps = 0;
    while (!outcome) {
      const batch = takeBatch();
      const hit = P.idsReachBoundary(batch, boundaryId, snapshot);
      if (hit && !closingIds) closingIds = batch.map((t) => t.id);
      const fresh = P.dedupeNew(batch, seen);
      newCount += fresh.length;
      for (const t of fresh) captured.push(t.id);
      const batchOldest = P.oldestTweetId(batch);
      if (batchOldest && (!deepest || P.compareTweetIds(batchOldest, deepest) < 0)) deepest = batchOldest;
      activeMs = P.accrueBackfillActiveMs(activeMs, now, now + P.BACKFILL_STEP_MS);
      now += P.BACKFILL_STEP_MS;
      steps += 1;
      const progressed = fresh.length > 0 ||
        (deepest && (!deepestAtLastStep || P.compareTweetIds(deepest, deepestAtLastStep) < 0));
      if (steps > 1 && progressed) noProgress = 0;
      else if (steps > 1) noProgress += 1;
      deepestAtLastStep = deepest;
      const d = P.decideBackfillStep({ newCount, activeMs, nowMs: now, deadlineMs: 0, boundaryHit: hit, noProgressSteps: noProgress });
      if (d.action === 'finish') outcome = d.outcome;
      if (!outcome && opts.stopAfterSteps && steps >= opts.stopAfterSteps) outcome = 'aborted-rotation';
    }
    const boundaryAfter = outcome === 'gap-closed'
      ? P.boundaryOnGapClosed(boundaryId, closingIds, snapshot)
      : boundaryId;
    return { outcome, newCount, captured, boundaryAfter, label: P.formatBackfillLabel({ status: 'done', outcome, newCount }) };
  }
  const snapshot50 = rangeDesc(1049, 1000);
  // 62 tweets posted during the ~15 min gap: 20 in the first viewport,
  // 42 more below it, then the boundary (1000) closes the gap.
  const busy = driveVisit({ snapshotIds: snapshot50, boundaryId: '1000', streamIds: rangeDesc(1111, 1000), initialCount: 20 });
  assert.deepEqual({ outcome: busy.outcome, newCount: busy.newCount, label: busy.label }, {
    outcome: 'gap-closed', newCount: 42, label: '42 new, gap closed'
  }, 'busy chunk scrolls until the boundary, exactly the missed tweets');
  assert.equal(busy.boundaryAfter, '1000', 'closing at the boundary leaves the boundary at the crossing id');
  // Quiet chunk: the first viewport is all already-seen; scrolling
  // re-walks seen pages (deepest still advances) to the boundary.
  const quiet = driveVisit({ snapshotIds: snapshot50, boundaryId: '1000', streamIds: rangeDesc(1055, 1000), initialCount: 20 });
  assert.deepEqual({ outcome: quiet.outcome, newCount: quiet.newCount, label: quiet.label }, {
    outcome: 'gap-closed', newCount: 0, label: '0 new, gap closed'
  }, 'quiet chunk closes at the boundary without recapturing');
  // Very busy chunk: the 500-new cap stops the scroll before the
  // boundary; the boundary does not move, so the next visit digs on.
  const capped = driveVisit({ snapshotIds: snapshot50, boundaryId: '1000', streamIds: rangeDesc(5000, 1000), initialCount: 20 });
  assert.equal(capped.outcome, 'capped-tweets', 'the cap bounds busy chunks');
  assert.ok(capped.newCount >= 500, 'page granularity crosses the cap before the decision lands (got ' + capped.newCount + ')');
  assert.equal(capped.label, 'capped at 500 new');
  assert.equal(capped.boundaryAfter, '1000', 'a capped visit never advances the boundary');
  // First ever visit (no snapshot, no boundary): short timeline ends
  // by no-progress once the deepest id stops advancing.
  const first = driveVisit({ snapshotIds: [], boundaryId: null, streamIds: rangeDesc(300, 280), initialCount: 20 });
  assert.deepEqual({ outcome: first.outcome, newCount: first.newCount, label: first.label }, {
    outcome: 'no-more', newCount: 1, label: '1 new, end of timeline'
  }, 'without a snapshot the run ends at the end of the timeline, never loops');
  // Dedupe across the boundary: snapshot ids are never re-captured.
  const seen = new Set(snapshot50);
  assert.equal(P.dedupeNew(rangeDesc(1050, 1040).map((id) => ({ id })), seen).length, 1, 'only the one gap tweet (1050) is fresh at the boundary');
});

test('AH-2301 regression: a hole below a fresh first page is dug out next visit, not sealed', () => {
  // Synthetic replay of the missed $NBIS tweet class (fake ids only):
  // visit A captures a fresh first page plus two scroll pages, then
  // the rotation deadline aborts it (hidden-tab visit). The hole
  // tweet ('1450') sits below everything A reached. Under the
  // v0.3.7 any-snapshot-id rule, visit B would stop scrolling at
  // A's first-page ids — which are in B's snapshot, far above the
  // hole — and the hole would never be captured. Under the
  // boundary rule B scrolls past those seen ids to the persisted
  // boundary and captures the hole tweet on the way.
  function rangeDesc(hi, lo) {
    const out = [];
    for (let id = hi; id >= lo; id--) out.push(String(id));
    return out;
  }
  function driveVisit(opts) {
    const snapshot = new Set(opts.snapshotIds);
    const boundaryId = opts.boundaryId || null;
    const seen = new Set(opts.snapshotIds);
    let idx = 0;
    const takeBatch = () => {
      const batch = opts.streamIds.slice(idx, idx + 20).map((id) => ({ id }));
      idx += batch.length;
      return batch;
    };
    const initial = [];
    while (initial.length < (opts.initialCount || 20) && idx < opts.streamIds.length) initial.push(...takeBatch());
    const captured = P.dedupeNew(initial, seen).map((t) => t.id);
    let newCount = 0;
    let outcome = null;
    let closingIds = null;
    if (P.idsReachBoundary(initial, boundaryId, snapshot)) {
      outcome = 'gap-closed';
      closingIds = initial.map((t) => t.id);
    }
    let noProgress = 0;
    let deepest = null;
    let deepestAtLastStep = null;
    let steps = 0;
    while (!outcome) {
      const batch = takeBatch();
      const hit = P.idsReachBoundary(batch, boundaryId, snapshot);
      if (hit && !closingIds) closingIds = batch.map((t) => t.id);
      const fresh = P.dedupeNew(batch, seen);
      newCount += fresh.length;
      for (const t of fresh) captured.push(t.id);
      const batchOldest = P.oldestTweetId(batch);
      if (batchOldest && (!deepest || P.compareTweetIds(batchOldest, deepest) < 0)) deepest = batchOldest;
      steps += 1;
      const progressed = fresh.length > 0 ||
        (deepest && (!deepestAtLastStep || P.compareTweetIds(deepest, deepestAtLastStep) < 0));
      if (steps > 1 && progressed) noProgress = 0;
      else if (steps > 1) noProgress += 1;
      deepestAtLastStep = deepest;
      const d = P.decideBackfillStep({ newCount, activeMs: 0, nowMs: 100000, deadlineMs: 0, boundaryHit: hit, noProgressSteps: noProgress });
      if (d.action === 'finish') outcome = d.outcome;
      if (!outcome && opts.stopAfterSteps && steps >= opts.stopAfterSteps) outcome = 'aborted-rotation';
    }
    const boundaryAfter = outcome === 'gap-closed'
      ? P.boundaryOnGapClosed(boundaryId, closingIds, snapshot)
      : boundaryId;
    return { outcome, newCount, captured, boundaryAfter };
  }
  const snapshotA = rangeDesc(1049, 1000);
  const streamA = [...rangeDesc(2000, 1981), ...rangeDesc(1500, 1000)];
  const visitA = driveVisit({ snapshotIds: snapshotA, boundaryId: '1000', streamIds: streamA, initialCount: 20, stopAfterSteps: 2 });
  assert.equal(visitA.outcome, 'aborted-rotation', 'visit A ends unclosed (rotation deadline)');
  assert.equal(visitA.boundaryAfter, '1000', 'visit A leaves the boundary untouched');
  assert.ok(!visitA.captured.includes('1450'), 'the hole tweet is below everything visit A reached');

  const snapshotB = [...snapshotA, ...visitA.captured];
  const streamB = [...rangeDesc(2100, 1981), ...rangeDesc(1500, 1000)];
  // Old-rule evidence: walking B's pages newest-first, the first
  // batch containing a snapshot-B id arrives well before the hole.
  const snapB = new Set(snapshotB);
  let oldRuleStopPage = -1;
  for (let p = 0; p * 20 < streamB.length; p++) {
    const page = streamB.slice(p * 20, p * 20 + 20).map((id) => ({ id }));
    if (P.idsIntersectSnapshot(page, snapB)) { oldRuleStopPage = p; break; }
  }
  assert.ok(oldRuleStopPage >= 0, 'v0.3.7 rule would meet a snapshot id during visit B');
  const pagesToHole = Math.floor(streamB.indexOf('1450') / 20);
  assert.ok(oldRuleStopPage < pagesToHole, 'v0.3.7 rule stops above the hole: the hole is sealed');

  const visitB = driveVisit({ snapshotIds: snapshotB, boundaryId: visitA.boundaryAfter, streamIds: streamB, initialCount: 20 });
  assert.ok(visitB.captured.includes('1450'), 'AH-2301: the hole tweet class is captured on the next visit');
  assert.ok(!['aborted-rotation'].includes(visitB.outcome) || visitB.captured.includes('1450'), 'captured before any abort');
  assert.equal(visitB.boundaryAfter, '1000', 'boundary only moves on a gap-closed finish');
});

test('AH-2301: boundary helpers — reach test, advance choice, sanitize and record', () => {
  assert.equal(P.oldestTweetId(['100', '99', '101']), '99');
  assert.equal(P.oldestTweetId([]), null);
  assert.equal(P.oldestTweetId([{ id: '7' }, { id: '9' }]), '7');
  // With a boundary set, snapshot membership alone does not close.
  assert.equal(P.idsReachBoundary([{ id: '1500' }], '1000', ['1500', '1049']), false, 'seen id above the boundary is not a close');
  assert.equal(P.idsReachBoundary([{ id: '1000' }], '1000', []), true, 'the boundary id itself closes');
  // AH-2324: one segment must STRADDLE the boundary. A segment lying
  // wholly below it (a stray deep id) no longer closes anything.
  assert.equal(P.idsReachBoundary([{ id: '999' }], '1000', []), false, 'below-only segment does not close (AH-2324)');
  assert.equal(P.idsReachBoundary([{ id: '1001' }], '1000', []), false);
  assert.equal(P.idsReachBoundary([{ id: '1005' }, { id: '995' }], '1000', []), true, 'segment straddling the boundary closes');
  assert.equal(P.idsReachBoundary([{ id: '1005' }, { id: '42' }], '1000', []), true, 'straddle is local to the segment; connection is batchClosesGap’s job');
  // Legacy fallback: no boundary -> snapshot-set test.
  assert.equal(P.idsReachBoundary([{ id: '1049' }], null, ['1049']), true, 'legacy state keeps the v0.3.7 test');
  assert.equal(P.idsReachBoundary([{ id: '1049' }], '', ['1049']), true);
  assert.equal(P.idsReachBoundary([{ id: '1049' }], 'junk', ['1049']), true, 'a junk boundary falls back to the snapshot test');
  // Advance: largest closing id at/below the previous boundary.
  assert.equal(P.boundaryOnGapClosed('1000', ['1005', '1000', '995', '42'], ['1000']), '1000', 'stray ancient ids never win past the crossing');
  assert.equal(P.boundaryOnGapClosed('1000', ['1005', '999', '990'], []), '999');
  assert.equal(P.boundaryOnGapClosed('1000', ['1005'], []), '1000', 'no trigger keeps the previous boundary');
  // Legacy advance (AH-2324): segment bottom of the closing batch,
  // which is contiguous down to its bottom by construction.
  assert.equal(P.boundaryOnGapClosed(null, ['1050', '1040', '1030'], ['1040', '1030', '900']), '1030');
  assert.equal(P.boundaryOnGapClosed(null, ['1050', '1040', '1030', '1020'], ['1040', '1030']), '1020', 'legacy boundary takes the segment bottom, not the smallest snapshot id above a possible hole');
  assert.equal(P.boundaryOnGapClosed(null, ['1050'], ['900']), null, 'no snapshot trigger: still no boundary');
  // Sanitize + record.
  const entry = P.sanitizeChunkVisitEntry('K', { seenIds: ['3', '2'], boundaryId: '2' });
  assert.equal(entry.boundaryId, '2', 'digit boundary survives sanitize');
  assert.equal(P.sanitizeChunkVisitEntry('K', { seenIds: ['3'], boundaryId: 'x9' }).boundaryId, null, 'junk boundary sanitizes to null');
  assert.equal(P.sanitizeChunkVisitEntry('K', { seenIds: ['3'] }).boundaryId, null, 'legacy entries have no boundary');
  let m = P.recordChunkBackfill({}, 'K', { outcome: 'capped-tweets', newCount: 250 }, 1765873600000);
  assert.equal(m.K.boundaryId, null, 'non-closing finishes never set a boundary');
  m = P.recordChunkBackfill(m, 'K', { outcome: 'gap-closed', newCount: 3 }, 1765877200000, '1000');
  assert.equal(m.K.boundaryId, '1000', 'gap-closed finish advances the boundary');
  m = P.recordChunkBackfill(m, 'K', { outcome: 'capped-tweets', newCount: 250 }, 1765880800000);
  assert.equal(m.K.boundaryId, '1000', 'later capped visits keep the boundary');
  m = P.recordChunkBackfill(m, 'K', { outcome: 'gap-closed', newCount: 1 }, 1765884400000, 'junk');
  assert.equal(m.K.boundaryId, '1000', 'junk boundary values never overwrite');
});

test('AH-2289 wiring: snapshot seeding, scroll steps reuse capture paths, gates, deadline, panel row, storage', () => {
  // Snapshot frozen from GM storage and seeded into the dedupe set.
  assert.match(src, /gmGet\('chunkVisitState', \{\}\)/);
  assert.match(src, /sanitizeChunkVisitState\(gmGet\('chunkVisitState', \{\}\)\)/);
  assert.match(src, /state\.seen\.add\(frozenIds\[i\]\)/, 'snapshot ids seed the dedupe set so boundary tweets are not re-sent');
  assert.match(src, /batchClosesGap\(tweets, bf\.boundaryId, bf\.snapshot, bf\.coveredIds, bf\.snapshotNewestId\)/, 'ingest checks incoming batches against the persisted boundary with the covered chain (AH-2301 + AH-2324)');
  assert.match(src, /bf\.newCount \+= fresh\.length/, 'scroll-caused fresh tweets count against the cap');
  assert.match(src, /boundaryOnGapClosed\(bf\.boundaryId, bf\.closingIds, bf\.snapshot\)/, 'only a gap-closed finish advances the boundary (AH-2301)');
  assert.match(src, /boundaryHit: bf\.gapHit/, 'tick decision uses the boundary hit');
  assert.match(src, /function restartBackfillOnVisible\(\)/, 'becoming visible re-runs an unclosed backfill (AH-2301)');
  assert.match(src, /restartBackfillOnVisible\(\);/, 'visibility change hooks the backfill restart');
  assert.match(src, /upsertChunkSeenIds\(state\.chunkVisitState, bf\.chunkKey/, 'fresh captures record into per-chunk state');
  assert.match(src, /gmSet\('chunkVisitState', state\.chunkVisitState\)/);
  assert.match(src, /gmSet\('backfillZeroStreak', health\.zeroStreak\)/);
  assert.match(src, /persistChunkVisitStateIfDirty\(\)/, 'dirty chunk state persists on the refresh tick');
  // The scroll engine: container-first steps through the page window,
  // restore at the end, user-scroll abort, typing/composer/paused
  // gates, wall-clock deadline before the next auto-refresh.
  const sectionStart = src.indexOf('SCROLL-BACKFILL (AH-2289)');
  const sectionEnd = src.indexOf('// ================= AUTO-REFRESH =================');
  assert.ok(sectionStart >= 0 && sectionEnd > sectionStart, 'backfill browser section present');
  const section = src.slice(sectionStart, sectionEnd);
  assert.match(section, /function findTimelineScroller\(\)/);
  assert.match(section, /bf\.scrollerEl\.scrollTop = /);
  assert.match(section, /pw\.scrollBy\(0, winStep\)/);
  assert.match(section, /pw\.scrollTo\(0, bf\.savedWindowY/);
  assert.match(section, /addEventListener\('wheel', onBackfillUserInput/);
  assert.match(section, /decideBackfillStep\(\{/);
  assert.match(section, /function bfDeadline\(bf\)/, 'effective deadline helper wires legacy + hard dwell (v0.3.17)');
  assert.match(section, /deadlineMs: bfDeadline\(bf\)/, 'dig deadline derives from the effective (dwell-extended) deadline');
  assert.match(section, /typing: isUserTyping\(\)/);
  assert.match(section, /composerOpen: isComposerOrModalOpen\(\)/);
  assert.match(section, /scanDom\(\)/, 'steps reuse the DOM fallback capture path');
  // AH-2328 v0.3.18: the scroll steps still never fetch on their own
  // (they reuse the GraphQL+DOM capture paths); the cursor dig is the
  // one sanctioned fetch, and it ingests through the same
  // handleTimelineText path as live capture.
  const scrollStepStart = section.indexOf('function doBackfillScrollStep()');
  const scrollStepEnd = section.indexOf('function restoreBackfillScroll()', scrollStepStart);
  assert.ok(scrollStepStart >= 0 && scrollStepEnd > scrollStepStart, 'scroll step section present');
  assert.doesNotMatch(section.slice(scrollStepStart, scrollStepEnd), /fetch\(/, 'scroll steps never fetch on their own');
  assert.match(section, /handleTimelineText\(text, req\.url, lastRespStatus\)/, 'cursor dig ingests via the shared capture path (v0.3.22: url+status carried)');
  assert.doesNotMatch(section, /GM_xmlhttpRequest/, 'no separate send path either');
  // Scheduled on load after the initial capture settles; SPA chunk
  // changes re-freeze and re-run it.
  assert.match(src, /scheduleBackfillStart\(\);/);
  assert.match(src, /setTimeout\(function \(\) \{\s*bf\.startTimer = null;\s*startBackfill\(\);\s*\}, BACKFILL_START_DELAY_MS\)/);
  assert.match(src, /restartBackfillForChunkChange\(\)/);
  assert.match(src, /origPush\.apply\(this, arguments\); updatePanel\(\); restartBackfillForChunkChange\(\)/);
  // Panel: Backfill row wired to the shared label formatter, tooltip
  // names chunk + snapshot, warning joins the AH-2288 box in order.
  assert.match(src, /'Backfill', 'backfill'/);
  assert.match(src, /formatBackfillLabel\(currentBackfillSummary\(\)\)/);
  assert.match(src, /backfillWarning: backfillHealthWarning\(state\.backfillZeroStreak\)/);
  assert.match(src, /log\('backfill done: chunk', bf\.chunkKey/);
  assert.match(src, /log\('backfill start: chunk', bf\.chunkKey/);
});

// --- Timer-stall instrumentation (AH-2317, v0.3.10): synthetic only. ---
// The 17 Dec overnight stall: last timer refresh 00:25, stall
// recovery (a load, not a timer) at 07:58. These tests pin the
// pure pieces of the fix: tick gaps prove whether ticks ran while
// hidden, overdue refreshes catch up instead of waiting out a
// fresh interval, and a visible tab with no timer refresh for
// over 30 minutes warns in the panel.

test('AH-2317: formatElapsedHuman renders seconds, minutes and hours', () => {
  assert.equal(P.formatElapsedHuman(0), '0s');
  assert.equal(P.formatElapsedHuman(-5000), '0s');
  assert.equal(P.formatElapsedHuman(NaN), '0s');
  assert.equal(P.formatElapsedHuman(42000), '42s');
  assert.equal(P.formatElapsedHuman(45 * 60000), '45m');
  assert.equal(P.formatElapsedHuman((7 * 60 + 33) * 60000), '7h 33m');
  assert.equal(P.formatElapsedHuman(60 * 60000), '1h 0m');
});

test('AH-2317: tick gap — normal and intensively-throttled cadence stay quiet, a frozen night logs', () => {
  assert.equal(P.TICK_GAP_WARN_MS, 2 * 60 * 1000);
  const t0 = 2000000000000;
  assert.equal(P.describeTickGap(t0, t0 + 15000, true), '', 'on-schedule 15s tick');
  assert.equal(P.describeTickGap(t0, t0 + 60000, true), '', 'Chrome intensive throttling (~1/min hidden) is not a gap');
  assert.equal(P.describeTickGap(null, t0, true), '', 'first tick has no predecessor');
  assert.equal(P.describeTickGap(t0, t0, true), '', 'same-instant re-entry is not a gap');
  const frozen = P.describeTickGap(t0, t0 + (7 * 60 + 33) * 60000, true);
  assert.match(frozen, /tick gap 7h 33m/, 'overnight freeze names the gap');
  assert.match(frozen, /hidden/, 'hidden freeze says Chrome froze/throttled timers');
  const missing = P.describeTickGap(t0, t0 + 45 * 60000, false);
  assert.match(missing, /tick gap 45m/);
  assert.match(missing, /visible/, 'visible-tab tick loss is called out as missing ticks');
});

test('AH-2317: overdue — only a real last-refresh stamp older than the threshold counts', () => {
  assert.equal(P.TIMER_STALL_WARN_MS, 30 * 60 * 1000);
  const t0 = 2000000000000;
  assert.equal(P.isRefreshOverdue(t0 + 31 * 60000, t0), true, '31m since last timer refresh');
  assert.equal(P.isRefreshOverdue(t0 + 30 * 60000, t0), false, 'exactly 30m is not over 30 minutes');
  assert.equal(P.isRefreshOverdue(t0 + 29 * 60000, t0), false);
  assert.equal(P.isRefreshOverdue(t0 + 999 * 60000, null), false, 'no stamp yet (fresh install) is never overdue');
  assert.equal(P.isRefreshOverdue(t0 + 999 * 60000, 0), false);
  assert.equal(P.isRefreshOverdue(t0 + 11 * 60000, t0, 10 * 60000), true, 'explicit threshold honoured');
});

test('AH-2317: visible-tab stall warning — over 30m with no timer refresh warns, hidden stays quiet', () => {
  const t0 = 2000000000000;
  const stalled = { nowMs: t0 + (7 * 60 + 33) * 60000, lastReloadAtMs: t0, visible: true, autoRefreshOn: true, stopped: false };
  const warn = P.describeTimerStallWarning(stalled);
  assert.match(warn, /Auto-refresh stalled: no timer refresh for 7h 33m while this tab is visible/);
  assert.equal(P.describeTimerStallWarning({ ...stalled, visible: false }), '', 'hidden tab: a frozen tab cannot tick; tick-gap diagnostics carry the evidence');
  assert.equal(P.describeTimerStallWarning({ ...stalled, autoRefreshOn: false }), '', 'auto-refresh off never warns');
  assert.equal(P.describeTimerStallWarning({ ...stalled, stopped: true }), '', '6h-hidden stopped state has its own panel label');
  assert.equal(P.describeTimerStallWarning({ ...stalled, nowMs: t0 + 29 * 60000 }), '', 'inside the 30m grace window');
  assert.equal(P.describeTimerStallWarning({ ...stalled, lastReloadAtMs: null }), '', 'no stamp yet');
  assert.equal(P.describeTimerStallWarning(null), '');
  // Joins the AH-2288 warnings box last, after the existing warnings.
  assert.deepEqual(P.buildPanelWarnings({
    stallWarning: 'Rotation stuck on chunk 3/3, 2 refreshes on the same chunk',
    timerStallWarning: warn
  }), ['Rotation stuck on chunk 3/3, 2 refreshes on the same chunk', warn]);
});

test('AH-2317: visibility catch-up — overdue fires next tick, sooner future deadline kept, hidden cadence unchanged', () => {
  const t0 = 2000000000000;
  const rand = () => 0.5;
  assert.equal(P.nextReloadAfterVisibility(t0, t0 - 60000, 15, false, rand), t0, 'overdue on visible: fire now (next tick), do not wait a fresh 5m');
  assert.equal(P.nextReloadAfterVisibility(t0, t0 + 60000, 15, false, rand), t0 + 60000, 'deadline 1m away beats the fresh visible 5m');
  assert.equal(P.nextReloadAfterVisibility(t0, t0 + 20 * 60000, 15, false, rand), t0 + P.VISIBLE_REFRESH_MS, 'far hidden deadline pulls in to the visible cadence');
  assert.equal(P.nextReloadAfterVisibility(t0, null, 15, false, rand), t0 + P.VISIBLE_REFRESH_MS, 'no prior deadline arms the visible cadence');
  assert.equal(P.nextReloadAfterVisibility(t0, t0 - 60000, 15, true, rand), t0 + 15 * 60000, 'hidden: overdue hidden deadline keeps hidden cadence with zero jitter');
  assert.equal(P.nextReloadAfterVisibility(t0, t0 + 60000, 15, true, rand), t0 + 15 * 60000, 'hidden: fresh hidden cadence regardless of prior deadline');
});

test('AH-2317: diagnostics ring — sanitizes, caps at 30, collapses consecutive gate repeats', () => {
  assert.equal(P.TIMER_DIAG_MAX, 30);
  assert.deepEqual(P.sanitizeTimerDiagLog('nope'), []);
  assert.deepEqual(P.sanitizeTimerDiagLog([null, { atMs: 'x', event: 'e' }, { atMs: 5, event: '' }, { atMs: 6, event: 'ok', detail: 7 }]),
    [{ atMs: 6, event: 'ok', detail: '7' }], 'malformed entries drop, detail coerces to string');
  let log = P.appendTimerDiagLog([], 1000, 'tick-gap', 'gap 7h');
  log = P.appendTimerDiagLog(log, 2000, 'gate-skip', 'typing');
  log = P.appendTimerDiagLog(log, 3000, 'gate-skip', 'typing');
  log = P.appendTimerDiagLog(log, 4000, 'gate-skip', 'typing');
  assert.deepEqual(log, [
    { atMs: 1000, event: 'tick-gap', detail: 'gap 7h' },
    { atMs: 2000, event: 'gate-skip', detail: 'typing' }
  ], 'a gate stuck on typing re-deciding every 30s collapses to one entry');
  log = P.appendTimerDiagLog(log, 5000, 'reload', 'rotation');
  assert.equal(log.length, 3, 'a different event appends normally');
  let big = [];
  for (let i = 0; i < 40; i++) big = P.appendTimerDiagLog(big, 10000 + i, 'e' + i, 'd' + i);
  assert.equal(big.length, 30, 'ring caps at TIMER_DIAG_MAX');
  assert.equal(big[0].event, 'e10', 'oldest entries fall out first');
  assert.deepEqual(P.appendTimerDiagLog(log, NaN, 'x', 'y'), log, 'invalid stamp leaves the ring untouched');
});

test('AH-2317: overnight drive — frozen ticks, visible thaw, catch-up refresh, warning clears', () => {
  // Simulate the 17 Dec night with the pure pieces: timer refresh
  // at 00:25, no ticks while frozen, tab visible again at 07:58.
  const lastReload = 2000000000000; // 00:25 stand-in
  const thaw = lastReload + (7 * 60 + 33) * 60000; // 07:58 stand-in
  assert.match(P.describeTickGap(lastReload, thaw, true), /tick gap 7h 33m/, 'the freeze is visible in retrospect from stamps alone');
  assert.equal(P.isRefreshOverdue(thaw, lastReload), true);
  assert.equal(P.nextReloadAfterVisibility(thaw, lastReload + 15 * 60000, 15, false, () => 0.5), thaw,
    'becoming visible with the 00:40 deadline long past fires immediately');
  const afterReload = P.describeTimerStallWarning({ nowMs: thaw + 1000, lastReloadAtMs: thaw, visible: true, autoRefreshOn: true, stopped: false });
  assert.equal(afterReload, '', 'once the catch-up timer refresh lands the warning clears');
});

test('AH-2317: runtime wiring — tick stamp persisted, gate/gap/stopped/catch-up diags, panel warning, export', () => {
  assert.match(src, /gmSet\('lastTickAtMs', tickNow\)/, 'every tick persists its time');
  assert.match(src, /describeTickGap\(state\.lastTickAtMs, tickNow, isHiddenDoc\(\)\)/, 'tick gaps measured between persisted stamps');
  assert.match(src, /recordTimerDiag\('tick-gap', tickGapMsg\)/);
  assert.match(src, /recordTimerDiag\('gate-skip', gate\.reason\)/, 'gate decision logged on every blocked due tick');
  assert.match(src, /recordTimerDiag\('stopped',/, '6h-hidden stop trip recorded');
  assert.match(src, /recordTimerDiag\('reload', 'auto-refresh rotation \(/, 'timer rotations recorded alongside lastReloadAt');
  assert.match(src, /recordTimerDiag\('reload', 'auto-refresh reload \(/, 'timer reloads recorded alongside lastReloadAt');
  assert.match(src, /nextReloadAfterVisibility\(now, prevNextReloadAt, settings\.refreshIntervalMin, isHiddenDoc\(\), Math\.random\)/, 'visibility change uses catch-up deadline');
  assert.match(src, /isRefreshOverdue\(initNow, state\.lastReloadAt, TIMER_STALL_WARN_MS\)/, 'load-time catch-up when the timer refresh is overdue');
  assert.match(src, /timerStallWarning: describeTimerStallWarning\(\{/);
  assert.match(src, /visible: !isHiddenDoc\(\)/, 'panel warning only while visible');
  assert.match(src, /timerDiagnostics: \{ lastTickAtISO:/, 'Download JSON exports the timer evidence');
  assert.match(src, /log: state\.timerDiagLog/, 'diagnostics ring included in the export');
  assert.match(src, /state\.timerDiagLog = sanitizeTimerDiagLog\(gmGet\('timerDiagLog', \[\]\)\)/, 'diagnostics restored across reloads');
  // Backfill no-scroll behaviour untouched by AH-2317.
  assert.match(src, /initialGapClosed/, 'backfill gap-close path still present');
});

// --- Gap-closed verdict hardening (AH-2324, v0.3.11): synthetic only. ---
// The 17 Dec evening: panel claimed "0 new, gap closed" with no
// scrolling while the server showed 515-590s capture gaps on both
// chunks. Root cause pinned here: DOM capture emitted one tweet per
// /status/ LINK, so a quote-card link to an ancient tweet inside a
// fresh first page satisfied the any-id-at-or-below-boundary test and
// sealed the hole below the page on every visit.

test('AH-2324: primary status link — quote-card links never become the cell tweet', () => {
  function link(href, hasTime) {
    return {
      getAttribute: (k) => (k === 'href' ? href : null),
      href,
      querySelector: (sel) => (sel === 'time' && hasTime ? { getAttribute: () => null, textContent: '2m' } : null)
    };
  }
  const primary = link('/alice/status/2133666000000002000', true);
  const quote = link('/bob/status/2132000000000000100', false);
  const cell = {
    querySelectorAll: (sel) => (sel === 'a[href*="/status/"]' ? [quote, primary] : []),
    querySelector: () => null
  };
  assert.deepEqual(P.primaryStatusRef(cell), { handle: 'alice', id: '2133666000000002000' },
    'timestamp link wins even when the quote link comes first in the cell');
  const noTimeCell = {
    querySelectorAll: (sel) => (sel === 'a[href*="/status/"]' ? [quote, link('/alice/status/2133666000000002000', false)] : []),
    querySelector: () => null
  };
  const noTimeLinks = {
    querySelectorAll: () => [link('/bob/status/2132000000000000100', false)],
    querySelector: () => null
  };
  assert.deepEqual(P.primaryStatusRef(noTimeLinks), { handle: 'bob', id: '2132000000000000100' },
    'without a timestamp link the first status link stands (legacy fallback)');
  assert.equal(P.primaryStatusRef({ querySelectorAll: () => [], querySelector: () => null }), null, 'no status links means no tweet');
  assert.equal(P.primaryStatusRef(null), null);
  assert.equal(P.primaryStatusRef(noTimeCell).handle, 'bob', 'cell whose links carry no time anywhere falls back to first link');
});

test('AH-2324: batchClosesGap — straddle plus connection, never a stray deep id', () => {
  const snapshot = ['2000', '1500', '1400'];
  // First-batch (initial capture) straddle closes without scrolling.
  assert.equal(P.batchClosesGap([{ id: '2100' }, { id: '1000' }], '1000', snapshot, [], '2000'), true);
  // Fresh page wholly above the boundary: open hole below, no close.
  assert.equal(P.batchClosesGap([{ id: '2100' }, { id: '1990' }], '1000', snapshot, [], '2000'), false);
  // Below-only segment (stray deep id) never closes.
  assert.equal(P.batchClosesGap([{ id: '999' }], '1000', snapshot, [], '2000'), false);
  // Quote-contaminated raw batch WOULD straddle locally; connection
  // rules are what stop later deep batches sealing from below.
  assert.equal(P.batchClosesGap([{ id: '1100' }, { id: '900' }], '1000', snapshot, ['2100', '2090'], '2000'), false,
    'disconnected deep straddle without an anchor does not close');
  // Shared id with this visit's covered chain connects the segment.
  assert.equal(P.batchClosesGap([{ id: '2090' }, { id: '995' }], '1000', snapshot, ['2100', '2090'], '2000'), true);
  // Interval overlap with the covered chain connects too.
  assert.equal(P.batchClosesGap([{ id: '2050' }, { id: '995' }], '1000', snapshot, ['2100', '2040'], '2000'), true);
  // Boundary anchor: segment contains the boundary id itself.
  assert.equal(P.batchClosesGap([{ id: '1100' }, { id: '1000' }, { id: '900' }], '1000', snapshot, ['2100', '2090'], '2000'), true);
  // Previous-segment anchor: snapshot id inside [boundary, prev newest].
  assert.equal(P.batchClosesGap([{ id: '1500' }, { id: '900' }], '1000', snapshot, ['2100', '2090'], '2000'), true);
  // Snapshot id ABOVE the previous newest is not an anchor (future id).
  assert.equal(P.batchHasPrevAnchor([{ id: '2500' }], '1000', ['2500'], '2000'), false);
  // Legacy state: connected snapshot overlap closes; fresh-only does not.
  assert.equal(P.batchClosesGap([{ id: '2100' }, { id: '2000' }], null, snapshot, [], '2000'), true);
  assert.equal(P.batchClosesGap([{ id: '2100' }, { id: '2090' }], null, snapshot, [], '2000'), false);
  assert.equal(P.batchClosesGap([{ id: '1600' }, { id: '1500' }], null, snapshot, ['2100', '2090'], '2000'), false,
    'legacy deep overlap disconnected from this visit’s chain does not close');
  assert.equal(P.batchClosesGap([], '1000', snapshot, [], '2000'), false, 'empty batch never closes');
  // Anchors, directly.
  assert.equal(P.batchHasPrevAnchor([{ id: '1000' }], '1000', [], '2000'), true, 'boundary id anchors even when evicted from the snapshot window');
  assert.equal(P.batchHasPrevAnchor([{ id: '999' }], '1000', ['999'], '2000'), false, 'snapshot id below the boundary is older coverage, not the anchor segment');
});

test('AH-2324 controlled hole: quote-cleaned initial page scrolls and digs to the boundary', () => {
  // Evening replay with fake ids: previous segment 1000..1049 covered,
  // boundary 1000. Tweets 1050..1180 were posted during the other
  // chunk’s slot (the hole); the returning first page shows only
  // 1181..1200 (plus, in raw DOM form, a quote link to ancient id 42).
  function rangeDesc(hi, lo) {
    const out = [];
    for (let id = hi; id >= lo; id--) out.push(String(id));
    return out;
  }
  const snapshot = new Set(rangeDesc(1049, 1000));
  const boundaryId = '1000';
  const prevNewest = '1049';
  const rawDomBatch = [{ id: '1200' }, { id: '42' }, { id: '1199' }];
  // Pre-fix rule evidence: any-id-at-or-below fired on the quote id.
  assert.equal(rawDomBatch.some((t) => P.compareTweetIds(t.id, boundaryId) <= 0), true,
    'old any-id rule closes on the quote id alone: the evening bug');
  // Post-fix extraction emits primary links only; the verdict sees
  // the genuine fresh segment, which sits wholly above the hole.
  const covered = new Set();
  const seen = new Set(snapshot);
  const initial = rangeDesc(1200, 1181).map((id) => ({ id }));
  assert.equal(P.batchClosesGap(initial, boundaryId, snapshot, covered, prevNewest), false,
    'cleaned initial page above the hole must not claim gap closed');
  initial.forEach((t) => covered.add(t.id));
  const captured = P.dedupeNew(initial, seen).map((t) => t.id);
  assert.equal(captured.length, 20, 'initial page captures the fresh tweets');
  // The dig: 20-tweet pages newest-first (scroll steps), verdict per
  // batch with the covered chain, exactly the browser loop’s shape.
  const stream = [...rangeDesc(1200, 1181), ...rangeDesc(1180, 1000)];
  let idx = 20;
  let steps = 0;
  let outcome = null;
  let closingIds = null;
  while (!outcome && idx < stream.length) {
    const batch = stream.slice(idx, idx + 20).map((id) => ({ id }));
    idx += batch.length;
    steps += 1;
    const hit = P.batchClosesGap(batch, boundaryId, snapshot, covered, prevNewest);
    batch.forEach((t) => covered.add(t.id));
    if (hit) { closingIds = P.tweetIdsOf(batch); outcome = 'gap-closed'; }
    captured.push(...P.dedupeNew(batch, seen).map((t) => t.id));
  }
  assert.equal(outcome, 'gap-closed', 'the dig reaches the boundary');
  assert.ok(steps > 0, 'backfill actually scrolled (' + steps + ' steps)');
  assert.ok(captured.includes('1050'), 'hole tweets are captured on the dig, not sealed');
  assert.ok(!captured.includes('42'), 'the ancient quote id is never captured as a tweet');
  assert.equal(P.boundaryOnGapClosed(boundaryId, closingIds, snapshot), '1000', 'boundary advances only on the proven close');
});

test('AH-2324: regroup prune drops state for ticker sets that no longer exist', () => {
  let m = P.upsertChunkSeenIds({}, 'AAAA+BBBB+STX', ['100', '101'], 1765870000000, '$AAAA OR $BBBB OR $STX');
  m = P.upsertChunkSeenIds(m, 'CCCC+DDDD', ['200'], 1765870000000, '$CCCC OR $DDDD');
  const after = P.pruneChunkVisitStateForChunks(m, ['$AAAA OR $BBBB', '$CCCC OR $DDDD OR $STX']);
  assert.deepEqual(Object.keys(after), [],
    'STX moving chunks orphans BOTH old entries; recomposed chunks start fresh on their next freeze');
  const kept = P.pruneChunkVisitStateForChunks(m, ['$bbbb or $aaaa or $stx', '$CCCC OR $DDDD']);
  assert.deepEqual(Object.keys(kept).sort(), ['AAAA+BBBB+STX', 'CCCC+DDDD'],
    'unchanged ticker sets keep their state, normalization included');
  assert.deepEqual(kept['AAAA+BBBB+STX'].seenIds, ['100', '101']);
  assert.deepEqual(P.pruneChunkVisitStateForChunks(null, ['$AAAA']), {});
});

test('AH-2324: dead-scroll health — shortcut without anchor and motionless scrolling warn', () => {
  // Shortcut pattern: fresh tweets arrived, gap claimed closed with
  // zero scroll steps and no boundary anchor. Twice warns.
  let d1 = P.evaluateDeadScrollHealth({ deadStreak: 0, outcome: 'gap-closed', stepsDone: 0, scrollMovedSteps: 0, closeAnchored: false, initialFreshCount: 9, hadSnapshot: true });
  assert.deepEqual(d1, { deadStreak: 1, warn: false, warning: '' });
  let d2 = P.evaluateDeadScrollHealth({ deadStreak: d1.deadStreak, outcome: 'gap-closed', stepsDone: 0, scrollMovedSteps: 0, closeAnchored: false, initialFreshCount: 4, hadSnapshot: true });
  assert.equal(d2.warn, true);
  assert.equal(d2.warning, 'Backfill scroll never engaged in 2 visits, check X layout change');
  // Anchored shortcut (initial segment touched previous coverage) is genuine.
  assert.deepEqual(P.evaluateDeadScrollHealth({ deadStreak: 3, outcome: 'gap-closed', stepsDone: 0, scrollMovedSteps: 0, closeAnchored: true, initialFreshCount: 9, hadSnapshot: true }),
    { deadStreak: 0, warn: false, warning: '' }, 'anchored close resets');
  // Quiet chunk: no fresh tweets arrived, nothing to dig for.
  assert.equal(P.evaluateDeadScrollHealth({ deadStreak: 2, outcome: 'gap-closed', stepsDone: 0, scrollMovedSteps: 0, closeAnchored: false, initialFreshCount: 0, hadSnapshot: true }).deadStreak, 0,
    'no fresh tweets means the shortcut had nothing to miss');
  // Scrolled but the timeline never moved: dead path even with captures.
  assert.equal(P.evaluateDeadScrollHealth({ deadStreak: 0, outcome: 'no-more', stepsDone: 12, scrollMovedSteps: 0, closeAnchored: false, initialFreshCount: 0, hadSnapshot: true }).deadStreak, 1);
  // Scrolling that moved the timeline resets, whatever the outcome.
  assert.equal(P.evaluateDeadScrollHealth({ deadStreak: 2, outcome: 'capped-time', stepsDone: 12, scrollMovedSteps: 9, closeAnchored: false, initialFreshCount: 0, hadSnapshot: true }).deadStreak, 0);
  // Paused, snapshot-less and aborted visits prove nothing.
  assert.equal(P.evaluateDeadScrollHealth({ deadStreak: 2, outcome: 'no-more', stepsDone: 12, scrollMovedSteps: 0, hadSnapshot: true, paused: true }).deadStreak, 2);
  assert.equal(P.evaluateDeadScrollHealth({ deadStreak: 2, outcome: 'no-more', stepsDone: 12, scrollMovedSteps: 0, hadSnapshot: false }).deadStreak, 2);
  assert.equal(P.evaluateDeadScrollHealth({ deadStreak: 2, outcome: 'aborted-user', stepsDone: 3, scrollMovedSteps: 0, hadSnapshot: true }).deadStreak, 2);
  assert.equal(P.deadScrollWarning(1), '');
  assert.equal(P.deadScrollWarning(3), 'Backfill scroll never engaged in 3 visits, check X layout change');
  // Panel label while running with a motionless scroll.
  assert.equal(P.formatBackfillLabel({ status: 'running', newCount: 0, scrollDead: true }), '0 new, scroll not moving');
  assert.equal(P.formatBackfillLabel({ status: 'running', newCount: 3 }), '3 new, scrolling');
});

test('AH-2324: GraphQL health — DOM carrying every load warns, any GraphQL tweet resets', () => {
  let g1 = P.evaluateGraphqlHealth({ zeroStreak: 0, graphqlTweetsThisLoad: 0, domCapturedThisLoad: 9, paused: false });
  assert.deepEqual(g1, { zeroStreak: 1, warn: false, warning: '', stage: 'interception' });
  let g2 = P.evaluateGraphqlHealth({ zeroStreak: g1.zeroStreak, graphqlTweetsThisLoad: 0, domCapturedThisLoad: 12, paused: false });
  assert.equal(g2.warn, true);
  assert.match(g2.warning, /GraphQL capture delivered nothing in 2 refreshes while DOM capture worked/);
  assert.deepEqual(P.evaluateGraphqlHealth({ zeroStreak: 4, graphqlTweetsThisLoad: 20, domCapturedThisLoad: 9 }),
    { zeroStreak: 0, warn: false, warning: '', stage: '' }, 'parsed tweets reset even when DOM won the dedupe race');
  assert.equal(P.evaluateGraphqlHealth({ zeroStreak: 3, graphqlTweetsThisLoad: 0, domCapturedThisLoad: 0 }).zeroStreak, 3,
    'a load with no captures at all proves nothing either way and keeps the streak');
  assert.equal(P.evaluateGraphqlHealth({ zeroStreak: 2, graphqlTweetsThisLoad: 0, domCapturedThisLoad: 9, paused: true }).zeroStreak, 2);
  assert.equal(P.graphqlHealthWarning(1), '');
  // Panel assembly: graphql after capture, dead-scroll after backfill.
  assert.deepEqual(P.buildPanelWarnings({
    deadScrollWarning: 'Backfill scroll never engaged in 2 visits, check X layout change',
    backfillWarning: 'Backfill found no new tweets in 2 visits, check X layout change',
    graphqlWarning: 'GraphQL capture delivered nothing in 2 refreshes while DOM capture worked — backfill only sees the rendered viewport, check X GraphQL shape change',
    captureWarning: 'No captures in 2 refreshes, check X layout change'
  }), [
    'No captures in 2 refreshes, check X layout change',
    'GraphQL capture delivered nothing in 2 refreshes while DOM capture worked — backfill only sees the rendered viewport, check X GraphQL shape change',
    'Backfill found no new tweets in 2 visits, check X layout change',
    'Backfill scroll never engaged in 2 visits, check X layout change'
  ]);
});

test('AH-2324 wiring: verdict chain, movement proof, prune, counters, export', () => {
  assert.match(src, /bf\.coveredIds\.add\(batchIds\[bi\]\)/, 'every batch joins the covered chain');
  assert.match(src, /batchHasPrevAnchor\(tweets, bf\.boundaryId, bf\.snapshot, bf\.snapshotNewestId\)/, 'closing batch records its anchor');
  assert.match(src, /primaryStatusRef\(containers\[k\]\)/, 'DOM scan emits one primary tweet per cell');
  assert.match(src, /posAfter !== posBefore/, 'scroll steps prove movement');
  assert.match(src, /bf\.scrollMovedSteps = \(bf\.scrollMovedSteps \|\| 0\) \+ 1/);
  assert.match(src, /pruneChunkVisitStateForChunks\(state\.chunkVisitState, settings\.queries\)/, 'regroup purges orphaned chunk state');
  assert.match(src, /evaluateDeadScrollHealth\(\{/);
  assert.match(src, /evaluateGraphqlHealth\(\{/);
  assert.match(src, /state\.graphqlStats\.tweets \+= parsed\.tweets\.length/, 'GraphQL delivery counted pre-dedupe');
  assert.match(src, /state\.capturedBySource\[source\] \+= fresh\.length/, 'per-source capture mix counted');
  assert.match(src, /graphqlDiagnostics: \{ responses: state\.graphqlStats\.responses/, 'Download JSON exports GraphQL evidence');
  assert.match(src, /backfillDiagnostics: \{ zeroStreak:/, 'Download JSON exports backfill evidence');
  assert.match(src, /deadScrollWarning: deadScrollWarning\(state\.backfillDeadStreak\)/, 'panel shows the dead-scroll warning');
  assert.match(src, /graphqlWarning: graphqlHealthWarning\(state\.graphqlZeroStreak, state\.graphqlStage\)/, 'panel shows the GraphQL warning with its dead stage');
  assert.match(src, /capturedThisLoadIds\.has\(entry\.seenIds\[fi\]\)/, 'snapshot freeze excludes this load’s captures');
  // Visibility re-run keeps the frozen snapshot (no re-freeze).
  const restartStart = src.indexOf('function restartBackfillOnVisible()');
  const restartEnd = src.indexOf('// ================= AUTO-REFRESH =================');
  assert.ok(restartStart >= 0 && restartEnd > restartStart, 'visible restart present');
  const restartSrc = src.slice(restartStart, restartEnd);
  assert.doesNotMatch(restartSrc, /snapshotReady = false/, 'visible re-run must not re-freeze the snapshot');
  assert.doesNotMatch(restartSrc, /ensureBackfillSnapshot\(\);/, 'visible re-run reuses the frozen snapshot');
});

// --- Live hole fix (AH-2328, v0.3.12): synthetic only. ---
// 17 Dec evening replay: rotation alive, visits every ~5 min, yet a
// new ~520s hole per cycle on both chunks. Two mechanisms pinned
// here: (1) the DOM scan handed the verdict ONE aggregate batch, so
// a stray deep cell in a fresh viewport straddled the boundary and
// sealed the inter-visit window below the fold — DOM cells now
// ingest as single-cell batches; (2) fixed 1.2s dig steps outran
// pagination/rendering — steps now settle-wait for the render.

test('AH-2328: single-cell DOM batches — a stray deep cell cannot seal the window below the fold', () => {
  // Previous visit covered 1000..1200 (boundary 1000, newest 1200).
  // This visit's first viewport: fresh cells 2100..2050 plus a stray
  // ancient cell 400 (quote/pinned primary). As ONE aggregate batch
  // it straddles boundary 1000 and would close at once — the
  // v0.3.11 live hole. Per-cell, nothing closes until the boundary
  // cell itself arrives during the dig.
  const boundaryId = '1000';
  const snapshot = ['1200', '1100', '1000'];
  const prevNewest = '1200';
  const cells = [{ id: '2100' }, { id: '2080' }, { id: '400' }, { id: '2060' }, { id: '2050' }];
  assert.equal(P.batchClosesGap(cells, boundaryId, snapshot, [], prevNewest), true,
    'aggregate batch is the sealing pattern (regression shape)');
  let covered = [];
  for (const cell of cells) {
    assert.equal(P.batchClosesGap([cell], boundaryId, snapshot, covered, prevNewest), false,
      'cell ' + cell.id + ' alone must not close');
    covered.push(cell.id);
  }
  // Dig walks the inter-visit window cells, then the boundary cell.
  for (const id of ['1900', '1700', '1500', '1200', '1100']) {
    assert.equal(P.batchClosesGap([{ id: id }], boundaryId, snapshot, covered, prevNewest), false,
      'window cell ' + id + ' stays open until the boundary');
    covered.push(id);
  }
  assert.equal(P.batchClosesGap([{ id: '1000' }], boundaryId, snapshot, covered, prevNewest), true,
    'boundary cell closes via its own single-id batch');
  assert.equal(P.boundaryOnGapClosed(boundaryId, ['1000'], snapshot), '1000',
    'single-cell close keeps the boundary, no stray jump');
});

test('AH-2328: render settle — wait for the next page, stop waiting on advance, gap hit, or timeout', () => {
  assert.equal(P.BACKFILL_RENDER_SETTLE_MS, 8000);
  assert.equal(P.BACKFILL_SETTLE_POLL_MS, 300);
  assert.deepEqual(P.renderSettleDecision({}), { wait: false, advanced: false });
  assert.deepEqual(P.renderSettleDecision({ awaiting: true, waitedMs: 1200 }), { wait: true, advanced: false });
  assert.deepEqual(P.renderSettleDecision({ awaiting: true, waitedMs: 7999 }), { wait: true, advanced: false });
  assert.deepEqual(P.renderSettleDecision({ awaiting: true, waitedMs: 8000 }), { wait: false, advanced: false });
  assert.deepEqual(P.renderSettleDecision({ awaiting: true, waitedMs: 9000 }), { wait: false, advanced: false });
  assert.deepEqual(P.renderSettleDecision({ awaiting: true, advanced: true, waitedMs: 300 }), { wait: false, advanced: true });
  assert.deepEqual(P.renderSettleDecision({ awaiting: true, gapHit: true, waitedMs: 300 }), { wait: false, advanced: true });
  assert.deepEqual(P.renderSettleDecision({ awaiting: true, waitedMs: -5, timeoutMs: 1000 }), { wait: true, advanced: false },
    'negative waited clamps to 0; explicit timeout wins');
});

test('AH-2328 wiring: per-cell DOM ingest, settle gate, late hook retry', () => {
  assert.match(src, /added \+= ingestTweets\(\[tweet\], 'dom'\)/, 'DOM cells ingest as single-cell batches');
  assert.doesNotMatch(src, /ingestTweets\(found, 'dom'\)/, 'no aggregated DOM batch remains');
  assert.match(src, /bf\.awaitingRender = true/, 'dig step arms the settle gate');
  assert.match(src, /renderSettleDecision\(\{/);
  assert.match(src, /scheduleBackfillTick\(BACKFILL_SETTLE_POLL_MS\)/, 'settle polls on the short cadence');
  assert.match(src, /function retryPageRealmHook\(\)/, 'late hook retry present');
  assert.match(src, /retryPageRealmHook\(\);/, 'init retries the page hook once the DOM exists');
});

// --- GraphQL interception restore (AH-2332, v0.3.15): synthetic only. ---
// Live replay (18 Dec 2026 console log): x.com CSP blocked the inline
// page-realm <script> ("Executing inline script violates CSP … blocked"),
// so interception — stage (a) — never installed and every load since
// v0.3.9 captured DOM-only. These tests simulate that CSP: a plain
// inline script inserted via document.createElement NEVER executes,
// while GM_addElement (Tampermonkey's privileged, CSP-exempt insert)
// executes in the fake page realm. The old installer fails here; the
// restored one captures a current-shape SearchByRawQuery response.

test('AH-2332: failure stage naming — interception, parsing, delivery, healthy', () => {
  assert.equal(P.graphqlFailureStage({ graphqlTweetsThisLoad: 0, responsesThisLoad: 0, hookInstalled: false }), 'interception',
    'hook never installed (CSP-blocked) names interception');
  assert.equal(P.graphqlFailureStage({ graphqlTweetsThisLoad: 0, responsesThisLoad: 0, hookInstalled: true, requestsThisLoad: 0 }), 'interception',
    'installed but saw nothing (bundle captured native fetch) names interception');
  assert.equal(P.graphqlFailureStage({ graphqlTweetsThisLoad: 0, responsesThisLoad: 3 }), 'parsing',
    'legacy callers (responses only) keep responses>0 = parsing');
  assert.equal(P.graphqlFailureStage({ graphqlTweetsThisLoad: 0, responsesThisLoad: 8, searchResponsesThisLoad: 0, requestsThisLoad: 9, hookInstalled: true }), 'interception',
    'v0.3.18 live shape: other GraphQL ops arrived but no SEARCH response did — interception, not parsing (was mislabeled parsing)');
  assert.equal(P.graphqlFailureStage({ graphqlTweetsThisLoad: 0, responsesThisLoad: 8, searchResponsesThisLoad: 2 }), 'parsing',
    'search responses arrived but yielded 0 tweets names parsing');
  assert.equal(P.graphqlFailureStage({ graphqlTweetsThisLoad: 0, responsesThisLoad: 0, searchResponsesThisLoad: 1 }), 'parsing',
    'SSR search response arrived but yielded 0 names parsing');
  assert.equal(P.graphqlFailureStage({ graphqlTweetsThisLoad: 5, freshGraphqlThisLoad: 0 }), 'delivery',
    'parsed but none fresh names delivery when the caller reports fresh');
  assert.equal(P.graphqlFailureStage({ graphqlTweetsThisLoad: 5, freshGraphqlThisLoad: 2 }), '');
  assert.equal(P.graphqlFailureStage({ graphqlTweetsThisLoad: 5 }), '', 'legacy parsed-only callers make no delivery claim');
  assert.match(P.graphqlHealthWarning(3, 'interception'), /GraphQL capture delivered nothing in 3 refreshes while DOM capture worked — interception dead \(no search-timeline response reached the hook\).*check SSR capture \/ hook install$/);
  assert.match(P.graphqlHealthWarning(3, 'parsing'), /parsing dead \(search GraphQL responses arrived but yielded 0 tweets\).*check X GraphQL shape change$/);
  assert.match(P.graphqlHealthWarning(3, 'delivery'), /delivery dead \(tweets parsed but none reached the queue\)/);
  assert.match(P.graphqlHealthWarning(3), /check X GraphQL shape change$/, 'legacy single-arg warning keeps the v0.3.11 wording');
  assert.equal(P.graphqlHealthWarning(1, 'parsing'), '');
  const delivery = P.evaluateGraphqlHealth({ zeroStreak: 1, graphqlTweetsThisLoad: 4, freshGraphqlThisLoad: 0, responsesThisLoad: 2, domCapturedThisLoad: 3 });
  assert.equal(delivery.zeroStreak, 2, 'parsed-but-not-fresh while DOM delivers increments');
  assert.equal(delivery.stage, 'delivery');
  assert.equal(delivery.warn, true);
  assert.deepEqual(P.evaluateGraphqlHealth({ zeroStreak: 4, graphqlTweetsThisLoad: 4, freshGraphqlThisLoad: 1, domCapturedThisLoad: 3 }),
    { zeroStreak: 0, warn: false, warning: '', stage: '' }, 'any fresh GraphQL tweet clears streak and stage');
});

test('AH-2332 wiring: GM_addElement first, nonce inline second, direct fallback, stage counters', () => {
  assert.equal(typeof P.buildPageHookSource, 'function', 'page hook source is a testable pure builder');
  const hookSrc = P.buildPageHookSource();
  assert.match(hookSrc, /__xfcPageHooked/);
  assert.match(hookSrc, /xfc-graphql-ready/);
  assert.match(hookSrc, /window\.fetch = function/);
  const slice = src.slice(src.indexOf('function installPageRealmHook(host)'), src.indexOf('function installInterceptors()'));
  assert.ok(slice.includes("GM_addElement('script'"), 'installer uses GM_addElement');
  assert.ok(slice.indexOf("GM_addElement('script'") < slice.indexOf("document.createElement('script')"),
    'GM_addElement is attempted before any inline script (CSP-exempt first)');
  assert.match(slice, /script\[nonce\]/, 'inline fallback carries the page nonce');
  assert.match(src, /function installDirectPatch\(host\)/, 'direct unsafeWindow fallback extracted');
  const icSlice = src.slice(src.indexOf('function installInterceptors()'), src.indexOf('function installDirectPatch(host)'));
  assert.ok(icSlice.indexOf('installDirectPatch(host)') < icSlice.indexOf('installPageRealmHook(host)'),
    'direct unsafeWindow patch installs BEFORE the page-realm hook (synchronous at document-start beats bundle fetch capture)');
  assert.match(src, /searchResponsesThisLoad: state\.graphqlStats\.searchResponses/, 'health input counts search responses separately');
  assert.match(src, /operationsSeen: state\.graphqlStats\.operationsSeen/, 'Download JSON exports operations seen');
  assert.match(src, /freshGraphqlThisLoad: state\.capturedBySource\.graphql/);
  assert.match(src, /gmSet\('graphqlStage', state\.graphqlStage\)/);
  assert.match(src, /hookInstalled: !!state\.graphqlStats\.hookInstalled/, 'Download JSON exports hook state');
  assert.match(src, /requestsSeen: state\.graphqlStats\.requests/, 'Download JSON exports request count');
});

test('AH-2332: page hook installs via GM_addElement under CSP and captures a current-shape SearchByRawQuery response', async () => {
  const iStart = src.indexOf('function installPageRealmHook(host)');
  const iEnd = src.indexOf('function installInterceptors()');
  assert.ok(iStart >= 0 && iEnd > iStart, 'installer present');
  const installerSrc = src.slice(iStart, iEnd);
  const listeners = {};
  class FakeCustomEvent { constructor(type, opts) { this.type = type; this.detail = (opts && opts.detail) || null; } }
  const searchBody = JSON.stringify(searchTimelineJson());
  async function origFetch(input) {
    const url = typeof input === 'string' ? input : ((input && input.href) || '');
    return { ok: true, status: 200, url, clone() { return { text: async () => searchBody }; } };
  }
  const fakeWindow = {
    fetch: origFetch,
    XMLHttpRequest: class FakeXHR {},
    addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
    dispatchEvent(ev) { (listeners[ev.type] || []).slice().forEach((fn) => fn(ev)); return true; }
  };
  const calls = [];
  // CSP simulation: inline scripts appended via createElement never run.
  const inertEl = () => ({ setAttribute() {}, remove() {}, textContent: '' });
  const fakeDocument = {
    documentElement: { appendChild() { calls.push('inline-append'); } },
    head: { appendChild() { calls.push('inline-append'); } },
    createElement(tag) { calls.push('inline-create:' + tag); return inertEl(); },
    querySelector() { return null; }
  };
  function fakeGmAddElement(tag, attrs) {
    calls.push('gm:' + tag);
    // Privileged insert executes synchronously in the page realm.
    new Function('window', 'CustomEvent', attrs.textContent)(fakeWindow, FakeCustomEvent);
    return { remove() {} };
  }
  const received = [];
  const fakeState = { graphqlStats: { responses: 0, tweets: 0, empty: 0, parseFailures: 0, lastAtMs: null, requests: 0, hookInstalled: false, hookMethod: null, lastUrl: '' } };
  const install = new Function('log', 'handleTimelineText', 'document', 'GM_addElement', 'buildPageHookSource', 'state',
    installerSrc + '\nreturn installPageRealmHook;')(
      () => {}, (t) => received.push(t), fakeDocument, fakeGmAddElement, P.buildPageHookSource, fakeState);
  const origBefore = fakeWindow.fetch;
  assert.equal(install(fakeWindow), true, 'hook installs even though CSP blocks inline scripts (the live AH-2332 failure)');
  assert.deepEqual(calls, ['gm:script'], 'GM_addElement path used; inline script never attempted');
  assert.equal(fakeState.graphqlStats.hookInstalled, true);
  assert.equal(fakeState.graphqlStats.hookMethod, 'gm_add_element');
  assert.notEqual(fakeWindow.fetch, origBefore, 'hook wraps window.fetch');
  await fakeWindow.fetch('https://x.com/i/api/graphql/SynthQueryId/SearchByRawQuery?variables=%7B%7D', { method: 'POST', body: '{"queryId":"SynthQueryId","variables":{}}' });
  await new Promise((r) => setTimeout(r, 0));
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(received.length, 1, 'one GraphQL response emitted to the sandbox listener');
  assert.equal(fakeState.graphqlStats.requests, 1);
  const parsed = P.parseTimelineJson(JSON.parse(received[0]), '$CBRS');
  assert.ok(parsed.tweets.length >= 3, 'current-shape response yields tweets through interceptor + parser');
  assert.ok(parsed.tweets.every((t) => t.source === 'graphql'));
  assert.ok(parsed.tweets.map((t) => t.id).includes('1000000000000000001'));
  await fakeWindow.fetch('https://x.com/api/2/other.json', {});
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(received.length, 1, 'non-GraphQL fetch is not emitted');
});

test('AH-2332: direct unsafeWindow fallback wraps the search request and delivers parsed tweets', async () => {
  const dStart = src.indexOf('function installDirectPatch(host)');
  const dEnd = src.indexOf('function retryPageRealmHook()');
  assert.ok(dStart >= 0 && dEnd > dStart, 'direct patch present');
  const directSrc = src.slice(dStart, dEnd);
  const searchBody = JSON.stringify(searchTimelineJson());
  async function origFetch() {
    return { ok: true, status: 200, clone() { return { text: async () => searchBody }; } };
  }
  const fakeHost = { fetch: origFetch, XMLHttpRequest: class FakeXHR {} };
  const received = [];
  const fakeState = { graphqlStats: { responses: 0, tweets: 0, empty: 0, parseFailures: 0, lastAtMs: null, requests: 0, hookInstalled: false, hookMethod: null, lastUrl: '' } };
  const installDirect = new Function('log', 'handleTimelineText', 'handleTimelineJson', 'isSearchTimelineRequest', 'isGraphqlRequest', 'state',
    directSrc + '\nreturn installDirectPatch;')(
      () => {}, (t) => received.push(t), () => {}, P.isSearchTimelineRequest, P.isGraphqlRequest, fakeState);
  installDirect(fakeHost);
  assert.notEqual(fakeHost.fetch, origFetch, 'direct patch wraps host.fetch');
  assert.equal(fakeState.graphqlStats.hookInstalled, true);
  assert.equal(fakeState.graphqlStats.hookMethod, 'unsafeWindow');
  await fakeHost.fetch('https://x.com/i/api/graphql/SynthQueryId/SearchByRawQuery', { method: 'POST', body: '{"queryId":"SynthQueryId","variables":{}}' });
  await new Promise((r) => setTimeout(r, 0));
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(received.length, 1, 'search GraphQL response delivered to the parser sink');
  assert.equal(fakeState.graphqlStats.requests, 1, 'matched request counted for stage diagnosis');
  const parsed = P.parseTimelineJson(JSON.parse(received[0]), '$CBRS');
  assert.ok(parsed.tweets.map((t) => t.id).includes('1000000000000000002'), 'direct path feeds real tweets to the parser');
});

// --- Relay-shape parsing (AH-2332, v0.3.16): synthetic only. ---
// Live replay (18 Dec 2026 11:35 GMT panel): interception fixed by
// v0.3.15 (responses arrive) but parsing yielded 0 tweets — stage (b)
// dead. X's Nov 2026 frontend serves details/counts/core with
// snake_case entry_id/cursor_type, so the legacy-only reader found no
// id/text/author. These tests pin the Relay shape, the one-level-
// deeper variant, and the hook -> parser path on a Relay body. They
// fail on v0.3.15 (0 tweets) and pass on v0.3.16.

test('AH-2332 v0.3.16: Relay-shape search response parses (details/counts/core, module/pin/replace, cursors)', () => {
  const parsed = P.parseTimelineJson(relaySearchTimelineJson(), '$RELAY');
  const ids = parsed.tweets.map((t) => t.id);
  assert.equal(parsed.tweets.length, 8, 'pin + 5 entries + add-to-module + replace all parse');
  for (const id of ['1000000000000000101', '1000000000000000102', '1000000000000000103',
    '1000000000000000104', '1000000000000000105', '1000000000000000106',
    '1000000000000000107', '1000000000000000108']) {
    assert.ok(ids.includes(id), 'tweet ' + id + ' captured');
  }
  assert.equal(parsed.bottomCursor, 'synth-relay-bottom');
  const t = parsed.tweets.find((x) => x.id === '1000000000000000101');
  assert.equal(t.authorHandle, 'synth_relay');
  assert.equal(t.authorName, 'Synth Relay');
  assert.equal(t.text, 'Relay shape $RELAY synthetic post #relaytag');
  assert.equal(t.createdAtISO, '2026-12-18T11:05:00.000Z');
  assert.equal(t.url, 'https://x.com/synth_relay/status/1000000000000000101');
  assert.equal(t.likes, 11);
  assert.equal(t.replies, 2);
  assert.equal(t.reposts, 3);
  assert.equal(t.quotes, 1);
  assert.equal(t.views, 420);
  assert.deepEqual(t.symbols, ['$RELAY']);
  assert.deepEqual(t.hashtags, ['relaytag']);
  assert.deepEqual(t.urls, ['https://example.com/relay-story']);
  assert.deepEqual(t.mentions, ['synth_other']);
  assert.equal(t.source, 'graphql');
  const vis = parsed.tweets.find((x) => x.id === '1000000000000000102');
  assert.equal(vis.authorHandle, 'synth_hidden', 'visibility wrapper unwraps to the inner tweet');
  const quote = parsed.tweets.find((x) => x.id === '1000000000000000103');
  assert.equal(quote.isQuote, true, 'quoted_tweet_results marks a quote');
  const rt = parsed.tweets.find((x) => x.id === '1000000000000000104');
  assert.equal(rt.isRetweet, true, 'legacy.retweeted_status_results marks a repost');
  assert.equal(rt.retweetedId, '1000000000000000114');
});

test('AH-2332 v0.3.16: deeper content.content nesting, deep cursor, and nearest-author fallback parse', () => {
  const deepTweet = relayTweet('1000000000000000201', 'synth_deep', 'Synth Deep', 'Deep nested synthetic post.');
  const deep = {
    data: { search_by_raw_query: { search_timeline: { timeline: { instructions: [{ entries: [
      { entry_id: 'tweet-1000000000000000201', content: { __typename: 'TimelineTimelineItem', content: { itemContent: { tweet_results: { rest_id: '1000000000000000201', result: deepTweet } } } } },
      { entry_id: 'cursor-xyz', content: { content: { __typename: 'TimelineTimelineCursor', cursor_type: 'Bottom', value: 'deep-bottom' } } }
    ] }] } } } }
  };
  const parsedDeep = P.parseTimelineJson(deep, '$RELAY');
  assert.equal(parsedDeep.tweets.length, 1, 'post one level deeper (content.content.itemContent) still parses');
  assert.equal(parsedDeep.tweets[0].id, '1000000000000000201');
  assert.equal(parsedDeep.tweets[0].authorHandle, 'synth_deep');
  assert.equal(parsedDeep.bottomCursor, 'deep-bottom', 'cursor read from content.content');

  const noAuthor = relayTweet('1000000000000000202', 'synth_deep', 'Synth Deep', 'No core author synthetic post.');
  delete noAuthor.core;
  const nearest = {
    data: { search_by_raw_query: { search_timeline: { timeline: { instructions: [{ entries: [
      { entry_id: 'tweet-1000000000000000202', content: { itemContent: { tweet_results: { rest_id: '1000000000000000202', result: noAuthor }, user_results: { result: { rest_id: 'u-nearest', core: { screen_name: 'nearest_author', name: 'Nearest Author' } } } } } }
    ] }] } } } }
  };
  const parsedNearest = P.parseTimelineJson(nearest, '$RELAY');
  assert.equal(parsedNearest.tweets.length, 1);
  assert.equal(parsedNearest.tweets[0].authorHandle, 'nearest_author', 'author falls back to nearest enclosing user_results');
  assert.equal(parsedNearest.tweets[0].url, 'https://x.com/nearest_author/status/1000000000000000202');
});

test('AH-2332 v0.3.16: page hook wraps the search request and a Relay response flows hook -> parser', async () => {
  const iStart = src.indexOf('function installPageRealmHook(host)');
  const iEnd = src.indexOf('function installInterceptors()');
  assert.ok(iStart >= 0 && iEnd > iStart, 'installer present');
  const installerSrc = src.slice(iStart, iEnd);
  const listeners = {};
  class FakeCustomEvent { constructor(type, opts) { this.type = type; this.detail = (opts && opts.detail) || null; } }
  const relayBody = JSON.stringify(relaySearchTimelineJson());
  async function origFetch(input) {
    const url = typeof input === 'string' ? input : ((input && input.href) || '');
    return { ok: true, status: 200, url, clone() { return { text: async () => relayBody }; } };
  }
  const fakeWindow = {
    fetch: origFetch,
    XMLHttpRequest: class FakeXHR {},
    addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
    dispatchEvent(ev) { (listeners[ev.type] || []).slice().forEach((fn) => fn(ev)); return true; }
  };
  const fakeDocument = {
    documentElement: { appendChild() {} },
    head: { appendChild() {} },
    createElement() { return { setAttribute() {}, remove() {}, textContent: '' }; },
    querySelector() { return null; }
  };
  function fakeGmAddElement(tag, attrs) {
    new Function('window', 'CustomEvent', attrs.textContent)(fakeWindow, FakeCustomEvent);
    return { remove() {} };
  }
  const received = [];
  const fakeState = { graphqlStats: { responses: 0, tweets: 0, empty: 0, parseFailures: 0, lastAtMs: null, requests: 0, hookInstalled: false, hookMethod: null, lastUrl: '' } };
  const install = new Function('log', 'handleTimelineText', 'document', 'GM_addElement', 'buildPageHookSource', 'state',
    installerSrc + '\nreturn installPageRealmHook;')(
      () => {}, (t) => received.push(t), fakeDocument, fakeGmAddElement, P.buildPageHookSource, fakeState);
  const origBefore = fakeWindow.fetch;
  assert.equal(install(fakeWindow), true, 'hook installs via GM_addElement');
  assert.notEqual(fakeWindow.fetch, origBefore, 'hook wraps window.fetch (the search request path)');
  await fakeWindow.fetch('https://x.com/i/api/graphql/SynthQueryId/SearchByRawQuery?variables=%7B%7D', { method: 'GET' });
  await new Promise((r) => setTimeout(r, 0));
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(received.length, 1, 'Relay search response emitted to the sandbox listener');
  const parsed = P.parseTimelineJson(JSON.parse(received[0]), '$RELAY');
  assert.equal(parsed.tweets.length, 8, 'Relay body yields tweets end to end (was 0 on v0.3.15)');
  assert.ok(parsed.tweets.map((t) => t.id).includes('1000000000000000101'));
  assert.ok(parsed.tweets.every((t) => t.source === 'graphql'));
});

// --- AH-2332 v0.3.19: SSR first page + wrong-operation diagnosis ---
// Live replay (Varuna diagnostics, 18 Dec 2026 23:03 GMT, v0.3.18):
// hookInstalled true, requests 3-9/load, responses arriving, parsed
// 0, search template never stored, capturedGraphql 0 on every tab.
// The search response never reached the parser: x-web SSR delivers
// /search as embedded Relay Result.Ok payloads (no fetch on load),
// and the GM_addElement hook could additionally lose the fetch-
// capture race. These tests pin: generic-parser root fallback,
// SSR payload extraction -> parser (tweets captured), SSR operation
// record -> cursor template, stage naming on the live counter
// shape, and operation-name diagnostics. Red on v0.3.18: payloads
// extractor/template builders absent, renamed root parses 0,
// stage() mislabels the live shape as parsing.

function ssrScriptText(payloadObj) {
  const valueLiteral = JSON.stringify(JSON.stringify(payloadObj));
  return '$R[31]={kind:0,requestId:4,key:"SynthQueryId{\\"rawQuery\\":\\"$NVDA\\"}"},' +
    '$R[37]={kind:"Result.Ok",value:' + valueLiteral + '};';
}

test('AH-2332 v0.3.19: SSR Result.Ok payload extracts and parses to graphql tweets', () => {
  const payloads = P.extractSsrGraphqlPayloads(ssrScriptText(relaySearchTimelineJson()));
  assert.equal(payloads.length, 1, 'one embedded search payload extracted');
  const parsed = P.parseTimelineJson(payloads[0], '$RELAY');
  assert.equal(parsed.timelineFound, true, 'SSR payload is a search-timeline response');
  assert.equal(parsed.tweets.length, 8, 'SSR first page yields its tweets through the parser');
  assert.ok(parsed.tweets.map((t) => t.id).includes('1000000000000000101'));
  assert.ok(parsed.tweets.every((t) => t.source === 'graphql'), 'SSR capture source is graphql (panel last-capture)');
  assert.ok(parsed.bottomCursor, 'SSR bottom cursor feeds the cursor dig');
  assert.deepEqual(P.extractSsrGraphqlPayloads('no relay records here'), []);
  assert.deepEqual(P.extractSsrGraphqlPayloads('$R[1]={kind:"Result.Ok",value:"{\\"data\\":{\\"viewer\\":{}}}"};'), [],
    'non-timeline payloads are skipped, not fed to the parser');
  assert.deepEqual(P.extractSsrGraphqlPayloads(''), []);
});

test('AH-2332 v0.3.19: parser falls back to structural instructions search when the data root moves', () => {
  const inner = relaySearchTimelineJson();
  const instructions = inner.data.search_by_raw_query.search_timeline.timeline.instructions;
  const renamed = { data: { renamed_search_root: { timeline: { instructions: instructions } } } };
  const parsed = P.parseTimelineJson(renamed, '$RELAY');
  assert.equal(parsed.timelineFound, true, 'renamed-root timeline still found structurally');
  assert.equal(parsed.tweets.length, 8, 'renamed-root response parses (was 0 on the fixed-root parser)');
  const noTimeline = P.parseTimelineJson({ data: { viewer: { legacys: [] } } }, '$X');
  assert.equal(noTimeline.timelineFound, false, 'non-timeline GraphQL payload does not count as a search response');
  assert.equal(noTimeline.tweets.length, 0);
});

test('AH-2332 v0.3.19: SSR operation record seeds a cursor template (format A and B)', () => {
  const fmtA = 'id:"EkTR3ftd0adGvSZ_2VhNqg",name:"SearchByRawQuery",variables:{count:20,rawQuery:"$NVDA",cursor:null,product:"Live",__relay_internal__pv__switch:!0,other:!1},id:"x"';
  const opA = P.findSearchOperationInSsr(fmtA);
  assert.ok(opA, 'format A record found');
  assert.equal(opA.queryId, 'EkTR3ftd0adGvSZ_2VhNqg');
  assert.equal(opA.operationName, 'SearchByRawQuery');
  assert.equal(opA.variables.__relay_internal__pv__switch, true, 'relay switch survives literal repair');
  assert.equal(opA.variables.other, false);
  const tplA = P.buildSsrSearchTemplate(opA, '$CBRS', { authorization: 'Bearer synth' });
  const reqA = P.buildCursorPageRequest(tplA, 'CURSOR1');
  assert.ok(reqA, 'SSR template builds a cursor page request');
  const varsA = JSON.parse(new URL(reqA.url).searchParams.get('variables'));
  assert.equal(varsA.cursor, 'CURSOR1', 'cursor injected into SSR template variables');
  assert.equal(varsA.rawQuery, '$CBRS', 'rawQuery overridden to the watched query');
  assert.equal(varsA.__relay_internal__pv__switch, true, 'relay switches preserved verbatim');

  const fmtB = 'key:"EkTR3ftd0adGvSZ_2VhNqg{\\"count\\":20,\\"rawQuery\\":\\"$NVDA\\"}",name:"SearchByRawQuery"';
  const opB = P.findSearchOperationInSsr(fmtB);
  assert.ok(opB, 'format B record found');
  assert.equal(opB.variables.rawQuery, '$NVDA');
  assert.equal(P.findSearchOperationInSsr('id:"short",name:"Other",variables:{}'), null, 'non-search operations ignored');
});

test('AH-2332 v0.3.19: operation names and visit diagnostics name the seen ops', () => {
  assert.equal(P.operationNameFromUrl('https://x.com/i/api/graphql/abc123/SearchByRawQuery?variables=%7B%7D'), 'SearchByRawQuery');
  assert.equal(P.operationNameFromUrl('https://x.com/i/api/graphql/abc123/ViewerQuery'), 'ViewerQuery');
  assert.equal(P.operationNameFromUrl('/i/api/graphql/abc123/SearchTimeline'), 'SearchTimeline');
  assert.equal(P.operationNameFromUrl('https://x.com/api/2/other.json'), null);
  assert.equal(P.operationNameFromUrl(''), null);
  const d = P.buildVisitDiagnostics({
    graphql: {
      responses: 8, tweets: 0, requests: 9, hookInstalled: true, hookMethod: 'unsafeWindow',
      searchResponses: 0, ssrPayloads: 1,
      operationsSeen: { ViewerQuery: 5, SearchByRawQuery: 0, SidebarQuery: 3 },
      lastDataKeys: ['viewer', 'search_by_raw_query']
    },
    capturedDom: 8, capturedGraphql: 0
  });
  assert.equal(d.graphql.hookMethod, 'unsafeWindow', 'server diagnostics show which hook installed');
  assert.equal(d.graphql.searchResponses, 0);
  assert.equal(d.graphql.ssrPayloads, 1);
  assert.match(d.graphql.operationsSeen, /ViewerQueryx5/);
  assert.match(d.graphql.operationsSeen, /SidebarQueryx3/);
  assert.deepEqual(d.graphql.lastDataKeys, ['viewer', 'search_by_raw_query']);
  const empty = P.buildVisitDiagnostics({});
  assert.equal(empty.graphql.operationsSeen, null);
  assert.equal(empty.graphql.lastDataKeys, null);
  assert.equal(empty.graphql.hookMethod, null);
});

test('AH-2332 v0.3.19: relative template URLs resolve against x.com', () => {
  const req = P.buildCursorPageRequest({
    url: '/i/api/graphql/abc123/SearchByRawQuery?variables=' + encodeURIComponent(JSON.stringify({ rawQuery: '$NVDA' })),
    method: 'GET', headers: {}, body: null
  }, 'CUR2');
  assert.ok(req, 'relative template builds a page request');
  assert.match(req.url, /^https:\/\/x\.com\/i\/api\/graphql\/abc123\/SearchByRawQuery/);
  assert.equal(JSON.parse(new URL(req.url).searchParams.get('variables')).cursor, 'CUR2');
});

// --- AH-2332 v0.3.20: structural tweet-object net ---
// Live replay (18 Dec 2026 23:36 GMT panel on v0.3.19 + Varuna
// diagnostics): search responses arrive (timelineFound, so stage
// naming says "parsing dead") yet parsed tweets stay 0 on every
// load across v0.3.16-v0.3.19. The fixtures pass on the documented
// Relay holder path, so live entries must carry the tweet under a
// holder key/wrapper the path misses. These variants are the
// candidate live shapes; each parsed 0 tweets on v0.3.19 (probe)
// and must parse now via the field-signature net. Synthetic only.

test('AH-2332 v0.3.20: holder-key/wrapper variants parse via the structural net (0 on v0.3.19)', () => {
  const wrapEntries = (entries) => ({
    data: { search_by_raw_query: { search_timeline: { timeline: { instructions: [{ __typename: 'TimelineAddEntries', entries }] } } } }
  });
  const variants = [
    ['singular tweet_result holder', '1000000000000000201', (id, tw) => ({
      entry_id: 'tweet-' + id,
      content: { __typename: 'TimelineTimelineItem', content: { __typename: 'TimelineTweet', tweet_result: { result: tw } } }
    })],
    ['direct .tweet under TimelineTweet', '1000000000000000202', (id, tw) => ({
      entry_id: 'tweet-' + id,
      content: { __typename: 'TimelineTimelineItem', content: { __typename: 'TimelineTweet', tweet: tw } }
    })],
    ['fields under result.tweet.data', '1000000000000000203', (id, tw) => ({
      entry_id: 'tweet-' + id,
      content: { content: { tweet_results: { result: { __typename: 'Tweet', tweet: { data: tw } } } } }
    })],
    ['camelCase tweetResults holder', '1000000000000000204', (id, tw) => ({
      entry_id: 'tweet-' + id,
      content: { content: { tweetResults: { result: tw } } }
    })],
    ['result directly under itemContent', '1000000000000000205', (id, tw) => ({
      entry_id: 'tweet-' + id,
      content: { content: { itemContent: { result: tw } } }
    })],
    ['nested tweet_result inside result', '1000000000000000206', (id, tw) => ({
      entry_id: 'tweet-' + id,
      content: { content: { tweet_results: { result: { __typename: 'Tweet', tweet_result: tw } } } }
    })]
  ];
  for (const [name, id, makeEntry] of variants) {
    const tw = relayTweet(id, 'synth_net', 'Synth Net', 'Net variant synthetic $NET post.');
    const parsed = P.parseTimelineJson(wrapEntries([makeEntry(id, tw)]), '$NET');
    assert.equal(parsed.timelineFound, true, name + ': timeline present');
    assert.equal(parsed.entriesSeen, 1, name + ': entry counted');
    assert.equal(parsed.tweets.length, 1, name + ': yields its tweet (0 on v0.3.19)');
    assert.equal(parsed.tweets[0].id, id, name + ': tweet id');
    assert.equal(parsed.tweets[0].authorHandle, 'synth_net', name + ': author');
    assert.match(parsed.tweets[0].text, /Net variant synthetic/, name + ': text');
    assert.equal(parsed.tweets[0].source, 'graphql', name + ': graphql source');
  }
});

test('AH-2332 v0.3.20: whole-payload net salvages tweets when entries carry no holder at all', () => {
  const id = '1000000000000000211';
  const tw = relayTweet(id, 'synth_net', 'Synth Net', 'Whole payload net synthetic $NET post.');
  const json = {
    data: {
      search_by_raw_query: { search_timeline: { timeline: { instructions: [{ __typename: 'TimelineAddEntries', entries: [{ entry_id: 'tweet-stub', content: {} }] }] } } },
      elsewhere: { results: [tw] }
    }
  };
  const parsed = P.parseTimelineJson(json, '$NET');
  assert.equal(parsed.timelineFound, true);
  assert.equal(parsed.tweets.length, 1, 'tweet-signature object anywhere in the payload is collected');
  assert.equal(parsed.tweets[0].id, id);
  assert.equal(parsed.tweets[0].authorHandle, 'synth_net');
});

test('AH-2332 v0.3.20: describeSearchShape names the live levels and visit diagnostics carry it', () => {
  const shape = P.describeSearchShape(relaySearchTimelineJson());
  assert.ok(shape, 'shape described');
  assert.ok(shape.dataKeys.includes('search_by_raw_query'), 'data root named');
  assert.ok(shape.instrTypes.includes('TimelineAddEntries'), 'instruction types named');
  assert.ok(shape.entryKeys.includes('entry_id'), 'entry keys named');
  assert.ok(shape.tweetKeys.includes('details') && shape.tweetKeys.includes('counts'), 'tweet payload keys named');
  // Holder-less variant: resultKeys empty, net still names the tweet keys.
  const bare = { data: { search_by_raw_query: { search_timeline: { timeline: { instructions: [{ entries: [{ entry_id: 'tweet-1000000000000000212', content: { content: { tweet: relayTweet('1000000000000000212', 'synth_net', 'Synth Net', 'Bare variant synthetic post.') } } }] }] } } } } };
  const bareShape = P.describeSearchShape(bare);
  assert.deepEqual(bareShape.resultKeys, [], 'no holder result on the bare variant');
  assert.ok(bareShape.tweetKeys.includes('details'), 'net-found tweet keys named');
  const d = P.buildVisitDiagnostics({ graphql: { searchResponses: 2, searchEntries: 17, searchShape: shape, tweets: 0 } });
  assert.equal(d.graphql.searchEntries, 17);
  assert.match(d.graphql.searchShape, /search_by_raw_query/, 'server-visible shape string');
  assert.ok(d.graphql.searchShape.length <= 400, 'shape bounded for the status endpoint');
  const empty = P.buildVisitDiagnostics({});
  assert.equal(empty.graphql.searchShape, null);
  assert.equal(empty.graphql.searchEntries, 0);
});

test('AH-2332 v0.3.20: signature net never mistakes a user object for a tweet', () => {
  assert.equal(P.isTweetLikeObject(relayUserResult('synth_net', 'Synth Net')), false);
  assert.equal(P.isTweetLikeObject(relayTweet('1000000000000000213', 'synth_net', 'Synth Net', 'Synthetic signature post.')), true);
  assert.equal(P.isTweetLikeObject({ rest_id: '44196397', legacy: { screen_name: 'someone', id_str: '44196397' } }), false);
  const found = P.findTweetObject({ content: { tweet_results: { result: relayTweet('1000000000000000214', 'synth_net', 'Synth Net', 'Synthetic net pick.') } } }, 8, { n: 400 });
  assert.equal(found.rest_id, '1000000000000000214');
  const collected = P.collectTweetObjects({ a: [relayTweet('1000000000000000215', 'synth_net', 'Synth Net', 'Synthetic collect.') ] }, 14, 8000, 100);
  assert.equal(collected.length, 1);
  assert.equal(collected[0].rest_id, '1000000000000000215');
});

// --- Dig reliability follow-up (AH-2328, v0.3.13): synthetic only. ---
// Post-v0.3.12 live replay: several visits still ended top-only
// (22:04-22:19Z bursts) — 4s settle still shorter than pagination
// latency (3 settled no-advance steps = no-more), the 250-new cap
// was consumed deep-walking flood backlog, and a container
// scroller that stops advancing the timeline burned the dig.

test('AH-2328 follow-up (v0.3.17 loop): restart decision — no-more/capped restart while wall time left, never gap-closed or aborts', () => {
  assert.equal(P.BACKFILL_RESTART_MIN_REMAINING_MS, 30000);
  const base = { outcome: 'no-more', restarted: false, deadlineMs: 100000, nowMs: 40000 };
  assert.equal(P.shouldRestartBackfill(base), true, 'no-more with 60s left restarts');
  assert.equal(P.shouldRestartBackfill({ ...base, outcome: 'capped-tweets' }), true);
  assert.equal(P.shouldRestartBackfill({ ...base, outcome: 'capped-time' }), true);
  assert.equal(P.shouldRestartBackfill({ ...base, restarted: true }), true, 'v0.3.17: restarts loop until the hard deadline (was once-per-visit)');
  assert.equal(P.shouldRestartBackfill({ ...base, outcome: 'gap-closed' }), false, 'nothing left open');
  assert.equal(P.shouldRestartBackfill({ ...base, outcome: 'aborted-rotation' }), false);
  assert.equal(P.shouldRestartBackfill({ ...base, outcome: 'aborted-user' }), false);
  assert.equal(P.shouldRestartBackfill({ ...base, outcome: 'aborted-paused' }), false);
  assert.equal(P.shouldRestartBackfill({ ...base, nowMs: 71000 }), false, '29s left is too little');
  assert.equal(P.shouldRestartBackfill({ ...base, nowMs: 69999 }), true, 'just over 30s left restarts');
  assert.equal(P.shouldRestartBackfill({ ...base, deadlineMs: 0 }), false, 'no deadline, no restart');
  assert.equal(P.shouldRestartBackfill({ ...base, nowMs: 0 }), false);
  assert.equal(P.shouldRestartBackfill({}), false);
  assert.equal(P.shouldRestartBackfill({ ...base, minRemainingMs: 10000, nowMs: 95000 }), false, 'explicit min-remaining wins');
});

test('AH-2328 follow-up: scroller switch — only a container scroller with 2 settled no-advance steps', () => {
  assert.equal(P.shouldSwitchScroller({ hasScroller: true, noProgressSteps: 2 }), true);
  assert.equal(P.shouldSwitchScroller({ hasScroller: true, noProgressSteps: 5 }), true);
  assert.equal(P.shouldSwitchScroller({ hasScroller: true, noProgressSteps: 1 }), false);
  assert.equal(P.shouldSwitchScroller({ hasScroller: true, noProgressSteps: 0 }), false);
  assert.equal(P.shouldSwitchScroller({ hasScroller: false, noProgressSteps: 3 }), false, 'window scrolling is already the fallback');
  assert.equal(P.shouldSwitchScroller({}), false);
});

test('AH-2328 follow-up wiring: settle 8s, caps 500/120s, scroller switch, in-visit restart', () => {
  assert.match(src, /var BACKFILL_RENDER_SETTLE_MS = 8000;/);
  assert.match(src, /var BACKFILL_MAX_NEW = 500;/);
  assert.match(src, /var BACKFILL_TIME_CAP_MS = 120 \* 1000;/);
  assert.match(src, /shouldSwitchScroller\(\{ hasScroller: true, noProgressSteps: bf\.noProgressSteps \}\)/, 'tick switches off a dead container scroller');
  assert.match(src, /bf\.scrollerEl\.isConnected === false/, 'detached scroller is re-found');
  assert.match(src, /bf\.scrollerSwitched \? null : findTimelineScroller\(\)/, 'restart keeps the window fallback');
  assert.match(src, /shouldRestartBackfill\(\{/, 'finishBackfill consults the restart decision');
  assert.match(src, /restarting dig in place after/, 'restart is logged');
  assert.match(src, /bf\.restartedThisVisit = true;/, 'finishBackfill marks the in-visit restart');
});

test('AH-2328 v0.3.17: hard dwell deadline — snapshot digs extend past rotation, anchored, never shorter', () => {
  assert.equal(P.BACKFILL_HARD_DWELL_MS, 20 * 60 * 1000);
  assert.equal(P.backfillHardDeadlineMs(100000), 100000 + 20 * 60 * 1000);
  assert.equal(P.backfillHardDeadlineMs(100000, 5000), 105000);
  assert.equal(P.backfillHardDeadlineMs(0), 0);
  assert.equal(P.backfillHardDeadlineMs('junk'), 0);
  // No snapshot: legacy deadline exactly (next reload - buffer, else fallback).
  assert.equal(P.effectiveBackfillDeadlineMs({ nextReloadAtMs: 200000, startAtMs: 100000, hadSnapshot: false }), 190000);
  assert.equal(P.effectiveBackfillDeadlineMs({ nextReloadAtMs: null, startAtMs: 100000, hadSnapshot: false }), 220000);
  // Snapshot: dwell extends beyond the rotation deadline, anchored at
  // the visit dig start (first start), not the current restart start.
  assert.equal(
    P.effectiveBackfillDeadlineMs({ nextReloadAtMs: 200000, startAtMs: 500000, visitStartAtMs: 100000, hadSnapshot: true }),
    100000 + 20 * 60 * 1000,
    'anchor is the first dig start of the visit'
  );
  assert.equal(
    P.effectiveBackfillDeadlineMs({ nextReloadAtMs: 200000, startAtMs: 100000, hadSnapshot: true }),
    100000 + 20 * 60 * 1000,
    'falls back to startAtMs when no visit anchor is passed'
  );
  // Never shorter than legacy: a far-off next reload wins.
  assert.equal(
    P.effectiveBackfillDeadlineMs({ nextReloadAtMs: 5000000, startAtMs: 100000, hadSnapshot: true }),
    4990000
  );
  assert.equal(P.effectiveBackfillDeadlineMs({}), 0);
  assert.equal(P.effectiveBackfillDeadlineMs(), 0);
});

test('AH-2328 v0.3.17 wiring: gate defers rotation for a running dig, restarts keep scroll depth and dwell anchor', () => {
  assert.match(src, /backfillRunning: !!\(state\.backfill && state\.backfill\.running\)/, 'tick passes dig-running into the reload gate');
  assert.match(src, /backfillDeadlineMs: state\.backfill \? bfDeadline\(state\.backfill\) : 0/, 'gate gets the effective dig deadline');
  assert.match(src, /if \(!bf\.visitDigStartAtMs\) bf\.visitDigStartAtMs = bf\.startAtMs;/, 'dwell anchors at the first dig start');
  assert.match(src, /if \(!bf\.visitPositionsSaved\) \{/, 'reader scroll positions captured once per visit');
  const finishStart = src.indexOf('function finishBackfill(');
  const finishEnd = src.indexOf('function restartBackfillForChunkChange()');
  const finishSrc = src.slice(finishStart, finishEnd);
  assert.ok(finishStart >= 0 && finishEnd > finishStart, 'finishBackfill present');
  assert.ok(
    finishSrc.indexOf('shouldRestartBackfill({') < finishSrc.indexOf('restoreBackfillScroll()'),
    'restart decision runs before any scroll restore, so restarts continue from dig depth'
  );
});

test('AH-2328 follow-up 2 wiring: largest-overflow scroller, both-surface steps, window-to-container retry', () => {
  assert.match(src, /\(sh - ch\) > bestOverflow/, 'scroller pick takes the largest-overflow ancestor, not the first decoy');
  assert.match(src, /bf\.scrolledContainer = true;/);
  assert.match(src, /bf\.scrolledWindow = true;/);
  assert.match(src, /adopting container scroller/, 'window-only dead steps adopt a container mid-dig');
  // Both-surface steps: the step function must not early-return on
  // the container branch (the v0.3.13 shape left window timelines
  // unmoved under container steps).
  const stepStart = src.indexOf('function doBackfillScrollStep()');
  const stepEnd = src.indexOf('// Put the viewport back where the reader left it.', stepStart);
  assert.ok(stepStart >= 0 && stepEnd > stepStart, 'scroll step section present');
  const stepSrc = src.slice(stepStart, stepEnd);
  assert.doesNotMatch(stepSrc, /return true;/, 'no early return: both surfaces scroll every step');
  assert.match(stepSrc, /pw\.scrollBy\(0, winStep\)/);
});

// --- AH-2328 v0.3.18: cursor-pagination dig + visit diagnostics ---

test('cursor page request: POST object variables gain the cursor, siblings preserved', () => {
  const template = {
    url: 'https://x.com/i/api/graphql/abc123/SearchByRawQuery',
    method: 'POST',
    headers: { authorization: 'Bearer synth', 'content-type': 'application/json' },
    body: JSON.stringify({
      queryId: 'abc123',
      variables: { rawQuery: '$MU OR $MRVL', count: 20, querySource: 'typed_query' }
    })
  };
  const req = P.buildCursorPageRequest(template, 'cursor-xyz');
  assert.ok(req, 'POST template with object variables builds');
  assert.equal(req.method, 'POST');
  assert.equal(req.headers.authorization, 'Bearer synth');
  const body = JSON.parse(req.body);
  assert.equal(body.queryId, 'abc123');
  assert.equal(body.variables.cursor, 'cursor-xyz');
  assert.equal(body.variables.rawQuery, '$MU OR $MRVL');
  assert.equal(body.variables.count, 20);
});

test('cursor page request: POST string variables gain the cursor', () => {
  const template = {
    url: 'https://x.com/i/api/graphql/abc123/SearchByRawQuery',
    method: 'POST',
    headers: {},
    body: JSON.stringify({ variables: JSON.stringify({ rawQuery: '$MU', count: 20 }) })
  };
  const req = P.buildCursorPageRequest(template, 'cursor-2');
  assert.ok(req, 'POST template with string variables builds');
  assert.equal(JSON.parse(JSON.parse(req.body).variables).cursor, 'cursor-2');
});

test('cursor page request: GET variables param and bare cursor param both work', () => {
  const getVars = 'https://x.com/i/api/graphql/abc/SearchTimeline?variables=' +
    encodeURIComponent(JSON.stringify({ rawQuery: '$MU', count: 20 })) + '&features=x';
  const req1 = P.buildCursorPageRequest({ url: getVars, method: 'GET', headers: {}, body: null }, 'cursor-get');
  assert.ok(req1, 'GET variables template builds');
  assert.equal(req1.body, null);
  const u1 = new URL(req1.url);
  assert.equal(JSON.parse(u1.searchParams.get('variables')).cursor, 'cursor-get');
  assert.equal(JSON.parse(u1.searchParams.get('variables')).rawQuery, '$MU');

  const req2 = P.buildCursorPageRequest(
    { url: 'https://x.com/i/api/graphql/abc/SearchTimeline?cursor=old&count=20', method: 'GET', headers: {}, body: null },
    'cursor-bare');
  assert.ok(req2, 'bare cursor param template builds');
  assert.equal(new URL(req2.url).searchParams.get('cursor'), 'cursor-bare');
});

test('cursor page request: unusable templates return null', () => {
  assert.equal(P.buildCursorPageRequest(null, 'c'), null);
  assert.equal(P.buildCursorPageRequest({ url: 'https://x.com/i/api/graphql/x/SearchTimeline' }, ''), null, 'empty cursor');
  assert.equal(P.buildCursorPageRequest({ url: 'https://x.com/i/api/graphql/x/SearchTimeline' }, 'c'), null, 'no variables anywhere');
  assert.equal(P.buildCursorPageRequest({ url: 'https://x.com/i/api/graphql/x/SearchTimeline', method: 'POST', headers: {}, body: 'not json' }, 'c'), null, 'unparseable body');
  assert.equal(P.buildCursorPageRequest({ url: 'https://x.com/i/api/graphql/x/SearchTimeline', method: 'POST', headers: {}, body: JSON.stringify({ queryId: 'q' }) }, 'c'), null, 'body without variables');
});

test('cursor dig decision: fetch only while progressing under every cap', () => {
  const base = { nowMs: 1000, deadlineMs: 60000, gapHit: false, newCount: 10, pagesFetched: 2, failures: 0, cursor: 'c2', prevCursor: 'c1' };
  assert.deepEqual(P.cursorDigDecision(base), { action: 'fetch', reason: '' });
  assert.equal(P.cursorDigDecision({ ...base, gapHit: true }).reason, 'gap-closed');
  assert.equal(P.cursorDigDecision({ ...base, newCount: P.BACKFILL_MAX_NEW }).reason, 'capped-tweets');
  assert.equal(P.cursorDigDecision({ ...base, pagesFetched: P.CURSOR_DIG_MAX_PAGES }).reason, 'capped-pages');
  assert.equal(P.cursorDigDecision({ ...base, failures: P.CURSOR_DIG_MAX_FAILURES }).reason, 'failed');
  assert.equal(P.cursorDigDecision({ ...base, cursor: '' }).reason, 'no-cursor');
  assert.equal(P.cursorDigDecision({ ...base, cursor: 'c1' }).reason, 'cursor-stalled', 'unchanged cursor means no progress');
  assert.equal(P.cursorDigDecision({ ...base, nowMs: 60000 }).reason, 'past-deadline');
  assert.equal(P.cursorDigDecision({ ...base, paused: true }).reason, 'aborted-paused');
  // Reader scrolling / typing never stop a fetch dig (nothing moves).
  assert.equal(P.cursorDigDecision({ ...base, userScrolled: true, typing: true }).action, 'fetch');
});

test('visit diagnostics: hidden dig evidence is bounded, ordered, and null-safe', () => {
  const tail = [];
  for (let i = 0; i < 15; i++) tail.push({ atMs: 1700000000000 + i * 1000, event: 'tick-gap', detail: 'gap ' + i });
  tail.push(null, { atMs: -1, event: 'bad' });
  const d = P.buildVisitDiagnostics({
    visibility: 'hidden',
    maxTickGapMs: 62000,
    timerDiagTail: tail,
    backfill: {
      outcome: 'no-more', newCount: 3, stepsDone: 4, scrollMovedSteps: 0, hadSnapshot: true,
      chunkKey: 'MU+MRVL', digMode: 'cursor+scroll', visibleAtDigStart: false, visibilityChangedDuringDig: false
    },
    cursor: { pagesFetched: 5, failures: 3, stopReason: 'failed', templateStored: true },
    graphql: { responses: 9, tweets: 40, requests: 12, hookInstalled: true },
    capturedDom: 20, capturedGraphql: 40
  });
  assert.equal(d.visibility, 'hidden');
  assert.equal(d.visibleAtDigStart, false);
  assert.equal(d.maxTickGapMs, 62000);
  assert.equal(d.backfill.outcome, 'no-more');
  assert.equal(d.backfill.digMode, 'cursor+scroll');
  assert.equal(d.cursor.pagesFetched, 5);
  assert.equal(d.cursor.stopReason, 'failed');
  assert.equal(d.graphql.tweetsParsed, 40);
  assert.equal(d.graphql.capturedDom, 20);
  assert.equal(d.graphql.capturedGraphql, 40);
  assert.equal(d.timerDiagTail.length, 10, 'tail capped at the last 10 valid entries');
  assert.equal(d.timerDiagTail[0].detail, 'gap 5', 'oldest kept entry first');
  assert.equal(d.timerDiagTail[9].detail, 'gap 14', 'newest entry last');

  const empty = P.buildVisitDiagnostics({});
  assert.equal(empty.visibility, 'visible');
  assert.equal(empty.visibleAtDigStart, null);
  assert.equal(empty.maxTickGapMs, null);
  assert.equal(empty.backfill.outcome, null);
  assert.deepEqual(empty.timerDiagTail, []);
});

test('payload carries diagnostics when the sender provides them, null otherwise', () => {
  const withDiag = P.buildCollectorPayload([], { query: '$MU', diagnostics: { visibility: 'hidden' } });
  assert.equal(withDiag.diagnostics.visibility, 'hidden');
  const without = P.buildCollectorPayload([], { query: '$MU' });
  assert.equal(without.diagnostics, null);
});

test('AH-2328 v0.3.18 wiring: hook captures search requests, dig runs cursor-first, batches carry diagnostics', () => {
  const hookSrc = P.buildPageHookSource();
  assert.match(hookSrc, /xfc-graphql-request/, 'page hook emits captured search requests');
  assert.match(hookSrc, /setRequestHeader/, 'XHR request headers captured for replay');
  assert.match(src, /noteSearchRequestTemplate/, 'templates stored browser-side');
  assert.match(src, /if \(parsed\.bottomCursor\) state\.lastBottomCursor = parsed\.bottomCursor;/, 'bottom cursor tracked');
  assert.match(src, /function runCursorDig\(\)/, 'cursor dig runner present');
  assert.match(src, /runCursorDig\(\);/, 'dig starts with the cursor dig');
  assert.match(src, /diagnostics: currentVisitDiagnostics\(\)/, 'batches carry visit diagnostics');
  assert.match(src, /state\.maxTickGapThisLoadMs = thisGap;/, 'widest tick gap tracked');
  assert.match(src, /visibilityChangedDuringDig = true/, 'mid-dig visibility flips recorded');
});

// --- AH-2332 v0.3.21: HTTP 429 rate-limit stage + backoff ---
// Live root cause (18 Dec 2026 23:44 GMT console log on v0.3.20):
// SearchByRawQuery returned HTTP 429 three times in one paste and
// the dig restarted six times in one visit against an unchanged
// boundary. The 429 error payloads parse to 0 tweets correctly —
// the failure was restart-looping into the limit, not the parser.

test('AH-2332 v0.3.21: 429 error-payload fixture — parser yields 0, stage names rate-limited, never parsing-dead', () => {
  const payload429 = { errors: [{ message: 'Rate limit exceeded', code: 88 }] };
  const parsed = P.parseTimelineJson(payload429, '$CBRS');
  assert.equal(parsed.tweets.length, 0, 'a 429 error payload carries no tweets (parser is correct)');
  assert.equal(P.isRateLimitResponse(429, payload429), true, 'HTTP 429 is a rate-limit refusal');
  assert.equal(P.isRateLimitResponse(200, payload429), true, 'errors[] rate-limit code/message counts even on 200');
  assert.equal(P.isRateLimitResponse(429, null), true, 'bare 429 status counts');
  assert.equal(P.isRateLimitResponse(200, { errors: [{ message: 'Too Many Requests' }] }), true);
  assert.equal(P.isRateLimitResponse(503, 'Too Many Requests'), true, 'raw-text 429-class body counts');
  assert.equal(P.isRateLimitResponse(200, searchTimelineJson()), false, 'a normal search payload is not a refusal');
  assert.deepEqual(P.graphqlErrorsOf(payload429), ['Rate limit exceeded'], 'errors field extracted for diagnostics');
  assert.deepEqual(P.graphqlErrorsOf({}), []);
  assert.deepEqual(P.graphqlErrorsOf(null), []);

  assert.equal(P.graphqlFailureStage({ graphqlTweetsThisLoad: 0, searchResponsesThisLoad: 0, rateLimitedThisLoad: 1 }), 'rate-limited',
    '429 responses name the rate-limited stage, not interception');
  assert.equal(P.graphqlFailureStage({ graphqlTweetsThisLoad: 0, searchResponsesThisLoad: 3, rateLimitedThisLoad: 2 }), 'rate-limited',
    'rate-limited outranks parsing when the arrived responses were refusals');
  assert.equal(P.graphqlFailureStage({ graphqlTweetsThisLoad: 0, searchResponsesThisLoad: 3, rateLimitedThisLoad: 0 }), 'parsing',
    'genuine zero-tweet responses still name parsing');
  assert.equal(P.graphqlFailureStage({ graphqlTweetsThisLoad: 5, freshGraphqlThisLoad: 2, rateLimitedThisLoad: 1 }), '',
    'delivered tweets stay healthy even if an earlier page was refused');

  const warning = P.graphqlHealthWarning(3, 'rate-limited');
  assert.match(warning, /rate-limited \(X returned HTTP 429 rate-limit errors/);
  assert.doesNotMatch(warning, /parsing dead/, 'the panel must not accuse the parser under a 429');
  assert.match(warning, /backing off|backoff/);

  const held = P.evaluateGraphqlHealth({
    zeroStreak: 1, graphqlTweetsThisLoad: 0, freshGraphqlThisLoad: 0,
    searchResponsesThisLoad: 0, rateLimitedThisLoad: 3, domCapturedThisLoad: 6, paused: false
  });
  assert.equal(held.stage, 'rate-limited');
  assert.equal(held.zeroStreak, 2);
  assert.equal(held.warn, true);
  assert.doesNotMatch(held.warning, /parsing dead/);
});

test('AH-2332 v0.3.21: exponential backoff ladder, restart cap, pacing, rate-limited dig stops', () => {
  assert.equal(P.RATE_LIMIT_BACKOFF_BASE_MS, 15000);
  assert.equal(P.rateLimitBackoffMs(0), 0);
  assert.equal(P.rateLimitBackoffMs(1), 15000);
  assert.equal(P.rateLimitBackoffMs(2), 30000);
  assert.equal(P.rateLimitBackoffMs(3), 60000);
  assert.equal(P.rateLimitBackoffMs(4), 120000);
  assert.equal(P.rateLimitBackoffMs(5), 240000);
  assert.equal(P.rateLimitBackoffMs(6), P.RATE_LIMIT_BACKOFF_CAP_MS, 'capped at 5 minutes');
  assert.equal(P.rateLimitBackoffMs(99), P.RATE_LIMIT_BACKOFF_CAP_MS);

  const base = { outcome: 'no-more', deadlineMs: 100000, nowMs: 40000 };
  assert.equal(P.BACKFILL_MAX_RESTARTS, 2);
  assert.equal(P.shouldRestartBackfill({ ...base, restartCount: 0 }), true);
  assert.equal(P.shouldRestartBackfill({ ...base, restartCount: 1 }), true);
  assert.equal(P.shouldRestartBackfill({ ...base, restartCount: 2 }), false, 'restart cap reached: the loop stops (v0.3.20 live log showed six)');
  assert.equal(P.shouldRestartBackfill({ ...base, restartCount: 6 }), false);
  assert.equal(P.shouldRestartBackfill({ ...base, restartCount: 0, rateLimited: true }), false, 'never restart into a 429 backoff');
  assert.equal(P.shouldRestartBackfill({ ...base, outcome: 'rate-limited' }), false, 'a rate-limited finish never restarts');

  assert.equal(P.CURSOR_DIG_PACE_MS, 1500);
  assert.equal(P.cursorPacingDelayMs({ lastFetchAtMs: 0, nowMs: 5000 }), 0, 'first page unfenced');
  assert.equal(P.cursorPacingDelayMs({ lastFetchAtMs: 10000, nowMs: 11000 }), 500, 'second page waits out the spacing');
  assert.equal(P.cursorPacingDelayMs({ lastFetchAtMs: 10000, nowMs: 11500 }), 0);
  assert.equal(P.cursorPacingDelayMs({}), 0);

  const stepBase = { newCount: 0, activeMs: 0, nowMs: 1000, deadlineMs: 0, boundaryHit: false, noProgressSteps: 0, userScrolled: false, navigating: false, paused: false, typing: false, composerOpen: false };
  assert.deepEqual(P.decideBackfillStep({ ...stepBase, rateLimited: true }), { action: 'finish', outcome: 'rate-limited', newCount: 0 },
    'scroll dig stops on 429 instead of scrolling the refusal');
  assert.equal(P.formatBackfillLabel({ status: 'done', outcome: 'rate-limited', newCount: 4 }), '4 new, rate-limited (backed off)');
  assert.equal(P.evaluateBackfillHealth({ zeroStreak: 3, outcome: 'rate-limited', newCount: 0, hadSnapshot: true, paused: false }).zeroStreak, 0,
    'a rate-limited visit is not layout-change evidence');
  assert.equal(P.evaluateDeadScrollHealth({ deadStreak: 3, outcome: 'rate-limited', stepsDone: 5, scrollMovedSteps: 0, hadSnapshot: true, paused: false }).deadStreak, 3,
    'a rate-limited visit proves nothing about the scroll path');

  const curBase = { paused: false, nowMs: 1000, deadlineMs: 0, gapHit: false, newCount: 0, pagesFetched: 0, failures: 0, cursor: 'c1', prevCursor: null };
  assert.deepEqual(P.cursorDigDecision({ ...curBase, rateLimited: true }), { action: 'stop', reason: 'rate-limited' },
    'cursor dig stops on 429 with no scroll fallback');
  assert.deepEqual(P.evaluateReloadGate({ autoRefreshOn: true, paused: false, stopped: false, typing: false, composerOpen: false, backfillRunning: false, rateLimitedUntilMs: 20000, nowMs: 10000 }),
    { allow: false, reason: 'rate-limited backoff' }, 'rotation defers behind the backoff horizon');
  assert.equal(P.evaluateReloadGate({ autoRefreshOn: true, paused: false, stopped: false, typing: false, composerOpen: false, backfillRunning: false, rateLimitedUntilMs: 20000, nowMs: 25000 }).allow, true,
    'rotation resumes once the backoff horizon passes');
});

test('AH-2332 v0.3.21: X error-state detection and backed-off recovery decision', () => {
  assert.equal(P.isTimelineErrorText('Something went wrong. Try reloading.'), true);
  assert.equal(P.isTimelineErrorText('prefix Something went wrong. Try reloading. suffix'), true);
  assert.equal(P.isTimelineErrorText('Something went wrong.'), false, 'both halves of the X error text are required');
  assert.equal(P.isTimelineErrorText('Try reloading the page'), false);
  assert.equal(P.isTimelineErrorText(''), false);
  assert.equal(P.isTimelineErrorText(null), false);

  assert.deepEqual(P.errorRecoveryDecision({ attempts: 0, lastAttemptAtMs: 0, nowMs: 1000, hasRetry: true }),
    { action: 'click-retry', waitMs: 0 }, 'first sighting clicks Retry');
  assert.deepEqual(P.errorRecoveryDecision({ attempts: 0, lastAttemptAtMs: 0, nowMs: 1000, hasRetry: false }),
    { action: 'reload', waitMs: 0 }, 'no Retry control: reload immediately');
  assert.deepEqual(P.errorRecoveryDecision({ attempts: 1, lastAttemptAtMs: 10000, nowMs: 15000, hasRetry: true }),
    { action: 'wait', waitMs: 10000 }, 'second attempt waits out the 15s rung');
  assert.deepEqual(P.errorRecoveryDecision({ attempts: 1, lastAttemptAtMs: 10000, nowMs: 30000, hasRetry: true }),
    { action: 'reload', waitMs: 0 }, 'after the wait, reload (Retry already tried)');
  assert.deepEqual(P.errorRecoveryDecision({ attempts: 2, lastAttemptAtMs: 10000, nowMs: 20000, hasRetry: false }),
    { action: 'wait', waitMs: 20000 }, 'ladder doubles: 30s rung after attempt 2');
});

test('AH-2332 v0.3.21: rate-limit diagnostics ride visit diagnostics; panel line names the stage immediately', () => {
  const d = P.buildVisitDiagnostics({
    graphql: {
      rateLimited: 3, lastHttpStatus: 429, lastGraphqlErrors: ['Rate limit exceeded'],
      rateLimitedAtMs: 1760000000000, tweets: 0, responses: 3
    }
  });
  assert.equal(d.graphql.rateLimited, 3);
  assert.equal(d.graphql.lastHttpStatus, 429);
  assert.deepEqual(d.graphql.lastGraphqlErrors, ['Rate limit exceeded']);
  assert.equal(d.graphql.rateLimitedAtISO, new Date(1760000000000).toISOString());

  const empty = P.buildVisitDiagnostics({});
  assert.equal(empty.graphql.rateLimited, 0);
  assert.equal(empty.graphql.lastHttpStatus, null);
  assert.equal(empty.graphql.lastGraphqlErrors, null);
  assert.equal(empty.graphql.rateLimitedAtISO, null);

  assert.equal(P.rateLimitWarningText({ rateLimitedCount: 0 }), '');
  const line = P.rateLimitWarningText({ rateLimitedCount: 2, backedOffUntilISO: '2026-12-18T23:50:00.000Z' });
  assert.match(line, /X rate-limited this load \(HTTP 429 x2\)/);
  assert.match(line, /until 2026-12-18T23:50:00\.000Z/);
  assert.doesNotMatch(line, /parsing dead/);
  assert.deepEqual(P.buildPanelWarnings({ rateLimitWarning: line }), [line], 'panel warnings carry the immediate rate-limit line');
});

test('AH-2332 v0.3.21 wiring: status through both hooks, dig stops/pacing, recovery, rotation gate, exports', () => {
  const hookSrc = P.buildPageHookSource();
  assert.match(hookSrc, /status: Math\.floor\(Number\(status\)\)/, 'page hook emits the HTTP status');
  assert.match(hookSrc, /resp\.status/, 'page-hook fetch wrapper reads resp.status');
  assert.match(hookSrc, /xhr\.status/, 'page-hook XHR wrapper reads xhr.status');
  assert.match(src, /handleTimelineText\(t, url, respStatus\)/, 'direct fetch patch passes resp.status through');
  assert.match(src, /handleTimelineText\(xhr\.responseText, xhr\.__xfcUrl, xhr\.status\)/, 'direct XHR patch passes xhr.status through');
  assert.match(src, /handleTimelineText\(detail\.text, detail\.url, detail\.status\)/, 'page-hook listener forwards detail.status');
  assert.match(src, /function noteRateLimitSignal\(status, payload\)/, 'rate-limit signal bookkeeping present');
  assert.match(src, /noteRateLimitSignal\(status, json\)/, 'parsed payloads noted before parse-stage counting');
  assert.match(src, /rateLimitedThisLoad: state\.graphqlStats\.rateLimited/, 'reload health evaluation feeds the rate-limit count');
  assert.match(src, /rateLimited: state\.graphqlStats\.rateLimited, lastHttpStatus:/, 'Download JSON exports the 429 evidence');
  assert.match(src, /restartCount: bf\.restartCount \|\| 0/, 'finishBackfill enforces the restart cap');
  assert.match(src, /bf\.restartCount = \(bf\.restartCount \|\| 0\) \+ 1;/, 'restarts counted per visit');
  assert.match(src, /rateLimited: isRateLimitedNow\(\),/, 'dig decisions see the backoff horizon');
  assert.match(src, /cursorPacingDelayMs\(\{ lastFetchAtMs: lastFetchAtMs, nowMs: Date\.now\(\) \}\)/, 'cursor pages paced');
  assert.match(src, /endCursorDig\('rate-limited'\)/, 'cursor dig ends on 429');
  assert.match(src, /finishBackfill\('rate-limited'\)/, 'rate-limited finishes the visit (no scroll fallback)');
  assert.match(src, /function maybeRecoverTimelineError\(\)/, 'error-state recovery present');
  assert.ok(src.indexOf('maybeRecoverTimelineError()') < src.indexOf('function maybeRecoverTimelineError()') || src.match(/maybeRecoverTimelineError\(\)/g).length >= 3,
    'recovery wired into tick paths, not just defined');
  assert.match(src, /rateLimitedUntilMs: state\.rateLimitedUntilMs/, 'reload gate receives the backoff horizon');
  assert.match(src, /rateLimitWarning: rateLimitWarningText\(/, 'panel shows the immediate rate-limit line');
  assert.match(src, /'rate-limited'\) \? savedGqlStage/, 'persisted rate-limited stage survives reload');
});

// --- AH-2328 iteration 6 (v0.3.22): persisted ladder + paced failures ---

test('AH-2328 v0.3.22: ladder reset only on a successful search-timeline response', () => {
  const ok = { limited: false, timelineFound: true };
  assert.equal(P.rateLimitSuccessResetsBackoff({ ...ok, status: 200 }), true, 'HTTP 200 search timeline resets');
  assert.equal(P.rateLimitSuccessResetsBackoff({ ...ok, status: 201 }), true);
  assert.equal(P.rateLimitSuccessResetsBackoff({ ...ok, status: 0 }), true, 'no-status paths (SSR/legacy) reset on a found timeline');
  assert.equal(P.rateLimitSuccessResetsBackoff(ok), true, 'missing status counts as unknown, still resets');
  assert.equal(P.rateLimitSuccessResetsBackoff({ ...ok, status: 429 }), false, 'a refusal never resets');
  assert.equal(P.rateLimitSuccessResetsBackoff({ ...ok, status: 500 }), false, 'server errors do not prove the bucket cleared');
  assert.equal(P.rateLimitSuccessResetsBackoff({ ...ok, status: 404 }), false);
  assert.equal(P.rateLimitSuccessResetsBackoff({ limited: true, timelineFound: true, status: 200 }), false, 'limited beats timelineFound');
  assert.equal(P.rateLimitSuccessResetsBackoff({ limited: false, timelineFound: false, status: 200 }), false,
    'non-search GraphQL successes do not reset (DOM capture likewise never reaches this helper)');
  assert.equal(P.rateLimitSuccessResetsBackoff({}), false);
  assert.equal(P.rateLimitSuccessResetsBackoff(), false);
  assert.equal(P.rateLimitSuccessResetsBackoff(null), false);
});

test('AH-2328 v0.3.22: diagnostics carry the persisted consecutive rung; absent counts as 0', () => {
  const d = P.buildVisitDiagnostics({ graphql: { rateLimited: 1, rateLimitConsecutive: 4, tweets: 0 } });
  assert.equal(d.graphql.rateLimited, 1, 'per-load count unchanged');
  assert.equal(d.graphql.rateLimitConsecutive, 4, 'persisted rung rides server-visible diagnostics');
  const empty = P.buildVisitDiagnostics({});
  assert.equal(empty.graphql.rateLimitConsecutive, 0);
  const neg = P.buildVisitDiagnostics({ graphql: { rateLimitConsecutive: -3 } });
  assert.equal(neg.graphql.rateLimitConsecutive, 0, 'negative rung clamped');
});

test('AH-2328 v0.3.22 wiring: persisted consecutive ladder, search-success reset, paced cursor failures', () => {
  assert.match(src, /rateLimitConsecutive: 0,/, 'state carries the persisted rung');
  assert.match(src, /gmGet\('rateLimitConsecutive', 0\)/, 'rung restored across reloads');
  assert.match(src, /state\.rateLimitConsecutive = \(Math\.floor\(Number\(state\.rateLimitConsecutive\)\) \|\| 0\) \+ 1;/,
    'each 429 increments the persisted rung');
  assert.match(src, /gmSet\('rateLimitConsecutive', state\.rateLimitConsecutive\)/, 'rung persisted on every 429');
  assert.match(src, /rateLimitBackoffMs\(state\.rateLimitConsecutive\)/, 'ladder delay reads the persisted rung, not the per-load count');
  assert.doesNotMatch(src, /rateLimitBackoffMs\(state\.graphqlStats\.rateLimited\)/, 'per-load counting is gone (it collapsed the ladder per reload)');
  assert.match(src, /function resetRateLimitBackoff\(\)/, 'reset helper present');
  assert.match(src, /rateLimitSuccessResetsBackoff\(\{ limited: limitedNow, timelineFound: parsed\.timelineFound, status: status \}\)/,
    'handleTimelineJson resets only via the pure success predicate');
  assert.match(src, /graphql: Object\.assign\(\{\}, state\.graphqlStats, \{ rateLimitConsecutive:/,
    'visit diagnostics thread the persisted rung (state, not stats)');
  assert.match(src, /rateLimitConsecutive: state\.rateLimitConsecutive \|\| 0, searchResponses:/, 'Download JSON exports the rung');
  assert.match(src, /rateLimitedCount: state\.rateLimitConsecutive \? state\.graphqlStats\.rateLimited : 0/,
    'panel rate-limit line clears with the ladder');
  assert.match(src, /handleTimelineText\(text, req\.url, lastRespStatus\)/, 'cursor pages carry url+status so successes reset the ladder');
  assert.match(src, /\.catch\(function \(\) \{[\s\S]*?cursorPacingDelayMs\(\{ lastFetchAtMs: lastFetchAtMs, nowMs: Date\.now\(\) \}\)/,
    'cursor failure retries are paced like successful pages');
});

// --- Panel health glance (AH-2355, v0.3.23): synthetic fixtures only. ---

test('AH-2355: capture freshness — 15 min window, never-captured is stale', () => {
  const now = 1000000000000;
  assert.equal(P.PANEL_STALE_MS, 15 * 60 * 1000);
  assert.equal(P.panelCaptureIsFresh(now, now - 1000), true);
  assert.equal(P.panelCaptureIsFresh(now, now - P.PANEL_STALE_MS), true, 'exactly one cycle old is still fresh');
  assert.equal(P.panelCaptureIsFresh(now, now - P.PANEL_STALE_MS - 1), false, 'older than one cycle is stale');
  assert.equal(P.panelCaptureIsFresh(now, null), false, 'never captured is not fresh');
  assert.equal(P.panelCaptureIsFresh(now, 0), false);
  assert.equal(P.panelCaptureIsFresh(0, now), false);
  assert.equal(P.panelCaptureIsFresh(now, now + 5000), true, 'clock skew ahead still counts fresh');
  assert.equal(P.panelCaptureIsFresh(now, now - 2000, 1000), false, 'custom window honored');
});

test('AH-2355: status dot — green fresh, amber warning/stale, red paused/stopped/unreachable', () => {
  const now = 1000000000000;
  const fresh = now - 60000;
  assert.equal(P.derivePanelStatus({ nowMs: now, lastCaptureAtMs: fresh }), 'green');
  assert.equal(P.derivePanelStatus({ nowMs: now, lastCaptureAtMs: fresh, hasWarning: true }), 'amber', 'warning active goes amber even when fresh');
  assert.equal(P.derivePanelStatus({ nowMs: now, lastCaptureAtMs: now - P.PANEL_STALE_MS - 1 }), 'amber', 'stale capture goes amber');
  assert.equal(P.derivePanelStatus({ nowMs: now, lastCaptureAtMs: null }), 'amber', 'never captured goes amber');
  assert.equal(P.derivePanelStatus({ nowMs: now, lastCaptureAtMs: fresh, paused: true }), 'red', 'paused is red');
  assert.equal(P.derivePanelStatus({ nowMs: now, lastCaptureAtMs: fresh, stopped: true }), 'red', 'stopped is red');
  assert.equal(P.derivePanelStatus({ nowMs: now, lastCaptureAtMs: fresh, collectorStatus: 'unreachable' }), 'red', 'unreachable collector is red');
  assert.equal(P.derivePanelStatus({ nowMs: now, lastCaptureAtMs: fresh, collectorStatus: 'paused' }), 'red');
  assert.equal(P.derivePanelStatus({ nowMs: now, lastCaptureAtMs: null, paused: true, hasWarning: true }), 'red', 'red outranks amber');
  assert.equal(P.derivePanelStatus({ nowMs: now, lastCaptureAtMs: fresh, collectorStatus: 'ok' }), 'green');
  assert.equal(P.derivePanelStatus({ nowMs: now, lastCaptureAtMs: fresh, collectorStatus: 'sending' }), 'green');
  assert.equal(P.derivePanelStatus({}), 'amber', 'missing state reads stale, never green');
});

test('AH-2355: summary line — healthy carries counts/time/chunk, never query text', () => {
  const at = new Date(2026, 11, 19, 11, 35).getTime();
  assert.equal(P.formatPanelSummary({ capturedCount: 102, lastCaptureAtMs: at, lastCaptureSource: 'dom', chunkLabel: '2/2' }),
    '102 captured, last 11:35 (dom), chunk 2/2');
  assert.equal(P.formatPanelSummary({ capturedCount: 0, lastCaptureAtMs: null, chunkLabel: '1/2' }),
    '0 captured, last -, chunk 1/2');
  assert.equal(P.formatPanelSummary({ capturedCount: 3, lastCaptureAtMs: at, chunkLabel: '-' }),
    '3 captured, last 11:35', 'no chunk segment without a chunk');
  assert.equal(P.formatPanelSummary({ capturedCount: 3, lastCaptureAtMs: at, lastCaptureSource: 'graphql', chunkLabel: '1/1' }),
    '3 captured, last 11:35 (graphql), chunk 1/1');
  const healthy = P.formatPanelSummary({ capturedCount: 9, lastCaptureAtMs: at, lastCaptureSource: 'dom', chunkLabel: '2/3' });
  assert.doesNotMatch(healthy, /\$[A-Z]{2,}/, 'summary never carries query/ticker text');
  assert.equal(P.formatPanelClock(at), '11:35');
  assert.equal(P.formatPanelClock(new Date(2026, 0, 2, 3, 4).getTime()), '03:04', 'clock pads hours and minutes');
  assert.equal(P.formatPanelClock(null), '-');
  assert.equal(P.formatPanelClock(0), '-');
});

test('AH-2355: summary names the warning headline (and red conditions) instead', () => {
  const at = new Date(2026, 11, 19, 11, 35).getTime();
  const base = { capturedCount: 102, lastCaptureAtMs: at, lastCaptureSource: 'dom', chunkLabel: '2/2' };
  assert.equal(P.formatPanelSummary(Object.assign({}, base, {
    warnings: [P.graphqlHealthWarning(2, 'parsing')], graphqlStage: 'parsing'
  })), 'GraphQL parsing dead');
  assert.equal(P.formatPanelSummary(Object.assign({}, base, {
    warnings: [P.graphqlHealthWarning(3, 'interception')], graphqlStage: 'interception'
  })), 'GraphQL interception dead');
  assert.equal(P.formatPanelSummary(Object.assign({}, base, {
    warnings: [P.graphqlHealthWarning(2, 'delivery')], graphqlStage: 'delivery'
  })), 'GraphQL delivery dead');
  assert.equal(P.formatPanelSummary(Object.assign({}, base, {
    warnings: [P.rateLimitWarningText({ rateLimitedCount: 2, backedOffUntilISO: '' })]
  })), 'GraphQL rate-limited');
  assert.equal(P.formatPanelSummary(Object.assign({}, base, {
    warnings: ['Rotation stuck on chunk 3/3, 2 refreshes on the same chunk'], graphqlStage: 'parsing'
  })), 'Rotation stuck', 'stage never relabels a non-GraphQL warning');
  assert.equal(P.formatPanelSummary(Object.assign({}, base, { paused: true, warnings: ['Rotation stuck on chunk 3/3, 2 refreshes on the same chunk'] })),
    'Paused', 'red condition names itself ahead of any warning');
  assert.equal(P.formatPanelSummary(Object.assign({}, base, { stopped: true })), 'Auto-refresh stopped');
  assert.equal(P.formatPanelSummary(Object.assign({}, base, { collectorStatus: 'unreachable' })), 'Collector unreachable');
  assert.equal(P.panelWarningHeadline(''), '');
  assert.equal(P.panelWarningHeadline(P.captureHealthWarning(2)), 'No captures');
  assert.equal(P.panelWarningHeadline(P.deadScrollWarning(2)), 'Backfill scroll dead');
  assert.equal(P.panelWarningHeadline(P.backfillHealthWarning(2)), 'Backfill found nothing');
  assert.equal(P.panelWarningHeadline('Update available: v0.4.0 (running v0.3.26)'), 'Update available');
});

test('AH-2355 wiring: dot+summary on the panel, warning first, Details persisted, no query clutter by default', () => {
  // Minimized bar: dot and summary live on the panel, outside the
  // collapsible body, so health shows without expanding.
  assert.match(src, /\.xfc-statusdot\{/);
  assert.match(src, /panel\.appendChild\(summaryEl\)/);
  assert.ok(src.indexOf("summaryEl.className = 'xfc-summary'") < src.indexOf('panel.appendChild(body)'),
    'summary is created on the panel before the collapsible body');
  assert.match(src, /derivePanelStatus\(\{/);
  assert.match(src, /formatPanelSummary\(\{/);
  // Expanded order: warning banner creation precedes health rows,
  // which precede the controls; demoted rows live in detailsWrap.
  assert.ok(src.indexOf("warningsEl.className = 'xfc-warnings'") < src.indexOf("'Last capture', 'last'"),
    'warning banner is built before the health row');
  assert.ok(src.indexOf("'Last capture', 'last'") < src.indexOf('addRow(pair, detailsWrap)'),
    'health rows are built before the demoted details rows');
  assert.match(src, /\[\['Last capture', 'last'\], \['Captured', 'captured'\], \['Sent', 'sent'\]\]/, 'health row kept');
  assert.match(src, /\[\['Chunk', 'chunk'\], \['Backfill', 'backfill'\], \['Next refresh', 'nextRefresh'\]\]/, 'cycle row kept');
  const defBlock = src.slice(src.indexOf("[['Last capture', 'last']"), src.indexOf('var detailsWrap'));
  assert.doesNotMatch(defBlock, /'query'|'serverQuery'|'queriesSource'/, 'default expanded view carries no query text (AH-2355)');
  assert.match(src, /r\.chunk\.title = matchState\.chunkLabel/, 'cycle row title carries no query text');
  assert.doesNotMatch(src, /r\.chunk\.title = matchState\.queryLabel/);
  // Details toggle persists across reloads and drives wrap+notes.
  assert.match(src, /detailsOpen: gmGet\('detailsOpen', false\)/, 'toggle state restored on load');
  assert.match(src, /gmSet\('detailsOpen', open\)/, 'toggle state persisted on switch');
  assert.match(src, /detailsWrap\.style\.display = open \? 'block' : 'none'/);
  assert.match(src, /makeEl\('button', 'Details'\)/);
  // Download JSON and Settings stay visible (util row on the body,
  // never inside the details wrap); export counters untouched.
  assert.match(src, /body\.appendChild\(util\)/);
  assert.doesNotMatch(src, /detailsWrap\.appendChild\(util\)/);
  assert.match(src, /timerDiagnostics: \{ lastTickAtISO:/, 'Download JSON keeps timer counters');
  assert.match(src, /graphqlDiagnostics: \{ responses: state\.graphqlStats\.responses/, 'Download JSON keeps GraphQL counters');
  assert.match(src, /backfillDiagnostics: \{ zeroStreak:/, 'Download JSON keeps backfill counters');
});

test('AH-2524: backfill warnings GraphQL-aware — healthy GraphQL green, DOM-only amber, stale GraphQL warns again', () => {
  const now = 1000000000000;
  const recent = now - 60000;
  const stale = now - P.BACKFILL_GRAPHQL_RECENT_MS - 1;
  const healthyGql = { freshGraphqlThisLoad: 1, graphqlTweetsThisLoad: 20, lastGraphqlAtMs: recent, nowMs: now };
  const domOnly = { freshGraphqlThisLoad: 0, graphqlTweetsThisLoad: 0, lastGraphqlAtMs: recent, nowMs: now };
  const staleGql = { freshGraphqlThisLoad: 1, graphqlTweetsThisLoad: 20, lastGraphqlAtMs: stale, nowMs: now };
  // Predicate: delivered recently means tweets reached the queue or
  // the parser this load, within one rotation cycle of the finish.
  assert.equal(P.BACKFILL_GRAPHQL_RECENT_MS, 15 * 60 * 1000, 'one rotation cycle');
  assert.equal(P.graphqlDeliveredRecently(healthyGql), true);
  assert.equal(P.graphqlDeliveredRecently({ graphqlTweetsThisLoad: 20, lastGraphqlAtMs: recent, nowMs: now }), true,
    'parsed GraphQL tweets prove delivery even when DOM won the dedupe race');
  assert.equal(P.graphqlDeliveredRecently({ freshGraphqlThisLoad: 1, lastGraphqlAtMs: now - P.BACKFILL_GRAPHQL_RECENT_MS, nowMs: now }), true,
    'exactly one cycle old is still recent');
  assert.equal(P.graphqlDeliveredRecently({ freshGraphqlThisLoad: 1 }), true, 'delivered this load with no timing pair is recent');
  assert.equal(P.graphqlDeliveredRecently(domOnly), false, 'DOM-only: a recent response that delivered nothing is not delivery');
  assert.equal(P.graphqlDeliveredRecently(staleGql), false, 'stale GraphQL: last response older than one cycle');
  assert.equal(P.graphqlBackfillHealthy(Object.assign({ outcome: 'gap-closed' }, healthyGql)), true);
  assert.equal(P.graphqlBackfillHealthy(Object.assign({ outcome: 'no-more' }, healthyGql)), true,
    'end of timeline with nothing new counts as closed under working GraphQL (19 Dec live shape)');
  assert.equal(P.graphqlBackfillHealthy(Object.assign({ outcome: 'capped-time' }, healthyGql)), false,
    'capped finishes never count as closed');
  assert.equal(P.graphqlBackfillHealthy(Object.assign({ outcome: 'gap-closed' }, domOnly)), false);
  assert.equal(P.graphqlBackfillHealthy(Object.assign({ outcome: 'gap-closed' }, staleGql)), false);
  // Healthy GraphQL (live evidence: both streaks persisted at 39):
  // neither counter counts the visit; both reset, banner empty,
  // dot green, summary carries the healthy capture line.
  const at = new Date(now - 60000).getTime();
  const hb = P.evaluateBackfillHealth(Object.assign({
    zeroStreak: 39, outcome: 'no-more', newCount: 0, hadSnapshot: true
  }, healthyGql));
  assert.deepEqual(hb, { zeroStreak: 0, warn: false, warning: '' }, 'healthy GraphQL end-of-timeline resets the backfill counter');
  const hd = P.evaluateDeadScrollHealth(Object.assign({
    deadStreak: 39, outcome: 'gap-closed', stepsDone: 0, scrollMovedSteps: 0,
    closeAnchored: false, initialFreshCount: 9, hadSnapshot: true
  }, healthyGql));
  assert.deepEqual(hd, { deadStreak: 0, warn: false, warning: '' },
    'healthy GraphQL no-scroll shortcut close resets the dead-scroll counter (the AH-2324 pattern under DOM-only)');
  const hd2 = P.evaluateDeadScrollHealth(Object.assign({
    deadStreak: 39, outcome: 'no-more', stepsDone: 12, scrollMovedSteps: 0,
    closeAnchored: false, initialFreshCount: 0, hadSnapshot: true
  }, healthyGql));
  assert.equal(hd2.deadStreak, 0, 'healthy GraphQL motionless finish also resets');
  const healthyWarnings = P.buildPanelWarnings({
    backfillWarning: P.backfillHealthWarning(hb.zeroStreak),
    deadScrollWarning: P.deadScrollWarning(hd.deadStreak)
  });
  assert.deepEqual(healthyWarnings, [], 'no warning banner under healthy GraphQL');
  assert.equal(P.derivePanelStatus({
    nowMs: now, lastCaptureAtMs: recent, hasWarning: healthyWarnings.length > 0
  }), 'green', 'status dot green for healthy GraphQL with closed gap');
  assert.equal(P.formatPanelSummary({
    capturedCount: 1, lastCaptureAtMs: at, lastCaptureSource: 'graphql', chunkLabel: '2/2', warnings: healthyWarnings
  }), '1 captured, last ' + P.formatPanelClock(at) + ' (graphql), chunk 2/2');
  // DOM-only with empty backfill: both counters count and warn.
  let b1 = P.evaluateBackfillHealth(Object.assign({
    zeroStreak: 0, outcome: 'no-more', newCount: 0, hadSnapshot: true
  }, domOnly));
  let b2 = P.evaluateBackfillHealth(Object.assign({
    zeroStreak: b1.zeroStreak, outcome: 'no-more', newCount: 0, hadSnapshot: true
  }, domOnly));
  assert.equal(b2.warn, true);
  assert.equal(b2.warning, 'Backfill found no new tweets in 2 visits, check X layout change');
  let d1 = P.evaluateDeadScrollHealth(Object.assign({
    deadStreak: 0, outcome: 'gap-closed', stepsDone: 0, scrollMovedSteps: 0,
    closeAnchored: false, initialFreshCount: 9, hadSnapshot: true
  }, domOnly));
  let d2 = P.evaluateDeadScrollHealth(Object.assign({
    deadStreak: d1.deadStreak, outcome: 'gap-closed', stepsDone: 0, scrollMovedSteps: 0,
    closeAnchored: false, initialFreshCount: 4, hadSnapshot: true
  }, domOnly));
  assert.equal(d2.warn, true);
  assert.equal(d2.warning, 'Backfill scroll never engaged in 2 visits, check X layout change');
  const domWarnings = P.buildPanelWarnings({
    backfillWarning: P.backfillHealthWarning(b2.zeroStreak),
    deadScrollWarning: P.deadScrollWarning(d2.deadStreak)
  });
  assert.deepEqual(domWarnings, [
    'Backfill found no new tweets in 2 visits, check X layout change',
    'Backfill scroll never engaged in 2 visits, check X layout change'
  ]);
  assert.equal(P.derivePanelStatus({
    nowMs: now, lastCaptureAtMs: recent, hasWarning: domWarnings.length > 0
  }), 'amber', 'status dot amber for DOM-only empty backfill even when capture is fresh');
  // Stale GraphQL: delivery this load but last response older than
  // one cycle — both warnings return and count again.
  const sb = P.evaluateBackfillHealth(Object.assign({
    zeroStreak: 1, outcome: 'no-more', newCount: 0, hadSnapshot: true
  }, staleGql));
  assert.equal(sb.zeroStreak, 2);
  assert.equal(sb.warning, 'Backfill found no new tweets in 2 visits, check X layout change', 'stale GraphQL warning returns');
  const sd = P.evaluateDeadScrollHealth(Object.assign({
    deadStreak: 1, outcome: 'gap-closed', stepsDone: 0, scrollMovedSteps: 0,
    closeAnchored: false, initialFreshCount: 9, hadSnapshot: true
  }, staleGql));
  assert.equal(sd.deadStreak, 2);
  assert.equal(sd.warning, 'Backfill scroll never engaged in 2 visits, check X layout change', 'stale GraphQL dead-scroll warning returns');
  assert.equal(P.derivePanelStatus({
    nowMs: now, lastCaptureAtMs: recent,
    hasWarning: P.buildPanelWarnings({
      backfillWarning: sb.warning, deadScrollWarning: sd.warning
    }).length > 0
  }), 'amber');
  // Paused visits still prove nothing, even with healthy GraphQL;
  // capped GraphQL finishes still count toward the backfill counter.
  assert.equal(P.evaluateBackfillHealth(Object.assign({
    zeroStreak: 2, outcome: 'no-more', newCount: 0, hadSnapshot: true, paused: true
  }, healthyGql)).zeroStreak, 2, 'paused keeps the streak untouched');
  assert.equal(P.evaluateDeadScrollHealth(Object.assign({
    deadStreak: 2, outcome: 'gap-closed', stepsDone: 0, scrollMovedSteps: 0,
    closeAnchored: false, initialFreshCount: 9, hadSnapshot: true, paused: true
  }, healthyGql)).deadStreak, 2, 'paused keeps the dead streak untouched');
  assert.equal(P.evaluateBackfillHealth(Object.assign({
    zeroStreak: 1, outcome: 'capped-time', newCount: 0, hadSnapshot: true
  }, healthyGql)).zeroStreak, 2, 'capped empty finish still counts under GraphQL');
  // Wiring: finish-time evidence from this load's GraphQL counters.
  assert.match(src, /freshGraphqlThisLoad: state\.capturedBySource\.graphql/, 'finish passes fresh GraphQL captures');
  assert.match(src, /graphqlTweetsThisLoad: state\.graphqlStats\.tweets/, 'finish passes parsed GraphQL tweets');
  assert.match(src, /lastGraphqlAtMs: state\.graphqlStats\.lastAtMs/, 'finish passes last GraphQL response time');
});

// --- Capture-health self-test (AH-2603): synthetic fixtures only. ---

function holeTweet(offsetSec, query, id, baseMs) {
  const ms = baseMs + offsetSec * 1000;
  return { id: String(id), query: query, createdAtISO: new Date(ms).toISOString(), capturedAtISO: new Date(ms).toISOString() };
}

test('AH-2603: threshold and causes are the reporting contract', () => {
  assert.equal(P.CAPTURE_HOLE_THRESHOLD_MS, 5 * 60 * 1000);
  assert.deepEqual(P.CAPTURE_HOLE_CAUSES, ['429', 'pagination', 'idle']);
});

test('AH-2603: continuous capture has no holes; sub-threshold gaps stay clean', () => {
  const base = Date.UTC(2026, 11, 17, 21, 0, 0);
  const continuous = [];
  for (let i = 0; i < 10; i++) continuous.push(holeTweet(i * 60, '$CBRS OR $NBIS', 9100 + i, base));
  assert.deepEqual(P.detectChunkHoles(continuous, {}), []);
  assert.deepEqual(P.detectChunkHoles([], {}), []);
  assert.deepEqual(P.detectChunkHoles(null, {}), []);
  const sub = [holeTweet(0, '$CBRS OR $NBIS', 9201, base), holeTweet(240, '$CBRS OR $NBIS', 9202, base), holeTweet(300, '$CBRS OR $NBIS', 9203, base)];
  assert.deepEqual(P.detectChunkHoles(sub, {}), [], '240s gap stays under the 300s threshold');
  const atThreshold = [holeTweet(0, '$CBRS OR $NBIS', 9204, base), holeTweet(300, '$CBRS OR $NBIS', 9205, base)];
  assert.equal(P.detectChunkHoles(atThreshold, {}).length, 1, 'exactly 300s is a hole (inclusive threshold)');
});

test('AH-2603: known 9-minute hole window is reported exactly', () => {
  // Historical shape: chunk-1 hole 2026-12-17 21:22:27Z -> 21:31:07Z
  // (520s, the ~9-minute window) surrounded by dense capture.
  const base = Date.UTC(2026, 11, 17, 21, 19, 27);
  const tweets = [
    holeTweet(0, '$CBRS OR $NBIS', 9301, base),
    holeTweet(60, '$CBRS OR $NBIS', 9302, base),
    holeTweet(120, '$CBRS OR $NBIS', 9303, base),
    holeTweet(180, '$CBRS OR $NBIS', 9304, base), // 21:22:27Z
    holeTweet(700, '$CBRS OR $NBIS', 9305, base), // 21:31:07Z
    holeTweet(760, '$CBRS OR $NBIS', 9306, base),
    holeTweet(820, '$CBRS OR $NBIS', 9307, base)
  ];
  const holes = P.detectChunkHoles(tweets, {});
  assert.equal(holes.length, 1);
  assert.equal(holes[0].chunkKey, 'CBRS+NBIS');
  assert.equal(holes[0].startISO, '2026-12-17T21:22:27.000Z');
  assert.equal(holes[0].endISO, '2026-12-17T21:31:07.000Z');
  assert.equal(holes[0].durationMs, 520000);
  assert.equal(holes[0].durationSec, 520);
  assert.equal(holes[0].beforeId, '9304');
  assert.equal(holes[0].afterId, '9305');
  const report = P.buildCaptureHealthReport({ tweets: tweets, nowMs: base });
  assert.equal(report.holeCount, 1);
  assert.equal(report.tweetCount, 7);
  assert.equal(report.chunkCount, 1);
  assert.equal(report.holes[0].startISO, '2026-12-17T21:22:27.000Z');
  assert.equal(report.holes[0].endISO, '2026-12-17T21:31:07.000Z');
  assert.match(P.formatCaptureHealthReport(report), /21:22:27/);
  assert.match(P.formatCaptureHealthReport(report), /21:31:07/);
  assert.match(P.formatCaptureHealthReport(report), /520s/);
});

test('AH-2603: 9-minute (540s) hole, per-chunk split, and multi-hole patterns', () => {
  const base = Date.UTC(2026, 11, 18, 10, 0, 0);
  const a = [0, 60, 120, 660, 720].map((s, i) => holeTweet(s, '$CBRS OR $NBIS', 9400 + i, base));
  const holesA = P.detectChunkHoles(a, {});
  assert.equal(holesA.length, 1);
  assert.equal(holesA[0].durationMs, 540000, '540s silence is the 9-minute hole');
  // Two chunks interleaved in one list stay separate: only chunk B holes.
  const mixed = a.concat([0, 60, 120, 180, 240, 300].map((s, i) => holeTweet(s, '$MU OR $NVDA', 9500 + i, base)));
  const mixedHoles = P.detectChunkHoles(mixed, {});
  assert.equal(mixedHoles.length, 1);
  assert.equal(mixedHoles[0].chunkKey, 'CBRS+NBIS');
  // Two holes in one chunk are both reported, oldest first.
  const two = [0, 60, 600, 660, 1300, 1360].map((s, i) => holeTweet(s, '$CBRS OR $NBIS', 9600 + i, base));
  const twoHoles = P.detectChunkHoles(two, {});
  assert.equal(twoHoles.length, 2);
  assert.ok(twoHoles[0].startMs < twoHoles[1].startMs);
  // Unsorted input and duplicate times do not create phantom holes.
  const shuffled = [two[3], two[0], two[5], two[1], two[4], two[2]];
  assert.equal(P.detectChunkHoles(shuffled, {}).length, 2);
  // Tweets without a parseable time never window (and never throw).
  const untimed = [{ id: '9701', query: '$CBRS OR $NBIS' }, holeTweet(0, '$CBRS OR $NBIS', 9702, base), holeTweet(60, '$CBRS OR $NBIS', 9703, base)];
  assert.deepEqual(P.detectChunkHoles(untimed, {}), []);
});

test('AH-2603: cause classification — 429 outranks pagination, pagination outranks idle', () => {
  assert.equal(P.classifyHoleCause({ rateLimited: 1 }).cause, '429');
  assert.equal(P.classifyHoleCause({ lastHttpStatus: 429 }).cause, '429');
  assert.equal(P.classifyHoleCause({ backfillOutcome: 'rate-limited' }).cause, '429');
  assert.equal(P.classifyHoleCause({ graphqlStage: 'rate-limited' }).cause, '429');
  assert.equal(P.classifyHoleCause({ lastGraphqlErrors: ['Rate limit exceeded'] }).cause, '429');
  assert.equal(P.classifyHoleCause({ rateLimited: 2, backfillOutcome: 'no-more', stepsDone: 5, scrollMovedSteps: 0 }).cause, '429',
    '429 outranks pagination evidence from the same window');
  assert.equal(P.classifyHoleCause({ backfillOutcome: 'no-more' }).cause, 'pagination');
  assert.equal(P.classifyHoleCause({ backfillOutcome: 'capped-tweets' }).cause, 'pagination');
  assert.equal(P.classifyHoleCause({ cursorStopReason: 'cursor-stalled' }).cause, 'pagination');
  assert.equal(P.classifyHoleCause({ cursorStopReason: 'failed', failures: 2 }).cause, 'pagination');
  assert.equal(P.classifyHoleCause({ stepsDone: 3, scrollMovedSteps: 0 }).cause, 'pagination', 'motionless scrolling is pagination');
  assert.equal(P.classifyHoleCause({ stepsDone: 3, scrollMovedSteps: 3 }).cause, 'idle', 'moving scroll with no failure evidence stays idle');
  assert.equal(P.classifyHoleCause({}).cause, 'idle');
  assert.equal(P.classifyHoleCause(null).cause, 'idle');
  assert.equal(P.classifyHoleCause({ backfillOutcome: 'gap-closed' }).cause, 'idle');
  // Per-chunk evidence: the same window classifies by its own chunk.
  const base = Date.UTC(2026, 11, 18, 12, 0, 0);
  const tweets = [0, 60, 700, 760].map((s, i) => holeTweet(s, '$CBRS OR $NBIS', 9800 + i, base))
    .concat([0, 60, 700, 760].map((s, i) => holeTweet(s, '$MU OR $NVDA', 9900 + i, base)));
  const holes = P.detectChunkHoles(tweets, { evidenceByChunk: { 'CBRS+NBIS': { rateLimited: 1 }, 'MU+NVDA': { backfillOutcome: 'no-more' } } });
  assert.equal(holes.length, 2);
  assert.equal(holes.find((h) => h.chunkKey === 'CBRS+NBIS').cause, '429');
  assert.equal(holes.find((h) => h.chunkKey === 'MU+NVDA').cause, 'pagination');
});

test('AH-2603: report aggregates chunks, causes, and health; format names every hole', () => {
  const base = Date.UTC(2026, 11, 18, 14, 0, 0);
  const tweets = [0, 60, 700, 760].map((s, i) => holeTweet(s, '$CBRS OR $NBIS', 9950 + i, base))
    .concat([0, 60, 120, 180].map((s, i) => holeTweet(s, '$MU OR $NVDA', 9960 + i, base)));
  const report = P.buildCaptureHealthReport({
    tweets: tweets, nowMs: base + 3600000,
    evidenceByChunk: { 'CBRS+NBIS': { rateLimited: 1 } }
  });
  assert.equal(report.thresholdMs, P.CAPTURE_HOLE_THRESHOLD_MS);
  assert.equal(report.tweetCount, 8);
  assert.equal(report.chunkCount, 2);
  assert.equal(report.holeCount, 1);
  assert.equal(report.actionableHoleCount, 1);
  assert.equal(report.healthy, false);
  assert.deepEqual(report.byCause, { '429': 1, pagination: 0, idle: 0 });
  const cbrs = report.chunks.find((c) => c.chunkKey === 'CBRS+NBIS');
  assert.equal(cbrs.tweetCount, 4);
  assert.equal(cbrs.holeCount, 1);
  assert.equal(cbrs.maxHoleMs, 640000);
  const text = P.formatCaptureHealthReport(report);
  assert.match(text, /1 hole\(s\)/);
  assert.match(text, /cause=429/);
  const idleReport = P.buildCaptureHealthReport({ tweets: tweets.slice(4), nowMs: base });
  assert.equal(idleReport.holeCount, 0);
  assert.equal(idleReport.healthy, true);
  assert.match(P.formatCaptureHealthReport(idleReport), /capture-health: ok/);
  const idleHole = P.buildCaptureHealthReport({ tweets: tweets.slice(0, 4), nowMs: base });
  assert.equal(idleHole.holes[0].cause, 'idle');
  assert.equal(idleHole.actionableHoleCount, 0);
  assert.equal(idleHole.healthy, true, 'idle-only holes are reported but not actionable');
});

test('AH-2603: self-test passes on synthetic patterns; wiring is reporting-only', () => {
  const self = P.runCaptureHealthSelfTest();
  assert.equal(self.passed, true, JSON.stringify(self.checks));
  assert.equal(self.total, 6);
  assert.equal(self.passedCount, 6);
  assert.deepEqual(self.checks.map((c) => c.name),
    ['continuous-no-hole', 'nine-minute-hole-window', 'sub-threshold-gap-clean', 'cause-429', 'cause-pagination', 'cause-idle']);
  // Reporting-only wiring: the export carries the report; no capture,
  // dig or rotation path calls the detector to change behaviour.
  assert.match(src, /captureHealth: buildCaptureHealthReport\(\{/, 'Download JSON carries the capture-health report');
  assert.match(src, /v0\.3\.24 \(AH-2603\)/, 'version note records the reporting-only change');
  const browser = src.slice(src.indexOf('// ================= BROWSER SECTION'));
  const healthCalls = browser.match(/buildCaptureHealthReport\(/g) || [];
  assert.equal(healthCalls.length, 1, 'detector runs only for the Download JSON report, never on a capture/dig/rotation path');
  assert.doesNotMatch(browser, /detectChunkHoles\(/, 'browser section never gates capture on hole detection');
});
