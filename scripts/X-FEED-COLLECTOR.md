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
- Shows a small panel (bottom right): query, watched yes/no, captured,
  sent, queued, last capture time and source, collector status, collector
  URL setting, Download JSON button, Pause/Resume.
- Works standalone with no collector: capture, panel and Download JSON all
  work when nothing is listening on the collector URL.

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

## Collector

Default: `http://127.0.0.1:8765/v1/x-feed` (local only). Change it in the
panel and press Save URL. The script POSTs JSON:

```json
{
  "source": "x-feed-collector",
  "version": "0.1.0",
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
  `localhost`, so it works from the x.com page. A collector on another
  host (for example a LAN IP) needs that host added as an `@connect` line
  in the script header first.
- There is no Varuna X search-feed ingest endpoint yet. Varuna has only
  single-tweet lookup `GET /v1/vendors/x/tweet/{id}` and the Clef-2 route
  `POST /v1/varuna/clef2/ask`. If a Varuna ingest route is wanted as the
  sink, that is a separate follow-up task; this prototype does not invent
  one.

## How capture works

Primary: the script wraps the page's own `fetch` and `XMLHttpRequest`
(via `unsafeWindow` — patching the Tampermonkey sandbox window would
never see the page's requests) at `document-start` and watches for the
X `SearchTimeline` GraphQL operation
(the request the search page itself makes). It clones the response, parses
the timeline JSON, and extracts tweets. It never replays the request and
never hardcodes the GraphQL queryId hash: X rotates that hash, so the
script matches whatever operation the page itself requested.

Response path: `data.search_by_raw_query.search_timeline.timeline.instructions[].entries[]`.
Tweet nesting handled: `content.itemContent.tweet_results.result.legacy`
(current), `.tweet.legacy` for quoted/retweet wrappers, and the older
`content.content.tweetResult.result.legacy`.

Fallback: every 10 seconds the script scans rendered
`article[data-testid="tweet"]` elements and extracts id, handle, text and
time from the DOM. Rows from this path are tagged `source: "dom"` and are
only added when the GraphQL path has not already seen the id. Counts are
null on DOM rows.

## Research notes: verified vs unverified

Verified from live public sources, Dec 2026:

- Operation name is `SearchTimeline`; URL shape is
  `https://x.com/i/api/graphql/{queryId}/SearchTimeline`.
- Response path above, and the three tweet nestings, appear across
  independent sources (TwittrAPI docs, hermes-agent x-cookie-api skill,
  x-relay engine research, xplore search.rs).
- The queryId hash rotates with X deploys: at least three different hashes
  were published in 2026 (`g7SDsWwiaaKtRjngIIq-mA`, `ML-n2SfAxx5S_9QMqNejbg`,
  `Yw6L66Pw54NHKuq4Dp7b4Q`). The script therefore never hardcodes one.
- Variables are `rawQuery`, `count`, `querySource`, `product`
  (`Latest` for `f=live`, `Top` for `f=top`).

Still unverified (no logged-in X session on this VM):

- The exact queryId hash live on 14 Dec 2026.
- Whether the current deploy calls SearchTimeline with GET or POST (sources
  disagree; the interceptor handles both because it matches the URL and,
  for POST, the body).
- Whether the current X markup still uses `article[data-testid="tweet"]`,
  `[data-testid="tweetText"]`, `[data-testid="User-Name"]` and `<time
  datetime>`. If X changed these, the DOM fallback finds nothing and the
  GraphQL path still carries the capture.
- End-to-end capture on a real search page. That is the manual test above.

## Known limits

- The tab must be open and logged in to X. No tab, no feed.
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

`node --test scripts/x-feed-collector.test.mjs` — 14 tests, synthetic
fixtures only (invented ids, handles and text). Covers GraphQL parsing
across all three nestings, cursor skipping, normalization, dedupe, queue
enqueue/ack, retry backoff, payload shape, query watching, malformed
payloads and the DOM fallback with stub elements.
