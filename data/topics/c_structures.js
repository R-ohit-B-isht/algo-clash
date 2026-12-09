T("Data structures", "dynamic-array", "Dynamic array (Python list)", "Index O(1), append O(1) amortised, insert O(n)", `
A list is a block of slots. When it fills, Python allocates a larger block and copies everything over. Because the block grows by a fraction each time, the copying averages out to O(1) per append: this is **amortised** cost.

\`\`\`py
class DynamicArray:
    def __init__(self):
        self.cap, self.n, self.data = 1, 0, [None]
    def append(self, x):
        if self.n == self.cap:
            self.cap *= 2
            self.data = self.data + [None] * (self.cap - self.n)   # copy to a bigger block
        self.data[self.n] = x
        self.n += 1
    def get(self, i):
        return self.data[i]

a = DynamicArray()
for i in range(10):
    a.append(i * i)
print(a.get(7), a.n, a.cap)
\`\`\`

Why doubling is cheap: the copies cost 1 + 2 + 4 + … + n, which is less than 2n in total.`);

T("Data structures", "hash-table", "Hash table (dict and set)", "Insert, find, delete O(1) average", `
A hash function turns a key into a bucket index. Two keys can land in the same bucket (a collision), so each bucket holds a short list.

\`\`\`py
class HashMap:
    def __init__(self, size=8):
        self.buckets = [[] for _ in range(size)]
        self.n = 0
    def _bucket(self, key):
        return self.buckets[hash(key) % len(self.buckets)]
    def put(self, key, value):
        b = self._bucket(key)
        for pair in b:
            if pair[0] == key:
                pair[1] = value
                return
        b.append([key, value])
        self.n += 1
        if self.n > 2 * len(self.buckets):       # keep buckets short
            old = [p for b in self.buckets for p in b]
            self.buckets = [[] for _ in range(2 * len(self.buckets))]
            self.n = 0
            for k, v in old:
                self.put(k, v)
    def get(self, key, default=None):
        for k, v in self._bucket(key):
            if k == key:
                return v
        return default

m = HashMap()
for i, w in enumerate("the quick brown fox jumps over the lazy dog".split()):
    m.put(w, i)
print(m.get("the"), m.get("fox"), m.get("cat", -1))
\`\`\`

- **Chaining** (above) stores a list per bucket. **Open addressing** stores entries in the table itself and probes for the next free slot; Python's dict does this.
- **Load factor** = entries ÷ buckets. Resize when it grows too large.
- Keys must be hashable: numbers, strings, tuples. Not lists, sets or dicts. Use \`tuple(a)\` or \`frozenset(s)\`.
- Worst case is O(n) if every key collides; you can say "O(1) on average" in interviews.`);

T("Data structures", "linked-lists", "Linked lists: singly, doubly, circular", "Insert/delete at a known node O(1), search O(n)", `
\`\`\`py
class Node:
    def __init__(self, val):
        self.val, self.prev, self.next = val, None, None

class DoublyLinkedList:
    def __init__(self):
        self.head, self.tail = Node(None), Node(None)      # sentinels: no edge cases
        self.head.next, self.tail.prev = self.tail, self.head
    def add_back(self, node):
        last = self.tail.prev
        last.next = node; node.prev = last
        node.next = self.tail; self.tail.prev = node
    def remove(self, node):
        node.prev.next, node.next.prev = node.next, node.prev
    def values(self):
        out, cur = [], self.head.next
        while cur is not self.tail:
            out.append(cur.val); cur = cur.next
        return out

d = DoublyLinkedList()
nodes = [Node(v) for v in "abcd"]
for n in nodes:
    d.add_back(n)
d.remove(nodes[1])
print(d.values())
\`\`\`

- **Singly linked**: each node points to the next. To delete a node you need the one before it.
- **Doubly linked**: also points back, so a node can remove itself in O(1). This is what an LRU cache needs.
- **Circular**: the last node points to the first. Used for round-robin scheduling and the Josephus problem.

## The five moves that solve most list problems
- **Dummy head**: start with \`dummy = ListNode(0, head)\` and return \`dummy.next\`.
- **Reverse**: \`prev, cur = None, head\`; loop \`cur.next, prev, cur = prev, cur, cur.next\`.
- **Fast and slow**: slow moves 1, fast moves 2. Fast at the end means slow is in the middle; if they meet there is a cycle.
- **Gap of n**: move one pointer n steps first to find the n-th node from the end.
- **Merge**: build a new list by always taking the smaller head.`);

T("Data structures", "floyd-cycle", "Floyd's cycle detection", "O(n) time, O(1) space", `
Slow moves one step, fast moves two. If there is a cycle they must meet. To find where the cycle starts, move one pointer back to the head and advance both one step at a time; they meet at the entrance.

\`\`\`py
def cycle_start(nxt, head):
    slow = fast = head
    while True:
        slow = nxt[slow]
        fast = nxt[nxt[fast]]
        if slow == fast:
            break
    slow = head
    while slow != fast:
        slow, fast = nxt[slow], nxt[fast]
    return slow

# find the duplicate in [1, 3, 4, 2, 2] by treating values as "next" pointers
print(cycle_start([1, 3, 4, 2, 2], 0))
\`\`\`

Why it works: when they meet, the distance from the head to the entrance equals the distance from the meeting point onward to the entrance (mod the cycle length).`);

T("Data structures", "stack-queue-deque", "Stack, queue, deque, circular buffer", "All end operations O(1)", `
\`\`\`py
from collections import deque

stack = []
stack.append(1); stack.append(2)
print(stack.pop(), stack[-1])          # last in, first out

q = deque([1, 2, 3])
q.append(4)
print(q.popleft(), q[0], q[-1])        # first in, first out

class CircularQueue:                   # fixed size, no shifting
    def __init__(self, k):
        self.a, self.head, self.n = [None] * k, 0, 0
    def push(self, x):
        if self.n == len(self.a):
            return False
        self.a[(self.head + self.n) % len(self.a)] = x
        self.n += 1
        return True
    def pop(self):
        if not self.n:
            return None
        x = self.a[self.head]
        self.head = (self.head + 1) % len(self.a)
        self.n -= 1
        return x

c = CircularQueue(2)
print(c.push(1), c.push(2), c.push(3), c.pop(), c.push(3), c.pop(), c.pop())
\`\`\`

- Never use \`list.pop(0)\` as a queue: it is O(n). Use \`deque.popleft()\`.
- **Queue from two stacks**: push onto one; to pop, pour it into the other when the other is empty. Amortised O(1).
- **Stack from one queue**: after each push, rotate the queue so the new item is at the front.
- **Min stack**: store \`(value, minimum so far)\` pairs.`);

T("Data structures", "monotonic-stack", "Monotonic stack", "O(n): each element is pushed and popped once", `
Keep a stack whose values stay in sorted order. When a new value breaks the order, pop: the new value is the "next greater" for everything popped.

\`\`\`py
def next_greater(a):
    out, stack = [-1] * len(a), []          # stack holds indexes of values still waiting
    for i, x in enumerate(a):
        while stack and a[stack[-1]] < x:
            out[stack.pop()] = x
        stack.append(i)
    return out

def largest_rectangle(heights):
    best, stack = 0, []
    for i, h in enumerate(heights + [0]):   # the 0 flushes the stack at the end
        start = i
        while stack and stack[-1][1] > h:
            start, height = stack.pop()
            best = max(best, height * (i - start))
        stack.append((start, h))
    return best

print(next_greater([2, 1, 2, 4, 3]))
print(largest_rectangle([2, 1, 5, 6, 2, 3]))
\`\`\`

- **Next greater**: pop while the top is smaller (stack is decreasing).
- **Next smaller**: pop while the top is larger (stack is increasing).
- **Previous greater/smaller**: after popping, the new top is the answer for the current element.
- **Circular array**: loop over the indexes twice using \`i % n\`.
- Used in: daily temperatures, stock span, trapping rain water, histogram, remove k digits, sum of subarray minimums.`);

T("Data structures", "monotonic-queue", "Monotonic queue (sliding window maximum)", "O(n)", `
A deque of indexes whose values decrease from front to back. The front is always the window maximum. A new value removes every smaller value from the back, because those can never be the maximum again.

\`\`\`py
from collections import deque

def window_max(a, k):
    dq, out = deque(), []
    for i, x in enumerate(a):
        while dq and a[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:            # the front has left the window
            dq.popleft()
        if i >= k - 1:
            out.append(a[dq[0]])
    return out

print(window_max([1, 3, -1, -3, 5, 3, 6, 7], 3))
\`\`\`

The same idea speeds up DP of the form \`dp[i] = best(dp[i-k..i-1]) + cost\`, and "shortest subarray with sum at least k" when numbers can be negative.`);

T("Data structures", "binary-heap", "Binary heap and priority queue", "Push/pop O(log n), peek O(1), build O(n)", `
A complete binary tree stored in a list: the children of index i are at 2i + 1 and 2i + 2. Every parent is ≤ its children, so the minimum is always at index 0.

\`\`\`py
class MinHeap:
    def __init__(self):
        self.a = []
    def push(self, x):
        a = self.a
        a.append(x)
        i = len(a) - 1
        while i and a[(i - 1) // 2] > a[i]:               # sift up
            a[i], a[(i - 1) // 2] = a[(i - 1) // 2], a[i]
            i = (i - 1) // 2
    def pop(self):
        a = self.a
        a[0], a[-1] = a[-1], a[0]
        top, i = a.pop(), 0
        while True:                                       # sift down
            small = i
            for c in (2 * i + 1, 2 * i + 2):
                if c < len(a) and a[c] < a[small]:
                    small = c
            if small == i:
                return top
            a[i], a[small] = a[small], a[i]
            i = small

h = MinHeap()
for x in [5, 3, 8, 1, 9, 2]:
    h.push(x)
print([h.pop() for _ in range(6)])
\`\`\`

In Python use \`heapq\`:

\`\`\`py
import heapq

h = [5, 3, 8]
heapq.heapify(h)                 # O(n)
heapq.heappush(h, 1)
print(heapq.heappop(h), h[0])

# max-heap: push negatives
mx = [-x for x in [5, 3, 8]]
heapq.heapify(mx)
print(-heapq.heappop(mx))

# k largest with a min-heap of size k: O(n log k)
def k_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return sorted(heap, reverse=True)

print(k_largest([3, 2, 1, 5, 6, 4], 2))
\`\`\`

- For the **k largest** keep a **min**-heap of size k (the smallest of the big ones is on top, ready to be evicted).
- Push tuples \`(priority, tie_breaker, item)\` to order by priority.
- There is no "decrease key": push a new entry and skip stale ones when popped (lazy deletion).`);

T("Data structures", "two-heaps", "Two heaps (running median)", "Add O(log n), median O(1)", `
Keep the smaller half in a max-heap and the larger half in a min-heap, with sizes differing by at most one. The median is on top of one or both.

\`\`\`py
import heapq

class MedianFinder:
    def __init__(self):
        self.lo, self.hi = [], []          # lo is a max-heap stored as negatives
    def add(self, x):
        heapq.heappush(self.lo, -x)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))     # largest of lo moves up
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))
    def median(self):
        if len(self.lo) > len(self.hi):
            return -self.lo[0]
        return (-self.lo[0] + self.hi[0]) / 2

m = MedianFinder()
out = []
for x in [5, 15, 1, 3]:
    m.add(x)
    out.append(m.median())
print(out)
\`\`\`

The same shape solves "IPO" style problems: one heap holds what you can afford, the other what you cannot yet.`);

T("Data structures", "k-way-merge", "K-way merge", "O(n log k)", `
Put the first item of each sorted list in a heap. Pop the smallest, then push the next item from the same list.

\`\`\`py
import heapq

def merge_k(lists):
    heap = [(lst[0], i, 0) for i, lst in enumerate(lists) if lst]
    heapq.heapify(heap)
    out = []
    while heap:
        val, i, j = heapq.heappop(heap)
        out.append(val)
        if j + 1 < len(lists[i]):
            heapq.heappush(heap, (lists[i][j + 1], i, j + 1))
    return out

print(merge_k([[1, 4, 5], [1, 3, 4], [2, 6]]))
\`\`\`

Use it for: merge k sorted lists, k-th smallest in a sorted matrix, smallest range covering k lists, k pairs with smallest sums.`);

T("Data structures", "trie", "Trie (prefix tree)", "Insert and search O(length of word)", `
\`\`\`py
class Trie:
    def __init__(self):
        self.root = {}
    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True                    # marks the end of a word
    def _walk(self, s):
        node = self.root
        for ch in s:
            if ch not in node:
                return None
            node = node[ch]
        return node
    def search(self, word):
        node = self._walk(word)
        return bool(node and "$" in node)
    def starts_with(self, prefix):
        return self._walk(prefix) is not None
    def complete(self, prefix):
        out = []
        def dfs(node, path):
            if "$" in node:
                out.append(prefix + path)
            for ch in sorted(k for k in node if k != "$"):
                dfs(node[ch], path + ch)
        start = self._walk(prefix)
        if start:
            dfs(start, "")
        return out

t = Trie()
for w in ["apple", "app", "apt", "bat"]:
    t.insert(w)
print(t.search("app"), t.search("ap"), t.starts_with("ap"), t.complete("ap"))
\`\`\`

- **Wildcard search** (\`.\` matches any letter): at a dot, try every child with DFS.
- **Word search on a grid**: walk the trie and the grid together so dead prefixes are abandoned early.
- **Maximum XOR**: a trie over the bits of each number; at each bit, go the opposite way if you can.`);

T("Data structures", "union-find", "Union-find (disjoint set union)", "Nearly O(1) per operation", `
Tracks which items belong to the same group. Each group is a tree; \`find\` returns the root. Two optimisations make it almost constant time: path compression and union by size.

\`\`\`py
class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n
        self.groups = n
    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]     # path compression
            x = self.parent[x]
        return x
    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False                 # already connected: this edge closes a cycle
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a
        self.size[a] += self.size[b]
        self.groups -= 1
        return True

d = DSU(5)
print(d.union(0, 1), d.union(1, 2), d.union(0, 2), d.groups, d.find(2) == d.find(0))
\`\`\`

Use it for: number of connected components, redundant connection (cycle in an undirected graph), accounts merge, Kruskal's minimum spanning tree, "are these two connected yet?" as edges arrive.

It cannot remove edges. For that, process the events in reverse and add edges instead.`);

T("Data structures", "lru-lfu", "LRU and LFU cache design", "get and put O(1)", `
**LRU** evicts the least recently used key. You need fast lookup (a dict) and fast reordering (a doubly linked list). Python's \`OrderedDict\` is exactly that pair.

\`\`\`py
from collections import OrderedDict, defaultdict

class LRUCache:
    def __init__(self, capacity):
        self.cap, self.d = capacity, OrderedDict()
    def get(self, key):
        if key not in self.d:
            return -1
        self.d.move_to_end(key)             # mark as most recent
        return self.d[key]
    def put(self, key, value):
        self.d[key] = value
        self.d.move_to_end(key)
        if len(self.d) > self.cap:
            self.d.popitem(last=False)      # evict the oldest

c = LRUCache(2)
c.put(1, 1); c.put(2, 2); c.get(1); c.put(3, 3)
print(c.get(2), c.get(1), c.get(3))
\`\`\`

**LFU** evicts the least frequently used key, breaking ties by least recent. Keep one ordered dict per frequency, and remember the smallest frequency in use.

\`\`\`py
from collections import OrderedDict, defaultdict

class LFUCache:
    def __init__(self, capacity):
        self.cap, self.val, self.freq = capacity, {}, {}
        self.groups, self.minf = defaultdict(OrderedDict), 0
    def _touch(self, key):
        f = self.freq[key]
        del self.groups[f][key]
        if not self.groups[f] and self.minf == f:
            self.minf += 1
        self.freq[key] = f + 1
        self.groups[f + 1][key] = None
    def get(self, key):
        if key not in self.val:
            return -1
        self._touch(key)
        return self.val[key]
    def put(self, key, value):
        if self.cap == 0:
            return
        if key in self.val:
            self.val[key] = value
            return self._touch(key)
        if len(self.val) == self.cap:
            old, _ = self.groups[self.minf].popitem(last=False)
            del self.val[old], self.freq[old]
        self.val[key], self.freq[key], self.minf = value, 1, 1
        self.groups[1][key] = None

c = LFUCache(2)
c.put(1, 1); c.put(2, 2); c.get(1); c.put(3, 3)
print(c.get(2), c.get(3), c.get(1))
\`\`\`

In an interview, be ready to write the doubly linked list by hand: two sentinel nodes, \`remove(node)\` and \`add_to_front(node)\`.`);

T("Data structures", "design-patterns-ds", "Design problems: combining structures", "varies", `
Design questions are solved by pairing structures so each covers the other's weakness.

- **Insert, delete, get random in O(1)**: a list of values plus a dict from value to its index. To delete, swap the value with the last one and pop.
- **Min stack**: each entry stores the minimum so far.
- **Time-based key-value store**: a dict of lists of \`(time, value)\`; binary search the list.
- **Hit counter / rate limiter**: a deque of timestamps; drop old ones from the left.
- **Browser history**: a list and a current index; visiting truncates the list.
- **Twitter feed**: per-user lists of \`(time, tweet)\`; merge the newest from followed users with a heap.
- **Autocomplete**: a trie whose nodes store their top suggestions.
- **Iterator over nested data**: a stack of iterators; flatten lazily.

\`\`\`py
import random

class RandomizedSet:
    def __init__(self):
        self.vals, self.pos = [], {}
    def insert(self, x):
        if x in self.pos:
            return False
        self.pos[x] = len(self.vals)
        self.vals.append(x)
        return True
    def remove(self, x):
        if x not in self.pos:
            return False
        i, last = self.pos[x], self.vals[-1]
        self.vals[i], self.pos[last] = last, i       # move the last value into the hole
        self.vals.pop()
        del self.pos[x]
        return True
    def get_random(self):
        return random.choice(self.vals)

s = RandomizedSet()
print(s.insert(1), s.insert(2), s.remove(1), s.insert(2), s.get_random())
\`\`\``);
