(function () {
  const U = ["u", "users", "users", 0, 2];
  const CS = "Case Studies";

  G("sd", CS, "booking", "Hotel, flight and calendar booking", "Reserve a slice of time or a room with no double-booking.", { mins: 9, level: "Advanced",
    learn: ["Interval overlap and why a check-then-insert races", "Inventory per day vs a database exclusion constraint", "Overbooking, holds and search freshness"],
    code: `
def overlaps(a_start, a_end, b_start, b_end):          # half-open [start, end)
    return a_start < b_end and b_start < a_end

print(overlaps(10, 12, 12, 14), overlaps(10, 13, 12, 14))    # back-to-back is fine; a shared night is not

class Hotel:
    """One counter per (room type, night). A stay must decrement every night it covers, atomically."""
    def __init__(self, rooms, nights): self.free = {n: rooms for n in range(nights)}
    def book(self, check_in, check_out):
        nights = range(check_in, check_out)
        if any(self.free[n] == 0 for n in nights): return False      # in SQL: one transaction,
        for n in nights: self.free[n] -= 1                           # UPDATE ... SET free = free - 1 WHERE free > 0
        return True                                                  # and roll back unless every night updated

h = Hotel(rooms=2, nights=5)
print(h.book(0, 3), h.book(1, 4), h.book(2, 5))     # third fails: night 2 is full
print(h.free)

class Calendar:
    def __init__(self): self.events = []
    def add(self, start, end):
        if any(overlaps(start, end, s, e) for s, e in self.events): return False
        self.events.append((start, end)); return True
c = Calendar()
print(c.add(9, 10), c.add(10, 11), c.add(9.5, 10.5))` }, [
    { t: "The brief", k: "Requirements", x: "Guests search availability and book a room type for a date range; the same shape covers flight seats, meeting rooms and appointments. **Invariant: never more bookings than rooms for any night** (or a deliberate, bounded overbooking). Search is 100× more frequent than booking and may be a little stale; the booking itself must be exact. Payment is taken or held as part of booking.", s: { t: "grid", g: [["Mon", "2", "0"], ["Tue", "2", "1"], ["Wed", "2", "2"], ["Thu", "2", "1"], ["Fri", "2", "0"]], cl: ["night", "rooms", "booked"], c: { "2,2": "bad" }, lab: "a 3-night stay needs a free room on every one of its nights" } },
    { t: "Overlap", k: "Logic", x: "Two ranges overlap when **each starts before the other ends**: `a.start < b.end AND b.start < a.end`. Use half-open ranges [check-in, check-out) so a guest leaving on the 12th and one arriving on the 12th do not clash. Store times in UTC with the property's time zone alongside; a \"night\" is a local date.", hl: [1, 2, 4], s: [{ t: "arr", a: ["10", "11", "12", "13"], win: [0, 1], lab: "stay A: nights 10, 11", idx: false }, { t: "arr", a: ["10", "11", "12", "13"], win: [2, 3], ok: [2, 3], lab: "stay B: nights 12, 13 → no overlap", idx: false }] },
    { t: "Check, then insert: the race", k: "Bug", x: "\"SELECT overlapping bookings; if none, INSERT\" fails under concurrency: two requests both see none and both insert. A row lock does not help because **the row that would conflict does not exist yet**. You need something that exists to lock, or a constraint the database enforces.", s: { t: "sys", n: [["a", "server", "Request A", 0, .6], ["b", "server", "Request B", 0, 3.6], ["d", "db", "bookings\nroom 7", 4.4, 2, { badge: "2 rows" }]], e: [["a", "d", { bi: 1, lab: "none found → insert" }], ["b", "d", { bi: 1, lab: "none found → insert", bad: 1 }]], f: [["a", "d", "req"], ["b", "d", "req"], ["a", "d", "write"], ["b", "d", "bad"]] }, st: [["Room 7, Tuesday", "booked twice", "bad"]] },
    { t: "Fix 1: inventory per night", k: "Design", x: "Keep a table with **one row per (room type, date)** holding the free count. A booking for three nights runs three conditional decrements in **one transaction** and commits only if all three changed a row. The rows exist, so they lock; contention is per date, not global. Guests book a room type; the actual room number is assigned at check-in. This is how hotels and airlines (fare class per flight) model it.", hl: [6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17], s: { t: "grid", g: [["deluxe", "Mon", "1"], ["deluxe", "Tue", "0"], ["deluxe", "Wed", "0"], ["deluxe", "Thu", "1"], ["deluxe", "Fri", "2"]], cl: ["room type", "date", "free"], c: { "1,2": "hi", "2,2": "bad" }, lab: "after two stays; a third wanting Wed is refused" } },
    { t: "Fix 2: let the database refuse", k: "Design", x: "For a single resource (meeting room 4, seat 14C, a doctor's calendar), store the booking as a time range and add an **exclusion constraint**: no two rows for the same resource may have overlapping ranges (PostgreSQL: `EXCLUDE USING gist (room WITH =, period WITH &&)`). The second insert fails with a constraint error. Without that feature: lock the resource's own row first (`SELECT … FOR UPDATE` on the room), then check and insert.", hl: [19, 20, 21, 22, 23, 24, 25], s: { t: "arr", a: ["9:00", "9:30", "10:00", "10:30", "11:00"], win: [0, 1], bad: [1, 2], ok: [2, 3], idx: false, lab: "9–10 booked · 10–11 accepted · 9:30–10:30 rejected" } },
    { t: "Search is a different system", k: "Scale", x: "Searching \"hotels in Goa, 3 nights, under ₹5,000\" across a million properties is a read problem: a search index or cache of availability and price, updated from booking events, a few seconds stale. The result page is a hint. The **booking transaction re-checks** against the source of truth, and now and then a user is told \"that room just went\". This split keeps heavy search traffic away from the transactional database.", s: { t: "sys", n: [U, ["s", "server", "Search", 2.4, .4], ["i", "cache", "availability\nindex", 5, .4], ["b", "server", "Booking", 2.4, 3.6], ["d", "db", "inventory\n+ bookings", 5, 3.6, { hi: 1 }], ["q", "queue", "changes", 7.6, 2]], e: [["u", "s", { bi: 1 }], ["s", "i", { bi: 1 }], ["u", "b", { bi: 1 }], ["b", "d", { bi: 1 }], ["d", "q"], ["q", "i"]], f: [["u", "s", "req"], ["s", "i", "req"], ["u", "b", "req"], ["b", "d", "write"], ["d", "q", "ev"], ["q", "i", "write"]] } },
    { t: "Holds, overbooking, cancellation", k: "Details", x: "Booking takes several screens, so **hold** inventory for 10 minutes when the user starts paying and release on expiry. Airlines and hotels **overbook on purpose** because some guests do not show: set the limit at 105% and model it as a larger count, with a compensation policy. Cancellation increments the same rows in one transaction and triggers a refund. Every request carries an idempotency key so a retried \"confirm\" cannot book twice.", s: { t: "arr", a: ["search", "hold 10 min", "pay", "confirm", "cancel → release"], ok: [3], hi: [1], idx: false } },
    { t: "Recap", k: "Recap", x: "Overlap is `a.start < b.end and b.start < a.end` on half-open ranges. Check-then-insert races; fix it with per-date inventory rows decremented conditionally in one transaction, or an exclusion constraint. Search from a stale index, confirm against the truth.", n: ["say", "\"I model inventory as one row per room type per night so there is always a row to lock, and the booking decrements every night in one transaction.\""], s: { t: "arr", a: ["per-night rows", "conditional decrement", "one transaction", "hold", "confirm"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);

  G("sd", CS, "auction", "Auctions and bidding", "Thousands of bids in the last second, one winner, and everyone sees the same price.", { mins: 8, level: "Advanced",
    learn: ["Serialising bids per auction", "Closing exactly once, and anti-sniping", "Pushing the live price to watchers"],
    code: `
class Auction:
    def __init__(self, ends_at, start_price, step=1, extend=10):
        self.ends_at, self.price, self.step, self.extend = ends_at, start_price, step, extend
        self.leader, self.version, self.closed, self.log = None, 0, False, []
    def bid(self, who, amount, now, key):
        if any(k == key for k, *_ in self.log): return "DUPLICATE"        # retried request
        if self.closed or now >= self.ends_at:  return "CLOSED"
        if amount < self.price + self.step:     return f"TOO LOW (need {self.price + self.step})"
        self.price, self.leader, self.version = amount, who, self.version + 1
        self.log.append((key, who, amount, now))                          # append-only bid history
        if self.ends_at - now < self.extend: self.ends_at = now + self.extend   # anti-sniping
        return "LEADING"
    def close(self, now):
        if self.closed or now < self.ends_at: return None
        self.closed = True; return (self.leader, self.price)

a = Auction(ends_at=100, start_price=50)
print(a.bid("ana", 60, 10, "k1"))
print(a.bid("bo", 60, 11, "k2"))            # same amount, later: too low
print(a.bid("bo", 75, 97, "k3"), a.ends_at) # bid in the last 10 s extends the end
print(a.bid("bo", 75, 97, "k3"))            # network retry
print(a.close(100), a.close(107))           # not over at 100; closes once at 107
print(a.bid("ana", 99, 108, "k4"))` }, [
    { t: "The brief", k: "Requirements", x: "Sellers list items with an end time; buyers bid; the highest valid bid at the close wins. Most auctions are quiet until the final minute, then receive most of their bids. **Invariants**: a bid is accepted only if it beats the current price by the minimum step; exactly one winner; a bid placed before the close is never ignored and one after it is never accepted. Watchers should see the price move within a second.", s: { t: "bars", a: [2, 1, 3, 2, 4, 9, 60], labs: ["−6 m", "−5 m", "−4 m", "−3 m", "−2 m", "−1 m", "last 10 s"], hi: [6], lab: "bids per second on one popular auction" } },
    { t: "Two bids, one price", k: "Problem", x: "Current price 50. Ana and Bo both read 50 and both submit 60. If each request checks and writes separately, both are told \"you lead\". Bids on **one auction** must be applied one at a time against the latest price. Different auctions are independent, so the unit of serialisation is the auction.", s: { t: "sys", n: [["a", "client", "ana: 60", 0, .6], ["b", "client", "bo: 60", 0, 3.6], ["s", "server", "Bid API", 3.2, 2], ["d", "db", "auction 9\nprice 50", 6.4, 2]], e: [["a", "s"], ["b", "s"], ["s", "d", { bi: 1 }]], f: [["a", "s", "req"], ["b", "s", "req"], ["s", "d", "write"], ["s", "d", "bad"]] }, st: [["Both told", "\"leading\"", "bad"]] },
    { t: "Serialise per auction", k: "Fix", x: "Option A, the database: `UPDATE auctions SET price = :amt, leader = :who, version = version + 1 WHERE id = :id AND price + step <= :amt AND ends_at > now()`; one row changed means accepted. Option B, for hot auctions: route all bids for an auction to **one partition of a log** (key = auction id); a single consumer per partition applies them in order from memory and persists the outcome. Either way each bid is appended to an immutable **bid history**.", hl: [5, 6, 7, 8, 9, 10, 18, 19], s: { t: "sys", n: [["s", "server", "Bid API", 0, 2], ["k", "queue", "bids\nkey = auction", 2.8, 2, { hi: 1 }], ["w", "worker", "Auction\nprocessor", 5.6, 2], ["d", "db", "auction state\n+ bid history", 8.4, 2]], e: [["s", "k"], ["k", "w"], ["w", "d"]], f: [["s", "k", "ev"], ["k", "w", "ev"], ["w", "d", "write"]] }, st: [["ana 60", "LEADING", "ok"], ["bo 60", "TOO LOW (need 61)"]] },
    { t: "Whose clock decides the close?", k: "Correctness", x: "Never the bidder's device, and not the arrival time at whichever web server took the request. The **processor's clock at the moment it applies the bid** decides, using the server-side timestamp recorded at ingestion for ordering. **Anti-sniping**: a bid in the last 10 seconds pushes the end out by 10 seconds, which removes the reward for last-millisecond bids and softens the final spike.", hl: [11, 20], s: { t: "arr", a: ["…", "t = 97: bid", "old end 100", "new end 107"], hi: [1], bad: [2], ok: [3], idx: false } },
    { t: "Closing exactly once", k: "Reliability", x: "A scheduled job (the distributed cron lesson) fires at the end time, but the end may have moved, and two workers may both fire. So closing is itself a conditional update: `SET status = 'closed' WHERE id = ? AND status = 'open' AND ends_at <= now()`. Whoever changes the row emits one \"auction won\" event; payment, notification and listing removal consume it idempotently. If the winner fails to pay, the bid history gives the next-highest bidder.", hl: [13, 14, 15, 22, 23], s: { t: "sys", n: [["t", "worker", "Timer A", 0, .6], ["u2", "worker", "Timer B", 0, 3.6], ["d", "db", "auction 9\nopen → closed", 3.6, 2], ["q", "queue", "auction won", 6.8, 2], ["p", "svc", "Payment ·\nnotify", 9.6, 2]], e: [["t", "d", { lab: "1 row" }], ["u2", "d", { lab: "0 rows" }], ["d", "q"], ["q", "p"]], f: [["t", "d", "write"], ["u2", "d", "req"], ["d", "q", "ev"], ["q", "p", "ev"]] } },
    { t: "Live price", k: "Read path", x: "Watchers of an auction hold a WebSocket or server-sent-events connection to a gateway and subscribe to that auction's channel. The processor publishes each accepted bid; gateways with subscribers forward it. Each update carries the **version number**, so a client ignores an older update that arrives late and refetches if it sees a gap. The bid response itself tells the bidder whether they lead: they never infer it from the stream.", s: { t: "sys", n: [["w", "worker", "Auction\nprocessor", 0, 2], ["b", "queue", "channel:\nauction 9", 2.8, 2], ["g", "server", "Gateways", 5.6, 2], ["u", "users", "watchers", 8.4, 2]], e: [["w", "b"], ["b", "g"], ["g", "u"]], f: [["w", "b", "ev"], ["b", "g", "ev"], ["g", "u", "res"]] }, st: [["Update", "price 75 · v2"]] },
    { t: "Recap", k: "Recap", x: "Serialise bids per auction (conditional update or one log partition). The server's clock decides, and late bids extend the end. Close with a conditional status change that emits one event. Push versioned price updates to subscribed watchers. Retries carry an idempotency key.", n: ["say", "\"All bids for one auction go through one ordered path, so 'highest bid' is never a race; auctions are independent, so that scales out by auction id.\""], s: { t: "arr", a: ["bid + key", "per-auction order", "conditional accept", "extend end", "close once", "notify"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "code-judge", "Coding contest platform", "Run untrusted code from 50,000 contestants safely, and keep a live leaderboard.", { mins: 9, level: "Advanced",
    learn: ["Submissions as queued jobs with verdicts", "Sandboxing untrusted code", "Leaderboards with sorted sets"],
    code: `
import bisect

def judge(run, tests, time_limit):
    """run(input) -> (output, seconds) or raises. First failing test decides the verdict."""
    for i, (inp, want) in enumerate(tests, 1):
        try: got, secs = run(inp)
        except Exception as e: return f"Runtime Error on test {i}"
        if secs > time_limit: return f"Time Limit Exceeded on test {i}"
        if got.split() != want.split(): return f"Wrong Answer on test {i}"     # ignore trailing whitespace
    return "Accepted"

tests = [("2 3", "5"), ("10 -4", "6\\n")]
print(judge(lambda s: (str(sum(map(int, s.split()))), 0.01), tests, 1.0))
print(judge(lambda s: (str(sum(map(int, s.split()))), 2.50), tests, 1.0))
print(judge(lambda s: ("5", 0.01), tests, 1.0))

class Board:
    """Rank by problems solved (more is better), then penalty minutes (fewer is better)."""
    def __init__(self): self.score, self.order = {}, []
    def accept(self, user, minute, wrong_before):
        solved, pen = self.score.get(user, (0, 0))
        if user in self.score: self.order.remove((-solved, pen, user))
        self.score[user] = (solved + 1, pen + minute + 20 * wrong_before)
        s, p = self.score[user]; bisect.insort(self.order, (-s, p, user))
    def top(self, k): return [(u, -s, p) for s, p, u in self.order[:k]]
    def rank(self, user):
        s, p = self.score[user]; return bisect.bisect_left(self.order, (-s, p, user)) + 1

b = Board()
b.accept("ana", 12, 0); b.accept("bo", 9, 2); b.accept("cy", 30, 0); b.accept("bo", 41, 0)
print(b.top(3), b.rank("cy"))` }, [
    { t: "The brief", k: "Requirements", x: "A contest: 50,000 participants, 4 problems, 2 hours. Each submission is compiled and run against hidden tests, with a verdict in seconds. Load is a spike at the start and a larger one in the final minutes (thousands of submissions per second). The code is **hostile by assumption**: infinite loops, fork bombs, attempts to read the tests or reach the network. A leaderboard updates live.", s: { t: "bars", a: [900, 300, 250, 300, 500, 2500], labs: ["0 m", "20 m", "40 m", "60 m", "100 m", "118 m"], hi: [5], lab: "submissions per second during the contest" } },
    { t: "Submit is asynchronous", k: "Design", x: "Judging takes seconds and capacity is finite, so the API does not run code. It stores the source, creates a submission row with status **queued**, pushes its id to a queue and returns immediately. **Judge workers** pull jobs, run them, and write the verdict. The browser polls or listens on a WebSocket for the result. The queue absorbs the final-minute spike: verdicts get slower, nothing is lost. Submissions are timestamped on arrival, so a slow queue never costs a contestant penalty time.", s: { t: "sys", n: [U, ["a", "server", "Submit API", 2.4, 2], ["d", "db", "submissions", 5, .4], ["q", "queue", "to judge", 5, 3.6, { badge: "depth 4 k" }], ["w", "worker", "Judge\nworkers", 7.6, 3.6, { hi: 1 }], ["o", "store", "tests", 10, 3.6]], e: [["u", "a", { bi: 1 }], ["a", "d"], ["a", "q"], ["q", "w"], ["w", "o", { bi: 1 }], ["w", "d", { lab: "verdict" }]], f: [["u", "a", "req"], ["a", "d", "write"], ["a", "q", "ev"], ["q", "w", "ev"], ["w", "d", "write"]] } },
    { t: "The sandbox", k: "Security", x: "Each run gets a throwaway **isolated environment**: its own process, file system and user namespaces (a container), better still a micro-VM (Firecracker, gVisor) because containers share the host kernel. Inside: **no network**, a read-only file system with only the input, a system-call filter (seccomp), and hard limits through cgroups: CPU time, wall time, memory, process count, output size. The environment is destroyed after one run. The hidden expected outputs are never inside it; comparison happens outside.", s: { t: "grid", g: [["infinite loop", "CPU + wall-clock limit → kill"], ["fork bomb", "process count limit"], ["allocate 64 GB", "memory limit → kill"], ["read the answers", "outputs never mounted"], ["call the internet", "no network namespace"], ["kernel exploit", "micro-VM boundary"]], cl: ["attack", "defence"] } },
    { t: "Verdicts", k: "Logic", x: "Compile once; a failure is **Compile Error**. Then run test by test and stop at the first failure: a crash or non-zero exit is **Runtime Error**, exceeding the limit is **Time Limit Exceeded**, too much memory is **Memory Limit Exceeded**, a mismatch after normalising whitespace is **Wrong Answer**; otherwise **Accepted**. Problems with several valid answers use a checker program in place of a text comparison. Measure CPU time, not wall time, so a busy machine does not fail a correct solution; pin one job per core.", hl: [3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15], s: { t: "arr", a: ["compile", "test 1 ✓", "test 2 ✓", "test 3 ✗", "test 4", "test 5"], ok: [0, 1, 2], bad: [3], dim: [4, 5], idx: false, say: "Wrong Answer on test 3" } },
    { t: "Scaling the judges", k: "Scale", x: "Workers are stateless and CPU-bound: scale on **queue depth**, and pre-warm the fleet before the start because the first spike is scheduled. Keep a pool of ready sandboxes to avoid start-up time per run. Cache test files on local disk by version. A job is **leased**: if a worker dies mid-run the job returns to the queue; verdict writes are idempotent on submission id. Run all judges on identical hardware so time limits mean the same for everyone.", s: { t: "sys", n: [["q", "queue", "to judge", 0, 2, { badge: "depth ↑" }], ["s", "svc", "Autoscaler", 2.8, 4], ["w1", "worker", "Judges ×40", 5.2, .6], ["w2", "worker", "+ 160 more", 5.2, 3.4, { hi: 1 }]], e: [["q", "w1"], ["q", "w2"], ["q", "s", { dash: 1 }], ["s", "w2", { dash: 1 }]], f: [["q", "w1", "ev"], ["q", "w2", "ev"]] }, st: [["Wait before scale-up", "40 s", "bad"], ["After", "3 s", "ok"]] },
    { t: "Leaderboard", k: "Read path", x: "Rank by problems solved, then by penalty (minutes to each accepted answer plus 20 per earlier wrong attempt). Pack both into one sortable score and keep a **sorted set** (a skip list; Redis ZSET): update is O(log n), top 100 is a range read, and \"my rank\" is a rank query. Verdict events update it; the page everyone refreshes is cached for a second or two. The database of submissions remains the truth, and the board can be rebuilt from it.", hl: [17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 29, 30, 31], s: { t: "grid", g: [["1", "bo", "2", "90"], ["2", "ana", "1", "12"], ["3", "cy", "1", "30"]], cl: ["rank", "user", "solved", "penalty"], c: { "0,1": "ok" }, lab: "bo: 9 + 2×20 + 41 = 90 penalty, but two solved beats one" } },
    { t: "Fairness and abuse", k: "Details", x: "Rate-limit submissions per user. Detect copied code after the contest by comparing token streams of solutions, not text. If a test is found wrong, **rejudge**: re-enqueue affected submissions and recompute the board, which works because sources and verdict history are kept. Freeze the public leaderboard for the last 15 minutes if the format calls for it. Practice-mode \"Run\" uses the same sandbox with the user's own input and a lower priority queue.", s: { t: "grid", g: [["bad test discovered", "rejudge from stored sources"], ["spam submissions", "per-user rate limit"], ["plagiarism", "token similarity after the contest"], ["judge crash", "lease expires, job retried"]], cl: ["event", "answer"] } },
    { t: "Recap", k: "Recap", x: "Queue submissions; judge in single-use sandboxes with no network and hard resource limits; stop at the first failing test; scale workers on queue depth; keep the leaderboard in a sorted set rebuilt from stored verdicts.", n: ["say", "\"I treat every submission as hostile: single-use micro-VM, no network, CPU, memory and process limits, and the expected outputs never enter the sandbox.\""], s: { t: "arr", a: ["submit", "queue", "sandbox", "verdict", "sorted set", "live board"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "metrics-alerts", "Metrics, logs, traces and alarms", "Know that the system is broken before your users tell you, and find out why.", { mins: 10, level: "Advanced",
    learn: ["Time series: labels, cardinality and downsampling", "Alert rules that page only when a human must act", "Logs and distributed traces at volume"],
    code: `
from collections import defaultdict
import random

series = defaultdict(list)                       # (name, sorted labels) -> [(t, value)]
def record(name, t, value, **labels): series[name, tuple(sorted(labels.items()))].append((t, value))

for t in range(0, 600, 10):                      # one sample every 10 s for 10 minutes
    err = 2 if t < 300 else 40                   # an outage starts at t = 300
    record("http_requests", t, 1000, service="api", code="200")
    record("http_requests", t, err,  service="api", code="500")

def error_ratio(t, window=60):
    def total(code):
        return sum(v for (n, l), pts in series.items() if n == "http_requests" and ("code", code) in l
                   for ts, v in pts if t - window < ts <= t)
    return total("500") / (total("200") + total("500"))

class Alert:
    def __init__(self, threshold, for_s): self.th, self.for_s, self.since, self.firing = threshold, for_s, None, False
    def evaluate(self, t, value):
        if value <= self.th: self.since, self.firing = None, False; return None
        self.since = t if self.since is None else self.since
        if not self.firing and t - self.since >= self.for_s: self.firing = True; return f"PAGE at t={t}"

a = Alert(threshold=0.01, for_s=120)
print([m for m in (a.evaluate(t, error_ratio(t)) for t in range(60, 600, 30)) if m])

def downsample(points, step): 
    out = defaultdict(list)
    for t, v in points: out[t // step * step].append(v)
    return [(t, round(sum(v) / len(v), 1), max(v)) for t, v in sorted(out.items())]
print(downsample(series["http_requests", (("code", "500"), ("service", "api"))], 300))

random.seed(4)
def keep_trace(trace_id, had_error, rate=0.01): return had_error or hash(trace_id) % 10_000 < rate * 10_000
print(sum(keep_trace(i, random.random() < 0.002) for i in range(100_000)), "of 100000 traces kept")` }, [
    { t: "The brief", k: "Requirements", x: "10,000 servers and 500 services each report numbers (request rate, errors, latency, CPU), write log lines and take part in requests that cross a dozen services. Build the system that stores this and answers three questions: **is something wrong** (metrics and alarms), **what happened** (logs), **where did the time go** (traces). It must keep working when everything else is on fire, so it shares as little as possible with the systems it watches.", s: { t: "grid", g: [["metrics", "numbers over time", "is it broken?", "cheap"], ["logs", "events with detail", "what happened?", "bulky"], ["traces", "one request's path", "where is it slow?", "sampled"]], cl: ["signal", "what", "answers", "cost"] } },
    { t: "Time series and labels", k: "Metrics", x: "A metric is a name plus **labels**: `http_requests{service=\"api\", code=\"500\"}`. Each distinct label combination is one **series**: a list of (timestamp, value) points. Storage is columnar and compressed (timestamps as deltas, values as XOR of neighbours: about 1.5 bytes per point). The danger is **cardinality**: a label like user id or request id creates millions of series and exhausts memory. Labels must have small, bounded sets of values.", hl: [4, 5, 7, 8, 9, 10], s: { t: "grid", g: [["service", "500", "✓"], ["code", "≈ 10", "✓"], ["region", "≈ 20", "✓"], ["user_id", "50,000,000", "✗"]], cl: ["label", "distinct values", "safe?"], c: { "3,1": "bad", "3,2": "bad" }, lab: "series = product of label values" } },
    { t: "Collecting", k: "Pipeline", x: "Two models. **Pull**: the metrics server scrapes each target's `/metrics` endpoint every 15 seconds (Prometheus); a failed scrape is itself a signal. **Push**: agents send to a collector, which suits short-lived jobs and locked-down networks. At scale, agents write to a **log (Kafka)** and several consumers read it: the time-series store, the alert evaluator, long-term storage. Agents buffer locally when the pipeline is down.", s: { t: "sys", n: [["h", "server", "10,000 hosts\n+ agent", 0, 2], ["k", "queue", "metrics log", 2.8, 2], ["t", "db", "time-series\nstore", 5.6, .4, { hi: 1 }], ["a", "worker", "Alert\nevaluator", 5.6, 3.6], ["p", "ext", "Pager", 8.4, 3.6], ["g", "svc", "Dashboards", 8.4, .4]], e: [["h", "k"], ["k", "t"], ["k", "a"], ["a", "p"], ["t", "g", { bi: 1 }]], f: [["h", "k", "ev"], ["k", "t", "write"], ["k", "a", "ev"], ["a", "p", "ev"], ["g", "t", "req"]] }, st: [["Points", "≈ 10 M/s"]] },
    { t: "Alert rules", k: "Alarms", x: "An alert is a query evaluated every 30 seconds with a threshold and a **duration**: \"error ratio above 1% **for 2 minutes**\". The duration stops single spikes from paging. Alert on **symptoms users feel** (errors, latency, saturation), not on causes (one host's CPU). Tie the threshold to the error budget: page when the budget is burning fast, open a ticket when it burns slowly. Every page must be actionable; an alert people ignore is worse than none.", hl: [12, 13, 14, 15, 16, 18, 19, 20, 21, 22, 23, 25, 26], s: { t: "bars", a: [0.2, 0.2, 0.2, 3.8, 3.8, 3.8, 3.8], labs: ["240", "270", "300", "330", "360", "390", "420"], bad: [3, 4, 5, 6], lab: "error ratio % · breach starts after t = 300 · page fires once it has held for 2 min" }, st: [["Rule", "> 1% for 120 s"]] },
    { t: "From alert to human", k: "Alarms", x: "Between the rule and the phone: **deduplicate** (one incident, not a page per evaluation), **group** (200 hosts failing for the same reason is one notification), **inhibit** (if the data centre is down, suppress its services' alerts), **route** by team and severity, and **escalate** if nobody acknowledges in 5 minutes. The alerting path must not depend on what it monitors: evaluate close to the data and send through an external provider, and have a dead-man's-switch alert that fires if alerts stop arriving.", s: { t: "arr", a: ["rule fires", "dedupe", "group", "inhibit", "route", "page", "escalate"], hi: [1, 2, 3], ok: [5], idx: false } },
    { t: "Retention and downsampling", k: "Storage", x: "Nobody needs 10-second resolution from last year. Keep raw points for days, **5-minute rollups** for months, hourly rollups for years, storing average, max and count per bucket (keep max, or spikes vanish; never average percentiles, store histograms and merge them). Old blocks move to object storage. Queries over long ranges automatically read the coarser data.", hl: [28, 29, 30, 31, 32], s: { t: "grid", g: [["raw, 10 s", "15 days", "1×"], ["5 min", "6 months", "1/30"], ["1 hour", "5 years", "1/360"]], cl: ["resolution", "kept for", "points"] } },
    { t: "Logs", k: "Logs", x: "Logs are 100× the volume of metrics. Services write **structured** lines (JSON with a timestamp, level, service and **request id**) to standard output; an agent ships them through a log to storage. Two storage styles: full-text inverted index (fast search, expensive) or index only the labels and scan compressed chunks (cheap, slower search). Control cost by level, sampling of repetitive lines and short retention for debug logs. Never log secrets or personal data.", s: { t: "sys", n: [["s", "server", "Services", 0, 2], ["a", "svc", "Log agent", 2.4, 2], ["k", "queue", "log stream", 4.8, 2], ["i", "store", "indexed\n7 days", 7.4, .4], ["c", "store", "archive\n1 year", 7.4, 3.6]], e: [["s", "a"], ["a", "k"], ["k", "i"], ["k", "c"]], f: [["s", "a", "ev"], ["a", "k", "ev"], ["k", "i", "write"], ["k", "c", "write"]] } },
    { t: "Distributed traces", k: "Traces", x: "A **trace id** is created at the edge and passed in a header on every downstream call. Each service records **spans**: (trace id, span id, parent span id, name, start, duration). Assembled, they form a tree showing which call took the time. Storing every trace is too costly, so sample: a fixed 1% decided at the start (head sampling), or buffer whole traces briefly and **keep all with errors or high latency** plus a small share of the rest (tail sampling).", hl: [34, 35, 36], s: { t: "tree", n: [["a", "gw", null], ["b", "auth", "a"], ["c", "ord", "a"], ["d", "db", "c"], ["e", "price", "c"]], bad: ["e"], hi: ["c"], badge: { a: "gateway 480 ms", b: "auth 15 ms", c: "orders 440 ms", d: "db 30 ms", e: "pricing 390 ms" }, lab: "one trace: the time is in pricing" } },
    { t: "Recap", k: "Recap", x: "Metrics: labelled time series, bounded cardinality, rollups. Alerts: symptom-based, with a duration, deduplicated and routed, on an independent path. Logs: structured, shipped through a stream, tiered by cost. Traces: propagated ids, spans, tail sampling. The request id ties all three together.", n: ["say", "\"I page on user-facing symptoms held for a couple of minutes, and I make sure the alert path doesn't share fate with the thing it watches.\""], s: { t: "arr", a: ["metrics", "alert rules", "routing", "logs", "traces"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);
})();
