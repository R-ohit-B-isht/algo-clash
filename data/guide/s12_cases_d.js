(function () {
  const U = ["u", "users", "users", 0, 2];
  const CS = "Case Studies";

  G("sd", CS, "social-graph", "Social graph", "Store who follows whom for a billion people and answer friend-of-friend questions fast.", { mins: 8, level: "Advanced",
    learn: ["Edges stored in both directions", "Mutual friends and second-degree queries", "Sharding a graph and the celebrity problem"],
    code: `
from collections import defaultdict, deque

following, followers = defaultdict(set), defaultdict(set)      # the same edge, indexed both ways
def follow(a, b): following[a].add(b); followers[b].add(a)

for a, b in [("ana", "bo"), ("bo", "ana"), ("ana", "cy"), ("cy", "dee"), ("bo", "dee"),
             ("dee", "eli"), ("eli", "ana"), ("bo", "cy")]:
    follow(a, b)

print(sorted(following["ana"]), sorted(followers["ana"]))
print("mutual follows of ana:", sorted(following["ana"] & followers["ana"]))
print("ana and bo both follow:", sorted(following["ana"] & following["bo"]))

def suggest(me):
    """People followed by the people I follow, ranked by how many of my follows follow them."""
    score = defaultdict(int)
    for friend in following[me]:
        for fof in following[friend]:
            if fof != me and fof not in following[me]: score[fof] += 1
    return sorted(score.items(), key=lambda kv: (-kv[1], kv[0]))
print(suggest("ana"))

def degrees(src, dst):
    seen, q = {src}, deque([(src, 0)])
    while q:
        node, d = q.popleft()
        if node == dst: return d
        for nxt in following[node] - seen: seen.add(nxt); q.append((nxt, d + 1))
print("ana -> eli:", degrees("ana", "eli"), "hops")` }, [
    { t: "The brief", k: "Requirements", x: "Users follow each other (directed, like Twitter) or become friends (two directed edges). Operations: follow and unfollow; list who I follow; list my followers; \"do I follow X?\"; mutual friends; people you may know. One billion users with an average of 200 edges each is **200 billion edges**. Reads dominate, and \"do I follow X?\" runs on every profile and feed render.", s: { t: "graph", n: { ana: [1, 1], bo: [3.4, .6], cy: [3.4, 3.4], dee: [5.6, 2], eli: [1, 3.6] }, e: [["ana", "bo"], ["bo", "ana"], ["ana", "cy"], ["cy", "dee"], ["bo", "dee"], ["dee", "eli"], ["eli", "ana"], ["bo", "cy"]], dir: true, hi: ["ana"] }, st: [["Edges", "200 billion"], ["Raw size", "≈ 3 TB ×2 indexes"]] },
    { t: "An edge is a row, stored twice", k: "Data model", x: "Table `follows(follower_id, followee_id, created_at)` with primary key on both. \"Who do I follow?\" is a range scan on follower_id. But \"who follows me?\" needs the opposite order, so keep a **second copy** keyed (followee_id, follower_id). Sharded by the first column of each, both questions hit one shard. The two copies are written together (transaction on one node, or an event that updates the second with retries).", hl: [3, 4, 10], s: { t: "grid", g: [["ana", "bo"], ["ana", "cy"], ["bo", "ana"], ["bo", "cy"], ["bo", "dee"]], cl: ["follower ▸", "followee"], c: { "0,0": "hi", "1,0": "hi" }, lab: "copy 1, sorted by follower: \"ana follows…\" is two adjacent rows" } },
    { t: "Membership and mutuals", k: "Queries", x: "\"Does ana follow dee?\" is a point lookup on the primary key, and the hottest ones sit in a cache. **Mutual friends** is a set intersection: fetch both sorted lists and merge, or iterate the smaller list and probe the larger. Counts (followers: 1.2 M) are **stored counters**, never `COUNT(*)` over the edges.", hl: [11, 12], s: [{ t: "arr", a: ["bo", "cy"], lab: "ana follows", ok: [1], idx: false }, { t: "arr", a: ["ana", "cy", "dee"], lab: "bo follows", ok: [1], idx: false }] },
    { t: "People you may know", k: "Queries", x: "Friends of friends: for each person I follow, read whom they follow, and count how often each candidate appears. With 200 follows each that is 200 lookups touching 40,000 edges: too slow to do per page view. Compute it **offline in batches** (or incrementally when edges change), store the top 50 per user, and serve from that list. Shortest path between two users is breadth-first search, run from both ends to keep it small.", hl: [14, 15, 16, 17, 18, 19, 20, 21, 23, 24, 25, 26, 27, 28, 29], s: { t: "graph", n: { ana: [1, 2], bo: [3.2, .8], cy: [3.2, 3.2], dee: [5.6, 2] }, e: [["ana", "bo"], ["ana", "cy"], ["bo", "dee"], ["cy", "dee"]], dir: true, hi: ["ana"], ok: ["dee"], badge: { dee: "score 2" } } },
    { t: "Sharding a graph", k: "Scale", x: "A graph has no clean cut: any split leaves edges crossing shards. Shard **by user id** so one user's adjacency list is on one node; a friend-of-friend query then fans out to many shards, which is why it is precomputed. Dedicated graph databases help with deep traversals on a single machine's worth of data; at this size most companies run a purpose-built edge store over sharded SQL or key-value storage with a heavy cache in front.", s: { t: "sys", n: [["a", "server", "Graph API", 0, 2], ["c", "cache", "hot lists", 2.8, .2], ["s1", "db", "shard 0–9", 5.6, .4], ["s2", "db", "shard a–f", 5.6, 3.6], ["w", "worker", "FoF batch", 2.8, 3.8]], e: [["a", "c", { bi: 1 }], ["a", "s1", { bi: 1 }], ["a", "s2", { bi: 1 }], ["w", "s1", { dash: 1 }], ["w", "s2", { dash: 1 }]], f: [["a", "c", "req"], ["a", "s1", "miss"], ["a", "s2", "miss"]] } },
    { t: "Celebrities", k: "Skew", x: "One account with 100 million followers has an adjacency list of a gigabyte. Never load it whole: **paginate with a cursor** on (followee, follower). Do not cache it as a single value. \"Does X follow this celebrity?\" is answered from X's short list, not the celebrity's long one. Fan-out work triggered by such accounts is done on read (the news feed lesson).", s: { t: "bars", a: [200, 180, 240, 100000000], labs: ["ana", "bo", "cy", "star"], bad: [3], lab: "followers per account (not to scale)" } },
    { t: "Recap", k: "Recap", x: "Edges are rows, indexed in both directions, sharded by user. Membership is a key lookup, mutuals an intersection, counts are stored. Second-degree results are precomputed. Giant lists are paginated and never loaded whole.", n: ["say", "\"I store each edge twice, once per direction, so both 'following' and 'followers' are single-shard range scans.\""], s: { t: "arr", a: ["edge ×2", "shard by user", "cache lists", "precompute FoF", "paginate"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);

  G("sd", CS, "swipe-matching", "Dating app: swipes and matches", "Show nearby profiles once, record a billion swipes a day, detect a match the instant it happens.", { mins: 8, level: "Intermediate",
    learn: ["Building a candidate deck", "Detecting a mutual like without a race", "Never showing the same profile twice"],
    code: `
likes, matches, seen = set(), [], {}

def swipe(a, b, liked):
    seen.setdefault(a, set()).add(b)                 # never show b to a again
    if not liked: return "pass"
    likes.add((a, b))
    if (b, a) in likes:                              # the other direction already exists
        pair = tuple(sorted((a, b)))                 # canonical order: one row per pair
        if pair not in matches: matches.append(pair)
        return f"MATCH {pair}"
    return "liked"

print(swipe("ana", "bo", True))
print(swipe("cy", "ana", False))
print(swipe("bo", "ana", True))
print(swipe("bo", "ana", True), matches)             # a retry does not create a second match

PROFILES = {"bo": (2, 27), "cy": (4, 31), "dee": (30, 25), "eli": (1, 45), "fay": (3, 29)}   # km away, age
def deck(me, max_km, ages, n=10):
    lo, hi = ages
    cands = [(km, p) for p, (km, age) in PROFILES.items()
             if km <= max_km and lo <= age <= hi and p not in seen.get(me, ())]
    return [p for _, p in sorted(cands)][:n]
print(deck("ana", max_km=10, ages=(24, 35)))` }, [
    { t: "The brief", k: "Requirements", x: "A user sees a deck of nearby profiles that fit their filters and swipes right (like) or left (pass). When two users like each other it is a **match** and both are notified and can chat. 50 million daily users at 100 swipes each is **5 billion swipes a day**, about 60,000 per second. A profile is never shown twice. Deck loading should take under 200 ms.", s: { t: "sys", n: [U, ["g", "lb", "Gateway", 2.2, 2], ["r", "svc", "Recommendations", 4.8, .4], ["s", "svc", "Swipes", 4.8, 3.6], ["m", "svc", "Matches\n+ chat", 7.6, 3.6]], e: [["u", "g", { bi: 1 }], ["g", "r", { bi: 1 }], ["g", "s"], ["s", "m"]], f: [["u", "g", "req"], ["g", "r", "req"], ["g", "s", "write"], ["s", "m", "ev"]] }, st: [["Swipes", "≈ 60 k/s"]] },
    { t: "Building the deck", k: "Read path", x: "Candidates come from a **geospatial index** (geohash cells around the user: the nearby-search lesson) filtered by age and preferences, minus everyone already seen, then ranked (activity, likelihood of a mutual like, people who already liked you mixed in). This is expensive, so fetch **a batch of 50–100** at a time and keep it on the device or in a cache; refill in the background when it runs low.", hl: [18, 19, 20, 21, 22, 23, 24], s: { t: "arr", a: ["eli 1 km", "bo 2 km", "fay 3 km", "cy 4 km", "dee 30 km"], bad: [0, 4], ok: [1, 2, 3], idx: false, lab: "filters: within 10 km, age 24–35" } },
    { t: "Never twice", k: "Data", x: "The set of profiles a user has seen grows without bound (heavy users pass 100,000). Options: store swipes keyed by swiper and check candidates against them; or keep a **Bloom filter per user** in memory: \"definitely not seen\" is exact, and a rare false \"seen\" merely hides one profile, which is harmless. Swipes themselves are an append-heavy write load, suited to a wide-column store keyed (swiper, swiped).", hl: [4], s: { t: "arr", a: [1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1], hi: [0, 3, 4], lab: "ana's seen-filter: bits for bo are all set → skip bo" } },
    { t: "Detecting the match", k: "Correctness", x: "On a right swipe from A to B, write the like and check whether (B, A) exists. The race: A and B swipe on each other in the same millisecond; each check runs before the other's write lands and **nobody sees a match**. Fix: route both swipes to the same place by keying on the **sorted pair** (min(A,B), max(A,B)) so one shard or one atomic operation handles both; in Redis, a single Lua script that adds A's like and tests B's. The match row has a unique key on the pair, so retries cannot duplicate it.", hl: [6, 7, 8, 9, 10, 11, 13, 14, 15, 16], s: { t: "sys", n: [["a", "client", "ana ♥ bo", 0, .6], ["b", "client", "bo ♥ ana", 0, 3.6], ["s", "svc", "Swipes", 3, 2], ["d", "db", "pair (ana, bo)\nsame shard", 6, 2, { hi: 1 }], ["q", "queue", "match event", 8.8, 2]], e: [["a", "s"], ["b", "s"], ["s", "d", { bi: 1 }], ["d", "q"]], f: [["a", "s", "req"], ["b", "s", "req"], ["s", "d", "write"], ["d", "q", "ev"]] } },
    { t: "After the match", k: "Flow", x: "The match event goes on a queue. Consumers: push a notification to both users (the notifications lesson), create a chat channel, update counters. Left swipes need no such path and can be written in batches. \"Likes you\" lists for paying users read the reverse index: likes keyed by the person liked.", s: { t: "sys", n: [["q", "queue", "match event", 0, 2], ["n", "worker", "Notify both", 3, .4], ["c", "worker", "Open chat", 3, 2], ["k", "worker", "Counters", 3, 3.6], ["p", "ext", "Push", 6, .4]], e: [["q", "n"], ["q", "c"], ["q", "k"], ["n", "p"]], f: [["q", "n", "ev"], ["q", "c", "ev"], ["q", "k", "ev"], ["n", "p", "req"]] } },
    { t: "Hot spots and fairness", k: "Scale", x: "A dense city cell holds millions of profiles and a few popular profiles would appear in every deck. Subdivide dense cells to a finer geohash level, cap how many decks a profile enters per hour, and mix in new users so they are seen. Location updates are frequent but coarse: update the index only when the user moves to a different cell. Photos are served from a CDN; the deck response carries URLs only.", s: { t: "grid", g: [["", "", "", ""], ["", "9 k", "2 M", ""], ["", "4 k", "7 k", ""], ["", "", "", ""]], c: { "1,2": "bad" }, lab: "one cell far denser than its neighbours: split it" } },
    { t: "Recap", k: "Recap", x: "Deck = geo index + filters − seen, ranked, fetched in batches. Seen-set as a per-user Bloom filter. Match detection is an atomic check keyed on the sorted pair, with a unique match row. Everything after a match is asynchronous.", n: ["say", "\"I key the like-check on the sorted pair of ids so both directions land on the same shard and the mutual-like test is atomic.\""], s: { t: "arr", a: ["geo candidates", "filter seen", "rank", "swipe", "atomic pair check", "match event"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "distributed-counter", "Distributed counters", "Count likes and views at a million increments a second without a hot row.", { mins: 8, level: "Intermediate",
    learn: ["Why one row per counter melts", "Sharded counters and batching", "CRDT counters across regions"],
    code: `
import random
from collections import Counter

class ShardedCounter:
    """N sub-counters; a write picks one at random, a read sums them."""
    def __init__(self, n): self.shards = [0] * n
    def incr(self): self.shards[random.randrange(len(self.shards))] += 1
    def value(self): return sum(self.shards)

random.seed(2)
c = ShardedCounter(4)
for _ in range(1000): c.incr()
print(c.shards, c.value())

class Batcher:
    """Each app server adds up locally and flushes one write per key per interval."""
    def __init__(self): self.pending, self.db, self.writes = Counter(), Counter(), 0
    def incr(self, key): self.pending[key] += 1
    def flush(self):
        for key, n in self.pending.items(): self.db[key] += n; self.writes += 1
        self.pending.clear()

b = Batcher()
for i in range(10_000):
    b.incr("video:7" if i % 10 else "video:9")
    if i % 2500 == 2499: b.flush()
print(dict(b.db), "database writes:", b.writes)

class GCounter:
    """Grow-only CRDT: one slot per region; merge takes the max of each slot."""
    def __init__(self, me): self.me, self.slots = me, Counter()
    def incr(self, n=1): self.slots[self.me] += n
    def merge(self, other):
        for k, v in other.slots.items(): self.slots[k] = max(self.slots[k], v)
    def value(self): return sum(self.slots.values())

eu, us = GCounter("eu"), GCounter("us")
eu.incr(5); us.incr(3)
eu.merge(us); us.merge(eu); us.merge(eu)             # merging twice changes nothing
print(eu.value(), us.value())` }, [
    { t: "The brief", k: "Requirements", x: "Show a like count on every post and a view count on every video. A viral item receives **100,000 increments per second**; overall, a million per second across billions of counters. Reads are even more frequent. The displayed number may lag by seconds and need not be exact for views; likes should be exact eventually and never double-count one user.", s: { t: "bars", a: [3, 5, 2, 100000, 4], labs: ["post 1", "post 2", "post 3", "viral", "post 5"], bad: [3], lab: "increments per second (not to scale)" } },
    { t: "One row melts", k: "Problem", x: "`UPDATE posts SET likes = likes + 1 WHERE id = 7` takes a **row lock**. Every concurrent increment queues behind it; at 100,000 per second the queue never drains, and each update also writes to the log and replicas. Reading then writing in the application is worse still: two servers read 41 and both write 42 (a lost update).", s: { t: "sys", n: [["a", "server", "App ×200", 0, 2], ["d", "db", "row: post 7\nlikes", 4, 2, { load: 100, badge: "lock queue" }]], e: [["a", "d", { bad: 1 }]], f: [["a", "d", "write"], ["a", "d", "write"], ["a", "d", "bad"]] }, st: [["p99 write", "seconds", "bad"]] },
    { t: "Split the counter", k: "Fix 1", x: "Give the counter **N sub-rows** (post 7 / shard 0 … 63). Each increment picks one at random, so contention is divided by N. The value is the **sum** of the shards, cached for a second. N can differ per item: 1 for ordinary posts, hundreds for viral ones.", hl: [4, 5, 6, 7, 8, 10, 11, 12, 13], s: [{ t: "arr", a: [237, 258, 242, 263], hi: [3], lab: "4 shards of one counter: writes spread evenly" }, { t: "arr", a: ["Σ = 1000"], ok: [0], idx: false, lab: "read = sum" }] },
    { t: "Batch before writing", k: "Fix 2", x: "Each app server (or a Redis `INCR`) accumulates increments **in memory** and flushes one `+N` per key every second or so. 10,000 increments become a handful of writes. The cost: a crashed server loses up to one interval of counts, acceptable for views. For durability, append each event to a log (Kafka) and let a stream job aggregate and write; the log can be replayed.", hl: [15, 16, 17, 18, 19, 20, 21, 23, 24, 25, 26, 27], s: { t: "sys", n: [["a", "server", "App\n+ local sums", 0, 2], ["k", "queue", "events", 2.8, 2], ["w", "worker", "Aggregator\n1 s windows", 5.6, 2], ["d", "db", "counters", 8.4, .6], ["c", "cache", "hot counts", 8.4, 3.4]], e: [["a", "k"], ["k", "w"], ["w", "d"], ["w", "c"]], f: [["a", "k", "ev"], ["k", "w", "ev"], ["w", "d", "write"], ["w", "c", "write"]] }, st: [["Events", "10,000"], ["DB writes", "8", "ok"]] },
    { t: "Exact likes", k: "Correctness", x: "A like is not just +1: it is a **fact** (user 9 likes post 7) with a unique key, so a double tap or a retry cannot count twice, and an unlike removes it. The count is derived: increment only when the insert succeeded, decrement only when a delete removed a row; a periodic job recounts from the facts and repairs drift. Views have no such fact table; they are deduplicated approximately (per session per time window) or counted with HyperLogLog when \"unique viewers\" is wanted.", s: { t: "grid", g: [["ana", "post 7", "inserted", "+1"], ["ana", "post 7", "duplicate", "0"], ["bo", "post 7", "inserted", "+1"], ["ana", "post 7", "deleted", "−1"]], cl: ["user", "item", "result", "counter"], c: { "1,2": "bad", "1,3": "bad" } } },
    { t: "Across regions", k: "CRDT", x: "With writes accepted in several regions, a shared number cannot be merged safely (\"last write wins\" loses increments). A **grow-only counter** keeps one slot per region; each region increments only its own slot; merging takes the **maximum per slot**; the value is the sum. Merging is safe to repeat and in any order, so replicas converge without coordination. For decrements, keep two such counters (added, removed) and subtract.", hl: [29, 30, 31, 32, 33, 34, 35, 37, 38, 39, 40], s: { t: "grid", g: [["eu", "5", "0", "5"], ["us", "0", "3", "3"], ["after merge", "5", "3", "8"]], cl: ["replica", "eu slot", "us slot", "value"], c: { "2,3": "ok" } } },
    { t: "Recap", k: "Recap", x: "A hot counter on one row is a lock queue. Spread it over sub-counters, batch increments before writing, serve reads from a cache. Exact counts derive from unique facts and are reconciled. Multi-region counters use per-replica slots merged by max.", n: ["say", "\"For views I batch and accept losing a second of counts on a crash; for likes the row per user is the truth and the counter is a cache of it.\""], s: { t: "arr", a: ["shard", "batch", "cache reads", "facts for exactness", "CRDT across regions"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);

  G("sd", CS, "otp-captcha", "One-time codes and CAPTCHA", "Prove the person holds the phone, and that the client is a person, without being a spam cannon.", { mins: 8, level: "Intermediate",
    learn: ["Generating, storing and verifying a one-time code", "Attempt limits and send limits", "Risk-based challenges for bots"],
    code: `
import hashlib, hmac, secrets, struct

store = {}                                            # phone -> record (a cache with expiry in production)
def h(code, salt): return hashlib.sha256((salt + code).encode()).hexdigest()

def send_code(phone, now, ttl=300, cooldown=30):
    rec = store.get(phone)
    if rec and now - rec["sent"] < cooldown: return "wait before resending"
    code = f"{secrets.randbelow(10**6):06d}"          # cryptographic randomness, keeps leading zeros
    salt = secrets.token_hex(8)
    store[phone] = {"hash": h(code, salt), "salt": salt, "exp": now + ttl, "tries": 0, "sent": now}
    return code                                       # handed to the SMS provider, never logged

def verify(phone, code, now, max_tries=5):
    rec = store.get(phone)
    if not rec or now > rec["exp"]: return "expired"
    if rec["tries"] >= max_tries: return "locked"
    rec["tries"] += 1
    if not hmac.compare_digest(rec["hash"], h(code, rec["salt"])): return "wrong"
    del store[phone]                                  # single use
    return "ok"

code = send_code("+91-98", now=0)
print(send_code("+91-98", now=10))
print(verify("+91-98", "000000", 20), verify("+91-98", code, 25), verify("+91-98", code, 26))
send_code("+91-98", now=100)
print([verify("+91-98", "111111", 101) for _ in range(6)][-2:])

def totp(secret, now, step=30, digits=6):             # authenticator apps: no SMS, no storage of codes
    mac = hmac.new(secret, struct.pack(">Q", now // step), hashlib.sha1).digest()
    off = mac[-1] & 15
    return f"{(struct.unpack('>I', mac[off:off + 4])[0] & 0x7fffffff) % 10**digits:0{digits}d}"
print(totp(b"12345678901234567890", 59), totp(b"12345678901234567890", 60) != totp(b"12345678901234567890", 59))` }, [
    { t: "The brief", k: "Requirements", x: "At login or payment, send a 6-digit code to the user's phone or email and check what they type. It must expire in minutes, work once, resist guessing, and arrive within seconds. Separately, decide whether a client is a human before letting it sign up or request codes. **The abuse cases shape the design**: guessing codes, flooding a victim with messages, and making you pay for millions of SMS.", s: { t: "sys", n: [U, ["a", "server", "Auth API", 2.6, 2], ["c", "cache", "codes\n(expiring)", 5.4, .4], ["q", "queue", "send", 5.4, 3.6], ["x", "ext", "SMS / email\nprovider", 8.2, 3.6]], e: [["u", "a", { bi: 1 }], ["a", "c", { bi: 1 }], ["a", "q"], ["q", "x"]], f: [["u", "a", "req"], ["a", "c", "write"], ["a", "q", "ev"], ["q", "x", "req"]] } },
    { t: "Generate and store", k: "Design", x: "Use a **cryptographic** random generator (ordinary random numbers are predictable). Store in a cache with a **time to live** equal to the validity (5 minutes), keyed by phone and purpose. Store a **salted hash** of the code, not the code: a leaked cache or log then reveals nothing. A new request replaces the old code. No database is needed: losing the cache costs users one retry.", hl: [3, 4, 6, 7, 8, 9, 10, 11, 12], s: { t: "grid", g: [["key", "otp:login:+91-98"], ["hash", "9f2c…e1"], ["tries", "0"], ["expires in", "300 s"]], cl: ["field", "value"], c: { "3,1": "hi" } } },
    { t: "Verify", k: "Design", x: "Look up the record; missing or expired means \"expired\". **Count the attempt first**, then compare using a constant-time comparison. On success **delete** the record so the code works once. Six digits is a million possibilities; with 5 tries per code the chance of guessing is 5 in a million. Without the attempt cap an attacker tries all million in minutes.", hl: [14, 15, 16, 17, 18, 19, 20, 21, 23, 24, 25, 26, 27], s: { t: "arr", a: ["wrong", "wrong", "wrong", "wrong", "wrong", "locked"], bad: [0, 1, 2, 3, 4], hi: [5], idx: false, lab: "attempts on one code" } },
    { t: "Limit the sending", k: "Abuse", x: "Sending costs money and annoys the recipient. Apply rate limits on several keys at once: per phone (1 per 30 seconds, 5 per hour), per IP address, per device, and a global budget per country with an alarm (attackers send to premium-rate numbers they own: SMS pumping fraud). Lengthen the cool-down on each resend. Always answer the same way whether or not the number has an account, so the endpoint does not reveal who is registered.", s: { t: "grid", g: [["per phone", "5 / hour", "protects the victim"], ["per IP / device", "20 / hour", "stops one attacker"], ["per country", "budget + alarm", "stops fraud bills"], ["verify tries", "5 / code", "stops guessing"]], cl: ["limit", "value", "why"] } },
    { t: "Delivery", k: "Reliability", x: "Sending goes through a queue to an external provider with a short timeout. If the first provider fails or is slow, **fail over** to a second, reusing the same code so two messages cannot disagree. Track delivery receipts per provider and route by success rate per country. Offer a fallback channel (voice call, email). Where possible prefer **authenticator apps**: the code is computed from a shared secret and the current 30-second window, so nothing is sent or stored per login.", hl: [29, 30, 31, 32, 33], s: { t: "sys", n: [["q", "queue", "send", 0, 2], ["w", "worker", "Sender", 2.6, 2], ["p1", "ext", "Provider A", 5.6, .4, { down: 1 }], ["p2", "ext", "Provider B", 5.6, 3.6], ["u", "users", "phone", 8.4, 3.6]], e: [["q", "w"], ["w", "p1", { bad: 1 }], ["w", "p2"], ["p2", "u"]], f: [["q", "w", "ev"], ["w", "p1", "bad"], ["w", "p2", "req"], ["p2", "u", "res"]] } },
    { t: "CAPTCHA: human or script?", k: "Bots", x: "A challenge is the last step, not the first. Score each request from signals: IP reputation, request rate, device fingerprint, whether the browser runs JavaScript and behaves like one, account age. **Low risk passes silently; medium gets a challenge; high is blocked.** The challenge itself: the server creates a puzzle, stores the answer under a random token with a short expiry, and the form submits token plus answer; the token is single-use, and a solved token is bound to that session so it cannot be farmed and resold.", s: { t: "sys", n: [U, ["r", "svc", "Risk score", 2.8, 2, { hi: 1 }], ["p", "server", "Pass", 5.8, .2], ["c", "svc", "Challenge", 5.8, 2], ["b", "lock", "Block", 5.8, 3.8]], e: [["u", "r"], ["r", "p", { lab: "low" }], ["r", "c", { lab: "medium" }], ["r", "b", { lab: "high", bad: 1 }]], f: [["u", "r", "req"], ["r", "p", "req"], ["r", "c", "req"], ["r", "b", "bad"]] } },
    { t: "Recap", k: "Recap", x: "Random code, hashed, in an expiring cache; count attempts before comparing; delete on success. Limit sends per phone, IP and country. Queue delivery with provider failover. Score risk first and challenge only the doubtful.", n: ["say", "\"The code lives only as a salted hash with a five-minute expiry and five attempts, and the send endpoint is rate-limited per phone, per IP and per country.\""], s: { t: "arr", a: ["risk check", "rate limit", "generate + hash", "send", "verify ≤ 5", "delete"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "workflow-engine", "Workflow orchestration", "Run a ten-step business process across services so it survives crashes and can undo itself.", { mins: 9, level: "Advanced",
    learn: ["Orchestration vs choreography", "Durable execution by recording every step", "Compensation (sagas), retries and timers"],
    code: `
class Crash(Exception): pass

def run(workflow_id, steps, history, crash_after=None):
    """Replay finished steps from history; execute and record the rest. Undo in reverse on failure."""
    done = []
    for i, (name, action, undo) in enumerate(steps):
        key = (workflow_id, name)
        if key in history:
            print("  skip  ", name, "(already recorded)")
        else:
            try: history[key] = action()
            except ValueError as e:
                print("  FAILED", name, "->", e)
                for n, u in reversed(done): print("  undo  ", n); u()
                return "compensated"
            print("  ran   ", name)
            if crash_after == name: raise Crash(name)
        done.append((name, undo))
    return "completed"

log = []
def step(name, fail=False):
    def action():
        if fail: raise ValueError("card declined")
        log.append(name); return "ok"
    return (name, action, lambda: log.append("undo " + name))

order = [step("reserve stock"), step("charge card"), step("book courier"), step("send email")]
history = {}
try: run("order-1", order, history, crash_after="charge card")
except Crash: print("worker crashed; another worker picks the workflow up")
print(run("order-1", order, history))
print(log)

log.clear()
print(run("order-2", [step("reserve stock"), step("charge card", fail=True), step("book courier")], {}))
print(log)` }, [
    { t: "The brief", k: "Requirements", x: "Placing an order means: reserve stock, charge the card, book a courier, send an email; other processes wait days for a human approval. Each step calls a different service and any may fail or time out. Requirements: the process **finishes or is cleanly undone**, even if machines crash mid-way; no step's effect happens twice; long waits (hours to months) cost nothing; operators can see where each instance is.", s: { t: "arr", a: ["reserve stock", "charge card", "book courier", "send email"], hi: [1], idx: false, lab: "one order = one workflow instance" } },
    { t: "Choreography or orchestration", k: "Choice", x: "**Choreography**: each service reacts to the previous one's event. Nothing central, loosely coupled, but the process exists only as a chain of subscriptions: hard to see, change, or time out as a whole. **Orchestration**: one workflow definition calls each step and decides what is next; the flow is in one place and its state is queryable. For more than three or four steps, or anything needing compensation, orchestrate.", s: { t: "sys", n: [["o", "svc", "Orchestrator", 3.6, 2, { hi: 1 }], ["a", "server", "Stock", 0, .2], ["b", "server", "Payments", 0, 3.8], ["c", "server", "Courier", 7.2, .2], ["d", "server", "Email", 7.2, 3.8]], e: [["o", "a", { bi: 1 }], ["o", "b", { bi: 1 }], ["o", "c", { bi: 1 }], ["o", "d", { bi: 1 }]], f: [["o", "a", "req"], ["o", "b", "req"], ["o", "c", "req"], ["o", "d", "req"]] } },
    { t: "Durable execution", k: "Core idea", x: "The engine keeps an append-only **history** per workflow: step scheduled, step completed with result, timer started, signal received. Workers hold no state. If a worker dies, another loads the history and **replays** the workflow code: steps already recorded return their saved result instantly without running again; execution continues from the first unrecorded step. This is why workflow code must be deterministic (no random numbers or clock reads except through the engine).", hl: [3, 4, 5, 6, 7, 8, 9, 10, 11, 16, 17, 18, 19, 29, 30, 31, 32, 33], s: { t: "grid", g: [["1", "reserve stock", "completed"], ["2", "charge card", "completed"], ["—", "worker crash", ""], ["3", "book courier", "scheduled"]], cl: ["#", "step", "state"], c: { "0,2": "ok", "1,2": "ok", "2,1": "bad", "3,2": "hi" }, lab: "history of order-1: the new worker skips 1 and 2" } },
    { t: "The engine", k: "Architecture", x: "A workflow **service** persists histories in a database and puts tasks on **task queues**. **Workers** (your code) poll the queues, run a step, and report the result. Each task has a lease: no report in time means it is redelivered. Because of that, steps run **at least once**, so each is given an idempotency key (workflow id + step name) which downstream services use to ignore repeats.", s: { t: "sys", n: [["s", "server", "Workflow\nservice", 0, 2], ["d", "db", "histories", 2.8, .2], ["q", "queue", "task queues", 2.8, 3.8], ["w", "worker", "Workers", 5.6, 3.8], ["x", "svc", "Stock · Pay ·\nCourier", 8.4, 3.8]], e: [["s", "d", { bi: 1 }], ["s", "q"], ["q", "w"], ["w", "x", { bi: 1 }], ["w", "s", { lab: "result", dash: 1 }]], f: [["s", "q", "ev"], ["q", "w", "ev"], ["w", "x", "req"], ["w", "s", "write"], ["s", "d", "write"]] } },
    { t: "When a step fails: compensate", k: "Saga", x: "There is no transaction spanning four services. Instead each step has a **compensating action** (release stock, refund card, cancel courier). If step 3 fails for good, the engine runs the compensations for steps 2 and 1 **in reverse order**. Compensations must be idempotent and must eventually succeed, so they are retried indefinitely. Some effects cannot be undone (an email): order steps so those come last.", hl: [12, 13, 14, 15, 35, 36, 37], s: { t: "arr", a: ["reserve stock ✓", "charge card ✗", "book courier", "undo: release stock"], ok: [0], bad: [1], dim: [2], hi: [3], idx: false } },
    { t: "Retries, timeouts, timers, signals", k: "Details", x: "Each step declares a **retry policy** (exponential backoff, a maximum, and which errors are permanent: \"card declined\" is not retried) and a **timeout**. A **timer** (\"wait 3 days, then send a reminder\") is a row with a due time; nothing sits in memory while waiting. A **signal** is an external event delivered to a waiting workflow (\"manager approved\"). Changing workflow code while instances are running needs versioning: old instances replay against the old path.", s: { t: "grid", g: [["transient error", "retry with backoff"], ["permanent error", "compensate"], ["no answer", "timeout, then retry"], ["wait 3 days", "durable timer"], ["human approval", "signal"]], cl: ["situation", "mechanism"] } },
    { t: "Scale and operations", k: "Scale", x: "Shard workflows by id across history shards; each shard is owned by one service node at a time. Workers scale independently per task queue, so a slow integration cannot starve the others. Long histories are truncated by \"continue as new\" (start a fresh instance carrying the state). Operators need: search by status, a view of each history, and the ability to retry, skip or cancel a stuck instance.", s: { t: "sys", n: [["s1", "server", "History\nshard 1", 0, .4], ["s2", "server", "History\nshard 2", 0, 3.6], ["q1", "queue", "payments", 3.2, .4], ["q2", "queue", "email", 3.2, 3.6, { badge: "slow" }], ["w1", "worker", "Pay workers ×20", 6.4, .4], ["w2", "worker", "Email workers ×3", 6.4, 3.6]], e: [["s1", "q1"], ["s2", "q2"], ["s1", "q2"], ["q1", "w1"], ["q2", "w2"]], f: [["s1", "q1", "ev"], ["q1", "w1", "ev"], ["q2", "w2", "ev"]] } },
    { t: "Recap", k: "Recap", x: "Orchestrate multi-step processes from one definition. Record every step in a durable history and resume by replay. Steps are at-least-once with idempotency keys. Failures trigger compensations in reverse. Waiting is a stored timer, not a sleeping thread.", n: ["say", "\"I can't have one transaction across services, so each step has a compensating action and the orchestrator's history tells it exactly what to undo.\""], s: { t: "arr", a: ["definition", "history", "task queue", "idempotent step", "compensate", "timer / signal"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "price-tracker", "Price-drop tracker", "Watch 500 million product pages and alert each user when their target price is hit.", { mins: 8, level: "Intermediate",
    learn: ["Scheduling re-checks by priority", "Matching a price change to subscribers efficiently", "Alerting once, not on every fluctuation"],
    code: `
import bisect, heapq
from collections import defaultdict

subs = defaultdict(list)                     # product -> sorted [(target_price, user)]
def watch(user, product, target): bisect.insort(subs[product], (target, user))

def on_price(product, old, new):
    """Notify users whose target lies in [new, old): crossed by this drop, not already alerted."""
    if new >= old: return []
    lst = subs[product]
    lo = bisect.bisect_left(lst, (new, ""))
    hi = bisect.bisect_left(lst, (old, ""))
    return [u for _, u in lst[lo:hi]]

watch("ana", "tv", 400); watch("bo", "tv", 450); watch("cy", "tv", 300); watch("dee", "tv", 480)
print(on_price("tv", 500, 460))      # crosses 480
print(on_price("tv", 460, 420))      # crosses 450; dee is not told again
print(on_price("tv", 420, 470))      # a rise notifies nobody
print(on_price("tv", 470, 390))      # crosses 450 and 400

queue = []
def schedule(product, now, watchers, changes_per_day):
    interval = max(0.25, 24 / (1 + watchers ** 0.5 + 4 * changes_per_day))       # hours
    heapq.heappush(queue, (round(now + interval, 2), product))
for p, w, c in [("tv", 9000, 3), ("lamp", 4, 0.1), ("phone", 250000, 6)]: schedule(p, 0, w, c)
print(sorted(queue))` }, [
    { t: "The brief", k: "Requirements", x: "Users paste a product link and a target price; the system emails them when the price falls to it. It also shows a price-history chart. 50 million users watch 500 million products across many shops. Prices are learned by **fetching** product pages or shop feeds; no shop pushes changes. A notification should arrive within an hour of the drop, once.", s: { t: "sys", n: [["s", "worker", "Scheduler", 0, 2], ["f", "worker", "Fetchers", 2.6, 2], ["x", "ext", "Shops", 2.6, 4.2], ["k", "queue", "price\nchanges", 5.2, 2], ["m", "worker", "Matcher", 7.8, 2], ["n", "svc", "Notifications", 10.4, 2]], e: [["s", "f"], ["f", "x", { bi: 1 }], ["f", "k"], ["k", "m"], ["m", "n"]], f: [["s", "f", "ev"], ["f", "x", "req"], ["f", "k", "ev"], ["k", "m", "ev"], ["m", "n", "ev"]] } },
    { t: "How often to check", k: "Scheduling", x: "500 million fetches an hour is 140,000 per second, and shops will block you. Fetch by **priority**: products with many watchers and volatile prices every 15 minutes, a lamp watched by four people a few times a day. Keep `next_check_at` per product in a priority queue or an indexed column (the cron lesson) and recompute it after each fetch. Respect per-shop rate limits (the crawler's politeness rules) and prefer official feeds or APIs where they exist.", hl: [21, 22, 23, 24, 25, 26], s: { t: "bars", a: [0.25, 0.25, 7.06], labs: ["phone", "tv", "lamp"], hi: [0], lab: "hours until the next check" } },
    { t: "Fetch and extract", k: "Pipeline", x: "Fetchers download the page or call the feed, extract price, currency and stock status, and compare with the stored latest price. **Only a change** produces an event; unchanged prices just update `last_checked`. Extraction breaks whenever a shop redesigns, so validate (a price that drops 95% is probably a parsing error: hold it for a second fetch before alerting) and monitor extraction success per shop.", s: { t: "arr", a: ["fetch", "extract", "validate", "changed?", "emit event"], hi: [2], ok: [4], idx: false } },
    { t: "Matching subscribers", k: "Core", x: "A popular product has 250,000 watchers; scanning them all on each change is wasteful. Keep each product's subscriptions **sorted by target price**. When the price moves from old to new, the users to alert are exactly those with `new ≤ target < old`: a **range query** found by two binary searches. In SQL: an index on (product_id, target_price) and `WHERE target_price >= :new AND target_price < :old`.", hl: [4, 5, 7, 8, 9, 10, 11, 12, 13, 15], s: [{ t: "arr", a: ["cy 300", "ana 400", "bo 450", "dee 480"], ok: [3], lab: "price 500 → 460: range [460, 500)", idx: false }, { t: "arr", a: ["cy 300", "ana 400", "bo 450", "dee 480"], ok: [1, 2], lab: "price 470 → 390: range [390, 470)", idx: false }] },
    { t: "Alert once", k: "Correctness", x: "The half-open range already avoids re-alerting on a further drop. But prices oscillate (449, 451, 449), which would notify at every dip. Record a **notified** flag or timestamp on the subscription and reset it only when the price has risen clearly above the target again (hysteresis), or allow one alert per subscription per day. The notification event carries (subscription id, price change id) as its idempotency key.", hl: [16, 17, 18, 19], s: { t: "bars", a: [460, 449, 451, 449, 452, 448], hi: [1], dim: [3, 5], lab: "target 450: notify at the first crossing only" } },
    { t: "Price history", k: "Storage", x: "Each change appends (product, time, price) to a time-series table partitioned by time; storing only changes keeps it small. The chart reads one product's range and is cacheable. Rollups (daily low) serve long ranges. The latest price per product lives in a key-value store for the comparison step.", s: { t: "bars", a: [500, 500, 460, 420, 470, 390], labs: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], ok: [5], lab: "tv: stored as 5 change rows" } },
    { t: "Recap", k: "Recap", x: "Priority-based re-check schedule under per-shop limits; emit events only on change; match by a range query over targets sorted per product; alert once with hysteresis; hand off to the notification system; keep history as change rows.", n: ["say", "\"I index subscriptions by product and target price, so a price drop becomes a range query for the targets it just crossed.\""], s: { t: "arr", a: ["schedule", "fetch", "diff", "range match", "dedupe", "notify"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);
})();
