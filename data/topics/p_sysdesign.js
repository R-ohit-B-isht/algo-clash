T("System design", "sd-estimation", "Back-of-the-envelope estimation", "reference", `
Estimates decide the design: 10 requests a second fits on a laptop; 100,000 needs a fleet. You are expected to reach the right power of ten in two minutes.

## Numbers to memorise
| Thing | Value |
| --- | --- |
| Seconds in a day | 86,400 ≈ 10⁵ |
| Seconds in a year | ≈ 3 × 10⁷ |
| 1 million requests a day | ≈ 12 a second |
| 2¹⁰, 2²⁰, 2³⁰, 2⁴⁰ | thousand (KB), million (MB), billion (GB), trillion (TB) |
| A character / an integer / a UUID | 1 byte / 4–8 bytes / 16 bytes |
| A tweet-sized record with metadata | ≈ 1 KB |
| A photo / a minute of video | ≈ 1 MB / ≈ 50 MB |

| Operation | Time |
| --- | --- |
| Memory reference | 100 ns |
| Read 1 MB from memory | 0.25 ms |
| SSD random read | 0.1 ms |
| Round trip inside a data centre | 0.5 ms |
| Disk seek | 10 ms |
| Round trip between continents | 150 ms |

The lesson of the second table: memory is about a thousand times faster than SSD and a hundred thousand times faster than a disk seek or a cross-continent call. Avoid the network and the disk on the hot path.

| Availability | Downtime per year |
| --- | --- |
| 99% | 3.65 days |
| 99.9% | 8.8 hours |
| 99.99% | 53 minutes |
| 99.999% | 5 minutes |

Parts in series multiply: two 99.9% services in a chain give 99.8%. Parts in parallel fail only together: two 99% replicas give 99.99%.

## The method
1. **Users**: daily active users (DAU).
2. **Requests**: actions per user per day → per second = total ÷ 10⁵. **Peak** is 2–3 times the average.
3. **Read to write ratio**: decides whether you optimise with caches and replicas (reads) or queues and sharding (writes).
4. **Storage**: writes per day × size × days kept × replication factor.
5. **Bandwidth**: requests per second × payload size.
6. **Machines**: peak requests ÷ what one server handles (about 1,000 simple requests a second is a safe guess).

## Worked example: a photo-sharing app
- 100 million DAU; each views 50 photos and uploads 0.1 a day.
- Reads: 5 × 10⁹ a day ≈ 50,000 a second; peak 150,000.
- Writes: 10⁷ a day ≈ 100 a second. The ratio is 500 to 1: read-heavy → CDN and caches.
- Storage: 10⁷ × 1 MB = 10 TB a day ≈ 3.6 PB a year, times 3 copies ≈ 11 PB. This must be object storage, not a database.
- Metadata: 10⁷ × 1 KB = 10 GB a day: a sharded database handles it.
- Outgoing bandwidth: 50,000 × 1 MB = 50 GB a second at full size. That number says: serve thumbnails and use a CDN.

Round hard, say your assumptions out loud, and state what each number means for the design.

\`\`\`py
def estimate(dau, reads_per_user, writes_per_user, item_bytes, years=1, replicas=3, per_server=1000):
    day = 86_400
    read_qps, write_qps = dau * reads_per_user / day, dau * writes_per_user / day
    storage = dau * writes_per_user * item_bytes * 365 * years * replicas
    def human(b):
        for unit in ("B", "KB", "MB", "GB", "TB", "PB"):
            if b < 1000:
                return "%.1f %s" % (b, unit)
            b /= 1000
        return "%.1f EB" % b
    return {"read qps": round(read_qps), "peak read qps": round(read_qps * 3), "write qps": round(write_qps),
            "read:write": round(read_qps / write_qps), "storage": human(storage),
            "servers at peak": -(-round(read_qps * 3) // per_server)}

print(estimate(100_000_000, 50, 0.1, 1_000_000))

def availability(parts, in_series=True):
    total = 1.0
    for a in parts:
        total *= a if in_series else 1 - a
    return total if in_series else 1 - total

print(round(availability([0.999, 0.999]), 5), round(availability([0.99, 0.99], in_series=False), 5))
\`\`\``);

T("System design", "sd-caching-deep", "Caching in depth", "reference", `
A cache keeps the answer to an expensive question close by. It is the first tool for a read-heavy system and the source of its most confusing bugs.

## Where caches sit
Browser → CDN → reverse proxy → application memory → a shared cache (Redis, Memcached) → the database's own buffer pool. Each layer catches what the one before missed.

## How the application uses a cache
| Pattern | Read path | Write path | Notes |
| --- | --- | --- | --- |
| Cache-aside | look in the cache; on a miss read the database and store the result | write the database, then **delete** the cache entry | the usual default |
| Read-through | the cache library loads on a miss | same as above | same idea, tidier code |
| Write-through | | write the cache and the database together | cache always fresh; slower writes |
| Write-behind | | write the cache; flush to the database later | fastest; data can be lost on a crash |

**Why delete instead of update on a write:** two writers can update the database in one order and the cache in the other, leaving the cache wrong for ever. Deleting is safe to repeat; the next reader reloads.

## Eviction: what to drop when full
- **LRU**: the least recently used. The standard choice.
- **LFU**: the least often used. Better when popularity is stable.
- **FIFO**, **random**: cheap.
- **TTL**: every entry expires after a time, which also bounds how stale data can get.

## Invalidation
"There are two hard problems…" The options: a short TTL (simple, briefly stale), delete on write (precise, easy to miss a code path), or versioned keys (\`user:42:v7\`; a change bumps the version and old entries age out).

## Failure modes, with cures
| Problem | What happens | Cure |
| --- | --- | --- |
| Stampede (thundering herd) | a hot entry expires and a thousand requests all rebuild it at once | a per-key lock so one rebuilds; refresh before expiry; serve stale meanwhile |
| Avalanche | many entries expire together, or the cache restarts empty | add random jitter to TTLs; warm up; replicas |
| Penetration | requests for keys that do not exist always miss and hit the database | cache the "not found" answer briefly; a Bloom filter in front |
| Hot key | one key gets more traffic than a node can take | copy it to several nodes; keep a local in-process copy |
| Inconsistency | the cache and database disagree | TTL as a backstop; delete after write; accept and document it |

## What to cache, and what not to
Good: read often, changed rarely, costly to compute, safe if slightly stale (profiles, product pages, counts). Bad: changes on every read, must be exactly right (an account balance at the moment of payment), or huge and rarely read.

**Hit rate** is the number that matters: with a 1 ms cache and a 50 ms database, 90% hits gives 5.9 ms on average and 99% gives 1.5 ms.

## Redis in one paragraph
An in-memory store with data types: strings, hashes, lists, sets, **sorted sets** (leaderboards, rate limiters), plus expiry, atomic increments and publish/subscribe. It is single-threaded for commands, so each command is atomic. It can persist by snapshot or append-only log and replicate to followers.

\`\`\`py
from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.data, self.capacity = OrderedDict(), capacity
        self.hits = self.misses = 0
    def get(self, key):
        if key in self.data:
            self.data.move_to_end(key)
            self.hits += 1
            return self.data[key]
        self.misses += 1
        return None
    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.capacity:
            self.data.popitem(last=False)
    def delete(self, key):
        self.data.pop(key, None)

db = {"u%d" % i: "profile %d" % i for i in range(1000)}
cache, db_reads = LRUCache(100), 0

def get_user(key):                      # cache-aside
    global db_reads
    value = cache.get(key)
    if value is None:
        db_reads += 1
        value = db[key]
        cache.put(key, value)
    return value

def update_user(key, value):
    db[key] = value
    cache.delete(key)                   # delete, do not update

import random
random.seed(0)
for _ in range(20000):                  # 80% of requests go to 5% of the users
    get_user("u%d" % (random.randrange(50) if random.random() < 0.8 else random.randrange(1000)))
print("hit rate %.0f%%, database reads %d" % (100 * cache.hits / (cache.hits + cache.misses), db_reads))
update_user("u1", "new profile")
print(get_user("u1"))

def average_latency(hit_rate, cache_ms=1, db_ms=50):
    return hit_rate * cache_ms + (1 - hit_rate) * (cache_ms + db_ms)
print(average_latency(0.9), average_latency(0.99))
\`\`\``);

T("System design", "sd-data-scaling", "Scaling the data layer step by step", "reference", `
The stateless web tier scales by adding machines. The database is where scaling gets hard, so go one step at a time and stop when the numbers are met.

## The ladder
1. **One database, tuned**: indexes, better queries, connection pooling. Often enough for millions of users.
2. **Vertical scaling**: a bigger machine. Simple; has a ceiling and is a single point of failure.
3. **Cache** in front for hot reads.
4. **Read replicas**: the leader takes writes; followers serve reads. Fixes read load; brings replication lag.
5. **Split by function**: users in one database, orders in another. Each service owns its data.
6. **Partition one table** (sharding): rows are divided between machines by a shard key. Fixes write load and size; costs you cross-shard joins and transactions.
7. **Specialised stores**: a search index for text, object storage for files, a time-series store for metrics, a warehouse for analytics.

## Choosing a shard key
- Spread: no shard should get much more traffic than another. A celebrity's user id is a **hot key**.
- Locality: the most common query should hit one shard. Messages sharded by conversation id; orders by customer id.
- Stability: the key must not change.

Use consistent hashing or a directory so that adding a shard moves little data. Generate ids that do not need a central counter: a UUID, or a **Snowflake** id (timestamp + machine id + sequence), which is also roughly sorted by time.

## Keeping several stores in step
One user action may need to update a database, a cache, a search index and a queue. There is no transaction across them.

- **Dual writes** (write to A, then B) leave them inconsistent when the second write fails.
- **Outbox pattern**: write the change and an "event to send" row in the **same** database transaction; a separate process reads the outbox and publishes. Nothing is lost, and delivery is at least once.
- **Change data capture**: read the database's log and feed the other stores from it.
- **Saga**: a business transaction across services as a chain of local transactions, each with a **compensating** action to undo it (book flight → book hotel fails → cancel flight).

## Storage choices
| Data | Store | Why |
| --- | --- | --- |
| Users, orders, payments | relational database | transactions and joins |
| Photos, videos, backups | object storage (S3-like) + CDN | cheap, effectively unlimited; the database holds only the path |
| Sessions, counters, leaderboards | key–value in memory | microsecond reads |
| Text search | inverted index | relevance, prefixes, typos |
| Metrics, logs | time-series or append-only store | heavy writes; old data dropped by age |
| Feeds, timelines | wide-column or key–value | simple access pattern, huge volume |
| Reports | columnar warehouse | scans a few columns of billions of rows |

**OLTP** is many small transactions (the app). **OLAP** is few huge scans (analysis). Do not run reports on the transactional database.

\`\`\`py
import time

class Snowflake:
    """64-bit ids: 41 bits of milliseconds, 10 bits of machine, 12 bits of sequence."""
    def __init__(self, machine):
        self.machine, self.last, self.seq = machine, -1, 0
    def next(self, now_ms):
        if now_ms == self.last:
            self.seq = (self.seq + 1) & 0xFFF
        else:
            self.last, self.seq = now_ms, 0
        return now_ms << 22 | self.machine << 12 | self.seq

gen = Snowflake(machine=5)
ids = [gen.next(1_700_000_000_000), gen.next(1_700_000_000_000), gen.next(1_700_000_000_001)]
print(ids == sorted(ids), [i & 0xFFF for i in ids], ids[0] >> 12 & 0x3FF)

def outbox_demo(fail_publish):
    db = {"orders": [], "outbox": []}
    published = []
    db["orders"].append("order-1")                 # one local transaction:
    db["outbox"].append("order-1 created")         # both rows or neither
    def relay():
        while db["outbox"]:
            event = db["outbox"][0]
            if fail_publish and not published and relay.tries == 0:
                relay.tries += 1
                return                              # the broker was down; the row stays
            published.append(event)
            db["outbox"].pop(0)
    relay.tries = 0
    relay(); relay()                                # the relay runs again later
    return published

print(outbox_demo(fail_publish=True))

def shard_load(keys, shards):
    load = [0] * shards
    for k in keys:
        load[hash(k) % shards] += 1
    return load

print(shard_load(range(10000), 4), shard_load([7] * 9000 + list(range(1000)), 4))    # even, then a hot key
\`\`\``);

T("System design", "sd-messaging", "Message queues, streams and event-driven design", "reference", `
A queue lets one part of a system hand work to another without waiting for it.

## Why put a queue in the middle
- **Decoupling**: the sender does not need to know who handles the message, or whether they are up right now.
- **Smoothing bursts**: a spike piles up in the queue instead of overloading the workers.
- **Faster responses**: reply to the user now; send the email, resize the image and update the search index afterwards.
- **Retry**: a failed job goes back on the queue.

## Two models
| | Queue (RabbitMQ, SQS) | Log / stream (Kafka) |
| --- | --- | --- |
| A message is | removed once a worker confirms it | kept for a set time; consumers keep their own position (**offset**) |
| Consumers | compete: each message goes to one worker | each **consumer group** reads everything; inside a group a partition goes to one member |
| Replay | no | yes: rewind the offset |
| Order | not guaranteed with several workers | guaranteed inside a partition |
| Use | background jobs | event streams, feeding many systems, analytics |

A Kafka topic is split into **partitions**. The message key chooses the partition, so all events for one user stay in order. More partitions give more parallelism.

## Delivery guarantees
- **At most once**: send and forget. May lose messages.
- **At least once**: resend until acknowledged. May deliver duplicates. This is what you normally get.
- **Exactly once**: not possible in general across a network; you get its effect with at-least-once delivery plus an **idempotent** consumer.

**Making a consumer idempotent:** give every message an id and record the ids you have processed (in the same transaction as the work), or make the work naturally repeatable ("set the balance to 50", not "subtract 10").

## Things that go wrong
- **Poison message**: one that always fails, retried for ever and blocking the rest. After a few attempts move it to a **dead-letter queue** for a person to look at.
- **Backlog**: producers are faster than consumers. Add consumers, or apply **backpressure** (slow or reject producers).
- **Out-of-order events**: carry a version or timestamp and ignore anything older than what you have.
- **Retries that make it worse**: retry with **exponential backoff and jitter** (wait 1 s, 2 s, 4 s… plus a random part), so that failed clients do not all return at the same moment.

## Event-driven patterns
- **Publish/subscribe**: one event, many independent subscribers (order placed → email, inventory, analytics).
- **Event sourcing**: store the events themselves as the source of truth; the current state is the result of replaying them. Gives a full history; makes queries harder.
- **CQRS**: separate models for writing and for reading; the read side is built from events.

## Synchronous or asynchronous?
Call directly when the user is waiting for the answer and it is fast. Use a queue when the work is slow, can be retried, or fans out to several systems.

\`\`\`py
import random
from collections import deque

class Queue:
    def __init__(self, max_attempts=3):
        self.items, self.dead, self.max = deque(), [], max_attempts
    def publish(self, msg_id, body):
        self.items.append([msg_id, body, 0])
    def consume(self, handler):
        while self.items:
            msg = self.items.popleft()
            msg[2] += 1
            try:
                handler(msg[0], msg[1])
            except Exception:
                (self.dead if msg[2] >= self.max else self.items).append(msg)

random.seed(3)
balance, seen, calls = {"total": 0}, set(), [0]

def handler(msg_id, amount):
    calls[0] += 1
    if amount < 0:
        raise ValueError("poison message")
    if msg_id in seen:                       # idempotent: a duplicate is ignored
        return
    balance["total"] += amount
    seen.add(msg_id)
    if random.random() < 0.3:
        raise RuntimeError("crashed after doing the work, before the acknowledgement")

q = Queue()
for i, amount in enumerate([10, 20, -1, 30]):
    q.publish(i, amount)
q.consume(handler)
print(balance["total"], "handler calls:", calls[0], "dead letters:", [(m[0], m[1]) for m in q.dead])

def backoff(attempt, base=1.0, cap=30.0):
    return random.uniform(0, min(cap, base * 2 ** attempt))       # "full jitter"
print([round(backoff(a), 1) for a in range(6)])

def partition(key, partitions):
    return sum(key.encode()) % partitions
events = [("alice", "login"), ("bob", "login"), ("alice", "buy"), ("alice", "logout")]
print([(k, e, partition(k, 3)) for k, e in events])            # one user, one partition, in order
\`\`\``);

T("System design", "sd-consistency-consensus", "Consistency models, consensus and distributed time", "reference", `
Once data is on more than one machine, "what is the current value?" stops having an obvious answer.

## Why it is hard
- Messages can be lost, delayed or reordered, and you cannot tell a slow machine from a dead one.
- Clocks on different machines disagree, and drift.
- Machines stop and restart at any moment.

## Consistency models, strongest first
| Model | Promise | Cost |
| --- | --- | --- |
| Linearizable (strong) | the system behaves like one copy; once a write returns, everyone sees it | coordination on every operation; unavailable during a partition |
| Sequential | everyone sees the same order, though not in real time | |
| Causal | an effect is never seen before its cause (a reply never before its question) | |
| Read-your-writes | you always see your own updates | route your reads to the leader, or wait |
| Monotonic reads | you never go back in time between two reads | stick to one replica |
| Eventual | replicas agree some time after writes stop | readers may see stale or different values |

Choose per feature: payments and inventory need strong; likes, view counts and feeds are fine with eventual.

## Time without a clock
You cannot order events between machines by wall-clock time. Use logical clocks:

- **Lamport clock**: every node keeps a counter; it increments on each event, sends the value with each message, and on receiving sets its counter to \`max(own, received) + 1\`. If A caused B, then A's number is smaller. The reverse does not hold.
- **Vector clock**: one counter per node. Comparing two vectors tells you whether one event came before the other or whether they were **concurrent**, which is a conflict that must be resolved.

Resolving conflicts: **last write wins** (simple; silently drops one), merging in the application, or **CRDTs** (data types such as counters and sets built so that merges always agree).

## Consensus: getting machines to agree
The problem: several nodes must agree on one value (who the leader is, what the next log entry is) even if some fail. With \`2f + 1\` nodes you can tolerate \`f\` failures, because any two majorities overlap.

**Raft**, in brief:

1. Every node is a follower, a candidate or the leader. Time is divided into numbered **terms**.
2. A follower that hears nothing from a leader for a random timeout becomes a candidate and asks for votes. Each node votes once per term. A majority wins. The random timeouts make ties unlikely.
3. The leader appends client commands to its log and sends them to the followers. An entry is **committed** when a majority have stored it; then it is applied.
4. A candidate whose log is behind cannot win, so committed entries are never lost.

A partitioned minority cannot elect a leader or commit anything, which is exactly how split brain is prevented. Systems built on consensus: ZooKeeper, etcd, and the metadata layer of most distributed databases.

## Things built from these
- **Leader election** and **distributed locks**: use a consensus service. A lock needs a **fencing token** (a number that increases with each grant) so that a holder who paused and came back late is rejected by the resource.
- **Two-phase commit**: all participants prepare, then all commit. It blocks if the coordinator fails after "prepare".
- **Gossip**: each node tells a few random others what it knows; information spreads to everyone in about log n rounds. Used for membership and failure detection.
- **Heartbeats**: "I am alive" messages; several missed means suspected dead.

\`\`\`py
class Node:
    def __init__(self, name, peers):
        self.name, self.clock = name, 0
        self.vector = {p: 0 for p in peers}
    def local(self):
        self.clock += 1
        self.vector[self.name] += 1
    def send(self):
        self.local()
        return self.clock, dict(self.vector)
    def receive(self, msg):
        clock, vector = msg
        self.clock = max(self.clock, clock) + 1
        for k, v in vector.items():
            self.vector[k] = max(self.vector[k], v)
        self.vector[self.name] += 1

def compare(v1, v2):
    less = all(v1[k] <= v2[k] for k in v1)
    more = all(v1[k] >= v2[k] for k in v1)
    return "same" if less and more else "before" if less else "after" if more else "concurrent"

a, b = Node("a", "ab"), Node("b", "ab")
a.local(); snapshot_a = dict(a.vector)
b.local(); snapshot_b = dict(b.vector)
print(compare(snapshot_a, snapshot_b))            # neither knew of the other: concurrent
b.receive(a.send())
print(a.clock, b.clock, compare(snapshot_a, b.vector))

def election(logs, candidate):
    """A node votes for the candidate only if the candidate's log is at least as long as its own."""
    votes = sum(len(logs[candidate]) >= len(log) for log in logs.values())
    return votes > len(logs) // 2

logs = {"n1": [1, 2, 3], "n2": [1, 2, 3], "n3": [1, 2], "n4": [1], "n5": [1]}
print(election(logs, "n1"), election(logs, "n4"))

def quorums_overlap(n):
    majority = n // 2 + 1
    return majority + majority > n
print([quorums_overlap(n) for n in (3, 4, 5)])
\`\`\``);

T("System design", "sd-reliability", "Reliability: timeouts, retries, circuit breakers, rate limiting and observability", "reference", `
At scale, something is always broken. A reliable system is one that keeps working while parts of it fail.

## Single points of failure
Go through the diagram and ask of each box: "what happens when this dies?" Anything with one copy needs a second: load balancers in pairs, database replicas with automatic failover, more than one data centre zone.

- **Active–passive**: a standby takes over on failure.
- **Active–active**: all copies serve traffic; losing one only reduces capacity.

## Protecting calls to another service
| Tool | What it does | Why |
| --- | --- | --- |
| Timeout | give up after a set time | without one, a slow dependency ties up all your threads and you fail too |
| Retry with backoff and jitter | try again, waiting longer each time, with randomness | passing failures heal; clients do not all return together |
| Idempotency key | the client sends a unique id; the server does the work once per id | makes retries of "charge the card" safe |
| Circuit breaker | after many failures stop calling for a while and fail fast; then let one test call through | stops piling load on a dependency that is down |
| Bulkhead | a separate pool of threads or connections per dependency | one slow dependency cannot use up everything |
| Fallback | a cached or default answer | a worse answer beats an error page |
| Load shedding | reject extra requests early with a 503 | serving some well beats serving all badly |

A **cascading failure** is what these prevent: service C slows down → B's threads all wait on C → B stops answering → A fails. Retries without limits turn a small outage into a large one (a **retry storm**).

## Rate limiting
| Algorithm | How | Behaviour |
| --- | --- | --- |
| Fixed window | count per minute; reset on the minute | simple; allows a double burst across the boundary |
| Sliding window log | keep the timestamps; count those in the last minute | exact; uses memory |
| Sliding window counter | weighted mix of this window and the last | a good approximation |
| Token bucket | tokens are added at a steady rate up to a cap; each request takes one | allows bursts up to the cap; the common choice |
| Leaky bucket | requests queue and leave at a fixed rate | smooth output |

Limit per user, per IP or per API key; answer with 429 and a \`Retry-After\` header. With several servers the counters live in a shared store such as Redis.

## Deploying without an outage
- **Rolling**: replace servers a few at a time.
- **Blue–green**: run the new version beside the old; switch traffic; switch back if it is bad.
- **Canary**: send 1% of traffic to the new version, watch the numbers, then widen.
- **Feature flags**: ship the code switched off; turn it on separately.
- Database changes must be **backward compatible**: add a column first, deploy code that uses it, remove the old one later.

## Observability
- **Metrics**: numbers over time. The four to watch: latency, traffic, errors, saturation.
- **Logs**: what happened, with a request id on every line.
- **Traces**: one request followed across services, with the time spent in each.
- Use **percentiles**, not averages: p99 = the time 99% of requests are faster than. An average hides the slow tail, and a page that makes 50 calls will hit the slow tail of one of them most of the time.
- **SLI** (what you measure), **SLO** (your target, e.g. 99.9% under 300 ms), **SLA** (the promise to customers, with penalties). The **error budget** is what the SLO leaves over; spend it on releases.

\`\`\`py
class TokenBucket:
    def __init__(self, rate, capacity):
        self.rate, self.capacity, self.tokens, self.last = rate, capacity, capacity, 0.0
    def allow(self, now):
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

bucket = TokenBucket(rate=2, capacity=5)              # 2 a second, bursts of 5
print([bucket.allow(t) for t in [0, 0, 0, 0, 0, 0, 0.1, 0.5, 1.0, 1.0, 3.0]])

class CircuitBreaker:
    def __init__(self, threshold=3, cooldown=10):
        self.failures, self.opened_at, self.threshold, self.cooldown = 0, None, threshold, cooldown
    def call(self, fn, now):
        if self.opened_at is not None:
            if now - self.opened_at < self.cooldown:
                return "fail fast"                    # open: do not even try
            self.opened_at = None                     # half-open: let one call test the water
            self.failures = self.threshold - 1
        try:
            result = fn()
            self.failures = 0
            return result
        except Exception:
            self.failures += 1
            if self.failures >= self.threshold:
                self.opened_at = now
            return "error"

def down(): raise IOError
def up(): return "ok"
cb = CircuitBreaker()
print([cb.call(down, t) for t in (0, 1, 2, 3, 4)], cb.call(down, 13), cb.call(up, 14), cb.call(up, 30))

def percentile(values, p):
    values = sorted(values)
    return values[max(0, -(-len(values) * p // 100) - 1)]

latencies = [20] * 95 + [200] * 4 + [3000]
print("mean", sum(latencies) / 100, "p50", percentile(latencies, 50), "p99", percentile(latencies, 99), "max", max(latencies))
print("chance a page of 50 calls meets a slow one: %.0f%%" % (100 * (1 - 0.99 ** 50)))
\`\`\``);

T("System design", "sd-api-design", "API design: REST, pagination, idempotency, versioning, and alternatives", "reference", `
The API is the part of your design other people have to live with. Interviewers ask for it right after the requirements.

## REST in practice
Resources are nouns; the HTTP method is the verb.

| Request | Meaning | Success code |
| --- | --- | --- |
| \`GET /users/42\` | read one | 200 |
| \`GET /users?city=pune&limit=20\` | list with filters | 200 |
| \`POST /users\` | create | 201 with the new resource's location |
| \`PUT /users/42\` | replace | 200 |
| \`PATCH /users/42\` | change some fields | 200 |
| \`DELETE /users/42\` | remove | 204 |
| \`GET /users/42/orders\` | a sub-collection | 200 |

Rules: plural nouns; no verbs in paths (\`POST /orders\`, not \`/createOrder\`); the right status code; errors in one consistent shape with a code and a readable message; every request authenticated; inputs validated on the server.

## Pagination
| Kind | Request | Good | Bad |
| --- | --- | --- | --- |
| Offset | \`?offset=40&limit=20\` | simple; jump to any page | slow for deep pages (the database reads and discards the offset); items shift when rows are added |
| Cursor (keyset) | \`?after=<id of the last item>&limit=20\` | fast at any depth; stable while data changes | no jumping to page 7 |

Use cursors for feeds and anything large. Always cap \`limit\`.

## Idempotency for writes
A client that times out cannot know whether its \`POST /payments\` succeeded. It sends an \`Idempotency-Key\` header with a unique id; the server stores the key with the result and, on seeing the same key again, returns the stored result instead of charging twice.

## Versioning and change
Put a version in the path (\`/v1/…\`) or in a header. Adding fields is safe; removing or renaming breaks clients. Keep old versions running until clients have moved.

## Authentication on an API
- **API key**: identifies an application.
- **Session cookie**: for browsers.
- **Bearer token (JWT / OAuth 2 access token)**: sent in the \`Authorization\` header; short-lived, renewed with a refresh token.

## Alternatives to REST
| Style | How | Choose it when |
| --- | --- | --- |
| REST | resources over HTTP with JSON | public APIs; the default |
| GraphQL | the client sends a query saying exactly which fields it wants; one endpoint | many different clients; screens that need data from many resources |
| gRPC | typed remote calls over HTTP/2 with compact binary messages; streaming | service-to-service calls where speed and strict contracts matter |
| WebSocket | a two-way persistent connection | live updates, chat |
| Webhook | the server calls **your** URL when something happens | notifying other systems |

## In an interview
Write 3–5 endpoints with method, path, the main request fields, the response, and the error cases. Say how each is authenticated, which are idempotent, and how lists are paginated. Then check each endpoint against the functional requirements.

\`\`\`py
import json

def paginate_offset(rows, offset, limit):
    return rows[offset:offset + limit]

def paginate_cursor(rows, after, limit):
    page = [r for r in rows if after is None or r["id"] > after][:limit]
    return {"items": page, "next": page[-1]["id"] if len(page) == limit else None}

rows = [{"id": i} for i in range(1, 8)]
first = paginate_cursor(rows, None, 3)
rows.insert(0, {"id": 0})                       # a row is added while the user is reading
second_cursor = paginate_cursor(sorted(rows, key=lambda r: r["id"]), first["next"], 3)
second_offset = paginate_offset(sorted(rows, key=lambda r: r["id"]), 3, 3)
print([r["id"] for r in second_cursor["items"]], [r["id"] for r in second_offset])   # offset repeats id 3

class Payments:
    def __init__(self): self.done, self.charges = {}, 0
    def post(self, key, amount):
        if key in self.done:
            return self.done[key]                # same key: return the first result
        self.charges += 1
        self.done[key] = {"status": 201, "id": "pay_%d" % self.charges, "amount": amount}
        return self.done[key]

api = Payments()
print(api.post("k-1", 500), api.post("k-1", 500), api.charges)

def error(status, code, message):
    return status, json.dumps({"error": {"code": code, "message": message}})
print(error(404, "user_not_found", "No user has id 42."))
\`\`\``);

T("System design", "sd-more-examples", "More worked designs: rate limiter, key-value store, search autocomplete, notification system", "reference", `
Each follows the same order: requirements → numbers → API → data → design → the hard part.

## A distributed rate limiter
- **Requirements**: limit each user to N requests per window across all servers; add under a millisecond; keep working if the limiter's store fails (decide: let requests through or block them; most APIs let them through).
- **Design**: a middleware in the API gateway. Counters live in Redis, keyed by user and window. A token bucket per user is two fields (tokens, last refill time) updated by one atomic script, so two servers cannot both spend the last token.
- **Hard part**: the race between "read the count" and "write the count" (solved by atomic operations), and the extra network hop (solved by a small local allowance per server, synchronised in the background).

## A key–value store (Dynamo style)
- **Requirements**: \`put(key, value)\`, \`get(key)\`; always writable; scales by adding nodes; tunable consistency.
- **Partitioning**: consistent hashing with virtual nodes.
- **Replication**: each key is stored on the next \`N\` nodes on the ring.
- **Consistency**: quorum reads and writes with \`W + R > N\`.
- **Conflicts**: vector clocks detect concurrent writes; the client or last-write-wins resolves them.
- **Failures**: gossip to detect them; **hinted handoff** (a neighbour keeps the write for a node that is down and passes it on later); **read repair** and Merkle-tree comparison to fix replicas that have drifted.
- **Storage on each node**: an LSM tree: a write goes to a log and an in-memory table; full tables are flushed as sorted files; a Bloom filter per file avoids pointless reads; background compaction merges files.

## Search autocomplete
- **Requirements**: the top 5 completions for a prefix in under 100 ms; ranked by popularity; updated daily, not instantly.
- **Numbers**: 10 million searches a day, about 20 keystrokes each → about 2,000 requests a second on average.
- **Data structure**: a trie where **each node stores its top 5 completions**, computed in advance, so a lookup is a walk of the prefix's length with no subtree search.
- **Building**: a batch job counts queries from the logs each day and rebuilds the trie; the new one is swapped in.
- **Serving**: tries held in memory, sharded by first letters; the browser waits for a short pause in typing before asking and caches results; a CDN caches popular prefixes.
- **Hard part**: freshness against cost, and filtering unsafe suggestions.

## A notification system
- **Requirements**: send push, SMS and email; millions a day; no duplicates the user can notice; respect user settings and rate limits; retry failures.
- **Design**: services publish "notify user X about Y" to a queue. A notification service checks preferences and rate limits, renders the template, and puts a job on a **queue per channel**. Workers for each channel call the outside provider (push gateway, SMS vendor, email service).
- **Reliability**: at-least-once delivery with an idempotency key per notification so that retries do not send twice; exponential backoff; a dead-letter queue; a log table of status per notification.
- **Hard part**: outside providers are slow and fail often, so every channel is isolated behind its own queue and workers, and one provider's outage does not hold up the others.

\`\`\`py
class AutoComplete:
    def __init__(self, counts, k=3):
        self.root, self.k = {}, k
        for word, n in counts.items():
            node = self.root
            for ch in word:
                node = node.setdefault(ch, {})
                top = node.setdefault("#top", [])
                top.append((-n, word))
                top.sort()
                del top[k:]                    # every node remembers only its k best
    def suggest(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node:
                return []
            node = node[ch]
        return [w for _, w in node["#top"]]

ac = AutoComplete({"tree": 50, "trie": 30, "trip": 80, "trick": 10, "two pointers": 60, "twitter": 5})
print(ac.suggest("tr"), ac.suggest("tw"), ac.suggest("x"))

class BloomFilter:
    def __init__(self, bits=64, hashes=3):
        self.bits, self.hashes, self.field = bits, hashes, 0
    def _positions(self, key):
        return [sum(ord(c) * (i + 3) ** n for n, c in enumerate(key)) % self.bits for i in range(self.hashes)]
    def add(self, key):
        for p in self._positions(key):
            self.field |= 1 << p
    def might_contain(self, key):
        return all(self.field >> p & 1 for p in self._positions(key))

bf = BloomFilter()
for k in ("apple", "banana"):
    bf.add(k)
print(bf.might_contain("apple"), bf.might_contain("cherry"))     # never a false "no"

def fixed_window(times, limit, window):
    counts, out = {}, []
    for t in times:
        w = t // window
        counts[w] = counts.get(w, 0) + 1
        out.append(counts[w] <= limit)
    return out

print(fixed_window([58, 59, 59, 60, 60, 61], limit=3, window=60))   # 6 allowed in 4 seconds across the boundary
\`\`\``);
