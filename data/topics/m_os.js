T("Operating systems", "os-kernel-syscalls", "The kernel, system calls, interrupts and booting", "reference", `
An operating system is the program that owns the hardware and shares it out. Everything else runs as its guest.

## Why a kernel exists at all
If every program could touch the disk, memory and network card directly, one bug would corrupt everyone. So the CPU has (at least) two privilege levels:

- **Kernel mode**: every instruction is allowed, including talking to devices and changing memory maps.
- **User mode**: those instructions trap. Your program runs here.

The only way from user mode into kernel mode is through a controlled gate: a **system call**, an **interrupt** or an **exception**.

## What a system call really does
\`print("hi")\` in Python ends as the \`write\` system call. Step by step:

1. The C library puts the call number and arguments into CPU registers.
2. It runs a special instruction (\`syscall\` on x86-64). The CPU switches to kernel mode and jumps to an address the kernel registered at boot.
3. The kernel saves the user registers, looks up the call number in a table, and runs the handler.
4. The handler checks the arguments (is this file descriptor yours? is that pointer inside your memory?), does the work, and puts a result in a register.
5. The CPU returns to user mode right after the \`syscall\` instruction.

That round trip costs roughly 100 ns to 1 µs. It is why programs **buffer** output: one \`write\` of 4,096 bytes is far cheaper than 4,096 writes of one byte.

| Group | Calls | What they do |
| --- | --- | --- |
| Processes | \`fork\`, \`exec\`, \`wait\`, \`exit\`, \`kill\` | create, replace, reap, end, signal |
| Files | \`open\`, \`read\`, \`write\`, \`close\`, \`lseek\`, \`stat\` | work with file descriptors |
| Memory | \`mmap\`, \`munmap\`, \`brk\` | get and return address space |
| Network | \`socket\`, \`bind\`, \`listen\`, \`accept\`, \`connect\`, \`send\`, \`recv\` | sockets |
| Waiting | \`select\`, \`poll\`, \`epoll_wait\` | sleep until one of many descriptors is ready |

## Interrupts and exceptions
- **Hardware interrupt**: a device raises a line (key pressed, packet arrived, timer ticked). The CPU finishes the current instruction, saves state, and runs the kernel's handler for that interrupt number.
- **Timer interrupt**: fires every few milliseconds. This is how the kernel takes the CPU back from a program stuck in a loop. Without it, scheduling would depend on programs being polite.
- **Exception (trap/fault)**: caused by the instruction itself: divide by zero, an illegal instruction, a **page fault**. Some are fixed and the instruction is retried (page fault); others kill the process (segmentation fault).

## Kernel designs
| Design | Idea | Trade-off |
| --- | --- | --- |
| Monolithic (Linux) | drivers, file systems and networking all inside the kernel | fast calls between parts; a driver bug can crash everything |
| Microkernel (QNX, seL4) | kernel does only scheduling, memory and messages; the rest are user processes | isolated and robust; more message passing |
| Hybrid (Windows, macOS) | a mix | practical middle |

## Booting, in order
1. Power on: the CPU starts at a fixed address in firmware (BIOS or UEFI).
2. Firmware tests the hardware and finds a boot device.
3. It loads the **bootloader** (GRUB), which loads the kernel image into memory.
4. The kernel sets up memory maps, the interrupt table and drivers, and mounts the root file system.
5. It starts the first user process (\`init\` or \`systemd\`, process id 1), which starts everything else.

## fork and exec
\`fork\` copies the calling process; \`exec\` replaces the current program with another. A shell runs a command by forking, then exec-ing in the child, then waiting. \`fork\` is cheap because memory is shared **copy-on-write**: pages are copied only when one side writes to them.

- **Zombie**: a child that has exited but whose parent has not yet read its exit status with \`wait\`. It holds only a process-table entry.
- **Orphan**: a child whose parent exited first; process 1 adopts it.

\`\`\`py
# A toy model of the system-call table: user code may only go through the gate.
class Kernel:
    def __init__(self):
        self.files, self.next_fd = {}, 3
        self.table = {"open": self.open, "write": self.write, "close": self.close}

    def syscall(self, name, *args):
        if name not in self.table:
            return -1                       # like ENOSYS
        return self.table[name](*args)

    def open(self, path):
        fd, self.next_fd = self.next_fd, self.next_fd + 1
        self.files[fd] = [path, ""]
        return fd

    def write(self, fd, data):
        if fd not in self.files:
            return -1                       # like EBADF: not your descriptor
        self.files[fd][1] += data
        return len(data)

    def close(self, fd):
        return 0 if self.files.pop(fd, None) else -1

k = Kernel()
fd = k.syscall("open", "/tmp/a")
print(fd, k.syscall("write", fd, "hello"), k.syscall("write", 99, "x"), k.syscall("close", fd))
\`\`\`

**Asked often:** "What happens between pressing a key and the letter appearing?" Keyboard interrupt → kernel driver reads the scan code → the input goes to the terminal's buffer → the waiting process's \`read\` returns → the program handles it and calls \`write\` → the kernel sends characters to the display driver.`);

T("Operating systems", "os-scheduling-worked", "CPU scheduling: worked examples", "reference", `
Scheduling questions are arithmetic. Draw the Gantt chart, then read the numbers off it.

- **Turnaround** = finish − arrival.
- **Waiting** = turnaround − burst.
- **Response** = first time on the CPU − arrival.

## One data set, four algorithms
| Process | Arrival | Burst |
| --- | --- | --- |
| P1 | 0 | 7 |
| P2 | 2 | 4 |
| P3 | 4 | 1 |
| P4 | 5 | 4 |

- **FCFS**: P1 0–7, P2 7–11, P3 11–12, P4 12–16. Waits 0, 5, 7, 7. Average 4.75.
- **SJF (no preemption)**: at 7 the shortest waiting job is P3. P1 0–7, P3 7–8, P2 8–12, P4 12–16. Waits 0, 6, 3, 7. Average 4.
- **SRTF (preemptive)**: P1 0–2, P2 2–4, P3 4–5, P2 5–7, P4 7–11, P1 11–16. Waits 9, 1, 0, 2. Average 3.
- **Round robin, quantum 2**: more context switches and a better response time; the average wait is usually worse than SJF.

Why SJF gives the least average wait: moving a short job ahead of a long one reduces the short job's wait by the long burst and increases the long job's wait by only the short burst.

## Why real systems do not use SJF
Nobody knows the burst length in advance. Systems **estimate** it from history with an exponential average: \`next = α · last + (1 − α) · previous estimate\`. The multilevel feedback queue does this without arithmetic: a task that uses its whole slice is probably CPU-bound and drops to a lower-priority queue with a longer slice; a task that blocks early is probably interactive and stays high.

Linux's fair scheduler keeps, for each task, how much CPU time it has had (weighted by priority) and always runs the task that has had the least. The tasks sit in a balanced tree keyed by that number, so picking the next one is O(log n).

## Things to say when asked
- **Starvation**: a task that never gets picked (low priority, long job under SJF). Cure: **ageing**.
- **Convoy effect**: short jobs stuck behind one long job under FCFS.
- **Quantum too small**: all time goes to context switches. **Too large**: round robin turns into FCFS. Typical values are 1–100 ms.
- **Priority inversion**: a high-priority task waits for a lock held by a low-priority task that a medium-priority task keeps preempting. Cure: **priority inheritance** (the holder temporarily runs at the waiter's priority).
- **Multi-core**: each core has its own queue (good for cache warmth), with periodic balancing between queues.

\`\`\`py
import heapq

def srtf(jobs):                      # jobs: (arrival, burst); returns waiting times
    order = sorted(range(len(jobs)), key=lambda i: jobs[i][0])
    left = [b for _, b in jobs]
    finish, ready, t, k = {}, [], 0, 0
    while len(finish) < len(jobs):
        while k < len(order) and jobs[order[k]][0] <= t:
            heapq.heappush(ready, (left[order[k]], order[k]))
            k += 1
        if not ready:
            t = jobs[order[k]][0]
            continue
        _, i = heapq.heappop(ready)
        nxt = jobs[order[k]][0] if k < len(order) else float("inf")
        run = min(left[i], nxt - t)          # run until done or the next arrival
        t += run
        left[i] -= run
        if left[i]:
            heapq.heappush(ready, (left[i], i))
        else:
            finish[i] = t
    return [finish[i] - a - b for i, (a, b) in enumerate(jobs)]

def fcfs(jobs):
    t, waits = 0, []
    for a, b in jobs:
        t = max(t, a)
        waits.append(t - a)
        t += b
    return waits

jobs = [(0, 7), (2, 4), (4, 1), (5, 4)]
print(fcfs(jobs), sum(fcfs(jobs)) / 4)
print(srtf(jobs), sum(srtf(jobs)) / 4)
\`\`\``);

T("Operating systems", "os-virtual-memory", "Virtual memory in depth: paging, TLB, page replacement", "reference", `
Each process believes it owns a large, private, contiguous block of memory. That is an illusion kept up by the CPU and the kernel together.

## Why virtual addresses
- **Isolation**: process A cannot name process B's memory at all.
- **Simplicity**: every program can be compiled as if it starts at the same address.
- **More than RAM**: pages not in use can live on disk.
- **Sharing**: one copy of a library is mapped into many processes.

## Translation
Memory is cut into fixed **pages** (usually 4 KB); physical memory into **frames** of the same size. A virtual address is \`(page number, offset)\`. The **page table** maps page number → frame number; the offset is kept as is.

With 48-bit addresses a flat table would need 2³⁶ entries per process. So the table is a **tree** with four levels: each 9 bits of the address pick an entry at one level. Parts of the address space that are unused have no sub-tables, so the tree stays small.

Each entry also holds flags: present, writable, user-accessible, accessed, dirty.

## The TLB
Walking four levels on every memory access would make each access five accesses. The **translation lookaside buffer** is a small cache inside the CPU of recent page → frame translations. A hit costs nothing extra; a miss costs a table walk. This is one reason code that touches memory in order is fast: it stays on few pages. On a context switch the TLB must be flushed or tagged with a process id, which is a hidden cost of switching processes (threads of one process share the table, so they do not pay it).

**Effective access time**: with TLB hit rate \`h\`, memory time \`m\` and TLB time \`t\`: \`h · (t + m) + (1 − h) · (t + (levels + 1) · m)\`.

## Page faults
The CPU finds an entry marked not present and traps to the kernel, which decides:

1. **Invalid address** → segmentation fault; the process is killed.
2. **Valid, never touched** (new heap or stack page) → give it a zeroed frame. This is *demand paging*: memory you allocate costs nothing until you touch it.
3. **Valid, on disk** (swapped out or a mapped file) → find a free frame (maybe evicting another page), read the page in, update the table, and re-run the instruction. This takes milliseconds: about 100,000 times slower than a normal access.
4. **Write to a copy-on-write page** → copy the page, then let the write go on.

## Page replacement
When no frame is free, which page should go?

| Policy | Rule | Notes |
| --- | --- | --- |
| FIFO | oldest loaded | simple; can get **worse with more frames** (Belady's anomaly) |
| Optimal | the one used furthest in the future | impossible in practice; the yardstick |
| LRU | least recently used | close to optimal; exact tracking is too costly |
| Clock (second chance) | sweep a circle; skip and clear pages whose "accessed" bit is set | what real kernels approximate |

**Thrashing**: the processes together need more pages than there are frames, so the system spends its time faulting. Signs: CPU use falls while disk activity rises. Cure: run fewer processes or add memory. The **working set** of a process is the set of pages it used recently; the kernel tries to keep that in memory.

## Fragmentation and allocation
- **Internal**: space wasted inside an allocated block (a 4 KB page for 100 bytes).
- **External**: free space cut into pieces too small to use. Paging removes it for physical memory; heaps still have it.
- **Segmentation**: variable-sized regions (code, stack, heap) with a base and limit. Modern systems use paging, with segments as a logical idea.
- \`malloc\` asks the kernel for big regions (\`brk\`, \`mmap\`) and cuts them up itself using free lists by size class, so most allocations need no system call.

## Stack and heap
| | Stack | Heap |
| --- | --- | --- |
| Holds | call frames: return address, local variables | objects that outlive a call |
| Allocation | move one pointer | search free lists |
| Freed | automatically on return | explicitly or by a garbage collector |
| Limit | small (about 8 MB) → stack overflow on deep recursion | large |

In Python every object lives on the heap; the stack holds frames with references to them. That is why deep recursion hits \`RecursionError\` long before memory runs out.

\`\`\`py
from collections import OrderedDict

def fifo(refs, frames):
    mem, order, faults = set(), [], 0
    for p in refs:
        if p not in mem:
            faults += 1
            if len(mem) == frames:
                mem.discard(order.pop(0))
            mem.add(p)
            order.append(p)
    return faults

def lru(refs, frames):
    mem, faults = OrderedDict(), 0
    for p in refs:
        if p in mem:
            mem.move_to_end(p)
        else:
            faults += 1
            if len(mem) == frames:
                mem.popitem(last=False)
            mem[p] = True
    return faults

def optimal(refs, frames):
    mem, faults = [], 0
    for i, p in enumerate(refs):
        if p in mem:
            continue
        faults += 1
        if len(mem) == frames:
            later = refs[i + 1:]
            victim = max(mem, key=lambda q: later.index(q) if q in later else len(later) + 1)
            mem.remove(victim)
        mem.append(p)
    return faults

refs = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]
print(fifo(refs, 3), fifo(refs, 4))      # 9 then 10: more frames, more faults (Belady)
print(lru(refs, 3), optimal(refs, 3))

def translate(vaddr, table, page_size=4096):
    page, offset = divmod(vaddr, page_size)
    if page not in table:
        return "page fault"
    return table[page] * page_size + offset

print(translate(8200, {0: 5, 2: 9}), translate(4100, {0: 5, 2: 9}))
\`\`\``);

T("Operating systems", "os-concurrency-primitives", "Concurrency: locks, semaphores, monitors and the classic problems", "reference", `
Two threads that share data and can be interrupted at any instruction will, sooner or later, interleave badly.

## Why \`count += 1\` is not safe
It is three steps: read \`count\`, add one, write it back. If thread A reads 5, is paused, thread B reads 5 and writes 6, then A writes 6, one update is lost. This is a **race condition**. The code that touches the shared data is a **critical section**. A correct solution needs:

1. **Mutual exclusion**: at most one thread inside.
2. **Progress**: if nobody is inside, someone who wants in gets in.
3. **Bounded waiting**: nobody waits for ever.

\`\`\`py
def increment(shared):
    value = shared["count"]        # read
    yield                          # the thread can be paused here
    shared["count"] = value + 1    # write back a stale value

shared = {"count": 0}
a, b = increment(shared), increment(shared)
next(a); next(b)                   # both read 0
for t in (a, b):
    try: next(t)
    except StopIteration: pass
print(shared["count"])             # 1, not 2: one update was lost
\`\`\`

## How a lock is built
A lock cannot be built from ordinary reads and writes alone, because "check that it is free, then take it" is itself a race. The CPU provides an **atomic** instruction, such as *compare-and-swap*: "if this memory holds X, set it to Y, and tell me whether you did", done as one indivisible step.

- **Spinlock**: loop on compare-and-swap until it succeeds. Good only when the wait is shorter than a context switch.
- **Mutex**: try once; if taken, ask the kernel to put the thread to sleep until the holder releases (Linux: \`futex\`). No CPU is burned while waiting.

## The tools
| Tool | What it is | Use it for |
| --- | --- | --- |
| Mutex | one holder; only the holder may unlock | protecting a critical section |
| Semaphore | a counter with \`wait\` (decrement, sleep if it would go below 0) and \`signal\` (increment, wake one) | limiting to N users; signalling between threads |
| Condition variable | "sleep until someone says the state changed", always used with a mutex and a \`while\` loop | waiting for a condition (queue not empty) |
| Monitor | an object whose methods all hold one lock, plus condition variables | Java \`synchronized\`, Python \`with lock\` |
| Read-write lock | many readers or one writer | read-heavy data |
| Atomic variable | single values updated with compare-and-swap | counters, flags |

**Why \`while\` and not \`if\` around a condition wait:** between being woken and getting the lock back, another thread may have taken the item; also, wake-ups can happen for no reason. Always re-check.

## Producer and consumer (bounded buffer)
Producers must wait when the buffer is full; consumers when it is empty. Two counting semaphores (\`empty\` slots, \`full\` slots) and one mutex. Taking the mutex **before** the semaphore deadlocks: a producer would hold the mutex while sleeping on a full buffer, and no consumer could get in to empty it.

\`\`\`py
# Threads cannot be started in this page, so each "thread" is a generator and
# \`yield\` marks a point where the scheduler may switch to another one.
import collections, random

class Semaphore:
    def __init__(self, n): self.n = n
    def try_acquire(self):
        if self.n == 0: return False
        self.n -= 1
        return True
    def release(self): self.n += 1

buf, SIZE = collections.deque(), 3
empty, full = Semaphore(SIZE), Semaphore(0)
out, peak = [], 0

def producer(n):
    for i in range(n):
        while not empty.try_acquire():     # wait for a free slot
            yield
        buf.append(i)                      # critical section (no yield inside = mutex held)
        full.release()                     # one more item
        yield

def consumer(n):
    for _ in range(n):
        while not full.try_acquire():      # wait for an item
            yield
        out.append(buf.popleft())
        empty.release()
        yield

random.seed(1)
tasks = [producer(10), consumer(10)]
while tasks:
    t = random.choice(tasks)               # an arbitrary interleaving
    try:
        next(t)
        peak = max(peak, len(buf))
    except StopIteration:
        tasks.remove(t)
print(out, "largest buffer:", peak)
\`\`\`

## Readers and writers
Many readers may read together; a writer needs to be alone. The simple solution (count the readers; the first reader locks out writers, the last lets them in) can **starve writers** when readers keep arriving. The fair version makes new readers queue behind a waiting writer.

## Dining philosophers
Five philosophers, five forks, each needs both neighbours' forks. If all pick up the left fork at once, nobody can get the right one: **deadlock**. Fixes:

- **Order the resources**: always take the lower-numbered fork first. A cycle of waiting becomes impossible.
- Let at most four sit down at once (a semaphore of 4).
- Take both forks or neither, inside one lock.

\`\`\`py
# Simulated with generators: \`yield\` is where a thread could be paused.
def run(order_forks, rounds=3, N=5):
    holder = [None] * N
    meals = [0] * N

    def philosopher(i):
        first, second = order_forks(i, N)
        for _ in range(rounds):
            for f in (first, second):
                while holder[f] is not None:
                    yield "waiting"
                holder[f] = i
                yield "took"
            meals[i] += 1
            holder[first] = holder[second] = None
            yield "ate"

    tasks = {i: philosopher(i) for i in range(N)}
    while tasks:
        states = {}
        for i in list(tasks):              # round robin: the worst case for the naive order
            try:
                states[i] = next(tasks[i])
            except StopIteration:
                del tasks[i]
        if tasks and all(v == "waiting" for v in states.values()):
            return "deadlock", meals
    return "finished", meals

print(run(lambda i, N: (i, (i + 1) % N)))                 # everyone takes the left fork first
print(run(lambda i, N: tuple(sorted((i, (i + 1) % N)))))  # global order: lower number first
\`\`\`

## Other failures
- **Deadlock**: threads wait on each other in a cycle; nothing moves.
- **Livelock**: threads keep reacting to each other and changing state, but no work gets done (two people stepping aside in a corridor).
- **Starvation**: one thread never gets its turn although others progress.

**Python:** the GIL makes each bytecode atomic, not each statement. \`count += 1\` across threads can still lose updates. Use \`threading.Lock\`, or \`queue.Queue\`, which is a ready-made bounded buffer. (The examples here simulate threads with generators because this page's Python cannot start real threads.)`);

T("Operating systems", "os-deadlock-bankers", "Deadlock: conditions, detection and the banker's algorithm", "reference", `
A set of processes is deadlocked when each waits for a resource held by another in the set.

## The four conditions (all must hold)
1. **Mutual exclusion**: the resource cannot be shared.
2. **Hold and wait**: a process holds one resource while waiting for another.
3. **No preemption**: a resource cannot be taken away.
4. **Circular wait**: a cycle P1 → P2 → … → P1 of "waits for".

Break any one and deadlock is impossible. That is **prevention**:

| Break | How | Cost |
| --- | --- | --- |
| Mutual exclusion | make it shareable (read-only), or spool | rarely possible |
| Hold and wait | ask for everything at once | low use of resources; starvation |
| No preemption | if a request fails, release what you hold and retry | work may be lost |
| Circular wait | number the resources; always acquire in increasing order | the practical one: **lock ordering** |

## The other strategies
- **Avoidance**: grant a request only if the system stays in a *safe state* (banker's algorithm below). Needs each process's maximum claim in advance.
- **Detection and recovery**: let it happen; look for a cycle in the wait-for graph now and then; kill or roll back a victim. Databases do this.
- **Ignore it** (the "ostrich" approach): what general-purpose operating systems do for user programs, because prevention costs more than the rare deadlock.

## Banker's algorithm
A state is **safe** if there is some order in which every process can finish, each one getting its remaining need from what is free plus what earlier finishers return.

- \`available[j]\`: free units of resource \`j\`.
- \`allocation[i][j]\`: what process \`i\` holds.
- \`need[i][j] = max[i][j] − allocation[i][j]\`.

Safety check: repeatedly find a process whose need ≤ available; pretend it runs and returns its allocation; mark it done. If all get marked, the state is safe. To handle a request: pretend to grant it, run the safety check, and undo it if the result is unsafe.

Unsafe does not mean deadlocked; it means deadlock can no longer be ruled out.

\`\`\`py
def safe_sequence(available, allocation, need):
    work, n = available[:], len(allocation)
    done, order = [False] * n, []
    progress = True
    while progress:
        progress = False
        for i in range(n):
            if not done[i] and all(x <= w for x, w in zip(need[i], work)):
                work = [w + a for w, a in zip(work, allocation[i])]
                done[i] = progress = True
                order.append(i)
    return order if all(done) else None

allocation = [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]]
maximum    = [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]]
need = [[m - a for m, a in zip(mr, ar)] for mr, ar in zip(maximum, allocation)]
print(safe_sequence([3, 3, 2], allocation, need))        # a safe order exists
print(safe_sequence([0, 1, 0], allocation, need))        # None: unsafe

def has_cycle(waits_for):                                 # detection on a wait-for graph
    state = {}
    def visit(u):
        state[u] = 1
        for v in waits_for.get(u, []):
            if state.get(v) == 1 or (v not in state and visit(v)):
                return True
        state[u] = 2
        return False
    return any(u not in state and visit(u) for u in waits_for)

print(has_cycle({"A": ["B"], "B": ["C"], "C": ["A"]}), has_cycle({"A": ["B"], "B": ["C"]}))
\`\`\``);

T("Operating systems", "os-files-disks-io", "File systems, disks and I/O", "reference", `
A disk is a huge array of blocks. A file system turns it into named files in folders.

## What a file is on disk
- **Inode**: a file's record: size, owner, permissions, times, and where its data blocks are. It does **not** contain the name.
- **Directory**: a file whose content is a table of \`name → inode number\`.
- **Hard link**: a second name for the same inode. The inode counts its links and is freed when the count reaches zero and no process has it open.
- **Soft (symbolic) link**: a small file holding a path. It can cross file systems and can dangle.
- **File descriptor**: a small integer in a per-process table that points to an open-file record (position, mode), which points to the inode. 0, 1 and 2 are standard input, output and error.

## Finding the blocks
| Method | How | Good | Bad |
| --- | --- | --- | --- |
| Contiguous | start + length | fastest reads | files cannot grow; fragmentation |
| Linked (FAT) | each block names the next (in a table) | simple | random access walks the chain |
| Indexed (inodes) | inode holds 12 direct pointers, then single, double and triple indirect blocks | fast random access, big files | extra reads for big files |
| Extents (ext4, NTFS) | list of (start, length) runs | compact and fast | |

With 4 KB blocks and 4-byte pointers, one indirect block holds 1,024 pointers: 12 direct blocks cover 48 KB, single indirect 4 MB more, double indirect 4 GB more.

## Surviving a crash
Creating a file changes several blocks (inode, directory, free-space map). Power loss between them leaves the disk inconsistent. A **journaling** file system first writes "I am about to do these changes" to a log, then does them, then marks the entry done. After a crash it replays or discards incomplete entries: seconds instead of a full disk scan. Copy-on-write file systems (ZFS, Btrfs) never overwrite: they write new blocks and switch one root pointer.

## The page cache and why \`fsync\` exists
\`write\` copies your bytes into the kernel's memory (the page cache) and returns. The kernel writes them to the device later. This makes writes fast, and means data can be lost if power fails. \`fsync(fd)\` blocks until the device has the data. Databases call it at every commit.

## Disks
- **Hard disk**: platters and a moving head. Cost of a read = seek (move the head, about 5 ms) + rotation + transfer. Sequential reads are 100 times faster than random ones.
- **SSD**: no moving parts; random reads are fast (about 0.1 ms). Flash cells are erased in large blocks and wear out, so the drive's controller remaps writes (wear levelling).

Disk scheduling for hard disks (requests at tracks; head position given):

- **FCFS**: in arrival order.
- **SSTF**: nearest request first; can starve far ones.
- **SCAN (elevator)**: sweep to one end serving requests, then back.
- **C-SCAN**: sweep one way only, then jump back; more even waits.
- **LOOK / C-LOOK**: like SCAN, but turn at the last request instead of the edge.

## RAID
| Level | Layout | Survives | Notes |
| --- | --- | --- | --- |
| 0 | striping | nothing | speed only |
| 1 | mirroring | one disk | half the capacity |
| 5 | striping + one parity block per stripe | one disk | parity is the XOR of the data blocks |
| 6 | two parities | two disks | |
| 10 | mirrors, striped | one per mirror | fast and safe, costly |

## How programs wait for I/O
- **Blocking**: the thread sleeps until data is ready. Simple; one thread per connection.
- **Non-blocking + polling**: the call returns "not ready"; wasteful if you loop.
- **I/O multiplexing** (\`select\`, \`poll\`, \`epoll\`): one thread asks "which of these 10,000 sockets are ready?" This is what event loops (\`asyncio\`, Node.js, nginx) are built on.
- **Asynchronous I/O**: start the operation; get told when it is finished.
- **DMA**: the device copies data straight into memory and raises one interrupt at the end, instead of one per byte.

\`\`\`py
def total_seek(order, head):
    moved = 0
    for t in order:
        moved += abs(t - head)
        head = t
    return moved

def sstf(reqs, head):
    left, order = reqs[:], []
    while left:
        nxt = min(left, key=lambda t: abs(t - head))
        left.remove(nxt)
        order.append(nxt)
        head = nxt
    return order

def look(reqs, head):                 # going up first
    up = sorted(t for t in reqs if t >= head)
    down = sorted((t for t in reqs if t < head), reverse=True)
    return up + down

reqs, head = [98, 183, 37, 122, 14, 124, 65, 67], 53
print(total_seek(reqs, head), total_seek(sstf(reqs, head), head), total_seek(look(reqs, head), head))

def parity(blocks):                   # RAID 5: rebuild a lost block from the others
    p = 0
    for b in blocks:
        p ^= b
    return p

data = [0b1011, 0b0110, 0b1100]
p = parity(data)
print(parity([data[0], data[2], p]) == data[1])
\`\`\``);

T("Operating systems", "os-ipc-signals", "Inter-process communication, signals and containers", "reference", `
Processes have separate memory, so they need the kernel's help to talk.

| Mechanism | What it is | When |
| --- | --- | --- |
| Pipe | one-way byte stream between related processes (a shell pipeline) | shell pipelines |
| Named pipe (FIFO) | a pipe with a name in the file system | unrelated processes on one machine |
| Message queue | kernel-held queue of discrete messages | decoupled sender and receiver |
| Shared memory | the same frames mapped into both processes | fastest (no copying); needs your own locking |
| Socket | two-way channel, local or over a network | everything networked |
| Signal | a small asynchronous notification | "stop", "child exited", "reload config" |
| File / memory-mapped file | both read and write the same file | simple persistence |

## Pipes in detail
A pipe is a small buffer in the kernel (64 KB on Linux) with a read end and a write end. A writer blocks when it is full; a reader blocks when it is empty; a reader gets end-of-file when every write end is closed. \`ls | wc\` works like this: the shell creates a pipe, forks twice, points the first child's output and the second child's input at the pipe's two ends, and exec-s the programs.

## Signals
The kernel interrupts the process and runs its handler (or the default action).

| Signal | Sent when | Default |
| --- | --- | --- |
| \`SIGINT\` | Ctrl+C | terminate |
| \`SIGTERM\` | polite "please exit" (\`kill\`) | terminate; can be handled to clean up |
| \`SIGKILL\` | \`kill -9\` | terminate; **cannot** be caught |
| \`SIGSEGV\` | invalid memory access | terminate with core dump |
| \`SIGCHLD\` | a child exited | ignore |
| \`SIGSTOP\` / \`SIGCONT\` | pause / resume | cannot be caught / continue |

Graceful shutdown = handle \`SIGTERM\`: stop taking new work, finish what is in flight, flush, exit.

## Threads, processes, coroutines
| | Process | Thread | Coroutine (\`async\`) |
| --- | --- | --- | --- |
| Scheduled by | kernel | kernel | your program's event loop |
| Memory | separate | shared | shared |
| Switch cost | highest | medium | a function call |
| Uses many cores | yes | yes (not for Python code, because of the GIL) | no |
| Best for | isolation, CPU work in Python | blocking I/O | very many waiting connections |

## Virtual machines and containers
- **Virtual machine**: a hypervisor pretends to be hardware; each VM runs its own kernel. Strong isolation, heavier.
- **Container**: an ordinary process that the kernel has given a restricted view: **namespaces** (its own process ids, network, mount points) and **cgroups** (limits on CPU and memory). All containers share the host kernel. Starts in milliseconds.

\`\`\`py
from collections import deque

# Message passing instead of shared memory. Each worker is a generator standing in
# for a process; the only thing they share is the two queues.
jobs, results = deque(), []

def worker(name):
    while True:
        while not jobs:
            yield                      # blocked on an empty queue
        n = jobs.popleft()
        if n is None:                  # the "poison pill" that tells a worker to stop
            return
        results.append((name, n, n * n))
        yield

workers = [worker(w) for w in "ABC"]
for n in range(6): jobs.append(n)
for _ in workers: jobs.append(None)
while workers:
    for w in workers[:]:
        try:
            next(w)
        except StopIteration:
            workers.remove(w)
print(results)
\`\`\`

## Quick answers
- **Why is a thread switch cheaper than a process switch?** Same address space: no page-table change and no TLB flush.
- **What is shared between threads?** Code, heap, globals, open files. Not shared: stack, registers, program counter.
- **What is a daemon?** A background process with no terminal.
- **What does \`kill -9\` skip?** Every clean-up handler; buffers are not flushed.`);
