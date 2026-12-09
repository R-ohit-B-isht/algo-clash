(function () {
  const U = ["u", "users", "users", 0, 2];
  const APP = (o) => ["app", "server", "App", 2.4, 2, o];
  const GD = "Data & Storage";
  G("sd", GD, "sql-nosql", "SQL vs NoSQL", "Tables with joins and transactions, or simpler shapes that spread across machines.", { mins: 7, level: "Beginner",
    learn: ["What a relational database guarantees", "Key-value, document, wide-column and graph stores", "How to choose"],
    code: `
# relational: normalised rows, joined at read time
cur.execute("""
    SELECT o.id, u.name, o.total
    FROM orders o JOIN users u ON u.id = o.user_id
    WHERE u.id = %s
""", (42,))

# document: one self-contained record per key
orders.insert_one({
    "_id": 9001,
    "user": {"id": 42, "name": "Ann"},
    "items": [{"sku": "A1", "qty": 2}],
    "total": 38.0,
})` }, [
    { t: "Relational", k: "SQL", x: "Data lives in **tables** of rows with a fixed schema. Tables refer to each other by key, and a **join** combines them at read time. Each fact is stored once.", hl: [2, 3, 4, 5, 6], s: [{ t: "grid", g: [[42, "Ann"], [43, "Bo"]], cl: ["id", "name"], rl: ["users", ""], c: { "0,0": "hi" } }, { t: "grid", g: [[9001, 42, 38], [9002, 43, 12]], cl: ["id", "user", "total"], rl: ["orders", ""], c: { "0,1": "hi" } }] },
    { t: "What you get", k: "SQL", x: "- **Transactions** (ACID): several changes succeed or fail together.\n- **Flexible queries**: any filter, join or aggregate, decided later.\n- **Constraints**: the database rejects invalid data.\n\nThe cost: joins and transactions are hard to spread over many machines.", s: { t: "sys", n: [U, APP(), ["db", "db", "PostgreSQL", 5.5, 2, { badge: "one primary" }]], e: [["u", "app", { bi: 1 }], ["app", "db", { bi: 1 }]], f: [["app", "db", "write"], ["db", "app", "res"]] }, st: [["Consistency", "strong", "ok"], ["Write scaling", "one node", "warn"]] },
    { t: "Document and key-value", k: "NoSQL", x: "Store the whole object under one key. Reading it is a single lookup with no join. Because each record stands alone, records can be spread across many machines easily.", hl: [9, 10, 11, 12, 13, 14], s: { t: "hash", b: [["9001 → {user, items, total}"], [], ["9002 → {user, items, total}"], []], hi: [0], lab: "orders, by key" } },
    { t: "The trade", k: "NoSQL", x: "You give up joins and often multi-record transactions, and you duplicate data (Ann's name is inside every order). You must **know your queries in advance** and shape the data for them.", n: ["watch", "\"NoSQL scales\" is only true for the access patterns you designed for. A new query may need a whole new table."], s: { t: "sys", n: [U, APP(), ["d1", "db", "node 1", 5, .4], ["d2", "db", "node 2", 5, 2], ["d3", "db", "node 3", 5, 3.6]], e: [["u", "app", { bi: 1 }], ["app", "d1"], ["app", "d2"], ["app", "d3"]], f: [["app", "d1", "write"], ["app", "d3", "req"]] }, st: [["Write scaling", "add nodes", "ok"], ["Joins", "in your code", "warn"]] },
    { t: "The families", k: "Map", x: "| Type | Shape | Good for |\n|---|---|---|\n| Relational | tables | orders, payments, anything with relations |\n| Key-value | key → blob | sessions, caches, counters |\n| Document | key → JSON | profiles, catalogues |\n| Wide-column | partition key → sorted rows | time series, feeds, huge write volume |\n| Graph | nodes and edges | friends-of-friends, recommendations |\n| Search index | inverted index | full-text search |", s: { t: "bars", a: [9, 6, 6, 5, 3, 4], labs: ["SQL", "KV", "doc", "column", "graph", "search"], ok: [0], lab: "how often each is the right default" } },
    { t: "Recap", k: "Recap", x: "Default to a relational database: it handles more than most people expect. Move a specific piece of data to NoSQL when it has a simple access pattern and needs more write volume or size than one node can hold.", n: ["say", "\"Users and orders need transactions, so PostgreSQL. The activity feed is append-heavy and read by one key, so a wide-column store.\""], s: { t: "sys", n: [U, APP(), ["db", "db", "SQL: orders", 5.5, .8], ["d2", "db", "NoSQL: feed", 5.5, 3.2]], e: [["u", "app", { bi: 1 }], ["app", "db", { bi: 1 }], ["app", "d2", { bi: 1 }]], f: [["app", "db", "write"], ["app", "d2", "write"]] } },
  ]);
  G("sd", GD, "indexes", "Indexes", "A sorted side-structure that lets the database jump straight to the rows.", { mins: 7, level: "Beginner",
    learn: ["Full scan versus index lookup", "Composite indexes and the leftmost rule", "What indexes cost"],
    code: `
# without an index: reads every row
cur.execute("EXPLAIN SELECT * FROM users WHERE email = %s", (e,))
#  Seq Scan on users  (rows=5,000,000)

cur.execute("CREATE INDEX idx_users_email ON users (email)")
#  Index Scan using idx_users_email  (rows=1)

# composite: usable for (country) and (country, city), not (city) alone
cur.execute("CREATE INDEX idx_place ON users (country, city)")` }, [
    { t: "Full scan", k: "Problem", x: "`WHERE email = ...` with no index: the database reads every row to find one. With 5 million rows that is seconds, on every request.", hl: [1, 2, 3], s: { t: "arr", a: ["kai@", "ann@", "zoe@", "bo@", "eve@", "…"], hi: [0, 1, 2, 3], p: { scan: 3 }, idx: false, lab: "users table, in insert order" }, st: [["Rows read", "5,000,000", "bad"], ["Time", "2.4 s", "bad"]] },
    { t: "An index", k: "Fix", x: "An index is a **sorted copy of one column** with pointers back to the rows, usually stored as a B-tree. Finding a value is a walk from the root: O(log n).", hl: [5, 6], s: { t: "tree", a: ["kai@", "bo@", "zoe@", "ann@", "eve@"], hi: [0, 1, 4], eh: [[0, 1], [1, 4]], badge: { 4: "→ row 5" }, say: "eve@ found in 3 steps" }, st: [["Rows read", "1", "ok"], ["Time", "0.3 ms", "ok"]] },
    { t: "Ranges and order", k: "Bonus", x: "Because the index is sorted, it also answers `BETWEEN`, `>`, prefix `LIKE 'ab%'` and `ORDER BY` without sorting. A hash index would only handle exact matches.", s: { t: "arr", a: ["ann@", "bo@", "eve@", "kai@", "zoe@"], ok: [1, 2, 3], idx: false, lab: "index order", say: "WHERE email BETWEEN 'b' AND 'l'" } },
    { t: "Composite indexes", k: "Detail", x: "An index on `(country, city)` is sorted by country first, then city. It helps queries on country, or country **and** city. It cannot help a query on city alone: the cities are scattered.", hl: [8, 9], n: ["key", "Leftmost-prefix rule: put the column you always filter by first."], s: { t: "grid", g: [["IN", "Delhi"], ["IN", "Pune"], ["UK", "Leeds"], ["UK", "York"], ["US", "Austin"]], cl: ["country", "city"], c: { "0,0": "ok", "1,0": "ok", "1,1": "hi" } } },
    { t: "The cost", k: "Trade-off", x: "Every insert, update and delete must also update each index, and each index takes disk and memory. Index what you query; do not index everything.", s: { t: "sys", n: [APP(), ["db", "db", "table", 5, .8], ["i1", "store", "index 1", 5, 2.2], ["i2", "store", "index 2", 5, 3.6]], e: [["app", "db"], ["app", "i1"], ["app", "i2"]], f: [["app", "db", "write"], ["app", "i1", "write"], ["app", "i2", "write"]] }, st: [["Reads", "faster", "ok"], ["Writes", "slower", "warn"], ["Storage", "more", "warn"]] },
    { t: "Recap", k: "Recap", x: "Index the columns in `WHERE`, `JOIN` and `ORDER BY`. Check with `EXPLAIN`. Low-selectivity columns (a boolean) gain little. A **covering** index holds every column the query needs, so the table is never touched.", n: ["say", "\"That lookup is by email, so I would add an index on email to make it O(log n) instead of a full scan.\""], s: { t: "tree", a: ["kai@", "bo@", "zoe@", "ann@", "eve@"], ok: [0, 1, 2, 3, 4] } },
  ]);
  G("sd", GD, "storage-engines", "Storage engines", "How a database lays bytes on disk: B-trees update in place, LSM trees append.", { mins: 7, level: "Intermediate",
    learn: ["The write-ahead log", "B-tree pages", "LSM: memtable, SSTables, compaction"],
    code: `
class TinyLSM:
    def __init__(self):
        self.wal = open("wal.log", "a")
        self.mem = {}                 # memtable (kept sorted in real engines)
        self.sstables = []            # newest first, immutable

    def put(self, k, v):
        self.wal.write(f"{k}={v}\\n")   # 1. durable, sequential
        self.mem[k] = v                # 2. in memory
        if len(self.mem) >= 1000:
            self.sstables.insert(0, dict(sorted(self.mem.items())))
            self.mem = {}              # 3. flush

    def get(self, k):
        if k in self.mem: return self.mem[k]
        for t in self.sstables:        # newest to oldest
            if k in t: return t[k]` }, [
    { t: "Log first", k: "Durability", x: "Before changing anything, the database appends the change to a **write-ahead log** on disk. Appending is fast, and after a crash the log is replayed to recover.", hl: [8], s: { t: "arr", a: ["set a=1", "set b=7", "set a=2", "del b", "…"], hi: [3], idx: false, lab: "write-ahead log (append only)", p: { append: 4 } } },
    { t: "B-tree", k: "Engine 1", x: "Data sits in fixed-size **pages** arranged as a wide tree. A write finds the right page and changes it **in place**. Reads are one walk down the tree. Used by PostgreSQL, MySQL, SQLite.", s: { t: "tree", a: ["m", "d · h", "r · w", "a b", "e g", "n p", "s v"], hi: [0, 1, 4], eh: [[0, 1], [1, 4]], say: "update g: 3 page reads, 1 page write" }, st: [["Read", "fast", "ok"], ["Write", "random I/O", "warn"]] },
    { t: "LSM: write to memory", k: "Engine 2", x: "A **log-structured merge tree** never updates in place. Writes go to the log and to an in-memory sorted table, the **memtable**. No disk seek at all.", hl: [7, 8, 9], s: [{ t: "arr", a: ["a=2", "c=5", "k=1", ""], hi: [2], idx: false, lab: "memtable (memory)" }, { t: "arr", a: ["b=7", "f=3", "m=9", "z=4"], dim: [0, 1, 2, 3], idx: false, lab: "SSTable 1 (disk)" }] },
    { t: "Flush and compact", k: "Engine 2", x: "A full memtable is written to disk as an immutable sorted file, an **SSTable**. In the background, **compaction** merges files and drops overwritten or deleted keys.", hl: [10, 11, 12], s: [{ t: "arr", a: ["a=2", "k=1", "q=8"], hi: [0], idx: false, lab: "SSTable 2 (new)" }, { t: "arr", a: ["a=1", "f=3", "m=9"], bad: [0], idx: false, lab: "SSTable 1 (old a=1 is stale)" }, { t: "arr", a: ["a=2", "f=3", "k=1", "m=9", "q=8"], ok: [0, 1, 2, 3, 4], idx: false, lab: "after compaction" }] },
    { t: "LSM reads", k: "Engine 2", x: "A read checks the memtable, then SSTables from newest to oldest. A **Bloom filter** per file lets it skip files that cannot contain the key. Used by Cassandra, RocksDB, LevelDB.", hl: [14, 15, 16, 17], s: [{ t: "arr", a: ["a=2", "c=5"], idx: false, lab: "memtable: miss" }, { t: "arr", a: ["k=1", "q=8"], dim: [0, 1], idx: false, lab: "SSTable 2: Bloom filter says no" }, { t: "arr", a: ["b=7", "f=3", "m=9"], ok: [1], idx: false, lab: "SSTable 1: found f" }], st: [["Write", "sequential, fast", "ok"], ["Read", "several files", "warn"]] },
    { t: "Recap", k: "Recap", x: "| | B-tree | LSM tree |\n|---|---|---|\n| Writes | in place, random | append, sequential |\n| Reads | one tree walk | memtable + files |\n| Best for | read-heavy, transactions | write-heavy, time series |", n: ["say", "\"This is write-heavy event data, so an LSM-based store like Cassandra suits it.\""], s: { t: "bars", a: [9, 4, 5, 9], labs: ["B read", "B write", "LSM read", "LSM write"], ok: [0, 3], lab: "relative speed" } },
  ]);
  const P = (o) => ["p", "db", "primary", 4.2, 2, o], R1 = (o) => ["r1", "db", "replica 1", 6.6, .6, o], R2 = (o) => ["r2", "db", "replica 2", 6.6, 3.4, o];
  G("sd", GD, "replication", "Replication", "Keep copies of the data on several machines.", { mins: 7, level: "Intermediate",
    learn: ["Primary and replicas", "Replication lag", "Sync versus async, and failover"],
    code: `
def write(sql, *args):
    primary.execute(sql, *args)            # all writes go to the primary

def read(sql, *args, fresh=False):
    node = primary if fresh else random.choice(replicas)
    return node.execute(sql, *args)

# read-your-writes: after a user edits their profile,
# read it from the primary for the next few seconds
profile = read("SELECT ... WHERE id=%s", uid, fresh=recently_wrote(uid))` }, [
    { t: "One database", k: "Problem", x: "A single database is a single point of failure, and every read competes with every write on one machine.", s: { t: "sys", n: [U, APP(), ["p", "db", "database", 5.4, 2, { load: 95 }]], e: [["u", "app", { bi: 1 }], ["app", "p", { bi: 1 }]], f: [["app", "p", "req"], ["app", "p", "write"]] }, st: [["DB load", "95%", "bad"], ["Copies of data", "1", "bad"]] },
    { t: "Add replicas", k: "Fix", x: "The **primary** accepts all writes and streams its change log to **replicas**, which apply the same changes. Reads can go to any replica.", hl: [1, 2, 4, 5, 6], ch: ["+ 2 read replicas"], s: { t: "sys", n: [U, APP(), P({ load: 35 }), R1({ load: 40 }), R2({ load: 40 })], e: [["u", "app", { bi: 1 }], ["app", "p"], ["p", "r1", { dash: 1 }], ["p", "r2", { dash: 1 }]], f: [["app", "p", "write"], ["p", "r1", "rep"], ["p", "r2", "rep"]] }, st: [["Write nodes", "1"], ["Read capacity", "×3", "ok"], ["Copies of data", "3", "ok"]] },
    { t: "Lag", k: "Catch", x: "Replication is usually **asynchronous**: the primary confirms the write before replicas have it. For a moment a replica returns old data. A user saves their profile, reloads, and sees the old one.", n: ["watch", "Replicas are eventually consistent. Anything that must be current has to be read from the primary."], s: { t: "sys", n: [U, APP(), P({ badge: "name = Ann B." }), R1({ badge: "name = Ann" }), R2({ badge: "name = Ann B." })], e: [["u", "app", { bi: 1 }], ["app", "p"], ["app", "r1", { bad: 1 }], ["p", "r1", { dash: 1 }], ["p", "r2", { dash: 1 }]], f: [["app", "r1", "req"], ["r1", "app", "bad"], ["p", "r1", "rep"]] }, st: [["Replication lag", "800 ms", "warn"]] },
    { t: "Read your own writes", k: "Fix", x: "Route a user's reads to the primary for a short time after they write. Everyone else can keep reading from replicas.", hl: [8, 9, 10], s: { t: "sys", n: [U, APP(), P({ hi: 1, badge: "name = Ann B." }), R1(), R2()], e: [["u", "app", { bi: 1 }], ["app", "p", { bi: 1 }], ["p", "r1", { dash: 1 }], ["p", "r2", { dash: 1 }]], f: [["app", "p", "req"], ["p", "app", "res"]] } },
    { t: "Primary dies", k: "Failover", x: "If the primary fails, a replica is **promoted**. With async replication the last few writes may be lost. **Synchronous** replication waits for a replica before confirming: no loss, but slower writes.", ch: ["- Old primary", "~ Replica 1 promoted"], s: { t: "sys", n: [U, APP(), P({ down: 1 }), R1({ hi: 1, badge: "new primary" }), R2()], e: [["u", "app", { bi: 1 }], ["app", "p", { bad: 1 }], ["app", "r1"], ["r1", "r2", { dash: 1 }]], f: [["app", "r1", "write"], ["r1", "r2", "rep"]] }, st: [["Downtime", "≈ 30 s", "warn"], ["Data lost (async)", "last few ms", "warn"]] },
    { t: "Recap", k: "Recap", x: "Replication gives **availability** and **read scaling**. It does not scale writes: every node still applies every write. For that you need sharding. Other layouts: multi-leader (several primaries, conflict resolution needed) and leaderless quorums.", n: ["say", "\"One primary with two async replicas for reads; reads that need fresh data go to the primary.\""], s: { t: "sys", n: [U, APP(), P(), R1(), R2()], e: [["u", "app", { bi: 1 }], ["app", "p"], ["app", "r1"], ["app", "r2"], ["p", "r1", { dash: 1 }], ["p", "r2", { dash: 1 }]], f: [["app", "p", "write"], ["app", "r1", "req"], ["app", "r2", "req"]] } },
  ]);
  const SH = (a, b, c) => [U, APP(), ["s0", "db", "shard 0", 5.6, .2, a], ["s1", "db", "shard 1", 5.6, 2, b], ["s2", "db", "shard 2", 5.6, 3.8, c]];
  const SE = [["u", "app", { bi: 1 }], ["app", "s0"], ["app", "s1"], ["app", "s2"]];
  G("sd", GD, "sharding", "Sharding", "Split one big dataset across several databases, each holding a slice.", { mins: 7, level: "Intermediate",
    learn: ["Choosing a shard key", "Hash versus range sharding", "Hot shards and cross-shard queries"],
    code: `
SHARDS = [db0, db1, db2]

def shard_for(user_id):
    return SHARDS[hash(user_id) % len(SHARDS)]

def get_orders(user_id):
    return shard_for(user_id).query(
        "SELECT * FROM orders WHERE user_id = %s", user_id)

def count_all_orders():                  # scatter-gather: touches every shard
    return sum(s.query("SELECT count(*) FROM orders") for s in SHARDS)` }, [
    { t: "Too big for one", k: "Problem", x: "Replicas help reads, but every write still goes to one primary and the whole dataset must fit on one disk. At some size that stops working.", s: { t: "sys", n: [U, APP(), ["p", "db", "primary", 5.4, 2, { load: 100, badge: "4 TB · 20k writes/s" }]], e: [["u", "app", { bi: 1 }], ["app", "p", { bi: 1 }]], f: [["app", "p", "write"], ["app", "p", "bad"]] }, st: [["Write load", "100%", "bad"]] },
    { t: "Split by key", k: "Fix", x: "Pick a **shard key** (here `user_id`). A function of the key decides which database holds the row. Each shard has a third of the data and a third of the writes.", hl: [1, 3, 4], ch: ["+ 3 shards, routed by hash(user_id)"], s: { t: "sys", n: SH({ load: 35 }, { load: 35 }, { load: 35 }), e: SE, f: [["app", "s0", "write"], ["app", "s1", "write"], ["app", "s2", "write"]] }, st: [["Write load per shard", "35%", "ok"]] },
    { t: "Single-shard queries", k: "Good", x: "A query that includes the shard key goes to exactly one shard: as fast as before. Design the key so that the **most common query** is like this.", hl: [6, 7, 8], s: { t: "sys", n: SH({}, { hi: 1, badge: "user 42" }, {}), e: SE, f: [["app", "s1", "req"], ["s1", "app", "res"]] } },
    { t: "Cross-shard queries", k: "Cost", x: "A query without the key must ask **every** shard and merge the results. Joins and transactions across shards are slow and complicated.", hl: [10, 11], n: ["watch", "Sharding trades away easy joins, global transactions and simple operations. Do it last, not first."], s: { t: "sys", n: SH({}, {}, {}), e: SE, f: [["app", "s0", "req"], ["app", "s1", "req"], ["app", "s2", "req"]] }, st: [["Shards touched", "all 3", "warn"]] },
    { t: "Hot shards", k: "Risk", x: "A bad key piles load on one shard: sharding by country puts most users in one place; a celebrity's id gets most of the traffic. **Range** sharding keeps ranges scannable but skews easily; **hash** sharding spreads evenly but loses range scans.", s: { t: "sys", n: SH({ load: 15 }, { load: 100, badge: "hot key" }, { load: 15 }), e: SE, f: [["app", "s1", "write"], ["app", "s1", "bad"]] }, st: [["Shard 1 load", "100%", "bad"], ["Others", "15%"]] },
    { t: "Recap", k: "Recap", x: "Choose a key with **many distinct values**, **even traffic**, and that appears in most queries. `hash % N` reshuffles almost everything when N changes; the next lesson, consistent hashing, fixes that.", n: ["say", "\"I would shard by user_id: user data stays together and the main queries hit a single shard.\""], s: { t: "sys", n: SH({ load: 35 }, { load: 35 }, { load: 35 }), e: SE, f: [["app", "s0", "req"], ["app", "s2", "write"]] } },
  ]);
  const ring = (nodes, extra) => { const n = {}, e = []; const pos = { 0: [2, 0], 1: [3.4, .6], 2: [4, 2], 3: [3.4, 3.4], 4: [2, 4], 5: [.6, 3.4], 6: [0, 2], 7: [.6, .6] }; nodes.forEach(([id, slot]) => (n[id] = pos[slot])); const ids = nodes.slice().sort((a, b) => a[1] - b[1]).map((x) => x[0]); ids.forEach((id, i) => e.push([id, ids[(i + 1) % ids.length]])); return Object.assign({ t: "graph", n, e }, extra); };
  G("sd", GD, "consistent-hashing", "Consistent hashing", "Add or remove a server and move only a small share of the keys.", { mins: 7, level: "Intermediate",
    learn: ["Why hash % N reshuffles everything", "The hash ring", "Virtual nodes"],
    code: `
import bisect, hashlib

def h(s):
    return int(hashlib.md5(s.encode()).hexdigest(), 16)

class Ring:
    def __init__(self, nodes, vnodes=100):
        self.ring = sorted((h(f"{n}#{i}"), n) for n in nodes for i in range(vnodes))
        self.points = [p for p, _ in self.ring]

    def node_for(self, key):
        i = bisect.bisect(self.points, h(key)) % len(self.ring)   # next point clockwise
        return self.ring[i][1]` }, [
    { t: "Modulo breaks", k: "Problem", x: "With `hash(key) % 3`, going from 3 servers to 4 changes the answer for about **three quarters** of all keys. Every cache misses at once; every shard must move data.", s: [{ t: "arr", a: [0, 1, 2, 0, 1, 2, 0, 1], lab: "key hash 0..7 → server, with % 3" }, { t: "arr", a: [0, 1, 2, 3, 0, 1, 2, 3], lab: "with % 4", bad: [3, 4, 5, 6, 7] }], st: [["Keys that move", "≈ 75%", "bad"]] },
    { t: "A ring", k: "Idea", x: "Imagine the hash values arranged in a circle. Hash each **server** onto the circle too. A key belongs to the first server found walking **clockwise** from the key's position.", hl: [11, 12, 13], s: ring([["A", 0], ["k1", 1], ["B", 3], ["k2", 4], ["C", 6]], { ok: ["A", "B", "C"], hi: ["k1", "k2"], eh: [["k1", "B"], ["k2", "C"]], say: "k1 → B · k2 → C" }) },
    { t: "Add a server", k: "Change", x: "Server D joins between B and C. Only the keys in the arc just before D change owner: they move from C to D. Everything else stays put.", ch: ["+ Server D", "~ k2 moves C → D"], s: ring([["A", 0], ["k1", 1], ["B", 3], ["k2", 4], ["D", 5], ["C", 6]], { ok: ["A", "B", "C"], hi: ["D", "k2"], eh: [["k2", "D"]], say: "only k2 moves" }), st: [["Keys that move", "≈ 1/N", "ok"]] },
    { t: "Remove a server", k: "Change", x: "If B fails, only B's keys move, to the next server clockwise. The others are untouched.", ch: ["- Server B", "~ k1 moves B → D"], s: ring([["A", 0], ["k1", 1], ["k2", 4], ["D", 5], ["C", 6]], { ok: ["A", "C", "D"], hi: ["k1"], eh: [["k1", "k2"], ["k2", "D"]], say: "k1 → D" }) },
    { t: "Virtual nodes", k: "Refine", x: "With few servers the arcs are uneven, so one server may own half the ring. Place each server at **many** points (say 100 hashes each). The load evens out, and a removed server's keys spread over all the others.", hl: [7, 8, 9], s: ring([["A1", 0], ["B1", 1], ["C1", 2], ["A2", 3], ["C2", 4], ["B2", 5], ["A3", 6], ["B3", 7]], { ok: ["A1", "A2", "A3"], hi: ["B1", "B2", "B3"], say: "each server appears 3 times" }) },
    { t: "Recap", k: "Recap", x: "Consistent hashing moves about **1/N** of the keys when a node joins or leaves. It is used by distributed caches, Cassandra, DynamoDB and some load balancers.", n: ["say", "\"I would place cache nodes on a consistent hash ring with virtual nodes, so losing one only remaps its share of keys.\""], st: [["hash % N", "≈ all keys move", "bad"], ["Ring", "≈ 1/N move", "ok"]], s: ring([["A", 0], ["B", 3], ["D", 5], ["C", 6]], { ok: ["A", "B", "C", "D"] }) },
  ]);
  G("sd", GD, "unique-ids", "Unique IDs", "Generating ids on many machines with no collisions and no central counter.", { mins: 6, level: "Intermediate",
    learn: ["Why auto-increment stops working", "UUIDs", "Snowflake-style ids"],
    code: `
import time, uuid

uuid.uuid4()          # 122 random bits: unique, but unordered and 36 chars

EPOCH = 1_700_000_000_000
class Snowflake:
    def __init__(self, machine_id):
        self.machine, self.seq, self.last = machine_id, 0, -1

    def next_id(self):
        now = int(time.time() * 1000)
        self.seq = (self.seq + 1) & 4095 if now == self.last else 0
        self.last = now
        return (now - EPOCH) << 22 | self.machine << 12 | self.seq` }, [
    { t: "One counter", k: "Problem", x: "A single database can hand out 1, 2, 3… With several shards each counting on its own, two rows get the same id. A shared counter service would be a bottleneck and a single point of failure.", s: { t: "sys", n: [["a", "server", "App", 1.5, 2], ["s0", "db", "shard 0", 5, .6, { badge: "id 1001" }], ["s1", "db", "shard 1", 5, 3.4, { badge: "id 1001" }]], e: [["a", "s0"], ["a", "s1"]], f: [["a", "s0", "write"], ["a", "s1", "bad"]] }, st: [["Collision", "yes", "bad"]] },
    { t: "UUID", k: "Option 1", x: "Generate 122 random bits anywhere. Collisions are practically impossible and no coordination is needed. Downsides: 128 bits, and **random order**, which scatters inserts across a B-tree index and hides creation time.", hl: [3], s: { t: "arr", a: ["f47ac10b", "58cc", "4372", "a567", "0e02b2c3d479"], idx: false, lab: "uuid4" }, st: [["Coordination", "none", "ok"], ["Sortable by time", "no", "warn"], ["Size", "128 bits", "warn"]] },
    { t: "Snowflake", k: "Option 2", x: "Pack three fields into 64 bits: a **millisecond timestamp**, a **machine id**, and a **sequence number** that counts within the same millisecond.", hl: [10, 11, 12, 13, 14], s: { t: "arr", a: ["timestamp · 41 bits", "machine · 10", "seq · 12"], hi: [0], ok: [1], idx: false, lab: "one 64-bit id" }, st: [["Per machine", "4,096 ids/ms", "ok"], ["Machines", "1,024"]] },
    { t: "Why it works", k: "Reasoning", x: "Two machines never clash (different machine id). One machine never clashes with itself (different timestamp or sequence). And since the timestamp is the high bits, ids **sort by creation time**.", s: { t: "sys", n: [["a", "server", "App 1", 1.5, .6, { badge: "…0001·000" }], ["b", "server", "App 2", 1.5, 3.4, { badge: "…0002·000" }], ["s", "db", "database", 5.5, 2]], e: [["a", "s"], ["b", "s"]], f: [["a", "s", "write"], ["b", "s", "write"]] }, st: [["Collision", "no", "ok"], ["Sortable by time", "yes", "ok"]] },
    { t: "Recap", k: "Recap", x: "| | Auto-increment | UUID v4 | Snowflake |\n|---|---|---|---|\n| Works across machines | no | yes | yes |\n| Ordered by time | yes | no | roughly |\n| Size | 64 bits | 128 | 64 |\n\nWatch out: clocks can jump backwards, so a generator must refuse to issue ids until time catches up. Sequential ids also leak how many records you have.", n: ["say", "\"IDs come from a Snowflake-style generator in each app server: 64-bit, time-ordered, no coordination.\""], s: { t: "arr", a: ["timestamp · 41 bits", "machine · 10", "seq · 12"], ok: [0, 1, 2], idx: false } },
  ]);
  const N3 = (a, b, c) => [["c", "client", "Client", 0, 2], ["n1", "db", "node 1", 6, 2, a], ["n2", "db", "node 2", 3.2, .2, b], ["n3", "db", "node 3", 3.2, 3.8, c]];
  G("sd", GD, "cap", "CAP theorem", "When the network splits, choose: answer with possibly stale data, or refuse.", { mins: 7, level: "Intermediate",
    learn: ["Consistency, availability, partition tolerance", "CP versus AP behaviour", "Quorums: R + W > N"],
    code: `
N, W, R = 3, 2, 2          # replicas, write quorum, read quorum

def put(key, value, version):
    acks = sum(node.put(key, value, version) for node in replicas)
    if acks < W:
        raise Unavailable()            # CP choice: refuse

def get(key):
    replies = [node.get(key) for node in reachable(replicas)]
    if len(replies) < R:
        raise Unavailable()
    return max(replies, key=lambda r: r.version)   # newest wins

assert R + W > N           # read set always overlaps the write set` }, [
    { t: "Three properties", k: "Terms", x: "**Consistency**: every read sees the latest write. **Availability**: every request gets an answer. **Partition tolerance**: the system keeps working when the network between nodes breaks.", s: { t: "sys", n: N3({ badge: "x = 1" }, { badge: "x = 1" }, { badge: "x = 1" }), e: [["c", "n1", { bi: 1 }], ["n1", "n2", { dash: 1 }], ["n1", "n3", { dash: 1 }]], f: [["c", "n1", "write"], ["n1", "n2", "rep"], ["n1", "n3", "rep"]] } },
    { t: "The network splits", k: "Partition", x: "Node 3 is cut off. A client writes `x = 2` to the majority side. Node 3 cannot hear about it. Partitions **will** happen, so the real choice is what to do during one.", s: { t: "sys", n: N3({ badge: "x = 2" }, { badge: "x = 2" }, { badge: "x = 1", dim: 1 }), e: [["c", "n1", { bi: 1 }], ["n1", "n2", { dash: 1 }], ["n1", "n3", { bad: 1 }]], f: [["c", "n1", "write"], ["n1", "n2", "rep"], ["n1", "n3", "bad"]] }, st: [["Partition", "node 3 isolated", "bad"]] },
    { t: "Choose availability (AP)", k: "Option", x: "Node 3 keeps answering with what it has: `x = 1`. Users get a response, but it is stale. The nodes reconcile when the network heals.", s: { t: "sys", n: [["c", "client", "Client", 3.4, 3.6], ["n1", "db", "node 1", 1, 1, { badge: "x = 2" }], ["n3", "db", "node 3", 6, 1, { badge: "x = 1", hi: 1 }]], e: [["n1", "n3", { bad: 1 }], ["c", "n3", { bi: 1 }]], f: [["c", "n3", "req"], ["n3", "c", "res"]] }, st: [["Answered", "yes", "ok"], ["Correct", "stale", "warn"]] },
    { t: "Choose consistency (CP)", k: "Option", x: "Node 3 knows it cannot reach a majority, so it **refuses**. No wrong answers, but some users get errors until the partition heals.", hl: [5, 6, 10, 11], s: { t: "sys", n: [["c", "client", "Client", 3.4, 3.6], ["n1", "db", "node 1", 1, 1, { badge: "x = 2" }], ["n3", "db", "node 3", 6, 1, { badge: "refusing", down: 1 }]], e: [["n1", "n3", { bad: 1 }], ["c", "n3", { bad: 1 }]], f: [["c", "n3", "bad"]] }, st: [["Answered", "error", "bad"], ["Correct", "always", "ok"]] },
    { t: "Quorums", k: "Tuning", x: "With N copies, require W acknowledgements for a write and R replies for a read. If **R + W > N**, every read overlaps the latest write. N = 3, W = 2, R = 2 survives one node down.", hl: [1, 14], s: { t: "sys", n: N3({ badge: "v2", hi: 1 }, { badge: "v2", hi: 1 }, { badge: "v1" }), e: [["c", "n1", { bi: 1 }], ["c", "n2", { bi: 1 }], ["c", "n3", { dash: 1 }]], f: [["c", "n1", "req"], ["c", "n2", "req"], ["n1", "c", "res"]] }, st: [["N / W / R", "3 / 2 / 2"], ["Overlap", "yes", "ok"]] },
    { t: "Recap", k: "Recap", x: "Pick per feature: **CP** for money, inventory, locks, usernames. **AP** for feeds, likes, carts, presence. Even without partitions there is a trade between latency and consistency (PACELC).", n: ["say", "\"For the balance I need consistency, so writes go through a quorum. For the like count, eventual consistency is fine.\""], s: { t: "bars", a: [9, 9, 3, 3], labs: ["bank", "stock", "likes", "feed"], ok: [0, 1], hi: [2, 3], lab: "how much consistency matters" } },
  ]);
  const RN = (a, b, c) => [["n1", "server", "node 1", 1, 2, a], ["n2", "server", "node 2", 4, .4, b], ["n3", "server", "node 3", 4, 3.6, c]];
  G("sd", GD, "consensus", "Consensus", "Getting several machines to agree on one sequence of events, even when some fail.", { mins: 7, level: "Advanced",
    learn: ["Leader election by majority vote", "Log replication and commit", "Why odd numbers of nodes"],
    code: `
class Node:
    def on_timeout(self):                 # heard nothing from a leader
        self.term += 1
        votes = 1 + sum(p.request_vote(self.term, len(self.log)) for p in peers)
        if votes > (len(peers) + 1) // 2:
            self.role = "leader"

    def append(self, entry):              # leader only
        self.log.append((self.term, entry))
        acks = 1 + sum(p.append_entries(self.term, self.log) for p in peers)
        if acks > (len(peers) + 1) // 2:
            self.commit_index = len(self.log)     # safe: a majority has it` }, [
    { t: "The problem", k: "Why", x: "Three nodes must agree on things like \"who is the primary?\" or \"what is the order of writes?\". Messages are delayed or lost and any node can crash. Without agreement you get **split brain**: two leaders accepting conflicting writes.", s: { t: "sys", n: RN({ badge: "I am leader" }, { badge: "I am leader" }, {}), e: [["n1", "n2", { bad: 1 }], ["n1", "n3"], ["n2", "n3"]], f: [["n1", "n3", "write"], ["n2", "n3", "bad"]] }, st: [["Leaders", "2", "bad"]] },
    { t: "Election", k: "Raft", x: "Each node waits a random time for a heartbeat. The first to time out becomes a **candidate**, raises the **term** number and asks for votes. Each node votes once per term. A **majority** wins.", hl: [2, 3, 4, 5, 6], s: { t: "sys", n: RN({ badge: "candidate · term 2", hi: 1 }, { badge: "vote ✓" }, { badge: "vote ✓" }), e: [["n1", "n2", { bi: 1 }], ["n1", "n3", { bi: 1 }], ["n2", "n3"]], f: [["n1", "n2", "req"], ["n1", "n3", "req"], ["n2", "n1", "res"], ["n3", "n1", "res"]] }, st: [["Votes", "3 of 3", "ok"], ["Leaders", "1", "ok"]] },
    { t: "Replicate the log", k: "Raft", x: "Clients send writes to the leader. It appends the entry to its log and sends it to the followers.", hl: [8, 9, 10], s: { t: "sys", n: [["c", "client", "Client", 0, 2], ["n1", "server", "leader", 2.6, 2, { hi: 1, badge: "log: a b c" }], ["n2", "server", "node 2", 5.6, .4, { badge: "log: a b c" }], ["n3", "server", "node 3", 5.6, 3.6, { badge: "log: a b" }]], e: [["c", "n1", { bi: 1 }], ["n1", "n2"], ["n1", "n3"]], f: [["c", "n1", "write"], ["n1", "n2", "rep"], ["n1", "n3", "rep"]] } },
    { t: "Commit on majority", k: "Raft", x: "Once a **majority** has stored the entry, the leader marks it committed and replies to the client. A committed entry survives any single failure, because any future majority includes a node that has it.", hl: [11, 12], n: ["key", "Two majorities always share at least one node. That overlap is the whole trick."], s: { t: "sys", n: [["c", "client", "Client", 0, 2], ["n1", "server", "leader", 2.6, 2, { badge: "c committed" }], ["n2", "server", "node 2", 5.6, .4, { badge: "ack" }], ["n3", "server", "node 3", 5.6, 3.6, { down: 1 }]], e: [["c", "n1", { bi: 1 }], ["n1", "n2", { bi: 1 }], ["n1", "n3", { bad: 1 }]], f: [["n2", "n1", "res"], ["n1", "c", "res"]] }, st: [["Acks", "2 of 3", "ok"]] },
    { t: "Leader fails", k: "Recovery", x: "Followers stop hearing heartbeats, one times out and wins a new election. Only a node with an up-to-date log can win, so nothing committed is lost. The minority side of a partition can never elect anyone.", s: { t: "sys", n: RN({ down: 1 }, { hi: 1, badge: "leader · term 3" }, { badge: "follower" }), e: [["n1", "n2", { bad: 1 }], ["n1", "n3", { bad: 1 }], ["n2", "n3", { bi: 1 }]], f: [["n2", "n3", "hc"]] } },
    { t: "Recap", k: "Recap", x: "A cluster of **2f + 1** nodes tolerates f failures: 3 survive 1, 5 survive 2. Even counts add no tolerance. You rarely implement Raft or Paxos; you use etcd, ZooKeeper or Consul for leader election, locks and configuration.", n: ["say", "\"Leader election goes through a consensus store like etcd, so there is never more than one primary.\""], st: [["3 nodes", "survive 1"], ["5 nodes", "survive 2"]], s: { t: "sys", n: RN({ hi: 1, badge: "leader" }, {}, {}), e: [["n1", "n2", { bi: 1 }], ["n1", "n3", { bi: 1 }]], f: [["n1", "n2", "hc"], ["n1", "n3", "hc"]] } },
  ]);
  G("sd", GD, "transactions", "Transactions", "A group of changes that either all happen or none do.", { mins: 7, level: "Intermediate",
    learn: ["ACID", "What goes wrong without isolation", "Isolation levels and locks"],
    code: `
def transfer(conn, src, dst, amount):
    with conn:                              # BEGIN ... COMMIT, or ROLLBACK on error
        cur = conn.cursor()
        cur.execute("SELECT balance FROM accounts WHERE id=%s FOR UPDATE", (src,))
        if cur.fetchone()[0] < amount:
            raise ValueError("insufficient funds")
        cur.execute("UPDATE accounts SET balance = balance - %s WHERE id=%s", (amount, src))
        cur.execute("UPDATE accounts SET balance = balance + %s WHERE id=%s", (amount, dst))` }, [
    { t: "Half a transfer", k: "Problem", x: "Move 100 from A to B: subtract from A, then add to B. The server crashes between the two statements. A has lost 100 and B never received it.", s: { t: "grid", g: [["A", 400], ["B", 200]], cl: ["account", "balance"], c: { "0,1": "bad" }, say: "100 vanished" }, st: [["Total money", "600, was 700", "bad"]] },
    { t: "Atomic", k: "A", x: "Wrap both in a **transaction**. If anything fails before `COMMIT`, the database rolls back every change. It is all or nothing.", hl: [2, 7, 8], s: { t: "grid", g: [["A", 500], ["B", 200]], cl: ["account", "balance"], c: { "0,1": "ok", "1,1": "ok" }, say: "rolled back" }, st: [["Total money", "700", "ok"]] },
    { t: "Two at once", k: "Problem", x: "Two withdrawals of 400 run together on a balance of 500. Both read 500, both decide there is enough, both subtract. The account ends at −300. This is a **lost update / race**.", s: { t: "sys", n: [["t1", "svc", "Txn 1", 1, .6, { badge: "read 500" }], ["t2", "svc", "Txn 2", 1, 3.4, { badge: "read 500" }], ["db", "db", "balance", 5, 2, { badge: "−300" }]], e: [["t1", "db"], ["t2", "db"]], f: [["t1", "db", "write"], ["t2", "db", "bad"]] } },
    { t: "Isolated", k: "I", x: "`SELECT … FOR UPDATE` locks the row. The second transaction waits, then reads 100 and is refused. The result is the same as if they had run one after the other.", hl: [4, 5, 6], s: { t: "sys", n: [["t1", "svc", "Txn 1", 1, .6, { badge: "holds lock", hi: 1 }], ["t2", "svc", "Txn 2", 1, 3.4, { badge: "waiting" }], ["db", "db", "balance", 5, 2, { badge: "100" }]], e: [["t1", "db", { hi: 1 }], ["t2", "db", { dash: 1 }]], f: [["t1", "db", "write"]] } },
    { t: "Isolation levels", k: "Levels", x: "| Level | Prevents |\n|---|---|\n| Read committed | reading uncommitted data |\n| Repeatable read | values changing between two reads |\n| Serializable | every anomaly, at the cost of speed |\n\nStricter levels mean more waiting or more retries. An alternative to locks is **optimistic** control: add a `version` column and update only if it has not changed.", s: { t: "bars", a: [9, 6, 3], labs: ["committed", "repeatable", "serializable"], lab: "throughput", ok: [0], hi: [2] } },
    { t: "Recap", k: "Recap", x: "**A**tomic: all or nothing. **C**onsistent: rules always hold. **I**solated: concurrent transactions do not interfere. **D**urable: once committed, it survives a crash. Keep transactions short, and never hold one open across a network call.", n: ["say", "\"The balance check and both updates run in one transaction with a row lock, so concurrent transfers cannot overdraw.\""], s: { t: "grid", g: [["A", 400], ["B", 300]], cl: ["account", "balance"], c: { "0,1": "ok", "1,1": "ok" } } },
  ]);
  G("sd", GD, "files-media", "Files and media", "Keep big files out of the database: object storage, direct uploads, a CDN in front.", { mins: 6, level: "Beginner",
    learn: ["Object storage", "Presigned uploads", "Processing and delivery"],
    code: `
def start_upload(user_id, filename):
    key = f"uploads/{user_id}/{uuid4()}/{filename}"
    url = s3.generate_presigned_url(
        "put_object", Params={"Bucket": "media", "Key": key}, ExpiresIn=300)
    db.insert("files", user_id=user_id, key=key, status="pending")
    return url                       # the browser PUTs the bytes straight to storage

def on_uploaded(event):              # storage notifies us
    queue.send({"job": "make_thumbnails", "key": event.key})` }, [
    { t: "Files in the database", k: "Problem", x: "Storing photos and videos as rows makes the database huge, backups slow, and every download ties up an app server and a database connection.", s: { t: "sys", n: [["u", "users", "users", 0, 2], ["app", "server", "App", 2.6, 2, { load: 90 }], ["db", "db", "database", 5.6, 2, { load: 95, badge: "2 TB of photos" }]], e: [["u", "app", { bi: 1 }], ["app", "db", { bi: 1 }]], f: [["u", "app", "write"], ["app", "db", "write"]] }, st: [["DB size", "2 TB", "bad"]] },
    { t: "Object storage", k: "Fix", x: "Put the bytes in an **object store** (S3-style): a huge key → file service that is cheap, durable and effectively unlimited. The database keeps only the **metadata**: owner, key, size, status.", ch: ["+ Object storage for bytes", "~ Database stores metadata only"], s: { t: "sys", n: [["u", "users", "users", 0, 2], ["app", "server", "App", 2.6, 2], ["db", "db", "metadata", 5.6, .6], ["s", "store", "object store", 5.6, 3.4, { hi: 1 }]], e: [["u", "app", { bi: 1 }], ["app", "db"], ["app", "s"]], f: [["app", "db", "write"], ["app", "s", "write"]] }, st: [["DB size", "3 GB", "ok"]] },
    { t: "Upload directly", k: "Refine", x: "Do not pipe a 2 GB video through your servers. The app hands the browser a short-lived **presigned URL**, and the browser uploads straight to storage.", hl: [1, 2, 3, 4, 5, 6], s: { t: "sys", n: [["u", "users", "users", 0, 2], ["app", "server", "App", 3, .4], ["s", "store", "object store", 5.6, 3.2]], e: [["u", "app", { bi: 1, lab: "1. get URL" }], ["u", "s", { lab: "2. PUT bytes", hi: 1 }]], f: [["u", "app", "req"], ["app", "u", "res"], ["u", "s", "write"]] }, st: [["App bandwidth", "≈ 0", "ok"]] },
    { t: "Process in the background", k: "Pipeline", x: "Storage emits an event when the upload finishes. A queue feeds **workers** that make thumbnails, transcode video to several qualities and scan for malware. The upload itself returned long ago.", hl: [8, 9], s: { t: "sys", n: [["s", "store", "object store", .6, 2], ["q", "queue", "Queue", 3, 2], ["w", "worker", "Workers", 5.4, 2], ["s2", "store", "thumbnails", 7, 3.6]], e: [["s", "q"], ["q", "w"], ["w", "s2"]], f: [["s", "q", "ev"], ["q", "w", "ev"], ["w", "s2", "write"]] } },
    { t: "Deliver through a CDN", k: "Read path", x: "Viewers fetch media from a CDN whose origin is the object store. Private files use **signed URLs** that expire.", s: { t: "sys", n: [["u", "users", "viewers", 0, 2], ["c", "cdn", "CDN", 3, 2], ["s", "store", "object store", 6, 2]], e: [["u", "c", { bi: 1 }], ["c", "s", { dash: 1 }]], f: [["u", "c", "req"], ["c", "u", "res"]] } },
    { t: "Recap", k: "Recap", x: "Bytes in object storage, metadata in the database, uploads direct with presigned URLs, heavy work in background workers, delivery through a CDN. Large uploads are split into **chunks** so a dropped connection resumes instead of restarting.", n: ["say", "\"The client uploads directly to object storage with a presigned URL; we only store the metadata row.\""], s: { t: "sys", n: [["u", "users", "users", 0, 2], ["app", "server", "App", 2.4, .4], ["db", "db", "metadata", 5, .4], ["s", "store", "object store", 5, 3.4], ["c", "cdn", "CDN", 2.4, 3.4]], e: [["u", "app", { bi: 1 }], ["app", "db"], ["u", "c", { bi: 1 }], ["c", "s", { dash: 1 }]], f: [["u", "app", "req"], ["u", "c", "req"], ["c", "u", "res"]] } },
  ]);
})();
