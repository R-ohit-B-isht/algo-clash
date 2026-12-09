(function () {
  const U = ["u", "users", "users", 0, 2];
  const CS = "Case Studies";

  G("sd", CS, "flash-sale", "Flash sale and ticketing", "A thousand items, a million buyers, one second. Never sell item 1,001.", { mins: 10, level: "Advanced",
    learn: ["Why read-then-write oversells", "Atomic decrement and reservations with expiry", "Shedding load before it reaches the database"],
    code: `
import threading, time

class Naive:
    def __init__(self, stock): self.stock = stock; self.sold = 0
    def buy(self):
        if self.stock > 0:            # read
            time.sleep(0.0001)        # another buyer runs here
            self.stock -= 1           # write
            self.sold += 1

class Atomic:
    def __init__(self, stock): self.stock = stock; self.sold = 0; self.lock = threading.Lock()
    def buy(self):
        with self.lock:               # UPDATE items SET stock = stock - 1 WHERE id = ? AND stock > 0
            if self.stock <= 0: return False
            self.stock -= 1; self.sold += 1; return True

def rush(shop, buyers=200):
    ts = [threading.Thread(target=shop.buy) for _ in range(buyers)]
    for t in ts: t.start()
    for t in ts: t.join()
    return shop.sold

print("naive  sold", rush(Naive(10)), "of 10")
print("atomic sold", rush(Atomic(10)), "of 10")

class Holds:                          # reserve now, pay within ttl, else the item returns
    def __init__(self, stock, ttl): self.free, self.ttl, self.held, self.paid = stock, ttl, {}, set()
    def reserve(self, user, now):
        self.expire(now)
        if user in self.held or user in self.paid or self.free == 0: return False
        self.free -= 1; self.held[user] = now + self.ttl; return True
    def pay(self, user, now):
        self.expire(now)
        if user not in self.held: return False
        del self.held[user]; self.paid.add(user); return True
    def expire(self, now):
        for u in [u for u, t in self.held.items() if t <= now]:
            del self.held[u]; self.free += 1

h = Holds(stock=1, ttl=600)
print(h.reserve("ana", 0), h.reserve("bo", 1))      # True False
print(h.pay("ana", 700), h.reserve("bo", 701))      # False True: ana was too slow` }, [
    { t: "The brief", k: "Requirements", x: "1,000 units go on sale at noon. A million people press Buy in the first seconds. **Invariant: units sold ≤ units in stock**, ever. One per customer. Buyers get an answer quickly, even if the answer is \"sold out\". Reads (the product page) outnumber purchase attempts, which outnumber successful purchases by a thousand to one.", s: { t: "bars", a: [5000000, 1000000, 1000], labs: ["page views", "buy attempts", "stock"], hi: [2], lab: "the funnel in the first minute" }, st: [["Peak attempts", "≈ 300,000/s"], ["Winners", "0.1%"]] },
    { t: "Read, then write: oversold", k: "Bug", x: "The obvious code reads the stock, checks it is positive, then writes stock − 1. Two requests both read \"1 left\", both pass the check, both decrement. With 200 concurrent buyers and 10 items the naive version sells more than 10 (the exact number changes from run to run). This is the lost-update race, and it is the heart of the question.", hl: [5, 6, 7, 8, 9, 25], s: { t: "sys", n: [["a", "server", "App 1", 1, .4], ["b", "server", "App 2", 1, 3.6], ["d", "db", "stock = 1", 5, 2, { badge: "→ −1" }]], e: [["a", "d", { bi: 1, lab: "read 1, write 0" }], ["b", "d", { bi: 1, lab: "read 1, write 0", bad: 1 }]], f: [["a", "d", "req"], ["b", "d", "req"], ["a", "d", "write"], ["b", "d", "bad"]] }, st: [["Sold", "2 of 1", "bad"]] },
    { t: "Make the decrement atomic", k: "Fix", x: "Put the check and the write in **one statement**: `UPDATE items SET stock = stock - 1 WHERE id = ? AND stock > 0`, and look at rows affected. The database takes the row lock, so exactly `stock` updates succeed. A unique index on (sale, user) enforces one per customer. This is correct, but every attempt now queues on one hot row.", hl: [11, 12, 13, 14, 15, 16, 26], s: { t: "sys", n: [["a", "server", "App 1", 1, .4], ["b", "server", "App 2", 1, 3.6], ["d", "db", "stock = 1", 5, 2, { badge: "row lock" }]], e: [["a", "d", { bi: 1, lab: "1 row updated" }], ["b", "d", { bi: 1, lab: "0 rows: sold out" }]], f: [["a", "d", "write"], ["b", "d", "req"], ["d", "b", "res"]] }, st: [["Sold", "1 of 1", "ok"], ["Hot row", "≈ a few thousand updates/s", "warn"]] },
    { t: "Keep the crowd off the database", k: "Scale", x: "300,000 attempts per second for 1,000 units means 99.7% must be told \"no\" **without touching the database**. Layers: the product page is static on a CDN. The Buy button unlocks from a server-signed time, not the phone's clock. An edge rate limit allows one attempt per user. A **token counter in Redis** (preloaded to 1,000, `DECR` is atomic and does 100,000+/s) admits only as many requests as there is stock; everyone else gets \"sold out\" from memory.", s: { t: "sys", n: [U, ["c", "cdn", "CDN +\nrate limit", 2, 2], ["a", "server", "Sale API", 4.2, 2], ["r", "cache", "tokens\nDECR", 6.4, .4, { hi: 1 }], ["q", "queue", "orders", 6.4, 3.6], ["d", "db", "Orders DB", 8.8, 3.6]], e: [["u", "c", { bi: 1 }], ["c", "a"], ["a", "r", { bi: 1 }], ["a", "q"], ["q", "d"]], f: [["u", "c", "req"], ["c", "a", "req"], ["a", "r", "req"], ["a", "q", "ev"], ["q", "d", "write"]] }, st: [["Reach the API", "≈ 10%"], ["Get a token", "1,000"], ["Reach the DB", "1,000", "ok"]] },
    { t: "Reserve, then pay", k: "Flow", x: "Winning a token creates a **reservation** with a deadline (10 minutes), not an order. Payment can take a minute and can fail. If the hold expires unpaid, the unit goes back on sale. The database remains the source of truth: the worker that drains the queue runs the atomic decrement again, so a Redis restart can only cause under-selling, never over-selling.", hl: [28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 41, 42, 43], s: { t: "arr", a: ["available", "held 10 min", "paid", "expired → available"], ok: [2], hi: [1], bad: [3], idx: false, lab: "life of one unit" } },
    { t: "Seats are different from stock", k: "Variant", x: "Concert and airline seats are **distinct items**: seat 14C, not \"one of 1,000\". Each seat is a row with a status and a hold expiry; reserving is `UPDATE seats SET status='held', holder=?, until=? WHERE id=? AND status='free'`. To stop a million users fighting over the same front-row seats, add a **virtual waiting room**: users get a random queue position and are admitted in batches the booking system can serve.", s: { t: "grid", g: [["14A", "sold", ""], ["14B", "held", "ana · 09:42 left"], ["14C", "free", ""], ["14D", "held", "bo · 01:10 left"]], cl: ["seat", "status", "holder"], c: { "0,1": "soft", "1,1": "hi", "2,1": "ok", "3,1": "hi" } }, st: [["Waiting room admits", "≈ 2,000 users/min"]] },
    { t: "Failure modes", k: "Reliability", x: "**Double click or retry**: the client sends an idempotency key; the same key returns the same reservation. **Payment succeeds after the hold expired**: refund automatically, or extend the hold when payment starts. **Worker crashes mid-order**: the queue redelivers and the order insert is idempotent on reservation id. **Bots**: per-account and per-card limits, CAPTCHA at the waiting room. **Redis loses the counter**: reload it from the database's remaining stock.", s: { t: "grid", g: [["retry / double click", "idempotency key"], ["late payment", "auto-refund"], ["worker crash", "redelivery + idempotent insert"], ["token store lost", "rebuild from DB stock"], ["bots", "limits per account and card"]], cl: ["failure", "answer"] } },
    { t: "Recap", k: "Recap", x: "The invariant lives in one atomic conditional update in the database. Everything in front (CDN, rate limit, token counter, queue) exists to say \"no\" cheaply and to smooth the spike. Holds with expiry separate \"won\" from \"paid\".", n: ["say", "\"The correctness rule is one statement: decrement where stock > 0. The rest of the design is about making sure only about a thousand requests ever reach it.\""], s: { t: "arr", a: ["CDN", "rate limit", "token DECR", "queue", "atomic UPDATE", "hold → pay"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "payment-system", "Payments and wallets", "Move money exactly once, and be able to prove it afterwards.", { mins: 10, level: "Advanced",
    learn: ["Idempotency keys make retries safe", "Double-entry ledger: money is never created or lost", "Reconciliation and the payment state machine"],
    code: `
from collections import defaultdict

class Ledger:
    def __init__(self):
        self.entries, self.seen = [], {}
    def transfer(self, key, debit, credit, cents):
        if key in self.seen: return self.seen[key]               # a retry: same answer, no new rows
        if cents <= 0: raise ValueError("amount must be positive")
        if debit != "bank" and self.balance(debit) < cents:
            self.seen[key] = "DECLINED"; return "DECLINED"
        self.entries += [(key, debit, -cents), (key, credit, +cents)]   # both rows or neither
        self.seen[key] = "OK"; return "OK"
    def balance(self, account):
        return sum(c for _, a, c in self.entries if a == account)
    def total(self):
        return sum(c for _, _, c in self.entries)

L = Ledger()
print(L.transfer("k1", "bank", "ana", 5000))       # top up 50.00
print(L.transfer("k2", "ana", "shop", 1999))
print(L.transfer("k2", "ana", "shop", 1999))       # network retry of the same payment
print(L.transfer("k3", "ana", "shop", 9999))       # DECLINED
print(L.balance("ana"), L.balance("shop"), L.total())

ALLOWED = {"created": {"authorized", "failed"}, "authorized": {"captured", "voided"},
           "captured": {"refunded"}, "failed": set(), "voided": set(), "refunded": set()}
def move(state, to):
    if to not in ALLOWED[state]: raise ValueError(f"{state} -> {to} not allowed")
    return to
s = move(move("created", "authorized"), "captured"); print(s)
try: move("refunded", "captured")
except ValueError as e: print(e)` }, [
    { t: "The brief", k: "Requirements", x: "A shop charges a customer through an external card processor, and users hold a wallet balance. **Invariants**: a customer is never charged twice for one order; money is never created or destroyed; a balance never goes negative; every cent is traceable. Volume is modest (hundreds per second). **Correctness beats latency and availability here**: if unsure, refuse.", s: { t: "sys", n: [U, ["s", "server", "Shop", 2.2, 2], ["p", "svc", "Payment\nservice", 4.6, 2, { hi: 1 }], ["x", "ext", "Card\nprocessor", 7.2, .6], ["l", "db", "Ledger", 7.2, 3.6]], e: [["u", "s"], ["s", "p", { bi: 1 }], ["p", "x", { bi: 1 }], ["p", "l"]], f: [["u", "s", "req"], ["s", "p", "req"], ["p", "x", "req"], ["x", "p", "res"], ["p", "l", "write"]] } },
    { t: "The timeout problem", k: "Problem", x: "The shop calls \"charge 19.99\" and the connection times out. Did the charge happen? It cannot know. If it retries and the first attempt had succeeded, the customer pays twice. If it does not retry and the first attempt was lost, the order is unpaid. **A timeout is not a failure; it is an unknown.**", s: { t: "sys", n: [["s", "server", "Shop", 0, 2], ["p", "svc", "Payment\nservice", 3.6, 2], ["x", "ext", "Processor", 7, 2, { badge: "charged" }]], e: [["s", "p", { bad: 1, lab: "timeout, then retry" }], ["p", "x", { bi: 1 }]], f: [["s", "p", "req"], ["p", "x", "req"], ["x", "p", "res"], ["p", "s", "bad"], ["s", "p", "req"], ["p", "x", "bad"]] }, st: [["Charges", "2 for one order", "bad"]] },
    { t: "Idempotency keys", k: "Fix", x: "The client generates a unique key per **intent** (one per order checkout) and sends it with every attempt. The payment service stores key → result under a unique constraint, in the same transaction as the work. A repeat with the same key returns the stored result and does nothing else. The service passes its own key to the processor for the same reason.", hl: [6, 7, 12, 20, 21], s: { t: "sys", n: [["s", "server", "Shop", 0, 2], ["p", "svc", "Payment\nservice", 3.6, 2], ["k", "db", "keys\nk2 → OK", 3.6, 4.2, { hi: 1 }], ["x", "ext", "Processor", 7, 2]], e: [["s", "p", { bi: 1, lab: "retry, key k2" }], ["p", "k", { bi: 1 }], ["p", "x", { dim: 1 }]], f: [["s", "p", "req"], ["p", "k", "req"], ["k", "p", "res"], ["p", "s", "res"]] }, st: [["Charges", "1", "ok"]] },
    { t: "Double-entry ledger", k: "Data model", x: "Never store a balance as a number you overwrite. Store **entries**: every movement is two rows in one transaction, a debit on one account and an equal credit on another. Entries are append-only; a correction is a new reversing entry. A balance is the sum of an account's entries (cached, but always recomputable), and the sum of **all** entries is always zero. If it is not, you have a bug, and you can find the exact transfer.", hl: [11, 13, 14, 15, 16, 23], s: { t: "grid", g: [["k1", "bank", "−5000"], ["k1", "ana", "+5000"], ["k2", "ana", "−1999"], ["k2", "shop", "+1999"]], cl: ["transfer", "account", "cents"], c: { "2,2": "hi", "3,2": "hi" }, lab: "sum of all rows = 0" }, st: [["ana", "30.01"], ["shop", "19.99"], ["Total", "0", "ok"]] },
    { t: "Amounts and overdrafts", k: "Detail", x: "Store money as **integer minor units** (cents) plus a currency code; floats cannot represent 0.10 exactly and errors accumulate. To prevent overdraft under concurrency, lock the paying account's row (`SELECT … FOR UPDATE`) or use a conditional update, inside the same transaction as the two entries. Two transfers between the same pair lock accounts in a fixed order (lowest id first) to avoid deadlock.", hl: [8, 9, 10, 22], s: { t: "grid", g: [["0.1 + 0.2 as float", "0.30000000000000004"], ["10 + 20 as cents", "30"]], c: { "0,1": "bad", "1,1": "ok" } } },
    { t: "Payment state machine", k: "Flow", x: "A card payment is not one step. **Authorize** reserves the funds; **capture** takes them (often at shipping); **void** releases an authorization; **refund** returns captured money. Store the state and allow only legal transitions. Results from the processor often arrive later by **webhook**, which can be duplicated or out of order: verify its signature, dedupe by event id, and apply it only if the transition is legal.", hl: [25, 26, 27, 28, 29, 30, 31, 32], s: { t: "graph", n: { C: [0.7, 2.4], A: [2.4, 1.1], F: [2.4, 3.8], K: [4.3, 1.1], V: [4.3, 3.3], R: [6, 1.1] }, e: [["C", "A"], ["C", "F"], ["A", "K"], ["A", "V"], ["K", "R"]], dir: true, ok: ["K"], bad: ["F"], badge: { C: "created", A: "authorized", F: "failed", K: "captured", V: "voided", R: "refunded" } } },
    { t: "Reconciliation", k: "Reliability", x: "Your database and the processor will disagree sometimes: a webhook lost, a crash between \"processor said yes\" and \"we wrote it down\". Every night, download the processor's settlement file and **match it line by line** against the ledger. Unmatched rows go to a queue for automatic repair or a human. Payments stuck in an unknown state are resolved by **asking the processor** for the status by idempotency key, never by guessing.", s: { t: "sys", n: [["x", "ext", "Processor\nsettlement file", 0, .6], ["l", "db", "Ledger", 0, 3.6], ["r", "worker", "Reconciler", 3.6, 2, { hi: 1 }], ["m", "queue", "mismatches", 7, 2, { badge: "3" }]], e: [["x", "r"], ["l", "r"], ["r", "m"]], f: [["x", "r", "ev"], ["l", "r", "ev"], ["r", "m", "bad"]] }, st: [["Matched", "99.99%", "ok"], ["To review", "3"]] },
    { t: "Recap", k: "Recap", x: "Idempotency key on every write. Double-entry, append-only ledger in integer cents. One database transaction per transfer with the payer locked. Explicit state machine. Verified, deduplicated webhooks. Nightly reconciliation. Card numbers never touch your servers: the processor's hosted form returns a token, which keeps you out of most of the card-security rules.", n: ["say", "\"A timeout is an unknown, so every call carries an idempotency key, and the ledger is double-entry so any discrepancy is detectable.\""], s: { t: "arr", a: ["idempotency key", "ledger entries", "state machine", "webhooks", "reconcile"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);

  G("sd", CS, "proximity-rides", "Nearby search and ride matching", "Find what is close on a round planet, with a million things moving.", { mins: 10, level: "Advanced",
    learn: ["Why a latitude/longitude index does not answer \"near me\"", "Geohash cells and the neighbour-cell rule", "Static places vs moving drivers"],
    code: `
import math

B32 = "0123456789bcdefghjkmnpqrstuvwxyz"
def geohash(lat, lon, n=6):
    lat_r, lon_r, bits, even = [-90.0, 90.0], [-180.0, 180.0], [], True
    while len(bits) < n * 5:
        r, v = (lon_r, lon) if even else (lat_r, lat)
        mid = (r[0] + r[1]) / 2
        if v >= mid: bits.append(1); r[0] = mid
        else:        bits.append(0); r[1] = mid
        even = not even
    return "".join(B32[int("".join(map(str, bits[i:i + 5])), 2)] for i in range(0, len(bits), 5))

def km(a, b):
    (la1, lo1), (la2, lo2) = [(math.radians(x), math.radians(y)) for x, y in (a, b)]
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * 6371 * math.asin(math.sqrt(h))

me = (12.9716, 77.5946)
places = {"cafe": (12.9721, 77.5950), "gym": (12.9790, 77.6000), "far mall": (13.0500, 77.7000)}
print(geohash(*me))
for name, p in places.items():
    print(f"{name:9} {geohash(*p)}  {km(me, p):5.2f} km")

index = {}
for name, p in places.items(): index.setdefault(geohash(*p, 5), []).append(name)
cell = geohash(*me, 5)
print(cell, index.get(cell))                       # candidates in my cell; then filter by true distance
print(sorted((round(km(me, places[n]), 2), n) for n in index.get(cell, [])))` }, [
    { t: "The brief", k: "Requirements", x: "Two flavours. **Places** (restaurants near me): 200 million mostly static rows, read-heavy, a result a few seconds stale is fine. **Rides**: a million drivers reporting location every 4 seconds (250,000 writes/s), and a rider must be matched to a nearby free driver in about a second, with **one driver assigned to one ride**.", s: { t: "grid", g: [["places", "200 M, static", "5,000 searches/s", "minutes stale OK"], ["drivers", "1 M, moving", "250,000 updates/s", "seconds stale"]], cl: ["", "data", "load", "freshness"] } },
    { t: "Why two indexes do not help", k: "Problem", x: "`WHERE lat BETWEEN … AND lon BETWEEN …` with separate B-tree indexes on lat and lon: the database uses one index to get a **whole horizontal band of the planet**, then filters the other column row by row. A B-tree orders by one dimension. We need to turn two dimensions into one sortable key.", s: { t: "grid", g: [[" ", " ", " ", " ", " ", " "], ["▒", "▒", "▒", "●", "▒", "▒"], [" ", " ", " ", " ", " ", " "]], c: { "1,0": "bad", "1,1": "bad", "1,2": "bad", "1,3": "ok", "1,4": "bad", "1,5": "bad" }, lab: "lat index returns the whole band; you wanted one square" } },
    { t: "Geohash", k: "Idea", x: "Halve the world repeatedly: is the point in the east or west half (1 bit), north or south half (1 bit), and so on, alternating. Write the bits in base 32. The result is a string where **a shared prefix means the same cell**: 5 characters is a cell about 5 km across, 6 is about 1 km, 7 about 150 m. \"Everything in this cell\" is now a prefix scan on an ordinary index.", hl: [4, 5, 6, 7, 8, 9, 10, 11, 12, 21, 22, 23], s: { t: "grid", g: [["tdr4h", "tdr4j", "tdr4n"], ["tdr1u", "tdr1v", "tdr1y"], ["tdr1s", "tdr1t", "tdr1w"]], c: { "1,1": "ok", "0,0": "hi", "0,1": "hi", "0,2": "hi" }, lab: "5-character cells ≈ 5 km around tdr1v; the row to the north is adjacent but starts tdr4" }, st: [["5 chars", "≈ 4.9 km"], ["6 chars", "≈ 1.2 km"], ["7 chars", "≈ 150 m"]] },
    { t: "The edge problem", k: "Catch", x: "A place 50 m away can be in the **next cell** with a different prefix, while a place 4 km away shares yours. So always query **your cell and its 8 neighbours**, then compute the true distance to each candidate and sort. Pick the cell size from the search radius; if too few results come back, widen by dropping one character.", hl: [14, 15, 16, 17, 25, 26, 27, 28, 29], s: { t: "grid", g: [["", "", ""], ["", "you →", "● 50 m"], ["", "● 4 km", ""]], c: { "0,0": "soft", "0,1": "soft", "0,2": "soft", "1,0": "soft", "1,1": "ok", "1,2": "hi", "2,0": "soft", "2,1": "soft", "2,2": "soft" }, lab: "search all nine cells, then filter by real distance" } },
    { t: "Other spatial indexes", k: "Options", x: "A **quadtree** splits a cell into four only when it holds too many points, so cells are small downtown and huge over the ocean; good in memory for uneven density. **S2 and H3** cover the sphere with cells of nearly equal area (H3 uses hexagons, whose neighbours are all the same distance away), which suits pricing zones and supply heat maps. **R-trees** (PostGIS) index shapes, not just points. For an interview, geohash plus neighbours is enough; name one alternative and why.", s: { t: "grid", g: [["geohash", "prefix on any DB index", "uneven cell shapes, edge cases"], ["quadtree", "adapts to density", "in-memory, rebuild on change"], ["H3 / S2", "uniform cells, clean neighbours", "needs a library"], ["R-tree", "polygons and ranges", "slower writes"]], cl: ["index", "good at", "cost"] } },
    { t: "Moving drivers", k: "Scale", x: "250,000 location writes per second must not hit a durable database: the data is worthless in 10 seconds. Keep **latest position per driver in memory** (Redis geo sets, sharded by city), with a TTL so silent drivers vanish. Send the raw stream to a log (Kafka) for trip history, ETA models and billing. Riders' searches read the in-memory index only.", s: { t: "sys", n: [["d", "client", "Drivers", 0, .6], ["r", "client", "Rider", 0, 3.6], ["g", "server", "Location\ngateway", 2.6, .6], ["i", "cache", "geo index\nby city", 5.4, .6, { hi: 1 }], ["k", "queue", "location log", 5.4, 2.4], ["m", "svc", "Matcher", 2.6, 3.6], ["t", "db", "Trips DB", 5.4, 4.2]], e: [["d", "g"], ["g", "i"], ["g", "k"], ["r", "m", { bi: 1 }], ["m", "i", { bi: 1 }], ["m", "t"]], f: [["d", "g", "write"], ["g", "i", "write"], ["g", "k", "ev"], ["r", "m", "req"], ["m", "i", "req"], ["m", "t", "write"]] }, st: [["Location writes", "250,000/s"], ["Durable writes", "trips only", "ok"]] },
    { t: "Matching without double-booking", k: "Correctness", x: "Nearest by straight line is not nearest by road, so take the 10 closest candidates and rank them by **estimated arrival time** from the routing service. Then offer the ride to one driver at a time. The claim must be atomic: `UPDATE drivers SET state='offered', ride=? WHERE id=? AND state='free'`. If the driver declines or 10 seconds pass, release and offer to the next. The trip itself is a state machine: requested → matched → picked up → completed → paid.", s: { t: "sys", n: [["m", "svc", "Matcher A", 0, .6], ["n", "svc", "Matcher B", 0, 3.6], ["d", "db", "driver 42\nstate = free", 4.4, 2, { badge: "→ offered" }]], e: [["m", "d", { bi: 1, lab: "1 row: yours" }], ["n", "d", { bi: 1, lab: "0 rows: try next" }]], f: [["m", "d", "write"], ["n", "d", "req"], ["d", "n", "res"]] } },
    { t: "Recap", k: "Recap", x: "Turn 2-D into a 1-D cell key. Query the cell plus neighbours, filter by true distance. Static places live in a database with a geo index and a cache; moving objects live in memory with a TTL and a log behind them. Assignment is an atomic conditional update. Shard by city or region, because nobody in Delhi is matched with a driver in Mumbai.", s: { t: "arr", a: ["cell key", "9 cells", "true distance", "rank by ETA", "atomic claim"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);

  G("sd", CS, "event-counting", "Ad clicks, votes and top K", "Count a hundred thousand events a second correctly, late arrivals and duplicates included.", { mins: 10, level: "Advanced",
    learn: ["Why you cannot increment a row per event", "Windows, event time and watermarks", "Deduplication and exactly-once results"],
    code: `
from collections import Counter, defaultdict
import heapq

events = [  # (event id, ad, event time in seconds)
    ("e1", "adA", 3), ("e2", "adB", 12), ("e3", "adA", 58), ("e4", "adA", 61),
    ("e3", "adA", 58),            # duplicate delivery
    ("e5", "adC", 75), ("e6", "adA", 44),   # late: belongs to minute 0, arrives during minute 1
    ("e7", "adB", 130),
]

def aggregate(events, window=60, allowed_lateness=60):
    seen, counts, watermark, closed, dropped = set(), defaultdict(Counter), 0, [], 0
    for eid, ad, t in events:
        if eid in seen: continue                      # dedupe by event id
        seen.add(eid)
        w = t // window * window
        if w + window + allowed_lateness <= watermark: dropped += 1; continue   # too late: side output
        counts[w][ad] += 1
        watermark = max(watermark, t)
        for start in sorted(counts):                  # emit windows that can no longer change
            if start + window + allowed_lateness <= watermark and start not in closed:
                closed.append(start)
    return counts, closed, dropped

counts, closed, dropped = aggregate(events)
for w in sorted(counts): print(f"minute starting {w:3}: {dict(counts[w])}")
print("final windows:", closed, "dropped:", dropped)

def top_k(counter, k): return heapq.nlargest(k, counter.items(), key=lambda kv: kv[1])
print(top_k(counts[0], 2))

shards = [Counter(adA=40, adB=30, adC=1), Counter(adA=1, adB=5, adC=45)]   # per-partition counts
print(top_k(sum(shards, Counter()), 1))            # merge full counts, then take top K: adC` }, [
    { t: "The brief", k: "Requirements", x: "Record every ad click (or vote, or song play) and answer: clicks for ad X in the last M minutes, and the top K ads per minute. 100,000 events/s average, 10× at peak. Results within about a minute. Advertisers are **billed** on these numbers, so they must be correct after duplicates, retries and late events; a second, slower, exact number must exist for invoices.", s: { t: "sys", n: [U, ["a", "server", "Click API", 2.4, 2], ["q", "queue", "?", 4.8, 2], ["d", "db", "counts", 7.2, 2]], e: [["u", "a"], ["a", "q"], ["q", "d"]], f: [["u", "a", "req"], ["a", "q", "ev"], ["q", "d", "write"]] }, st: [["Events", "100,000/s"], ["Per day", "≈ 8.6 billion"], ["Raw per day", "≈ 1 TB"]] },
    { t: "One increment per click", k: "Rejected", x: "`UPDATE ads SET clicks = clicks + 1` per event: 100,000 row-lock acquisitions per second, with popular ads as hot rows every writer queues on. It also destroys information: you cannot recount after a bug, filter fraud later, or ask a new question (clicks by country). **Store the events; derive the counts.**", s: { t: "sys", n: [["a", "server", "Click API ×20", 0, 2], ["d", "db", "ads row\nclicks + 1", 4.4, 2, { load: 100, badge: "lock queue" }]], e: [["a", "d", { bad: 1 }]], f: [["a", "d", "write"], ["a", "d", "write"], ["a", "d", "bad"]] }, st: [["DB writes", "100,000/s", "bad"]] },
    { t: "Log first", k: "Design", x: "The API validates, stamps an event id and the event's own time, appends to a **partitioned log** (Kafka), and returns. That is durable and fast: appends are sequential. Partition by ad id so one ad's events are ordered and one consumer owns them. Everything else is a consumer: the stream aggregator, the raw archive, fraud detection. Each can be replayed from the log.", s: { t: "sys", n: [U, ["a", "server", "Click API", 2.2, 2], ["k", "queue", "click log\n64 partitions", 4.6, 2, { hi: 1 }], ["s", "worker", "Stream\naggregator", 7, .4], ["r", "store", "Raw archive", 7, 2.2], ["f", "worker", "Fraud filter", 7, 4]], e: [["u", "a"], ["a", "k"], ["k", "s"], ["k", "r"], ["k", "f"]], f: [["u", "a", "req"], ["a", "k", "ev"], ["k", "s", "ev"], ["k", "r", "ev"], ["k", "f", "ev"]] } },
    { t: "Windows and event time", k: "Streaming", x: "The aggregator groups events into **one-minute tumbling windows by the time the click happened**, not the time it arrived: a phone offline in a tunnel delivers minute-0 clicks during minute 1. A **watermark** (\"I believe I have seen everything up to time T\") decides when a window is final. Events arriving within the allowed lateness update the window; later ones go to a side output for the batch job.", hl: [12, 13, 16, 17, 18, 19, 20, 21, 22, 27], s: { t: "grid", g: [["0:00–1:00", "adA ×3, adB ×1", "final"], ["1:00–2:00", "adA ×1, adC ×1", "open"], ["2:00–3:00", "adB ×1", "open"]], cl: ["window", "counts", "state"], c: { "0,2": "ok", "0,1": "hi" }, lab: "e6 (t = 44 s) arrived late and still landed in the first window" } },
    { t: "Duplicates and exactly-once", k: "Correctness", x: "Clients retry and the log delivers at-least-once, so the same click can arrive twice. **Dedupe by event id** within a time bound. For the aggregator's own crashes: it saves its state and its position in the log together (a checkpoint), and writes results so that a replay overwrites and does not add: key the output row by (ad, window start) and **upsert the total**, never increment.", hl: [6, 14, 15], s: { t: "sys", n: [["k", "queue", "click log", 0, 2], ["s", "worker", "Aggregator", 3.2, 2], ["c", "store", "checkpoint\nstate + offset", 3.2, 4.2], ["d", "db", "(ad, minute)\n→ total", 6.6, 2, { hi: 1 }]], e: [["k", "s"], ["s", "c", { bi: 1 }], ["s", "d", { lab: "upsert" }]], f: [["k", "s", "ev"], ["s", "c", "write"], ["s", "d", "write"]] }, st: [["Replay after crash", "same totals", "ok"]] },
    { t: "Serving and top K", k: "Read path", x: "Per-minute totals go to a store built for aggregates over time (a columnar OLAP database such as ClickHouse or Druid, or a wide-column store keyed by ad and minute). \"Last hour\" sums 60 rows; pre-roll hours and days for long ranges. **Top K across partitions**: each partition's top K is not enough, because an item can be second everywhere and first overall. Merge the full per-key counts (or a count-min sketch per window), then take the top K.", hl: [29, 30, 32, 33], s: { t: "grid", g: [["adA", "40", "1", "41"], ["adB", "30", "5", "35"], ["adC", "1", "45", "46"]], cl: ["ad", "partition 1", "partition 2", "total"], c: { "2,3": "ok", "0,1": "hi", "2,2": "hi" }, lab: "the overall winner led only one partition" } },
    { t: "Fast path and true path", k: "Reliability", x: "The stream gives numbers in seconds but can be slightly wrong (very late events, fraud detected afterwards). A **batch job** recomputes each hour and day from the raw archive and overwrites the stored totals; invoices use only those. A reconciliation check compares the two and alerts on drift. Hot ads are handled by pre-aggregating inside each API server for a second before producing, or by adding a salt to the partition key and summing downstream.", s: { t: "sys", n: [["k", "queue", "click log", 0, 2], ["s", "worker", "Stream", 3, .4], ["r", "store", "Raw archive", 3, 3.6], ["b", "worker", "Hourly batch", 5.6, 3.6], ["d", "db", "Totals", 8, 2], ["u", "users", "Dashboard", 10.2, 2]], e: [["k", "s"], ["k", "r"], ["s", "d", { lab: "seconds" }], ["r", "b"], ["b", "d", { lab: "corrected" }], ["d", "u"]], f: [["k", "s", "ev"], ["s", "d", "write"], ["k", "r", "ev"], ["r", "b", "ev"], ["b", "d", "write"], ["d", "u", "res"]] } },
    { t: "Recap", k: "Recap", x: "Append events to a partitioned log. Aggregate in event-time windows with a watermark. Dedupe by event id and upsert window totals so replays are harmless. Serve from pre-aggregated rows. Recompute from raw data for anything billed. The same design counts votes, plays, page views and metrics.", n: ["say", "\"I keep the raw events as the source of truth and treat every count as a derived view I can rebuild.\""], s: { t: "arr", a: ["log", "window", "dedupe", "upsert", "serve", "batch correct"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "job-scheduler", "Distributed cron and scheduled jobs", "Run ten million future tasks on time, once, with machines dying underneath.", { mins: 9, level: "Advanced",
    learn: ["Why one cron machine is not enough", "Claiming due jobs with leases", "At-least-once execution and idempotent handlers"],
    code: `
import heapq

class Scheduler:
    def __init__(self, lease=30):
        self.jobs, self.lease = {}, lease          # id -> [run_at, state, owner, lease_until, attempts]
    def add(self, jid, run_at): self.jobs[jid] = [run_at, "pending", None, 0, 0]
    def claim(self, worker, now, limit=10):
        """SELECT ... WHERE run_at <= now AND (pending OR lease expired) FOR UPDATE SKIP LOCKED"""
        due = [(j[0], jid) for jid, j in self.jobs.items()
               if j[0] <= now and (j[1] == "pending" or (j[1] == "running" and j[3] <= now))]
        got = []
        for _, jid in heapq.nsmallest(limit, due):
            j = self.jobs[jid]; j[1], j[2], j[3], j[4] = "running", worker, now + self.lease, j[4] + 1
            got.append(jid)
        return got
    def done(self, jid, worker, now):
        j = self.jobs[jid]
        if j[2] != worker or j[3] <= now: return False      # lease lost: someone else owns it now
        j[1] = "done"; return True

s = Scheduler()
s.add("email-1", 100); s.add("email-2", 100); s.add("report", 500)
print(s.claim("w1", now=100, limit=1))     # ['email-1']
print(s.claim("w2", now=100))              # ['email-2']  w1's job is not handed out twice
print(s.done("email-2", "w2", now=105))    # True
print(s.claim("w2", now=131))              # ['email-1']  w1 died; its lease ran out
print(s.done("email-1", "w1", now=140))    # False        w1 wakes up late and is refused
print(s.jobs["email-1"][4], "attempts")` }, [
    { t: "The brief", k: "Requirements", x: "Users schedule work for later: \"send this email at 09:00\", \"charge this subscription monthly\", \"retry this webhook in 5 minutes\". 10 million pending jobs, 5,000 due per second at peak (everyone picks the top of the hour). Run each within a few seconds of its time. **Never lose a job. Never run it zero times. Running twice must be harmless.**", s: { t: "bars", a: [200, 250, 5000, 300, 220], labs: ["8:58", "8:59", "9:00", "9:01", "9:02"], hi: [2], lab: "jobs due per second" }, st: [["Pending", "10 M"], ["Peak due", "5,000/s"]] },
    { t: "One cron box", k: "Start", x: "A single machine with a timer loop is correct and simple, and it is where everyone starts. Its problems: when it dies, nothing runs until someone notices; it cannot execute 5,000 jobs a second itself; and a restart must not forget what was pending. Running **two** copies for safety makes every job run twice.", s: { t: "sys", n: [["c", "server", "cron box", 1, 2, { down: 1 }], ["d", "db", "Jobs", 4.4, .6], ["x", "ext", "email, billing", 4.4, 3.6]], e: [["c", "d", { bad: 1 }], ["c", "x", { bad: 1 }]], f: [["c", "x", "bad"]] }, st: [["Jobs run", "0", "bad"]] },
    { t: "Split scheduling from doing", k: "Design", x: "Three parts. A **durable jobs table** (id, run_at, state, payload) indexed by run_at. **Dispatchers** that find due jobs and push them onto a queue. **Workers** that pull from the queue and execute. Workers scale with load; dispatchers only move ids. The queue absorbs the top-of-the-hour spike so workers run at a steady rate.", s: { t: "sys", n: [U, ["a", "server", "Schedule API", 2.2, 2], ["d", "db", "Jobs\nindex(run_at)", 4.6, 2], ["p", "svc", "Dispatchers", 6.8, 2], ["q", "queue", "ready", 9, 2], ["w", "worker", "Workers ×N", 11.2, 2]], e: [["u", "a"], ["a", "d"], ["d", "p"], ["p", "q"], ["q", "w"]], f: [["u", "a", "req"], ["a", "d", "write"], ["d", "p", "ev"], ["p", "q", "ev"], ["q", "w", "ev"]] } },
    { t: "Claiming without collisions", k: "Correctness", x: "Several dispatchers poll the same table. Each runs: select due rows `FOR UPDATE SKIP LOCKED`, mark them claimed with its id and a **lease** expiry, commit. SKIP LOCKED makes concurrent pollers take **different** rows without waiting on each other. An alternative is to partition jobs by hash into N buckets and have each dispatcher own some buckets, assigned through a coordination service.", hl: [7, 8, 9, 10, 11, 12, 13, 14, 15, 23, 24], s: { t: "grid", g: [["email-1", "09:00", "running", "w1 · until 09:00:30"], ["email-2", "09:00", "running", "w2 · until 09:00:30"], ["report", "09:06", "pending", ""]], cl: ["job", "run_at", "state", "lease"], c: { "0,3": "hi", "1,3": "hi" } } },
    { t: "Leases handle dead workers", k: "Reliability", x: "A worker that crashes never reports back. Its lease runs out, the job becomes claimable again, and another worker takes it. A long job extends its lease with a heartbeat. The danger is the **slow** worker that was only paused: it wakes after its lease expired and finishes a job someone else has also run. So completion is checked against the lease, and the handler itself must be **idempotent** (an idempotency key on the email send or the charge).", hl: [16, 17, 18, 19, 25, 26, 27, 28], s: { t: "sys", n: [["a", "worker", "w1", 0, .6, { down: 1 }], ["b", "worker", "w2", 0, 3.6], ["d", "db", "email-1\nlease expired", 4, 2], ["x", "ext", "Email API\nidempotency key", 7.6, 2]], e: [["a", "d", { bad: 1, lab: "late 'done' refused" }], ["b", "d", { bi: 1, lab: "re-claim" }], ["b", "x"]], f: [["b", "d", "req"], ["b", "x", "req"], ["a", "d", "bad"]] }, st: [["Attempts", "2"], ["Emails sent", "1", "ok"]] },
    { t: "Finding due jobs cheaply", k: "Scale", x: "Scanning an index of 10 million rows for `run_at <= now` every second is fine with a good index, but writes concentrate on it. Common refinements: **time buckets** (a partition per minute; the dispatcher loads the next minute into memory), a **timing wheel** in memory for the near future (O(1) insert and expiry), and **jitter**: spread \"9:00\" jobs over a few seconds unless the user needs the exact instant. Recurring jobs store a cron expression; on completion, compute the next run and insert it.", s: { t: "arr", a: ["09:00", "09:01", "09:02", "09:03", "09:04", "…"], hi: [0], p: { now: 0 }, idx: false, lab: "one bucket per minute; load the current one into memory" } },
    { t: "Failure policy", k: "Reliability", x: "A failing job retries with **exponential backoff and a cap** (1 s, 2 s, 4 s … up to an hour), then moves to a **dead-letter queue** with its error for a human. A missed window after an outage needs a decision per job type: run everything late (billing), run once (a cache refresh), or skip (a 9 a.m. reminder at noon). Alert on the age of the oldest due job, which measures lateness directly.", s: { t: "bars", a: [1, 2, 4, 8, 16, 32], labs: ["try 1", "2", "3", "4", "5", "6"], lab: "seconds to wait before each retry", bad: [5] }, st: [["After 6 failures", "dead-letter queue", "warn"]] },
    { t: "Recap", k: "Recap", x: "Durable table as the truth. Dispatchers claim due rows with SKIP LOCKED and a lease. A queue smooths spikes. Workers execute at-least-once, so handlers are idempotent. Backoff, dead letters, and an alert on lateness. Exactly-once execution does not exist across a network; at-least-once plus idempotency gives the same effect.", n: ["say", "\"I can't guarantee a job runs exactly once, so I guarantee it runs at least once and make running it twice harmless.\""], s: { t: "arr", a: ["jobs table", "claim + lease", "queue", "idempotent worker", "retry / DLQ"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);

  G("sd", CS, "file-sync", "File sync and sharing", "Dropbox-style storage: move only the bytes that changed, and never lose an edit.", { mins: 10, level: "Advanced",
    learn: ["Split metadata from bytes", "Chunking, content hashes and deduplication", "Sync, conflicts and resumable uploads"],
    code: `
import hashlib

CHUNK = 4          # bytes here; 4 MB in a real system
def chunks(data): return [data[i:i + CHUNK] for i in range(0, len(data), CHUNK)]
def digest(b): return hashlib.sha256(b).hexdigest()[:8]

class Server:
    def __init__(self): self.blobs, self.files = {}, {}       # hash -> bytes, path -> (version, [hashes])
    def missing(self, hashes): return [h for h in hashes if h not in self.blobs]
    def put_blob(self, b): self.blobs[digest(b)] = b
    def commit(self, path, base_version, hashes):
        cur = self.files.get(path, (0, []))[0]
        if base_version != cur: return ("CONFLICT", cur)        # someone else committed first
        self.files[path] = (cur + 1, hashes); return ("OK", cur + 1)

def upload(server, path, data, base):
    parts = chunks(data); hashes = [digest(p) for p in parts]
    need = set(server.missing(hashes))
    for p in parts:
        if digest(p) in need: server.put_blob(p)
    return len(need), server.commit(path, base, hashes)

s = Server()
print(upload(s, "notes.txt", b"aaaabbbbccccdddd", 0))     # 4 chunks sent
print(upload(s, "notes.txt", b"aaaabbbbXXXXdddd", 1))     # 1 chunk sent: only the edit
print(upload(s, "copy.txt",  b"aaaabbbbccccdddd", 0))     # 0 chunks sent: already stored
print(upload(s, "notes.txt", b"aaaaZZZZccccdddd", 1))     # stale base version: CONFLICT
print(len(s.blobs), "blobs stored: 5 in use, 1 orphan from the rejected commit")` }, [
    { t: "The brief", k: "Requirements", x: "Users keep a folder in sync across laptop, phone and web; share files and folders. 50 million users, files up to tens of GB, 500 PB stored. **Durability is the product**: a saved file is never lost. Changes on one device appear on the others within seconds. Uploads resume after a dropped connection. Bandwidth matters: editing one paragraph of a 1 GB file must not re-upload 1 GB.", s: { t: "sys", n: [["l", "client", "Laptop", 0, .4], ["p", "client", "Phone", 0, 3.6], ["s", "server", "?", 4, 2], ["b", "store", "500 PB", 7.4, 2]], e: [["l", "s", { bi: 1 }], ["p", "s", { bi: 1 }], ["s", "b"]], f: [["l", "s", "write"], ["s", "p", "ev"]] } },
    { t: "Two kinds of data", k: "Design", x: "**Bytes** are huge, immutable and dumb: put them in object storage (11 nines of durability through replication or erasure coding across zones). **Metadata** is small, relational and transactional: names, folder tree, versions, owners, sharing rules, and the list of chunks that make up each file version. It goes in a sharded SQL database. Clients upload and download bytes **directly** to storage with short-lived signed URLs; the API servers never proxy file contents.", s: { t: "sys", n: [["c", "client", "Client", 0, 2], ["a", "server", "Metadata API", 3.2, .4], ["d", "db", "Metadata DB", 6.6, .4], ["o", "store", "Block storage", 3.2, 3.8, { hi: 1 }], ["n", "cdn", "CDN", 6.6, 3.8]], e: [["c", "a", { bi: 1 }], ["a", "d", { bi: 1 }], ["c", "o", { bi: 1, lab: "signed URL" }], ["o", "n"]], f: [["c", "a", "req"], ["a", "c", "res"], ["c", "o", "write"], ["a", "d", "write"]] } },
    { t: "Chunks and hashes", k: "Core idea", x: "The client splits each file into **chunks** (about 4 MB) and names each chunk by the **hash of its content**. A file version is just an ordered list of hashes. Before uploading, the client asks \"which of these hashes do you not have?\" and sends only those. Edit one part of a file and one chunk changes.", hl: [3, 4, 5, 10, 17, 18, 19, 20, 21, 25, 26], s: [{ t: "arr", a: ["aaaa", "bbbb", "cccc", "dddd"], lab: "version 1", idx: false }, { t: "arr", a: ["aaaa", "bbbb", "XXXX", "dddd"], hi: [2], lab: "version 2: upload one chunk", idx: false }], st: [["Sent for v1", "4 chunks"], ["Sent for v2", "1 chunk", "ok"]] },
    { t: "Deduplication, and its limits", k: "Storage", x: "Content addressing means identical chunks are stored **once**, across versions, copies and users; each blob has a reference count and is garbage-collected at zero. Two subtleties. Fixed-size chunks all shift if you insert one byte at the start; **content-defined chunking** picks boundaries from a rolling hash of the content so only the chunk around the edit changes. And dedup across users leaks information (\"the server already has this file\"), so many systems dedupe only within an account.", hl: [26], s: { t: "sys", n: [["f1", "id", "notes.txt v1", 0, .2], ["f2", "id", "notes.txt v2", 0, 2], ["f3", "id", "copy.txt", 0, 3.8], ["b", "store", "5 unique blobs", 4.6, 2, { hi: 1 }]], e: [["f1", "b"], ["f2", "b"], ["f3", "b"]] }, st: [["Logical chunks", "12"], ["Stored", "5", "ok"]] },
    { t: "Sync: how other devices find out", k: "Flow", x: "Every committed change in an account gets the next number in a **per-account change journal**. Each device remembers the last number it applied (its cursor). It holds a long-poll or WebSocket connection; the server says \"something changed\", the device asks for \"changes after cursor N\", downloads the missing chunks and applies them. A device offline for a week does the same thing with a longer list. The notification is only a hint; the journal is the truth.", s: { t: "sys", n: [["l", "client", "Laptop", 0, .4], ["a", "server", "Metadata API", 3, 2], ["j", "db", "journal\n… 41, 42", 6.2, .4, { hi: 1 }], ["n", "svc", "Notifier", 6.2, 3.8], ["p", "client", "Phone\ncursor 41", 9.2, 2]], e: [["l", "a"], ["a", "j"], ["a", "n"], ["n", "p"], ["p", "a", { dash: 1, lab: "changes after 41" }]], f: [["l", "a", "write"], ["a", "j", "write"], ["a", "n", "ev"], ["n", "p", "ev"], ["p", "a", "req"]] } },
    { t: "Conflicts", k: "Correctness", x: "Two devices edit the same file offline. Each commit names the **version it was based on**; the server accepts only if that is still the current version (compare-and-set). The loser is told CONFLICT. For opaque files there is no safe merge, so the client keeps both: the server's version under the name, and the local one as \"notes (conflicted copy)\". Losing neither edit beats guessing. Documents edited live by many people need a different tool (operational transforms or CRDTs).", hl: [11, 12, 13, 14, 27], s: { t: "graph", n: { v1: [0.9, 2.4], v2a: [3.3, 0.9], v2b: [3.3, 3.8] }, e: [["v1", "v2a"], ["v1", "v2b"]], dir: true, ok: ["v2a"], bad: ["v2b"], badge: { v1: "v1", v2a: "laptop: OK → v2", v2b: "phone: base v1 → CONFLICT" } } },
    { t: "Large files and failures", k: "Reliability", x: "Chunks make uploads **resumable** for free: after a dropped connection, ask which hashes are missing and continue. Upload chunks in parallel. The file appears only when the metadata commit succeeds, so a half-uploaded file is never visible; orphan chunks are swept later. Verify the hash on the server (a corrupt chunk is rejected) and re-verify stored blobs periodically to catch silent disk corruption. Deletes go to a trash with version history for 30 days.", s: { t: "arr", a: ["c1 ✓", "c2 ✓", "c3 ✓", "c4 ✗", "c5", "c6"], ok: [0, 1, 2], bad: [3], idx: false, lab: "connection dropped at chunk 4: resume from 4" } },
    { t: "Sharing and scale", k: "Scale", x: "Permissions are rows: (file or folder, principal, role), inherited down the folder tree and checked on every metadata call; signed URLs expire in minutes so a revoked user loses access quickly. Shard metadata by account or by shared-folder namespace so a folder's files commit in one shard. Move blobs untouched for months to cheaper cold storage. The same skeleton serves photo sharing and Pastebin: metadata in a database, bytes in object storage behind a CDN.", s: { t: "grid", g: [["bytes", "object storage, erasure coded", "by content hash"], ["metadata", "sharded SQL", "by account / namespace"], ["changes", "journal + cursor", "per account"], ["access", "ACL rows + signed URLs", "minutes"]], cl: ["what", "where", "keyed / scoped"] } },
    { t: "Recap", k: "Recap", x: "Metadata and bytes separate. Content-hashed chunks give delta sync, dedup, resume and integrity checks from one idea. A per-account journal with cursors drives sync. Commits are compare-and-set on version; conflicts keep both copies.", n: ["say", "\"A file is a list of chunk hashes. Upload only missing chunks, then commit the list against the version I started from.\""], s: { t: "arr", a: ["chunk", "hash", "send missing", "commit (CAS)", "journal", "notify"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);
})();
