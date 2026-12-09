(function () {
  const U = ["u", "users", "users", 0, 2];
  const WS = "Whole Systems";
  G("sd", WS, "hld-lld", "HLD and LLD", "A repeatable way to work through any design question.", { mins: 8, level: "Intermediate",
    learn: ["The steps of a design interview", "High-level design: boxes and data flow", "Low-level design: classes and interfaces"],
    code: `
from abc import ABC, abstractmethod
from dataclasses import dataclass

@dataclass
class Vehicle:
    plate: str
    size: int                      # 1 = bike, 2 = car, 4 = truck

class FeePolicy(ABC):
    @abstractmethod
    def fee(self, hours: float) -> int: ...

class HourlyFee(FeePolicy):
    def __init__(self, rate): self.rate = rate
    def fee(self, hours): return int(-(-hours // 1)) * self.rate

class ParkingLot:
    def __init__(self, spots, policy: FeePolicy):
        self.free, self.parked, self.policy = spots, {}, policy

    def park(self, v: Vehicle, now):
        if self.free < v.size: raise ValueError("full")
        self.free -= v.size
        self.parked[v.plate] = (v, now)

    def leave(self, plate, now):
        v, since = self.parked.pop(plate)
        self.free += v.size
        return self.policy.fee((now - since) / 3600)` }, [
    { t: "1. Clarify", k: "Step", x: "Never start drawing. Ask what the system must **do** (functional requirements) and how well (non-functional: scale, latency, availability, consistency). Agree what is out of scope. Five minutes here saves the interview.", n: ["say", "\"Before designing, let me confirm the core features and the scale we are aiming for.\""], s: { t: "grid", g: [["shorten a URL", "100 M URLs / month"], ["redirect", "p99 < 100 ms"], ["custom alias?", "99.99% available"]], cl: ["functional", "non-functional"], c: { "0,0": "ok", "1,0": "ok", "2,0": "soft" } } },
    { t: "2. Estimate", k: "Step", x: "Turn the scale into numbers: requests per second, read-to-write ratio, storage per year. They decide whether you need one database or twenty.", s: { t: "bars", a: [40, 4000, 6], labs: ["writes/s", "reads/s", "TB / 5 yr"], hi: [1], lab: "napkin math" }, st: [["Read : write", "100 : 1"], ["Conclusion", "read-heavy → cache", "ok"]] },
    { t: "3. API and data", k: "Step", x: "Write the handful of endpoints and the main tables or keys. This pins down exactly what the boxes must do.\n\n`POST /urls {long} → {short}` · `GET /{code} → 301` · table `urls(code PK, long_url, user_id, created_at)`", s: { t: "grid", g: [["POST", "/urls", "create"], ["GET", "/{code}", "redirect"], ["DELETE", "/urls/{code}", "remove"]], cl: ["verb", "path", "does"] } },
    { t: "4. High-level design", k: "HLD", x: "Draw the major components and how a request flows through them: clients, load balancer, services, databases, caches, queues. Start with the **simplest thing that works**, then walk one read and one write through it aloud.", s: { t: "sys", n: [U, ["lb", "lb", "Load\nbalancer", 2, 2], ["a", "server", "API", 4, 2], ["c", "cache", "Cache", 6.2, .6], ["db", "db", "database", 6.2, 3.4]], e: [["u", "lb", { bi: 1 }], ["lb", "a"], ["a", "c", { bi: 1 }], ["a", "db", { bi: 1 }]], f: [["u", "lb", "req"], ["lb", "a", "req"], ["a", "c", "req"], ["a", "db", "miss"]] } },
    { t: "5. Deep dive and trade-offs", k: "HLD", x: "Find the bottleneck and the single points of failure, and fix them one at a time: replicate, cache, shard, queue. For each choice, say what you gain **and what it costs**.", n: ["key", "There is no perfect design. Interviewers grade the reasoning about trade-offs."], s: { t: "sys", n: [U, ["lb", "lb", "Load\nbalancer", 2, 2], ["a", "server", "API ×3", 4, 2], ["c", "cache", "Cache", 6.2, .2], ["db", "db", "primary", 6.2, 2], ["r", "db", "replicas", 6.2, 3.8, { hi: 1 }]], e: [["u", "lb", { bi: 1 }], ["lb", "a"], ["a", "c", { bi: 1 }], ["a", "db"], ["a", "r"], ["db", "r", { dash: 1 }]], f: [["a", "c", "req"], ["a", "r", "req"], ["db", "r", "rep"]] } },
    { t: "Low-level design", k: "LLD", x: "An LLD question (\"design a parking lot\") zooms into **one** box: classes, their responsibilities, relationships and interfaces. Find the nouns (entities) and verbs (methods), keep each class to one job, and put what varies behind an interface, as with the fee policy here.", hl: [9, 10, 11, 13, 14, 15, 17, 18, 19], s: { t: "grid", g: [["ParkingLot", "tracks spots, parks, releases"], ["Vehicle", "plate and size"], ["FeePolicy", "interface: fee(hours)"], ["HourlyFee", "one FeePolicy"], ["DailyFee", "another FeePolicy"]], cl: ["class", "one job"], c: { "2,0": "hi", "2,1": "hi", "3,0": "soft", "4,0": "soft" } } },
    { t: "Recap", k: "Recap", x: "**HLD**: requirements → estimates → API and data → diagram → deep dive → trade-offs. **LLD**: requirements → entities → relationships → interfaces → code for the core flow → extensions. Talk the whole time; a quiet correct design scores below a narrated good one.", n: ["say", "\"I'll start simple, then scale the parts the numbers say will break.\""], s: { t: "arr", a: ["clarify", "estimate", "API + data", "diagram", "deep dive"], ok: [0, 1, 2, 3, 4], idx: false, lab: "the order, every time" } },
  ]);
  G("sd", WS, "url-shortener", "Design a URL shortener", "Short codes in, redirects out: a read-heavy system built up step by step.", { mins: 9, level: "Intermediate",
    learn: ["Generating short unique codes", "Making redirects fast", "Scaling storage and counting clicks"],
    code: `
ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def encode(n):                              # base 62
    s = ""
    while n:
        n, r = divmod(n, 62)
        s = ALPHABET[r] + s
    return s or "0"

def shorten(long_url):
    code = encode(id_generator.next_id())   # unique number → short text
    db.put(code, long_url)
    return f"https://sho.rt/{code}"

def redirect(code):
    url = cache.get(code)
    if url is None:
        url = db.get(code)
        if url is None: return 404
        cache.set(code, url, ttl=86400)
    events.send({"code": code, "ts": now()})   # count clicks off the request path
    return 302, url` }, [
    { t: "Requirements", k: "Clarify", x: "Create a short link for a long URL; visiting the short link redirects. 100 million new links a month, 100 reads per write, redirects under 100 ms, links never lost.", s: { t: "bars", a: [40, 4000], labs: ["writes/s", "reads/s"], hi: [1], lab: "traffic" }, st: [["New links", "40/s"], ["Redirects", "4,000/s"], ["Storage, 5 yr", "≈ 3 TB"]] },
    { t: "Simplest version", k: "v1", x: "One service, one table: `code → long_url`. `POST` inserts a row; `GET /{code}` looks it up and returns a redirect.", s: { t: "sys", n: [U, ["a", "server", "API", 3.2, 2], ["db", "db", "code → url", 6.2, 2]], e: [["u", "a", { bi: 1 }], ["a", "db", { bi: 1 }]], f: [["u", "a", "req"], ["a", "db", "req"], ["db", "a", "res"], ["a", "u", "res"]] } },
    { t: "Making the code", k: "Key decision", x: "Option A: hash the URL and keep 7 characters; collisions must be detected and retried. Option B: take a **unique number** and write it in **base 62**. Seven characters cover 62⁷ ≈ 3.5 trillion links with no collisions at all.", hl: [3, 4, 5, 6, 7, 8, 10, 11], s: [{ t: "arr", a: [1, 2, 5, 0, 0, 0], idx: false, lab: "id = 125,000" }, { t: "arr", a: ["w", "w", "8"], idx: false, ok: [0, 1, 2], lab: "base 62 → sho.rt/ww8" }], st: [["7 characters", "3.5 trillion codes", "ok"], ["Collisions", "none", "ok"]] },
    { t: "Where ids come from", k: "Key decision", x: "A single counter is a bottleneck. Give each API server a **range** of ids (a block of 1,000,000 from a small coordinator) or use a Snowflake-style generator. If guessable codes are a concern, shuffle the bits or add a random suffix.", s: { t: "sys", n: [["r", "id", "Range\nallocator", .8, 2], ["a1", "server", "API 1", 4.4, .6, { badge: "ids 1M–2M" }], ["a2", "server", "API 2", 4.4, 3.4, { badge: "ids 2M–3M" }]], e: [["r", "a1"], ["r", "a2"]], f: [["r", "a1", "res"], ["r", "a2", "res"]] } },
    { t: "Fast redirects", k: "Scale reads", x: "Reads dominate and a link's target never changes: perfect for a **cache**. Most traffic goes to a small set of popular links, so a modest cache gives a very high hit rate.", hl: [15, 16, 17, 18, 19, 20], ch: ["+ Cache in front of the database"], s: { t: "sys", n: [U, ["lb", "lb", "Load\nbalancer", 2, 2], ["a", "server", "API ×4", 4, 2], ["c", "cache", "Cache", 6.2, .6, { hi: 1 }], ["db", "db", "database", 6.2, 3.4]], e: [["u", "lb", { bi: 1 }], ["lb", "a"], ["a", "c", { bi: 1 }], ["a", "db", { dash: 1 }]], f: [["u", "lb", "req"], ["lb", "a", "req"], ["a", "c", "req"], ["c", "a", "res"]] }, st: [["Cache hit rate", "95%", "ok"], ["Redirect p99", "15 ms", "ok"]] },
    { t: "Storage", k: "Scale data", x: "The data is pure key → value with no joins: a natural fit for a **key-value store** partitioned by code. Replicate each partition three times so no link is ever lost.", s: { t: "sys", n: [["a", "server", "API", .6, 2], ["s0", "db", "codes 0–k", 4.4, .2], ["s1", "db", "codes l–K", 4.4, 2], ["s2", "db", "codes L–Z", 4.4, 3.8]], e: [["a", "s0"], ["a", "s1"], ["a", "s2"]], f: [["a", "s1", "req"], ["s1", "a", "res"]] } },
    { t: "Counting clicks", k: "Extra", x: "Do not update a counter in the database on every redirect. Emit an **event** and let a stream job aggregate clicks per link per minute. Use a `302` redirect (not a cached `301`) so every click still reaches you.", hl: [21, 22], s: { t: "sys", n: [["a", "server", "API", .6, 2], ["q", "queue", "Click\nevents", 3.2, 2], ["w", "worker", "Aggregator", 5.6, 2], ["d", "db", "stats", 7, 3.6]], e: [["a", "q"], ["q", "w"], ["w", "d"]], f: [["a", "q", "ev"], ["q", "w", "ev"], ["w", "d", "write"]] } },
    { t: "Recap", k: "Recap", x: "Base-62 codes from unique ids, a key-value store, a cache for the read path, events for analytics. Also mention: custom aliases (check uniqueness), expiry, rate limiting on creation, and blocking malicious targets.", n: ["say", "\"It is read-heavy at 100:1 with immutable values, so the read path is cache first, then a replicated key-value store.\""], s: { t: "sys", n: [U, ["lb", "lb", "Load\nbalancer", 1.9, 2], ["a", "server", "API", 3.8, 2], ["c", "cache", "Cache", 5.8, .2], ["db", "db", "KV store", 5.8, 2], ["q", "queue", "Events", 5.8, 3.8]], e: [["u", "lb", { bi: 1 }], ["lb", "a"], ["a", "c", { bi: 1 }], ["a", "db", { bi: 1 }], ["a", "q"]], f: [["u", "lb", "req"], ["lb", "a", "req"], ["a", "c", "req"], ["a", "q", "ev"]] } },
  ]);
  G("sd", WS, "news-feed", "Design a news feed", "Showing each user the latest posts from everyone they follow.", { mins: 9, level: "Advanced",
    learn: ["Fan-out on read versus on write", "The celebrity problem", "A hybrid design"],
    code: `
def post(author_id, text):
    post_id = posts.insert(author_id, text)
    queue.send({"post_id": post_id, "author": author_id})   # fan out in the background

def fanout_worker(msg):
    if follower_count(msg["author"]) > 100_000:
        return                                   # celebrity: merged in at read time
    for follower in followers(msg["author"]):
        cache.lpush(f"feed:{follower}", msg["post_id"])
        cache.ltrim(f"feed:{follower}", 0, 799)  # keep the newest 800

def get_feed(user_id, n=20):
    ids = cache.lrange(f"feed:{user_id}", 0, n - 1)
    for celeb in celebrities_followed(user_id):
        ids += recent_post_ids(celeb, n)
    return posts.get_many(sorted(ids, reverse=True)[:n])` }, [
    { t: "Requirements", k: "Clarify", x: "Users post, follow others, and open a feed of recent posts from the people they follow. 300 million daily users, feeds must load in under 200 ms, and a new post may take a few seconds to appear.", s: { t: "bars", a: [1, 100], labs: ["posts", "feed reads"], hi: [1], lab: "read-heavy: 100 feed loads per post" }, st: [["Feed reads", "≈ 100,000/s", "warn"], ["Posts", "≈ 1,000/s"]] },
    { t: "Pull: build on read", k: "Option 1", x: "When a user opens the app, fetch the recent posts of each of the 500 people they follow and merge them. Writing is trivial. Reading is 500 queries and a sort, on the hottest path in the system.", s: { t: "sys", n: [U, ["a", "server", "Feed\nservice", 2.8, 2, { load: 95 }], ["d1", "db", "posts A", 6, .2], ["d2", "db", "posts B", 6, 2], ["d3", "db", "posts …", 6, 3.8]], e: [["u", "a", { bi: 1 }], ["a", "d1"], ["a", "d2"], ["a", "d3"]], f: [["u", "a", "req"], ["a", "d1", "req"], ["a", "d2", "req"], ["a", "d3", "req"]] }, st: [["Write cost", "1 insert", "ok"], ["Read cost", "500 queries", "bad"]] },
    { t: "Push: build on write", k: "Option 2", x: "Keep a ready-made feed list per user in a cache. When someone posts, a background worker adds the post id to **each follower's list**. Reading a feed is now one cache lookup.", hl: [1, 2, 3, 8, 9, 10], ch: ["+ Per-user feed cache", "+ Fan-out workers"], s: { t: "sys", n: [["p", "client", "Author", 0, 2], ["a", "server", "Post\nservice", 2, 2], ["q", "queue", "Queue", 4, 2], ["w", "worker", "Fan-out", 5.8, 2], ["c", "cache", "feed:bo", 7, .2], ["c2", "cache", "feed:cy", 7, 3.8]], e: [["p", "a"], ["a", "q"], ["q", "w"], ["w", "c"], ["w", "c2"]], f: [["p", "a", "write"], ["a", "q", "ev"], ["q", "w", "ev"], ["w", "c", "write"], ["w", "c2", "write"]] }, st: [["Write cost", "1 per follower", "warn"], ["Read cost", "1 lookup", "ok"]] },
    { t: "The celebrity problem", k: "Catch", x: "An account with 50 million followers posts. Push means 50 million list updates for one post: minutes of work and a huge spike, for followers many of whom will not open the app today.", s: { t: "bars", a: [1, 2, 50], labs: ["you", "popular", "celebrity"], bad: [2], lab: "list writes per post (millions for the last bar)" }, st: [["Writes for one post", "50,000,000", "bad"]] },
    { t: "Hybrid", k: "Design", x: "**Push** for ordinary accounts; **pull** for the few celebrities. At read time, take the user's precomputed list and merge in recent posts from the celebrities they follow.", hl: [6, 7, 12, 13, 14, 15, 16], s: { t: "sys", n: [U, ["a", "server", "Feed\nservice", 2.8, 2], ["c", "cache", "feed:user", 6, .6, { badge: "pushed" }], ["d", "db", "celebrity\nposts", 6, 3.4, { badge: "pulled" }]], e: [["u", "a", { bi: 1 }], ["a", "c", { bi: 1 }], ["a", "d", { bi: 1 }]], f: [["u", "a", "req"], ["a", "c", "req"], ["a", "d", "req"], ["a", "u", "res"]] }, st: [["Read cost", "1 lookup + a few queries", "ok"], ["Worst write", "100,000", "ok"]] },
    { t: "The rest of the system", k: "Fill in", x: "Feed lists hold **ids only**; post bodies come from a post store and cache, media from a CDN. Lists are capped at a few hundred entries. Use **cursor pagination** (\"older than id X\"), not page numbers, so new posts do not shift the pages.", s: { t: "sys", n: [U, ["a", "server", "Feed\nservice", 2.4, 2], ["c", "cache", "feed ids", 5, .2], ["p", "db", "posts", 5, 2], ["m", "cdn", "media CDN", 5, 3.8]], e: [["u", "a", { bi: 1 }], ["a", "c"], ["a", "p"], ["u", "m", { dash: 1 }]], f: [["a", "c", "req"], ["a", "p", "req"]] } },
    { t: "Recap", k: "Recap", x: "The core trade is **when to do the work**: at write time (fast reads, expensive posts) or at read time (cheap posts, slow reads). Real feeds mix both, then rank the candidates instead of showing them purely by time.", n: ["say", "\"Fan-out on write for normal users, fan-out on read for accounts above a follower threshold, merged at read time.\""], s: { t: "sys", n: [["p", "client", "Author", 0, .6], ["u", "users", "readers", 0, 3.4], ["q", "queue", "Fan-out", 2.8, .6], ["c", "cache", "feeds", 5.6, .6], ["a", "server", "Feed\nservice", 2.8, 3.4], ["d", "db", "posts", 5.6, 3.4]], e: [["p", "q"], ["q", "c"], ["u", "a", { bi: 1 }], ["a", "c"], ["a", "d"]], f: [["p", "q", "ev"], ["q", "c", "write"], ["u", "a", "req"], ["a", "c", "req"]] } },
  ]);
  G("sd", WS, "chat-system", "Design a chat system", "Messages delivered in order, in real time, even when the recipient is offline.", { mins: 9, level: "Advanced",
    learn: ["Persistent connections and routing", "Storing and ordering messages", "Offline delivery, receipts and presence"],
    code: `
async def on_message(ws, sender, msg):
    msg["id"] = next_id()                              # time-ordered
    store.append(msg["chat_id"], msg)                  # 1. durable first
    await ws.send_json({"ack": msg["client_id"], "id": msg["id"]})

    for user in members(msg["chat_id"]):
        if user == sender: continue
        server = presence.get(f"conn:{user}")          # which server holds them?
        if server:
            bus.publish(server, {"to": user, "msg": msg})    # 2. online: push
        else:
            push_notifications.send(user, msg)               # 3. offline: notify

async def on_reconnect(ws, user, last_seen_id):
    for msg in store.since(user, last_seen_id):        # catch up
        await ws.send_json(msg)` }, [
    { t: "Requirements", k: "Clarify", x: "One-to-one and group chat, delivery in under a second, messages kept and in order, delivery to offline users when they return, sent/delivered/read receipts, online status. 50 million users connected at once.", s: { t: "bars", a: [50, 20], labs: ["connections (M)", "messages/s (k)"], hi: [0], lab: "scale" }, st: [["Open connections", "50 M", "warn"], ["Messages", "20,000/s"]] },
    { t: "Hold a connection", k: "Real time", x: "The server must be able to push, so every client keeps a **WebSocket** open to a chat server. One server holds a few hundred thousand connections, so there are hundreds of them.", s: { t: "sys", n: [["c", "client", "Ann", 0, .6], ["c2", "client", "Bo", 0, 3.4], ["a", "server", "Chat 1", 3.4, .6, { badge: "holds Ann" }], ["b", "server", "Chat 2", 3.4, 3.4, { badge: "holds Bo" }]], e: [["c", "a", { bi: 1, lab: "WebSocket" }], ["c2", "b", { bi: 1, lab: "WebSocket" }]], f: [["c", "a", "ev"]] } },
    { t: "Find the recipient", k: "Routing", x: "Ann is on server 1, Bo on server 2. A **presence registry** maps each user to their server. Server 1 looks Bo up and publishes the message to server 2 over a pub/sub bus, which pushes it down Bo's socket.", hl: [6, 7, 8, 9, 10], s: { t: "sys", n: [["c", "client", "Ann", 0, .4], ["c2", "client", "Bo", 0, 3.6], ["a", "server", "Chat 1", 2.6, .4], ["b", "server", "Chat 2", 2.6, 3.6], ["bus", "queue", "Message\nbus", 5, 2, { hi: 1 }], ["r", "cache", "Presence", 7, .2, { badge: "bo → chat 2" }]], e: [["c", "a", { bi: 1 }], ["c2", "b", { bi: 1 }], ["a", "bus"], ["bus", "b"], ["a", "r", { dash: 1 }]], f: [["c", "a", "ev"], ["a", "r", "req"], ["a", "bus", "ev"], ["bus", "b", "ev"], ["b", "c2", "ev"]] } },
    { t: "Store first", k: "Durability", x: "Before acknowledging, write the message to durable storage. Chat history is append-heavy and read by conversation in time order: a **wide-column store** keyed by `chat_id`, sorted by a time-ordered message id. The id also gives a consistent order to all participants.", hl: [1, 2, 3, 4], s: { t: "grid", g: [["chat 77", 1001, "ann", "hi"], ["chat 77", 1002, "bo", "hey!"], ["chat 77", 1003, "ann", "lunch?"]], cl: ["partition", "msg id ↑", "from", "text"], c: { "2,1": "hi" } } },
    { t: "Offline users", k: "Delivery", x: "No connection for Bo? The message is already stored, so send a **push notification**. When Bo reconnects, the client says \"my last message was 1001\" and the server sends everything after it.", hl: [11, 12, 14, 15, 16], s: { t: "sys", n: [["a", "server", "Chat 1", .6, 2], ["s", "db", "messages", 3.6, .4], ["n", "ext", "Push\nservice", 3.6, 3.6, { hi: 1 }], ["c2", "client", "Bo\n(offline)", 6.6, 2, { dim: 1 }]], e: [["a", "s"], ["a", "n"], ["n", "c2", { dash: 1 }]], f: [["a", "s", "write"], ["a", "n", "ev"], ["n", "c2", "ev"]] } },
    { t: "Receipts and presence", k: "Extras", x: "**Sent**: the server stored it. **Delivered**: the recipient's device acknowledged. **Read**: the chat was opened. Each is a small event flowing back the same way. **Online status** comes from heartbeats on the socket; when they stop, mark the user offline after a short delay.", s: { t: "arr", a: ["sent ✓", "delivered ✓✓", "read ✓✓"], ok: [0, 1], hi: [2], idx: false, lab: "message 1003" } },
    { t: "Groups", k: "Scale", x: "For a small group, deliver to each member as above. For very large groups, do not fan out per member: members' clients fetch from the group's timeline when notified. Because clients retry, every message carries a client-generated id so duplicates are dropped.", s: { t: "sys", n: [["c", "client", "Ann", 0, 2], ["a", "server", "Chat 1", 2.4, 2], ["bus", "queue", "Message\nbus", 4.8, 2], ["b", "server", "Chat 2", 7, .4], ["d", "server", "Chat 3", 7, 3.6]], e: [["c", "a", { bi: 1 }], ["a", "bus"], ["bus", "b"], ["bus", "d"]], f: [["c", "a", "ev"], ["a", "bus", "ev"], ["bus", "b", "ev"], ["bus", "d", "ev"]] } },
    { t: "Recap", k: "Recap", x: "WebSocket servers hold connections; a presence registry and a message bus route between them; a partitioned store keeps ordered history; push notifications and catch-up cover offline users. For privacy, end-to-end encryption means the servers only ever relay cipher text.", n: ["say", "\"Persist, then deliver: store the message, ack the sender, route to the recipient's connection server, or notify if offline.\""], s: { t: "sys", n: [["c", "client", "Ann", 0, .4], ["c2", "client", "Bo", 0, 3.6], ["a", "server", "Chat 1", 2.6, .4], ["b", "server", "Chat 2", 2.6, 3.6], ["bus", "queue", "Message\nbus", 5, 2], ["s", "db", "messages", 7, .4], ["r", "cache", "Presence", 7, 3.6]], e: [["c", "a", { bi: 1 }], ["c2", "b", { bi: 1 }], ["a", "bus"], ["bus", "b"], ["a", "s"], ["a", "r", { dash: 1 }]], f: [["c", "a", "ev"], ["a", "s", "write"], ["a", "bus", "ev"], ["bus", "b", "ev"], ["b", "c2", "ev"]] } },
  ]);
})();
