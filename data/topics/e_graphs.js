T("Graphs", "graph-representation", "Representing graphs", "Adjacency list: O(V + E) space", `
\`\`\`py
from collections import defaultdict

edges = [(0, 1), (0, 2), (1, 2), (2, 3)]

adj = defaultdict(list)               # adjacency list: the default choice
for u, v in edges:
    adj[u].append(v)
    adj[v].append(u)                  # leave this out for a directed graph

n = 4
matrix = [[0] * n for _ in range(n)]  # adjacency matrix: O(1) edge check, O(V²) space
for u, v in edges:
    matrix[u][v] = matrix[v][u] = 1

weighted = defaultdict(list)          # weighted: store (neighbour, weight)
for u, v, w in [(0, 1, 4), (0, 2, 1), (2, 1, 2)]:
    weighted[u].append((v, w))

print(dict(adj), matrix[1][2], dict(weighted))
\`\`\`

- **Adjacency list** for sparse graphs (most problems). **Matrix** when V is small (≤ about 400) or you need all pairs.
- A **grid** is a graph: each cell is a node, neighbours are up, down, left, right. No need to build anything.
- **Implicit graphs**: words that differ by one letter, lock combinations, board states. Generate neighbours on the fly.
- Terms: degree, directed, weighted, cycle, connected component, DAG (directed, no cycles), bipartite (two-colourable), tree (connected, V - 1 edges).`);

T("Graphs", "bfs-dfs", "BFS and DFS templates", "O(V + E)", `
\`\`\`py
from collections import deque

adj = {0: [1, 2], 1: [0, 3], 2: [0, 3], 3: [1, 2, 4], 4: [3], 5: []}

def bfs(src):                          # shortest distances in an unweighted graph
    dist = {src: 0}
    q = deque([src])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if v not in dist:          # mark when you add, not when you pop
                dist[v] = dist[u] + 1
                q.append(v)
    return dist

def dfs(u, seen):
    seen.add(u)
    for v in adj[u]:
        if v not in seen:
            dfs(v, seen)
    return seen

def components():
    seen, count = set(), 0
    for u in adj:
        if u not in seen:
            dfs(u, seen)
            count += 1
    return count

def path(src, dst):                    # rebuild the route with a parent map
    parent = {src: None}
    q = deque([src])
    while q:
        u = q.popleft()
        if u == dst:
            out = []
            while u is not None:
                out.append(u); u = parent[u]
            return out[::-1]
        for v in adj[u]:
            if v not in parent:
                parent[v] = u
                q.append(v)

print(bfs(0), components(), path(0, 4))
\`\`\`

## On a grid
\`\`\`py
def count_islands(grid):
    rows, cols, count = len(grid), len(grid[0]), 0
    def sink(r, c):
        if 0 <= r < rows and 0 <= c < cols and grid[r][c] == "1":
            grid[r][c] = "0"
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                sink(r + dr, c + dc)
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                count += 1
                sink(r, c)
    return count

print(count_islands([list("11000"), list("11000"), list("00100"), list("00011")]))
\`\`\`

- **BFS** for fewest steps. **DFS** for reachability, components, cycles, and anything needing the path so far.
- **Multi-source BFS**: put every source in the queue at distance 0 (rotting oranges, walls and gates, nearest 0).
- **BFS over states**: when you carry a key, remaining obstacles to break, or a bitmask, the node is \`(position, state)\`.
- **Bidirectional BFS**: search from both ends and meet in the middle; much smaller frontier.
- **Border trick**: for "surrounded regions", start from the border cells and mark what they reach.`);

T("Graphs", "cycle-bipartite", "Cycle detection and bipartite check", "O(V + E)", `
\`\`\`py
def has_cycle_directed(n, adj):
    state = [0] * n                    # 0 = unvisited, 1 = on the current path, 2 = finished
    def dfs(u):
        state[u] = 1
        for v in adj[u]:
            if state[v] == 1 or (state[v] == 0 and dfs(v)):
                return True            # reached a node on the current path: a back edge
        state[u] = 2
        return False
    return any(state[u] == 0 and dfs(u) for u in range(n))

def has_cycle_undirected(n, adj):
    seen = set()
    def dfs(u, parent):
        seen.add(u)
        for v in adj[u]:
            if v == parent:
                continue
            if v in seen or dfs(v, u):
                return True
        return False
    return any(u not in seen and dfs(u, -1) for u in range(n))

def is_bipartite(n, adj):
    colour = {}
    for s in range(n):
        if s in colour:
            continue
        colour[s] = 0
        stack = [s]
        while stack:
            u = stack.pop()
            for v in adj[u]:
                if v not in colour:
                    colour[v] = 1 - colour[u]
                    stack.append(v)
                elif colour[v] == colour[u]:
                    return False       # an odd cycle
    return True

print(has_cycle_directed(3, {0: [1], 1: [2], 2: [0]}), has_cycle_directed(3, {0: [1, 2], 1: [2], 2: []}))
print(has_cycle_undirected(3, {0: [1], 1: [0, 2], 2: [1]}))
print(is_bipartite(4, {0: [1, 3], 1: [0, 2], 2: [1, 3], 3: [0, 2]}), is_bipartite(3, {0: [1, 2], 1: [0, 2], 2: [0, 1]}))
\`\`\`

A graph is bipartite exactly when it has no cycle of odd length. Union-find also detects cycles in undirected graphs: an edge whose ends are already connected closes one.`);

T("Graphs", "topological-sort", "Topological sort", "O(V + E)", `
Order the nodes of a directed graph so every edge points forward. Possible only when there is no cycle.

\`\`\`py
from collections import deque

def topo_kahn(n, edges):               # edges: (before, after)
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in edges:
        adj[a].append(b)
        indeg[b] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else []     # shorter means a cycle

def topo_dfs(n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
    state, order = [0] * n, []
    def dfs(u):
        state[u] = 1
        for v in adj[u]:
            if state[v] == 1 or (state[v] == 0 and not dfs(v)):
                return False
        state[u] = 2
        order.append(u)                # add after all descendants
        return True
    if all(state[u] or dfs(u) for u in range(n)):
        return order[::-1]
    return []

e = [(0, 1), (0, 2), (1, 3), (2, 3)]
print(topo_kahn(4, e), topo_dfs(4, e), topo_kahn(2, [(0, 1), (1, 0)]))
\`\`\`

- **Kahn's algorithm** (queue of nodes with no remaining prerequisites) is the easiest to explain.
- Use a heap instead of a queue for the smallest order in dictionary order.
- **Longest path in a DAG / minimum semesters**: process in topological order and take \`dist[v] = max(dist[v], dist[u] + 1)\`.
- **Alien dictionary**: compare adjacent words; the first differing letters give an edge.`);

T("Graphs", "dijkstra", "Dijkstra's shortest path", "O(E log V)", `
BFS with a heap: always expand the closest unfinished node. Requires non-negative weights.

\`\`\`py
import heapq

def dijkstra(adj, src):
    dist = {src: 0}
    heap = [(0, src)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist.get(u, float("inf")):
            continue                   # a stale entry
        for v, w in adj.get(u, []):
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd
                heapq.heappush(heap, (nd, v))
    return dist

adj = {"A": [("B", 4), ("C", 1)], "C": [("B", 2), ("D", 5)], "B": [("D", 1)]}
print(dijkstra(adj, "A"))
\`\`\`

- **Path**: store \`parent[v] = u\` whenever you improve \`dist[v]\`.
- **Minimise the maximum edge** (path with minimum effort, swim in rising water): replace \`d + w\` with \`max(d, w)\`.
- **Maximise a probability**: multiply instead of add, and use a max-heap.
- **Limited stops**: make the state \`(node, stops used)\`.
- **0-1 BFS**: when weights are only 0 or 1, use a deque: push to the front for 0, to the back for 1. O(V + E).`);

T("Graphs", "bellman-ford", "Bellman-Ford and SPFA", "O(V × E)", `
Relax every edge V - 1 times. Slower than Dijkstra but handles negative weights, and one more round detects a negative cycle.

\`\`\`py
def bellman_ford(n, edges, src):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(n - 1):
        changed = False
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                changed = True
        if not changed:
            break
    for u, v, w in edges:
        if dist[u] + w < dist[v]:
            return None                # negative cycle reachable from src
    return dist

print(bellman_ford(4, [(0, 1, 4), (0, 2, 5), (1, 2, -3), (2, 3, 4)], 0))
print(bellman_ford(3, [(0, 1, 1), (1, 2, -1), (2, 1, -1)], 0))
\`\`\`

- **At most k edges** (cheapest flights within k stops): run k + 1 rounds, each reading from a copy of the previous round's distances.
- **SPFA**: keep a queue of nodes whose distance just improved and relax only their edges. Fast in practice, same worst case.`);

T("Graphs", "floyd-warshall", "Floyd-Warshall (all pairs)", "O(V³) time, O(V²) space", `
For each possible middle node k, check whether going through k shortens the route from i to j.

\`\`\`py
def floyd_warshall(n, edges):
    INF = float("inf")
    d = [[0 if i == j else INF for j in range(n)] for i in range(n)]
    for u, v, w in edges:
        d[u][v] = min(d[u][v], w)
    for k in range(n):                 # k must be the outer loop
        for i in range(n):
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    return d

for row in floyd_warshall(4, [(0, 1, 3), (1, 2, 1), (0, 2, 7), (2, 3, 2)]):
    print(row)
\`\`\`

Use it when V ≤ about 400 and you need every pair, or for **transitive closure** ("is j reachable from i?") with \`or\` and \`and\` instead of \`min\` and \`+\`. A negative value on the diagonal means a negative cycle.

**Which shortest-path algorithm?**
- Unweighted: BFS.
- Weights 0 or 1: 0-1 BFS.
- Non-negative weights: Dijkstra.
- Negative weights or a limit on edges: Bellman-Ford.
- All pairs, small V: Floyd-Warshall.
- DAG: one pass in topological order.`);

T("Graphs", "mst", "Minimum spanning tree: Kruskal and Prim", "O(E log E)", `
The cheapest set of edges that connects every node.

\`\`\`py
import heapq

def kruskal(n, edges):                 # sort edges, add each one that joins two groups
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total, used = 0, 0
    for w, u, v in sorted((w, u, v) for u, v, w in edges):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            total += w
            used += 1
    return total if used == n - 1 else -1

def prim(n, adj):                      # grow one tree, always taking the cheapest edge out
    seen, total = set(), 0
    heap = [(0, 0)]
    while heap and len(seen) < n:
        w, u = heapq.heappop(heap)
        if u in seen:
            continue
        seen.add(u)
        total += w
        for v, wv in adj[u]:
            if v not in seen:
                heapq.heappush(heap, (wv, v))
    return total

edges = [(0, 1, 4), (0, 2, 1), (1, 2, 2), (1, 3, 5), (2, 3, 8)]
adj = {i: [] for i in range(4)}
for u, v, w in edges:
    adj[u].append((v, w)); adj[v].append((u, w))
print(kruskal(4, edges), prim(4, adj))
\`\`\`

- **Kruskal** is natural with an edge list; **Prim** with an adjacency list or a dense graph (min cost to connect all points).
- Both are greedy and correct because the cheapest edge crossing any cut is always safe to take.`);

T("Graphs", "scc", "Strongly connected components, bridges, articulation points", "O(V + E)", `
In a directed graph, a strongly connected component is a group where every node can reach every other.

\`\`\`py
import sys
sys.setrecursionlimit(10000)

def tarjan_scc(n, adj):
    index, low, on_stack, stack, out = {}, {}, set(), [], []
    def dfs(u):
        index[u] = low[u] = len(index)
        stack.append(u); on_stack.add(u)
        for v in adj[u]:
            if v not in index:
                dfs(v)
                low[u] = min(low[u], low[v])
            elif v in on_stack:
                low[u] = min(low[u], index[v])
        if low[u] == index[u]:          # u is the root of a component
            comp = []
            while True:
                v = stack.pop(); on_stack.discard(v); comp.append(v)
                if v == u:
                    break
            out.append(sorted(comp))
    for u in range(n):
        if u not in index:
            dfs(u)
    return out

def bridges(n, adj):                    # undirected edges whose removal disconnects the graph
    disc, low, out = {}, {}, []
    def dfs(u, parent):
        disc[u] = low[u] = len(disc)
        for v in adj[u]:
            if v == parent:
                continue
            if v in disc:
                low[u] = min(low[u], disc[v])
            else:
                dfs(v, u)
                low[u] = min(low[u], low[v])
                if low[v] > disc[u]:    # v's subtree cannot climb above u without this edge
                    out.append((u, v))
    for u in range(n):
        if u not in disc:
            dfs(u, -1)
    return out

print(tarjan_scc(5, {0: [1], 1: [2], 2: [0, 3], 3: [4], 4: []}))
print(bridges(5, {0: [1, 2], 1: [0, 2], 2: [0, 1, 3], 3: [2, 4], 4: [3]}))
\`\`\`

- **Kosaraju's algorithm** is the alternative: DFS to get finish order, reverse every edge, DFS again in reverse finish order; each tree in the second pass is one component.
- Collapsing each component to one node always gives a DAG.
- **Articulation point**: a node whose removal disconnects the graph: a non-root \`u\` with a child \`v\` where \`low[v] >= disc[u]\`, or a root with two or more DFS children.
- **2-SAT**: each variable and its negation are nodes; a clause (a or b) adds edges not-a → b and not-b → a. Satisfiable exactly when no variable shares a component with its negation.`);

T("Graphs", "euler-hamilton", "Eulerian and Hamiltonian paths", "Euler O(E); Hamilton O(2ⁿ n²)", `
- **Eulerian path** uses every **edge** exactly once. Undirected: exists when the graph is connected and 0 or 2 nodes have odd degree. Directed: at most one node with out − in = 1 (the start) and one with in − out = 1 (the end).
- **Hamiltonian path** visits every **node** exactly once. No fast algorithm is known; use bitmask DP for n ≤ about 20.

\`\`\`py
from collections import defaultdict

def euler_path(tickets, start):        # Hierholzer: reconstruct itinerary
    adj = defaultdict(list)
    for a, b in sorted(tickets, reverse=True):
        adj[a].append(b)               # smallest destination is popped first
    route = []
    def dfs(u):
        while adj[u]:
            dfs(adj[u].pop())
        route.append(u)                # add when stuck: builds the path backwards
    dfs(start)
    return route[::-1]

def hamiltonian_paths(n, adj):         # count paths that visit every node once
    dp = [[0] * n for _ in range(1 << n)]
    for i in range(n):
        dp[1 << i][i] = 1
    for mask in range(1 << n):
        for last in range(n):
            if dp[mask][last]:
                for nxt in adj[last]:
                    if not mask >> nxt & 1:
                        dp[mask | 1 << nxt][nxt] += dp[mask][last]
    return sum(dp[(1 << n) - 1])

print(euler_path([["JFK", "SFO"], ["JFK", "ATL"], ["SFO", "ATL"], ["ATL", "JFK"], ["ATL", "SFO"]], "JFK"))
print(hamiltonian_paths(4, {0: [1, 2], 1: [0, 2, 3], 2: [0, 1, 3], 3: [1, 2]}))
\`\`\`

- **Travelling salesman** is the same bitmask DP with distances and \`min\`.
- **De Bruijn sequence** (crack the safe) is an Eulerian circuit on the graph of (n − 1)-digit states.
- **Knight's tour** is a Hamiltonian path; solve it with backtracking and "fewest onward moves first".`);

T("Graphs", "flow-matching", "Maximum flow, minimum cut, bipartite matching", "Edmonds-Karp O(V × E²)", `
Each edge has a capacity. Maximum flow is the most that can be sent from source to sink. Repeatedly find a path with spare capacity (using BFS) and push flow along it; reverse edges let later paths undo earlier choices.

\`\`\`py
from collections import deque

def max_flow(n, edges, s, t):
    cap = [[0] * n for _ in range(n)]
    for u, v, c in edges:
        cap[u][v] += c
    flow = 0
    while True:
        parent = [-1] * n
        parent[s] = s
        q = deque([s])
        while q and parent[t] == -1:
            u = q.popleft()
            for v in range(n):
                if parent[v] == -1 and cap[u][v] > 0:
                    parent[v] = u
                    q.append(v)
        if parent[t] == -1:
            return flow
        push, v = float("inf"), t
        while v != s:
            push = min(push, cap[parent[v]][v]); v = parent[v]
        v = t
        while v != s:
            cap[parent[v]][v] -= push
            cap[v][parent[v]] += push          # reverse edge
            v = parent[v]
        flow += push

print(max_flow(4, [(0, 1, 3), (0, 2, 2), (1, 2, 1), (1, 3, 2), (2, 3, 3)], 0, 3))
\`\`\`

- **Max-flow min-cut theorem**: the maximum flow equals the smallest total capacity of edges whose removal separates source from sink.
- **Bipartite matching** (assign workers to jobs): source → each worker → jobs they can do → sink, all with capacity 1. The flow is the number of matches.
- **Edge-disjoint paths**: give every edge capacity 1.

\`\`\`py
def max_matching(left, adj):           # Kuhn's augmenting paths
    match = {}
    def try_assign(u, seen):
        for v in adj[u]:
            if v in seen:
                continue
            seen.add(v)
            if v not in match or try_assign(match[v], seen):
                match[v] = u
                return True
        return False
    return sum(try_assign(u, set()) for u in left)

print(max_matching([0, 1, 2], {0: ["a", "b"], 1: ["a"], 2: ["b", "c"]}))
\`\`\``);

T("Graphs", "a-star", "A* search and other path-finding ideas", "depends on the heuristic", `
A* is Dijkstra with a hint: order the heap by \`cost so far + estimated cost to the goal\`. If the estimate never overstates the true cost, the first time you pop the goal is optimal.

\`\`\`py
import heapq

def a_star(grid, start, goal):
    rows, cols = len(grid), len(grid[0])
    est = lambda p: abs(p[0] - goal[0]) + abs(p[1] - goal[1])      # Manhattan distance
    best = {start: 0}
    heap = [(est(start), 0, start)]
    while heap:
        _, g, (r, c) = heapq.heappop(heap)
        if (r, c) == goal:
            return g
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0 and g + 1 < best.get((nr, nc), 1e9):
                best[(nr, nc)] = g + 1
                heapq.heappush(heap, (g + 1 + est((nr, nc)), g + 1, (nr, nc)))
    return -1

grid = [[0, 0, 0, 0],
        [1, 1, 0, 1],
        [0, 0, 0, 0],
        [0, 1, 1, 0]]
print(a_star(grid, (0, 0), (3, 3)))
\`\`\`

- **Flood fill**: DFS or BFS from one cell, recolouring connected cells of the same colour.
- **Iterative deepening**: DFS with a depth limit that grows by one each round; BFS's answer with DFS's memory.
- **Johnson's algorithm**: all-pairs shortest paths on sparse graphs with negative edges: one Bellman-Ford to reweight, then Dijkstra from every node.`);
