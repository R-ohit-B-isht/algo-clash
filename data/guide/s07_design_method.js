(function () {
  const U = ["u", "users", "users", 0, 2];
  const DM = "Design Method";
  G("sd", DM, "requirements", "Clarifying requirements", "Turn a one-line prompt into a brief you can design against.", { mins: 8, level: "Beginner",
    learn: ["The six questions to ask before drawing", "Invariants: rules that must never break", "What must finish now and what can finish later"],
    code: `
brief = {
    "roles":      ["anonymous visitor", "signed-in creator"],
    "operations": ["create link", "open link", "delete own link"],
    "invariants": ["a code maps to one URL forever", "only the owner deletes"],
    "freshness":  {"new link usable": "immediately", "click count": "within 1 minute"},
    "sync":       ["store the mapping"],            # must finish before we answer
    "async":      ["count the click", "scan for abuse"],
    "scale":      {"creates/day": 3_000_000, "opens/day": 300_000_000, "keep years": 5},
}

def open_questions(b):
    need = ["roles", "operations", "invariants", "freshness", "sync", "async", "scale"]
    return [k for k in need if not b.get(k)]

print(open_questions(brief))                 # [] -> ready to design
print(open_questions({"operations": ["x"]}))` }, [
    { t: "The prompt is not the problem", k: "Why", x: "\"Design a URL shortener\" is seven words. Two engineers can build two completely different systems from it: one with accounts and analytics, one without. If you start drawing, you are designing **your guess**. The first five minutes exist to replace the guess with a brief.", n: ["say", "\"Before I draw anything, let me pin down who uses this, what they do, and how big it gets.\""], s: { t: "grid", g: [["Design a URL shortener", "?"], ["who uses it", "?"], ["what must never break", "?"], ["how many, how fast", "?"]], cl: ["prompt", "known"], c: { "0,0": "hi", "1,1": "bad", "2,1": "bad", "3,1": "bad" } } },
    { t: "Roles and operations", k: "Ask 1–2", x: "**Roles**: who can call the system, and what each is allowed to do. **Operations**: the verbs. Write them as a short list; every box you draw later must serve one of these lines, and anything not on the list is out of scope by agreement.", hl: [2, 3], s: { t: "grid", g: [["visitor", "open link", "yes"], ["creator", "create link", "yes"], ["creator", "delete own link", "yes"], ["creator", "edit destination", "out of scope"], ["admin", "block a link", "later"]], cl: ["role", "operation", "in scope"], c: { "3,2": "soft", "4,2": "soft", "0,2": "ok", "1,2": "ok", "2,2": "ok" } } },
    { t: "Invariants", k: "Ask 3", x: "An **invariant** is a rule that is true before and after every operation, under any failure. \"A code maps to exactly one URL forever\" is one. Invariants decide where you need a transaction, a unique index or a single owner. Features can be slow or missing for a while; a broken invariant is a bug you may never repair.", hl: [4], n: ["key", "Ask: \"what would be unforgivable?\" The answers are your invariants."], s: { t: "sys", n: [["a", "client", "Creator A", 0, .6], ["b", "client", "Creator B", 0, 3.4], ["s", "server", "Create", 3, 2], ["d", "db", "codes\nUNIQUE(code)", 6, 2, { badge: "one winner" }]], e: [["a", "s"], ["b", "s"], ["s", "d"]], f: [["a", "s", "write"], ["b", "s", "write"], ["s", "d", "write"]] }, st: [["Both ask for code", "abc123"], ["Allowed to succeed", "exactly 1", "ok"]] },
    { t: "Freshness", k: "Ask 4", x: "For each thing a user reads, ask **how stale may it be**. A new link must work at once (the creator will paste it immediately). A click counter can lag a minute. Every answer of \"a bit stale is fine\" is permission to use a cache, a replica or a queue. Every answer of \"never stale\" removes that permission.", hl: [5], s: { t: "bars", a: [0, 60, 3600], labs: ["new link", "click count", "top-links report"], ok: [1, 2], hi: [0], lab: "seconds of staleness allowed" } },
    { t: "Now or later", k: "Ask 5", x: "Split each operation into what must finish **before the user gets an answer** and what may finish afterwards. Storing the mapping is synchronous. Counting the click and scanning the destination for abuse are not. The synchronous part sets your latency; the rest goes on a queue.", hl: [6, 7], s: { t: "sys", n: [U, ["a", "server", "Redirect", 2.6, 2], ["d", "db", "codes", 5.4, .6], ["q", "queue", "events", 5.4, 3.4], ["w", "worker", "count,\nscan", 7.6, 3.4]], e: [["u", "a", { bi: 1 }], ["a", "d", { bi: 1, lab: "now" }], ["a", "q", { dash: 1, lab: "later" }], ["q", "w"]], f: [["u", "a", "req"], ["a", "d", "req"], ["a", "u", "res"], ["a", "q", "ev"], ["q", "w", "ev"]] } },
    { t: "Scale and retention", k: "Ask 6", x: "Three numbers settle most arguments: **writes per day, reads per day, and how long data is kept**. 3 million creates a day is about 35 a second; 300 million opens is about 3,500 a second; five years is about 5.5 billion rows. Now \"one database or many\" is arithmetic, not opinion.", hl: [8], s: { t: "bars", a: [35, 3500], labs: ["creates/s", "opens/s"], hi: [1], lab: "read-heavy, 100 : 1" }, st: [["Rows after 5 years", "≈ 5.5 billion"], ["At 500 bytes each", "≈ 2.7 TB", "ok"]] },
    { t: "Recap", k: "Recap", x: "Roles, operations, invariants, freshness, now-or-later, scale and retention. Write the answers where the interviewer can see them and point back at them when you justify a choice: \"I'm adding a cache because we agreed counts may be a minute stale.\"", s: { t: "arr", a: ["roles", "operations", "invariants", "freshness", "now / later", "scale"], ok: [0, 1, 2, 3, 4, 5], idx: false, lab: "the brief" } },
  ]);

  G("sd", DM, "nfr-targets", "Non-functional targets", "Replace \"fast\" and \"highly available\" with numbers you can test.", { mins: 8, level: "Intermediate",
    learn: ["Percentiles instead of averages", "Availability as a downtime budget", "RPO and RTO"],
    code: `
import math

def percentile(samples, p):
    s = sorted(samples)
    return s[min(len(s) - 1, math.ceil(p / 100 * len(s)) - 1)]

lat = [20] * 94 + [80] * 4 + [900, 2500]          # milliseconds, 100 requests
print("mean", sum(lat) / len(lat))
print("p50 ", percentile(lat, 50))
print("p95 ", percentile(lat, 95))
print("p99 ", percentile(lat, 99))

def downtime_per_year(availability):
    return (1 - availability) * 365 * 24 * 60     # minutes

for a in (0.99, 0.999, 0.9999):
    print(a, round(downtime_per_year(a)), "min/year")

# two components in series, both must work
print(round(0.999 * 0.999, 6))
# two replicas in parallel, either is enough
print(round(1 - (1 - 0.99) ** 2, 6))` }, [
    { t: "Adjectives cannot be tested", k: "Why", x: "\"The system should be fast and reliable\" cannot fail a review, so it cannot guide a design. A target has a **metric, a threshold and a window**: \"95% of redirects finish within 100 ms, measured over 5 minutes\". Now you can say whether a design meets it.", s: { t: "grid", g: [["fast", "p95 redirect < 100 ms"], ["scales", "5,000 req/s peak"], ["reliable", "99.95% of requests succeed per month"], ["safe", "lose ≤ 1 minute of writes in a disaster"]], cl: ["adjective", "target"], c: { "0,0": "bad", "1,0": "bad", "2,0": "bad", "3,0": "bad", "0,1": "ok", "1,1": "ok", "2,1": "ok", "3,1": "ok" } } },
    { t: "Percentiles, not the mean", k: "Latency", x: "100 requests: 94 take 20 ms, 4 take 80 ms, one takes 900 ms and one 2.5 s. The **mean** is 56 ms and describes nobody. **p50** is 20 ms (the typical user). **p99** is 900 ms (one user in a hundred waits that long or longer). Targets are stated at p95 or p99 because that is where the pain is.", hl: [3, 4, 5, 7, 8, 9, 10, 11], s: { t: "bars", a: [20, 56, 80, 900], labs: ["p50", "mean", "p95", "p99"], bad: [3], dim: [1], lab: "same 100 requests, four summaries (ms)" } },
    { t: "Availability is a budget", k: "Availability", x: "Each extra nine cuts allowed downtime by ten. 99% is 3.65 **days** a year. 99.9% is under 9 hours. 99.99% is 53 minutes, less than one bad deploy. The target tells you how much redundancy and automation you must buy; picking four nines \"to be safe\" is a very expensive sentence.", hl: [13, 14, 16, 17], s: { t: "bars", a: [5256, 526, 53], labs: ["99%", "99.9%", "99.99%"], hi: [2], lab: "minutes of downtime allowed per year" } },
    { t: "Series and parallel", k: "Availability", x: "A request that needs **both** A and B succeeds only when both are up: multiply. Two 99.9% parts give 99.8%, so every dependency on the critical path spends budget. Two **replicas** where either one is enough fail only when both are down: 1 − 0.01² = 99.99% from two 99% machines (if they fail independently).", hl: [19, 20, 21, 22], s: { t: "sys", n: [U, ["a", "server", "API\n99.9%", 2.4, .6], ["b", "db", "DB 99.9%", 5.2, .6], ["r1", "server", "replica\n99%", 2.4, 3.4], ["r2", "server", "replica\n99%", 5.2, 3.4]], e: [["u", "a"], ["a", "b", { lab: "series: 99.8%" }], ["u", "r1"], ["u", "r2", { lab: "parallel: 99.99%" }]], f: [["u", "a", "req"], ["a", "b", "req"], ["u", "r1", "req"], ["u", "r2", "req"]] } },
    { t: "RPO and RTO", k: "Disaster", x: "After the worst case (a region lost, a database deleted): **RPO**, recovery point objective, is how much recent data you may lose, measured in time. **RTO**, recovery time objective, is how long until you serve again. A nightly backup gives RPO 24 hours. Synchronous replication gives RPO near zero and costs latency on every write.", s: { t: "arr", a: ["backup", "write", "write", "CRASH", "…", "serving"], bad: [3], hi: [1, 2], ok: [5], idx: false, win: [1, 2], lab: "lost window = RPO · gap to serving = RTO" }, st: [["Nightly backup", "RPO 24 h"], ["Async replica", "RPO seconds"], ["Sync replica", "RPO ≈ 0", "ok"]] },
    { t: "Targets conflict, so negotiate", k: "Trade", x: "Lower p99 wants fewer hops; higher durability wants more copies written before answering. State the default you would choose and what a stricter target would cost. \"99.9% with one region; 99.99% needs a second region, about double the spend and a conflict story.\"", n: ["say", "\"I'll target p95 under 100 ms and 99.9% monthly. If you need four nines I'd add a second region; shall I?\""], s: { t: "grid", g: [["p95 100 ms", "cache + 1 region", "low"], ["99.9%", "3 app servers, primary + replica", "medium"], ["99.99%", "second region, automatic failover", "high"], ["RPO 0", "synchronous replication", "write latency"]], cl: ["target", "what it forces", "cost"] } },
    { t: "Recap", k: "Recap", x: "Latency at a percentile, throughput at peak, availability as a downtime budget, durability as RPO, recovery as RTO. Each is a number with a window. Write them next to the functional brief; they are what the deep dive is judged against.", s: { t: "arr", a: ["p95 / p99", "peak req/s", "nines", "RPO", "RTO"], ok: [0, 1, 2, 3, 4], idx: false, lab: "five numbers" } },
  ]);

  G("sd", DM, "tradeoffs", "Naming the trade-off", "Every component buys something and charges something. Say both.", { mins: 7, level: "Intermediate",
    learn: ["Benefit, cost, requirement: the three-part sentence", "The usual price of a cache, a queue, a replica and a service split", "When not to add infrastructure"],
    code: `
choices = {
    "cache":         ("reads skip the database",        "stale answers; invalidation logic; a second thing to run"),
    "queue":         ("caller answers before work ends", "work is late, repeated or out of order; needs idempotent workers"),
    "read replica":  ("reads scale out",                "replica lags; read-your-writes breaks unless routed"),
    "service split": ("teams deploy independently",     "network calls fail; no cross-service transaction"),
    "shard":         ("writes scale out",               "cross-shard queries and transactions; rebalancing"),
}

def justify(choice, requirement):
    gain, price = choices[choice]
    return f"I add a {choice} because {requirement}. It buys: {gain}. It costs: {price}."

print(justify("cache", "opens outnumber creates 100 to 1 and may be a minute stale"))

def should_add(measured, limit, simpler_fix):
    if measured < 0.7 * limit: return "no: not near the limit"
    if simpler_fix:            return "no: try " + simpler_fix + " first"
    return "yes"

print(should_add(1200, 5000, None))
print(should_add(4500, 5000, "an index on the slow query"))
print(should_add(4900, 5000, None))` }, [
    { t: "A box without a price is a red flag", k: "Why", x: "Interviewers hear \"I'll add Kafka and Redis\" all day. What separates levels is the next sentence. A complete justification has three parts: the **requirement** that forces the choice, the **benefit**, and the **cost** you accept.", n: ["say", "\"I add X because of requirement R. It buys B. It costs C, which is acceptable because …\""], s: { t: "grid", g: [["requirement", "reads are 100× writes; 1 min stale is fine"], ["choice", "cache in front of the database"], ["benefit", "most reads never touch the database"], ["cost", "stale reads, invalidation, one more system"]], c: { "1,0": "hi", "1,1": "hi", "2,1": "ok", "3,1": "bad" } } },
    { t: "Cache: speed for staleness", k: "Price list", x: "A cache moves reads off the database. The price: an answer may be **out of date**, you must decide when entries die, and a cold or failed cache sends the full load to the database at once. If the brief says \"never stale\", this trade is not available.", hl: [2], s: { t: "sys", n: [U, ["a", "server", "App", 2.4, 2], ["c", "cache", "Cache", 5, .6, { badge: "v1 (stale)" }], ["d", "db", "database", 5, 3.4, { badge: "v2" }]], e: [["u", "a", { bi: 1 }], ["a", "c", { bi: 1 }], ["a", "d", { dash: 1 }]], f: [["u", "a", "req"], ["a", "c", "req"], ["a", "u", "res"]] }, st: [["Read latency", "1 ms", "ok"], ["Answer", "old value", "warn"]] },
    { t: "Queue: a fast answer for late work", k: "Price list", x: "A queue lets the caller go before the work is done and absorbs bursts. The price: work is **delayed**, may be delivered **twice**, and may arrive **out of order**. Workers must be idempotent and the user needs a way to see \"pending\".", hl: [3], s: { t: "sys", n: [U, ["a", "server", "API", 2.2, 2], ["q", "queue", "Queue", 4.6, 2, { badge: "backlog 40 s" }], ["w", "worker", "Worker", 7, 2]], e: [["u", "a", { bi: 1 }], ["a", "q"], ["q", "w"]], f: [["u", "a", "req"], ["a", "u", "res"], ["a", "q", "ev"], ["q", "w", "ev"]] }, st: [["User waits", "30 ms", "ok"], ["Work finishes", "40 s later", "warn"]] },
    { t: "Replica and split", k: "Price list", x: "A **read replica** multiplies read capacity; it lags, so a user may not see their own write unless you route them to the primary for a while. A **service split** lets teams ship alone; calls that were function calls now fail independently, and one transaction becomes a saga.", hl: [4, 5], s: { t: "sys", n: [U, ["a", "server", "App", 2.4, 2], ["p", "db", "primary", 5.2, .6, { badge: "x = 2" }], ["r", "db", "replica", 5.2, 3.4, { badge: "x = 1, lag 2 s" }]], e: [["u", "a", { bi: 1 }], ["a", "p", { lab: "write" }], ["a", "r", { lab: "read" }], ["p", "r", { dash: 1 }]], f: [["a", "p", "write"], ["p", "r", "rep"], ["a", "r", "req"]] } },
    { t: "When not to add it", k: "Restraint", x: "New infrastructure is justified by a **measured** limit, not a hunch. Ask in order: is the number near the limit? Is there a simpler fix (an index, a bigger machine, a batch)? Only then add the component. One Postgres on good hardware serves thousands of queries a second; many designs never need more.", hl: [15, 16, 17, 18, 20, 21, 22], n: ["key", "Each component adds failure modes, on-call load and cost every month. \"Not yet\" is a design decision."], s: { t: "bars", a: [1200, 4500, 4900], labs: ["far from limit", "near, simple fix exists", "near, no simple fix"], ok: [0], hi: [1], bad: [2], lab: "queries/s against a 5,000 limit" } },
    { t: "Recap", k: "Recap", x: "State the requirement, the benefit and the cost for every box. Know the standard prices: cache → staleness, queue → delay and duplicates, replica → lag, split → partial failure, shard → cross-shard pain. And keep the option of adding nothing.", s: { t: "grid", g: [["cache", "staleness"], ["queue", "delay, duplicates"], ["replica", "lag"], ["service split", "partial failure"], ["shard", "cross-shard queries"]], cl: ["adds", "charges"] } },
  ]);

  G("sd", DM, "avail-durab-consist", "Availability, durability, consistency", "Three different promises that are often confused, shown with one record and three failures.", { mins: 8, level: "Intermediate",
    learn: ["What each promise means for one write", "Which failure tests which promise", "What each extra copy costs"],
    code: `
class Node:
    def __init__(self, name): self.name, self.up, self.data = name, True, {}

class Store:
    """W = copies that must confirm a write, R = copies asked on a read."""
    def __init__(self, n, w, r):
        self.nodes, self.w, self.r = [Node(f"n{i}") for i in range(n)], w, r
        self.version = 0

    def put(self, k, v):
        live = [n for n in self.nodes if n.up]
        if len(live) < self.w: return "UNAVAILABLE"
        self.version += 1
        for n in live[: self.w]: n.data[k] = (self.version, v)   # the rest catch up later
        return "OK"

    def get(self, k):
        live = [n for n in self.nodes if n.up]
        if len(live) < self.r: return "UNAVAILABLE"
        answers = [n.data.get(k, (0, None)) for n in live[-self.r:]]
        return max(answers)[1]

s = Store(n=3, w=1, r=1)
print(s.put("abc", "url-1"), s.get("abc"))      # OK None  -> stale read: the write is on n0, the read asked n2
s = Store(n=3, w=2, r=2)                        # w + r > n: the sets overlap
print(s.put("abc", "url-1"), s.get("abc"))      # OK url-1
s.nodes[0].up = s.nodes[1].up = False
print(s.put("abc", "url-2"))                    # UNAVAILABLE: chose consistency over availability` }, [
    { t: "Three promises", k: "Define", x: "**Availability**: a request gets a successful answer. **Durability**: a write that was acknowledged still exists later. **Consistency** (for reads): a read returns the latest acknowledged write. A system can keep any one while breaking another, which is why they need separate targets.", s: { t: "grid", g: [["availability", "did I get an answer?", "request"], ["durability", "is my saved data still there?", "data over time"], ["consistency", "is the answer the newest one?", "read vs last write"]], cl: ["promise", "question", "about"] } },
    { t: "Failure 1: a server dies", k: "Availability", x: "One of three app servers crashes. The load balancer stops sending it traffic and users see nothing. Availability was kept by **redundancy plus detection**. No data was involved, so durability and consistency were not even tested.", s: { t: "sys", n: [U, ["lb", "lb", "Load\nbalancer", 2.4, 2], ["a1", "server", "App 1", 5, .2, { down: 1 }], ["a2", "server", "App 2", 5, 2], ["a3", "server", "App 3", 5, 3.8], ["d", "db", "links", 7.4, 2]], e: [["u", "lb", { bi: 1 }], ["lb", "a1", { bad: 1 }], ["lb", "a2"], ["lb", "a3"], ["a2", "d"], ["a3", "d"]], f: [["u", "lb", "req"], ["lb", "a2", "req"], ["lb", "a3", "req"]] }, st: [["Availability", "kept", "ok"]] },
    { t: "Failure 2: the disk dies", k: "Durability", x: "The database said \"saved\", then its only disk failed. The service comes back on a new machine in minutes (available again) and the link is **gone**. Durability needs the write on **more than one failure domain** before you acknowledge: another disk, another machine, another zone.", s: { t: "sys", n: [["c", "client", "Creator", 0, 2], ["a", "server", "App", 2.4, 2], ["p", "db", "primary", 5, .6, { down: 1, badge: "had abc" }], ["r", "db", "replica", 5, 3.4, { badge: "never got abc" }]], e: [["c", "a", { bi: 1 }], ["a", "p", { bad: 1 }], ["p", "r", { dash: 1, bad: 1 }]], f: [["c", "a", "req"], ["a", "r", "req"]] }, st: [["Availability", "back in 2 min", "ok"], ["Durability", "write lost", "bad"]] },
    { t: "Failure 3: the replica lags", k: "Consistency", x: "The write reached the primary and was acknowledged. The reader is sent to a replica that has not received it yet and gets \"not found\". Nothing crashed, nothing was lost, and the answer is still **wrong for now**. That is a consistency violation.", hl: [23, 24], s: { t: "sys", n: [["c", "client", "Creator", 0, .6], ["u", "users", "reader", 0, 3.4], ["a", "server", "App", 2.6, 2], ["p", "db", "primary", 5.4, .6, { badge: "abc ✓" }], ["r", "db", "replica", 5.4, 3.4, { badge: "abc ?" }]], e: [["c", "a"], ["u", "a", { bi: 1 }], ["a", "p"], ["a", "r"], ["p", "r", { dash: 1 }]], f: [["c", "a", "write"], ["a", "p", "write"], ["u", "a", "req"], ["a", "r", "miss"]] }, st: [["Durability", "kept", "ok"], ["Consistency", "stale read", "bad"]] },
    { t: "Overlap fixes staleness", k: "Quorum", x: "With N copies, require **W** confirmations per write and ask **R** copies per read. If **W + R > N**, every read set overlaps every write set in at least one copy, so the newest version is always seen. N=3, W=2, R=2 is the classic choice.", hl: [25, 26], s: { t: "grid", g: [["n0", "v2", "asked"], ["n1", "v2", "asked"], ["n2", "v1", ""]], cl: ["copy", "has", "read R=2"], c: { "0,1": "ok", "1,1": "ok", "2,1": "soft", "0,2": "hi", "1,2": "hi" } }, st: [["W + R", "4 > 3", "ok"], ["Read returns", "v2"]] },
    { t: "The bill", k: "Cost", x: "The same setting now refuses work when two of three copies are down: you bought consistency with availability. Each promise has a price: availability costs spare capacity, durability costs copies and write latency, consistency costs latency and sometimes refusing requests. Decide per operation, not per system.", hl: [27, 28], s: { t: "grid", g: [["availability", "idle spare servers, health checks"], ["durability", "2–3× storage, slower acknowledged writes"], ["consistency", "quorum latency; refuse when too few copies"]], cl: ["promise", "you pay with"] } },
    { t: "Recap", k: "Recap", x: "Answering is availability. Keeping is durability. Being current is consistency. Name the failure, then name which promise it tests. For each operation in the brief, say which promise wins when they conflict.", n: ["say", "\"For creating a link I prefer durability and consistency over availability; for redirects I prefer availability and accept a brief stale miss.\""], s: { t: "arr", a: ["server dies", "disk dies", "replica lags"], hi: [0, 1, 2], idx: false, lab: "availability · durability · consistency" } },
  ]);

  G("sd", DM, "concurrency-parallelism", "Concurrency vs parallelism", "How one server handles many requests, and where the real limit is.", { mins: 7, level: "Intermediate",
    learn: ["Waiting versus computing", "Thread pool and event loop", "Why the database connection limit is the true cap"],
    code: `
import asyncio, time

async def handle(i, db):
    async with db:                    # at most N queries inside the database at once
        await asyncio.sleep(0.05)     # waiting on I/O: the CPU is free
    return i

async def serve(requests, db_limit):
    db = asyncio.Semaphore(db_limit)
    t = time.perf_counter()
    await asyncio.gather(*(handle(i, db) for i in range(requests)))
    return round(time.perf_counter() - t, 2)

async def main():
    print("1 at a time :", await serve(40, 1))     # about 2.0 s
    print("10 at a time:", await serve(40, 10))    # about 0.2 s
    print("40 at a time:", await serve(40, 40))    # about 0.05 s

asyncio.run(main())` }, [
    { t: "A request mostly waits", k: "Observe", x: "A typical web request uses about 2 ms of CPU and waits 50 ms for the database. If the server handled one request at a time, its CPU would sit idle 96% of the time while a queue forms. The cure is to **overlap the waits**.", s: { t: "arr", a: ["cpu", "wait", "wait", "wait", "wait", "wait", "wait", "cpu"], hi: [0, 7], dim: [1, 2, 3, 4, 5, 6], idx: false, lab: "one request on a timeline" }, st: [["CPU busy", "4%"], ["One at a time", "≈ 19 req/s", "bad"]] },
    { t: "Concurrency", k: "Define", x: "**Concurrency** is having many tasks in progress at once by switching between them when one is waiting. One core can do it. It is about **structure**: the server starts request B while A waits on the database.", hl: [3, 4, 5, 10, 11], s: { t: "grid", g: [["A", "cpu", "wait", "wait", "cpu"], ["B", "", "cpu", "wait", "wait"], ["C", "", "", "cpu", "wait"]], cl: ["req", "t0", "t1", "t2", "t3"], c: { "0,1": "hi", "1,2": "hi", "2,3": "hi", "0,4": "hi", "0,2": "soft", "0,3": "soft", "1,3": "soft", "1,4": "soft", "2,4": "soft" }, lab: "one core, three requests in progress" } },
    { t: "Parallelism", k: "Define", x: "**Parallelism** is doing several computations at the same instant on several cores. It helps only when the **CPU is the limit**: image resizing, compression, encryption. Adding cores to a server that is waiting on a database changes nothing.", s: { t: "bars", a: [19, 400, 410], labs: ["1 at a time", "concurrent, 1 core", "concurrent, 8 cores"], hi: [1], dim: [2], lab: "req/s for an I/O-bound endpoint" } },
    { t: "Two ways to overlap", k: "Models", x: "A **thread pool** gives each request a thread that blocks while waiting; simple code, about 1 MB of stack per thread, a few thousand at most. An **event loop** runs one thread that never blocks and resumes each request when its I/O completes; tens of thousands of connections, but one slow CPU task stalls everyone.", s: { t: "grid", g: [["thread pool", "ordinary blocking code", "memory per thread, context switches"], ["event loop", "very many idle connections", "one CPU-heavy task blocks all"], ["processes", "true parallel CPU work", "no shared memory, heavy"]], cl: ["model", "good at", "watch out"] } },
    { t: "The real cap is downstream", k: "Limit", x: "The server can accept 10,000 concurrent requests; the database accepts perhaps 100 connections and slows badly past a few dozen active queries. Without a cap, a traffic spike becomes 10,000 queued queries and everything times out. Put a **semaphore or connection pool** in front of the database and reject or queue the excess.", hl: [4, 9, 16, 17], n: ["key", "Unbounded concurrency moves the queue to the weakest component. Bound it where you can see it."], s: { t: "sys", n: [U, ["a", "server", "App\n10,000 conns", 2.6, 2], ["p", "svc", "Pool\nmax 20", 5, 2, { hi: 1 }], ["d", "db", "database", 7.4, 2, { load: 60 }]], e: [["u", "a", { bi: 1 }], ["a", "p"], ["p", "d", { bi: 1 }]], f: [["u", "a", "req"], ["a", "p", "req"], ["p", "d", "req"]] } },
    { t: "Recap", k: "Recap", x: "Concurrency overlaps waiting; parallelism adds computing. Web servers need concurrency first. Add cores when a profile shows CPU at 100%. And always cap how much work you send to the next component.", n: ["say", "\"These handlers are I/O-bound, so I'd use async handlers with a bounded connection pool; the resize job is CPU-bound, so it goes to a worker pool sized to the cores.\""], s: { t: "grid", g: [["I/O-bound", "concurrency", "threads or event loop"], ["CPU-bound", "parallelism", "processes, more cores"], ["either", "a bound", "pool, semaphore, queue limit"]], cl: ["workload", "needs", "tool"] } },
  ]);
})();
