T("Trees", "tree-traversals", "Tree traversals: recursive and iterative", "O(n) time, O(height) space", `
\`\`\`py
from collections import deque

class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

root = Node(4, Node(2, Node(1), Node(3)), Node(6, Node(5), Node(7)))

def inorder(node):                    # left, node, right: sorted order for a BST
    return inorder(node.left) + [node.val] + inorder(node.right) if node else []

def preorder_iter(root):              # node, left, right
    out, stack = [], [root]
    while stack:
        node = stack.pop()
        if node:
            out.append(node.val)
            stack.append(node.right)   # right first so left is processed first
            stack.append(node.left)
    return out

def inorder_iter(root):
    out, stack, cur = [], [], root
    while cur or stack:
        while cur:
            stack.append(cur)
            cur = cur.left
        cur = stack.pop()
        out.append(cur.val)
        cur = cur.right
    return out

def postorder_iter(root):             # left, right, node = reverse of (node, right, left)
    out, stack = [], [root]
    while stack:
        node = stack.pop()
        if node:
            out.append(node.val)
            stack.append(node.left)
            stack.append(node.right)
    return out[::-1]

def levels(root):
    out, q = [], deque([root])
    while q:
        out.append([n.val for n in q])
        for _ in range(len(q)):
            n = q.popleft()
            for c in (n.left, n.right):
                if c:
                    q.append(c)
    return out

print(inorder(root), preorder_iter(root))
print(inorder_iter(root), postorder_iter(root))
print(levels(root))
\`\`\`

- **Preorder**: copy or serialise a tree. **Inorder**: BST in sorted order. **Postorder**: when a node needs its children's answers first (height, delete, diameter).
- **Level order**: anything "per level": right side view, zigzag, level averages, minimum depth.
- **Vertical order**: BFS carrying a column number; left is column - 1, right is column + 1.`);

T("Trees", "tree-recursion", "The tree recursion recipe", "O(n)", `
Nearly every tree problem is: ask each child a question, combine the answers, return your own answer upward. Sometimes the value you return differs from the value you record as the best.

\`\`\`py
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

root = Node(1, Node(2, Node(4), Node(5)), Node(3))

def height(node):
    return 0 if not node else 1 + max(height(node.left), height(node.right))

def diameter(root):
    best = 0
    def depth(node):
        nonlocal best
        if not node:
            return 0
        l, r = depth(node.left), depth(node.right)
        best = max(best, l + r)        # record: path through this node
        return 1 + max(l, r)           # return: one branch only
    depth(root)
    return best

def is_balanced(root):
    def check(node):                   # returns height, or -1 if unbalanced
        if not node:
            return 0
        l, r = check(node.left), check(node.right)
        if l < 0 or r < 0 or abs(l - r) > 1:
            return -1
        return 1 + max(l, r)
    return check(root) >= 0

def path_sums(node, target, path=()):
    if not node:
        return []
    path = path + (node.val,)
    if not node.left and not node.right:
        return [list(path)] if sum(path) == target else []
    return path_sums(node.left, target, path) + path_sums(node.right, target, path)

print(height(root), diameter(root), is_balanced(root), path_sums(root, 7))
\`\`\`

- **Top-down**: pass information down as parameters (depth so far, allowed range, path).
- **Bottom-up**: return information up (height, sum, whether valid).
- **Same tree / mirror / subtree**: recurse on two nodes at once.
- **Maximum path sum**: return the best single branch, record branch + node + branch, and treat negative branches as 0.`);

T("Trees", "bst", "Binary search tree: search, insert, delete, validate", "O(height): O(log n) balanced, O(n) worst", `
\`\`\`py
class Node:
    def __init__(self, val):
        self.val, self.left, self.right = val, None, None

def insert(node, val):
    if not node:
        return Node(val)
    if val < node.val:
        node.left = insert(node.left, val)
    else:
        node.right = insert(node.right, val)
    return node

def search(node, val):
    while node and node.val != val:
        node = node.left if val < node.val else node.right
    return node is not None

def delete(node, val):
    if not node:
        return None
    if val < node.val:
        node.left = delete(node.left, val)
    elif val > node.val:
        node.right = delete(node.right, val)
    else:
        if not node.left:
            return node.right
        if not node.right:
            return node.left
        succ = node.right                # two children: copy the next larger value up
        while succ.left:
            succ = succ.left
        node.val = succ.val
        node.right = delete(node.right, succ.val)
    return node

def is_valid(node, lo=float("-inf"), hi=float("inf")):
    if not node:
        return True
    return lo < node.val < hi and is_valid(node.left, lo, node.val) and is_valid(node.right, node.val, hi)

def inorder(node):
    return inorder(node.left) + [node.val] + inorder(node.right) if node else []

root = None
for v in [5, 3, 8, 1, 4, 7, 9]:
    root = insert(root, v)
root = delete(root, 5)
print(inorder(root), search(root, 4), search(root, 5), is_valid(root))
\`\`\`

- **k-th smallest**: inorder traversal, stop at the k-th node.
- **Lowest common ancestor in a BST**: walk down from the root; the first node whose value lies between the two targets is the answer.
- **Inorder successor**: the leftmost node of the right subtree, or the last ancestor where you turned left.
- **Sorted array to BST**: the middle element is the root; recurse on each half.`);

T("Trees", "lca", "Lowest common ancestor", "O(n) one query; O(log n) per query with binary lifting", `
\`\`\`py
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def lca(node, p, q):
    if not node or node.val in (p, q):
        return node
    left, right = lca(node.left, p, q), lca(node.right, p, q)
    if left and right:
        return node                   # p and q are on different sides
    return left or right

root = Node(3, Node(5, Node(6), Node(2, Node(7), Node(4))), Node(1, Node(0), Node(8)))
print(lca(root, 5, 1).val, lca(root, 6, 4).val)
\`\`\`

## Many queries: binary lifting
Store for every node its ancestor 1, 2, 4, 8, … steps up. Lift the deeper node to the same depth, then lift both as far as possible without meeting.

\`\`\`py
def build(parent, depth, n):
    LOG = max(1, n.bit_length())
    up = [parent[:]]                                  # up[j][v] = ancestor 2^j above v
    for j in range(1, LOG):
        up.append([up[j - 1][up[j - 1][v]] for v in range(n)])
    def lca(a, b):
        if depth[a] < depth[b]:
            a, b = b, a
        diff = depth[a] - depth[b]
        for j in range(LOG):
            if diff >> j & 1:
                a = up[j][a]
        if a == b:
            return a
        for j in range(LOG - 1, -1, -1):
            if up[j][a] != up[j][b]:
                a, b = up[j][a], up[j][b]
        return up[0][a]
    return lca

#        0
#      1   2
#     3 4   5
parent = [0, 0, 0, 1, 1, 2]
depth = [0, 1, 1, 2, 2, 2]
f = build(parent, depth, 6)
print(f(3, 4), f(3, 5), f(4, 1))
\`\`\`

The distance between two nodes is \`depth[a] + depth[b] - 2 * depth[lca]\`.`);

T("Trees", "tree-build-serialize", "Build and serialise trees", "O(n)", `
\`\`\`py
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def build(preorder, inorder):
    pos = {v: i for i, v in enumerate(inorder)}
    it = iter(preorder)
    def go(lo, hi):
        if lo > hi:
            return None
        node = Node(next(it))           # the next preorder value is this subtree's root
        mid = pos[node.val]
        node.left = go(lo, mid - 1)
        node.right = go(mid + 1, hi)
        return node
    return go(0, len(inorder) - 1)

def serialize(node):
    return "#" if not node else f"{node.val},{serialize(node.left)},{serialize(node.right)}"

def deserialize(s):
    it = iter(s.split(","))
    def go():
        v = next(it)
        if v == "#":
            return None
        return Node(int(v), go(), go())
    return go()

t = build([3, 9, 20, 15, 7], [9, 3, 15, 20, 7])
s = serialize(t)
print(s, serialize(deserialize(s)) == s)
\`\`\`

- Preorder (or postorder) plus inorder defines a unique tree when values are distinct. Preorder plus postorder does not.
- Writing null markers makes one traversal enough.
- **Flatten to a linked list**: for each node, hang the right subtree off the rightmost node of the left subtree, then move the left subtree to the right.`);

T("Trees", "balanced-trees", "Balanced trees: AVL, red-black, B-tree, treap", "Search, insert, delete O(log n)", `
A plain BST degrades to a linked list if you insert sorted data. Balanced trees fix their shape after every change using **rotations**.

- **AVL tree**: the heights of the two subtrees of any node differ by at most 1. Strictly balanced, so lookups are fastest.
- **Red-black tree**: nodes are coloured so no path is more than twice as long as another. Fewer rotations than AVL; used by most language libraries for ordered maps.
- **B-tree / B+ tree**: each node holds many keys and has many children, so the tree is very shallow. Used by databases and file systems because each node is one disk page.
- **Treap**: a BST by key and a heap by random priority. Simple to code and balanced on average.
- **Splay tree**: moves each accessed node to the root; fast for repeated access.
- **Skip list**: a sorted linked list with random express lanes. O(log n) on average without rotations.

\`\`\`py
class Node:
    def __init__(self, key):
        self.key, self.left, self.right, self.h = key, None, None, 1

def h(n): return n.h if n else 0
def fix(n): n.h = 1 + max(h(n.left), h(n.right)); return n

def rot_right(y):
    x = y.left
    y.left, x.right = x.right, y
    fix(y); return fix(x)

def rot_left(x):
    y = x.right
    x.right, y.left = y.left, x
    fix(x); return fix(y)

def insert(n, key):
    if not n:
        return Node(key)
    if key < n.key:
        n.left = insert(n.left, key)
    else:
        n.right = insert(n.right, key)
    fix(n)
    bal = h(n.left) - h(n.right)
    if bal > 1:                                   # left heavy
        if key >= n.left.key:
            n.left = rot_left(n.left)             # left-right case
        return rot_right(n)
    if bal < -1:                                  # right heavy
        if key < n.right.key:
            n.right = rot_right(n.right)          # right-left case
        return rot_left(n)
    return n

root = None
for k in range(1, 16):                # sorted input would make a plain BST 15 deep
    root = insert(root, k)
print(root.key, root.h)
\`\`\`

Python has no built-in balanced tree. In interviews, a sorted list with \`bisect\` (O(n) insert, O(log n) search) or a heap is usually accepted; say so out loud.`);

T("Trees", "fenwick", "Fenwick tree (binary indexed tree)", "Update and prefix sum O(log n)", `
When the array changes between queries, a plain prefix-sum array costs O(n) per update. A Fenwick tree does both in O(log n) with a few lines.

\`\`\`py
class Fenwick:
    def __init__(self, n):
        self.t = [0] * (n + 1)
    def add(self, i, delta):          # a[i] += delta, 0-indexed
        i += 1
        while i < len(self.t):
            self.t[i] += delta
            i += i & -i               # jump to the next node that covers i
    def prefix(self, i):              # sum of a[0..i]
        i += 1
        s = 0
        while i:
            s += self.t[i]
            i -= i & -i               # strip the lowest set bit
        return s
    def range(self, l, r):
        return self.prefix(r) - (self.prefix(l - 1) if l else 0)

f = Fenwick(6)
for i, x in enumerate([3, 1, 4, 1, 5, 9]):
    f.add(i, x)
print(f.range(2, 4))
f.add(3, 10)
print(f.range(2, 4))
\`\`\`

Classic use: count how many smaller numbers appear to the right of each element (process from the right, indexing the tree by value rank).`);

T("Trees", "segment-tree", "Segment tree", "Build O(n), update and query O(log n)", `
A tree where each node stores the answer (sum, minimum, maximum, gcd) for a range. Any range is the union of O(log n) nodes.

\`\`\`py
class SegTree:
    def __init__(self, a, op=min, empty=float("inf")):
        self.n, self.op, self.empty = len(a), op, empty
        self.t = [empty] * self.n + a[:]
        for i in range(self.n - 1, 0, -1):
            self.t[i] = op(self.t[2 * i], self.t[2 * i + 1])
    def update(self, i, val):
        i += self.n
        self.t[i] = val
        while i > 1:
            i //= 2
            self.t[i] = self.op(self.t[2 * i], self.t[2 * i + 1])
    def query(self, l, r):            # inclusive l..r
        res, l, r = self.empty, l + self.n, r + self.n + 1
        while l < r:
            if l & 1:
                res = self.op(res, self.t[l]); l += 1
            if r & 1:
                r -= 1; res = self.op(res, self.t[r])
            l //= 2; r //= 2
        return res

st = SegTree([5, 2, 8, 1, 9, 3])
print(st.query(0, 2), st.query(2, 5))
st.update(3, 7)
print(st.query(2, 5))
\`\`\`

- **Fenwick or segment tree?** Fenwick for sums (shorter code); segment tree for min/max and anything that cannot be undone by subtraction.
- **Lazy propagation**: to update a whole range at once, store the pending change on a node and push it to the children only when you next visit them.
- **Sparse table**: for min/max on an array that never changes, precompute the answer for every range of length 2^k: O(n log n) build, O(1) query.`);

T("Trees", "sparse-table-sqrt", "Sparse table and square-root decomposition", "O(1) query / O(√n) query", `
\`\`\`py
def build_sparse(a):
    table = [a[:]]
    j = 1
    while (1 << j) <= len(a):
        prev = table[-1]
        table.append([min(prev[i], prev[i + (1 << (j - 1))]) for i in range(len(a) - (1 << j) + 1)])
        j += 1
    def query(l, r):                  # min of a[l..r]: two overlapping power-of-two ranges
        k = (r - l + 1).bit_length() - 1
        return min(table[k][l], table[k][r - (1 << k) + 1])
    return query

q = build_sparse([5, 2, 8, 1, 9, 3])
print(q(0, 2), q(2, 5), q(4, 5))
\`\`\`

## Square-root decomposition
Split the array into blocks of size about √n and store each block's sum. A query adds whole blocks plus the loose ends: O(√n). An update changes one element and one block: O(1). Simpler than a segment tree and flexible.

\`\`\`py
import math

class SqrtSum:
    def __init__(self, a):
        self.a, self.b = a[:], max(1, int(math.sqrt(len(a))))
        self.blocks = [sum(a[i:i + self.b]) for i in range(0, len(a), self.b)]
    def update(self, i, val):
        self.blocks[i // self.b] += val - self.a[i]
        self.a[i] = val
    def query(self, l, r):
        s = 0
        while l <= r:
            if l % self.b == 0 and l + self.b - 1 <= r:
                s += self.blocks[l // self.b]; l += self.b
            else:
                s += self.a[l]; l += 1
        return s

s = SqrtSum([3, 1, 4, 1, 5, 9, 2, 6, 5])
print(s.query(1, 7))
s.update(4, 0)
print(s.query(1, 7))
\`\`\`

**Mo's algorithm** uses the same idea for offline queries: sort the queries by block of the left end, then by right end, and slide a window between them. Total O((n + q) √n).`);

T("Trees", "n-ary-and-special", "N-ary trees, tries of bits, Morris traversal, threaded trees", "varies", `
- **N-ary tree**: each node has a list of children. Every recipe still works; loop over \`node.children\` instead of left and right.
- **Morris traversal**: inorder with O(1) extra space. Before going left, make the rightmost node of the left subtree point back to the current node; remove the link on the way back.
- **Tree diameter, any tree**: BFS from any node to find the farthest node A; BFS from A; the farthest distance is the diameter.
- **Rerooting**: compute an answer for one root, then move the root across each edge and adjust in O(1).
- **Euler tour**: record entry and exit times in a DFS; a subtree becomes a contiguous range, so subtree queries become range queries.

\`\`\`py
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def morris_inorder(root):
    out, cur = [], root
    while cur:
        if not cur.left:
            out.append(cur.val)
            cur = cur.right
        else:
            pred = cur.left
            while pred.right and pred.right is not cur:
                pred = pred.right
            if not pred.right:
                pred.right = cur          # thread back
                cur = cur.left
            else:
                pred.right = None         # remove the thread
                out.append(cur.val)
                cur = cur.right
    return out

from collections import deque
def tree_diameter(adj):
    def far(src):
        dist = {src: 0}
        q = deque([src])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if v not in dist:
                    dist[v] = dist[u] + 1
                    q.append(v)
        node = max(dist, key=dist.get)
        return node, dist[node]
    a, _ = far(0)
    return far(a)[1]

print(morris_inorder(Node(4, Node(2, Node(1), Node(3)), Node(6))))
print(tree_diameter({0: [1, 2], 1: [0, 3, 4], 2: [0], 3: [1], 4: [1, 5], 5: [4]}))
\`\`\``);
