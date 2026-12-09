T("System design", "sd-method", "System design: the method", "reference", `
You are asked to design something large ("design a URL shortener") in 45 minutes. There is no single right answer; you are scored on structure and trade-offs.

- **1. Requirements (5 min).** Functional: what must it do? Non-functional: how many users, read-heavy or write-heavy, how fast, how available?
- **2. Estimates (3 min).** Requests per second, storage per year, bandwidth. Round boldly.
- **3. API (3 min).** The handful of endpoints and their inputs and outputs.
- **4. Data model (5 min).** Tables or documents, keys, and which store.
- **5. High-level diagram (10 min).** Client → load balancer → services → cache → database, plus queues.
- **6. Deep dive (15 min).** The hardest part: scaling the hot path, consistency, failures.
- **7. Wrap up.** Bottlenecks, monitoring, what you would do next.

## Numbers worth knowing
| Thing | Rough value |
| --- | --- |
| Seconds in a day | about 86,400 (use 10⁵) |
| 1 million requests a day | about 12 per second |
| Read from memory | about 100 nanoseconds |
| Read from SSD | about 100 microseconds |
| Round trip inside a data centre | about 0.5 milliseconds |
| Round trip across continents | about 150 milliseconds |
| One server | thousands of simple requests per second |
| A character | 1 byte; a typical row 100 bytes to 1 KB |

\`\`\`py
daily_users = 10_000_000
writes_per_user, reads_per_write, bytes_per_item = 2, 100, 500

writes_per_sec = daily_users * writes_per_user / 86_400
reads_per_sec = writes_per_sec * reads_per_write
storage_per_year_gb = daily_users * writes_per_user * bytes_per_item * 365 / 1e9
print(round(writes_per_sec), round(reads_per_sec), round(storage_per_year_gb))
\`\`\``);

T("System design", "sd-building-blocks", "System design: the building blocks", "reference", `
- **Vertical scaling**: a bigger machine. Simple, with a ceiling. **Horizontal scaling**: more machines. Needs stateless servers and a load balancer.
- **Load balancer**: spreads requests (round robin, least connections, hash of the user). Also removes unhealthy servers.
- **Cache**: keep hot data in memory (Redis, Memcached). *Cache-aside*: read the cache, on a miss read the database and fill the cache. Decide on expiry (TTL) and eviction (LRU). Invalidate on write.
- **CDN**: serve static files from locations near users.
- **Database replication**: one leader takes writes, followers serve reads. Followers may lag.
- **Sharding (partitioning)**: split data across databases by key. Choose a key that spreads load; cross-shard queries become hard.
- **Consistent hashing**: place servers and keys on a ring so adding a server moves only a small share of keys.
- **Message queue** (Kafka, RabbitMQ, SQS): decouple producers from consumers, absorb bursts, retry failures. Make consumers **idempotent** because messages can arrive twice.
- **Rate limiter**: token bucket or sliding window per user or IP.
- **Blob storage** for files; a **search index** for text search; a **time-series store** for metrics.
- **Microservices vs monolith**: independent deployment and scaling, at the cost of network calls and operational work.
- **API gateway**: one entry point handling authentication, rate limits and routing.
- **Heartbeats and health checks** detect failures; **circuit breakers** stop calling a failing service; **retries with backoff** handle brief faults.
- **Strong vs eventual consistency**: read-your-writes immediately, or accept a short delay for availability and speed.
- **Bloom filter**: a small bit array that answers "definitely not present" or "probably present".
- **Push vs pull**: precompute each user's feed on write (fast reads, costly for users with many followers) or build it on read.
- **Unique ids**: database sequences, UUIDs, or time-based ids (timestamp + machine + counter) that sort by time.

\`\`\`py
import time, hashlib, bisect

class TokenBucket:
    def __init__(self, rate, capacity):
        self.rate, self.cap, self.tokens, self.last = rate, capacity, capacity, time.monotonic()
    def allow(self):
        now = time.monotonic()
        self.tokens = min(self.cap, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

class HashRing:
    def __init__(self, nodes, replicas=50):
        self.ring = sorted((self._h(f"{n}-{i}"), n) for n in nodes for i in range(replicas))
    def _h(self, key):
        return int(hashlib.md5(key.encode()).hexdigest(), 16)
    def node_for(self, key):
        i = bisect.bisect(self.ring, (self._h(key), "")) % len(self.ring)
        return self.ring[i][1]

b = TokenBucket(rate=1, capacity=3)
print([b.allow() for _ in range(5)])
keys = [f"user{i}" for i in range(1000)]
before, after = HashRing(["a", "b", "c"]), HashRing(["a", "b", "c", "d"])
print(sum(before.node_for(k) != after.node_for(k) for k in keys), "of 1000 keys moved")
\`\`\``);

T("System design", "sd-examples", "System design: worked examples", "reference", `
## URL shortener
- **Requirements**: create a short link, redirect fast, links rarely change; reads far outnumber writes.
- **API**: \`POST /links {url}\` → code; \`GET /{code}\` → 301 redirect.
- **Code**: take a unique numeric id and write it in base 62 (a–z, A–Z, 0–9). Seven characters cover 62⁷ ≈ 3.5 trillion links.
- **Store**: a key-value store, code → URL. Cache hot codes. Many stateless web servers behind a load balancer.
- **Extras**: custom aliases, expiry, click counts written through a queue.

\`\`\`py
ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def encode(n):
    out = []
    while n:
        n, r = divmod(n, 62)
        out.append(ALPHABET[r])
    return "".join(reversed(out)) or "0"

def decode(s):
    n = 0
    for ch in s:
        n = n * 62 + ALPHABET.index(ch)
    return n

print(encode(125), encode(10**9), decode(encode(10**9)))
\`\`\`

## News feed
- Posts are written to a store; a **fan-out** worker pushes each new post id into the cached feeds of followers.
- Users with millions of followers are not pushed; their posts are merged in when a follower reads.
- The feed is a list of post ids in a cache; post bodies and media are fetched separately (media from a CDN).

## Chat
- Each client holds a **WebSocket** to a chat server; a registry records which server each user is on.
- A message is saved, then routed to the recipient's server, or queued for push notification if they are offline.
- Per-conversation sequence numbers keep order; delivery and read receipts are small messages back.

## Rate limiter
- Token bucket per user kept in a shared in-memory store so every server sees the same count.
- Return 429 with a retry time when the bucket is empty.

## Others to practise
- **Web crawler**: a queue of URLs, workers, a seen-set (Bloom filter), politeness per site.
- **Autocomplete**: a trie with the top suggestions stored at each node, rebuilt from search logs.
- **File storage**: split files into chunks, store chunks by hash, keep metadata in a database.
- **Video streaming**: upload → transcode into several qualities → CDN; the player picks a quality by bandwidth.
- **Ride sharing**: drivers report location into a geo index (grid cells or geohash); match the nearest free driver.
- **Ticket booking**: hold a seat with a short lock, confirm on payment, release on timeout.
- **Notification service**: a queue per channel, retries, user preferences, deduplication.
- **Key-value store**: partition with consistent hashing, replicate to N nodes, read and write quorums.`);

T("Behavioural interview", "behavioural-star", "Behavioural questions and the STAR method", "reference", `
Every company asks these. They check how you work with people and handle difficulty. Prepare real stories in advance; do not improvise.

## STAR
- **Situation**: one or two sentences of context.
- **Task**: what you were responsible for.
- **Action**: what **you** did, step by step. Say "I", not "we". This is most of the answer.
- **Result**: what happened, with a number if you have one, and what you learned.

Aim for 90 seconds to two minutes.

## Prepare six stories that cover these
- A project you are proud of.
- A hard technical problem or bug.
- A conflict or disagreement with a teammate.
- A failure or mistake, and what you changed afterwards.
- A time you led, or took initiative without being asked.
- A tight deadline or changing requirements.

One story can answer several questions. Write each as four bullet points and practise aloud.

## Common questions
- Tell me about yourself. (Present → past → why this role; under two minutes.)
- Why this company? Why this role?
- What is your biggest strength? Weakness? (A real one, plus what you do about it.)
- Tell me about a time you disagreed with your manager.
- Tell me about a time you received hard feedback.
- Tell me about a time you had to learn something quickly.
- Describe a time you helped a teammate.
- How do you prioritise when everything is urgent?
- Where do you see yourself in a few years?
- Do you have any questions for us?

## Questions to ask them
- What does a typical week look like for this team?
- How do you decide what to build next?
- What would success look like in my first three months?
- How does code get reviewed and released?
- What do you like most, and least, about working here?

## Mistakes to avoid
- Blaming others. Own your part.
- A "failure" that is really a boast.
- Vague answers with no specific actions.
- Speaking badly of a past employer.
- Having no questions at the end.

## Before you apply
- **CV**: one page; each bullet says what you did, how, and the measurable result. Put projects with links near the top if you have little experience.
- **Projects**: be ready to explain every design choice, what was hard, and what you would do differently.
- **Negotiation**: be polite, ask for time to consider, and compare the whole package, not just base pay.`);

T("Aptitude", "aptitude-quant", "Quantitative aptitude: the formulas", "reference", `
Many campus and service-company tests include these. Each needs one formula and care.

- **Percentages**: x% of y = xy/100. An increase of a% then b% is a + b + ab/100 percent overall.
- **Profit and loss**: profit % = (selling − cost) ÷ cost × 100. Discount is taken on the marked price.
- **Simple interest**: P × R × T / 100. **Compound**: amount = P (1 + R/100)ᵀ.
- **Ratio**: split T in a : b as T·a/(a + b) and T·b/(a + b).
- **Averages**: sum ÷ count. When one value changes, the average changes by (change ÷ count).
- **Speed**: distance = speed × time. Average speed over equal distances = 2ab/(a + b). km/h × 5/18 = m/s.
- **Trains**: time to pass = total length ÷ relative speed (add speeds if opposite, subtract if same direction).
- **Boats**: downstream = boat + stream; upstream = boat − stream.
- **Time and work**: if A takes a days and B takes b days, together they take ab/(a + b) days. Work in "fraction of the job per day".
- **Pipes**: the same, with emptying pipes subtracting.
- **Mixtures (alligation)**: quantities are in the ratio of the differences from the mean price.
- **Ages**: write an equation with one unknown.
- **Number system**: divisibility (by 3 if the digit sum is; by 4 if the last two digits are; by 9 if the digit sum is; by 11 if the alternating digit sum is). LCM × HCF = product of two numbers.
- **Permutations**: n!/(n − r)!. **Combinations**: n!/(r!(n − r)!). Around a circle: (n − 1)!.
- **Probability**: favourable ÷ total; P(A or B) = P(A) + P(B) − P(A and B).
- **Progressions**: arithmetic n-th term a + (n − 1)d, sum n/2 (first + last); geometric n-th term a·rⁿ⁻¹.
- **Clocks**: the hands' angle = |30h − 5.5m| degrees. They overlap 11 times in 12 hours.
- **Calendars**: a normal year shifts the weekday by 1, a leap year by 2.

\`\`\`py
from fractions import Fraction as F

together = 1 / (F(1, 12) + F(1, 18))                # A: 12 days, B: 18 days
avg_speed = 2 * 40 * 60 / (40 + 60)                 # equal distances at 40 and 60
compound = 10000 * (1 + 8 / 100) ** 2
clock = abs(30 * 3 - 5.5 * 30)                      # angle at 3:30
train_secs = (120 + 180) / ((54 + 36) * 5 / 18)     # two trains, opposite directions
print(together, avg_speed, round(compound, 2), clock, train_secs)
\`\`\``);

T("Aptitude", "aptitude-puzzles", "Logical reasoning and classic puzzles", "reference", `
## Reasoning question types
- **Series**: look at differences, then differences of differences, then ratios, squares, cubes, primes, or two interleaved series.
- **Coding-decoding**: find the shift or swap applied to letters (A = 1 … Z = 26).
- **Blood relations**: draw a family tree; do not hold it in your head.
- **Directions**: draw the path; use Pythagoras for the final distance.
- **Seating and arrangements**: draw the row or circle; place the most constrained person first.
- **Syllogisms**: draw Venn diagrams; a conclusion must hold in every possible diagram.
- **Data sufficiency**: decide whether you *could* answer; do not actually compute.

## Puzzles interviewers reuse
- **Two eggs, 100 floors**: drop the first egg at floors 14, 27, 39, … (steps shrinking by one). At most 14 drops.
- **25 horses, 5 tracks, find the fastest 3**: 7 races. Five heats, a race of the winners, then one race among the five horses that could still be second or third.
- **3 and 5 litre jugs, measure 4**: fill 5, pour into 3 (leaves 2), empty 3, pour the 2 in, fill 5, top up the 3 (leaves 4).
- **9 balls, one heavier, a balance**: 2 weighings. Weigh three against three; then one against one from the heavier group.
- **Two ropes that each burn in 60 minutes unevenly, measure 45**: light one rope at both ends and the other at one end; when the first finishes (30 min), light the other end of the second (15 more).
- **Bridge and torch** (1, 2, 5, 10 minutes): 17 minutes. Send the two fastest, return the fastest, send the two slowest, return the second fastest, send the two fastest.
- **100 prisoners and hats / 100 lockers**: lockers left open are the perfect squares, because only squares have an odd number of divisors.
- **Monty Hall**: switch; you win two times in three.
- **Poisoned bottle among 1,000 with 10 testers**: number the bottles in binary; tester k drinks from bottles whose k-th bit is 1.
- **Counterfeit stack of coins with one weighing**: take 1 coin from stack 1, 2 from stack 2, …; the excess weight names the stack.

\`\`\`py
from functools import lru_cache
import random

@lru_cache(maxsize=None)
def egg_drops(eggs, floors):
    if floors <= 1 or eggs == 1:
        return floors
    return 1 + min(max(egg_drops(eggs - 1, f - 1), egg_drops(eggs, floors - f)) for f in range(1, floors + 1))

def monty(switch, trials=20000):
    wins = 0
    for _ in range(trials):
        car, pick = random.randrange(3), random.randrange(3)
        wins += (pick != car) if switch else (pick == car)
    return round(wins / trials, 2)

print(egg_drops(2, 100), [i * i for i in range(1, 11)], monty(True), monty(False))
\`\`\``);
