T("Object-oriented programming", "oop-pillars", "Classes and the four pillars", "reference", `
A **class** is a blueprint; an **object** is one thing built from it. Interviewers ask you to define and show the four pillars.

\`\`\`py
from abc import ABC, abstractmethod

class Shape(ABC):                      # abstraction: says what a shape can do, not how
    def __init__(self, name):
        self._name = name              # encapsulation: one underscore = internal by convention
    @abstractmethod
    def area(self): ...
    def describe(self):
        return f"{self._name} with area {self.area():.1f}"

class Circle(Shape):                   # inheritance: a Circle is a Shape
    def __init__(self, r):
        super().__init__("circle")
        self.r = r
    def area(self):
        return 3.14159 * self.r ** 2

class Rect(Shape):
    def __init__(self, w, h):
        super().__init__("rectangle")
        self.w, self.h = w, h
    def area(self):
        return self.w * self.h

for s in (Circle(1), Rect(2, 3)):      # polymorphism: same call, different behaviour
    print(s.describe())
\`\`\`

- **Encapsulation**: keep data and the code that changes it together; hide the internals behind methods.
- **Abstraction**: expose what something does and hide how.
- **Inheritance**: a child class reuses and extends a parent. Models "is a".
- **Polymorphism**: one interface, many implementations. *Overriding* replaces a parent method at run time; *overloading* (same name, different parameters) is done in Python with default arguments.

## Python specifics
\`\`\`py
class Account:
    count = 0                          # class attribute: shared by all objects
    def __init__(self, owner, balance=0):
        self.owner, self.__balance = owner, balance     # two underscores: name-mangled, "private"
        Account.count += 1
    @property
    def balance(self):                 # read like an attribute, computed by a method
        return self.__balance
    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self.__balance += amount
    @classmethod
    def empty(cls, owner):             # alternative constructor
        return cls(owner, 0)
    @staticmethod
    def valid_name(name):              # helper that needs neither the object nor the class
        return name.isalpha()
    def __repr__(self):
        return f"Account({self.owner!r}, {self.__balance})"
    def __eq__(self, other):
        return (self.owner, self.balance) == (other.owner, other.balance)
    def __lt__(self, other):
        return self.balance < other.balance

a, b = Account("Ann", 50), Account.empty("Bob")
b.deposit(20)
print(a, b, a.balance, Account.count, sorted([a, b]), Account.valid_name("Ann"))
\`\`\`

- **Composition over inheritance**: prefer "has a" (a Car has an Engine) to deep class trees.
- **Abstract class vs interface**: an abstract class may hold shared code and state; an interface only lists methods. Python uses \`ABC\` for both.
- **Multiple inheritance**: Python resolves methods by the MRO (method resolution order), left to right; \`super()\` follows it.
- **Dunder methods**: \`__init__\`, \`__repr__\`, \`__eq__\`, \`__hash__\`, \`__lt__\`, \`__len__\`, \`__iter__\`, \`__getitem__\`, \`__enter__\` / \`__exit__\`.
- **Shallow vs deep copy**: \`copy.copy\` duplicates the outer object only; \`copy.deepcopy\` duplicates everything inside.`);

T("Object-oriented programming", "solid-patterns", "SOLID and the design patterns asked most", "reference", `
## SOLID
- **S: single responsibility.** A class has one reason to change.
- **O: open/closed.** Add behaviour by adding code, not by editing working code.
- **L: Liskov substitution.** A child must work anywhere its parent does.
- **I: interface segregation.** Many small interfaces beat one large one.
- **D: dependency inversion.** Depend on abstractions; pass dependencies in.

## Patterns
\`\`\`py
# Strategy: swap an algorithm at run time
class Checkout:
    def __init__(self, pricing):
        self.pricing = pricing
    def total(self, amount):
        return self.pricing(amount)

print(Checkout(lambda x: x).total(100), Checkout(lambda x: x * 0.9).total(100))

# Observer: subscribers are told when something happens
class Event:
    def __init__(self):
        self.handlers = []
    def subscribe(self, fn):
        self.handlers.append(fn)
    def fire(self, data):
        for fn in self.handlers:
            fn(data)

log = []
e = Event(); e.subscribe(log.append); e.subscribe(lambda d: log.append(d.upper())); e.fire("paid")
print(log)

# Factory: one place decides which class to build
class Dog:
    def speak(self): return "Woof"
class Cat:
    def speak(self): return "Meow"
def animal(kind):
    return {"dog": Dog, "cat": Cat}[kind]()
print(animal("cat").speak())

# Singleton: only one instance
class Config:
    _instance = None
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
print(Config() is Config())

# Decorator: wrap behaviour around a function
def logged(fn):
    def wrapper(*args):
        result = fn(*args)
        print(f"{fn.__name__}{args} -> {result}")
        return result
    return wrapper

@logged
def add(a, b):
    return a + b
add(2, 3)
\`\`\`

| Pattern | Kind | Use when |
| --- | --- | --- |
| Singleton | creational | exactly one shared object (config, connection pool) |
| Factory | creational | the caller should not choose the concrete class |
| Builder | creational | an object needs many optional parts |
| Adapter | structural | two interfaces do not match |
| Decorator | structural | add behaviour without changing the class |
| Facade | structural | one simple entry point to a complex subsystem |
| Proxy | structural | control access: caching, lazy loading, permissions |
| Strategy | behavioural | interchangeable algorithms |
| Observer | behavioural | many listeners react to one event |
| State | behavioural | behaviour depends on the current state |
| Command | behavioural | queue, log or undo actions |
| Iterator | behavioural | walk a collection without exposing its internals |`);

T("Object-oriented programming", "lld", "Low-level design: how to answer", "reference", `
"Design a parking lot / elevator / library system" tests whether you can turn requirements into classes.

- **1. Clarify** the scope: which features, how many users, what is out of scope.
- **2. List the nouns**: they become classes. List the verbs: they become methods.
- **3. Draw relationships**: is-a (inheritance), has-a (composition), uses.
- **4. Define the core flows** end to end.
- **5. Apply patterns** where they earn their place (strategy for pricing, state for a vending machine, observer for notifications).
- **6. Discuss** concurrency, errors and how it would extend.

\`\`\`py
from enum import Enum
from datetime import datetime

class Size(Enum):
    BIKE = 1
    CAR = 2
    TRUCK = 3

class Vehicle:
    def __init__(self, plate, size):
        self.plate, self.size = plate, size

class Spot:
    def __init__(self, number, size):
        self.number, self.size, self.vehicle = number, size, None
    def fits(self, vehicle):
        return self.vehicle is None and vehicle.size.value <= self.size.value

class Ticket:
    def __init__(self, vehicle, spot):
        self.vehicle, self.spot, self.entered = vehicle, spot, datetime.now()

class ParkingLot:
    RATE = {Size.BIKE: 1, Size.CAR: 2, Size.TRUCK: 4}
    def __init__(self, spots):
        self.spots, self.tickets = spots, {}
    def park(self, vehicle):
        spot = next((s for s in self.spots if s.fits(vehicle)), None)   # smallest spot that fits
        if not spot:
            return None
        spot.vehicle = vehicle
        self.tickets[vehicle.plate] = Ticket(vehicle, spot)
        return self.tickets[vehicle.plate]
    def leave(self, plate, hours):
        t = self.tickets.pop(plate)
        t.spot.vehicle = None
        return hours * self.RATE[t.vehicle.size]

lot = ParkingLot([Spot(1, Size.BIKE), Spot(2, Size.CAR), Spot(3, Size.TRUCK)])
t = lot.park(Vehicle("KA01", Size.CAR))
print(t.spot.number, lot.park(Vehicle("KA02", Size.CAR)).spot.number, lot.park(Vehicle("KA03", Size.TRUCK)), lot.leave("KA01", 3))
\`\`\`

**Practise these:** parking lot, elevator, library, vending machine, ATM, chess or tic-tac-toe, snake and ladders, movie ticket booking, ride sharing, food delivery, splitwise, rate limiter, LRU cache, logger, in-memory key-value store, file system, deck of cards.`);

T("Operating systems", "os-processes", "Processes, threads and scheduling", "reference", `
- **Program**: code on disk. **Process**: a running program with its own memory. **Thread**: a path of execution inside a process; threads share the process's memory.
- **Context switch**: saving one task's state and loading another's. Switching threads is cheaper than switching processes.
- **Process states**: new → ready → running → waiting → terminated.
- **PCB** (process control block): what the OS stores about a process: id, state, registers, memory maps, open files.
- **User mode vs kernel mode**: programs ask the kernel for services through **system calls** (read, write, fork, exec).
- **Concurrency** is dealing with many tasks by interleaving; **parallelism** is running them at the same instant on several cores.

| | Process | Thread |
| --- | --- | --- |
| Memory | separate | shared |
| Creation and switching | slow | fast |
| A crash | isolated | can take down the process |
| Communication | pipes, sockets, shared memory | shared variables |

## CPU scheduling
- **FCFS**: first come, first served. Simple; short jobs wait behind long ones (convoy effect).
- **SJF**: shortest job first. Lowest average wait; needs job lengths; long jobs may starve.
- **SRTF**: SJF with preemption.
- **Round robin**: each task gets a time slice in turn. Fair and responsive.
- **Priority**: highest priority first; **ageing** raises the priority of waiting tasks to prevent starvation.
- **Multilevel feedback queue**: several queues with different slices; tasks move between them. What real systems use.

Terms: turnaround time = finish − arrival; waiting time = turnaround − burst; response time = first run − arrival; throughput = jobs per unit of time.

\`\`\`py
from collections import deque

def round_robin(bursts, quantum):
    left, q, t, finish = bursts[:], deque(range(len(bursts))), 0, {}
    while q:
        i = q.popleft()
        run = min(quantum, left[i])
        t += run
        left[i] -= run
        if left[i]:
            q.append(i)
        else:
            finish[i] = t
    return [finish[i] - bursts[i] for i in range(len(bursts))]      # waiting times

def sjf(bursts):
    t, waits = 0, {}
    for i in sorted(range(len(bursts)), key=bursts.__getitem__):
        waits[i] = t
        t += bursts[i]
    return [waits[i] for i in range(len(bursts))]

print(round_robin([5, 3, 8], 2), sjf([5, 3, 8]))
\`\`\`

**Python note:** the GIL lets only one thread run Python bytecode at a time. Use threads or \`asyncio\` for waiting on I/O, and \`multiprocessing\` for CPU-heavy work.`);

T("Operating systems", "os-sync-deadlock", "Synchronisation and deadlock", "reference", `
- **Race condition**: the result depends on the timing of threads touching shared data.
- **Critical section**: code that must not run in two threads at once.
- **Mutex (lock)**: only the thread that holds it may enter.
- **Semaphore**: a counter that allows up to n holders. A binary semaphore is like a lock but can be released by another thread.
- **Monitor / condition variable**: a lock plus wait and notify.
- **Spinlock**: loops while waiting; good only for very short waits.
- **Atomic operation**: completes entirely or not at all.

\`\`\`python
import threading

count = 0
lock = threading.Lock()

def work():
    global count
    for _ in range(10000):
        with lock:                     # without the lock, updates can be lost
            count += 1

threads = [threading.Thread(target=work) for _ in range(4)]
for t in threads: t.start()
for t in threads: t.join()
print(count)
\`\`\`

## Deadlock
Two or more tasks each wait for something the other holds. All four conditions must hold:

- **Mutual exclusion**: a resource is held by one task at a time.
- **Hold and wait**: a task holds one resource while waiting for another.
- **No preemption**: resources cannot be taken away.
- **Circular wait**: a cycle of tasks each waiting for the next.

Break any one to prevent it. The usual fix is to **always acquire locks in the same order**. Other tools: timeouts, the banker's algorithm (avoidance: grant a request only if a safe order still exists), or detect a cycle in the wait-for graph and kill a task.

- **Starvation**: a task never gets its turn. **Livelock**: tasks keep reacting to each other and make no progress.
- **Classic problems**: producer-consumer (bounded buffer), readers-writers, dining philosophers, sleeping barber.

\`\`\`python
import threading, queue

q = queue.Queue(maxsize=3)             # a thread-safe bounded buffer
out = []

def producer():
    for i in range(6):
        q.put(i)                       # blocks while the buffer is full
    q.put(None)

def consumer():
    while (item := q.get()) is not None:   # blocks while it is empty
        out.append(item * item)

a, b = threading.Thread(target=producer), threading.Thread(target=consumer)
a.start(); b.start(); a.join(); b.join()
print(out)
\`\`\``);

T("Operating systems", "os-memory", "Memory, paging and file systems", "reference", `
- **Virtual memory**: each process sees its own large address space; the OS maps it to physical RAM and disk.
- **Paging**: memory is split into fixed-size pages (often 4 KB). A **page table** maps virtual pages to physical frames. The **TLB** caches recent translations.
- **Page fault**: the page is not in RAM; the OS loads it from disk.
- **Thrashing**: so many page faults that the system spends its time swapping.
- **Segmentation**: variable-size logical parts (code, stack, heap).
- **Fragmentation**: *internal* is wasted space inside an allocated block; *external* is free space split into pieces too small to use. Paging removes external fragmentation.
- **Stack vs heap**: the stack holds function calls and local variables and is freed automatically; the heap holds objects that outlive a call.
- **Allocation strategies**: first fit, best fit, worst fit.

## Page replacement
- **FIFO**: evict the oldest page. Can get worse with more memory (Belady's anomaly).
- **LRU**: evict the least recently used. Good in practice.
- **Optimal**: evict the page used farthest in the future. Not implementable; a benchmark.
- **Clock (second chance)**: an approximation of LRU with one reference bit.

\`\`\`py
from collections import OrderedDict, deque

def faults_fifo(pages, frames):
    mem, order, faults = set(), deque(), 0
    for p in pages:
        if p not in mem:
            faults += 1
            if len(mem) == frames:
                mem.remove(order.popleft())
            mem.add(p); order.append(p)
    return faults

def faults_lru(pages, frames):
    mem, faults = OrderedDict(), 0
    for p in pages:
        if p in mem:
            mem.move_to_end(p)
        else:
            faults += 1
            if len(mem) == frames:
                mem.popitem(last=False)
            mem[p] = True
    return faults

ref = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2]
print(faults_fifo(ref, 3), faults_lru(ref, 3))
\`\`\`

## Files and disks
- **Inode**: a file's metadata and the locations of its blocks. A directory maps names to inodes.
- **Hard link**: another name for the same inode. **Soft link**: a file holding a path.
- **Disk scheduling**: FCFS, SSTF (nearest request first), SCAN (the elevator), C-SCAN.
- **RAID**: 0 stripes (speed), 1 mirrors (safety), 5 stripes with parity (one disk may fail).
- **Booting**: firmware → bootloader → kernel → init process.
- **IPC**: pipes, message queues, shared memory, sockets, signals.`);

T("Databases & SQL", "sql-queries", "SQL: the queries you must be able to write", "reference", `
The order a query runs in: **FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT**. That is why you cannot use a SELECT alias in WHERE.

\`\`\`sql
-- filter, sort, limit
SELECT name, salary FROM employees
WHERE dept_id = 3 AND salary > 50000
ORDER BY salary DESC
LIMIT 5;

-- aggregate: WHERE filters rows, HAVING filters groups
SELECT dept_id, COUNT(*) AS people, AVG(salary) AS avg_salary
FROM employees
GROUP BY dept_id
HAVING COUNT(*) >= 5;

-- joins
SELECT e.name, d.name AS dept
FROM employees e
LEFT JOIN departments d ON d.id = e.dept_id;      -- keeps employees with no department

-- self join: employees who earn more than their manager
SELECT e.name
FROM employees e JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary;

-- second highest salary
SELECT MAX(salary) FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);

-- N-th highest and top N per group: window functions
SELECT name, dept_id, salary FROM (
  SELECT e.*, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
  FROM employees e
) t WHERE rnk <= 3;

-- duplicates
SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;

-- rows with no match
SELECT c.name FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;

-- running total and comparison with the previous row
SELECT day, amount,
       SUM(amount) OVER (ORDER BY day) AS running_total,
       amount - LAG(amount) OVER (ORDER BY day) AS change
FROM sales;

-- common table expression
WITH big AS (SELECT dept_id FROM employees GROUP BY dept_id HAVING COUNT(*) > 10)
SELECT * FROM departments WHERE id IN (SELECT dept_id FROM big);
\`\`\`

| Join | Returns |
| --- | --- |
| INNER | rows with a match in both tables |
| LEFT | all left rows, with NULLs where the right has no match |
| RIGHT | all right rows |
| FULL OUTER | all rows from both |
| CROSS | every pairing |
| SELF | a table joined to itself |

- **DDL** defines structure (CREATE, ALTER, DROP, TRUNCATE). **DML** changes data (INSERT, UPDATE, DELETE). **DCL** grants rights. **TCL** controls transactions (COMMIT, ROLLBACK).
- **DELETE** removes chosen rows and can be rolled back; **TRUNCATE** empties the table quickly; **DROP** removes the table itself.
- **UNION** removes duplicates; **UNION ALL** keeps them and is faster.
- \`NULL\` is unknown: use \`IS NULL\`, never \`= NULL\`. \`COUNT(col)\` skips NULLs; \`COUNT(*)\` does not.
- **RANK** leaves gaps after ties (1, 1, 3); **DENSE_RANK** does not (1, 1, 2); **ROW_NUMBER** never ties.
- **IN vs EXISTS**: EXISTS stops at the first match and suits large subqueries.
- **View**: a saved query. **Stored procedure**: saved code run on the server. **Trigger**: code run automatically on a change.`);

T("Databases & SQL", "dbms-core", "DBMS: keys, normalisation, transactions, indexes", "reference", `
## Keys
- **Primary key**: uniquely identifies a row; never NULL.
- **Candidate key**: any minimal set of columns that could be the primary key. **Super key**: any set containing one.
- **Foreign key**: refers to a primary key in another table; enforces referential integrity.
- **Composite key**: made of several columns. **Unique key**: unique, but may allow a NULL.

## Normalisation
Splitting tables to remove repeated data and the update problems it causes.

- **1NF**: every cell holds one value; no repeating groups.
- **2NF**: 1NF, and every non-key column depends on the **whole** key (no partial dependency).
- **3NF**: 2NF, and non-key columns do not depend on other non-key columns (no transitive dependency).
- **BCNF**: for every dependency X → Y, X is a super key.
- **Denormalisation**: deliberately duplicating data to make reads faster.

## Transactions: ACID
- **Atomicity**: all or nothing.
- **Consistency**: rules hold before and after.
- **Isolation**: concurrent transactions do not interfere.
- **Durability**: once committed, it survives a crash.

| Isolation level | Dirty read | Non-repeatable read | Phantom read |
| --- | --- | --- | --- |
| Read uncommitted | possible | possible | possible |
| Read committed | no | possible | possible |
| Repeatable read | no | no | possible |
| Serializable | no | no | no |

- **Dirty read**: seeing uncommitted data. **Non-repeatable read**: the same row changes between two reads. **Phantom**: new rows appear in a repeated range query.
- **Locks**: shared (read) and exclusive (write). **Two-phase locking** acquires, then releases. **Optimistic** control checks for conflicts at commit; **MVCC** keeps versions so readers do not block writers.

## Indexes
- An index is a sorted structure (usually a **B+ tree**) that turns a full scan into an O(log n) lookup, at the cost of slower writes and more storage.
- **Clustered**: the table rows themselves are stored in index order; one per table. **Non-clustered**: a separate structure pointing to rows.
- **Composite index** on (a, b) helps queries on a, or on a and b, but not on b alone (leftmost prefix rule).
- **Hash index**: O(1) equality lookups, no range queries.
- Index columns used in WHERE, JOIN and ORDER BY; avoid indexing columns with few distinct values.

## SQL vs NoSQL
| | SQL | NoSQL |
| --- | --- | --- |
| Model | tables with a fixed schema | documents, key-value, wide-column, graph |
| Scaling | mostly vertical; sharding is manual | horizontal by design |
| Consistency | ACID | often eventual (BASE) |
| Good for | relations, joins, transactions | huge volume, flexible or changing shape |

- **CAP theorem**: during a network partition a distributed store must choose between consistency and availability.
- **Sharding** splits data across machines by key; **replication** copies it for safety and read speed.
- **ER model**: entities, attributes, relationships (one-to-one, one-to-many, many-to-many via a join table).`);

T("Computer networks", "net-layers", "Network layers, TCP and UDP", "reference", `
| OSI layer | Job | Examples |
| --- | --- | --- |
| 7 Application | what the user's program speaks | HTTP, DNS, SMTP, FTP |
| 6 Presentation | encoding, encryption | TLS, JPEG |
| 5 Session | opening and closing conversations | sockets |
| 4 Transport | process-to-process delivery | TCP, UDP |
| 3 Network | routing between networks | IP, ICMP, routers |
| 2 Data link | delivery on one link | Ethernet, MAC, switches |
| 1 Physical | bits on a wire or radio | cables, hubs |

The TCP/IP model merges these into four: application, transport, internet, link.

| | TCP | UDP |
| --- | --- | --- |
| Connection | yes (handshake) | no |
| Delivery | reliable, in order | best effort |
| Speed | slower, more overhead | fast |
| Used by | web, email, file transfer | video calls, games, DNS |

- **Three-way handshake**: SYN → SYN-ACK → ACK. Closing takes four steps: FIN, ACK, FIN, ACK.
- **Flow control**: the receiver advertises a window so it is not overwhelmed. **Congestion control**: slow start, congestion avoidance, fast retransmit.
- **IP address**: locates a machine on a network (IPv4 is 32 bits, IPv6 is 128). **MAC address**: identifies a network card on the local link. **Port**: identifies a program on the machine.
- **Subnet mask / CIDR**: \`192.168.1.0/24\` means the first 24 bits are the network; 256 addresses, 254 usable.
- **ARP** finds the MAC for an IP. **DHCP** hands out IP addresses. **NAT** lets many private addresses share one public one. **ICMP** carries errors and ping.
- **Hub** repeats to everyone; **switch** forwards by MAC; **router** forwards by IP.
- Well-known ports: 20/21 FTP, 22 SSH, 25 SMTP, 53 DNS, 80 HTTP, 443 HTTPS.

\`\`\`py
import ipaddress

net = ipaddress.ip_network("192.168.1.0/26")
print(net.netmask, net.num_addresses, net.network_address, net.broadcast_address)
print(ipaddress.ip_address("192.168.1.70") in net)
\`\`\``);

T("Computer networks", "net-web", "What happens when you open a web page", "reference", `
A favourite interview question. The steps:

- **1. DNS**: the browser turns the name into an IP address, checking its cache, the OS, the resolver, then root → top-level domain → authoritative servers.
- **2. TCP**: a three-way handshake opens a connection to port 443.
- **3. TLS**: the server proves its identity with a certificate; both sides agree a session key.
- **4. HTTP request**: \`GET /path\` with headers and cookies.
- **5. Server side**: load balancer → web server → application → cache or database.
- **6. Response**: a status code, headers and a body.
- **7. Render**: parse HTML, fetch CSS, scripts and images, build the page.

## HTTP
| Method | Meaning | Safe to repeat? |
| --- | --- | --- |
| GET | read | yes |
| POST | create | no |
| PUT | replace | yes |
| PATCH | change part | not always |
| DELETE | remove | yes |

- **Status codes**: 2xx success (200 OK, 201 Created, 204 No Content); 3xx redirect (301 moved, 304 not modified); 4xx your fault (400 bad request, 401 not logged in, 403 not allowed, 404 not found, 429 too many requests); 5xx server fault (500, 502 bad gateway, 503 unavailable).
- **HTTP is stateless**: each request stands alone. State lives in **cookies**, **sessions** (an id stored server-side) or **tokens** (JWT, signed and stored by the client).
- **HTTP/1.1** keeps connections alive; **HTTP/2** runs many requests over one connection; **HTTP/3** uses QUIC over UDP.
- **HTTPS** = HTTP inside TLS. **Symmetric** encryption uses one shared key and is fast; **asymmetric** uses a public and a private key and is used to exchange the shared key.
- **REST**: resources named by URLs, acted on with HTTP methods. **WebSocket**: one long-lived two-way connection. **gRPC**: fast binary calls between services.
- **CORS**: a browser rule controlling which sites may call an API.
- **CDN**: copies of static files kept near users.
- **Authentication** proves who you are; **authorisation** decides what you may do.
- **Common attacks**: SQL injection (use parameters), XSS (escape output), CSRF (use tokens), man in the middle (use TLS), DDoS (rate limit).`);
