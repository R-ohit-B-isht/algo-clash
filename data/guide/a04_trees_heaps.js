(function () {
  const T = [8, 3, 10, 1, 6, null, 14];
  G("algo", "Trees", "binary-trees", "Binary trees", "Nodes with up to two children, and the vocabulary that goes with them.", { mins: 6, level: "Beginner",
    learn: ["Root, leaf, height and depth", "The recursive shape of every tree problem"],
    code: `
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def height(node):
    if not node:                 # base case: empty tree
        return 0
    return 1 + max(height(node.left), height(node.right))` }, [
    { t: "Nodes and children", k: "Concept", x: "Each node has a value and up to two children, `left` and `right`. The top node is the **root**. Nodes with no children are **leaves**.", hl: [1, 2, 3], s: { t: "tree", a: T, hi: [0], ok: [3, 4, 6], badge: { 0: "root" }, say: "green = leaves" } },
    { t: "A tree is made of trees", k: "Key idea", x: "Pick any node: it and everything below it form a smaller tree. So a function that works on a tree can call itself on `node.left` and `node.right`.", n: ["key", "Almost every tree solution is: handle None, recurse left, recurse right, combine."], s: { t: "tree", a: T, hi: [1, 3, 4], dim: [0, 2, 6], say: "the left subtree is a tree too" } },
    { t: "Height", k: "Example", x: "The height of an empty tree is 0. Otherwise it is 1 plus the taller of the two subtrees. The answers flow up from the leaves.", hl: [5, 6, 7, 8], s: { t: "tree", a: T, badge: { 3: "1", 4: "1", 6: "1", 1: "2", 2: "2", 0: "3" }, ok: [0] } },
    { t: "Recap", k: "Recap", x: "Visiting every node once is **O(n)** time. The recursion uses **O(h)** stack space, where h is the height: log n for a balanced tree, n for a tree that is one long chain.", n: ["say", "\"Time is O(n) since I visit each node once; space is O(h) for the recursion stack.\""], st: [["Nodes", "6"], ["Height", "3"], ["Leaves", "3"]], s: { t: "tree", a: T } },
  ]);
  G("algo", "Trees", "tree-traversals", "Tree traversals", "Four orders to visit every node, and what each is good for.", { mins: 8, level: "Beginner",
    learn: ["Preorder, inorder, postorder (depth-first)", "Level order (breadth-first)", "Which to choose"],
    code: `
def inorder(node, out):
    if not node: return
    inorder(node.left, out)
    out.append(node.val)          # move this line for pre/post
    inorder(node.right, out)

from collections import deque
def level_order(root):
    q, out = deque([root] if root else []), []
    while q:
        level = []
        for _ in range(len(q)):   # one whole level
            n = q.popleft()
            level.append(n.val)
            if n.left: q.append(n.left)
            if n.right: q.append(n.right)
        out.append(level)
    return out` }, [
    { t: "Preorder", k: "DFS", x: "**Node, left, right.** Visit a node before its children. Good for copying or serialising a tree.", s: { t: "tree", a: T, badge: { 0: "1", 1: "2", 3: "3", 4: "4", 2: "5", 6: "6" }, say: "8 3 1 6 10 14" } },
    { t: "Inorder", k: "DFS", x: "**Left, node, right.** On a binary search tree this visits values in **sorted order**.", hl: [1, 2, 3, 4, 5], n: ["key", "Inorder of a BST is sorted. Many BST problems are solved with just that fact."], s: { t: "tree", a: T, badge: { 3: "1", 1: "2", 4: "3", 0: "4", 2: "5", 6: "6" }, say: "1 3 6 8 10 14" } },
    { t: "Postorder", k: "DFS", x: "**Left, right, node.** Children first, so a node can use its children's answers: height, diameter, deleting a tree.", s: { t: "tree", a: T, badge: { 3: "1", 4: "2", 1: "3", 6: "4", 2: "5", 0: "6" }, say: "1 6 3 14 10 8" } },
    { t: "Level order", k: "BFS", x: "Top to bottom, left to right, using a queue. The inner `for` loop over `len(q)` handles exactly one level.", hl: [9, 10, 11, 12, 13, 14, 15, 16, 17], s: { t: "tree", a: T, badge: { 0: "1", 1: "2", 2: "3", 3: "4", 4: "5", 6: "6" }, hi: [1, 2], say: "[8] [3, 10] [1, 6, 14]" } },
    { t: "Which one", k: "Recap", x: "- Need answers from children → **postorder**.\n- Pass information down → **preorder**.\n- BST and sorted order → **inorder**.\n- Levels, depth, nearest → **level order**.\n\nAll are O(n).", s: { t: "tree", a: T } },
  ]);
  G("algo", "Trees", "lca", "Lowest common ancestor", "The deepest node that has both targets beneath it.", { mins: 6, level: "Intermediate",
    learn: ["The postorder solution", "The shortcut in a BST"],
    code: `
def lca(node, p, q):
    if not node or node is p or node is q:
        return node
    left = lca(node.left, p, q)
    right = lca(node.right, p, q)
    if left and right:            # one on each side
        return node
    return left or right` }, [
    { t: "The question", k: "Problem", x: "Find the lowest node that is an ancestor of both 1 and 6.", s: { t: "tree", a: T, hi: [3, 4], say: "LCA of 1 and 6?" } },
    { t: "Report upward", k: "Idea", x: "Each call returns what it found in its subtree: a target, or `None`. Node 1 returns itself; node 6 returns itself.", hl: [2, 3], s: { t: "tree", a: T, ok: [3, 4], badge: { 3: "found", 4: "found" } } },
    { t: "Both sides found", k: "Combine", x: "Node 3 hears a result from its left **and** its right. The targets split here, so 3 is the answer.", hl: [4, 5, 6, 7], s: { t: "tree", a: T, ok: [3, 4], hi: [1], eh: [[1, 3], [1, 4]], badge: { 1: "LCA" } } },
    { t: "Pass it up", k: "Finish", x: "The root gets 3 from the left and `None` from the right, so it passes 3 up unchanged. O(n) time.", hl: [8], n: ["notice", "In a BST it is simpler: walk down from the root and stop at the first node whose value lies between p and q. O(h)."], s: { t: "tree", a: T, ok: [1], dim: [2, 6] } },
  ]);
  G("algo", "Trees", "bst", "Binary search trees", "Smaller to the left, larger to the right: binary search as a structure.", { mins: 7, level: "Beginner",
    learn: ["The BST rule", "Search and insert in O(h)", "Why balance matters"],
    code: `
def search(node, x):
    while node and node.val != x:
        node = node.left if x < node.val else node.right
    return node

def insert(node, x):
    if not node:
        return TreeNode(x)
    if x < node.val:
        node.left = insert(node.left, x)
    else:
        node.right = insert(node.right, x)
    return node` }, [
    { t: "The rule", k: "Concept", x: "For **every** node: everything in its left subtree is smaller, everything in its right subtree is larger.", s: { t: "tree", a: T, hi: [0], badge: { 1: "< 8", 2: "> 8" } } },
    { t: "Search", k: "Operation", x: "Look for 6. At 8 go left (6 < 8). At 3 go right (6 > 3). Found. Each step discards a whole subtree.", hl: [1, 2, 3, 4], s: { t: "tree", a: T, eh: [[0, 1], [1, 4]], ok: [4], dim: [2, 6, 3], say: "3 nodes visited" } },
    { t: "Insert", k: "Operation", x: "Insert 4: search for it until you fall off the tree, and attach it there. 4 < 8, 4 > 3, 4 < 6: left child of 6.", hl: [6, 7, 8, 9, 10, 11, 12, 13], s: { t: "tree", a: [8, 3, 10, 1, 6, null, 14, null, null, 4], eh: [[0, 1], [1, 4], [4, 9]], hi: [9] } },
    { t: "Balance matters", k: "Limit", x: "Search and insert cost O(h). Insert sorted values 1, 2, 3, 4 and the tree becomes a chain with h = n: no better than a list.", n: ["watch", "A BST is only O(log n) when it stays balanced."], s: { t: "tree", n: [[1, 1, null], [2, 2, 1], [3, 3, 2], [4, 4, 3]], bad: [1, 2, 3, 4], say: "height 4 for 4 nodes" } },
    { t: "Recap", k: "Recap", x: "To **validate** a BST, pass down an allowed `(low, high)` range, or check that the inorder walk is strictly increasing. Comparing a node only with its children is not enough.", st: [["Balanced", "O(log n)", "ok"], ["Chain", "O(n)", "bad"]], s: { t: "tree", a: T } },
  ]);
  G("algo", "Trees", "bst-deletion", "BST deletion", "Three cases, and only one of them is tricky.", { mins: 6, level: "Intermediate",
    learn: ["Leaf, one child, two children", "The inorder successor"],
    code: `
def delete(node, x):
    if not node: return None
    if x < node.val:
        node.left = delete(node.left, x)
    elif x > node.val:
        node.right = delete(node.right, x)
    else:
        if not node.left: return node.right     # 0 or 1 child
        if not node.right: return node.left
        succ = node.right                       # 2 children
        while succ.left: succ = succ.left
        node.val = succ.val
        node.right = delete(node.right, succ.val)
    return node` }, [
    { t: "Leaf", k: "Case 1", x: "Deleting a leaf such as 1: just remove it.", hl: [8], s: { t: "tree", a: T, bad: [3] } },
    { t: "One child", k: "Case 2", x: "Deleting 10, which has one child: its child 14 takes its place.", hl: [8, 9], s: { t: "tree", a: T, bad: [2], hi: [6], say: "14 moves up" } },
    { t: "Two children", k: "Case 3", x: "Deleting 3: it has two children, so nothing can simply move up. Find its **inorder successor**: the smallest value in the right subtree (go right once, then left as far as possible). Here that is 4.", hl: [10, 11], s: { t: "tree", a: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7], bad: [1], hi: [9], eh: [[1, 4], [4, 9]], say: "successor of 3 is 4" } },
    { t: "Copy, then delete", k: "Finish", x: "Copy the successor's value into the node, then delete the successor from the right subtree. It has at most one child, so that is an easy case.", hl: [12, 13], st: [["Time", "O(h)"]], s: { t: "tree", a: [8, 4, 10, 1, 6, null, 14, null, null, null, 7], ok: [1] } },
  ]);
  G("algo", "Trees", "balanced-trees", "Balanced trees", "Rotations keep the height at log n whatever order you insert in.", { mins: 6, level: "Intermediate",
    learn: ["What balanced means", "A rotation", "What Python offers"],
    code: `
def rotate_left(x):
    y = x.right
    x.right = y.left
    y.left = x
    return y            # y is the new subtree root

def is_balanced(node):
    def h(n):
        if not n: return 0
        l, r = h(n.left), h(n.right)
        if l < 0 or r < 0 or abs(l - r) > 1: return -1
        return 1 + max(l, r)
    return h(node) >= 0` }, [
    { t: "Out of balance", k: "Problem", x: "Inserting 1, 2, 3 in order builds a chain. A tree is **balanced** when, at every node, the two subtrees differ in height by at most 1.", hl: [7, 8, 9, 10, 11, 12, 13], s: { t: "tree", n: [[1, 1, null], [2, 2, 1], [3, 3, 2]], bad: [1], say: "left height 0, right height 2" } },
    { t: "Rotate left", k: "Fix", x: "Lift 2 up, and make 1 its left child. The order 1 < 2 < 3 is unchanged, but the height drops from 3 to 2. A rotation is a few pointer writes: O(1).", hl: [1, 2, 3, 4, 5], s: { t: "tree", a: [2, 1, 3], ok: [0], say: "balanced" } },
    { t: "Self-balancing trees", k: "In practice", x: "**AVL** trees rotate whenever heights differ by 2. **Red-black** trees use node colours and rotate less often. Both guarantee O(log n) search, insert and delete.", s: { t: "tree", a: [4, 2, 6, 1, 3, 5, 7], ok: [0, 1, 2, 3, 4, 5, 6] } },
    { t: "In Python", k: "Recap", x: "Python has no built-in balanced tree. For a sorted collection use `bisect` on a list (O(log n) search, O(n) insert) or a `heapq` when you only need the smallest. Knowing that rotations exist is enough for most interviews.", n: ["say", "\"In Java I would use a TreeMap; in Python I will keep a sorted list with bisect.\""], s: { t: "arr", a: [1, 2, 3, 4, 5, 6, 7], p: { bisect: 3 }, hi: [3] } },
  ]);
  G("algo", "Trees", "tries", "Tries", "A tree of letters where shared prefixes share a path.", { mins: 6, level: "Intermediate",
    learn: ["One node per letter", "Insert and search in O(word length)", "Prefix queries"],
    code: `
class Trie:
    def __init__(self):
        self.kids, self.end = {}, False

    def insert(self, word):
        node = self
        for ch in word:
            node = node.kids.setdefault(ch, Trie())
        node.end = True

    def starts_with(self, prefix):
        node = self
        for ch in prefix:
            if ch not in node.kids: return False
            node = node.kids[ch]
        return True` }, [
    { t: "Shared prefixes", k: "Concept", x: "Store `car`, `cat` and `do`. Words that begin the same way share nodes: `ca` is stored once.", s: { t: "tree", n: [["r", "·", null], ["c", "c", "r"], ["d", "d", "r"], ["ca", "a", "c"], ["do", "o", "d"], ["car", "r", "ca"], ["cat", "t", "ca"]], ok: ["car", "cat", "do"], say: "green = end of a word" } },
    { t: "Insert", k: "Operation", x: "Walk letter by letter, creating missing nodes, and mark the last one as a word end. Inserting `cab` adds only one node.", hl: [5, 6, 7, 8, 9], s: { t: "tree", n: [["r", "·", null], ["c", "c", "r"], ["d", "d", "r"], ["ca", "a", "c"], ["do", "o", "d"], ["cab", "b", "ca"], ["car", "r", "ca"], ["cat", "t", "ca"]], ok: ["car", "cat", "do"], hi: ["cab"], eh: [["r", "c"], ["c", "ca"], ["ca", "cab"]] } },
    { t: "Prefix search", k: "Operation", x: "Does any word start with `ca`? Follow `c`, then `a`. If the path exists, yes. The cost depends on the prefix length, **not** on how many words are stored.", hl: [11, 12, 13, 14, 15, 16], s: { t: "tree", n: [["r", "·", null], ["c", "c", "r"], ["d", "d", "r"], ["ca", "a", "c"], ["do", "o", "d"], ["car", "r", "ca"], ["cat", "t", "ca"]], hi: ["c", "ca"], eh: [["r", "c"], ["c", "ca"]], dim: ["d", "do"] } },
    { t: "Recap", k: "Recap", x: "Clues: *prefix*, autocomplete, word search on a board with many words, \"replace words\". A set can test whole words in O(1) but cannot answer prefix questions.", st: [["Insert / search", "O(L)", "ok"], ["Space", "O(total letters)"]], s: { t: "tree", n: [["r", "·", null], ["c", "c", "r"], ["d", "d", "r"], ["ca", "a", "c"], ["do", "o", "d"], ["car", "r", "ca"], ["cat", "t", "ca"]], ok: ["car", "cat", "do"] } },
  ]);
  G("algo", "Trees", "segment-trees", "Segment trees", "Range queries and point updates, both in O(log n).", { mins: 8, level: "Advanced",
    learn: ["Each node stores the answer for a range", "Query by combining a few nodes", "Update by fixing one path"],
    code: `
class SegTree:
    def __init__(self, a):
        self.n = len(a)
        self.t = [0] * self.n + a            # leaves at n..2n-1
        for i in range(self.n - 1, 0, -1):
            self.t[i] = self.t[2 * i] + self.t[2 * i + 1]
    def update(self, i, v):
        i += self.n; self.t[i] = v
        while i > 1:
            i //= 2
            self.t[i] = self.t[2 * i] + self.t[2 * i + 1]
    def query(self, l, r):                   # sum of a[l:r]
        s, l, r = 0, l + self.n, r + self.n
        while l < r:
            if l & 1: s += self.t[l]; l += 1
            if r & 1: r -= 1; s += self.t[r]
            l //= 2; r //= 2
        return s` }, [
    { t: "The need", k: "Problem", x: "Prefix sums answer range sums in O(1), but one changed value forces an O(n) rebuild. When queries **and** updates are mixed, we want both to be fast.", s: { t: "arr", a: [2, 5, 1, 4], win: [1, 3], say: "sum of [1..3] = 10" } },
    { t: "A tree of ranges", k: "Build", x: "Leaves hold the array. Each parent holds the sum of its two children, so every node is the total for a range.", hl: [2, 3, 4, 5, 6], s: { t: "tree", a: [12, 7, 5, 2, 5, 1, 4], badge: { 0: "[0..3]", 1: "[0..1]", 2: "[2..3]" }, ok: [3, 4, 5, 6] } },
    { t: "Query", k: "Read", x: "Sum of indexes 1 to 3: take the leaf 5 and the node for [2..3]. At most two nodes per level are needed: O(log n).", hl: [12, 13, 14, 15, 16, 17, 18], s: { t: "tree", a: [12, 7, 5, 2, 5, 1, 4], hi: [4, 2], dim: [3], say: "5 + 5 = 10" } },
    { t: "Update", k: "Write", x: "Set index 2 to 6. Change the leaf, then recompute each ancestor on the way up. One path: O(log n).", hl: [7, 8, 9, 10, 11], s: { t: "tree", a: [17, 7, 10, 2, 5, 6, 4], hi: [5, 2, 0], eh: [[0, 2], [2, 5]], say: "1 → 6" } },
    { t: "Recap", k: "Recap", x: "Swap `+` for `min`, `max` or `gcd` and the same tree answers those. For sums only, a **Fenwick tree** (binary indexed tree) is shorter to write.", st: [["Build", "O(n)"], ["Query", "O(log n)", "ok"], ["Update", "O(log n)", "ok"]], s: { t: "tree", a: [17, 7, 10, 2, 5, 6, 4] } },
  ]);
  const H = [1, 3, 2, 7, 4, 5];
  G("algo", "Heaps", "binary-heaps", "Binary heaps", "A tree stored in a list where the smallest item is always on top.", { mins: 7, level: "Beginner",
    learn: ["The heap property", "The list layout: children of i are 2i+1 and 2i+2", "Sift up and sift down"],
    code: `
import heapq

h = []
heapq.heappush(h, 4)      # O(log n)
heapq.heappush(h, 1)
heapq.heappush(h, 7)
smallest = h[0]           # peek, O(1)
heapq.heappop(h)          # → 1, O(log n)

# max-heap: push negatives
heapq.heappush(h, -9)` }, [
    { t: "The heap property", k: "Concept", x: "In a **min-heap** every parent is ≤ its children. The smallest value is therefore at the root. Siblings have no order between them.", s: { t: "tree", a: H, ok: [0], say: "min = 1" } },
    { t: "It is really a list", k: "Layout", x: "The tree is complete (filled level by level), so it packs into a list with no gaps. For index `i`: children at `2i+1` and `2i+2`, parent at `(i−1)//2`.", s: [{ t: "tree", a: H, hi: [1, 3, 4] }, { t: "arr", a: H, hi: [1, 3, 4], say: "children of index 1 are 3 and 4" }] },
    { t: "Push: sift up", k: "Insert", x: "Add 0 at the end, then swap it with its parent while it is smaller. It climbs at most the height of the tree: O(log n).", hl: [4, 5, 6], s: { t: "tree", a: [0, 3, 1, 7, 4, 5, 2], hi: [0], eh: [[0, 2], [2, 6]], say: "0 climbed two levels" } },
    { t: "Pop: sift down", k: "Remove", x: "Take the root. Move the **last** item to the top, then swap it down with its smaller child until the property holds again.", hl: [8], s: { t: "tree", a: [2, 3, 5, 7, 4], hi: [0], say: "popped 1 · 5 went up, then sank" } },
    { t: "Recap", k: "Recap", x: "`heapq` works on a plain list and is always a min-heap. For a max-heap push `-x`. For objects push tuples `(priority, item)`.", st: [["Peek", "O(1)", "ok"], ["Push / pop", "O(log n)"], ["Search", "O(n)", "warn"]], n: ["say", "\"A heap gives me the smallest in O(1) and insert or remove in O(log n).\""], s: { t: "tree", a: H, ok: [0] } },
  ]);
  G("algo", "Heaps", "heapify", "Building a heap", "Turning any list into a heap in O(n), not O(n log n).", { mins: 5, level: "Intermediate",
    learn: ["Sift down from the last parent", "Why the total is linear"],
    code: `
import heapq
a = [9, 4, 7, 1, 2, 6]
heapq.heapify(a)          # O(n), in place

def heapify(a):
    n = len(a)
    for i in range(n // 2 - 1, -1, -1):   # last parent → root
        sift_down(a, i, n)` }, [
    { t: "Any list", k: "Start", x: "Pushing n items one by one costs O(n log n). There is a faster way that fixes the list in place.", s: { t: "tree", a: [9, 4, 7, 1, 2, 6] } },
    { t: "Start low", k: "Step", x: "Leaves are already valid heaps of size 1. Begin at the **last parent** (index 2) and sift it down: 7 swaps with 6.", hl: [6, 7, 8], s: { t: "tree", a: [9, 4, 6, 1, 2, 7], hi: [2], ok: [3, 4, 5] } },
    { t: "Work up", k: "Step", x: "Index 1: 4 swaps with its smaller child 1. Then the root: 9 sinks past 1 and then 2.", s: { t: "tree", a: [1, 2, 6, 9, 4, 7], ok: [0, 1, 2, 3, 4, 5], say: "heap" } },
    { t: "Why O(n)", k: "Cost", x: "Half the nodes are leaves and move 0 levels. A quarter move at most 1. Only the root can move the full height. Added up, that is under 2n moves.", n: ["key", "`heapify` is O(n). Use it when you already have all the items."], st: [["n pushes", "O(n log n)"], ["heapify", "O(n)", "ok"]], s: { t: "bars", a: [0, 0, 0, 1, 1, 2], labs: ["leaf", "leaf", "leaf", "i=2", "i=1", "root"], lab: "most levels each can sink" } },
  ]);
  G("algo", "Heaps", "priority-queues", "Priority queues", "A queue where the most important item leaves first.", { mins: 5, level: "Beginner",
    learn: ["Priority, not arrival order", "Tuples as (priority, item)", "Tie-breaking"],
    code: `
import heapq

tasks = []
heapq.heappush(tasks, (2, "write tests"))
heapq.heappush(tasks, (1, "fix outage"))
heapq.heappush(tasks, (3, "refactor"))

while tasks:
    pri, name = heapq.heappop(tasks)   # lowest number first
    print(pri, name)` }, [
    { t: "Not first come, first served", k: "Concept", x: "A priority queue hands out the item with the **best priority**, whenever it arrived. A heap is the usual way to build one.", s: { t: "arr", a: ["2 tests", "1 outage", "3 refactor"], idx: false, lab: "arrival order" } },
    { t: "Push tuples", k: "Use", x: "Push `(priority, item)`. Tuples compare by their first element, so the heap orders by priority.", hl: [4, 5, 6], s: { t: "tree", a: ["1", "2", "3"], ok: [0], badge: { 0: "fix outage", 1: "write tests", 2: "refactor" } } },
    { t: "Pop the best", k: "Use", x: "Each pop returns the smallest priority number.", hl: [8, 9, 10], n: ["watch", "On equal priorities Python compares the second element. If that cannot be compared (a dict, a node), add a counter: `(priority, count, item)`."], s: { t: "arr", a: ["1 outage", "2 tests", "3 refactor"], ok: [0], idx: false, lab: "service order" } },
    { t: "Recap", k: "Recap", x: "Used by Dijkstra, Prim, merging k sorted lists, task schedulers and any \"always take the best next\" loop.", s: { t: "tree", a: ["1", "2", "3"], ok: [0] } },
  ]);
  G("algo", "Heaps", "top-k", "Top K", "Keep a heap of only k items and let the rest fall out.", { mins: 6, level: "Intermediate",
    learn: ["A min-heap of size k for the k largest", "Why that is O(n log k)"],
    code: `
import heapq

def k_largest(nums, k):
    h = []
    for v in nums:
        heapq.heappush(h, v)
        if len(h) > k:
            heapq.heappop(h)      # drop the smallest
    return h                      # h[0] is the kth largest

heapq.nlargest(3, nums)           # built-in` }, [
    { t: "The problem", k: "Problem", x: "Find the 3 largest of many numbers. Sorting everything is O(n log n) and does more than needed.", s: { t: "arr", a: [5, 1, 9, 3, 7, 8], tag: "k = 3" } },
    { t: "A small min-heap", k: "Idea", x: "Keep a min-heap holding the best 3 so far. Its root is the **weakest of the best**: the one to beat.", hl: [4, 5, 6], n: ["key", "For the k largest use a min-heap. It sounds backwards, but the root is the one you evict."], s: [{ t: "arr", a: [5, 1, 9, 3, 7, 8], ok: [0, 1, 2], p: { v: 2 } }, { t: "tree", a: [1, 5, 9], lab: "heap of 3" }] },
    { t: "Evict the weakest", k: "Loop", x: "Push 3: the heap has 4 items, so pop the smallest (1). Push 7: pop 3. Push 8: pop 5.", hl: [7, 8], s: [{ t: "arr", a: [5, 1, 9, 3, 7, 8], dim: [0, 1, 3], ok: [2, 4, 5], p: { v: 5 } }, { t: "tree", a: [7, 9, 8], lab: "heap of 3", ok: [0, 1, 2] }] },
    { t: "Recap", k: "Recap", x: "Each of n items costs O(log k): **O(n log k)** time and O(k) space. The root is the **k-th largest**. For top-k frequent, count with `Counter` first and heap the counts.", st: [["Sort all", "O(n log n)"], ["Heap of k", "O(n log k)", "ok"]], s: { t: "tree", a: [7, 9, 8], hi: [0], say: "3rd largest = 7" } },
  ]);
  G("algo", "Heaps", "median-stream", "Median of a stream", "Two heaps facing each other keep the middle on top.", { mins: 6, level: "Advanced",
    learn: ["A max-heap for the small half, a min-heap for the large half", "Keeping the sizes balanced"],
    code: `
import heapq

class MedianFinder:
    def __init__(self):
        self.lo, self.hi = [], []          # lo holds negatives (max-heap)
    def add(self, x):
        heapq.heappush(self.lo, -x)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))
    def median(self):
        if len(self.lo) > len(self.hi):
            return -self.lo[0]
        return (-self.lo[0] + self.hi[0]) / 2` }, [
    { t: "The problem", k: "Problem", x: "Numbers arrive one at a time and you must report the median at any moment. Re-sorting each time is too slow.", s: { t: "arr", a: [5, 2, 8, 1], idx: false, lab: "stream" } },
    { t: "Split in half", k: "Idea", x: "Keep the smaller half in a **max-heap** and the larger half in a **min-heap**. The two roots are the middle values.", hl: [4, 5], s: [{ t: "arr", a: [1, 2], hi: [1], idx: false, lab: "lo: max on top" }, { t: "arr", a: [5, 8], hi: [0], idx: false, lab: "hi: min on top", say: "median = (2 + 5) / 2" }] },
    { t: "Add a number", k: "Step", x: "Push into `lo`, move `lo`'s largest across to `hi`, and if `hi` is now bigger move its smallest back. Every value ends on the correct side and the sizes differ by at most 1.", hl: [6, 7, 8, 9, 10], s: [{ t: "arr", a: [1, 2, 4], hi: [2], idx: false, lab: "lo" }, { t: "arr", a: [5, 8], idx: false, lab: "hi", say: "added 4 · median = 4" }] },
    { t: "Recap", k: "Recap", x: "Add is O(log n); the median is O(1). The **two heaps** pattern also solves sliding window median and some scheduling problems.", st: [["add", "O(log n)"], ["median", "O(1)", "ok"]], s: [{ t: "arr", a: [1, 2, 4], ok: [2], idx: false, lab: "lo" }, { t: "arr", a: [5, 8], idx: false, lab: "hi" }] },
  ]);
  G("algo", "Heaps", "heap-sort", "Heap sort", "Build a max-heap, then keep moving the root to the end.", { mins: 5, level: "Intermediate",
    learn: ["Sorting in place with a heap", "O(n log n) time, O(1) space"],
    code: `
def heap_sort(a):
    n = len(a)
    for i in range(n // 2 - 1, -1, -1):
        sift_down(a, i, n)               # build a max-heap
    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]      # max goes to the end
        sift_down(a, 0, end)             # fix the smaller heap` }, [
    { t: "Build a max-heap", k: "Step 1", x: "Rearrange the list so the largest value is at index 0.", hl: [3, 4], s: { t: "arr", a: [9, 7, 8, 1, 4, 6], hi: [0], say: "max-heap" } },
    { t: "Swap the max to the end", k: "Step 2", x: "Swap index 0 with the last index. 9 is now in its final place, and the heap is one shorter.", hl: [5, 6], s: { t: "arr", a: [6, 7, 8, 1, 4, 9], ok: [5], hi: [0], say: "9 is final" } },
    { t: "Repair and repeat", k: "Step 3", x: "Sift the new root down within the shorter heap, then swap again. The sorted region grows from the right.", hl: [7], s: { t: "arr", a: [4, 7, 6, 1, 8, 9], ok: [4, 5], say: "8 is final" } },
    { t: "Recap", k: "Recap", x: "n pops at O(log n) each: **O(n log n)** always, with **O(1)** extra space. It is not stable and is usually slower in practice than quick sort or Python's Timsort.", st: [["Time", "O(n log n)"], ["Extra space", "O(1)", "ok"], ["Stable", "no", "warn"]], s: { t: "arr", a: [1, 4, 6, 7, 8, 9], ok: [0, 1, 2, 3, 4, 5] } },
  ]);
})();
