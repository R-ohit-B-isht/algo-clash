(function () {
  const U = ["u", "users", "users", 0, 2];
  const IN = "Internals";
  G("sd", IN, "bloom-filter", "Bloom filters", "Answer \"definitely not here\" from a few bits per key, and skip the disk.", { mins: 8, level: "Intermediate",
    learn: ["k hash functions over one bit array", "Why there are false positives and never false negatives", "Sizing: about 10 bits per key for 1% error"],
    code: `
import hashlib, math

class Bloom:
    def __init__(self, n_items, fp_rate):
        self.m = math.ceil(-n_items * math.log(fp_rate) / math.log(2) ** 2)   # bits
        self.k = max(1, round(self.m / n_items * math.log(2)))                # hash functions
        self.bits = bytearray(self.m // 8 + 1)

    def _positions(self, key):
        h = hashlib.sha256(key.encode()).digest()
        a, b = int.from_bytes(h[:8], "big"), int.from_bytes(h[8:16], "big")
        return [(a + i * b) % self.m for i in range(self.k)]                  # double hashing

    def add(self, key):
        for p in self._positions(key): self.bits[p // 8] |= 1 << (p % 8)

    def might_contain(self, key):
        return all(self.bits[p // 8] >> (p % 8) & 1 for p in self._positions(key))

bf = Bloom(10_000, 0.01)
for i in range(10_000): bf.add(f"user{i}")
print(bf.m, "bits,", bf.k, "hashes,", round(bf.m / 10_000, 1), "bits per key")
print(all(bf.might_contain(f"user{i}") for i in range(10_000)))               # never a false negative
fp = sum(bf.might_contain(f"other{i}") for i in range(10_000))
print("false positives:", fp, "of 10000")` }, [
    { t: "The wasted lookup", k: "Problem", x: "A storage engine keeps data in many files on disk. To answer \"is key K here?\" it may open several files and find nothing. Most lookups for missing keys (a new username, an unseen URL) pay the **full disk cost to learn \"no\"**. We want a tiny in-memory structure that says \"no\" for free.", s: { t: "sys", n: [U, ["a", "server", "Engine", 2.6, 2], ["f1", "store", "file 1", 5.6, .2], ["f2", "store", "file 2", 5.6, 2], ["f3", "store", "file 3", 5.6, 3.8]], e: [["u", "a", { bi: 1 }], ["a", "f1"], ["a", "f2"], ["a", "f3"]], f: [["u", "a", "req"], ["a", "f1", "miss"], ["a", "f2", "miss"], ["a", "f3", "miss"]] }, st: [["Disk reads for a missing key", "3", "bad"]] },
    { t: "Bits and hashes", k: "Idea", x: "Take an array of **m bits**, all zero, and **k hash functions**. To **add** a key, hash it k ways and set those k bits. The key itself is never stored, which is why the structure is so small.", hl: [5, 6, 7, 14, 15], s: { t: "arr", a: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0], hi: [1, 4, 7], say: "add(\"ana\") → bits 1, 4, 7", lab: "m = 12 bits, k = 3" } },
    { t: "Query", k: "Idea", x: "To **query**, hash the key the same k ways. If **any** of those bits is 0, the key was certainly never added, because adding it would have set that bit. If all are 1, the key is **probably** present.", hl: [17, 18], s: [{ t: "arr", a: [0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0], ok: [1, 4, 7], say: "\"ana\" → 1, 4, 7 all set → maybe", lab: "after adding ana and bo" }, { t: "arr", a: [0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0], bad: [2], ok: [3, 9], say: "\"cy\" → 2, 3, 9: bit 2 is 0 → definitely not" }] },
    { t: "False positives", k: "Catch", x: "Bits are shared. A key you never added can hash to k positions that **other keys** happened to set. The filter says \"maybe\" and you do one wasted disk read. It can never say \"no\" for a key that is present. That one-sided error is exactly what a pre-check needs.", s: { t: "arr", a: [0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0], bad: [1, 3, 7], say: "\"dee\" → 1, 3, 7: all set by others → false \"maybe\"", lab: "dee was never added" }, st: [["False negative", "impossible", "ok"], ["False positive", "tunable", "warn"]] },
    { t: "Sizing", k: "Math", x: "For n keys and target error p: **m = −n·ln p / (ln 2)²** bits and **k = (m/n)·ln 2** hashes. The numbers to remember: about **10 bits per key gives 1%**, and each extra 5 bits per key divides the error by ten. A billion keys at 1% is about 1.2 GB, against tens of GB for the keys themselves.", hl: [5, 6, 22, 24, 25], s: { t: "bars", a: [5, 10, 15, 20], labs: ["10%", "1%", "0.1%", "0.01%"], hi: [1], lab: "bits per key for each false-positive rate" } },
    { t: "Where it is used, and limits", k: "Use", x: "LSM storage engines keep one filter per file so a point lookup touches only files that might hold the key. Crawlers check \"have I seen this URL\". CDNs cache an object only on its second request. Limits: you **cannot delete** (clearing a bit might belong to another key; use a counting filter), and the size is fixed up front, so a filter that fills past its design size gets rapidly worse.", s: { t: "sys", n: [U, ["a", "server", "Engine", 2.4, 2], ["b", "svc", "filters\nin RAM", 4.4, .4, { hi: 1 }], ["f1", "store", "file 1", 6.8, .2, { dim: 1 }], ["f2", "store", "file 2", 6.8, 2], ["f3", "store", "file 3", 6.8, 3.8, { dim: 1 }]], e: [["u", "a", { bi: 1 }], ["a", "b", { bi: 1 }], ["a", "f2", { bi: 1 }]], f: [["u", "a", "req"], ["a", "b", "req"], ["a", "f2", "req"]] }, st: [["Disk reads", "1 instead of 3", "ok"]] },
    { t: "Recap", k: "Recap", x: "k hashes into m bits. \"No\" is certain, \"yes\" is probable. About 10 bits per key for 1%. No deletes, fixed size. Reach for it whenever a cheap \"definitely not\" lets you skip an expensive lookup.", n: ["say", "\"I'd put a Bloom filter in front of the lookup: 10 bits per key, 1% false positives, and negative lookups never touch disk.\""], s: { t: "grid", g: [["query says no", "certainly absent"], ["query says maybe", "present, or 1% chance not"], ["delete", "not supported"], ["memory", "≈ 1.2 bytes per key at 1%"]], c: { "0,1": "ok", "1,1": "hi", "2,1": "bad" } } },
  ]);

  G("sd", IN, "inverted-index", "Inverted index and BM25", "How search finds documents containing your words, and decides which comes first.", { mins: 9, level: "Intermediate",
    learn: ["Posting lists: term → sorted document ids", "AND as a sorted-list intersection", "BM25: rare terms count more, long documents are discounted"],
    code: `
import math, re
from collections import Counter, defaultdict

docs = {
    1: "redis cache eviction policy",
    2: "cache invalidation is hard hard hard",
    3: "consistent hashing for cache clusters and cache shards and many other distributed systems topics",
    4: "kafka log partitions",
}
tok = lambda s: re.findall(r"[a-z]+", s.lower())

index, length = defaultdict(dict), {}
for d, text in docs.items():
    words = tok(text); length[d] = len(words)
    for w, tf in Counter(words).items(): index[w][d] = tf        # posting: doc id -> term frequency
avg = sum(length.values()) / len(length)

def search_and(query):
    lists = sorted((sorted(index.get(w, {})) for w in tok(query)), key=len)   # shortest first
    out = lists[0]
    for other in lists[1:]:
        i = j = 0; nxt = []
        while i < len(out) and j < len(other):
            if out[i] == other[j]: nxt.append(out[i]); i += 1; j += 1
            elif out[i] < other[j]: i += 1
            else: j += 1
        out = nxt
    return out

def bm25(query, k1=1.2, b=0.75):
    N, score = len(docs), Counter()
    for w in tok(query):
        post = index.get(w, {})
        idf = math.log(1 + (N - len(post) + 0.5) / (len(post) + 0.5))
        for d, tf in post.items():
            score[d] += idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * length[d] / avg))
    return [(d, round(s, 2)) for d, s in score.most_common()]

print(dict(index["cache"]))
print(search_and("cache hard"))
print(bm25("cache eviction"))
print(bm25("cache"))` }, [
    { t: "Scanning does not scale", k: "Problem", x: "To find documents containing \"cache\", a database without a text index reads every document: `LIKE '%cache%'`. At a million documents that is seconds per query. Search needs the opposite mapping: from **a word to the documents that contain it**.", s: { t: "grid", g: [["1", "redis cache eviction policy"], ["2", "cache invalidation is hard"], ["3", "consistent hashing for cache clusters"], ["4", "kafka log partitions"]], cl: ["doc", "text"], c: { "0,1": "hi", "1,1": "hi", "2,1": "hi", "3,1": "soft" }, lab: "forward: document → words (scan all four)" } },
    { t: "Posting lists", k: "Structure", x: "At write time, split each document into terms (lower-case, strip punctuation, often drop endings). For each term keep a **posting list**: the sorted ids of the documents containing it, with the count in each. A query for one word is now one dictionary lookup.", hl: [10, 12, 13, 14, 15, 16], s: { t: "hash", b: [["cache → 1, 2, 3"], ["hard → 2"], ["kafka → 4"], ["eviction → 1"], ["hashing → 3"]], hi: [0], lab: "term → sorted doc ids" } },
    { t: "AND is a merge", k: "Query", x: "\"cache hard\" means both words. Walk the two **sorted** lists with two pointers, advancing the smaller id, keeping ids present in both. Start from the **shortest** list: the result can never be longer than it. Real engines add skip pointers to jump over runs.", hl: [18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28], s: [{ t: "arr", a: [1, 2, 3], p: { i: 1 }, ok: [1], lab: "cache", idx: false }, { t: "arr", a: [2], p: { j: 0 }, ok: [0], lab: "hard", idx: false, say: "both at 2 → match" }] },
    { t: "Which result first?", k: "Ranking", x: "Three documents contain \"cache\". Order matters more than membership. Two signals: **term frequency** (a document that says the word more is more about it) and **inverse document frequency** (a word that appears in few documents tells you more than one that appears in most). \"eviction\" is rare here; \"cache\" is common.", hl: [34], s: { t: "bars", a: [3, 1, 1], labs: ["cache", "eviction", "kafka"], hi: [1], lab: "documents containing each term (fewer = more informative)" } },
    { t: "BM25", k: "Ranking", x: "BM25 improves the naive product in two ways. **Saturation**: the tenth repeat of a word adds far less than the first (parameter k1). **Length normalisation**: a hit in a short document counts more than the same hit in a long one (parameter b). Document 1 wins for \"cache eviction\": it has the rare term and it is short. Document 3 says \"cache\" twice but is long, so it ends level with document 2.", hl: [30, 31, 32, 33, 34, 35, 36, 37], s: { t: "grid", g: [["1", "cache ×1, eviction ×1", "4 words", "1.87"], ["3", "cache ×2", "14 words", "0.38"], ["2", "cache ×1", "6 words", "0.37"]], cl: ["doc", "matches", "length", "score"], c: { "0,3": "ok" } }, st: [["k1", "1.2 (saturation)"], ["b", "0.75 (length)"]] },
    { t: "In production", k: "System", x: "Indexes are built as **immutable segments** and merged in the background (the same idea as an LSM tree), so writes are fast and searches read without locks; new documents become searchable after a refresh, typically a second. The index is split into **shards**; a query fans out to all shards, each returns its top K, and a coordinator merges them.", s: { t: "sys", n: [U, ["c", "server", "Coordinator", 2.4, 2], ["s1", "store", "shard 1", 5.4, .2], ["s2", "store", "shard 2", 5.4, 2], ["s3", "store", "shard 3", 5.4, 3.8]], e: [["u", "c", { bi: 1 }], ["c", "s1", { bi: 1 }], ["c", "s2", { bi: 1 }], ["c", "s3", { bi: 1 }]], f: [["u", "c", "req"], ["c", "s1", "req"], ["c", "s2", "req"], ["c", "s3", "req"], ["s2", "c", "res"]] }, st: [["Per shard", "top K"], ["Coordinator", "merge K × shards"]] },
    { t: "Recap", k: "Recap", x: "Term → sorted posting list. Intersect lists for AND, union for OR. Rank with BM25: rarity × saturated frequency, normalised by length. Segments for writes, shards for size, scatter-gather for queries. The source of truth stays in the database; the index is a derived copy you can rebuild.", s: { t: "arr", a: ["tokenise", "postings", "intersect", "score", "top K"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);

  G("sd", IN, "sketches", "Counting at scale: sketches", "Estimate distinct counts and top items in a few kilobytes, with a known error.", { mins: 9, level: "Advanced",
    learn: ["HyperLogLog: distinct count from leading zeros", "Count-min sketch: frequencies that only over-count", "Why sketches merge across machines"],
    code: `
import hashlib, random

def h64(x, seed=0):
    return int.from_bytes(hashlib.blake2b(f"{seed}:{x}".encode(), digest_size=8).digest(), "big")

class HyperLogLog:
    def __init__(self, p=10):
        self.p, self.m = p, 1 << p
        self.reg = [0] * self.m
    def add(self, x):
        h = h64(x)
        bucket, rest = h >> (64 - self.p), h & ((1 << (64 - self.p)) - 1)
        rank = (64 - self.p) - rest.bit_length() + 1          # leading zeros + 1
        self.reg[bucket] = max(self.reg[bucket], rank)
    def count(self):
        alpha = 0.7213 / (1 + 1.079 / self.m)
        return round(alpha * self.m * self.m / sum(2.0 ** -r for r in self.reg))
    def merge(self, other):
        self.reg = [max(a, b) for a, b in zip(self.reg, other.reg)]

class CountMin:
    def __init__(self, width=272, depth=5):
        self.w, self.t = width, [[0] * width for _ in range(depth)]
    def add(self, x):
        for i, row in enumerate(self.t): row[h64(x, i) % self.w] += 1
    def estimate(self, x):
        return min(row[h64(x, i) % self.w] for i, row in enumerate(self.t))

a, b = HyperLogLog(), HyperLogLog()
for i in range(60_000): a.add(f"user{i}")
for i in range(40_000, 100_000): b.add(f"user{i}")
print(a.count(), b.count())           # each close to 60,000
a.merge(b); print(a.count())          # close to 100,000, overlap counted once

random.seed(1); cm = CountMin(); true = {}
for _ in range(20_000):
    s = f"song{int(random.paretovariate(1.2))}"
    cm.add(s); true[s] = true.get(s, 0) + 1
for s in ("song1", "song2", "song7"): print(s, true[s], cm.estimate(s))` }, [
    { t: "Exact counting is expensive", k: "Problem", x: "\"How many **distinct** users saw this page today?\" Exact needs a set of every user id: 100 million ids is gigabytes, per page, per day, and two servers' sets must be shipped to one place to be combined. For dashboards, an answer within 2% is as useful as the exact one, and can cost kilobytes.", s: { t: "bars", a: [800, 0.012], labs: ["exact set (MB)", "HyperLogLog (MB)"], bad: [0], ok: [1], lab: "memory for 100 million distinct ids" } },
    { t: "The coin-flip idea", k: "HyperLogLog", x: "Hash each id to random-looking bits. A hash starting with 10 zeros happens about once in 2¹⁰ values. So if the **longest run of leading zeros you have ever seen is 10**, you have probably seen around a thousand distinct values. Duplicates hash identically and change nothing, which is exactly \"distinct\".", hl: [11, 12, 13, 14], s: { t: "grid", g: [["user7", "1011…", "0"], ["user9", "0010…", "2"], ["user7", "1011…", "0"], ["user31", "0000 01…", "5"]], cl: ["id", "hash bits", "leading zeros"], c: { "3,2": "hi", "2,0": "soft", "2,1": "soft", "2,2": "soft" }, lab: "max so far = 5 → estimate ≈ 2⁵" } },
    { t: "Many buckets, harmonic mean", k: "HyperLogLog", x: "One maximum is a noisy guess. Use the first p bits of the hash to pick one of **m = 2ᵖ registers**, and keep the maximum rank per register. Combine with a harmonic mean, which resists the few unlucky large values. Error is about **1.04 / √m**: 1,024 registers give 3%, 16,384 registers (12 KB) give 0.8%.", hl: [8, 9, 12, 16, 17], s: { t: "arr", a: [3, 5, 2, 4, 6, 3, 4, 2], hi: [4], lab: "registers: max rank seen per bucket", say: "1 byte each" }, st: [["m = 1,024", "≈ 3% error"], ["m = 16,384", "≈ 0.8%, 12 KB", "ok"]] },
    { t: "Merge", k: "HyperLogLog", x: "Two sketches of the same size merge by taking the **register-wise maximum**. The result is identical to a sketch that saw both streams, with overlap counted once. So each server keeps its own, and you can compute \"distinct users this week\" from seven daily sketches without touching raw data.", hl: [18, 19, 33], s: { t: "sys", n: [["s1", "server", "Server 1", 0, .4, { badge: "≈ 60 k" }], ["s2", "server", "Server 2", 0, 3.6, { badge: "≈ 60 k" }], ["m", "svc", "max per\nregister", 3.4, 2, { hi: 1 }], ["d", "store", "daily sketch", 6.4, 2, { badge: "≈ 100 k" }]], e: [["s1", "m"], ["s2", "m"], ["m", "d"]], f: [["s1", "m", "ev"], ["s2", "m", "ev"], ["m", "d", "write"]] } },
    { t: "Count-min: how often?", k: "Count-min", x: "For \"how many plays did this song get\", keep **d rows of w counters**. Each row has its own hash. To add an item, increment one counter per row. To estimate, take the **minimum** across rows: collisions only ever add, so every counter is an over-count, and the smallest is the least polluted.", hl: [21, 22, 23, 24, 25, 26, 27], s: { t: "grid", g: [["row 0", "4", "0", "9", "2"], ["row 1", "1", "7", "3", "6"], ["row 2", "5", "2", "8", "0"]], cl: ["", "c0", "c1", "c2", "c3"], c: { "0,3": "hi", "1,2": "ok", "2,3": "hi" }, lab: "estimate(song) = min(9, 7, 8) = 7" } },
    { t: "Top K with a sketch", k: "Use", x: "Error is at most **ε·N with probability 1−δ** for width ≈ e/ε and depth ≈ ln(1/δ). Heavy hitters are estimated well; rare items are not (their true count is smaller than the noise). For top K: keep a count-min for counts plus a small **min-heap of K candidates**; on each event, estimate, and if it beats the heap's smallest, swap it in.", hl: [35, 36, 37, 38, 39], s: { t: "sys", n: [["e", "queue", "play\nevents", 0, 2], ["c", "svc", "count-min", 3, .6], ["h", "svc", "heap of K", 3, 3.4, { hi: 1 }], ["o", "store", "top K", 6, 2]], e: [["e", "c"], ["c", "h"], ["h", "o"]], f: [["e", "c", "ev"], ["c", "h", "ev"], ["h", "o", "write"]] } },
    { t: "Recap", k: "Recap", x: "HyperLogLog: distinct count, kilobytes, about 1% error, merges by max. Count-min: frequencies, over-counts only, merges by adding. A third member, t-digest, does percentiles and also merges. Say the error and the memory when you propose one; keep raw events in cheap storage if anyone will need exact numbers later.", n: ["say", "\"Distinct viewers per video is a HyperLogLog per video per hour, 12 KB each, merged on read for longer windows.\""], s: { t: "grid", g: [["distinct count", "HyperLogLog", "max"], ["frequency / top K", "count-min + heap", "add"], ["percentiles", "t-digest", "merge centroids"], ["membership", "Bloom filter", "OR"]], cl: ["question", "sketch", "merge by"] } },
  ]);

  G("sd", IN, "tail-latency", "Tail latency", "Why the slowest 1% dominates what users feel, and how to cut it.", { mins: 8, level: "Advanced",
    learn: ["Fan-out multiplies the chance of hitting a slow call", "Hedged requests", "Why averages hide queues"],
    code: `
import random
random.seed(7)

def backend():                       # 99% fast, 1% slow
    return 10 if random.random() < 0.99 else 1000

def p(samples, q):
    s = sorted(samples); return s[int(q / 100 * len(s)) - 1]

def page(fanout):                    # the page waits for the slowest of its calls
    return max(backend() for _ in range(fanout))

for n in (1, 10, 100):
    xs = [page(n) for _ in range(20_000)]
    slow = sum(x >= 1000 for x in xs) / len(xs)
    print(f"fan-out {n:3}: p50={p(xs, 50):4} ms  slow pages={slow:.0%}")

def hedged():                        # ask a second replica if no answer after 20 ms
    first = backend()
    return first if first <= 20 else min(first, 20 + backend())

xs = [max(hedged() for _ in range(100)) for _ in range(20_000)]
print("hedged, fan-out 100: slow pages =", f"{sum(x >= 1000 for x in xs) / len(xs):.1%}")
print("1 - 0.99**100 =", round(1 - 0.99 ** 100, 2))` }, [
    { t: "One slow call in a hundred", k: "Setup", x: "A backend answers in 10 ms 99% of the time and in 1 second the other 1% (a garbage-collection pause, a cold cache, a busy disk). Its **mean** is 20 ms and looks healthy. Its p99 is 1 second. Which number describes the user's experience depends on how many of these calls a page makes.", hl: [4, 5], s: { t: "bars", a: [10, 20, 1000], labs: ["p50", "mean", "p99"], bad: [2], lab: "one backend call (ms)" } },
    { t: "Fan-out multiplies the tail", k: "Problem", x: "A page that needs **100** such calls is slow if **any one** is slow. The chance all 100 are fast is 0.99¹⁰⁰ = 37%. So **63% of pages take over a second**, from a backend whose p99 looked like an edge case. The backend's tail became the page's median.", hl: [10, 11, 13, 14, 15, 16, 24], s: { t: "bars", a: [1, 10, 63], labs: ["1 call", "10 calls", "100 calls"], bad: [2], lab: "% of pages that hit a slow call" }, st: [["0.99¹⁰⁰", "0.37"], ["Slow pages", "63%", "bad"]] },
    { t: "Where tails come from", k: "Causes", x: "**Queueing** is the biggest: at 90% utilisation a request waits behind others most of the time, and wait time grows steeply as utilisation approaches 100%. Others: garbage collection pauses, background compaction, a noisy neighbour on shared hardware, a cache miss, a retry, a lock. None show up in an average.", s: { t: "bars", a: [1, 2, 5, 10, 50], labs: ["50%", "70%", "80%", "90%", "98%"], bad: [4], hi: [3], lab: "relative queueing delay vs utilisation" } },
    { t: "Hedged requests", k: "Fix", x: "Send the request to one replica. If no answer arrives within the **p95 time**, send a second copy to another replica and take whichever answers first. Only about 5% of requests are duplicated, but a request is now slow only if **both** replicas are slow: 1% × 1% = 0.01%.", hl: [18, 19, 20, 22, 23], s: { t: "sys", n: [["c", "server", "Caller", 0, 2], ["r1", "server", "Replica 1", 4, .4, { badge: "slow…", load: 95 }], ["r2", "server", "Replica 2", 4, 3.6, { badge: "10 ms" }]], e: [["c", "r1", { lab: "t = 0" }], ["c", "r2", { lab: "t = 20 ms", hi: 1, bi: 1 }]], f: [["c", "r1", "req"], ["c", "r2", "req"], ["r2", "c", "res"]] }, st: [["Extra load", "≈ 5%"], ["Slow pages at fan-out 100", "63% → 1%", "ok"]] },
    { t: "Other tools", k: "Fix", x: "**Reduce fan-out**: batch 100 calls into one. **Partial results**: return the page without the slowest 2% of shards if the product allows. **Cancel** the losing hedge so it stops consuming capacity. **Keep utilisation below about 70%** on latency-critical tiers. **Timeouts set from percentiles**, not round numbers. Hedge only idempotent reads, and cap the hedge rate so an overloaded system is not doubled.", s: { t: "grid", g: [["batch calls", "fewer chances to be slow"], ["hedge after p95", "slow only if both slow"], ["partial results", "drop the slowest shard"], ["headroom", "short queues"], ["cap hedge rate", "no retry storm"]], cl: ["tool", "why it works"] } },
    { t: "Recap", k: "Recap", x: "State latency targets at p99, and compute what fan-out does to them: P(slow page) = 1 − (1 − p)ⁿ. Tails come mostly from queues. Hedging, batching and headroom are the standard cures.", n: ["say", "\"This endpoint fans out to 40 shards, so each shard's p99 is roughly the endpoint's p67. I'd hedge after the p95 and allow partial results.\""], s: { t: "arr", a: ["measure p99", "count fan-out", "hedge", "batch", "headroom"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);

  G("sd", IN, "clocks-ordering", "Clocks and ordering", "Machine clocks disagree. How distributed systems decide what happened first.", { mins: 9, level: "Advanced",
    learn: ["Why wall-clock timestamps cannot order events across machines", "Lamport clocks: a consistent order", "Vector clocks: detecting concurrent writes"],
    code: `
class Lamport:
    def __init__(self): self.t = 0
    def local(self):       self.t += 1; return self.t
    def send(self):        return self.local()
    def recv(self, t):     self.t = max(self.t, t) + 1; return self.t

a, b = Lamport(), Lamport()
a.local(); a.local()
m = a.send()                 # a sends at 3
print(b.local())             # b's own event: 1
print(b.recv(m))             # 4: after the send, as it must be

def vc_merge(x, y): return {k: max(x.get(k, 0), y.get(k, 0)) for k in x.keys() | y.keys()}
def vc_compare(x, y):
    le = all(x.get(k, 0) <= y.get(k, 0) for k in x.keys() | y.keys())
    ge = all(x.get(k, 0) >= y.get(k, 0) for k in x.keys() | y.keys())
    return "equal" if le and ge else "before" if le else "after" if ge else "CONCURRENT"

v0 = {"A": 1}                                # written on replica A
v1 = {"A": 1, "B": 1}                        # B updated what it read from A
v2 = {"A": 2}                                # A updated without seeing B's change
print(vc_compare(v0, v1))                    # before  -> v1 replaces v0
print(vc_compare(v1, v2))                    # CONCURRENT -> a real conflict, keep both
print(vc_merge(v1, v2))                      # after resolving: {'A': 2, 'B': 1}` }, [
    { t: "Two machines, two times", k: "Problem", x: "Each machine's clock drifts, typically tens of milliseconds even with synchronisation, and can jump backwards when corrected. If machine A stamps a write 10:00:00.050 and machine B stamps a **later** write 10:00:00.020, sorting by timestamp gives the wrong order. With \"last write wins\", the newer value is silently discarded.", s: { t: "sys", n: [["c", "client", "Client", 0, 2], ["a", "server", "Node A\nclock +40 ms", 3.4, .4], ["b", "server", "Node B\nclock −10 ms", 3.4, 3.6], ["d", "db", "x", 6.6, 2, { badge: "keeps \"old\"" }]], e: [["c", "a", { lab: "1st: x = old" }], ["c", "b", { lab: "2nd: x = new" }], ["a", "d"], ["b", "d"]], f: [["c", "a", "write"], ["c", "b", "write"], ["a", "d", "write"], ["b", "d", "bad"]] }, st: [["A's stamp", "…00.050"], ["B's stamp", "…00.020", "bad"]] },
    { t: "What we actually need", k: "Idea", x: "We rarely need the true time. We need **causality**: if event X could have influenced Y (same machine earlier, or X sent a message that Y received), then X must be ordered before Y. Events with no such link are **concurrent**; no observer can say which was first.", s: { t: "graph", n: { a1: [0.7, 1.1], a2: [2.4, 1.1], a3: [4.2, 1.1], b1: [1.6, 3.6], b2: [3.3, 3.6], b3: [5.1, 3.6] }, e: [["a1", "a2"], ["a2", "a3"], ["b1", "b2"], ["b2", "b3"], ["a2", "b2"]], dir: true, hi: ["a2", "b2"], lab: "top row: node A · bottom row: node B · diagonal: a message" } },
    { t: "Lamport clocks", k: "Tool 1", x: "Each node keeps a counter. Before every local event, add 1. Attach the counter to every message. On receive, set your counter to **max(yours, the message's) + 1**. Guarantee: if X happened before Y, then clock(X) < clock(Y). Ties are broken by node id to get a total order that all nodes agree on.", hl: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11], s: { t: "graph", n: { a1: [0.7, 1.1], a2: [2.4, 1.1], a3: [4.2, 1.1], b1: [1.6, 3.6], b2: [4.2, 3.6] }, e: [["a1", "a2"], ["a2", "a3"], ["b1", "b2"], ["a3", "b2"]], dir: true, badge: { a1: "1", a2: "2", a3: "3", b1: "1", b2: "4" }, hi: ["b2"], lab: "receive: max(1, 3) + 1 = 4" } },
    { t: "What Lamport cannot tell you", k: "Limit", x: "The reverse does not hold: clock(X) < clock(Y) does **not** mean X caused Y. Two unrelated writes get numbers that look ordered. So a Lamport clock gives a consistent order but cannot **detect a conflict**. For that you need more information per event.", s: { t: "grid", g: [["X before Y", "clock(X) < clock(Y)", "always"], ["clock(X) < clock(Y)", "X before Y", "not guaranteed"]], cl: ["if", "then", ""], c: { "0,2": "ok", "1,2": "bad" } } },
    { t: "Vector clocks", k: "Tool 2", x: "Keep one counter **per replica**: {A: 2, B: 1}. A replica increments its own entry on a write and takes the element-wise max on merge. Compare two versions: if every entry of X ≤ Y, X is an ancestor and can be dropped. If each is larger somewhere, they are **concurrent**: a genuine conflict that the application or the user must merge (a shopping cart keeps both items).", hl: [13, 14, 15, 16, 17, 19, 20, 21, 22, 23, 24], s: { t: "graph", n: { v0: [0.9, 2.4], v1: [3.3, 0.9], v2: [3.3, 3.8], m: [5.8, 2.4] }, e: [["v0", "v1"], ["v0", "v2"], ["v1", "m"], ["v2", "m"]], dir: true, badge: { v0: "A:1", v1: "A:1 B:1", v2: "A:2", m: "A:2 B:1" }, bad: ["v1", "v2"], ok: ["m"], lab: "v1 and v2 are concurrent; m merges them" } },
    { t: "What real systems do", k: "Practice", x: "**Single leader**: the leader's log position is the order; no clock needed. This is the simplest answer and usually the right one. **Leaderless stores**: version vectors, or last-write-wins with the data loss accepted and documented. **Hybrid logical clocks** combine wall time with a counter so ids sort roughly by time and never go backwards. **Spanner** bounds clock error with GPS and atomic clocks and waits out the uncertainty (a few ms) before committing.", s: { t: "grid", g: [["one leader", "log sequence number", "none across leaders"], ["leaderless", "version vector", "siblings to merge"], ["LWW timestamp", "wall clock", "silent lost writes"], ["HLC", "time + counter", "needs bounded skew"], ["TrueTime", "interval + wait", "special hardware"]], cl: ["approach", "orders by", "cost"] } },
    { t: "Recap", k: "Recap", x: "Do not order events across machines by wall clock. Use a single sequencer where you can. Lamport clocks give a consistent total order; vector clocks detect concurrency. A time-sortable id (Snowflake) is fine for display order, not for deciding which write wins.", n: ["say", "\"I won't rely on timestamps for correctness. Writes for one conversation go through one partition leader, and its offset is the order.\""], s: { t: "arr", a: ["wall clock", "Lamport", "vector", "leader log"], bad: [0], ok: [1, 2, 3], idx: false } },
  ]);

  G("sd", IN, "gossip", "Gossip protocols", "How a thousand nodes learn who is alive without anyone in charge.", { mins: 7, level: "Advanced",
    learn: ["Epidemic spread reaches everyone in O(log n) rounds", "Heartbeat counters and suspicion", "What gossip is good and bad at"],
    code: `
import random
random.seed(3)

def rounds_to_spread(n, fanout=1):
    knows = {0}; r = 0
    while len(knows) < n:
        r += 1
        for node in list(knows):
            for peer in random.sample(range(n), fanout): knows.add(peer)
    return r

for n in (10, 100, 1000, 10_000):
    print(n, "nodes:", rounds_to_spread(n), "rounds")

# membership: every node keeps {peer: (heartbeat, local time last increased)}
def merge(mine, theirs, now):
    for peer, hb in theirs.items():
        if hb > mine.get(peer, (-1, 0))[0]: mine[peer] = (hb, now)

def suspects(view, now, timeout=5):
    return sorted(p for p, (_, seen) in view.items() if now - seen > timeout)

view = {"n1": (10, 0), "n2": (7, 0), "n3": (4, 0)}
merge(view, {"n1": 14, "n2": 7, "n3": 9}, now=6)       # n2's counter did not move
print(suspects(view, now=6))` }, [
    { t: "Who is in the cluster?", k: "Problem", x: "Every node in a storage cluster must know which other nodes are alive and which key ranges they own. A central registry works but is one more thing that must itself be highly available. Having every node ping every other node costs n² messages. Gossip gets the same knowledge with **constant work per node**.", s: { t: "graph", n: { a: [0.9, 1.1], b: [2.7, 0.7], c: [4.4, 1.5], d: [1.3, 3.6], e: [3.3, 3.8], f: [5.1, 3.6] }, e: [["a", "b"], ["a", "c"], ["a", "d"], ["a", "e"], ["a", "f"], ["b", "c"], ["b", "d"], ["b", "e"], ["b", "f"], ["c", "d"], ["c", "e"], ["c", "f"], ["d", "e"], ["d", "f"], ["e", "f"]], lab: "everyone pings everyone: 15 links for 6 nodes, ≈ 500,000 for 1,000" } },
    { t: "Tell one random peer", k: "Idea", x: "Once a second, each node picks **one random peer** and they exchange what they know. A node that learns something new starts spreading it too. The number of informed nodes roughly **doubles each round**, like an epidemic, until most nodes know; the last few take a little longer because random picks keep landing on nodes that already know. In total about log₂(n) + ln(n) rounds.", hl: [4, 5, 6, 7, 8, 9, 10], s: { t: "graph", n: { a: [0.9, 1.1], b: [2.7, 0.7], c: [4.4, 1.5], d: [1.3, 3.6], e: [3.3, 3.8], f: [5.1, 3.6] }, e: [["a", "e"], ["e", "c"], ["a", "d"]], ok: ["a", "e", "c", "d"], eh: [["a", "e"], ["e", "c"], ["a", "d"]], badge: { a: "r0", e: "r1", c: "r2", d: "r2" }, lab: "round 2: four of six know" } },
    { t: "Logarithmic spread", k: "Math", x: "Ten nodes need about 5 rounds; ten thousand need about 24. A thousand times more nodes costs about five times more rounds. Each node sends one small message per round regardless of cluster size, so total traffic grows linearly while convergence time grows only logarithmically. Lost messages just delay things by a round.", hl: [12, 13], s: { t: "bars", a: [5, 13, 16, 24], labs: ["10", "100", "1,000", "10,000"], lab: "rounds until all nodes know (one run)" } },
    { t: "Membership by heartbeat", k: "Use", x: "Each node increments its own **heartbeat counter** and gossips a table of {node: counter}. On receiving a table, keep the higher counter per node and note the local time it last went up. A node whose counter **has not increased** for several seconds is suspected; after longer it is declared dead and its ranges are reassigned.", hl: [16, 17, 18, 20, 21, 23, 24, 25], s: { t: "grid", g: [["n1", "14", "now", "alive"], ["n2", "7", "6 s ago", "suspect"], ["n3", "9", "now", "alive"]], cl: ["node", "heartbeat", "last increased", "state"], c: { "1,3": "bad", "1,2": "bad", "0,3": "ok", "2,3": "ok" } } },
    { t: "Detecting failure carefully", k: "Detail", x: "A fixed timeout is either slow or produces false alarms under load. Better detectors ask **other nodes to probe** the suspect before declaring it dead (SWIM), or compute a suspicion level from the history of arrival times (phi-accrual). A wrongly evicted node triggers expensive data movement, so most systems prefer to be slow and sure.", s: { t: "sys", n: [["a", "server", "A", 0, 2], ["b", "server", "B", 3.2, .4], ["c", "server", "C", 3.2, 3.6], ["x", "server", "X ?", 6.4, 2, { badge: "suspect" }]], e: [["a", "x", { bad: 1, lab: "no ack" }], ["a", "b", { lab: "please probe X" }], ["a", "c"], ["b", "x", { dash: 1 }], ["c", "x", { dash: 1 }]], f: [["a", "b", "hc"], ["a", "c", "hc"], ["b", "x", "hc"], ["c", "x", "hc"]] } },
    { t: "Good at, bad at", k: "Judgement", x: "Gossip suits data that is small, tolerates seconds of staleness and converges by a simple rule (higher counter wins): membership, node load, schema versions, ring ownership. It is the wrong tool where everyone must **agree at the same moment**: choosing a leader, granting a lock, committing a transaction. Those need consensus (Raft, Paxos). Cassandra, Dynamo-style stores and Consul use gossip for membership and something stronger for decisions.", s: { t: "grid", g: [["membership, liveness", "gossip"], ["cluster metadata", "gossip"], ["leader election", "consensus"], ["locks, unique allocation", "consensus"]], cl: ["need", "use"], c: { "0,1": "ok", "1,1": "ok", "2,1": "hi", "3,1": "hi" } } },
    { t: "Recap", k: "Recap", x: "Each node tells one random peer per round. Knowledge spreads in O(log n) rounds with constant load per node and no coordinator. It is eventually consistent by design. Use it to know who is there; use consensus to decide who is in charge.", s: { t: "arr", a: ["pick a peer", "exchange", "keep newer", "repeat"], ok: [0, 1, 2, 3], idx: false } },
  ]);
})();
