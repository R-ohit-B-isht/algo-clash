(function () {
  const U = ["u", "users", "users", 0, 2];
  const C = ["c", "client", "Client", 0, 2];
  G("sd", "Communication", "rest-rpc-graphql", "REST, RPC and GraphQL", "Three ways for programs to ask each other for things.", { mins: 7, level: "Beginner",
    learn: ["REST: resources and verbs", "RPC: call a function on another machine", "GraphQL: the client picks the fields"],
    code: `
import requests

# REST: nouns + HTTP verbs
requests.get("https://api.shop.com/users/42")
requests.post("https://api.shop.com/users/42/orders", json={"sku": "A1"})
requests.delete("https://api.shop.com/orders/9001")

# RPC: verbs, called like a local function
stub.ChargeCard(ChargeRequest(user_id=42, cents=1999))

# GraphQL: one endpoint, the query names the fields
query = "{ user(id: 42) { name orders(last: 3) { total } } }"
requests.post("https://api.shop.com/graphql", json={"query": query})` }, [
    { t: "REST", k: "Style 1", x: "Everything is a **resource** with a URL. The HTTP verb says what to do: `GET` reads, `POST` creates, `PUT`/`PATCH` updates, `DELETE` removes. The status code says how it went.", hl: [3, 4, 5, 6], s: { t: "sys", n: [C, ["a", "server", "API", 4, 2, { badge: "GET /users/42 → 200" }], ["db", "db", "database", 6.6, 2]], e: [["c", "a", { bi: 1, lab: "HTTP + JSON" }], ["a", "db", { bi: 1 }]], f: [["c", "a", "req"], ["a", "c", "res"]] } },
    { t: "REST's weak spot", k: "Problem", x: "A profile screen needs the user, their orders and each order's items. That is several round trips (**under-fetching**), and each returns fields the screen never shows (**over-fetching**).", s: { t: "sys", n: [C, ["a", "server", "API", 4, 2, { badge: "3 calls" }]], e: [["c", "a", { bi: 1 }]], f: [["c", "a", "req"], ["c", "a", "req"], ["c", "a", "req"], ["a", "c", "res"]] }, st: [["Round trips", "3", "warn"], ["Unused fields", "many", "warn"]] },
    { t: "GraphQL", k: "Style 2", x: "One endpoint. The client sends a **query** describing exactly the shape it wants and gets that shape back in one response. The server resolves each field.", hl: [11, 12, 13], s: { t: "sys", n: [C, ["a", "server", "GraphQL", 3.4, 2, { hi: 1 }], ["s1", "svc", "users", 6.2, .6], ["s2", "svc", "orders", 6.2, 3.4]], e: [["c", "a", { bi: 1 }], ["a", "s1"], ["a", "s2"]], f: [["c", "a", "req"], ["a", "s1", "req"], ["a", "s2", "req"], ["a", "c", "res"]] }, st: [["Round trips", "1", "ok"], ["Caching", "harder", "warn"]] },
    { t: "RPC", k: "Style 3", x: "Call a named **function** on another service as if it were local. gRPC sends compact binary messages over HTTP/2, with the request and response types defined in a shared schema file.", hl: [8, 9], s: { t: "sys", n: [["a", "svc", "Checkout", 1.5, 2], ["b", "svc", "Payments", 5.5, 2, { badge: "ChargeCard()" }]], e: [["a", "b", { bi: 1, lab: "gRPC · binary" }]], f: [["a", "b", "req"], ["b", "a", "res"]] }, st: [["Payload", "small, typed", "ok"], ["Browser support", "limited", "warn"]] },
    { t: "Recap", k: "Recap", x: "| | REST | GraphQL | gRPC |\n|---|---|---|---|\n| Best for | public APIs | many different screens | service to service |\n| Format | JSON | JSON | binary |\n| Caching | easy (HTTP) | harder | manual |\n\nWhatever the style: version the API, paginate lists, and make retried writes safe with an **idempotency key**.", n: ["say", "\"A REST API for clients, gRPC between internal services.\""], s: { t: "sys", n: [C, ["g", "server", "API\ngateway", 2.8, 2], ["s1", "svc", "users", 5.6, .6], ["s2", "svc", "orders", 5.6, 3.4]], e: [["c", "g", { bi: 1, lab: "REST" }], ["g", "s1", { lab: "gRPC" }], ["g", "s2", { lab: "gRPC" }]], f: [["c", "g", "req"], ["g", "s1", "req"], ["g", "s2", "req"]] } },
  ]);
  G("sd", "Communication", "message-queues", "Message queues", "Hand work to a queue and answer the user straight away.", { mins: 7, level: "Intermediate",
    learn: ["Decoupling producers from consumers", "Absorbing spikes", "At-least-once delivery and idempotent workers"],
    code: `
def place_order(order):
    db.save(order)
    queue.send({"type": "send_receipt", "order_id": order.id})
    return "ok"                               # replies in milliseconds

def worker():
    while True:
        msg = queue.receive(visibility_timeout=30)
        if db.already_done(msg.id):           # idempotent: safe to see twice
            queue.ack(msg); continue
        try:
            send_receipt(msg.body["order_id"])
            db.mark_done(msg.id)
            queue.ack(msg)                    # delete only after success
        except Exception:
            pass                              # not acked → redelivered later` }, [
    { t: "Doing it all inline", k: "Problem", x: "Checkout saves the order, then emails a receipt, then generates an invoice, all before replying. The user waits for the slowest step, and if the email service is down, checkout fails.", s: { t: "sys", n: [U, ["a", "server", "Checkout", 2.6, 2, { load: 90 }], ["m", "ext", "Email", 5.6, .6, { down: 1 }], ["i", "svc", "Invoices", 5.6, 3.4]], e: [["u", "a", { bi: 1 }], ["a", "m", { bad: 1 }], ["a", "i"]], f: [["u", "a", "req"], ["a", "m", "bad"]] }, st: [["Checkout time", "4 s", "bad"], ["Fails when email is down", "yes", "bad"]] },
    { t: "Put a queue between", k: "Fix", x: "Checkout saves the order, drops a **message** on a queue, and replies. **Workers** pick messages up and do the slow work in the background.", hl: [1, 2, 3, 4], ch: ["+ Queue", "+ Workers"], s: { t: "sys", n: [U, ["a", "server", "Checkout", 2.2, 2], ["q", "queue", "Queue", 4.4, 2, { hi: 1 }], ["w", "worker", "Workers", 6.6, 2]], e: [["u", "a", { bi: 1 }], ["a", "q"], ["q", "w"]], f: [["u", "a", "req"], ["a", "u", "res"], ["a", "q", "ev"], ["q", "w", "ev"]] }, st: [["Checkout time", "80 ms", "ok"]] },
    { t: "Spikes are absorbed", k: "Benefit", x: "A sale triples the traffic. Messages pile up in the queue and the workers drain them at their own pace. Nothing is dropped; receipts just arrive a little later. Add workers to drain faster.", s: { t: "sys", n: [U, ["a", "server", "Checkout", 2.2, 2, { load: 60 }], ["q", "queue", "Queue", 4.4, 2, { badge: "12,000 waiting" }], ["w", "worker", "Workers", 6.6, 2, { load: 100 }]], e: [["u", "a", { bi: 1 }], ["a", "q"], ["q", "w"]], f: [["a", "q", "ev"], ["a", "q", "ev"], ["q", "w", "ev"]] }, st: [["Queue depth", "12,000", "warn"], ["Lost", "0", "ok"]] },
    { t: "A worker crashes", k: "Failure", x: "A received message is hidden, not deleted. The worker deletes (**acks**) it only after finishing. If the worker dies first, the message reappears and another worker takes it.", hl: [8, 14], s: { t: "sys", n: [["q", "queue", "Queue", 1.5, 2, { badge: "msg 7 back" }], ["w1", "worker", "Worker 1", 5, .6, { down: 1 }], ["w2", "worker", "Worker 2", 5, 3.4, { hi: 1 }]], e: [["q", "w1", { bad: 1 }], ["q", "w2"]], f: [["q", "w2", "ev"]] } },
    { t: "So messages can repeat", k: "Catch", x: "That safety means **at-least-once** delivery: now and then a message is processed twice. Workers must be **idempotent**: record what was done and skip repeats. Messages that keep failing go to a **dead-letter queue** for a human to inspect.", hl: [9, 10, 15, 16], n: ["watch", "Assume every message can arrive twice and out of order."], s: { t: "sys", n: [["q", "queue", "Queue", 1, 2], ["w", "worker", "Worker", 3.8, 2, { badge: "seen msg 7? skip" }], ["d", "queue", "Dead\nletters", 6.6, 3.4, { dim: 1 }], ["db", "db", "done ids", 6.6, .6]], e: [["q", "w"], ["w", "db", { bi: 1 }], ["w", "d", { dash: 1 }]], f: [["q", "w", "ev"], ["w", "db", "req"]] } },
    { t: "Recap", k: "Recap", x: "Use a queue when work is slow, can fail independently, or arrives in bursts: email, payments follow-up, image processing, search indexing. The price is that results are no longer immediate.", n: ["say", "\"The request path only writes the order and enqueues a job; workers handle the rest asynchronously and idempotently.\""], s: { t: "sys", n: [U, ["a", "server", "Checkout", 2.2, 2], ["q", "queue", "Queue", 4.4, 2], ["w", "worker", "Workers", 6.6, 2]], e: [["u", "a", { bi: 1 }], ["a", "q"], ["q", "w"]], f: [["u", "a", "req"], ["a", "u", "res"], ["a", "q", "ev"], ["q", "w", "ev"]] } },
  ]);
  G("sd", "Communication", "pubsub", "Pub/sub and event streams", "Publish an event once; every interested service gets its own copy.", { mins: 6, level: "Intermediate",
    learn: ["Topics and subscribers", "Consumer groups and offsets", "Partitions and ordering"],
    code: `
producer.send("orders", key=str(order.user_id), value={"id": order.id, "total": 38})

consumer = Consumer("orders", group="email-service")
for msg in consumer:
    send_receipt(msg.value)
    consumer.commit(msg.offset)        # remember how far this group has read

# another service, its own group → its own position in the same log
analytics = Consumer("orders", group="analytics", from_beginning=True)` }, [
    { t: "One sender, many listeners", k: "Problem", x: "When an order is placed, email, inventory, analytics and fraud all need to know. If checkout calls each one, it must know them all, and every new consumer means changing checkout.", s: { t: "sys", n: [["a", "svc", "Checkout", .6, 2], ["s1", "svc", "Email", 5, .2], ["s2", "svc", "Stock", 5, 2], ["s3", "svc", "Analytics", 5, 3.8]], e: [["a", "s1"], ["a", "s2"], ["a", "s3"]], f: [["a", "s1", "req"], ["a", "s2", "req"], ["a", "s3", "req"]] }, st: [["Checkout knows about", "3 services", "warn"]] },
    { t: "Publish to a topic", k: "Fix", x: "Checkout **publishes** an `order placed` event to a **topic** and is done. Each service **subscribes**. Adding a fourth consumer needs no change to checkout.", hl: [1], ch: ["+ Topic: orders"], s: { t: "sys", n: [["a", "svc", "Checkout", .4, 2], ["t", "queue", "Topic:\norders", 3, 2, { hi: 1 }], ["s1", "svc", "Email", 6, .2], ["s2", "svc", "Stock", 6, 2], ["s3", "svc", "Analytics", 6, 3.8]], e: [["a", "t"], ["t", "s1"], ["t", "s2"], ["t", "s3"]], f: [["a", "t", "ev"], ["t", "s1", "ev"], ["t", "s2", "ev"], ["t", "s3", "ev"]] }, st: [["Checkout knows about", "1 topic", "ok"]] },
    { t: "A log, not a queue", k: "Streams", x: "In a stream such as Kafka, events are **appended to a log and kept**. Each consumer group remembers its own **offset**. A slow or new consumer can read from any point, even replay history.", hl: [3, 4, 5, 6, 8, 9], s: { t: "arr", a: ["e0", "e1", "e2", "e3", "e4", "e5"], p: { analytics: 1, email: 4 }, ok: [0, 1, 2, 3], lab: "topic log (offsets)" } },
    { t: "Partitions", k: "Scale", x: "A topic is split into **partitions** so many machines can share the work. Events with the same **key** go to the same partition, so one user's events stay in order. There is no order across partitions.", hl: [1], n: ["key", "Order is guaranteed only within a partition. Pick the key accordingly."], s: [{ t: "arr", a: ["u1", "u1", "u4", "u1"], idx: false, lab: "partition 0", ok: [0, 1, 3] }, { t: "arr", a: ["u2", "u3", "u2"], idx: false, lab: "partition 1", hi: [0, 2] }] },
    { t: "Recap", k: "Recap", x: "| | Queue | Pub/sub stream |\n|---|---|---|\n| Each message goes to | one worker | every subscriber group |\n| After reading | deleted | kept for a retention period |\n| Use for | jobs | events, analytics, replay |", n: ["say", "\"Checkout emits an order-placed event; email, inventory and analytics each consume it in their own group.\""], s: { t: "sys", n: [["a", "svc", "Checkout", .4, 2], ["t", "queue", "Topic:\norders", 3, 2], ["s1", "svc", "Email", 6, .6], ["s3", "svc", "Analytics", 6, 3.4]], e: [["a", "t"], ["t", "s1"], ["t", "s3"]], f: [["a", "t", "ev"], ["t", "s1", "ev"], ["t", "s3", "ev"]] } },
  ]);
  G("sd", "Communication", "realtime", "Real-time updates", "Getting news from the server to the client without the client asking over and over.", { mins: 6, level: "Intermediate",
    learn: ["Polling and long polling", "Server-sent events", "WebSockets and what they cost"],
    code: `
import asyncio, websockets

clients = set()

async def handler(ws):
    clients.add(ws)
    try:
        async for message in ws:                 # client → server
            websockets.broadcast(clients, message)   # server → everyone
    finally:
        clients.remove(ws)

async def main():
    async with websockets.serve(handler, "0.0.0.0", 8765):
        await asyncio.Future()                   # run for ever` }, [
    { t: "Polling", k: "Option 1", x: "The client asks \"anything new?\" every few seconds. Simple, but most answers are \"no\", and news arrives up to one interval late.", s: { t: "sys", n: [C, ["a", "server", "Server", 5, 2, { load: 70 }]], e: [["c", "a", { bi: 1, lab: "every 5 s" }]], f: [["c", "a", "req"], ["a", "c", "res"], ["c", "a", "req"]] }, st: [["Delay", "up to 5 s", "warn"], ["Wasted requests", "most", "bad"]] },
    { t: "Long polling", k: "Option 2", x: "The server **holds the request open** until there is news or a timeout, then the client immediately asks again. Near-instant, works everywhere, but each message still costs a full request.", s: { t: "sys", n: [C, ["a", "server", "Server", 5, 2, { badge: "holding…" }]], e: [["c", "a", { bi: 1, dash: 1 }]], f: [["c", "a", "req"]] }, st: [["Delay", "≈ 0", "ok"], ["Overhead", "a request per message", "warn"]] },
    { t: "Server-sent events", k: "Option 3", x: "One long-lived HTTP response that the server keeps writing to. One-way (server → client), reconnects automatically. Ideal for feeds, notifications and progress bars.", s: { t: "sys", n: [C, ["a", "server", "Server", 5, 2]], e: [["a", "c", { lab: "event stream", hi: 1 }]], f: [["a", "c", "ev"], ["a", "c", "ev"]] }, st: [["Direction", "server → client"], ["Overhead", "tiny", "ok"]] },
    { t: "WebSockets", k: "Option 4", x: "The connection is upgraded to a persistent **two-way** channel. Either side can send at any moment with a few bytes of overhead. Needed for chat, games, collaborative editing.", hl: [5, 6, 7, 8, 9], s: { t: "sys", n: [C, ["a", "server", "Server", 5, 2, { hi: 1 }]], e: [["c", "a", { bi: 1, lab: "WebSocket", hi: 1 }]], f: [["c", "a", "ev"], ["a", "c", "ev"]] }, st: [["Direction", "both", "ok"], ["Delay", "≈ 0", "ok"]] },
    { t: "Scaling connections", k: "Catch", x: "Connections are **stateful**: a user is attached to one server. To reach a user on another server, servers publish messages through a shared **pub/sub** bus, and a registry records who is connected where.", s: { t: "sys", n: [["c", "client", "Ann", 0, .6], ["c2", "client", "Bo", 0, 3.4], ["a", "server", "WS 1", 2.8, .6], ["b", "server", "WS 2", 2.8, 3.4], ["p", "queue", "Pub/sub", 5.8, 2, { hi: 1 }]], e: [["c", "a", { bi: 1 }], ["c2", "b", { bi: 1 }], ["a", "p", { bi: 1 }], ["b", "p", { bi: 1 }]], f: [["c", "a", "ev"], ["a", "p", "ev"], ["p", "b", "ev"], ["b", "c2", "ev"]] } },
    { t: "Recap", k: "Recap", x: "Pick the simplest that fits: polling for rarely changing data, SSE for one-way pushes, WebSockets for two-way. Mobile apps in the background use push notifications instead.", n: ["say", "\"Chat needs two-way low latency, so WebSockets, with a pub/sub layer so servers can reach each other's users.\""], s: { t: "bars", a: [2, 5, 7, 9], labs: ["polling", "long poll", "SSE", "WebSocket"], ok: [3], lab: "immediacy" } },
  ]);
  const A2 = (a, b) => [U, ["lb", "lb", "Load\nbalancer", 2.4, 2], ["a1", "server", "Server 1", 5, .6, a], ["a2", "server", "Server 2", 5, 3.4, b]];
  G("sd", "Reliability", "failover", "Redundancy and failover", "Assume every part will fail, and keep a spare ready.", { mins: 7, level: "Intermediate",
    learn: ["Single points of failure", "Active-passive and active-active", "Availability in nines"],
    code: `
def availability(*parts):            # all needed, in series
    a = 1.0
    for p in parts:
        a *= p
    return a

def redundant(p, copies):            # any one is enough, in parallel
    return 1 - (1 - p) ** copies

print(availability(0.999, 0.999, 0.999))   # 0.997  → 26 hours down a year
print(redundant(0.99, 2))                  # 0.9999 → 53 minutes a year` }, [
    { t: "Single points of failure", k: "Find them", x: "Trace a request and ask at each box: \"if this dies, are we down?\" Here the answer is yes three times.", s: { t: "sys", n: [U, ["lb", "lb", "Load\nbalancer", 2.2, 2], ["a1", "server", "Server", 4.4, 2], ["db", "db", "database", 6.6, 2]], e: [["u", "lb", { bi: 1 }], ["lb", "a1"], ["a1", "db"]], f: [["u", "lb", "req"], ["lb", "a1", "req"], ["a1", "db", "req"]] }, st: [["Single points of failure", "3", "bad"]] },
    { t: "Chains multiply", k: "Maths", x: "Three parts in a row, each up 99.9% of the time, are all up only 99.7% of the time. Every dependency you add in series lowers availability.", hl: [1, 2, 3, 4, 5, 10], s: { t: "bars", a: [999, 998, 997], labs: ["1 part", "2 parts", "3 parts"], bad: [2], lab: "availability ‰" }, st: [["99.9%", "8.8 h down/yr"], ["99.7%", "26 h down/yr", "bad"]] },
    { t: "Add a spare", k: "Fix", x: "Run two of everything. Health checks detect a failure and traffic moves to the survivor: **failover**. Two 99% servers in parallel give 99.99%.", hl: [7, 8, 11], ch: ["+ Second server"], s: { t: "sys", n: A2({ down: 1 }, { hi: 1, load: 80 }), e: [["u", "lb", { bi: 1 }], ["lb", "a1", { bad: 1 }], ["lb", "a2"]], f: [["u", "lb", "req"], ["lb", "a2", "req"], ["a2", "lb", "res"]] }, st: [["Errors seen by users", "0", "ok"]] },
    { t: "Active-active or active-passive", k: "Modes", x: "**Active-active**: all copies serve traffic; losing one just reduces capacity. Good for stateless servers.\n\n**Active-passive**: a standby waits and is promoted on failure. Usual for databases, where only one node may accept writes.", s: { t: "sys", n: [["a", "server", "App", .6, 2], ["p", "db", "primary", 3.6, .6, { hi: 1 }], ["s", "db", "standby", 3.6, 3.4, { dim: 1 }]], e: [["a", "p", { bi: 1 }], ["p", "s", { dash: 1, lab: "replication" }]], f: [["a", "p", "write"], ["p", "s", "rep"]] } },
    { t: "Across zones", k: "Blast radius", x: "Two servers in the same rack share a power supply. Spread copies across **availability zones** (separate data centres) and, for the highest tier, across regions. Size it so that losing one zone still leaves enough capacity.", s: { t: "sys", n: [U, ["lb", "lb", "Load\nbalancer", 2.4, 2], ["a1", "server", "Zone A", 5, .6], ["a2", "server", "Zone B", 5, 3.4]], e: [["u", "lb", { bi: 1 }], ["lb", "a1"], ["lb", "a2"]], f: [["lb", "a1", "req"], ["lb", "a2", "req"]] }, st: [["Zones", "2"], ["Capacity if one fails", "100%", "ok"]] },
    { t: "Recap", k: "Recap", x: "| Availability | Downtime a year |\n|---|---|\n| 99% | 3.7 days |\n| 99.9% | 8.8 hours |\n| 99.99% | 53 minutes |\n| 99.999% | 5 minutes |\n\nRedundancy only counts if failover is **automatic and tested**. Practise it.", n: ["say", "\"No single point of failure: at least two instances of each tier across two zones, with health-checked failover.\""], s: { t: "sys", n: A2({ load: 45 }, { load: 45 }), e: [["u", "lb", { bi: 1 }], ["lb", "a1"], ["lb", "a2"]], f: [["lb", "a1", "req"], ["lb", "a2", "req"]] } },
  ]);
  G("sd", "Reliability", "rate-limiting", "Rate limiting", "Cap how fast any one client can call you.", { mins: 7, level: "Intermediate",
    learn: ["Why limit", "Token bucket and sliding window", "Limits shared across servers"],
    code: `
import time

class TokenBucket:
    def __init__(self, rate, capacity):
        self.rate, self.capacity = rate, capacity      # tokens/sec, burst size
        self.tokens, self.last = capacity, time.monotonic()

    def allow(self):
        now = time.monotonic()
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False                                   # caller replies 429

buckets = {}                                           # one per user or API key` }, [
    { t: "One noisy client", k: "Problem", x: "A buggy script sends 5,000 requests a second. The servers saturate and every other user gets timeouts.", s: { t: "sys", n: [["u", "users", "users", 0, .6], ["x", "client", "Script", 0, 3.4, { badge: "5,000/s" }], ["a", "server", "API", 4.6, 2, { load: 100 }]], e: [["u", "a", { bi: 1 }], ["x", "a"]], f: [["x", "a", "bad"], ["x", "a", "bad"], ["u", "a", "bad"]] }, st: [["API load", "100%", "bad"], ["Other users", "timing out", "bad"]] },
    { t: "Limit each client", k: "Fix", x: "A **rate limiter** in front counts requests per user, key or IP. Over the limit, it answers `429 Too Many Requests` at once, with a `Retry-After` header, and the request never reaches the servers.", ch: ["+ Rate limiter: 10 req/s per key"], s: { t: "sys", n: [["u", "users", "users", 0, .6], ["x", "client", "Script", 0, 3.4], ["r", "lock", "Rate\nlimiter", 2.8, 2, { hi: 1 }], ["a", "server", "API", 5.8, 2, { load: 30 }]], e: [["u", "r", { bi: 1 }], ["x", "r", { bad: 1 }], ["r", "a"]], f: [["u", "r", "req"], ["r", "a", "req"], ["x", "r", "bad"]] }, st: [["API load", "30%", "ok"], ["Script", "429", "warn"]] },
    { t: "Token bucket", k: "Algorithm", x: "Each client has a bucket that refills at a steady **rate** up to a **capacity**. A request spends one token; an empty bucket means rejection. It allows short bursts but holds the long-run average.", hl: [9, 10, 11, 12, 13, 14, 15], s: { t: "stack", a: ["token", "token", "token"], hi: [2], lab: "bucket: 3 of 5 tokens", say: "refills 10 per second" } },
    { t: "Window counters", k: "Algorithm", x: "**Fixed window**: count per minute; simple, but a client can send double the limit across a boundary. **Sliding window**: weight the previous window by how much of it still overlaps, which smooths that out.", s: { t: "bars", a: [9, 10, 10, 2], labs: ["0:58", "0:59", "1:00", "1:01"], bad: [1, 2], lab: "fixed window: 20 requests in 2 s around the boundary" } },
    { t: "Many servers", k: "Distributed", x: "With several API servers, a local counter lets a client have the limit **on each one**. Keep the counters in a shared store such as Redis and update them atomically.", hl: [17], s: { t: "sys", n: [["x", "client", "Client", 0, 2], ["a1", "server", "API 1", 3, .6], ["a2", "server", "API 2", 3, 3.4], ["r", "cache", "Counters", 6, 2, { hi: 1, badge: "key 42: 7/10" }]], e: [["x", "a1"], ["x", "a2"], ["a1", "r", { bi: 1 }], ["a2", "r", { bi: 1 }]], f: [["x", "a1", "req"], ["a1", "r", "req"], ["x", "a2", "req"], ["a2", "r", "req"]] } },
    { t: "Recap", k: "Recap", x: "Rate limiting protects against bugs, abuse and scraping, and keeps costs predictable. Under real overload, also **shed load**: reject low-priority work early rather than letting everything slow down.", n: ["say", "\"A token-bucket limiter at the gateway, keyed by API key, with counters in Redis.\""], s: { t: "sys", n: [["u", "users", "users", 0, 2], ["r", "lock", "Rate\nlimiter", 2.8, 2], ["a", "server", "API", 5.8, 2, { load: 30 }]], e: [["u", "r", { bi: 1 }], ["r", "a"]], f: [["u", "r", "req"], ["r", "a", "req"]] } },
  ]);
  const AB = (a, b, e, f, x) => ({ t: "sys", n: [U, ["a", "svc", "Orders", 2.6, 2, a], ["b", "svc", "Payments", 5.8, 2, b]].concat(x || []), e: [["u", "a", { bi: 1 }], ["a", "b", e]], f });
  G("sd", "Reliability", "timeouts-retries", "Timeouts and retries", "What to do when the service you call is slow or silent.", { mins: 7, level: "Intermediate",
    learn: ["Always set a timeout", "Backoff with jitter", "Circuit breakers and idempotency"],
    code: `
import random, time, requests

def call_payments(payload, key, tries=3):
    for attempt in range(tries):
        try:
            return requests.post(URL, json=payload, timeout=0.5,
                                 headers={"Idempotency-Key": key})
        except requests.RequestException:
            if attempt == tries - 1:
                raise
            delay = min(2.0, 0.1 * 2 ** attempt)        # 0.1, 0.2, 0.4 ...
            time.sleep(random.uniform(0, delay))        # jitter

class Breaker:
    def __init__(self): self.fails, self.open_until = 0, 0
    def allow(self): return time.time() >= self.open_until
    def record(self, ok):
        self.fails = 0 if ok else self.fails + 1
        if self.fails >= 5: self.open_until = time.time() + 30` }, [
    { t: "A slow dependency", k: "Problem", x: "Payments starts taking 30 seconds to answer. Orders waits for it with no limit. Its threads fill up with waiting calls, and soon Orders cannot answer anyone: the failure has **cascaded**.", s: AB({ load: 100 }, { load: 100, badge: "30 s" }, { bad: 1 }, [["u", "a", "req"], ["a", "b", "bad"]]), st: [["Orders threads busy", "100%", "bad"]] },
    { t: "Timeouts", k: "Fix 1", x: "Give every network call a **timeout** a little above its normal p99. A slow answer becomes a fast failure you can handle: show a message, use a default, or try again.", hl: [6], n: ["key", "A call with no timeout is a promise to wait for ever."], s: AB({ load: 40 }, { load: 100 }, { lab: "timeout 500 ms" }, [["u", "a", "req"], ["a", "b", "req"], ["a", "u", "res"]]), st: [["Orders threads busy", "40%", "ok"]] },
    { t: "Retries", k: "Fix 2", x: "Many failures are brief: a dropped packet, a restart. Trying again often works. But only retry what is safe to repeat. For writes, send an **idempotency key** so the server performs the action once however many times it hears it.", hl: [4, 5, 6, 7], s: AB({}, { badge: "key seen → same result" }, { bi: 1 }, [["a", "b", "req"], ["a", "b", "req"], ["b", "a", "res"]]), st: [["Double charges", "0", "ok"]] },
    { t: "Retry storms", k: "Danger", x: "If Payments is struggling and every caller instantly retries three times, its load triples and it never recovers. Wait longer after each failure (**exponential backoff**) and add randomness (**jitter**) so callers do not retry in step.", hl: [11, 12], s: { t: "bars", a: [1, 2, 4, 8], labs: ["try 1", "try 2", "try 3", "try 4"], lab: "wait before retrying (× 100 ms, randomised)", hi: [3] } },
    { t: "Circuit breaker", k: "Fix 3", x: "After several failures in a row, stop calling for a while and fail immediately. That gives the dependency room to recover. After a pause, let one test request through; if it works, close the circuit again.", hl: [14, 15, 16, 17, 18, 19], s: AB({ badge: "breaker open" }, { load: 20, dim: 1 }, { dash: 1 }, [["u", "a", "req"], ["a", "u", "res"]]), st: [["Calls to Payments", "paused 30 s", "warn"], ["Orders", "responsive", "ok"]] },
    { t: "Recap", k: "Recap", x: "Timeout on every call. Retry only idempotent work, a few times, with backoff and jitter. Break the circuit when a dependency is down. Decide what the user sees meanwhile: a **fallback** beats an error page.", n: ["say", "\"Calls to payments have a 500 ms timeout, two retries with jittered backoff, an idempotency key and a circuit breaker.\""], s: AB({}, {}, { bi: 1 }, [["u", "a", "req"], ["a", "b", "req"], ["b", "a", "res"]]) },
  ]);
  G("sd", "Reliability", "observability", "Observability", "Knowing what the system is doing: metrics, logs and traces.", { mins: 6, level: "Intermediate",
    learn: ["The three signals", "What to measure and alert on", "Following one request across services"],
    code: `
import logging, time, uuid

log = logging.getLogger("checkout")

def handle(request):
    trace_id = request.headers.get("X-Trace-Id") or uuid.uuid4().hex
    start = time.perf_counter()
    status = 500
    try:
        resp = process(request, trace_id)        # pass trace_id downstream
        status = resp.status
        return resp
    finally:
        ms = (time.perf_counter() - start) * 1000
        metrics.histogram("http_request_ms", ms, tags={"route": request.route})
        metrics.counter("http_requests", tags={"status": status})
        log.info("request", extra={"trace_id": trace_id, "status": status, "ms": ms})` }, [
    { t: "Flying blind", k: "Problem", x: "Users say checkout is slow. Which service? Since when? For everyone or a few? Without data you are guessing.", s: { t: "sys", n: [U, ["a", "svc", "Checkout", 2.4, 2], ["b", "svc", "Payments", 5, .6], ["c", "svc", "Stock", 5, 3.4], ["db", "db", "database", 7, 2]], e: [["u", "a", { bi: 1 }], ["a", "b"], ["a", "c"], ["c", "db"]], f: [["u", "a", "req"], ["a", "b", "req"], ["a", "c", "req"]] }, st: [["Slow where?", "unknown", "bad"]] },
    { t: "Metrics", k: "Signal 1", x: "Numbers sampled over time: cheap, good for dashboards and alerts. For every service track the four **golden signals**: latency, traffic, errors, saturation.", hl: [14, 15, 16], s: { t: "bars", a: [20, 22, 21, 24, 80, 85], labs: ["10:00", "10:05", "10:10", "10:15", "10:20", "10:25"], bad: [4, 5], lab: "checkout p95 latency (ms)" }, st: [["Latency p95", "85 ms", "warn"], ["Errors", "0.2%"], ["Traffic", "900/s"], ["CPU", "60%"]] },
    { t: "Logs", k: "Signal 2", x: "A record of individual events, with context. Write them as structured data (key and value) so they can be searched: \"all errors for user 42 in the last hour\".", hl: [17], s: { t: "grid", g: [["10:20:01", "info", "order 9001", 34], ["10:20:02", "error", "stock timeout", 2000], ["10:20:02", "info", "order 9002", 41]], cl: ["time", "level", "message", "ms"], c: { "1,1": "bad", "1,2": "bad", "1,3": "bad" } } },
    { t: "Traces", k: "Signal 3", x: "Give each request a **trace id** and pass it to every service it touches. Each service records a timed **span**. Put together, they show exactly where the time went.", hl: [6, 10], s: { t: "bars", a: [10, 3, 8, 7], labs: ["checkout", "payments", "stock", "stock → db"], bad: [2, 3], lab: "one request: time per span (× 100 ms)" }, st: [["Slow where?", "stock → database", "ok"]] },
    { t: "Alerts", k: "Act", x: "Alert on **symptoms users feel** (error rate, latency against the SLO), not on every CPU blip. Each alert should be actionable and link to a runbook. Too many alerts and people stop reading them.", s: { t: "sys", n: [["a", "svc", "Services", .6, 2], ["m", "store", "Metrics", 3.4, 2], ["al", "ext", "Alerting", 6, 2, { hi: 1, badge: "p99 > 300 ms for 5 min" }]], e: [["a", "m"], ["m", "al"]], f: [["a", "m", "ev"], ["m", "al", "ev"]] } },
    { t: "Recap", k: "Recap", x: "**Metrics** tell you something is wrong. **Traces** tell you where. **Logs** tell you why. Add them while building, not after the first outage.", n: ["say", "\"Each service exports latency, traffic, error and saturation metrics, structured logs, and propagates a trace id.\""], s: { t: "sys", n: [U, ["a", "svc", "Checkout", 2.4, 2], ["b", "svc", "Payments", 5, .6], ["c", "svc", "Stock", 5, 3.4, { hi: 1, badge: "slow query" }], ["db", "db", "database", 7, 2]], e: [["u", "a", { bi: 1 }], ["a", "b"], ["a", "c"], ["c", "db", { hi: 1 }]], f: [["u", "a", "req"], ["a", "c", "req"], ["c", "db", "req"]] } },
  ]);
})();
