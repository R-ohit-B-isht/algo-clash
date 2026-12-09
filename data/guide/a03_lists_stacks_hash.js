G("algo", "Linked Lists", "linked-lists", "Linked lists", "Nodes joined by pointers: cheap to splice, slow to reach.", { mins: 7, level: "Beginner",
  learn: ["What a node is", "Why insert and delete are O(1) once you are there", "Why reaching index i is O(n)"],
  code: `
class Node:
    def __init__(self, val, next=None):
        self.val, self.next = val, next

head = Node(3, Node(7, Node(9)))

def insert_after(node, val):
    node.next = Node(val, node.next)   # O(1)

def delete_after(node):
    node.next = node.next.next         # O(1)

cur = head
while cur:                             # O(n) walk
    cur = cur.next` }, [
  { t: "Nodes and pointers", k: "Concept", x: "Each node holds a value and a reference to the next node. The nodes can live anywhere in memory; only the pointers give the order. The last one points at `None`.", hl: [1, 2, 3, 5], s: { t: "list", a: [3, 7, 9], p: { head: 0 } } },
  { t: "Reaching a node", k: "Slow", x: "There is no index arithmetic. To reach the third node you follow two pointers from `head`. Access is O(n).", hl: [13, 14, 15], s: { t: "list", a: [3, 7, 9], p: { head: 0, cur: 2 }, dim: [0, 1], hi: [2], say: "2 hops" } },
  { t: "Insert", k: "Fast", x: "To insert 5 after 3: the new node points at 7, then 3 points at the new node. Nothing shifts. O(1).", hl: [7, 8], n: ["watch", "Order matters. Point the new node onward first, or you lose the rest of the list."], s: { t: "list", a: [3, 5, 7, 9], p: { head: 0 }, hi: [1], say: "two pointer writes" } },
  { t: "Delete", k: "Fast", x: "To remove 7, make the node before it skip over it. Python frees the orphan automatically.", hl: [10, 11], s: { t: "list", a: [3, 5, 7, 9], next: [1, 3, 3, null], p: { head: 0 }, bad: [2], say: "5.next = 9" } },
  { t: "Array or list?", k: "Recap", x: "| | Array | Linked list |\n|---|---|---|\n| Read index i | O(1) | O(n) |\n| Insert / delete at a known spot | O(n) | O(1) |\n| Extra memory | none | one pointer per node |\n\nInterview tip: a **dummy head** node removes most special cases for an empty list.", n: ["say", "\"I will use a dummy node so inserting at the head is not a special case.\""], s: { t: "list", a: ["dummy", 3, 5, 9], p: { head: 1 }, dim: [0] } },
]);
G("algo", "Linked Lists", "doubly-linked", "Doubly linked lists", "A pointer each way lets you remove a node without finding the one before it.", { mins: 5, level: "Beginner",
  learn: ["prev and next pointers", "O(1) removal given the node", "Sentinel head and tail"],
  code: `
class Node:
    def __init__(self, val):
        self.val, self.prev, self.next = val, None, None

def remove(node):                 # O(1), no search
    node.prev.next = node.next
    node.next.prev = node.prev

def insert_after(node, new):
    new.prev, new.next = node, node.next
    node.next.prev = new
    node.next = new` }, [
  { t: "Two pointers per node", k: "Concept", x: "Each node knows its neighbour on both sides, so you can walk in either direction.", hl: [1, 2, 3], s: { t: "list", a: [3, 7, 9], prev: true, p: { head: 0, tail: 2 } } },
  { t: "Remove in O(1)", k: "Fast", x: "With a single link, deleting a node needs the one **before** it, which means a walk. Here the node itself tells you its neighbours: join them and it is gone.", hl: [5, 6, 7], s: { t: "list", a: [3, 7, 9], prev: true, bad: [1], say: "3 ⇄ 9" } },
  { t: "Sentinels", k: "Trick", x: "Keep a fake `head` and `tail` node that never hold data. Every real node then always has a `prev` and a `next`, so the code has no `if node.prev is None` branches.", hl: [9, 10, 11, 12], s: { t: "list", a: ["H", 3, 9, "T"], prev: true, dim: [0, 3] } },
  { t: "Where it is used", k: "Recap", x: "`collections.deque`, the LRU cache, browser history and undo stacks. The cost is one more pointer per node and two more writes per change.", s: { t: "list", a: ["H", 3, 7, 9, "T"], prev: true, dim: [0, 4], ok: [1, 2, 3] } },
]);
G("algo", "Linked Lists", "fast-slow", "Fast and slow pointers", "Two walkers at different speeds find the middle and detect loops.", { mins: 6, level: "Beginner",
  learn: ["Finding the middle in one pass", "Floyd's cycle detection", "Why they must meet"],
  code: `
def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow

def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False` }, [
  { t: "Two speeds", k: "Idea", x: "`slow` moves one node per step and `fast` moves two. Both start at the head.", hl: [2], s: { t: "list", a: [1, 2, 3, 4, 5], p: { slow: 0, fast: 0 } } },
  { t: "The middle", k: "Use 1", x: "When `fast` reaches the end, `slow` has covered half the distance: it is on the middle node. One pass, no length needed.", hl: [3, 4, 5, 6], s: { t: "list", a: [1, 2, 3, 4, 5], p: { slow: 2, fast: 4 }, ok: [2], say: "middle = 3" } },
  { t: "A list with a loop", k: "Use 2", x: "If a node points back to an earlier one, a normal walk never ends. With two speeds, `fast` enters the loop and starts catching `slow` from behind.", hl: [8, 9, 10, 11], s: { t: "list", a: [1, 2, 3, 4, 5], next: [1, 2, 3, 4, 2], p: { slow: 2, fast: 4 }, say: "5 points back to 3" } },
  { t: "They meet", k: "Detect", x: "Inside the loop the gap shrinks by one each step, so they must land on the same node. If `fast` hits `None` instead, there is no loop.", hl: [12, 13], n: ["key", "Compare with `is`, not `==`: you want the same node, not an equal value."], s: { t: "list", a: [1, 2, 3, 4, 5], next: [1, 2, 3, 4, 2], p: { slow: 3, fast: 3 }, hi: [3], say: "slow is fast → cycle" } },
  { t: "Recap", k: "Recap", x: "**O(n) time, O(1) space**, where a `set` of visited nodes would need O(n) space.\n\nAlso used for: start of the cycle, palindrome list (middle + reverse), happy number, and find the duplicate number.", s: { t: "list", a: [1, 2, 3, 4, 5], p: { slow: 2, fast: 4 }, ok: [2] } },
]);
G("algo", "Linked Lists", "reverse-list", "Reversing a list", "Flip one pointer at a time with three names.", { mins: 5, level: "Beginner",
  learn: ["prev, cur, next", "Why you save next before overwriting"],
  code: `
def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next      # save
        cur.next = prev     # flip
        prev = cur          # advance
        cur = nxt
    return prev` }, [
  { t: "Goal", k: "Problem", x: "Turn 1 → 2 → 3 → 4 into 4 → 3 → 2 → 1 without making new nodes.", s: { t: "list", a: [1, 2, 3, 4], p: { cur: 0 } } },
  { t: "Save, then flip", k: "Step", x: "Remember `cur.next` first, because the flip destroys it. Then point `cur` backwards at `prev` (which is `None` for the first node).", hl: [4, 5], n: ["watch", "Forgetting to save `next` is the classic bug: you lose the rest of the list."], s: { t: "list", a: [1, 2, 3, 4], next: [null, 2, 3, null], p: { prev: 0, cur: 1 }, ok: [0], say: "1 → None" } },
  { t: "Advance and repeat", k: "Step", x: "Move `prev` and `cur` forward one node and do it again. Each node is flipped exactly once.", hl: [6, 7], s: { t: "list", a: [1, 2, 3, 4], next: [null, 0, 3, null], p: { prev: 1, cur: 2 }, ok: [0, 1], say: "2 → 1" } },
  { t: "Done", k: "Done", x: "When `cur` becomes `None`, `prev` is the new head. **O(n) time, O(1) space.**", hl: [8], s: { t: "list", a: [1, 2, 3, 4], next: [null, 0, 1, 2], p: { prev: 3 }, ok: [0, 1, 2, 3], say: "new head = 4" } },
]);
G("algo", "Linked Lists", "merge-sorted-lists", "Merge sorted lists", "Stitch two sorted lists together by always taking the smaller head.", { mins: 5, level: "Beginner",
  learn: ["The dummy-node pattern", "Attaching the leftover tail"],
  code: `
def merge(a, b):
    dummy = tail = Node(0)
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next` }, [
  { t: "Two sorted lists", k: "Problem", x: "Combine them into one sorted list, reusing the nodes.", s: [{ t: "list", a: [1, 4, 6], lab: "a" }, { t: "list", a: [2, 3, 8], lab: "b" }] },
  { t: "Dummy and tail", k: "Setup", x: "A dummy node gives `tail` something to attach to, so the first real node is not a special case.", hl: [2], s: [{ t: "list", a: [1, 4, 6], lab: "a", p: { a: 0 } }, { t: "list", a: [2, 3, 8], lab: "b", p: { b: 0 } }, { t: "list", a: ["D"], lab: "out", p: { tail: 0 }, dim: [0] }] },
  { t: "Take the smaller head", k: "Loop", x: "1 < 2, so attach `a`'s node and move `a` on. Then 2 < 4, attach from `b`. Then 3 < 4.", hl: [4, 5, 6, 7, 8], s: [{ t: "list", a: [4, 6], lab: "a", p: { a: 0 } }, { t: "list", a: [8], lab: "b", p: { b: 0 } }, { t: "list", a: ["D", 1, 2, 3], lab: "out", p: { tail: 3 }, dim: [0], ok: [1, 2, 3] }] },
  { t: "Attach the rest", k: "Finish", x: "When one list runs out, the other is already sorted. Link it on in one step and return `dummy.next`.", hl: [9, 10], st: [["Time", "O(n + m)"], ["Extra space", "O(1)", "ok"]], s: { t: "list", a: [1, 2, 3, 4, 6, 8], ok: [0, 1, 2, 3, 4, 5], lab: "out" } },
]);
G("algo", "Linked Lists", "lru-cache", "LRU cache", "A hash map for O(1) lookup plus a linked list for O(1) reordering.", { mins: 8, level: "Intermediate",
  learn: ["Why you need two structures", "Move-to-front on every use", "Evicting from the back"],
  code: `
from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.cap, self.d = capacity, OrderedDict()

    def get(self, key):
        if key not in self.d:
            return -1
        self.d.move_to_end(key)          # now most recent
        return self.d[key]

    def put(self, key, value):
        self.d[key] = value
        self.d.move_to_end(key)
        if len(self.d) > self.cap:
            self.d.popitem(last=False)   # drop the oldest` }, [
  { t: "The requirement", k: "Problem", x: "A cache holding at most 3 items. `get` and `put` must be O(1). When full, throw out the item used **least recently**.", s: { t: "list", a: ["A", "B", "C"], prev: true, lab: "oldest → newest" } },
  { t: "Two structures", k: "Design", x: "A dict finds a key in O(1) but has no cheap way to reorder. A doubly linked list reorders in O(1) but cannot find. Use **both**: the dict maps each key to its list node.", n: ["key", "Hash map for finding, linked list for ordering."], s: [{ t: "hash", b: [["A"], ["B"], ["C"]], lab: "dict: key → node" }, { t: "list", a: ["A", "B", "C"], prev: true, lab: "list: oldest → newest" }] },
  { t: "get moves to the end", k: "Use", x: "`get(A)` finds the node through the dict, unlinks it, and re-attaches it at the newest end.", hl: [7, 8, 9, 10, 11], s: { t: "list", a: ["B", "C", "A"], prev: true, hi: [2], say: "A is now newest" } },
  { t: "put when full", k: "Evict", x: "`put(D)` adds D at the newest end. That makes 4 items, so remove the node at the oldest end (B) from both the list and the dict.", hl: [13, 14, 15, 16, 17], s: { t: "list", a: ["B", "C", "A", "D"], prev: true, bad: [0], ok: [3], say: "evict B" } },
  { t: "Recap", k: "Recap", x: "Python's `OrderedDict` is exactly this pair of structures. In an interview, say so, and be ready to write the doubly linked list with sentinel head and tail by hand.", n: ["say", "\"A dict gives O(1) lookup, and a doubly linked list gives O(1) move-to-front and eviction.\""], st: [["get", "O(1)", "ok"], ["put", "O(1)", "ok"], ["Space", "O(capacity)"]], s: { t: "list", a: ["C", "A", "D"], prev: true, ok: [0, 1, 2] } },
]);
G("algo", "Stacks & Queues", "stacks", "Stacks", "Last in, first out. In Python, a list.", { mins: 5, level: "Beginner",
  learn: ["push, pop and peek", "LIFO order", "Where stacks appear"],
  code: `
stack = []
stack.append(1)     # push
stack.append(2)
stack.append(3)
top = stack[-1]     # peek → 3
stack.pop()         # → 3
stack.pop()         # → 2
if not stack:       # empty check
    pass` }, [
  { t: "A pile of plates", k: "Concept", x: "You can only add to the top and take from the top. The last thing in is the first thing out: **LIFO**.", s: { t: "stack", a: [1] } },
  { t: "Push", k: "Operation", x: "`append` puts an item on top. O(1).", hl: [2, 3, 4], s: { t: "stack", a: [1, 2, 3], hi: [2], say: "push 3" } },
  { t: "Pop", k: "Operation", x: "`pop()` removes and returns the top. 3 comes off first even though it arrived last.", hl: [6], n: ["watch", "Popping an empty list raises IndexError. Check `if stack:` first."], s: { t: "stack", a: [1, 2], say: "pop → 3" } },
  { t: "Where it is used", k: "Recap", x: "Anything where the **most recent** unfinished thing must be handled first: matching brackets, undo, the call stack, depth-first search, evaluating expressions, and \"next greater element\".", s: { t: "stack", a: ["main()", "solve()", "dfs()"], hi: [2], lab: "the call stack is a stack" } },
]);
G("algo", "Stacks & Queues", "balanced-brackets", "Balanced brackets", "The classic stack problem: every closer must match the latest opener.", { mins: 5, level: "Beginner",
  learn: ["Push openers, pop on closers", "The three ways to fail"],
  code: `
def is_valid(s):
    pair = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pair:                          # closer
            if not stack or stack.pop() != pair[ch]:
                return False
        else:
            stack.append(ch)                    # opener
    return not stack` }, [
  { t: "The problem", k: "Problem", x: "Is `{[()]}` balanced? A closer must match the **most recent** opener that is still open. \"Most recent\" means stack.", s: { t: "arr", a: [..."{[()]}"] } },
  { t: "Push openers", k: "Step", x: "`{`, `[` and `(` are openers. Push each one.", hl: [8, 9], s: [{ t: "arr", a: [..."{[()]}"], ok: [0, 1, 2], p: { ch: 2 } }, { t: "stack", a: ["{", "[", "("], hi: [2] }] },
  { t: "Pop on a closer", k: "Step", x: "`)` arrives. Pop the top: it is `(`, the right partner. Continue.", hl: [5, 6], s: [{ t: "arr", a: [..."{[()]}"], ok: [0, 1, 2, 3], p: { ch: 3 } }, { t: "stack", a: ["{", "["], say: "( matches )" }] },
  { t: "Three ways to fail", k: "Edge cases", x: "1. Wrong partner: `(]`.\n2. Closer with an empty stack: `)(`.\n3. Openers left at the end: `((`. That is why the function returns `not stack`.", hl: [6, 7, 10], n: ["watch", "Forgetting the final empty check is the usual mistake."], s: [{ t: "arr", a: [..."(]"], bad: [1], p: { ch: 1 } }, { t: "stack", a: ["("], bad: [0], say: "( does not match ]" }] },
  { t: "Done", k: "Done", x: "Every character is pushed or popped once: **O(n) time, O(n) space**.", s: [{ t: "arr", a: [..."{[()]}"], ok: [0, 1, 2, 3, 4, 5] }, { t: "stack", a: [], say: "empty → valid" }] },
]);
G("algo", "Stacks & Queues", "queues", "Queues", "First in, first out. In Python, collections.deque.", { mins: 5, level: "Beginner",
  learn: ["enqueue and dequeue", "Why list.pop(0) is the wrong tool", "Queues and BFS"],
  code: `
from collections import deque

q = deque()
q.append("a")        # enqueue at the back
q.append("b")
q.append("c")
first = q.popleft()  # dequeue from the front → "a"
front = q[0]         # peek` }, [
  { t: "A line of people", k: "Concept", x: "Join at the back, leave from the front. The first in is the first out: **FIFO**.", s: { t: "arr", a: ["a", "b", "c"], p: { front: 0, back: 2 }, idx: false } },
  { t: "Enqueue", k: "Operation", x: "`append` adds at the back. O(1).", hl: [4, 5, 6], s: { t: "arr", a: ["a", "b", "c", "d"], p: { front: 0, back: 3 }, hi: [3], idx: false } },
  { t: "Dequeue", k: "Operation", x: "`popleft()` removes from the front in O(1).", hl: [7], n: ["watch", "`list.pop(0)` shifts every remaining item: O(n). Always use `deque` for a queue."], s: { t: "arr", a: ["a", "b", "c", "d"], p: { front: 1, back: 3 }, dim: [0], idx: false, say: "popleft → a" } },
  { t: "Where it is used", k: "Recap", x: "Processing things **in arrival order**: breadth-first search, level-order tree traversal, task scheduling, and \"shortest number of steps\" problems.", s: { t: "tree", a: [1, 2, 3, 4, 5, 6, 7], ok: [0], hi: [1, 2], lab: "BFS visits level by level using a queue" } },
]);
G("algo", "Stacks & Queues", "circular-buffer", "Circular buffer", "A fixed array used as a queue by wrapping the indexes round.", { mins: 5, level: "Intermediate",
  learn: ["head, tail and modulo", "Telling full from empty"],
  code: `
class Ring:
    def __init__(self, k):
        self.a, self.k = [None] * k, k
        self.head = self.size = 0
    def push(self, x):
        if self.size == self.k: return False
        self.a[(self.head + self.size) % self.k] = x
        self.size += 1
        return True
    def pop(self):
        if self.size == 0: return None
        x = self.a[self.head]
        self.head = (self.head + 1) % self.k
        self.size -= 1
        return x` }, [
  { t: "Fixed space", k: "Concept", x: "A queue in a fixed array of 5 slots. `head` marks the oldest item; new items go at `head + size`.", hl: [2, 3, 4], s: { t: "arr", a: ["a", "b", "c", "", ""], p: { head: 0 }, ok: [0, 1, 2] } },
  { t: "Pop moves head", k: "Step", x: "Popping just advances `head`. Nothing is shifted, and the old slot becomes free.", hl: [10, 11, 12, 13, 14, 15], s: { t: "arr", a: ["", "", "c", "d", "e"], p: { head: 2 }, ok: [2, 3, 4], dim: [0, 1] } },
  { t: "Wrap around", k: "Step", x: "The next push would go to index 5, which does not exist. `% k` wraps it to index 0, reusing the freed slot.", hl: [7], n: ["key", "Modulo turns a straight array into a ring."], s: { t: "arr", a: ["f", "", "c", "d", "e"], p: { head: 2 }, ok: [2, 3, 4], hi: [0], say: "(2 + 3) % 5 = 0" } },
  { t: "Full or empty?", k: "Recap", x: "Tracking `size` makes it clear: 0 is empty, k is full. Ring buffers are used for streaming data, logs keeping the last k entries, and \"design circular queue\". `deque(maxlen=k)` gives you one for free.", s: { t: "arr", a: ["f", "g", "c", "d", "e"], p: { head: 2 }, ok: [0, 1, 2, 3, 4], say: "size = 5 = k · full" } },
]);
G("algo", "Stacks & Queues", "deques", "Deques", "A queue you can use from both ends.", { mins: 4, level: "Beginner",
  learn: ["Four O(1) end operations", "When a deque beats a list"],
  code: `
from collections import deque

d = deque([2, 3])
d.append(4)        # right end
d.appendleft(1)    # left end
d.pop()            # → 4
d.popleft()        # → 1
d.rotate(1)        # shift right by one` }, [
  { t: "Both ends open", k: "Concept", x: "A deque (\"deck\") supports add and remove at the front **and** the back, all in O(1).", hl: [3], s: { t: "arr", a: [2, 3], p: { left: 0, right: 1 }, idx: false } },
  { t: "Add either side", k: "Operation", x: "`append` on the right, `appendleft` on the left.", hl: [4, 5], s: { t: "arr", a: [1, 2, 3, 4], p: { left: 0, right: 3 }, hi: [0, 3], idx: false } },
  { t: "Remove either side", k: "Operation", x: "`pop` from the right, `popleft` from the left.", hl: [6, 7], s: { t: "arr", a: [1, 2, 3, 4], p: { left: 1, right: 2 }, dim: [0, 3], idx: false } },
  { t: "Recap", k: "Recap", x: "It works as a stack, a queue, or both. The one weakness: `d[i]` in the middle is O(n).\n\nUsed for BFS, sliding window maximum, palindromes and 0-1 BFS.", st: [["append / appendleft", "O(1)", "ok"], ["pop / popleft", "O(1)", "ok"], ["d[i] in the middle", "O(n)", "warn"]], s: { t: "arr", a: [2, 3], ok: [0, 1], idx: false } },
]);
G("algo", "Stacks & Queues", "monotonic-stack", "Monotonic stack", "Keep the stack sorted and every item finds its next greater in O(n).", { mins: 7, level: "Intermediate",
  learn: ["The \"next greater element\" question", "Why items wait on the stack", "Why it is O(n) despite the inner loop"],
  code: `
def next_greater(a):
    res = [-1] * len(a)
    stack = []                         # indexes, values decreasing
    for i, v in enumerate(a):
        while stack and a[stack[-1]] < v:
            res[stack.pop()] = v       # v is their answer
        stack.append(i)
    return res` }, [
  { t: "Next greater", k: "Problem", x: "For each number, find the first larger number to its right. Brute force scans right from every position: O(n²).", s: { t: "arr", a: [2, 1, 5, 3, 6] } },
  { t: "Items wait", k: "Idea", x: "Keep a stack of items still **waiting** for their answer. 2 waits. 1 is smaller, so it waits on top. The stack is decreasing from bottom to top.", hl: [3, 7], s: [{ t: "arr", a: [2, 1, 5, 3, 6], p: { i: 1 }, hi: [1] }, { t: "stack", a: [2, 1], lab: "waiting" }] },
  { t: "A bigger value arrives", k: "Resolve", x: "5 is larger than the top (1), so 5 is 1's answer: pop. It is larger than 2 as well: pop. Then 5 itself waits.", hl: [5, 6], n: ["key", "One arriving value can answer several waiting items at once."], s: [{ t: "arr", a: [2, 1, 5, 3, 6], p: { i: 2 }, ok: [0, 1], hi: [2] }, { t: "stack", a: [5], lab: "waiting", say: "res = [5, 5, _, _, _]" }] },
  { t: "Finish", k: "Done", x: "3 waits on top of 5. Then 6 pops both. 6 is never answered and keeps −1.", s: [{ t: "arr", a: [5, 5, 6, 6, -1], ok: [0, 1, 2, 3], dim: [4], lab: "res" }, { t: "stack", a: [6], lab: "waiting" }] },
  { t: "Why O(n)", k: "Recap", x: "Each index is pushed once and popped at most once, so the `while` loop runs n times **in total**.\n\nClues: *next greater / smaller*, daily temperatures, stock span, largest rectangle in a histogram, trapping rain water.", n: ["say", "\"Each element is pushed and popped at most once, so it is linear overall.\""], st: [["Pushes", "5"], ["Pops", "4"], ["Time", "O(n)", "ok"]], s: { t: "arr", a: [2, 1, 5, 3, 6] } },
]);
G("algo", "Stacks & Queues", "monotonic-queue", "Monotonic queue", "The maximum of every sliding window in O(n).", { mins: 7, level: "Intermediate",
  learn: ["Why smaller older values are useless", "Dropping from both ends of a deque"],
  code: `
from collections import deque

def window_max(a, k):
    dq, out = deque(), []          # indexes, values decreasing
    for i, v in enumerate(a):
        while dq and a[dq[-1]] <= v:
            dq.pop()               # can never be the max again
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()           # slid out of the window
        if i >= k - 1:
            out.append(a[dq[0]])
    return out` }, [
  { t: "Window maximum", k: "Problem", x: "Report the largest value in every window of size 3. Taking `max` of each window is O(n·k).", s: { t: "arr", a: [1, 3, -1, -3, 5, 3, 6], win: [0, 2], tag: "k = 3" } },
  { t: "Useless values", k: "Idea", x: "When 3 arrives, the 1 before it can never be a maximum again: 3 is bigger **and** will stay in the window longer. Drop 1 from the back.", hl: [6, 7, 8], n: ["key", "Older and smaller means never needed."], s: [{ t: "arr", a: [1, 3, -1, -3, 5, 3, 6], win: [0, 1], bad: [0], hi: [1], p: { i: 1 } }, { t: "arr", a: [3], lab: "deque", idx: false }] },
  { t: "Front is the max", k: "Read", x: "−1 is smaller, so it queues behind 3. The deque is always decreasing, so its **front** is the window's maximum.", hl: [11, 12], s: [{ t: "arr", a: [1, 3, -1, -3, 5, 3, 6], win: [0, 2], p: { i: 2 } }, { t: "arr", a: [3, -1], lab: "deque", ok: [0], idx: false, say: "max = 3" }] },
  { t: "Expire the front", k: "Slide", x: "When the window slides past the front's index, pop it from the left. At i = 4, the value 5 also clears everything smaller from the back.", hl: [9, 10], s: [{ t: "arr", a: [1, 3, -1, -3, 5, 3, 6], win: [2, 4], p: { i: 4 }, hi: [4] }, { t: "arr", a: [5], lab: "deque", ok: [0], idx: false, say: "max = 5" }] },
  { t: "Recap", k: "Recap", x: "Each index enters and leaves the deque once: **O(n)**. Result: `[3, 3, 5, 5, 6]`.", st: [["Brute force", "O(n·k)", "bad"], ["Monotonic deque", "O(n)", "ok"]], s: { t: "arr", a: [3, 3, 5, 5, 6], ok: [0, 1, 2, 3, 4], lab: "window maximums" } },
]);
G("algo", "Hashing", "hash-tables", "Hash tables", "Turn a key into a slot number and jump straight there.", { mins: 7, level: "Beginner",
  learn: ["What a hash function does", "Buckets and average O(1)", "What can be a key"],
  code: `
ages = {}
ages["ann"] = 31          # hash("ann") → bucket → store
ages["bob"] = 27
print(ages["ann"])        # hash again → same bucket
print("cy" in ages)       # False, O(1)
ages.get("cy", 0)         # default instead of KeyError

d = {(1, 2): "ok"}        # tuples can be keys
# d[[1, 2]] = "no"        # TypeError: lists are unhashable` }, [
  { t: "The problem with lists", k: "Problem", x: "Finding a name in a list means scanning it: O(n). We want to go **directly** to the right place.", s: { t: "arr", a: ["cy", "bob", "dee", "ann"], dim: [0, 1, 2], hi: [3], say: "4 checks to find ann", idx: false } },
  { t: "Hash the key", k: "Idea", x: "A **hash function** turns any key into a number. Take it modulo the number of buckets and you have a slot: `hash(\"ann\") % 4 = 2`.", hl: [2], s: { t: "hash", b: [[], [], ["ann"], []], hi: [2], hk: "ann", say: "hash(ann) % 4 = 2" } },
  { t: "Look up", k: "Read", x: "To read, hash the key again. The same key always gives the same bucket, so the lookup goes straight there.", hl: [4, 5], n: ["key", "Same key, same hash, same bucket. That is the whole trick."], s: { t: "hash", b: [["bob"], [], ["ann"], ["dee"]], hi: [2], hk: "ann", say: "1 step" } },
  { t: "Keys must not change", k: "Rule", x: "If a key changed after being stored, its hash would change and it would be lost in the wrong bucket. So keys must be **immutable**: numbers, strings, tuples, frozensets. Lists, sets and dicts cannot be keys.", hl: [8, 9], s: { t: "hash", b: [["bob"], ["(1, 2)"], ["ann"], ["dee"]], hi: [1] } },
  { t: "Recap", k: "Recap", x: "`dict` and `set` give **average O(1)** insert, lookup and delete, for O(n) memory. Reach for one whenever you catch yourself searching a list inside a loop.", n: ["say", "\"I can trade O(n) space for a hash map and bring this down from O(n²) to O(n).\""], st: [["Lookup in a list", "O(n)", "bad"], ["Lookup in a dict", "O(1)", "ok"]], s: { t: "hash", b: [["bob"], [], ["ann"], ["dee"]] } },
]);
G("algo", "Hashing", "collisions", "Collision handling", "Two keys, one bucket: chaining and open addressing.", { mins: 6, level: "Intermediate",
  learn: ["Why collisions are unavoidable", "Separate chaining", "Linear probing", "The O(n) worst case"],
  code: `
class ChainMap:
    def __init__(self, size=4):
        self.b = [[] for _ in range(size)]
    def put(self, k, v):
        bucket = self.b[hash(k) % len(self.b)]
        for pair in bucket:
            if pair[0] == k:
                pair[1] = v; return        # overwrite
        bucket.append([k, v])              # chain
    def get(self, k):
        for key, v in self.b[hash(k) % len(self.b)]:
            if key == k: return v
        raise KeyError(k)` }, [
  { t: "Collision", k: "Problem", x: "There are more possible keys than buckets, so sooner or later two keys land in the same one. Here `eve` hashes to bucket 2, where `ann` already lives.", s: { t: "hash", b: [["bob"], [], ["ann"], ["dee"]], hi: [2], hk: "ann", say: "eve also → 2" } },
  { t: "Chaining", k: "Fix 1", x: "Let each bucket hold a small list. Colliding keys sit side by side, and a lookup scans just that bucket.", hl: [5, 6, 7, 8, 9], s: { t: "hash", b: [["bob"], [], ["ann", "eve"], ["dee"]], hi: [2], hk: "eve" } },
  { t: "Open addressing", k: "Fix 2", x: "Keep one item per slot. If the slot is taken, **probe** the next one until a free slot is found. Lookups follow the same path. Python's `dict` uses a version of this.", s: { t: "arr", a: ["bob", "", "ann", "dee", "eve", ""], hi: [4], bad: [2, 3], say: "2 taken, 3 taken, 4 free", lab: "slots" } },
  { t: "The worst case", k: "Limit", x: "If every key lands in one bucket, the table is just a list and operations are O(n). A good hash function spreads keys evenly, so this is rare, but it is why the guarantee is **average** O(1).", n: ["say", "\"Hash map operations are O(1) on average, O(n) in the worst case.\""], s: { t: "hash", b: [[], [], ["ann", "eve", "bob", "dee"], []], hi: [2], say: "all in one bucket" } },
]);
G("algo", "Hashing", "resizing", "Resizing", "Keep buckets short by growing the table before it gets crowded.", { mins: 5, level: "Intermediate",
  learn: ["Load factor", "Rehashing every key", "Amortised O(1) again"],
  code: `
def put(self, k, v):
    if self.count + 1 > 0.66 * len(self.b):   # load factor
        self._grow()
    ...

def _grow(self):
    old = [p for bucket in self.b for p in bucket]
    self.b = [[] for _ in range(2 * len(self.b))]
    for k, v in old:                          # rehash all
        self.b[hash(k) % len(self.b)].append([k, v])` }, [
  { t: "Getting crowded", k: "Problem", x: "**Load factor** = items ÷ buckets. As it climbs, collisions grow and lookups slow down.", hl: [2], s: { t: "hash", b: [["bob", "fay"], ["gus"], ["ann", "eve"], ["dee"]], say: "6 items / 4 buckets = 1.5" }, st: [["Items", "6"], ["Buckets", "4"], ["Load factor", "1.5", "bad"]] },
  { t: "Grow and rehash", k: "Fix", x: "Make a table twice the size and re-insert **every** key. Positions change because `hash % 8` differs from `hash % 4`.", hl: [6, 7, 8, 9, 10], s: { t: "hash", b: [["bob"], [], ["ann"], ["dee"], ["fay"], ["gus"], ["eve"], []], say: "6 items / 8 buckets = 0.75" }, st: [["Items", "6"], ["Buckets", "8"], ["Load factor", "0.75", "ok"]] },
  { t: "Cost", k: "Recap", x: "A resize is O(n), but, as with dynamic arrays, doubling makes it rare. Inserts stay **amortised O(1)**.\n\nPython resizes its dicts and sets for you at about two-thirds full.", n: ["notice", "This is also why a dict uses noticeably more memory than a list of the same items."], s: { t: "bars", a: [1, 1, 1, 5, 1, 1, 1, 9], labs: ["1", "2", "3", "4", "5", "6", "7", "8"], bad: [3, 7], lab: "cost of each insert" } },
]);
G("algo", "Hashing", "sets-maps", "Sets and maps", "The two hash structures you will use in most solutions.", { mins: 6, level: "Beginner",
  learn: ["set for \"have I seen this?\"", "dict for \"what goes with this?\"", "Counter and defaultdict"],
  code: `
def two_sum(nums, target):
    seen = {}                          # value → index
    for i, v in enumerate(nums):
        if target - v in seen:
            return [seen[target - v], i]
        seen[v] = i

from collections import Counter, defaultdict
Counter("banana")                      # {'a': 3, 'n': 2, 'b': 1}
groups = defaultdict(list)
for w in ["eat", "tea", "tan"]:
    groups["".join(sorted(w))].append(w)` }, [
  { t: "Set: seen before?", k: "Set", x: "A set stores keys only. `x in s` is O(1). Use it to detect duplicates or to remember visited nodes.", s: { t: "hash", b: [[8], [1], [], [3]], hi: [1], hk: 1, say: "1 in seen → True" } },
  { t: "Map: what goes with it?", k: "Map", x: "A dict stores a value beside each key. In Two Sum we store **value → index**, then for each number ask whether its partner was seen.", hl: [1, 2, 3, 4, 5, 6], s: [{ t: "arr", a: [2, 7, 11, 15], p: { i: 1 }, hi: [1], ok: [0], tag: "target 9" }, { t: "hash", b: [["2→0"], [], [], []], hi: [0], say: "9 − 7 = 2 is in seen" }] },
  { t: "Counting", k: "Counter", x: "`Counter` builds a frequency map in one line. It powers anagram checks, top-k frequent, and \"first unique character\".", hl: [9], s: { t: "bars", a: [3, 2, 1], labs: ["a", "n", "b"], hi: [0], lab: "Counter(\"banana\")" } },
  { t: "Grouping", k: "defaultdict", x: "`defaultdict(list)` creates the empty list on first use, so you can append without checking. Group anagrams by their sorted letters.", hl: [10, 11, 12], s: { t: "hash", b: [["eat", "tea"], ["tan"]], lab: "aet · ant" } },
  { t: "Recap", k: "Recap", x: "Clues for hashing: *duplicate*, *seen before*, *count*, *group*, *pair that sums to*, or any inner loop that searches. All trade O(n) space for O(1) lookups.", n: ["say", "\"I will store what I have seen in a hash map so each lookup is O(1).\""], s: { t: "arr", a: [2, 7, 11, 15], ok: [0, 1], tag: "answer [0, 1]" } },
]);
G("algo", "Hashing", "bloom-filters", "Bloom filters", "A tiny structure that answers \"definitely not\" or \"maybe\".", { mins: 6, level: "Intermediate",
  learn: ["Bits and several hash functions", "Why false positives happen and false negatives do not", "Where they are used"],
  code: `
class Bloom:
    def __init__(self, m=10, k=3):
        self.bits, self.m, self.k = [0] * m, m, k
    def _slots(self, x):
        return [hash((i, x)) % self.m for i in range(self.k)]
    def add(self, x):
        for s in self._slots(x):
            self.bits[s] = 1
    def might_contain(self, x):
        return all(self.bits[s] for s in self._slots(x))` }, [
  { t: "The need", k: "Problem", x: "You have a billion usernames and want to know quickly whether one is taken, without holding them all in memory. A Bloom filter keeps only **bits**.", hl: [2, 3], s: { t: "arr", a: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], lab: "10 bits" } },
  { t: "Add", k: "Write", x: "Run the key through 3 hash functions and switch those 3 bits on. `ann` sets bits 1, 4 and 7.", hl: [6, 7, 8], s: { t: "arr", a: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0], hi: [1, 4, 7], tag: "add ann" } },
  { t: "Definitely not", k: "Query", x: "To check `bob`, look at his 3 bits: 2, 4 and 9. Bit 2 is off, so `bob` was **never** added. That answer is always right.", hl: [9, 10], s: { t: "arr", a: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0], bad: [2, 9], ok: [4], tag: "check bob", say: "a 0 bit → definitely not" } },
  { t: "Maybe", k: "Query", x: "After more adds, `cy`'s bits 1, 5 and 7 may all be on, set by **other** keys. The filter says \"maybe\" although `cy` was never added: a **false positive**.", n: ["key", "It can wrongly say maybe. It can never wrongly say no."], s: { t: "arr", a: [0, 1, 0, 0, 1, 1, 0, 1, 1, 0], ok: [1, 5, 7], tag: "check cy", say: "all 1 → maybe" } },
  { t: "Recap", k: "Recap", x: "No deletes, a small tunable error rate, and about 10 bits per item for 1% false positives. Used in databases to skip disk reads, in caches to stop lookups for missing keys, and in browsers for unsafe-URL lists.", st: [["Memory per item", "~10 bits", "ok"], ["False negatives", "never", "ok"], ["False positives", "~1%", "warn"]], s: { t: "arr", a: [0, 1, 0, 0, 1, 1, 0, 1, 1, 0] } },
]);
