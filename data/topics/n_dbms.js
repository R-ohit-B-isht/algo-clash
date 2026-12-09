T("Databases & SQL", "db-relational-model", "The relational model, ER design and keys", "reference", `
A relational database stores facts as rows in tables and lets you ask questions without saying how to find the answer.

## Why tables
Before relational databases, programs followed pointers between records; changing the layout broke every program. The relational model separates **what** you ask (SQL) from **how** it is stored (files, indexes), so storage can change without touching queries. This is called *data independence*.

## Vocabulary
| Term | Meaning |
| --- | --- |
| Relation | a table |
| Tuple | a row |
| Attribute | a column |
| Domain | the allowed values of a column |
| Schema | the table definitions |
| Instance | the rows at this moment |

## Keys
- **Super key**: any set of columns that identifies a row.
- **Candidate key**: a super key with nothing spare (remove any column and it stops identifying).
- **Primary key**: the candidate key you chose. Unique and not null.
- **Alternate key**: the candidate keys you did not choose.
- **Composite key**: a key of several columns.
- **Foreign key**: columns that must match a key in another table (or be null). This is **referential integrity**.
- **Surrogate key**: a made-up id (auto-increment, UUID) used instead of a natural key such as an email, because natural values change.

When a referenced row is deleted, the foreign key says what happens: \`RESTRICT\` (refuse), \`CASCADE\` (delete the children too), \`SET NULL\`.

## ER modelling
Draw **entities** (things: Student, Course), their **attributes**, and **relationships** (Student *enrols in* Course) with a **cardinality**.

| Relationship | Turn it into |
| --- | --- |
| One-to-one | a foreign key with a unique constraint on either side, or one merged table |
| One-to-many | a foreign key on the "many" side (each order row holds its customer id) |
| Many-to-many | a **junction table** holding both keys (enrolment: student id, course id, grade) |
| Multi-valued attribute (several phone numbers) | its own table |
| Weak entity (order line, which has no meaning without its order) | a table whose key includes the owner's key |

## Constraints
\`PRIMARY KEY\`, \`FOREIGN KEY\`, \`UNIQUE\`, \`NOT NULL\`, \`CHECK (price >= 0)\`, \`DEFAULT\`. A constraint in the database protects the data from every program, including the buggy ones.

## Relational algebra: what SQL turns into
| Operator | Symbol | SQL |
| --- | --- | --- |
| Selection | σ | \`WHERE\` |
| Projection | π | the column list |
| Join | ⋈ | \`JOIN … ON\` |
| Union, difference, intersection | ∪ − ∩ | \`UNION\`, \`EXCEPT\`, \`INTERSECT\` |
| Cartesian product | × | \`CROSS JOIN\` |
| Rename | ρ | \`AS\` |
| Grouping | γ | \`GROUP BY\` |

The database's planner rewrites your query as a tree of these and rearranges it (for example, filtering before joining) because the algebra guarantees the same answer.

## NULL
\`NULL\` means "unknown". Any comparison with it is unknown, not true or false, so \`WHERE x = NULL\` matches nothing; use \`IS NULL\`. \`COUNT(col)\` skips nulls, \`COUNT(*)\` does not. \`NOT IN (subquery)\` returns nothing if the subquery contains a null; prefer \`NOT EXISTS\`.

\`\`\`py
# Tables as lists of dicts; the three core operators in a few lines each.
students = [{"sid": 1, "name": "Asha"}, {"sid": 2, "name": "Ravi"}, {"sid": 3, "name": "Meera"}]
enrol = [{"sid": 1, "course": "DB"}, {"sid": 1, "course": "OS"}, {"sid": 2, "course": "DB"}]

select = lambda rows, pred: [r for r in rows if pred(r)]
project = lambda rows, cols: [{c: r[c] for c in cols} for r in rows]
def join(left, right, key):
    index = {}
    for r in right:
        index.setdefault(r[key], []).append(r)
    return [{**l, **r} for l in left for r in index.get(l[key], [])]

db = select(join(students, enrol, "sid"), lambda r: r["course"] == "DB")
print(project(db, ["name"]))

def violates_fk(child, parent, key):
    keys = {p[key] for p in parent}
    return [c for c in child if c[key] not in keys]

print(violates_fk(enrol + [{"sid": 9, "course": "CN"}], students, "sid"))
\`\`\``);

T("Databases & SQL", "db-normalisation-worked", "Normalisation worked step by step", "reference", `
Normalisation removes repeated facts so that each fact is stored once. Repetition is what causes the three **anomalies**.

Start with one wide table of orders:

| order_id | customer | cust_city | product | price | qty |
| --- | --- | --- | --- | --- | --- |
| 1 | Asha | Pune | Pen | 10 | 3 |
| 1 | Asha | Pune | Book | 200 | 1 |
| 2 | Ravi | Delhi | Pen | 10 | 5 |

- **Update anomaly**: Asha moves; you must change several rows and may miss one.
- **Insert anomaly**: you cannot record a new product until someone orders it.
- **Delete anomaly**: delete order 2 and you lose Ravi's city.

## Functional dependencies
\`X → Y\` means: rows that agree on X always agree on Y. Here: \`order_id → customer\`, \`customer → cust_city\`, \`product → price\`, \`(order_id, product) → qty\`. The key is \`(order_id, product)\`.

## The normal forms
| Form | Rule | What breaks it here |
| --- | --- | --- |
| 1NF | every cell holds one value; no repeating groups | a cell like "Pen, Book" |
| 2NF | 1NF, and no non-key column depends on only **part** of the key | \`product → price\`, \`order_id → customer\` |
| 3NF | 2NF, and no non-key column depends on another non-key column | \`customer → cust_city\` |
| BCNF | for every dependency \`X → Y\`, X is a super key | rare leftovers when candidate keys overlap |

The usual memory aid: every non-key column depends on **the key** (1NF), **the whole key** (2NF), and **nothing but the key** (3NF).

## Decomposing
1. 2NF: split off what depends on part of the key. \`products(product, price)\`, \`orders(order_id, customer, cust_city)\`, \`lines(order_id, product, qty)\`.
2. 3NF: split off what depends on a non-key column. \`customers(customer, cust_city)\`, \`orders(order_id, customer)\`.

A good decomposition is **lossless** (joining the pieces gives back exactly the original rows; true when the shared columns are a key of one piece) and **dependency-preserving** (each dependency can be checked inside one table).

## Finding keys: attribute closure
The closure of a set of columns is everything they determine. Start with the set; repeatedly add \`Y\` for any \`X → Y\` whose \`X\` is already inside. A set is a super key when its closure is all columns.

## When to denormalise
Joins cost time. Read-heavy systems sometimes store a copy on purpose (the customer's name on each order, a running total) and accept the work of keeping it in step. Normalise first; denormalise with a measured reason.

\`\`\`py
def closure(attrs, fds):
    result = set(attrs)
    changed = True
    while changed:
        changed = False
        for left, right in fds:
            if set(left) <= result and not set(right) <= result:
                result |= set(right)
                changed = True
    return result

fds = [("O", "C"), ("C", "T"), ("P", "R"), ("OP", "Q")]   # O order, C customer, T city, P product, R price, Q qty
print(sorted(closure("O", fds)))
print(sorted(closure("OP", fds)), closure("OP", fds) == set("OCTPRQ"))

from itertools import combinations
def candidate_keys(all_attrs, fds):
    keys = []
    for size in range(1, len(all_attrs) + 1):
        for combo in combinations(sorted(all_attrs), size):
            if closure(combo, fds) == set(all_attrs) and not any(set(k) <= set(combo) for k in keys):
                keys.append(combo)
    return keys

print(candidate_keys("OCTPRQ", fds))
\`\`\``);

T("Databases & SQL", "db-indexes-internals", "Indexes inside: B+ trees, hash indexes, and when an index is used", "reference", `
Without an index, finding rows means reading the whole table. An index is a second, sorted structure that points to the rows.

## Why a B+ tree and not a binary tree
Data lives on disk in **pages** (4–16 KB), and reading a page is the expensive step. A binary tree with a million keys is 20 levels deep: 20 page reads. A B+ tree node fills a whole page and holds hundreds of keys, so its **fan-out** is in the hundreds. With fan-out 200, three levels reach 8 million rows and four levels reach 1.6 billion. The top levels stay in memory, so a lookup is usually one or two disk reads.

Structure:

- **Internal nodes** hold only keys and child pointers: signposts.
- **Leaf nodes** hold the keys with row pointers (or the rows themselves) and are **linked** left to right.
- All leaves are at the same depth; the tree is always balanced.
- Insert into a full node → **split** it and push the middle key up. Delete below half full → borrow from or merge with a neighbour.

Because the leaves are a sorted linked list, a B+ tree serves \`=\`, \`<\`, \`BETWEEN\`, \`ORDER BY\`, and prefix matches (\`LIKE 'abc%'\`). It cannot serve \`LIKE '%abc'\`.

## Other kinds
| Index | Good for | Not for |
| --- | --- | --- |
| Hash | exact match in O(1) | ranges, sorting |
| LSM tree (Cassandra, RocksDB) | very heavy writes: append to memory, flush sorted files, merge in the background | reads check several files (Bloom filters help) |
| Bitmap | columns with few distinct values, in analytics | frequent updates |
| Inverted | full-text search: word → list of documents | |
| R-tree / geohash | spatial: "points near here" | |

## Clustered and secondary
- **Clustered index**: the table itself is stored in key order; the leaves **are** the rows. One per table (the primary key in MySQL InnoDB).
- **Secondary index**: a separate tree whose leaves hold the key plus a pointer to the row (in InnoDB, the primary key, which costs a second lookup).
- **Covering index**: contains every column the query needs, so the table is never touched.

## Composite indexes and the leftmost-prefix rule
An index on \`(a, b, c)\` is sorted by \`a\`, then \`b\` within equal \`a\`, then \`c\`. It can be used for conditions on \`a\`, on \`a, b\`, or on \`a, b, c\`. It cannot be used for \`b\` alone, in the same way a phone book sorted by surname does not help you find a first name. After a range condition on one column, the later columns are no longer in order.

Put equality columns first, then the range or sort column.

## When the planner ignores your index
- The condition matches a large share of the table; scanning is cheaper than many random lookups.
- A function is applied to the column: \`WHERE LOWER(email) = …\` or \`WHERE year(d) = 2024\`. Rewrite as a range, or index the expression.
- A type mismatch forces a conversion.
- A leading wildcard, or \`OR\` across different columns.
- Out-of-date statistics.

## The cost
Every insert, update and delete must also update every index. Indexes take disk and memory. Index what you filter, join and sort on, and no more. Use \`EXPLAIN\` to see whether a query does an index lookup or a full scan.

\`\`\`py
import bisect

class BPlusLeafLevel:
    """The idea of the leaf level: sorted keys give both point and range lookups."""
    def __init__(self, rows, key):
        self.entries = sorted((r[key], i) for i, r in enumerate(rows))
        self.keys = [k for k, _ in self.entries]
        self.rows = rows

    def equal(self, value):
        lo, hi = bisect.bisect_left(self.keys, value), bisect.bisect_right(self.keys, value)
        return [self.rows[i] for _, i in self.entries[lo:hi]]

    def between(self, low, high):
        lo, hi = bisect.bisect_left(self.keys, low), bisect.bisect_right(self.keys, high)
        return [self.rows[i] for _, i in self.entries[lo:hi]]

rows = [{"id": i, "age": a} for i, a in enumerate([31, 25, 40, 25, 19, 33])]
idx = BPlusLeafLevel(rows, "age")
print(idx.equal(25))
print([r["id"] for r in idx.between(25, 33)])

import math
def levels(rows, fanout):
    return max(1, math.ceil(math.log(rows, fanout)))
print(levels(10**6, 2), levels(10**6, 200), levels(10**9, 200))
\`\`\``);

T("Databases & SQL", "db-transactions-isolation", "Transactions: ACID, anomalies, isolation levels, locks and MVCC", "reference", `
A transaction is a group of statements that must behave as one step.

## ACID, and how each is delivered
| Letter | Promise | Mechanism |
| --- | --- | --- |
| Atomicity | all or nothing | undo log: on failure, roll changes back |
| Consistency | constraints hold before and after | constraints + your own correct logic |
| Isolation | concurrent transactions do not see each other's half-done work | locks or multi-versioning |
| Durability | once committed, it survives a crash | write-ahead log flushed to disk at commit |

## What goes wrong without isolation
| Anomaly | What happens |
| --- | --- |
| Dirty read | you read a change that is later rolled back |
| Non-repeatable read | you read a row twice and get different values, because another transaction committed in between |
| Phantom read | you run the same range query twice and new rows appear |
| Lost update | two transactions read a value, both write back, one overwrites the other |
| Write skew | two transactions each read a condition that holds, each change a **different** row, and together break the condition (two doctors both go off call) |

## Isolation levels
| Level | Dirty read | Non-repeatable | Phantom |
| --- | --- | --- | --- |
| Read uncommitted | possible | possible | possible |
| Read committed (PostgreSQL default) | no | possible | possible |
| Repeatable read (MySQL default) | no | no | possible in the standard |
| Serializable | no | no | no |

Higher levels are safer and allow less concurrency. **Serializable** means the result equals some one-at-a-time order of the transactions.

## Locking
- **Shared (S)** lock to read; **exclusive (X)** lock to write. Many S locks can coexist; X excludes everything.
- **Two-phase locking (2PL)**: a transaction only acquires locks, then only releases them. This guarantees serializability. *Strict* 2PL holds all locks until commit, which also prevents dirty reads.
- Locks can cause **deadlock**. The database finds a cycle in the wait-for graph and aborts one transaction; your code should retry.
- Granularity: row locks (more concurrency, more bookkeeping) or table locks.

## MVCC: readers do not block writers
Instead of overwriting, an update writes a **new version** of the row stamped with the writer's transaction id. Each transaction reads from a **snapshot**: it sees only versions committed before it started. So a long report does not block updates and updates do not block the report. Old versions are cleaned up later (PostgreSQL's \`VACUUM\`). The cost is extra storage and the write-skew anomaly at snapshot isolation.

## Optimistic and pessimistic
- **Pessimistic**: lock first (\`SELECT … FOR UPDATE\`). Good when conflicts are common.
- **Optimistic**: read a version number; update with \`WHERE version = old\`; if no row changed, someone else got there first, so retry. Good when conflicts are rare.

Fix for a lost update: \`UPDATE accounts SET balance = balance - 100 WHERE id = 1\` (let the database do the read and write atomically), or one of the two approaches above.

\`\`\`py
def is_conflict_serializable(schedule):
    """schedule: list of (txn, 'R' or 'W', item). Build the precedence graph; look for a cycle."""
    edges = set()
    for i, (t1, op1, x1) in enumerate(schedule):
        for t2, op2, x2 in schedule[i + 1:]:
            if t1 != t2 and x1 == x2 and "W" in (op1, op2):
                edges.add((t1, t2))
    graph = {}
    for a, b in edges:
        graph.setdefault(a, []).append(b)
    state = {}
    def cyclic(u):
        state[u] = 1
        for v in graph.get(u, []):
            if state.get(v) == 1 or (v not in state and cyclic(v)):
                return True
        state[u] = 2
        return False
    return not any(u not in state and cyclic(u) for u in list(graph))

lost_update = [(1, "R", "x"), (2, "R", "x"), (1, "W", "x"), (2, "W", "x")]
fine = [(1, "R", "x"), (1, "W", "x"), (2, "R", "x"), (2, "W", "x")]
print(is_conflict_serializable(lost_update), is_conflict_serializable(fine))

class MVCC:
    def __init__(self): self.versions, self.clock = {}, 0
    def begin(self):
        self.clock += 1
        return self.clock
    def write(self, key, value):                    # commit immediately, for the demo
        self.clock += 1
        self.versions.setdefault(key, []).append((self.clock, value))
    def read(self, snapshot, key):
        seen = [v for ts, v in self.versions.get(key, []) if ts <= snapshot]
        return seen[-1] if seen else None

db = MVCC()
db.write("balance", 100)
reader = db.begin()
db.write("balance", 50)
print(db.read(reader, "balance"), db.read(db.begin(), "balance"))   # the old snapshot still sees 100
\`\`\``);

T("Databases & SQL", "db-recovery-wal", "Crash recovery: the write-ahead log, checkpoints and replication logs", "reference", `
A database changes pages in memory and writes them to disk later. A crash in between must not lose committed work or keep uncommitted work.

## The write-ahead rule
**Before a changed page reaches disk, the log record describing the change must already be on disk. Before a commit is acknowledged, its log records must be on disk.**

The log is an append-only file. Each record holds a sequence number (LSN), the transaction id, the page, and the old and new values. Appending is sequential, which disks do fast, so a commit costs one small sequential write instead of many random page writes.

## Why both undo and redo
- A committed transaction's pages may still be only in memory at the crash → **redo** it from the log.
- An uncommitted transaction's pages may already have been written to disk (the buffer pool needed the space) → **undo** it from the log.

## Recovery in three passes (ARIES)
1. **Analysis**: scan from the last checkpoint; work out which transactions were active and which pages might be dirty.
2. **Redo**: replay every logged change from that point, committed or not, bringing the pages to the exact state at the crash ("repeating history").
3. **Undo**: roll back the transactions that never committed, newest change first, logging each undo so that a crash during recovery is also safe.

## Checkpoints
Without them, recovery would replay the log from the beginning. A checkpoint records which pages are dirty and which transactions are active, and flushes old dirty pages, so recovery starts near the end of the log and old log files can be deleted.

## The same log, reused
- **Replication**: ship the log to a replica, which applies it. This is how followers stay in step.
- **Point-in-time recovery**: restore last night's backup, then replay the log up to 10:42.
- **Change data capture**: other systems read the log to learn about changes (to update a search index or a cache).

## Backups
- **Full**: everything. **Incremental**: changes since the last backup of any kind. **Differential**: changes since the last full one.
- A backup you have never restored is not a backup. State the two numbers: **RPO** (how much data you can afford to lose) and **RTO** (how long you can be down).

\`\`\`py
class TinyDB:
    def __init__(self):
        self.log, self.disk = [], {}                 # the log survives a crash; so does disk

    def run(self, ops, crash_after=None):
        memory = dict(self.disk)
        for n, op in enumerate(ops):
            if crash_after is not None and n == crash_after:
                return                                # power cut: memory is lost
            kind, txn = op[0], op[1]
            if kind == "set":
                _, _, key, value = op
                self.log.append(("set", txn, key, memory.get(key), value))   # log first
                memory[key] = value
                if key == "b":                        # pretend the buffer pool flushed this page early
                    self.disk[key] = value
            elif kind == "commit":
                self.log.append(("commit", txn))

    def recover(self):
        committed = {rec[1] for rec in self.log if rec[0] == "commit"}
        for rec in self.log:                          # redo everything
            if rec[0] == "set":
                self.disk[rec[2]] = rec[4]
        for rec in reversed(self.log):                # undo the losers
            if rec[0] == "set" and rec[1] not in committed:
                if rec[3] is None:
                    self.disk.pop(rec[2], None)
                else:
                    self.disk[rec[2]] = rec[3]
        return self.disk

db = TinyDB()
ops = [("set", 1, "a", 10), ("commit", 1), ("set", 2, "b", 99), ("set", 2, "a", 77), ("commit", 2)]
db.run(ops, crash_after=4)            # crash before transaction 2 commits
print(db.disk)                        # b=99 is on disk although uncommitted; a=10 is missing although committed
print(db.recover())                   # a=10 redone, b=99 undone
\`\`\``);

T("Databases & SQL", "db-query-processing", "How a query runs: parsing, planning, join algorithms and EXPLAIN", "reference", `
SQL says what you want. The database decides how to get it, and the difference between a good and a bad plan can be a factor of a million.

## The pipeline
1. **Parse**: text → syntax tree; check that tables and columns exist.
2. **Rewrite**: expand views, simplify conditions, flatten subqueries.
3. **Plan**: list possible ways to run it, estimate each one's cost from **statistics** (row counts, distinct values, histograms), and choose the cheapest.
4. **Execute**: each operator pulls rows from the operators below it.

## Logical order of a SELECT
\`FROM\` and \`JOIN\` → \`WHERE\` → \`GROUP BY\` → \`HAVING\` → \`SELECT\` (and window functions) → \`DISTINCT\` → \`ORDER BY\` → \`LIMIT\`. This is why \`WHERE\` cannot use a column alias or an aggregate, and \`HAVING\` can filter on \`COUNT(*)\`.

## Ways to read a table
- **Sequential scan**: read every page. Best when most rows are needed.
- **Index scan**: walk the index, fetch matching rows. Best for few rows.
- **Index-only scan**: the index covers the query.
- **Bitmap scan**: collect matching row locations from one or more indexes, sort them, then read the pages in order.

## Join algorithms
| Algorithm | How | Cost | Best when |
| --- | --- | --- | --- |
| Nested loop | for each outer row, look up matches in the inner table | O(n · m), or O(n log m) with an index on the inner side | the outer side is small and the inner side is indexed |
| Hash join | build a hash table on the smaller input, probe with the larger | O(n + m), needs memory | equality joins on large unsorted inputs |
| Sort-merge | sort both, walk them together | O(n log n + m log m) | inputs already sorted, or range joins |

## What the optimiser rearranges
- **Push filters down**: filter before joining, not after.
- **Join order**: with \`n\` tables there are \`n!\` orders; it searches them with dynamic programming over subsets, and falls back to heuristics for many tables.
- **Use indexes** for filters, joins, and to avoid a sort for \`ORDER BY\`.

Bad estimates give bad plans. If a query is suddenly slow, refresh the statistics (\`ANALYZE\`).

## Reading EXPLAIN
Look for: a full scan on a big table where you expected an index; estimated rows far from actual rows; a nested loop over two large inputs; a sort or hash that spills to disk.

## Fixing slow queries, in order
1. Find it (slow query log) and read its plan.
2. Add or fix an index for the filter and join columns.
3. Select only the columns you need; avoid \`SELECT *\`.
4. Remove functions on indexed columns.
5. Replace the **N + 1** pattern (one query for the list, then one per item) with a join or an \`IN\` list.
6. Page with a key (\`WHERE id > last_seen LIMIT 20\`), not a large \`OFFSET\`, which reads and discards rows.
7. Then consider caching, a read replica, or a summary table.

\`\`\`py
import random, time
random.seed(0)
orders = [(i, random.randrange(2000)) for i in range(20000)]        # (order id, customer id)
customers = [(c, "name%d" % c) for c in range(2000)]

def nested_loop(outer, inner):
    return sum(1 for o in outer for c in inner if o[1] == c[0])

def hash_join(outer, inner):
    table = {}
    for c in inner:
        table.setdefault(c[0], []).append(c)
    return sum(len(table.get(o[1], ())) for o in outer)

def sort_merge(outer, inner):
    a, b = sorted(outer, key=lambda o: o[1]), sorted(inner)
    i = j = count = 0
    while i < len(a) and j < len(b):
        if a[i][1] < b[j][0]: i += 1
        elif a[i][1] > b[j][0]: j += 1
        else:
            count += 1                       # customer ids are unique on the right
            i += 1
    return count

for f, rows in ((nested_loop, orders[:500]), (hash_join, orders), (sort_merge, orders)):
    t = time.time()
    n = f(rows, customers)
    print("%-12s %5d rows -> %5d matches in %4d ms" % (f.__name__, len(rows), n, (time.time() - t) * 1000))
\`\`\``);

T("Databases & SQL", "db-distributed-nosql", "Distributed databases: replication, sharding, CAP and NoSQL", "reference", `
One machine has a ceiling. Past it, data must live on several machines, and that brings new problems.

## Replication: copies of the same data
Why: survive a machine failure, serve reads from more machines, put data near users.

| Style | How | Trade-off |
| --- | --- | --- |
| Leader–follower | all writes go to one leader, which streams its log to followers | simple; the leader limits write throughput; followers may lag |
| Multi-leader | several nodes accept writes | writes in several regions; needs conflict resolution |
| Leaderless (Dynamo, Cassandra) | write to any \`W\` of \`N\` replicas, read from \`R\` | always writable; you choose the consistency |

- **Synchronous** replication waits for a follower before confirming: no data loss, slower, and a slow follower stalls writes. **Asynchronous** confirms at once: fast, and may lose the last writes on failover.
- **Replication lag** shows up as a user not seeing their own post. Fix: read your own writes from the leader for a short time.
- **Quorum**: with \`N\` replicas, if \`W + R > N\`, every read overlaps at least one replica holding the newest write. Typical: N = 3, W = 2, R = 2.
- **Failover**: detect a dead leader (missed heartbeats), elect a new one, redirect clients. The danger is **split brain**: two nodes both believing they are leader. Consensus (Raft, Paxos) prevents it by requiring a majority vote.

## Sharding: different data on different machines
| Scheme | How | Problem |
| --- | --- | --- |
| Range | keys A–M here, N–Z there | hot ranges (everyone writes "today") |
| Hash | \`hash(key) % n\` | changing \`n\` moves almost every key |
| Consistent hashing | keys and nodes on a ring; a key belongs to the next node clockwise | adding a node moves only about \`1/n\` of the keys |
| Directory | a lookup table says where each key lives | the table is one more thing to run |

Choosing the **shard key** matters most: it must spread load evenly and let common queries hit one shard. Cross-shard joins and transactions are slow or unsupported; a transaction across shards needs **two-phase commit** (a coordinator asks everyone to prepare, then tells everyone to commit), which blocks if the coordinator dies.

## CAP
When the network splits (a **P**artition), a distributed store must choose: answer anyway and risk stale or conflicting data (**A**vailability), or refuse some requests to stay correct (**C**onsistency). Partitions cannot be ruled out, so the real choice is C or A *during* a partition. Without a partition, the trade is latency against consistency (PACELC).

- **Strong consistency**: every read sees the latest write (bank balance).
- **Eventual consistency**: replicas agree once writes stop (like counts).
- **BASE**: basically available, soft state, eventually consistent; the opposite emphasis from ACID.

## NoSQL families
| Kind | Model | Examples | Good for |
| --- | --- | --- | --- |
| Key–value | key → opaque value | Redis, DynamoDB | caches, sessions, counters |
| Document | key → JSON-like document, queryable | MongoDB | records whose shape varies |
| Wide-column | row key → many columns, sorted on disk | Cassandra, HBase | huge write volumes, time series |
| Graph | nodes and edges | Neo4j | relationships several hops deep |
| Search | inverted index | Elasticsearch | full-text search |

**SQL or NoSQL?** Pick SQL when you need joins, transactions and flexible queries, which is most of the time. Pick NoSQL when the access pattern is simple and known, the volume is beyond one machine, or the data's shape varies.

\`\`\`py
import bisect, hashlib

def h(s):
    return int(hashlib.md5(s.encode()).hexdigest(), 16)

class Ring:
    def __init__(self, nodes, vnodes=200):
        self.points = sorted((h("%s#%d" % (n, v)), n) for n in nodes for v in range(vnodes))
        self.keys = [p for p, _ in self.points]
    def node(self, key):
        i = bisect.bisect(self.keys, h(key)) % len(self.points)
        return self.points[i][1]

keys = ["user%d" % i for i in range(5000)]
before, after = Ring(["A", "B", "C"]), Ring(["A", "B", "C", "D"])
moved = sum(before.node(k) != after.node(k) for k in keys)
naive = sum(h(k) % 3 != h(k) % 4 for k in keys)
print("consistent hashing moved %d%%, modulo moved %d%%" % (moved * 100 // 5000, naive * 100 // 5000))

def quorum_read(replicas, r):                  # replicas: list of (version, value)
    return max(replicas[:r])[1]                # newest version among the R answers

replicas = [(2, "new"), (2, "new"), (1, "old")]      # W = 2 of N = 3 have the new value
print(quorum_read(list(reversed(replicas)), 2))      # R = 2 always overlaps a new copy
\`\`\``);
