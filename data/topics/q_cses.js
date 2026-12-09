T("Advanced (CSES level)", "adv-lazy-segment-tree", "Lazy propagation: range updates with range queries", "Update and query O(log n)", `
A plain segment tree updates one position. To add a value to a whole **range**, updating every leaf would be O(n). Lazy propagation stops at the nodes that are fully covered and leaves a note there.

## The idea
- Each node stores the answer for its range (here: the sum) and a **pending** value: "everything below me still needs this added".
- **Update** \`[l, r]\`: if the node's range is fully inside, change its sum by \`value × length\`, add to its pending note, and stop. Otherwise push the note down to the children, recurse, and recompute the sum.
- **Query**: the same walk; push notes down before going deeper.

Only O(log n) nodes are fully covered at the boundary of any range, which gives the cost.

**Why it is correct:** a node's own sum is always right; only its descendants may be out of date, and nobody reads a descendant without passing through the node and pushing the note down first.

Variants: range assign (the note replaces instead of adds), range min/max with range add (the node's value changes by \`value\`, not \`value × length\`), and two kinds of note at once (apply "assign" before "add").

\`\`\`py
class LazySum:
    def __init__(self, a):
        self.n = len(a)
        self.sum, self.lazy = [0] * (4 * self.n), [0] * (4 * self.n)
        self._build(1, 0, self.n - 1, a)
    def _build(self, node, lo, hi, a):
        if lo == hi:
            self.sum[node] = a[lo]
            return
        mid = (lo + hi) // 2
        self._build(2 * node, lo, mid, a)
        self._build(2 * node + 1, mid + 1, hi, a)
        self.sum[node] = self.sum[2 * node] + self.sum[2 * node + 1]
    def _push(self, node, lo, hi):
        if self.lazy[node]:
            mid = (lo + hi) // 2
            for child, size in ((2 * node, mid - lo + 1), (2 * node + 1, hi - mid)):
                self.sum[child] += self.lazy[node] * size
                self.lazy[child] += self.lazy[node]
            self.lazy[node] = 0
    def add(self, l, r, v, node=1, lo=0, hi=None):
        hi = self.n - 1 if hi is None else hi
        if r < lo or hi < l:
            return
        if l <= lo and hi <= r:
            self.sum[node] += v * (hi - lo + 1)
            self.lazy[node] += v
            return
        self._push(node, lo, hi)
        mid = (lo + hi) // 2
        self.add(l, r, v, 2 * node, lo, mid)
        self.add(l, r, v, 2 * node + 1, mid + 1, hi)
        self.sum[node] = self.sum[2 * node] + self.sum[2 * node + 1]
    def query(self, l, r, node=1, lo=0, hi=None):
        hi = self.n - 1 if hi is None else hi
        if r < lo or hi < l:
            return 0
        if l <= lo and hi <= r:
            return self.sum[node]
        self._push(node, lo, hi)
        mid = (lo + hi) // 2
        return self.query(l, r, 2 * node, lo, mid) + self.query(l, r, 2 * node + 1, mid + 1, hi)

t = LazySum([1, 2, 3, 4, 5])
t.add(1, 3, 10)
print(t.query(0, 4), t.query(2, 2), t.query(3, 4))
\`\`\`

A simpler tool when updates and queries do not mix: a **difference array** (\`d[l] += v\`, \`d[r + 1] -= v\`, prefix-sum at the end) does any number of range adds in O(1) each.`);

T("Advanced (CSES level)", "adv-tree-techniques", "Tree techniques: Euler tour, binary lifting, rerooting, centroid", "Preprocess O(n log n)", `
## Euler tour: a subtree becomes a range
Number the nodes in DFS order: \`tin[v]\` when entering, \`tout[v]\` after the last descendant. The subtree of \`v\` is exactly the positions \`tin[v] .. tout[v]\`. So "add to a subtree" and "sum of a subtree" become range operations on an array, which a Fenwick or segment tree handles.

## Binary lifting: jump 2^k ancestors
\`up[k][v]\` is the \`2^k\`-th ancestor of \`v\`, built from \`up[k][v] = up[k − 1][up[k − 1][v]]\`. Any jump of \`d\` steps is the sum of powers of two in \`d\`: O(log n).

**LCA**: lift the deeper node to the other's depth; if they differ, lift both by the largest jumps that keep them different; the parent is the answer. **Distance** = \`depth[a] + depth[b] − 2 · depth[lca]\`. The same table answers "k-th ancestor" and, on graphs where each node has one outgoing edge, "where am I after k steps?" for k up to 10¹⁸.

## Diameter
The longest path in a tree: BFS from any node to the farthest node \`a\`; BFS from \`a\` to the farthest node \`b\`; the distance is the diameter. It works because the farthest node from anywhere is always an end of some diameter.

## Rerooting: an answer for every root
To compute, for every node, the sum of distances to all others: one DFS gives subtree sizes and the answer for the root. Moving the root from \`p\` to its child \`c\` brings \`size[c]\` nodes one step closer and takes the other \`n − size[c]\` one step further: \`ans[c] = ans[p] − size[c] + (n − size[c])\`.

## Centroid
A node whose removal leaves pieces of at most \`n / 2\` nodes. Every tree has one: walk from the root towards any child whose subtree is larger than \`n / 2\`. Splitting at centroids recursively gives a depth of O(log n), which is used to count paths with a given property in O(n log n).

**Heavy-light decomposition** (name to know): cut the tree into chains so that any root-to-node path crosses O(log n) chains; path queries become O(log n) range queries.

\`\`\`py
from collections import deque

def prepare(n, edges, root=0):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    LOG = max(1, n.bit_length())
    up = [[root] * n for _ in range(LOG)]
    depth, tin, tout, size, order = [0] * n, [0] * n, [0] * n, [1] * n, []
    stack, seen, timer = [(root, False)], [False] * n, 0
    seen[root] = True
    while stack:                                   # iterative DFS: no recursion limit
        v, leaving = stack.pop()
        if leaving:
            tout[v] = timer - 1
            if v != root:
                size[up[0][v]] += size[v]
            continue
        tin[v] = timer
        timer += 1
        order.append(v)
        stack.append((v, True))
        for w in adj[v]:
            if not seen[w]:
                seen[w] = True
                up[0][w], depth[w] = v, depth[v] + 1
                stack.append((w, False))
    for k in range(1, LOG):
        for v in range(n):
            up[k][v] = up[k - 1][up[k - 1][v]]
    return adj, up, depth, tin, tout, size, order

def lca(a, b, up, depth):
    if depth[a] < depth[b]:
        a, b = b, a
    diff = depth[a] - depth[b]
    for k in range(len(up)):
        if diff >> k & 1:
            a = up[k][a]
    if a == b:
        return a
    for k in range(len(up) - 1, -1, -1):
        if up[k][a] != up[k][b]:
            a, b = up[k][a], up[k][b]
    return up[0][a]

edges = [(0, 1), (0, 2), (1, 3), (1, 4), (4, 5)]
adj, up, depth, tin, tout, size, order = prepare(6, edges)
print(lca(3, 5, up, depth), lca(5, 2, up, depth), depth[3] + depth[5] - 2 * depth[lca(3, 5, up, depth)])
print([(v, tin[v], tout[v]) for v in (1, 4)])        # subtree of 1 = positions tin..tout

def sum_of_distances(n, order, up, depth, size):
    ans = [0] * n
    ans[order[0]] = sum(depth)
    for v in order[1:]:                              # parents come before children in DFS order
        ans[v] = ans[up[0][v]] - size[v] + (n - size[v])
    return ans
print(sum_of_distances(6, order, up, depth, size))

def diameter(adj):
    def far(src):
        dist = {src: 0}
        q = deque([src])
        while q:
            v = q.popleft()
            for w in adj[v]:
                if w not in dist:
                    dist[w] = dist[v] + 1
                    q.append(w)
        return max(dist.items(), key=lambda kv: kv[1])
    return far(far(0)[0])[1]
print(diameter(adj))
\`\`\``);

T("Advanced (CSES level)", "adv-graph-extras", "Graph extras: functional graphs, 2-SAT, and offline union-find", "reference", `
## Functional graphs (every node has exactly one outgoing edge)
Each component is one cycle with trees leading into it. Three standard tasks:

- **Where am I after k steps?** Binary lifting on the successor array: O(log k) per query.
- **Find the cycle from a start**: Floyd's tortoise and hare, O(1) memory.
- **Length of the path until a repeat, for every node**: walk with colours (unvisited, on the current path, finished); when you meet a node on the current path you have found a cycle and can label everything on the way back.

## 2-SAT
Each clause is "\`a\` or \`b\`", where \`a\` and \`b\` are variables or their negations. "a or b" means: if \`a\` is false then \`b\` is true, and if \`b\` is false then \`a\` is true. Build a graph with a node for each variable and each negation and those two edges per clause. The formula can be satisfied exactly when no variable is in the same **strongly connected component** as its negation. To get the values: set \`x\` true if \`x\`'s component comes later than \`not x\`'s in topological order. Cost O(n + m), while 3-SAT is NP-complete.

Uses: any problem where each item has two choices and pairs of choices conflict.

## Offline queries with union-find
Union-find can add edges but not remove them. For "are a and b connected after these edges are **removed**?", read all the queries first and process them **in reverse**, so every removal becomes an addition. The same idea answers "connected using only edges of weight ≤ x": sort the queries by \`x\` and add edges as the threshold grows.

\`\`\`py
def after_k_steps(succ, start, k):
    jump, node = succ[:], start
    while k:
        if k & 1:
            node = jump[node]
        jump = [jump[jump[v]] for v in range(len(jump))]
        k >>= 1
    return node

succ = [1, 2, 3, 1, 0]                       # 0 -> 1 -> 2 -> 3 -> 1 ...
print(after_k_steps(succ, 0, 10**18), after_k_steps(succ, 4, 5))

def two_sat(n, clauses):
    """Variables 0..n-1; a literal is (variable, wanted value). Returns an assignment or None."""
    node = lambda v, val: 2 * v + (0 if val else 1)
    g = [[] for _ in range(2 * n)]
    for (a, av), (b, bv) in clauses:
        g[node(a, not av)].append(node(b, bv))
        g[node(b, not bv)].append(node(a, av))
    index, low, comp, stack, on = [None] * (2 * n), [0] * (2 * n), [None] * (2 * n), [], [False] * (2 * n)
    counter, ncomp = [0], [0]
    def dfs(v):                               # Tarjan; components are numbered in reverse topological order
        index[v] = low[v] = counter[0]
        counter[0] += 1
        stack.append(v)
        on[v] = True
        for w in g[v]:
            if index[w] is None:
                dfs(w)
                low[v] = min(low[v], low[w])
            elif on[w]:
                low[v] = min(low[v], index[w])
        if low[v] == index[v]:
            while True:
                w = stack.pop()
                on[w] = False
                comp[w] = ncomp[0]
                if w == v:
                    break
            ncomp[0] += 1
    for v in range(2 * n):
        if index[v] is None:
            dfs(v)
    if any(comp[2 * v] == comp[2 * v + 1] for v in range(n)):
        return None
    return [comp[2 * v] < comp[2 * v + 1] for v in range(n)]

print(two_sat(2, [((0, True), (1, True)), ((0, False), (1, True)), ((0, False), (1, False))]))
print(two_sat(1, [((0, True), (0, True)), ((0, False), (0, False))]))

def connectivity_after_removals(n, edges, removed_order, a, b):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    gone = set(removed_order)
    for i, (u, v) in enumerate(edges):
        if i not in gone:
            parent[find(u)] = find(v)
    answers = []
    for i in reversed(removed_order):         # undo the removals, newest first
        answers.append(find(a) == find(b))
        u, v = edges[i]
        parent[find(u)] = find(v)
    return answers[::-1]

print(connectivity_after_removals(4, [(0, 1), (1, 2), (2, 3), (0, 3)], [3, 1], 0, 2))
\`\`\``);

T("Advanced (CSES level)", "adv-math-toolkit", "Math toolkit: matrix power, extended Euclid, CRT, linear sieve", "reference", `
## Matrix exponentiation
A recurrence that depends on a fixed number of earlier terms is a matrix multiplication: \`[F(n+1), F(n)] = [[1, 1], [1, 0]] · [F(n), F(n−1)]\`. Raising the matrix to the power \`n\` by repeated squaring gives the n-th term in O(k³ log n) for a \`k × k\` matrix, so \`n = 10¹⁸\` is fine. The same trick counts walks of length exactly \`n\` in a graph: the answer is an entry of the adjacency matrix to the power \`n\`.

## Extended Euclid and modular inverse
\`ext_gcd(a, b)\` returns \`g, x, y\` with \`a·x + b·y = g\`. If \`g = 1\`, then \`x\` is the inverse of \`a\` modulo \`b\`. This works for **any** modulus coprime to \`a\`; Fermat's \`a^(p−2)\` needs a prime modulus.

## Chinese remainder theorem
If \`x ≡ r1 (mod m1)\` and \`x ≡ r2 (mod m2)\` with \`m1\`, \`m2\` coprime, there is exactly one \`x\` modulo \`m1·m2\`: \`x = r1 + m1 · ((r2 − r1) · inverse(m1, m2) mod m2)\`.

## Linear sieve
Every composite is crossed out once, by its smallest prime factor. It gives \`spf[x]\` for all \`x ≤ n\` in O(n), and with it any number is factorised in O(log x). From the factorisation \`p1^a1 · p2^a2 …\`: number of divisors = \`∏(ai + 1)\`; Euler's totient = \`x · ∏(1 − 1/pi)\`.

## Counting with symmetry and with divisors
- **Inclusion–exclusion over divisors**: the number of pairs with gcd exactly \`g\` = pairs where both are multiples of \`g\`, minus those with gcd \`2g, 3g, …\`; fill from large \`g\` to small.
- **Burnside's lemma**: the number of different necklaces of \`n\` beads in \`k\` colours, up to rotation, is \`(1/n) · Σ k^gcd(i, n)\` over \`i = 0..n − 1\`.

\`\`\`py
def mat_mul(A, B, mod):
    return [[sum(A[i][k] * B[k][j] for k in range(len(B))) % mod for j in range(len(B[0]))] for i in range(len(A))]

def mat_pow(M, n, mod):
    result = [[int(i == j) for j in range(len(M))] for i in range(len(M))]
    while n:
        if n & 1:
            result = mat_mul(result, M, mod)
        M = mat_mul(M, M, mod)
        n >>= 1
    return result

MOD = 10**9 + 7
print(mat_pow([[1, 1], [1, 0]], 10, MOD)[0][1], mat_pow([[1, 1], [1, 0]], 10**18, MOD)[0][1])

def ext_gcd(a, b):
    if b == 0:
        return a, 1, 0
    g, x, y = ext_gcd(b, a % b)
    return g, y, x - (a // b) * y

def inverse(a, m):
    g, x, _ = ext_gcd(a % m, m)
    return x % m if g == 1 else None

def crt(r1, m1, r2, m2):
    return (r1 + m1 * ((r2 - r1) * inverse(m1, m2) % m2)) % (m1 * m2)

print(ext_gcd(30, 18), inverse(3, 10), inverse(4, 10), crt(2, 3, 3, 5))

def linear_sieve(n):
    spf, primes = [0] * (n + 1), []
    for x in range(2, n + 1):
        if spf[x] == 0:
            spf[x] = x
            primes.append(x)
        for p in primes:
            if p > spf[x] or p * x > n:
                break
            spf[p * x] = p
    return spf, primes

spf, primes = linear_sieve(100)
def factorise(x):
    out = {}
    while x > 1:
        out[spf[x]] = out.get(spf[x], 0) + 1
        x //= spf[x]
    return out

f = factorise(84)
divisors, phi = 1, 84
for p, a in f.items():
    divisors *= a + 1
    phi = phi // p * (p - 1)
print(f, divisors, phi, len(primes))

from math import gcd
def necklaces(n, k):
    return sum(k ** gcd(i, n) for i in range(n)) // n
print(necklaces(4, 2), necklaces(6, 3))
\`\`\``);

T("Advanced (CSES level)", "adv-dp-and-offline", "Advanced DP and offline techniques: SOS DP, convex hull trick, Mo's algorithm, sweep line, meet in the middle", "reference", `
## Sum over subsets (SOS DP)
For every mask, the sum of \`f[sub]\` over all submasks \`sub\`. Trying all pairs is O(4ⁿ), and enumerating submasks is O(3ⁿ). Instead handle one bit at a time: after processing bit \`i\`, \`dp[mask]\` covers the submasks that differ from \`mask\` only in bits \`0..i\`. Cost O(n · 2ⁿ).

## Convex hull trick
A DP of the form \`dp[i] = min over j of (m[j] · x[i] + c[j])\` asks, for a value \`x\`, for the lowest of a set of straight lines. If the lines are added in order of slope and the queries come in increasing \`x\`, keep the lines in a deque and drop any line that is never the lowest: amortised O(1) per step, turning an O(n²) DP into O(n). The sign that it applies: the cost has a product of something depending on \`j\` with something depending on \`i\`.

Related names: **divide and conquer optimisation** (when the best split point moves monotonically, solve the middle first and recurse on both halves: O(n log n) per layer) and **Knuth's optimisation** for interval DP (O(n²) instead of O(n³)).

## Mo's algorithm
Answering many range queries offline when a range can be extended or shrunk by one element in O(1). Sort the queries by (block of \`l\`, then \`r\`) with blocks of size about \`√n\`, and move two pointers from one query to the next. Total movement is O((n + q) · √n).

## Sweep line
Turn a 2-D problem into sorted **events** processed left to right while a structure holds what is currently "open". Examples: the most intervals overlapping at one time (+1 at each start, −1 at each end), the area of a union of rectangles, the closest pair of points.

## Meet in the middle
For \`n\` around 40, 2⁴⁰ subsets is too many and 2 × 2²⁰ is fine. Split the items in two halves, list every subset sum of each, sort one list, and for each sum in the other binary search for its partner.

\`\`\`py
def sos(f, n):
    dp = f[:]
    for i in range(n):
        for mask in range(1 << n):
            if mask >> i & 1:
                dp[mask] += dp[mask ^ (1 << i)]
    return dp

f = [1, 2, 3, 4, 5, 6, 7, 8]
print(sos(f, 3), sum(f[s] for s in range(8) if s & 0b101 == s))     # dp[5] = f[0] + f[1] + f[4] + f[5]

def min_cost_partition(a, C):
    """Split a sorted list into groups; a group from a[j] to a[i-1] costs C + (a[i-1] - a[j])**2."""
    n = len(a)
    slow = [0] + [float("inf")] * n
    for i in range(1, n + 1):
        slow[i] = min(slow[j] + C + (a[i - 1] - a[j]) ** 2 for j in range(i))
    # Convex hull trick: dp[i] = a[i-1]^2 + C + min over j of (-2 a[j]) * a[i-1] + (dp[j] + a[j]^2)
    dp, lines, head = [0] * (n + 1), [], 0
    def bad(l1, l2, l3):
        return (l3[1] - l1[1]) * (l1[0] - l2[0]) <= (l2[1] - l1[1]) * (l1[0] - l3[0])
    for i in range(1, n + 1):
        new = (-2 * a[i - 1], dp[i - 1] + a[i - 1] ** 2)
        if lines and lines[-1][0] == new[0]:
            if lines[-1][1] <= new[1]:
                new = None
            else:
                lines.pop()
        if new:
            while len(lines) - head >= 2 and bad(lines[-2], lines[-1], new):
                lines.pop()
            lines.append(new)
        head = min(head, len(lines) - 1)
        x = a[i - 1]
        while head + 1 < len(lines) and lines[head + 1][0] * x + lines[head + 1][1] <= lines[head][0] * x + lines[head][1]:
            head += 1
        dp[i] = x * x + C + lines[head][0] * x + lines[head][1]
    return slow[n], dp[n]

print(min_cost_partition([1, 2, 3, 10, 11, 20, 21, 22, 40], 5))

def mo_distinct(a, queries):
    block = max(1, int(len(a) ** 0.5))
    order = sorted(range(len(queries)), key=lambda i: (queries[i][0] // block, queries[i][1]))
    count, distinct, l, r, ans = {}, 0, 0, -1, [0] * len(queries)
    def add(x):
        nonlocal distinct
        count[x] = count.get(x, 0) + 1
        distinct += count[x] == 1
    def remove(x):
        nonlocal distinct
        count[x] -= 1
        distinct -= count[x] == 0
    for i in order:
        ql, qr = queries[i]
        while r < qr: r += 1; add(a[r])
        while l > ql: l -= 1; add(a[l])
        while r > qr: remove(a[r]); r -= 1
        while l < ql: remove(a[l]); l += 1
        ans[i] = distinct
    return ans

print(mo_distinct([1, 2, 1, 3, 2, 2, 4], [(0, 2), (1, 4), (0, 6), (4, 5)]))

def max_overlap(intervals):
    events = sorted([(s, 1) for s, e in intervals] + [(e, -1) for s, e in intervals])
    best = cur = 0
    for _, delta in events:               # at equal times, ends (-1) sort before starts (+1)
        cur += delta
        best = max(best, cur)
    return best
print(max_overlap([(1, 5), (2, 6), (5, 8), (7, 9)]))

import bisect
def count_subsets_with_sum(nums, target):
    def sums(part):
        out = [0]
        for x in part:
            out += [s + x for s in out]
        return out
    half = len(nums) // 2
    left, right = sums(nums[:half]), sorted(sums(nums[half:]))
    return sum(bisect.bisect_right(right, target - s) - bisect.bisect_left(right, target - s) for s in left)
print(count_subsets_with_sum([1, 2, 3, 4, 5, 6], 10))
\`\`\``);
