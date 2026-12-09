(function () {
  const U = ["u", "users", "users", 0, 2];
  const CS = "Case Studies";

  G("sd", CS, "sensor-ingest", "Weather app with millions of sensors", "Take in readings from ten million devices and answer \"what is it like here, now?\"", { mins: 8, level: "Intermediate",
    learn: ["Ingestion through a buffer, with late and duplicate readings", "Time-series storage: partitions, rollups, retention", "Serving the latest value by location"],
    code: `
from collections import defaultdict

raw, latest, seen = defaultdict(list), {}, set()

def ingest(sensor, seq, t, temp):
    if (sensor, seq) in seen: return "duplicate"              # device retried after a lost ack
    seen.add((sensor, seq))
    if not -90 <= temp <= 60: return "rejected: out of range" # a broken sensor must not poison averages
    raw[sensor].append((t, temp))
    if sensor not in latest or t >= latest[sensor][0]:        # a late reading must not overwrite a newer one
        latest[sensor] = (t, temp)
    return "ok"

print(ingest("s1", 1, 100, 21.5), ingest("s1", 1, 100, 21.5), ingest("s1", 2, 160, 999))
print(ingest("s1", 4, 220, 22.5), ingest("s1", 3, 190, 22.0), latest["s1"])   # seq 3 arrives late

def rollup(points, step):
    b = defaultdict(list)
    for t, v in points: b[t // step * step].append(v)
    return {t: (min(v), round(sum(v) / len(v), 2), max(v), len(v)) for t, v in sorted(b.items())}
print(rollup(raw["s1"], 120))

CELL = {"s1": "tdr1v", "s2": "tdr1v", "s3": "tdr1y"}
for s, temp in [("s2", 23.5), ("s3", 30.0)]: ingest(s, 1, 230, temp)
def here(cell, now, max_age=300):
    vals = [latest[s][1] for s, c in CELL.items() if c == cell and now - latest[s][0] <= max_age]
    return round(sum(vals) / len(vals), 1) if vals else None
print(here("tdr1v", 240), here("tdr1y", 240), here("tdr1y", 900))` }, [
    { t: "The brief", k: "Requirements", x: "Ten million sensors each report temperature, humidity and pressure once a minute: **170,000 readings per second**, around the clock. Users open the app and want current conditions for their location in under 200 ms, plus history charts. Devices are on poor networks: they retry, buffer while offline and deliver late. Readings are small (100 bytes) but there are 14 billion a day.", s: { t: "sys", n: [["s", "client", "10 M sensors", 0, 2], ["g", "lb", "Ingest\ngateway", 2.6, 2], ["k", "queue", "readings log", 5.2, 2], ["t", "db", "time-series\nstore", 7.8, .4], ["l", "cache", "latest per\nsensor", 7.8, 3.6]], e: [["s", "g"], ["g", "k"], ["k", "t"], ["k", "l"]], f: [["s", "g", "write"], ["g", "k", "ev"], ["k", "t", "write"], ["k", "l", "write"]] }, st: [["Writes", "170 k/s"], ["Per day", "≈ 1.4 TB raw"]] },
    { t: "Ingest through a log", k: "Write path", x: "Devices send small batches over MQTT or HTTPS to stateless gateways, which authenticate the device, validate, and **append to a partitioned log** (partition by sensor id, so one sensor's readings stay in order). The gateway acknowledges once the log has it. Everything else consumes from the log at its own pace: if the database is slow, readings wait in the log; nothing is dropped and devices are not blocked.", s: { t: "sys", n: [["g", "lb", "Gateways", 0, 2], ["k", "queue", "log\n64 partitions", 2.8, 2, { hi: 1 }], ["a", "worker", "Store writer", 5.6, .2], ["b", "worker", "Latest\nupdater", 5.6, 2], ["c", "worker", "Alert rules", 5.6, 3.8]], e: [["g", "k"], ["k", "a"], ["k", "b"], ["k", "c"]], f: [["g", "k", "ev"], ["k", "a", "ev"], ["k", "b", "ev"], ["k", "c", "ev"]] } },
    { t: "Dirty data", k: "Correctness", x: "Three things always happen. **Duplicates**: the device retries after a lost acknowledgement; each reading carries (sensor id, sequence number) and repeats are dropped. **Late arrivals**: a device reconnects and uploads an hour of buffered readings; store them by their own timestamp, and never let an older reading replace a newer \"latest\". **Garbage**: a failing sensor reports 999 °C; range-check and flag it. Use the device's event time for the data, the server's receive time for diagnosing the device.", hl: [5, 6, 7, 8, 9, 10, 11, 12, 14, 15], s: { t: "arr", a: ["seq 1 ✓", "seq 1 dup", "seq 2: 999°", "seq 4 ✓", "seq 3 late ✓"], ok: [0, 3, 4], bad: [1, 2], idx: false, lab: "latest stays at seq 4 even though seq 3 arrived after it" } },
    { t: "Time-series storage", k: "Storage", x: "Writes are append-only and queries are \"one sensor (or region), a time range\". Use a store built for that: rows keyed **(sensor id, time)**, tables **partitioned by day**, columnar compression (neighbouring readings are nearly equal, so 10× is normal). Dropping old data is deleting a whole partition: instant, with no row-by-row delete. Sharding is by sensor id.", s: { t: "grid", g: [["today", "raw, hot SSD"], ["last 30 days", "raw, compressed"], ["last 2 years", "hourly rollups"], ["older", "daily rollups, object storage"]], cl: ["partition age", "kept as"] } },
    { t: "Rollups", k: "Storage", x: "A year-long chart at one-minute resolution is 525,600 points per sensor; nobody can see that. A stream job computes **(min, average, max, count)** per sensor per hour and per day as data arrives. Charts read the resolution that fits the range. Keep count so averages of averages can be weighted correctly, and re-run the affected bucket when late data arrives.", hl: [17, 18, 19, 20, 21], s: { t: "bars", a: [21.5, 22.0, 22.5], labs: ["100", "190", "220"], hi: [1, 2], lab: "bucket 0–119 holds one reading; bucket 120–239 holds two → (22.0, 22.25, 22.5, 2)" } },
    { t: "What is it like here?", k: "Read path", x: "The app sends a location. Map it to a **geohash cell**, read the cell's precomputed current value, done. That value is maintained by a consumer: latest reading per sensor in a key-value store, averaged per cell every minute across sensors that reported recently (a silent sensor is excluded once its reading is stale). Popular cells are cached at the edge for 60 seconds, so most requests never reach the origin.", hl: [23, 24, 25, 26, 27, 28], s: { t: "grid", g: [["", "", ""], ["", "23.0° · 2 sensors", "30.0° · 1 sensor"], ["", "", ""]], c: { "1,1": "ok", "1,2": "hi" }, lab: "cells tdr1v and tdr1y, averaged per minute" } },
    { t: "Recap", k: "Recap", x: "Gateways append to a log partitioned by sensor. Deduplicate by sequence number, order by event time, range-check. Store in day partitions with compression, roll up by hour and day, drop by partition. Serve current conditions from a per-cell value behind a CDN.", n: ["say", "\"The log decouples devices from storage, so a slow database means lag, not lost readings, and I size retention by tier: raw for a month, rollups for years.\""], s: { t: "arr", a: ["gateway", "log", "dedupe + validate", "time-series store", "rollups", "cell cache"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "segmentation", "Audience segmentation", "\"Users in India who bought twice this month but not this week\": evaluate that over 500 million users.", { mins: 8, level: "Advanced",
    learn: ["Segments as boolean expressions over sets", "Bitmaps for fast set algebra", "Batch rebuilds vs real-time membership"],
    code: `
users = ["ana", "bo", "cy", "dee", "eli", "fay", "gus", "hal"]
idx = {u: i for i, u in enumerate(users)}                  # dense integer id per user

def bitmap(names):
    b = 0
    for n in names: b |= 1 << idx[n]
    return b
def members(b): return [u for u in users if b >> idx[u] & 1]

country_in  = bitmap(["ana", "bo", "cy", "eli", "gus"])
bought_2x   = bitmap(["ana", "cy", "dee", "gus", "hal"])
active_week = bitmap(["cy", "dee", "fay"])
everyone    = (1 << len(users)) - 1

segment = country_in & bought_2x & (everyone & ~active_week)     # AND, AND NOT
print(f"{country_in:08b} & {bought_2x:08b} & ~{active_week:08b} = {segment:08b}")
print(members(segment), "size:", bin(segment).count("1"))

def on_event(user, event, seg):
    """Real-time: one event changes one user's bit; no rescan of everybody."""
    global active_week
    if event == "session_start": active_week |= 1 << idx[user]
    in_seg = bool((country_in & bought_2x & ~active_week) >> idx[user] & 1)
    was = bool(seg >> idx[user] & 1)
    return "left segment" if was and not in_seg else "entered" if in_seg and not was else "no change"
print(on_event("gus", "session_start", segment))` }, [
    { t: "The brief", k: "Requirements", x: "Marketers define a segment with rules over profile attributes and behaviour: country, plan, \"purchased ≥ 2 times in 30 days\", \"no session in 7 days\". The system must return the **size** in seconds while they edit the rule, the **member list** for a campaign, and for some segments tell other systems the moment a user **enters or leaves**. 500 million users, thousands of segments, billions of events a day.", s: { t: "grid", g: [["country = IN", "attribute"], ["AND purchases(30 d) ≥ 2", "behaviour, windowed"], ["AND NOT active(7 d)", "behaviour, negated"]], cl: ["rule", "kind"] } },
    { t: "A segment is set algebra", k: "Model", x: "Each simple condition defines a **set of users**. The segment is those sets combined with AND (intersection), OR (union) and NOT (difference). So the work splits in two: (1) maintain the set for each basic condition, (2) combine sets quickly. Scanning 500 million profile rows per rule edit is far too slow; precomputed sets make it interactive.", s: [{ t: "arr", a: [1, 1, 1, 0, 1, 0, 1, 0], lab: "country = IN", idx: false }, { t: "arr", a: [1, 0, 1, 1, 0, 0, 1, 1], lab: "bought ≥ 2", idx: false }, { t: "arr", a: [1, 0, 1, 0, 0, 0, 1, 0], ok: [0, 2, 6], lab: "AND → both", idx: false }] },
    { t: "Bitmaps", k: "Data structure", x: "Give every user a dense integer id. A set is then a **bitmap**: bit i is 1 if user i belongs. AND, OR and NOT are single CPU instructions over 64 users at a time, and the size is a population count. 500 million users is 60 MB per raw bitmap; **compressed bitmaps** (Roaring) store sparse regions as short lists and dense ones as bits, usually a few MB. Columnar analytics databases use the same structure internally.", hl: [1, 2, 4, 5, 6, 7, 8, 10, 11, 12, 13, 15, 16, 17], s: [{ t: "arr", a: [1, 1, 1, 0, 1, 0, 1, 0], lab: "IN", idx: false }, { t: "arr", a: [1, 0, 1, 1, 0, 0, 1, 1], lab: "bought ≥ 2", idx: false }, { t: "arr", a: [1, 1, 0, 0, 1, 0, 1, 1], lab: "NOT active this week", idx: false }, { t: "arr", a: [1, 0, 0, 0, 0, 0, 1, 0], ok: [0, 6], lab: "segment = ana, gus", idx: false }] },
    { t: "Building the base sets", k: "Pipeline", x: "Events flow through a log into a columnar warehouse. **Batch jobs** (hourly or nightly) compute behavioural sets such as \"purchases in 30 days ≥ 2\" and write one bitmap per condition per shard. Attribute sets (country, plan) update when the profile changes. Arbitrary new conditions that have no prebuilt bitmap fall back to a warehouse query, which takes minutes and is then cached.", s: { t: "sys", n: [["e", "queue", "event log", 0, 2], ["w", "db", "warehouse\n(columnar)", 2.8, .4], ["j", "worker", "batch jobs", 5.6, .4], ["b", "store", "bitmaps per\ncondition", 8.4, 2, { hi: 1 }], ["s", "worker", "stream job", 4.2, 3.6]], e: [["e", "w"], ["w", "j"], ["j", "b"], ["e", "s"], ["s", "b"]], f: [["e", "w", "write"], ["w", "j", "req"], ["j", "b", "write"], ["e", "s", "ev"], ["s", "b", "write"]] } },
    { t: "Real-time entry and exit", k: "Streaming", x: "\"Send a message when a user abandons a cart\" cannot wait for a nightly job. A stream processor keeps **per-user state** for the conditions a real-time segment needs (counters per window), and on each event re-evaluates only that user against only the segments that mention the event type. A change of membership emits an **entered / left** event. Time-based exits (\"inactive for 7 days\") have no triggering event, so they need a timer per user.", hl: [19, 20, 21, 22, 23, 24, 25, 26], s: { t: "sys", n: [["e", "queue", "events", 0, 2], ["p", "worker", "Stream\nprocessor", 2.8, 2], ["st", "db", "per-user\nstate", 2.8, 4.2], ["o", "queue", "entered /\nleft", 5.6, 2], ["c", "svc", "Campaigns", 8.4, 2]], e: [["e", "p"], ["p", "st", { bi: 1 }], ["p", "o"], ["o", "c"]], f: [["e", "p", "ev"], ["p", "st", "write"], ["p", "o", "ev"], ["o", "c", "ev"]] }, st: [["gus opens the app", "left segment"]] },
    { t: "Using a segment", k: "Read path", x: "**Size estimate** while editing: combine bitmaps on one sample shard and scale up, answering in milliseconds. **Export** for a campaign: combine on every shard in parallel and stream the ids to the notification system, taking a snapshot so the audience does not shift mid-send. **Point check** (\"is this user in segment 12?\" at request time): keep each user's segment ids in a key-value store, updated from the entered/left stream.", s: { t: "grid", g: [["how many?", "sampled bitmap count", "ms"], ["who?", "parallel bitmap export", "seconds"], ["is user X in?", "key-value lookup", "1 ms"]], cl: ["question", "served by", "time"] } },
    { t: "Recap", k: "Recap", x: "Conditions become sets; segments are AND/OR/NOT over them. Compressed bitmaps make that algebra and counting fast. Batch builds most sets; a stream processor handles segments that must react immediately. Three read shapes: estimate, export, point check.", n: ["say", "\"I precompute one compressed bitmap per condition, so evaluating a rule is bitwise AND and a popcount, not a scan of 500 million profiles.\""], s: { t: "arr", a: ["events", "base sets", "bitmaps", "combine", "estimate / export", "enter / leave"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "tagging", "Tagging service", "Attach labels to anything, find everything with a label, and show what is trending.", { mins: 7, level: "Intermediate",
    learn: ["Many-to-many with two access paths", "Normalising tags and suggesting them", "Hot tags and multi-tag queries"],
    code: `
import re
from collections import defaultdict, Counter

item_tags, tag_items, counts = defaultdict(set), defaultdict(list), Counter()

def norm(tag): return re.sub(r"[^a-z0-9]+", "-", tag.strip().lower()).strip("-")

def add(item, tag, when):
    t = norm(tag)
    if not t or t in item_tags[item]: return False
    item_tags[item].add(t)                   # path 1: item -> its tags
    tag_items[t].append((when, item))        # path 2: tag -> items, newest last
    counts[t] += 1
    return True

for item, tag, when in [("q1", "Python", 1), ("q1", "python ", 1), ("q1", "Dynamic Programming", 1),
                        ("q2", "python", 2), ("q3", "PYTHON", 3), ("q3", "graphs", 3), ("q2", "graphs", 4)]:
    add(item, tag, when)

print(sorted(item_tags["q1"]))
print([i for _, i in reversed(tag_items["python"])][:2], "<- newest first, page of 2")
print(counts.most_common(2))
print([t for t in sorted(counts) if t.startswith("py")])

def with_all(*tags):
    sets = sorted(({i for _, i in tag_items[norm(t)]} for t in tags), key=len)   # smallest first
    return sorted(set.intersection(*sets))
print(with_all("python", "graphs"))` }, [
    { t: "The brief", k: "Requirements", x: "A shared service lets any product attach tags to its items: questions, photos, tickets, documents. Operations: add and remove a tag; **tags of an item** (every page view); **items with a tag**, newest first, paginated; autocomplete while typing; popular and trending tags. 1 billion items, 10 million distinct tags, 5 tags per item on average, reads 100× writes.", s: { t: "graph", n: { q1: [.8, .8], q2: [.8, 2.2], q3: [.8, 3.6], python: [5, .8], dp: [5, 2.2], graphs: [5, 3.6] }, e: [["q1", "python"], ["q1", "dp"], ["q2", "python"], ["q2", "graphs"], ["q3", "python"], ["q3", "graphs"]], hi: ["python"], lab: "many-to-many: items ↔ tags" } },
    { t: "Normalise first", k: "Data quality", x: "\"Python\", \"python \" and \"PYTHON\" must be one tag or every count and search is wrong. Normalise on write: trim, lower-case, collapse punctuation and spaces to one separator, apply Unicode normalisation. Store the canonical form as the key and keep a display name. Beyond that: **synonyms** (js → javascript) are a mapping table applied on write, and moderation removes abusive tags.", hl: [6, 8, 9, 10, 16, 17, 18], s: { t: "arr", a: ["Python", "python ", "PYTHON", "→ python"], ok: [3], idx: false } },
    { t: "Two tables, two questions", k: "Data model", x: "The link table `item_tags(item_id, tag_id)` answers \"tags of item\" with its primary key. \"Items with tag, newest first\" needs the reverse order plus time: a second index or table keyed **(tag_id, created_at desc, item_id)**. In a sharded store these are two tables with different partition keys (item id, tag id), written together. Tags of an item are also copied onto the item's own record or cached, since they are read with it every time.", hl: [11, 12, 13, 20, 21], s: { t: "grid", g: [["python", "t=3", "q3"], ["python", "t=2", "q2"], ["python", "t=1", "q1"], ["graphs", "t=4", "q2"], ["graphs", "t=3", "q3"]], cl: ["tag ▸", "time ▾", "item"], c: { "0,2": "hi", "1,2": "hi" }, lab: "second table: one range scan gives the newest page for a tag" } },
    { t: "Hot tags", k: "Scale", x: "A tag like \"python\" has 50 million items: one enormous partition that every query for that tag hits. Split it by **time bucket** in the key (tag, month), so new writes go to a small recent partition and pages are read newest bucket first. Paginate with a **cursor** (last seen time and id), never an offset. Cache the first pages of popular tags; almost nobody goes past page three.", s: { t: "bars", a: [50000000, 900000, 40000, 1200, 30], labs: ["python", "graphs", "dp", "tries", "2-sat"], bad: [0], lab: "items per tag: a long-tailed distribution" } },
    { t: "Counts, popular, trending, autocomplete", k: "Derived data", x: "Keep a **counter per tag** updated on add and remove (the distributed counters lesson) so popularity never requires counting rows. **Trending** compares the count in the last hour with the tag's usual hourly rate, computed by a stream job. **Autocomplete** is a prefix lookup ranked by count (the autocomplete lesson): 10 million tags fit in memory on every node.", hl: [14, 22, 23], s: { t: "grid", g: [["python", "3", "↑"], ["graphs", "2", "↑↑ trending"], ["dynamic-programming", "1", "—"]], cl: ["tag", "count", "last hour vs usual"], c: { "1,2": "ok" } } },
    { t: "Items with several tags", k: "Queries", x: "\"python AND graphs\" is an intersection of two lists. Start from the **smallest** list and probe the others, or merge sorted lists with skipping. For anything richer (three tags, free text, sort by score) index items in a **search engine**, where each tag is a term in an inverted index; the tagging tables remain the source of truth and feed the index through change events.", hl: [25, 26, 27, 28], s: [{ t: "arr", a: ["q1", "q2", "q3"], ok: [1, 2], lab: "python", idx: false }, { t: "arr", a: ["q2", "q3"], ok: [0, 1], lab: "graphs (smaller: start here)", idx: false }] },
    { t: "Recap", k: "Recap", x: "Normalise tags on write. Store the relation twice: by item, and by tag ordered by time. Bucket hot tags by time and page with cursors. Derive counts, trending and autocomplete from events. Send multi-tag queries to an inverted index.", n: ["say", "\"It's a many-to-many relation read from both sides, so I keep two tables with different partition keys rather than one table with a scatter-gather query.\""], s: { t: "arr", a: ["normalise", "item → tags", "tag → items", "time buckets", "counters", "search index"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "distributed-sql", "Distributed OLTP database", "SQL transactions on a database that spans many machines and survives losing some.", { mins: 10, level: "Advanced",
    learn: ["Ranges, replicas and consensus groups", "Transactions across ranges: two-phase commit over replicated logs", "Timestamps, clock uncertainty and reads"],
    code: `
import bisect

class Cluster:
    def __init__(self, max_keys=4):
        self.bounds, self.ranges, self.max = [""], [dict()], max_keys   # range i covers [bounds[i], bounds[i+1])
    def _find(self, key): return bisect.bisect_right(self.bounds, key) - 1
    def put(self, key, value):
        i = self._find(key); r = self.ranges[i]; r[key] = value
        if len(r) > self.max:                                           # split at the median key
            keys = sorted(r); mid = keys[len(keys) // 2]
            self.ranges[i] = {k: r[k] for k in keys if k < mid}
            self.ranges.insert(i + 1, {k: r[k] for k in keys if k >= mid})
            self.bounds.insert(i + 1, mid)
    def get(self, key): return self.ranges[self._find(key)].get(key)
    def scan(self, lo, hi):
        return [k for r in self.ranges[self._find(lo):self._find(hi) + 1] for k in sorted(r) if lo <= k < hi]

c = Cluster()
for k in ["user/07", "user/01", "user/12", "user/03", "user/09", "user/15", "user/05", "user/11"]: c.put(k, 100)
print(c.bounds, [len(r) for r in c.ranges])
print(c.scan("user/03", "user/10"))

def two_phase_commit(writes, healthy):
    """writes: {range: (key, delta)}. Prepare everywhere, then commit; any 'no' aborts all."""
    votes = {r: healthy.get(r, True) for r in writes}                   # each vote is itself a replicated log entry
    decision = "COMMIT" if all(votes.values()) else "ABORT"
    return decision, votes

print(two_phase_commit({"r1": ("user/01", -30), "r2": ("user/12", +30)}, {}))
print(two_phase_commit({"r1": ("user/01", -30), "r2": ("user/12", +30)}, {"r2": False}))

def can_read(commit_ts, read_ts, max_skew):
    if commit_ts <= read_ts: return "visible"
    return "uncertain: wait or retry" if commit_ts <= read_ts + max_skew else "not visible"
print(can_read(100, 105, 7), "|", can_read(108, 105, 7), "|", can_read(120, 105, 7))` }, [
    { t: "The brief", k: "Requirements", x: "Applications want what a single SQL database gives (tables, indexes, joins, **ACID transactions**) but with data too large for one machine, automatic survival of a machine or data-centre loss, and no manual sharding. This is the design behind Spanner, CockroachDB, TiDB and YugabyteDB. The price is latency: every write waits for a majority of replicas, and cross-shard transactions take more round trips.", s: { t: "sys", n: [["a", "server", "SQL layer\n(stateless)", 0, 2], ["n1", "db", "node 1", 3.4, .2], ["n2", "db", "node 2", 3.4, 2], ["n3", "db", "node 3", 3.4, 3.8], ["n4", "db", "node 4", 6.4, 1], ["n5", "db", "node 5", 6.4, 3]], e: [["a", "n1", { bi: 1 }], ["a", "n2", { bi: 1 }], ["a", "n3", { bi: 1 }], ["n1", "n4", { dash: 1 }], ["n2", "n5", { dash: 1 }], ["n3", "n5", { dash: 1 }]], f: [["a", "n2", "req"], ["n2", "n5", "rep"], ["n1", "n4", "rep"]] } },
    { t: "One sorted key space, cut into ranges", k: "Storage", x: "Every row becomes a key-value pair: key = table + primary key, value = the columns; index entries are more pairs. All keys form **one sorted map**, cut into contiguous **ranges** of about 64–512 MB. A range that grows too large **splits** at a middle key; small neighbours merge. Because ranges are ordered, a primary-key range scan touches only adjacent ranges. A lookup first finds the range in a small, cached directory.", hl: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 20, 21], s: { t: "arr", a: ["user/01 · 03 · 05", "user/07 · 09", "user/11 · 12 · 15"], hi: [0, 1], idx: false, lab: "8 keys → 3 ranges after two splits; scan 03..10 reads the first two ranges in order" } },
    { t: "Each range is a consensus group", k: "Replication", x: "A range has 3 (or 5) replicas on different nodes and zones. The replicas run **Raft**: one is leader, every write is appended to the leader's log and is committed once a **majority** has it. Lose one node of three and the range keeps working; the survivors elect a leader within seconds and no committed write is lost. A balancer moves replicas and leaders between nodes to even out load and to re-replicate after a failure.", s: { t: "sys", n: [["l", "db", "leader\nnode 2", 3.4, 2, { hi: 1 }], ["f1", "db", "follower\nnode 4", 7, .4], ["f2", "db", "follower\nnode 5", 7, 3.6, { down: 1 }], ["a", "server", "SQL layer", 0, 2]], e: [["a", "l", { bi: 1 }], ["l", "f1", { bi: 1 }], ["l", "f2", { bad: 1 }]], f: [["a", "l", "write"], ["l", "f1", "rep"], ["l", "f2", "bad"], ["f1", "l", "res"]] }, st: [["Acks", "2 of 3 → committed", "ok"]] },
    { t: "Transactions across ranges", k: "Transactions", x: "Moving money between two users whose rows live in different ranges needs both writes or neither. The coordinator runs **two-phase commit**: (1) each range writes the change as a provisional **intent** and votes; (2) if all vote yes the transaction record is marked committed and intents become real values. Classic two-phase commit blocks if a participant dies; here every participant is a Raft group and the transaction record is itself replicated, so a failed node's state survives and another node can finish the job.", hl: [23, 24, 25, 26, 27, 29, 30], s: { t: "sys", n: [["c", "server", "Coordinator", 0, 2], ["r1", "db", "range 1\nuser/01 −30", 4, .4], ["r2", "db", "range 2\nuser/12 +30", 4, 3.6], ["t", "db", "txn record\n(replicated)", 8, 2, { hi: 1 }]], e: [["c", "r1", { bi: 1, lab: "prepare" }], ["c", "r2", { bi: 1, lab: "prepare" }], ["c", "t", { lab: "commit" }]], f: [["c", "r1", "write"], ["c", "r2", "write"], ["r1", "c", "res"], ["r2", "c", "res"], ["c", "t", "write"]] } },
    { t: "Isolation: versions and timestamps", k: "Concurrency", x: "Each write stores a new **version** of the key stamped with the transaction's commit timestamp (multi-version concurrency control). A reader picks a timestamp and sees the newest version at or before it: readers never block writers. Conflicting writers are detected through intents and one is made to wait or restart. Serializable isolation additionally checks that what a transaction read was not changed before it commits; applications must be ready to **retry** a transaction.", s: { t: "grid", g: [["user/01", "ts 90", "100"], ["user/01", "ts 100", "70"], ["user/01", "ts 120", "45"]], cl: ["key", "version", "balance"], c: { "1,1": "ok", "1,2": "ok" }, lab: "a read at ts 105 sees 70" } },
    { t: "Whose clock?", k: "Time", x: "Timestamps come from different machines whose clocks disagree by a few milliseconds. If node A commits at 108 by its clock while node B's reader believes it is 105, the reader could miss a write that really finished earlier. Two answers: bound the error with atomic clocks and GPS and **wait out the uncertainty** before reporting a commit (Spanner); or use hybrid logical clocks and, when a read meets a version inside its **uncertainty window**, restart at a later timestamp (CockroachDB).", hl: [32, 33, 34, 35], s: { t: "arr", a: ["ts 100 visible", "read at 105", "ts 108 uncertain", "skew limit 112", "ts 120 not visible"], ok: [0], hi: [1], bad: [2], dim: [4], idx: false } },
    { t: "Where the latency goes, and how to cut it", k: "Performance", x: "A single-range write costs one majority round trip (about 2 ms within a region, 50+ ms across continents). Reads go to the **leaseholder** without a quorum, or to any replica if slightly stale data is acceptable (follower reads). Keep related rows in one range (a shared key prefix, such as tenant id) so most transactions are single-range. Place leaders near their users and pin data to regions for latency and data-residency law. Avoid sequential keys: they send all inserts to one range.", s: { t: "bars", a: [1, 2, 6, 60], labs: ["follower read", "1-range write", "cross-range txn", "cross-continent"], bad: [3], lab: "typical milliseconds" } },
    { t: "Recap", k: "Recap", x: "Sorted key space → ranges → Raft group per range → two-phase commit across ranges with replicated state → multi-version reads at a timestamp → clock uncertainty handled by waiting or restarting.", n: ["say", "\"Each shard is its own consensus group, so a node failure is a leader election, not an outage; cross-shard transactions use two-phase commit whose state is itself replicated.\""], s: { t: "arr", a: ["ranges", "Raft per range", "2PC across", "MVCC", "clock bounds", "placement"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "pastebin", "Pastebin and photo sharing", "Store user content once, serve it a million times: text pastes, images and thumbnails.", { mins: 8, level: "Beginner",
    learn: ["Metadata in a database, bytes in object storage", "Direct upload with signed URLs and derived sizes", "Expiry, privacy and abuse"],
    code: `
import hashlib, secrets, string

ALPHABET = string.ascii_letters + string.digits            # 62 symbols
def new_id(n=8): return "".join(secrets.choice(ALPHABET) for _ in range(n))
print(len(new_id()), f"{62 ** 8:.1e} possible ids")

meta, blobs = {}, {}
def create(text, now, ttl=None, private=False):
    digest = hashlib.sha256(text.encode()).hexdigest()
    blobs.setdefault(digest, text)                          # identical content is stored once
    pid = new_id()
    meta[pid] = {"blob": digest, "exp": now + ttl if ttl else None, "private": private, "size": len(text)}
    return pid

def read(pid, now):
    m = meta.get(pid)
    if not m or (m["exp"] is not None and now >= m["exp"]): return 404     # expired = gone, even before cleanup
    return blobs[m["blob"]]

a = create("print('hi')", now=0, ttl=60)
b = create("print('hi')", now=5)
print(read(a, 10), "|", read(a, 61), "|", read(b, 10_000), "| blobs stored:", len(blobs))

def thumb_key(photo_id, width): return f"photos/{photo_id[:2]}/{photo_id}/w{width}.webp"
print([thumb_key("9fK2abQx", w) for w in (160, 640, 1600)])

daily = 5_000_000
print("pastes:", round(daily * 10_000 * 365 * 5 / 1e12, 1), "TB in 5 years |",
      "photos:", round(daily * 2_500_000 * 365 * 5 / 1e15, 1), "PB")` }, [
    { t: "The brief", k: "Requirements", x: "Pastebin: a user pastes text, gets a short link, anyone with the link reads it; optional expiry. Photo sharing (Instagram, Flickr) is the same shape with bigger objects: upload a photo, view it by link or in a feed. 5 million new items a day, reads 100× writes, content is **immutable** once created. Reads should take under 100 ms anywhere in the world.", hl: [27, 28, 29], s: { t: "sys", n: [U, ["c", "cdn", "CDN", 2.4, 2], ["a", "server", "API", 4.8, 2], ["d", "db", "metadata", 7.4, .4], ["o", "store", "object\nstorage", 7.4, 3.6]], e: [["u", "c", { bi: 1 }], ["c", "a", { bi: 1 }], ["a", "d", { bi: 1 }], ["a", "o", { bi: 1 }]], f: [["u", "c", "req"], ["c", "a", "miss"], ["a", "d", "req"], ["a", "o", "req"]] }, st: [["Text, 5 years", "≈ 91 TB"], ["Photos, 5 years", "≈ 22.8 PB"]] },
    { t: "Split metadata from bytes", k: "Storage", x: "A small **metadata row** (id, owner, created, expiry, visibility, size, blob key) goes in a database: it is queried, filtered and updated. The **content** goes to object storage: cheap, durable, effectively unlimited, and served well by a CDN. Putting megabytes in database rows makes backups, replication and caching all worse. Very small pastes (under a few KB) may live inline in the row to save a round trip.", hl: [7, 8, 9, 10, 11, 12, 13], s: { t: "grid", g: [["id", "aZ3kP9qL"], ["owner", "ana"], ["expires", "in 60 s"], ["visibility", "unlisted"], ["blob", "sha256:9c1f…"]], cl: ["metadata column", "value"], c: { "4,1": "hi" } } },
    { t: "Ids that cannot be guessed", k: "Keys", x: "The link is the only protection for an unlisted paste, so ids must be **random**, not a counter (which lets anyone walk through every paste). Eight characters from 62 symbols give 2 × 10¹⁴ possibilities; generate with a cryptographic source and rely on the primary key to reject the rare collision. Truly private items need an access check as well, not just an unguessable link.", hl: [3, 4, 5], s: { t: "arr", a: ["a", "Z", "3", "k", "P", "9", "q", "L"], hi: [0, 1, 2, 3, 4, 5, 6, 7], lab: "62⁸ ≈ 2.2 × 10¹⁴", idx: false } },
    { t: "Upload without touching your servers", k: "Write path", x: "For photos, the API creates the metadata row in state **pending** and returns a **signed upload URL**: a short-lived permission to write one object. The device uploads directly to object storage (resumable for large files). Storage emits an event; a worker validates the file, strips location data from its metadata, scans it, and generates **several sizes** (160, 640, 1600 px) in a modern format; then the row becomes **ready**. Until then it is not shown.", hl: [24, 25], s: { t: "sys", n: [U, ["a", "server", "API", 2.6, .4], ["o", "store", "originals", 2.6, 3.6], ["q", "queue", "uploaded", 5.2, 3.6], ["w", "worker", "Resize ·\nscan", 7.8, 3.6], ["t", "store", "sizes", 10.2, 2]], e: [["u", "a", { bi: 1, lab: "signed URL" }], ["u", "o", { lab: "bytes" }], ["o", "q"], ["q", "w"], ["w", "t"]], f: [["u", "a", "req"], ["u", "o", "write"], ["o", "q", "ev"], ["q", "w", "ev"], ["w", "t", "write"]] } },
    { t: "Reading", k: "Read path", x: "Content never changes, so it caches perfectly: serve with a long cache lifetime under a URL that includes the id (and size). The **CDN** answers nearly all reads from the edge. Public items use plain CDN URLs; private ones use **signed URLs** or cookies checked at the edge, with a short lifetime. The page chooses the size that fits the screen. Metadata reads go through a cache in front of the database.", s: { t: "sys", n: [U, ["c", "cdn", "CDN edge", 3, 2, { hi: 1, badge: "hit 98%" }], ["o", "store", "object\nstorage", 6.4, 2]], e: [["u", "c", { bi: 1 }], ["c", "o", { bi: 1, dash: 1 }]], f: [["u", "c", "req"], ["c", "u", "res"]] }, st: [["Origin load", "2% of reads", "ok"]] },
    { t: "Expiry and deletion", k: "Lifecycle", x: "Check expiry **at read time**: an expired paste returns 404 immediately, whether or not it has been cleaned up. A background job (or the store's time-to-live feature, and object-storage lifecycle rules) removes rows and objects later. If identical content is stored once and shared, delete the blob only when no metadata row refers to it (a reference count). Deleting for privacy must also purge the CDN and derived sizes.", hl: [15, 16, 17, 18, 20, 21, 22], s: { t: "arr", a: ["t=10: served", "t=60: expires", "t=61: 404", "t=3600: cleaned up"], ok: [0], bad: [2], dim: [3], idx: false } },
    { t: "Abuse and limits", k: "Operations", x: "Anonymous upload attracts malware, phishing pages and illegal images. Enforce size limits in the signed URL itself, rate-limit creation per IP and account, scan content, hash-match known illegal images, and provide reporting and takedown. Serve user content from a **separate domain** so a malicious file cannot run scripts with your site's cookies.", s: { t: "grid", g: [["huge files", "size cap in the signed URL"], ["spam", "rate limit per IP / account"], ["malware, illegal content", "scan + hash match + takedown"], ["script injection", "separate content domain"]], cl: ["risk", "control"] } },
    { t: "Recap", k: "Recap", x: "Random ids; metadata in a database, bytes in object storage; direct upload by signed URL with asynchronous processing into sizes; immutable content behind a CDN; expiry enforced on read and cleaned up later; abuse controls from day one.", n: ["say", "\"The API never carries the bytes: clients upload to and download from object storage and the CDN with signed URLs, and my servers handle only metadata.\""], s: { t: "arr", a: ["random id", "signed upload", "process", "CDN read", "expire", "moderate"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("sd", CS, "live-dashboard", "Real-time analytics dashboard", "Charts over billions of events that update every few seconds and still answer in under a second.", { mins: 8, level: "Advanced",
    learn: ["Pre-aggregation into rollup tables", "Columnar storage for the ad-hoc questions", "Pushing updates and keeping queries bounded"],
    code: `
from collections import defaultdict

rollup = defaultdict(lambda: [0, 0])                 # (minute, country, device) -> [orders, revenue_cents]
def consume(event):
    key = (event["t"] // 60, event["country"], event["device"])
    rollup[key][0] += 1; rollup[key][1] += event["cents"]

events = [{"t": t, "country": c, "device": d, "cents": p} for t, c, d, p in [
    (5, "IN", "ios", 500), (20, "IN", "web", 1200), (42, "US", "ios", 900), (65, "IN", "ios", 700),
    (70, "US", "web", 400), (110, "IN", "ios", 300), (125, "US", "ios", 1500)]]
for e in events: consume(e)

def query(group_by, where=None):
    """Sum pre-aggregated rows; cost depends on rollup rows, not on raw events."""
    pos = {"minute": 0, "country": 1, "device": 2}
    out = defaultdict(lambda: [0, 0])
    for key, (n, cents) in rollup.items():
        if where and any(key[pos[k]] != v for k, v in where.items()): continue
        g = key[pos[group_by]]; out[g][0] += n; out[g][1] += cents
    return dict(sorted(out.items()))

print(query("minute"))
print(query("country"))
print(query("minute", where={"country": "IN", "device": "ios"}))
print(len(events), "events ->", len(rollup), "rollup rows")

columns = {"country": ["IN", "IN", "US", "IN", "US", "IN", "US"], "cents": [500, 1200, 900, 700, 400, 300, 1500]}
print(sum(c for c, k in zip(columns["cents"], columns["country"]) if k == "US"), "<- reads 2 of the columns only")` }, [
    { t: "The brief", k: "Requirements", x: "An operations dashboard shows orders per minute, revenue by country, error rates and funnels, for the last hour up to the last year, refreshing every few seconds. Source: 50,000 events per second (4 billion a day). Each chart must load in under a second, and users filter and group by a handful of dimensions. Data up to a few seconds old is acceptable.", s: { t: "bars", a: [42, 45, 44, 51, 48, 60, 58, 63], hi: [7], lab: "orders per minute: the newest bar keeps growing until the minute closes" }, st: [["Events", "50 k/s"], ["Chart load", "< 1 s"]] },
    { t: "Why not query the events?", k: "Problem", x: "\"Revenue per minute for the last 24 hours\" over raw events reads 4 billion rows to draw 1,440 points, and twenty people have the dashboard open with a 5-second refresh. The transactional database would fall over, and it serves customers. Two rules follow: analytics runs on a **separate system fed by a stream**, and charts read **pre-aggregated** data.", s: { t: "sys", n: [["a", "server", "App", 0, .6], ["d", "db", "orders DB", 3, .6, { load: 100 }], ["g", "svc", "Dashboards\n×20", 3, 3.8]], e: [["a", "d", { bi: 1 }], ["g", "d", { bad: 1, lab: "scan 4 billion rows" }]], f: [["a", "d", "req"], ["g", "d", "bad"]] }, st: [["Customer p99", "timeouts", "bad"]] },
    { t: "Rollups from a stream", k: "Pipeline", x: "Services publish events to a log. A stream job groups them by **(time bucket, dimensions)** and maintains sums and counts: one row per minute per country per device. A chart then reads hundreds of rows. Keep several granularities (minute for the last day, hour for the last quarter, day beyond). Store **additive** measures (count, sum; sketches for unique users and percentiles) so buckets can be merged.", hl: [3, 4, 5, 6, 8, 9, 10, 11, 25], s: { t: "sys", n: [["a", "server", "Services", 0, 2], ["k", "queue", "event log", 2.6, 2], ["s", "worker", "Stream\naggregator", 5.2, 2], ["r", "db", "rollup\ntables", 7.8, .6, { hi: 1 }], ["c", "db", "raw, columnar", 7.8, 3.6]], e: [["a", "k"], ["k", "s"], ["s", "r"], ["k", "c"]], f: [["a", "k", "ev"], ["k", "s", "ev"], ["s", "r", "write"], ["k", "c", "write"]] }, st: [["7 events", "6 rollup rows"], ["At scale", "≈ 1000× fewer", "ok"]] },
    { t: "Slicing the rollup", k: "Query", x: "Any chart whose filters and grouping use the rollup's dimensions is a small sum over rollup rows. Grouping by fewer dimensions just adds rows together. The limit: **every dimension multiplies the number of rows** (minutes × countries × devices × …), so choose a few low-cardinality dimensions per rollup and never include user id.", hl: [13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24], s: { t: "grid", g: [["0", "IN", "ios", "1", "5.00"], ["0", "IN", "web", "1", "12.00"], ["0", "US", "ios", "1", "9.00"], ["1", "IN", "ios", "2", "10.00"], ["1", "US", "web", "1", "4.00"], ["2", "US", "ios", "1", "15.00"]], cl: ["minute", "country", "device", "orders", "revenue"], c: { "3,3": "hi", "3,4": "hi" } } },
    { t: "Ad-hoc questions: columnar storage", k: "Storage", x: "Someone will ask a question no rollup anticipated. Keep the raw events in a **columnar** analytics store (ClickHouse, Druid, BigQuery): each column is stored separately, sorted and compressed, so a query reads only the columns it names and skips whole blocks by time. Billions of rows aggregate in seconds across many cores. Queries get a time limit and a row limit so one heavy question cannot starve the dashboards.", hl: [27, 28], s: { t: "grid", g: [["IN", "ios", "500"], ["IN", "web", "1200"], ["US", "ios", "900"], ["IN", "ios", "700"], ["US", "web", "400"]], cl: ["country ✓", "device", "cents ✓"], c: { "2,0": "ok", "2,2": "ok", "4,0": "ok", "4,2": "ok" }, lab: "sum(cents) where country = US reads two columns, not whole rows" } },
    { t: "Getting it to the screen", k: "Serving", x: "Closed buckets never change, so **cache them** indefinitely; only the current minute needs refreshing. Identical tiles viewed by many people share one cached query result for a few seconds. For live tiles, the browser holds a server-sent-events or WebSocket connection and receives only the newest bucket, appending it to the chart. Mark the current bucket as partial so a half-filled minute is not read as a drop.", s: { t: "sys", n: [U, ["q", "server", "Query API", 2.8, 2], ["c", "cache", "closed\nbuckets", 5.6, .4, { badge: "hit" }], ["r", "db", "rollups", 5.6, 3.6]], e: [["u", "q", { bi: 1 }], ["q", "c", { bi: 1 }], ["q", "r", { bi: 1, lab: "current minute only" }]], f: [["u", "q", "req"], ["q", "c", "req"], ["q", "r", "req"], ["q", "u", "res"]] } },
    { t: "Late data and correctness", k: "Details", x: "Events arrive late and occasionally twice. Aggregate by **event time**, keep recent buckets open for a grace period, and apply late events as corrections to the affected bucket. Deduplicate by event id inside the stream job. Each night a batch job recomputes yesterday from the raw store and overwrites the rollup, so streaming mistakes do not accumulate. Show a \"data as of\" time on the dashboard.", s: { t: "arr", a: ["12:01 closed", "12:02 closed", "12:03 open (grace)", "12:04 open, partial"], ok: [0, 1], hi: [2, 3], idx: false } },
    { t: "Recap", k: "Recap", x: "Events → log → stream aggregation into rollups by time and a few dimensions; raw events in a columnar store for ad-hoc questions; cache closed buckets, push the open one; handle late data by event time and a nightly recompute.", n: ["say", "\"Dashboards read rollups, never the transactional database; the rollup's row count depends on time buckets and dimension values, not on traffic.\""], s: { t: "arr", a: ["event log", "rollups", "columnar raw", "cache closed", "push current", "nightly recompute"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);
})();
