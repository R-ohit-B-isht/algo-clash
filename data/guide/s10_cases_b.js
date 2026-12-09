(function () {
  const U = ["u", "users", "users", 0, 2];
  const CS = "Case Studies";

  G("sd", CS, "video-platform", "Video upload and streaming", "From one uploaded file to smooth playback on any connection.", { mins: 10, level: "Advanced",
    learn: ["Resumable upload straight to object storage", "Transcoding as a parallel job graph", "Adaptive bitrate: segments, manifests and the CDN"],
    code: `
LADDER = [("240p", 400), ("480p", 1000), ("720p", 2500), ("1080p", 5000)]    # name, kbit/s
SEG = 4                                                                    # seconds per segment

def transcode_tasks(duration, chunk=60):
    """Split the source into chunks; each (chunk, rendition) is an independent task."""
    return [(start, name) for start in range(0, duration, chunk) for name, _ in LADDER]

tasks = transcode_tasks(600)
print(len(tasks), "tasks for a 10-minute video;", -(-len(tasks) // 16), "min wall time on 16 workers at 1 min each")

def pick(throughput_kbps, buffer_s):
    """Highest rendition that fits in 80% of measured throughput; drop to the lowest if the buffer is nearly empty."""
    if buffer_s < 5: return LADDER[0][0]
    ok = [name for name, rate in LADDER if rate <= 0.8 * throughput_kbps]
    return ok[-1] if ok else LADDER[0][0]

net = [6500, 6500, 2000, 900, 900, 3500, 7000]       # measured kbit/s while each segment downloads
buffer, played = 8, []
for kbps in net:
    q = pick(kbps, buffer); rate = dict(LADDER)[q]
    buffer += SEG - SEG * rate / kbps                # gained 4 s of video, spent download time
    played.append(q)
print(played)
print("storage per hour of video:", round(sum(r for _, r in LADDER) * 3600 / 8 / 1e6, 2), "GB")` }, [
    { t: "The brief", k: "Requirements", x: "Creators upload videos up to several GB; viewers watch on phones and TVs over anything from fibre to weak mobile data. 500 hours uploaded per minute, 1 billion views a day. Reads outnumber writes by thousands to one. Playback should start in under 2 seconds and not stall. A video may take minutes to become available after upload; that is acceptable.", s: { t: "bars", a: [1, 5000], labs: ["uploads", "views"], hi: [1], lab: "relative volume: the read path decides the design" }, st: [["Views", "≈ 12,000/s"], ["Egress", "tens of Gbit/s → CDN"]] },
    { t: "Upload", k: "Write path", x: "A 4 GB file must not pass through application servers. The client asks the API for an upload session and receives **signed URLs** for object storage, then uploads in parts (multipart) in parallel, retrying only failed parts, so a dropped connection resumes. When all parts land, storage emits an event and the API marks the video \"processing\". Metadata (title, owner, status) lives in a database; bytes never do.", s: { t: "sys", n: [["c", "client", "Creator", 0, 2], ["a", "server", "Upload API", 3, .4], ["d", "db", "Video\nmetadata", 6, .4], ["o", "store", "Raw uploads", 3, 3.8, { hi: 1 }], ["q", "queue", "uploaded", 6, 3.8]], e: [["c", "a", { bi: 1 }], ["a", "d"], ["c", "o", { lab: "parts, signed URL" }], ["o", "q"]], f: [["c", "a", "req"], ["a", "d", "write"], ["c", "o", "write"], ["o", "q", "ev"]] } },
    { t: "Transcoding", k: "Pipeline", x: "The source is one file in whatever format the camera made. Players need several **renditions** (240p to 1080p or 4K) in standard codecs. Encoding is CPU-heavy: about real time per rendition. So split the source into one-minute chunks at keyframes and treat each **(chunk, rendition)** as an independent task: a 10-minute video becomes 40 tasks that run in parallel on a worker pool, then a final step stitches the manifest. Thumbnails, captions and content checks are more tasks in the same graph.", hl: [1, 4, 5, 6, 8, 9], s: { t: "sys", n: [["q", "queue", "uploaded", 0, 2], ["s", "svc", "Splitter", 2.2, 2], ["t", "queue", "tasks ×40", 4.4, 2], ["w", "worker", "Encoders\nauto-scaled", 6.6, 2, { hi: 1 }], ["o", "store", "Segments", 8.8, 2]], e: [["q", "s"], ["s", "t"], ["t", "w"], ["w", "o"]], f: [["q", "s", "ev"], ["s", "t", "ev"], ["t", "w", "ev"], ["w", "o", "write"]] }, st: [["Serial", "≈ 40 min"], ["16 workers", "≈ 3 min", "ok"]] },
    { t: "Segments and manifests", k: "Format", x: "Each rendition is cut into **segments of a few seconds**, each an ordinary file. A **manifest** (a small text file: HLS or DASH) lists the renditions and the URL of every segment. Playback is then plain HTTP GETs of small static files, which is exactly what CDNs are good at. No streaming server holds a connection per viewer.", s: { t: "grid", g: [["1080p", "s1", "s2", "s3", "s4"], ["720p", "s1", "s2", "s3", "s4"], ["480p", "s1", "s2", "s3", "s4"], ["240p", "s1", "s2", "s3", "s4"]], cl: ["rendition", "0–4 s", "4–8 s", "8–12 s", "12–16 s"], c: { "0,1": "hi", "0,2": "hi", "1,3": "hi", "3,4": "hi" }, lab: "the player may take each segment from a different row" } },
    { t: "Adaptive bitrate", k: "Playback", x: "The **player** chooses, segment by segment. It measures how fast the last segment downloaded and how many seconds are buffered, then requests the highest rendition that fits in about 80% of the measured throughput. When the network drops it steps down instead of stalling; when it recovers it steps back up. Start low for a fast first frame.", hl: [11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23], s: [{ t: "bars", a: [6500, 6500, 2000, 900, 900, 3500, 7000], labs: ["1", "2", "3", "4", "5", "6", "7"], bad: [3, 4], lab: "network (kbit/s) per segment" }, { t: "arr", a: ["1080p", "1080p", "480p", "240p", "240p", "720p", "1080p"], hi: [2, 3, 4], idx: false, lab: "rendition chosen" }] },
    { t: "Delivery", k: "Scale", x: "Segments are immutable, so they cache forever. The CDN serves them from a location near the viewer; origin storage sees only cache misses. Views follow a steep popularity curve: a small share of videos gets most views. Push popular titles to edges ahead of demand, keep the long tail at the origin, and transcode rarely watched videos to fewer renditions. Private videos use signed URLs or signed cookies that the CDN verifies.", s: { t: "sys", n: [U, ["n", "cdn", "CDN edge", 2.6, 2, { badge: "hit 97%" }], ["o", "store", "Segments\norigin", 5.4, 2], ["a", "server", "Playback API", 2.6, 4.2], ["d", "db", "Metadata", 5.4, 4.2]], e: [["u", "n", { bi: 1 }], ["n", "o", { dash: 1 }], ["u", "a", { bi: 1 }], ["a", "d", { bi: 1 }]], f: [["u", "a", "req"], ["u", "n", "req"], ["n", "u", "res"], ["n", "o", "miss"]] } },
    { t: "Counts, failures and cost", k: "Details", x: "**View counts** are an event-counting problem: log play events, aggregate in a stream, show an approximate number. **A worker dies mid-encode**: the task's visibility timeout expires and another worker redoes it; output is written to a path derived from (video, chunk, rendition), so a repeat overwrites. **A bad upload** fails validation and the creator is told. **Cost** is dominated by storage and egress: the full ladder is about 4 GB per hour of video before replication.", hl: [24], s: { t: "grid", g: [["encoder crash", "retry task; deterministic output path"], ["duplicate upload", "content hash of the source"], ["origin outage", "CDN serves what is cached"], ["hot new video", "pre-warm edges"], ["view count", "event stream, approximate"]], cl: ["concern", "answer"] } },
    { t: "Recap", k: "Recap", x: "Upload direct to object storage in parts. Transcode as parallel chunk × rendition tasks. Serve short immutable segments through a CDN, and let the player adapt bitrate to the network. Metadata in a database, counts from an event stream.", n: ["say", "\"Playback is just static files behind a CDN; the hard, asynchronous part is the transcoding pipeline.\""], s: { t: "arr", a: ["multipart upload", "split", "encode ×N", "segments", "manifest", "CDN", "adaptive player"], ok: [0, 1, 2, 3, 4, 5, 6], idx: false } },
  ]);

  G("sd", CS, "web-crawler", "Web crawler", "Fetch billions of pages without visiting one twice or hammering any site.", { mins: 9, level: "Advanced",
    learn: ["The URL frontier: priority and politeness", "Deduplicating URLs and content", "Traps, freshness and failure"],
    code: `
import heapq, hashlib
from urllib.parse import urlsplit, urlunsplit

def normalise(url):
    u = urlsplit(url)
    path = u.path.rstrip("/") or "/"
    query = "&".join(sorted(q for q in u.query.split("&") if q and not q.startswith("utm_")))
    return urlunsplit((u.scheme.lower(), u.netloc.lower(), path, query, ""))     # drop the #fragment

class Frontier:
    def __init__(self, delay=2.0):
        self.delay, self.seen, self.queues, self.ready = delay, set(), {}, []    # ready: heap of (next_time, host)
    def add(self, url):
        url = normalise(url)
        if url in self.seen: return False
        self.seen.add(url); host = urlsplit(url).netloc
        if host not in self.queues:
            self.queues[host] = []; heapq.heappush(self.ready, (0.0, host))
        self.queues[host].append(url); return True
    def next(self, now):
        if not self.ready or self.ready[0][0] > now: return None                 # every host is cooling down
        _, host = heapq.heappop(self.ready)
        url = self.queues[host].pop(0)
        if self.queues[host]: heapq.heappush(self.ready, (now + self.delay, host))
        else: del self.queues[host]
        return url

f = Frontier()
for u in ["https://a.com/x", "https://A.com/x/", "https://a.com/x?utm_source=mail", "https://a.com/y#top", "https://b.org/"]:
    print(f.add(u), normalise(u))
print([f.next(0.0), f.next(0.1), f.next(0.2), f.next(2.1)])

def fingerprint(text): return hashlib.sha256(" ".join(text.split()).lower().encode()).hexdigest()[:12]
print(fingerprint("Hello   World") == fingerprint("hello world"))` }, [
    { t: "The brief", k: "Requirements", x: "Download the pages of the web to feed a search index. Target: 1 billion pages a month, about **400 pages per second**, average 100 KB each, so 100 TB a month. Rules: obey each site's robots.txt, never overload a site, avoid fetching the same page twice, re-fetch pages that change. The crawl must survive machine failures without starting over.", s: { t: "grid", g: [["pages / month", "1,000,000,000"], ["pages / second", "≈ 400"], ["storage / month", "≈ 100 TB"], ["distinct hosts", "≈ 100 million"]], c: { "1,1": "hi" } } },
    { t: "It is graph traversal", k: "Idea", x: "Pages are nodes, links are edges. Start from seed URLs, fetch a page, extract its links, add unseen ones to a queue, repeat: **breadth-first search** over a graph too big to hold in memory and that changes while you walk it. The simple loop breaks on three things: the \"visited\" set has billions of entries, the queue must persist, and BFS order would send thousands of consecutive requests to one site.", s: { t: "graph", n: { S: [0.6, 2.2], A: [2.2, 1], B: [2.2, 3.4], C: [3.9, 0.6], D: [3.9, 2.2], E: [3.9, 3.8], F: [5.6, 2.2] }, e: [["S", "A"], ["S", "B"], ["A", "C"], ["A", "D"], ["B", "D"], ["B", "E"], ["D", "F"]], dir: true, ok: ["S", "A", "B"], hi: ["C", "D", "E"], badge: { S: "seed", D: "seen once, linked twice" }, lab: "green: fetched · blue: in the frontier" } },
    { t: "The pipeline", k: "Design", x: "Split into stages joined by queues so each scales alone. The **frontier** hands out URLs. **Fetchers** resolve DNS (cached; it is otherwise the bottleneck), download with timeouts and a size cap. Raw pages go to object storage. **Parsers** extract links and text. New links pass through the **dedup** filter and back into the frontier. Fetching is I/O-bound: each fetcher runs thousands of concurrent connections.", s: { t: "sys", n: [["f", "queue", "URL frontier", 0, 2, { hi: 1 }], ["w", "worker", "Fetchers", 2.6, 2], ["x", "ext", "the web", 2.6, 0], ["o", "store", "Page store", 5.2, .4], ["p", "worker", "Parsers", 5.2, 2.4], ["s", "svc", "URL seen?", 5.2, 4.4], ["i", "queue", "to indexer", 7.8, 2.4]], e: [["f", "w"], ["w", "x", { bi: 1 }], ["w", "o"], ["w", "p"], ["p", "s"], ["s", "f", { lab: "new URLs" }], ["p", "i"]], f: [["f", "w", "ev"], ["w", "x", "req"], ["w", "o", "write"], ["w", "p", "ev"], ["p", "s", "ev"], ["s", "f", "ev"], ["p", "i", "ev"]] } },
    { t: "Politeness", k: "Frontier", x: "One connection per host at a time, with a delay between requests (from robots.txt's crawl-delay, or scaled to the site's response time). Implementation: a **queue per host** plus a heap of (next allowed time, host). A fetcher pops the host whose time has come, takes one URL, and pushes the host back with time + delay. Partition hosts across fetcher machines by hash of the hostname so one machine owns a host's rate limit.", hl: [11, 12, 20, 21, 22, 23, 24, 25, 26, 31], s: { t: "grid", g: [["a.com", "/x", "/y", "", "now"], ["b.org", "/", "", "", "now"], ["c.net", "/p1", "/p2", "/p3", "in 1.4 s"]], cl: ["host", "queued", "", "", "next allowed"], c: { "0,4": "ok", "1,4": "ok", "2,4": "hi" }, lab: "pick the host whose time has come, not the oldest URL" } },
    { t: "Priority and freshness", k: "Frontier", x: "Not all pages are worth the same. In front of the per-host queues sit **priority queues**: important pages (many inbound links, a trusted site) are chosen more often. **Re-crawl** is scheduled per page from how often it changed before: a news homepage every few minutes, an archived article every few months. Conditional requests (`If-Modified-Since`, ETag) make an unchanged page cost one small response.", s: { t: "bars", a: [5, 60, 1440, 43200], labs: ["news front", "forum", "blog", "archive"], lab: "minutes between re-crawls (log scale in spirit)", hi: [0] } },
    { t: "Seen it before?", k: "Dedup", x: "**URLs**: normalise first (lower-case host, drop fragment and tracking parameters, sort the query), then test membership. Ten billion URLs do not fit in a hash set in RAM; a **Bloom filter** in front of a disk-backed store answers most \"new?\" checks in memory. **Content**: different URLs often serve the same page. Hash the cleaned text for exact duplicates, and use SimHash (similar pages give hashes that differ in few bits) for near-duplicates.", hl: [4, 5, 6, 7, 8, 14, 15, 16, 33, 34], s: { t: "grid", g: [["https://a.com/x", "new"], ["https://A.com/x/", "same"], ["https://a.com/x?utm_source=mail", "same"], ["https://a.com/y#top", "new (as /y)"]], cl: ["link found", "after normalising"], c: { "0,1": "ok", "1,1": "soft", "2,1": "soft", "3,1": "ok" } } },
    { t: "Traps and failures", k: "Reliability", x: "**Spider traps**: calendars with infinite \"next month\" links, session ids in URLs. Cap depth and pages per host, and detect URL patterns that keep growing. **Slow or huge responses**: timeouts and a byte limit. **robots.txt**: fetch and cache per host, obey it. **A fetcher crashes**: its in-flight URLs were leased, not removed, and return to the frontier. **Frontier state** is checkpointed to disk so a restart resumes. JavaScript-rendered pages need a headless browser pool: far slower, used selectively.", s: { t: "grid", g: [["infinite calendar", "depth and per-host caps"], ["slow server", "timeout, back off the host"], ["fetcher crash", "leased URLs return"], ["duplicate content", "content fingerprint"], ["robots.txt disallow", "skip, cached per host"]], cl: ["problem", "answer"] } },
    { t: "Recap", k: "Recap", x: "BFS at web scale. A frontier that orders by priority and releases by per-host politeness. Normalised URLs, a Bloom filter for seen-checks, content fingerprints. Stages joined by queues; pages in object storage. Bounded everything, because the web is adversarial.", n: ["say", "\"The frontier is the interesting part: priority decides what is worth fetching, per-host queues decide when it is allowed.\""], s: { t: "arr", a: ["frontier", "fetch", "store", "parse", "dedupe", "enqueue"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "autocomplete", "Search autocomplete", "Ten suggestions in under 100 ms, on every keystroke.", { mins: 8, level: "Intermediate",
    learn: ["A trie with top-K cached at each node", "Building offline from query logs", "Client and edge tricks that remove most requests"],
    code: `
import heapq

class Node:
    __slots__ = ("kids", "top")
    def __init__(self): self.kids, self.top = {}, []

class Suggest:
    def __init__(self, k=3): self.root, self.k = Node(), k
    def build(self, counts):                       # counts: {query: how often it was searched}
        for q, c in counts.items():
            node = self.root
            for ch in q:
                node = node.kids.setdefault(ch, Node())
                node.top.append((c, q))            # every prefix node learns about this query
        self._trim(self.root)
    def _trim(self, node):
        node.top = [q for _, q in heapq.nlargest(self.k, node.top)]
        for kid in node.kids.values(): self._trim(kid)
    def lookup(self, prefix):                      # O(len(prefix)): no subtree walk at query time
        node = self.root
        for ch in prefix:
            node = node.kids.get(ch)
            if node is None: return []
        return node.top

logs = {"tree": 900, "trie": 400, "trip": 650, "triangle": 120, "try": 300, "two sum": 1500, "twitter": 800}
s = Suggest(); s.build(logs)
for p in ("t", "tr", "tri", "tw", "tx"): print(repr(p), s.lookup(p))` }, [
    { t: "The brief", k: "Requirements", x: "As the user types, show the 10 most popular completions of what they have typed. 5 billion searches a day, about 6 keystrokes each: a peak of several hundred thousand suggestion requests per second. **p99 under 100 ms** including the network, or the suggestions arrive after the next keystroke. Suggestions may lag real popularity by minutes to hours. It is a read-only, latency-critical service fed by an offline pipeline.", s: { t: "sys", n: [U, ["a", "server", "Suggest API", 3, 2], ["d", "db", "queries\ntable", 6, 2]], e: [["u", "a", { bi: 1, lab: "\"tr\"" }], ["a", "d", { bi: 1 }]], f: [["u", "a", "req"], ["a", "d", "req"], ["d", "a", "res"], ["a", "u", "res"]] }, st: [["Requests", "≈ 350,000/s peak"], ["Budget", "100 ms p99"]] },
    { t: "Why not a database query", k: "Rejected", x: "`SELECT query FROM searches WHERE query LIKE 'tr%' ORDER BY count DESC LIMIT 10`. The prefix can use an index, but \"t\" matches hundreds of millions of rows that must all be **sorted by count** to find ten. Short prefixes, the most common requests, are the most expensive. We need the answer for every prefix to be precomputed.", s: { t: "bars", a: [900, 120, 9, 1], labs: ["t", "tr", "tri", "trie"], bad: [0], lab: "rows matching the prefix (millions)" } },
    { t: "A trie", k: "Structure", x: "A trie stores strings character by character: each node is a prefix, each edge a letter. Walking from the root along \"t\", \"r\" reaches the node for \"tr\", and every query starting with \"tr\" is in the subtree below. Finding the node costs O(prefix length). Collecting and ranking the whole subtree is still the slow part.", hl: [3, 4, 5, 10, 11, 12, 13], s: { t: "tree", n: [["r", "·", null], ["t", "t", "r"], ["tr", "r", "t"], ["tw", "w", "t"], ["tre", "e", "tr"], ["tri", "i", "tr"], ["try", "y", "tr"], ["tree", "e", "tre"], ["trie", "e", "tri"], ["trip", "p", "tri"]], hi: ["tr"], ok: ["tre", "tri", "try", "tree", "trie", "trip"], lab: "prefix \"tr\": the answer is somewhere in the green subtree" } },
    { t: "Store the answer at each node", k: "Key idea", x: "At build time, attach to **every node the top K completions of its subtree**. A lookup is now: walk to the node, return its list. No traversal, no sorting. The cost moves to memory (K strings per node) and to the build, both of which happen offline.", hl: [14, 16, 17, 18, 19, 20, 21, 22, 23, 24], s: { t: "tree", n: [["r", "·", null], ["t", "t", "r"], ["tr", "r", "t"], ["tw", "w", "t"], ["tre", "e", "tr"], ["tri", "i", "tr"], ["try", "y", "tr"]], hi: ["tr"], badge: { t: "two sum · tree · twitter", tr: "tree · trip · trie", tw: "two sum · twitter", tri: "trip · trie · triangle" }, lab: "each node carries its own top 3" }, st: [["Lookup", "O(prefix length)", "ok"]] },
    { t: "Building it", k: "Pipeline", x: "Search logs flow into a log. A batch job (hourly or daily) counts queries over a recent window with time decay so new trends rise, removes offensive or private queries, and builds a new trie. The trie is serialised and shipped to the serving fleet, which loads it into memory and swaps atomically. Serving nodes are stateless replicas of the same read-only structure, so they scale by adding machines. For trends within minutes, a small real-time trie built from a stream is merged at query time.", s: { t: "sys", n: [["l", "queue", "search log", 0, 2], ["b", "worker", "Aggregate\n+ filter", 2.4, 2], ["t", "worker", "Trie builder", 4.8, 2], ["o", "store", "trie\nsnapshots", 7.2, 2], ["s", "server", "Suggest\nservers", 9.6, 2, { hi: 1 }]], e: [["l", "b"], ["b", "t"], ["t", "o"], ["o", "s"]], f: [["l", "b", "ev"], ["b", "t", "ev"], ["t", "o", "write"], ["o", "s", "rep"]] } },
    { t: "Fewer requests", k: "Latency", x: "The cheapest request is the one not sent. The client **debounces** (waits about 100 ms of no typing), **cancels** the previous in-flight request, and **caches** results per prefix so backspace is free. Responses for short prefixes are identical for everyone in a region, so the **CDN caches them** with a TTL of minutes: the top few thousand prefixes cover most traffic and never reach your servers.", s: { t: "sys", n: [U, ["n", "cdn", "CDN\nprefix cache", 2.6, 2, { badge: "hit 80%" }], ["s", "server", "Suggest\nservers", 5.4, 2], ["m", "cache", "trie in RAM", 8, 2]], e: [["u", "n", { bi: 1 }], ["n", "s", { dash: 1 }], ["s", "m", { bi: 1 }]], f: [["u", "n", "req"], ["n", "u", "res"], ["n", "s", "miss"], ["s", "m", "req"]] }, st: [["Reach servers", "≈ 20%"], ["Server time", "< 1 ms"]] },
    { t: "Scale and variations", k: "Extensions", x: "A trie too large for one machine is **sharded by prefix range** (a–f, g–m, …) with shard boundaries chosen from traffic, since \"s\" is far busier than \"x\". Typo tolerance: also look up prefixes within one edit, or index by phonetic key. Personalisation: merge the global list with a small per-user list of recent searches on the client. Multi-word matching (\"sum\" → \"two sum\") needs an inverted index on words instead of a pure prefix trie.", s: { t: "grid", g: [["size", "shard by prefix range"], ["typos", "edit distance 1 lookups"], ["personal", "merge with recent searches"], ["fresh trends", "small real-time trie"], ["mid-word match", "inverted index on tokens"]], cl: ["need", "approach"] } },
    { t: "Recap", k: "Recap", x: "Precompute top K per prefix in a trie, built offline from decayed query counts. Serve from memory on stateless replicas. Debounce on the client and cache short prefixes at the edge.", n: ["say", "\"Reads must be about a millisecond, so I do all ranking at build time and make a lookup a pointer walk.\""], s: { t: "arr", a: ["logs", "count + decay", "build trie", "top K per node", "ship", "serve from RAM"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "stock-exchange", "Stock exchange matching engine", "Match buyers and sellers in microseconds, in an order everyone can verify.", { mins: 10, level: "Advanced",
    learn: ["The order book and price-time priority", "Why the matcher is single-threaded", "Sequencing, replay and market data fan-out"],
    code: `
import heapq, itertools

class Book:
    def __init__(self):
        self.bids, self.asks, self.seq, self.trades = [], [], itertools.count(1), []
    def limit(self, side, price, qty, who):
        n = next(self.seq)                                   # arrival order: the tie-break
        book, other = (self.bids, self.asks) if side == "buy" else (self.asks, self.bids)
        crosses = (lambda best: best <= price) if side == "buy" else (lambda best: best >= price)
        while qty and other and crosses(abs(other[0][0])):
            key, oseq, oqty, owho = other[0]
            fill = min(qty, oqty); qty -= fill
            self.trades.append((abs(key), fill, who, owho))  # trade at the resting order's price
            if fill == oqty: heapq.heappop(other)
            else: heapq.heapreplace(other, (key, oseq, oqty - fill, owho))
        if qty:                                              # the remainder rests in the book
            heapq.heappush(book, (-price if side == "buy" else price, n, qty, who))
    def top(self):
        return (-self.bids[0][0] if self.bids else None, self.asks[0][0] if self.asks else None)

b = Book()
b.limit("sell", 101, 50, "S1"); b.limit("sell", 100, 30, "S2"); b.limit("sell", 100, 40, "S3")
b.limit("buy", 99, 60, "B1")
print("best bid/ask:", b.top())
b.limit("buy", 100, 50, "B2")              # takes all of S2 (earlier), then 20 of S3
print(b.trades)
print("best bid/ask:", b.top())
b.limit("buy", 102, 100, "B3")             # sweeps 100 then 101, rests 30 at 102
print(b.trades[2:], b.top())` }, [
    { t: "The brief", k: "Requirements", x: "Traders submit **limit orders**: buy up to a price, or sell down to a price. The exchange matches compatible orders, publishes trades and prices, and must be **fair and deterministic**: given the same orders in the same sequence, the same trades result, and anyone can audit it. Latency is measured in microseconds; a trade, once confirmed, is never lost. Throughput: hundreds of thousands of orders per second across thousands of symbols.", s: { t: "sys", n: [["t", "client", "Traders", 0, 2], ["g", "server", "Gateway", 2.6, 2], ["m", "svc", "Matching\nengine", 5.2, 2, { hi: 1 }], ["d", "queue", "Market data", 7.8, .6], ["c", "db", "Clearing", 7.8, 3.6]], e: [["t", "g", { bi: 1 }], ["g", "m", { bi: 1 }], ["m", "d"], ["m", "c"]], f: [["t", "g", "req"], ["g", "m", "req"], ["m", "d", "ev"], ["m", "c", "write"]] }, st: [["Latency", "tens of µs"], ["Fairness", "deterministic", "ok"]] },
    { t: "The order book", k: "Data structure", x: "Per symbol, two sorted sides. **Bids** (buys) ordered highest price first; **asks** (sells) lowest price first. Orders at the same price queue in arrival order. The gap between the best bid and best ask is the spread. A trade happens when a new order's price **crosses** the other side's best.", hl: [4, 5, 18, 19, 22, 23, 24], s: { t: "grid", g: [["", "", "101", "50"], ["", "", "100", "30 + 40"], ["60", "99", "", ""]], cl: ["bid qty", "bid", "ask", "ask qty"], c: { "1,2": "hi", "1,3": "hi", "2,0": "ok", "2,1": "ok" }, lab: "best bid 99 · best ask 100 · spread 1" } },
    { t: "Price-time priority", k: "Rule", x: "A buy at 100 for 50 arrives. It matches the **best price first** (asks at 100 before 101), and among orders at the same price, **the earliest first**: all 30 of S2, then 20 of S3's 40. The trade prints at the resting order's price. Whatever remains unmatched rests in the book. This rule is the exchange's contract: the same inputs always give the same trades.", hl: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 25, 26, 27], s: { t: "grid", g: [["S2", "100", "30", "filled 30"], ["S3", "100", "40", "filled 20, 20 left"], ["S1", "101", "50", "untouched"]], cl: ["resting sell", "price", "qty", "after buy 50 @ 100"], c: { "0,3": "ok", "1,3": "hi", "2,3": "soft" } }, st: [["Trades", "30 @ 100, 20 @ 100"], ["New best ask", "100 (20 left)"]] },
    { t: "One thread per book", k: "Design", x: "Matching for one symbol is **inherently sequential**: each order's outcome depends on every earlier one. Locks and multiple threads would add contention and make order ambiguous. So one thread owns a symbol's book, reads orders from a ring buffer, and processes them one at a time **in memory** with no I/O and no allocation. That reaches millions of orders per second per core. Scale by running different symbols on different cores and machines.", s: { t: "sys", n: [["g", "server", "Gateways", 0, 2], ["s", "svc", "Sequencer", 2.6, 2, { hi: 1 }], ["a", "worker", "AAPL book\ncore 1", 5.4, .4], ["b", "worker", "MSFT book\ncore 2", 5.4, 2], ["c", "worker", "TSLA book\ncore 3", 5.4, 3.6]], e: [["g", "s"], ["s", "a"], ["s", "b"], ["s", "c"]], f: [["g", "s", "req"], ["s", "a", "ev"], ["s", "b", "ev"], ["s", "c", "ev"]] }, st: [["Locks in the matcher", "0"]] },
    { t: "Sequence, log, replay", k: "Durability", x: "A **sequencer** stamps every incoming order with a global sequence number and appends it to a replicated log **before** the matcher sees it. The matcher is then a pure function of that log. Crash recovery: load the last snapshot of the book and replay the log from there. A **hot standby** consumes the same log and holds an identical book, ready to take over in milliseconds. No database is in the matching path; durability comes from the input log.", s: { t: "sys", n: [["s", "svc", "Sequencer", 0, 2], ["l", "queue", "order log\nreplicated", 2.8, 2, { hi: 1 }], ["p", "worker", "Primary\nmatcher", 5.8, .6], ["h", "worker", "Hot standby", 5.8, 3.6], ["o", "queue", "trades", 8.6, 2]], e: [["s", "l"], ["l", "p"], ["l", "h"], ["p", "o"], ["h", "o", { dash: 1 }]], f: [["s", "l", "write"], ["l", "p", "ev"], ["l", "h", "rep"], ["p", "o", "ev"]] }, st: [["Same log", "same book", "ok"]] },
    { t: "Before and after the match", k: "System", x: "**Gateways** authenticate, validate and run **pre-trade risk checks** (does this account have the funds or shares; is the order absurdly sized), so the matcher receives only valid orders. **Market data**: every book change is published as a sequenced feed; subscribers that miss a number ask for a replay or a snapshot. All subscribers must receive data at the same time, for fairness. **Clearing and settlement** consume the trade stream and move money and shares in a ledger, minutes to days later.", s: { t: "sys", n: [["t", "client", "Trader", 0, 2], ["g", "server", "Gateway\n+ risk", 2.4, 2], ["m", "svc", "Matcher", 4.8, 2], ["d", "queue", "Market data\nfeed", 7.2, .4], ["r", "worker", "Clearing", 7.2, 3.6], ["l", "db", "Ledger", 9.6, 3.6]], e: [["t", "g", { bi: 1 }], ["g", "m", { bi: 1 }], ["m", "d"], ["m", "r"], ["r", "l"], ["d", "t", { dash: 1 }]], f: [["t", "g", "req"], ["g", "m", "req"], ["m", "d", "ev"], ["m", "r", "ev"], ["r", "l", "write"]] } },
    { t: "Edge cases", k: "Details", x: "**Cancel and amend** are also sequenced messages; a cancel that arrives after the fill loses, and the log proves which came first. **Market orders** have no price limit and take whatever is there; exchanges cap how far they may sweep. **Circuit breakers** halt a symbol when price moves too far too fast. **Self-trade prevention** stops one firm matching itself. **Idempotency**: each order carries a client order id so a resend after a timeout is recognised.", s: { t: "grid", g: [["cancel vs fill race", "sequence number decides"], ["resend after timeout", "client order id"], ["runaway price", "circuit breaker halt"], ["matcher crash", "standby + log replay"], ["slow consumer", "gap detect, replay feed"]], cl: ["case", "answer"] } },
    { t: "Recap", k: "Recap", x: "Order book: two priority queues per symbol, price then time. A single-threaded in-memory matcher fed by a sequenced, replicated log. Determinism gives fairness, recovery and a hot standby from the same mechanism. Risk checks before, market data and clearing after.", n: ["say", "\"I make the matcher a deterministic state machine over a sequenced log; then replication and recovery are just replay.\""], s: { t: "arr", a: ["gateway + risk", "sequencer", "log", "matcher", "market data", "clearing"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "presence", "Online presence", "The green dot: who is online right now, for a hundred million users.", { mins: 7, level: "Intermediate",
    learn: ["Heartbeats with expiry instead of connect/disconnect events", "Fan-out only to those who are looking", "Trading accuracy for load"],
    code: `
class Presence:
    def __init__(self, ttl=30): self.ttl, self.last, self.subs = ttl, {}, {}
    def heartbeat(self, user, now):                 # SET presence:user 1 EX 30
        was = self.online(user, now)
        self.last[user] = now
        return [] if was else self.notify(user, "online")
    def online(self, user, now):
        return user in self.last and now - self.last[user] < self.ttl
    def subscribe(self, viewer, users):             # only what is on the viewer's screen
        for u in users: self.subs.setdefault(u, set()).add(viewer)
    def notify(self, user, state):
        return sorted((v, user, state) for v in self.subs.get(user, ()))
    def sweep(self, now):                           # expiry: no heartbeat within ttl
        gone = [u for u, t in self.last.items() if now - t >= self.ttl]
        out = []
        for u in gone: del self.last[u]; out += self.notify(u, "offline")
        return out

p = Presence()
p.subscribe("bo", ["ana", "cy"])
print(p.heartbeat("ana", 0))        # [('bo', 'ana', 'online')]
print(p.heartbeat("ana", 20))       # []   still online: nothing to announce
print(p.online("ana", 45))          # True  (last beat at 20)
print(p.sweep(51))                  # [('bo', 'ana', 'offline')]  ana's phone lost signal at 21` }, [
    { t: "The brief", k: "Requirements", x: "Show whether each contact is online, and \"last seen 5 minutes ago\". 100 million users connected at once. Status may be **10 to 30 seconds stale**; nobody notices. It must be cheap: presence is a decoration on a chat product, not the product. An occasional wrong dot is acceptable; a presence outage must never take chat down.", s: { t: "grid", g: [["ana", "● online"], ["bo", "○ last seen 5 min ago"], ["cy", "● online"]], cl: ["contact", "status"], c: { "0,1": "ok", "2,1": "ok", "1,1": "soft" } }, st: [["Connected", "100 M"], ["Staleness OK", "≈ 30 s"]] },
    { t: "Connect and disconnect events lie", k: "Problem", x: "The obvious design marks a user online when their socket opens and offline when it closes. But phones lose signal **without closing the socket**: the server finds out minutes later, if ever. A flaky connection flaps online/offline several times a minute and floods everyone watching. And a crashed gateway never sends its users' \"offline\" events at all.", s: { t: "sys", n: [["c", "client", "Phone\nin a tunnel", 0, 2, { down: 1 }], ["g", "server", "Gateway", 3.4, 2], ["p", "db", "ana = online", 6.8, 2, { badge: "wrong" }]], e: [["c", "g", { bad: 1, lab: "no close event" }], ["g", "p"]], f: [["c", "g", "bad"]] } },
    { t: "Heartbeat with expiry", k: "Design", x: "The client sends a tiny **heartbeat** every 10 seconds over its existing connection. The server writes `presence:ana` with a **TTL of 30 seconds**. Online means \"the key exists\". If heartbeats stop for any reason (signal, crash, battery) the key expires by itself: no event has to be delivered for the status to become correct. The same write stores a last-seen timestamp.", hl: [3, 4, 5, 6, 7, 8, 22, 23, 24], s: { t: "sys", n: [["c", "client", "Phone", 0, 2], ["g", "server", "Gateway", 3, 2], ["r", "cache", "presence:ana\nTTL 30 s", 6.2, 2, { hi: 1 }]], e: [["c", "g", { lab: "beat / 10 s" }], ["g", "r"]], f: [["c", "g", "hc"], ["g", "r", "write"]] }, st: [["Writes", "10 M/s"], ["Sharded by", "user id"]] },
    { t: "Do not broadcast", k: "Scale", x: "A user with 500 contacts going online would trigger 500 notifications; 100 million users cycling means billions. Instead, a client **subscribes only to the users currently on its screen** (the open chat, the visible part of the contact list) and unsubscribes when they scroll away. A status change is published on a per-user channel; only gateways with a subscribed viewer receive it. Everything else is fetched on demand when a screen opens.", hl: [9, 10, 11, 12, 20, 21], s: { t: "sys", n: [["r", "cache", "presence store", 0, 2], ["b", "queue", "channel: ana", 3, 2], ["g", "server", "Gateway 7", 6, .6], ["h", "server", "Gateway 9", 6, 3.6, { dim: 1 }], ["v", "client", "bo (has ana\non screen)", 9, .6]], e: [["r", "b"], ["b", "g"], ["g", "v"]], f: [["r", "b", "ev"], ["b", "g", "ev"], ["g", "v", "ev"]] }, st: [["Notified", "viewers only", "ok"]] },
    { t: "Smoothing", k: "Details", x: "**Flapping**: delay \"offline\" by a grace period; if a heartbeat returns within it, publish nothing. **Multiple devices**: a user is online if any device is; keep a small set of device ids per user, each with its own expiry. **Gateway crash**: its users' keys simply expire. **Privacy**: users who hide their status are filtered at read time. **Big groups**: show a count (\"1,204 online\") from a periodically refreshed number, not live per-member dots.", hl: [13, 14, 15, 16, 17, 24], s: { t: "arr", a: ["beat", "beat", "—", "beat", "—", "—", "—", "offline"], ok: [0, 1, 3], bad: [7], idx: false, lab: "one missed beat is ignored; three in a row expires the key" } },
    { t: "Cost dial", k: "Trade-off", x: "Heartbeat interval sets the trade: 10 seconds for 100 million users is 10 million tiny writes per second, on in-memory shards with no durability (losing presence data costs 30 seconds of wrong dots). Stretch to 30 seconds and load drops to a third while staleness triples. Heartbeats can ride on existing traffic: any message from the client counts as a beat.", s: { t: "bars", a: [20, 10, 3.3, 1.7], labs: ["5 s", "10 s", "30 s", "60 s"], hi: [1], lab: "million writes/s for 100 M users at each heartbeat interval" } },
    { t: "Recap", k: "Recap", x: "Presence is a key with a TTL refreshed by heartbeats; absence of a signal is the signal. Publish changes only to subscribed viewers. Keep it in memory, sharded, and isolated from the chat path.", n: ["say", "\"I don't trust disconnect events. A heartbeat refreshes a key with a 30-second TTL, so offline happens by expiry.\""], s: { t: "arr", a: ["heartbeat", "TTL key", "expire", "publish to viewers"], ok: [0, 1, 2, 3], idx: false } },
  ]);

  G("sd", CS, "comments-ranking", "Nested comments and ranking", "Reddit-style threads: store a tree in tables, load it in one query, rank it fairly.", { mins: 9, level: "Intermediate",
    learn: ["Adjacency list vs materialised path vs closure table", "Hot and best ranking formulas", "Votes at scale: dedupe, count, cache"],
    code: `
import math

rows = [  # id, parent, votes (up, down)
    (1, None, (120, 10)), (2, 1, (40, 2)), (3, 1, (5, 9)), (4, 2, (30, 1)), (5, None, (3, 0)), (6, 5, (1, 0)),
]

def paths(rows):
    parent, out = {i: p for i, p, _ in rows}, {}
    for i, _, _ in rows:
        chain, cur = [], i
        while cur is not None: chain.append(f"{cur:04}"); cur = parent[cur]
        out[i] = "/".join(reversed(chain))
    return out

P = paths(rows)
for i in sorted(P, key=P.get): print("  " * P[i].count("/") + f"#{i}", P[i])
print([i for i in P if P[i].startswith(P[2] + "/")])          # the whole subtree of comment 2: one prefix scan

def wilson(up, down, z=1.96):
    n = up + down
    if n == 0: return 0.0
    p = up / n
    return (p + z*z/(2*n) - z * math.sqrt((p*(1-p) + z*z/(4*n)) / n)) / (1 + z*z/n)

for up, down in [(1, 0), (9, 1), (90, 10), (600, 400)]:
    print(f"{up:4}/{down:<4} share={up/(up+down):.2f}  wilson={wilson(up, down):.2f}")

def hot(up, down, age_hours): return math.log10(max(abs(up - down), 1)) - age_hours / 12.5
print(round(hot(1000, 0, 24), 2), round(hot(100, 0, 1), 2))` }, [
    { t: "The brief", k: "Requirements", x: "Posts have comments; comments have replies, to any depth. A popular post has 50,000 comments. Load a post's thread quickly (the top comments with a few levels of replies), add a reply, vote, and order siblings by quality. Reads outnumber writes about 100 to 1. Vote counts may lag by seconds; a user's own vote must show immediately.", s: { t: "tree", n: [["p", "post", null], ["1", "#1", "p"], ["2", "#2", "1"], ["3", "#3", "1"], ["4", "#4", "2"], ["5", "#5", "p"], ["6", "#6", "5"]], hi: ["p"], ok: ["1", "5"], lab: "top-level comments hang off the post; replies nest to any depth" } },
    { t: "Parent pointer", k: "Model 1", x: "The natural schema: each comment row has `parent_id`. Insert is one row. But reading a thread means \"children of 1, then children of each of those, …\": **one query per level**, or a recursive SQL query that the database walks row by row. For a small thread that is fine: fetch all rows for the post with one indexed query and build the tree in application memory.", s: { t: "grid", g: [["1", "—", "great post"], ["2", "1", "agree"], ["3", "1", "disagree"], ["4", "2", "me too"], ["5", "—", "first!"]], cl: ["id", "parent_id", "text"], c: { "1,1": "hi", "2,1": "hi", "3,1": "hi" } }, st: [["Insert", "1 row", "ok"], ["Read subtree", "1 query per level", "warn"]] },
    { t: "Materialised path", k: "Model 2", x: "Store each comment's **full ancestry** as a sortable string: `0001/0002/0004`. Now a whole subtree is a **prefix range scan** on one index, and sorting by path returns the comments in display order (depth-first), with depth = number of separators. Insert is still one row (parent's path + own id). The cost: moving a subtree rewrites its paths, which comment systems never do.", hl: [7, 8, 9, 10, 11, 12, 13, 15, 16, 17], s: { t: "grid", g: [["0001", "#1"], ["0001/0002", "  #2"], ["0001/0002/0004", "    #4"], ["0001/0003", "  #3"], ["0005", "#5"]], cl: ["path (indexed)", "display"], c: { "1,0": "hi", "2,0": "hi" }, lab: "subtree of #2 = every path starting 0001/0002" }, st: [["Read subtree", "1 range scan", "ok"]] },
    { t: "Other models", k: "Options", x: "A **closure table** stores every (ancestor, descendant, depth) pair: any subtree or ancestor query is a simple join, at the price of one row per ancestor on insert. **Nested sets** number nodes so a subtree is a numeric range, but every insert renumbers half the tree. For comments, parent pointer plus materialised path is the usual answer: both in the same row.", s: { t: "grid", g: [["parent_id", "1 row", "recursive", "trivial"], ["materialised path", "1 row", "prefix scan", "rewrite paths"], ["closure table", "depth rows", "join", "many rows"], ["nested sets", "renumber", "range", "renumber"]], cl: ["model", "insert", "read subtree", "move subtree"], c: { "1,2": "ok", "0,2": "bad", "3,1": "bad" } } },
    { t: "Ranking: best", k: "Ranking", x: "Sorting by upvotes minus downvotes favours old comments. Sorting by the share of upvotes puts a 1/0 comment (100%) above a 90/10 one. The fix is to rank by the **lower bound of a confidence interval** on the true upvote share (the Wilson score): with few votes the bound is low because we are unsure; it rises as evidence accumulates. 90/10 beats 1/0, and 9/1 sits between.", hl: [19, 20, 21, 22, 23, 25, 26], s: { t: "grid", g: [["1 / 0", "1.00", "0.21"], ["9 / 1", "0.90", "0.60"], ["90 / 10", "0.90", "0.83"], ["600 / 400", "0.60", "0.57"]], cl: ["up / down", "raw share", "Wilson lower bound"], c: { "0,1": "bad", "2,2": "ok" } } },
    { t: "Ranking: hot", k: "Ranking", x: "For the **front page** freshness matters: score = log₁₀(net votes) − age / 12.5 hours (constants vary). The logarithm means the first 10 votes count as much as the next 90; the age term means a post needs ten times the votes to hold its place for another 12.5 hours. A 1-hour-old post with 100 votes outranks a day-old post with 1,000. The score depends on creation time, not on now, so it can be stored and indexed.", hl: [28, 29], s: { t: "bars", a: [1.92, 1.08], labs: ["100 votes, 1 h old", "1,000 votes, 24 h old"], ok: [0], lab: "hot score" } },
    { t: "Votes and loading at scale", k: "Scale", x: "A vote is a row (user, comment, ±1) under a **unique key**, so voting twice updates and does not add. Counts are derived: vote events go to a stream, an aggregator batches increments to the comment row every second or so. The user's own vote is applied optimistically on the client. Threads are read-heavy: cache the top N comments of hot posts, load deeper levels and \"more replies\" lazily, and paginate siblings by (score, id) cursors.", s: { t: "sys", n: [U, ["a", "server", "API", 2.4, 2], ["v", "db", "votes\nunique(user, comment)", 5, .4], ["q", "queue", "vote events", 5, 2.4], ["g", "worker", "Aggregator", 7.4, 2.4], ["c", "db", "comments\nscore", 9.8, 2.4], ["k", "cache", "top comments", 5, 4.4]], e: [["u", "a", { bi: 1 }], ["a", "v"], ["a", "q"], ["q", "g"], ["g", "c"], ["a", "k", { bi: 1 }]], f: [["u", "a", "req"], ["a", "v", "write"], ["a", "q", "ev"], ["q", "g", "ev"], ["g", "c", "write"], ["a", "k", "req"]] } },
    { t: "Recap", k: "Recap", x: "Store parent_id and a materialised path; read a thread or subtree with one range scan. Rank comments by Wilson lower bound, feeds by a time-decayed hot score. Votes are unique rows; scores are aggregated asynchronously and cached.", s: { t: "arr", a: ["parent_id + path", "prefix scan", "Wilson / hot", "vote rows", "async counts", "cache top"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "notifications", "Notifications and bulk email", "Deliver a billion messages across push, SMS and email without spamming or losing any.", { mins: 9, level: "Intermediate",
    learn: ["One pipeline, many channels, behind queues", "Preferences, rate limits and deduplication", "Bulk campaigns without starving urgent messages"],
    code: `
import hashlib
from collections import defaultdict

PREFS = {"ana": {"push": True, "email": True, "sms": False, "quiet": (22, 7)},
         "bo":  {"push": False, "email": True, "sms": True, "quiet": None}}
sent, per_hour = set(), defaultdict(int)

def quiet(user, hour):
    q = PREFS[user]["quiet"]
    return bool(q) and (hour >= q[0] or hour < q[1])

def route(user, event_id, kind, hour, urgent=False):
    out = []
    for ch in ("push", "email", "sms"):
        if not PREFS[user][ch]: continue                                   # opted out of the channel
        key = hashlib.sha1(f"{event_id}:{user}:{ch}".encode()).hexdigest()[:10]
        if key in sent: continue                                           # this exact notification already went out
        if not urgent and quiet(user, hour): out.append((ch, "deferred until morning")); continue
        if not urgent and per_hour[user, ch] >= 2: out.append((ch, "dropped: rate limit")); continue
        sent.add(key); per_hour[user, ch] += 1; out.append((ch, "queued"))
    return out

print(route("ana", "order-17-shipped", "order", hour=14))
print(route("ana", "order-17-shipped", "order", hour=14))     # the producer retried: nothing is sent twice
print(route("ana", "promo-9", "marketing", hour=23))          # quiet hours
print(route("ana", "login-code-551", "security", hour=23, urgent=True))
for i in range(3): print(route("bo", f"like-{i}", "social", hour=10))` }, [
    { t: "The brief", k: "Requirements", x: "Many services want to tell users things: a login code (seconds matter), an order update (minutes), a weekly digest (hours), a marketing campaign to 50 million people. Channels: mobile push, SMS, email, in-app. About a billion notifications a day. Requirements: **no duplicates, respect preferences and opt-outs, urgent messages are never stuck behind bulk**, and every send is traceable.", s: { t: "grid", g: [["login code", "seconds", "must arrive"], ["order shipped", "minutes", "must arrive"], ["someone liked", "minutes", "may be batched"], ["campaign", "hours", "may be dropped"]], cl: ["type", "deadline", "delivery"], c: { "0,1": "hi" } } },
    { t: "One front door", k: "Design", x: "Every producer calls one **notification API** with (event id, user, template, data, priority). Callers do not know about channels or vendors. The API validates, stores the request, and enqueues it. Everything after is asynchronous: the caller's request never waits for an SMS vendor. Templates are stored and versioned centrally, rendered with the user's language at send time.", s: { t: "sys", n: [["s1", "svc", "Orders", 0, .2], ["s2", "svc", "Auth", 0, 2], ["s3", "svc", "Marketing", 0, 3.8], ["a", "server", "Notification\nAPI", 3, 2, { hi: 1 }], ["d", "db", "requests\n+ status", 6, .4], ["q", "queue", "to route", 6, 3.6]], e: [["s1", "a"], ["s2", "a"], ["s3", "a"], ["a", "d"], ["a", "q"]], f: [["s1", "a", "req"], ["s2", "a", "req"], ["s3", "a", "req"], ["a", "d", "write"], ["a", "q", "ev"]] } },
    { t: "Routing rules", k: "Logic", x: "A router decides, per user and channel: has the user **opted out** of this type or channel? Is it **quiet hours** in their time zone? Have they already received too many this hour (**rate limit**)? Was this exact notification **already sent** (dedupe key = event + user + channel)? Urgent security messages bypass quiet hours and limits; marketing never does. Each decision is recorded so support can answer \"why didn't I get it?\".", hl: [8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21], s: { t: "arr", a: ["opted in?", "duplicate?", "quiet hours?", "rate limit?", "queue"], ok: [4], hi: [0, 1, 2, 3], idx: false, lab: "each gate can stop or defer the message" } },
    { t: "A queue per channel and priority", k: "Isolation", x: "Channels fail independently: the SMS vendor is slow while email is fine. So each channel (push, SMS, email) has its own set of queues and workers, and within a channel **each priority has its own queue**, as drawn here for one channel: a 50-million-recipient campaign fills the bulk queue while login codes flow through the urgent queue untouched. Workers call the vendor (APNs, FCM, an SMS gateway, an email service) at the rate the vendor allows.", s: { t: "sys", n: [["r", "svc", "Router", 0, 2], ["q1", "queue", "urgent", 3, .2], ["q2", "queue", "normal", 3, 2], ["q3", "queue", "bulk", 3, 3.8, { load: 95, badge: "50 M" }], ["w", "worker", "Channel\nworkers", 6, 2], ["x", "ext", "APNs · FCM\nSMS · email", 8.8, 2]], e: [["r", "q1"], ["r", "q2"], ["r", "q3"], ["q1", "w"], ["q2", "w"], ["q3", "w"], ["w", "x"]], f: [["r", "q1", "ev"], ["r", "q3", "ev"], ["q1", "w", "ev"], ["q2", "w", "ev"], ["w", "x", "req"]] }, st: [["Urgent delay", "< 1 s", "ok"], ["Bulk backlog", "50 M"]] },
    { t: "Delivery is not guaranteed by the vendor", k: "Reliability", x: "A vendor call can time out, be throttled, or succeed while the message never reaches the phone. Workers **retry with backoff** on temporary errors, pass an idempotency key where the vendor supports one, and move to a **fallback channel** when it matters (push not delivered in 30 seconds → SMS for a login code). Permanent errors feed back: an expired push token is deleted, a hard-bounced email address is suppressed, an unsubscribe is honoured at once.", s: { t: "sys", n: [["w", "worker", "Push worker", 0, 2], ["x", "ext", "Push vendor", 3.4, .6, { down: 1 }], ["s", "worker", "SMS worker", 3.4, 3.6], ["y", "ext", "SMS vendor", 6.8, 3.6], ["d", "db", "status:\nsent via SMS", 6.8, .6]], e: [["w", "x", { bad: 1 }], ["w", "s", { lab: "fallback" }], ["s", "y"], ["s", "d"]], f: [["w", "x", "bad"], ["w", "s", "ev"], ["s", "y", "req"], ["s", "d", "write"]] } },
    { t: "Bulk campaigns", k: "Scale", x: "\"Email everyone in segment X\" is first a **batch job**: resolve the segment to user ids, split into chunks of a thousand, enqueue chunks. Sending is **throttled**: mailbox providers judge a sender's reputation, so a new sending address is warmed up gradually, and send rate is spread over hours. Record progress per chunk so a crashed campaign resumes without re-sending. Every email carries an unsubscribe link that works in one click, and suppression lists are checked at send time, not at campaign creation.", s: { t: "bars", a: [50, 200, 800, 2000, 2000, 2000], labs: ["h1", "h2", "h3", "h4", "h5", "h6"], lab: "thousand emails sent per hour: ramp, then steady" } },
    { t: "Aggregation and tracking", k: "Product", x: "\"Ana, Bo and 14 others liked your post\" is better than 16 buzzes: low-priority events are held for a short window and **collapsed** by (user, type, target). Push payloads carry a collapse key so the phone replaces an older notification. Delivery, open and click events flow back through webhooks and tracking links into the status store, which powers both the user's in-app inbox and analytics.", s: { t: "arr", a: ["like", "like", "like", "→", "\"3 people liked your post\""], hi: [0, 1, 2], ok: [4], idx: false } },
    { t: "Recap", k: "Recap", x: "One API in front. A router that applies preferences, quiet hours, limits and dedupe. Separate queues per channel and priority. Workers with retry, fallback and feedback from vendors. Campaigns are chunked, throttled, resumable batch jobs.", n: ["say", "\"Urgent and bulk never share a queue, and the dedupe key is event plus user plus channel, so a producer retry can't double-send.\""], s: { t: "arr", a: ["API", "router", "priority queues", "channel workers", "vendors", "status"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);
})();
