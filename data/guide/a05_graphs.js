(function () {
  const N = { A: [0, 0], B: [2, 0], C: [0, 2], D: [2, 2], E: [4, 1] }, E = [["A", "B"], ["A", "C"], ["B", "D"], ["C", "D"], ["D", "E"]];
  const g = (o) => Object.assign({ t: "graph", n: N, e: E }, o);
  G("algo", "Graphs", "graph-representation", "Graph representation", "Nodes and edges, and how to hold them in Python.", { mins: 6, level: "Beginner",
    learn: ["Vertices, edges, directed and weighted", "Adjacency list versus matrix", "Building a graph from an edge list"],
    code: `
from collections import defaultdict

edges = [("A", "B"), ("A", "C"), ("B", "D"), ("C", "D"), ("D", "E")]
graph = defaultdict(list)
for u, v in edges:
    graph[u].append(v)
    graph[v].append(u)        # leave out for a directed graph

for nb in graph["D"]:         # neighbours of D
    print(nb)` }, [
    { t: "Nodes and edges", k: "Concept", x: "A graph is a set of **nodes** (vertices) joined by **edges**. Friends in a network, cities and roads, courses and prerequisites are all graphs.", s: g({}) },
    { t: "Adjacency list", k: "Storage", x: "For each node keep a list of its neighbours. It uses O(V + E) memory and lets you loop over a node's neighbours directly. This is what you will use almost always.", hl: [3, 4, 5, 6, 7], s: [g({ hi: ["D"], eh: [["B", "D"], ["C", "D"], ["D", "E"]] }), { t: "hash", b: [["B", "C"], ["A", "D"], ["A", "D"], ["B", "C", "E"], ["D"]], hi: [3], lab: "A B C D E → neighbours" }] },
    { t: "Adjacency matrix", k: "Storage", x: "A V × V grid where cell `[u][v]` is 1 when an edge exists. Checking one edge is O(1), but it costs O(V²) memory whatever the number of edges.", s: { t: "grid", g: [[0, 1, 1, 0, 0], [1, 0, 0, 1, 0], [1, 0, 0, 1, 0], [0, 1, 1, 0, 1], [0, 0, 0, 1, 0]], rl: ["A", "B", "C", "D", "E"], cl: ["A", "B", "C", "D", "E"], c: { "3,1": "hi", "3,2": "hi", "3,4": "hi" } } },
    { t: "Directed and weighted", k: "Variants", x: "A **directed** edge goes one way only (course A before course B). A **weighted** edge carries a cost (distance, time). Store weights as `graph[u].append((v, w))`.", s: { t: "graph", n: N, e: [["A", "B", 4], ["A", "C", 1], ["C", "D", 2], ["B", "D", 5], ["D", "E", 3]], dir: true } },
    { t: "Recap", k: "Recap", x: "Many inputs are graphs in disguise: a grid (cells joined to neighbours), a list of pairs, a word ladder. First step in any graph problem: **build the adjacency list**.", n: ["say", "\"I will model this as a graph and build an adjacency list first.\""], st: [["List memory", "O(V + E)", "ok"], ["Matrix memory", "O(V²)", "warn"]], s: g({}) },
  ]);
  G("algo", "Graphs", "bfs", "Breadth-first search", "Explore in rings: all nodes one step away, then two, then three.", { mins: 7, level: "Beginner",
    learn: ["Queue plus visited set", "Why BFS finds the fewest edges", "Mark visited when you enqueue"],
    code: `
from collections import deque

def bfs(graph, start):
    dist = {start: 0}                  # also the visited set
    q = deque([start])
    while q:
        u = q.popleft()
        for v in graph[u]:
            if v not in dist:
                dist[v] = dist[u] + 1
                q.append(v)
    return dist` }, [
    { t: "Start", k: "Setup", x: "Put the start node in a queue and record its distance as 0.", hl: [4, 5], s: [g({ hi: ["A"], badge: { A: "0" } }), { t: "arr", a: ["A"], lab: "queue", idx: false }] },
    { t: "Ring 1", k: "Expand", x: "Pop A. Its unvisited neighbours B and C get distance 1 and join the queue.", hl: [7, 8, 9, 10, 11], n: ["watch", "Mark a node visited when you **add** it to the queue, not when you pop it. Otherwise it can be added several times."], s: [g({ ok: ["A"], hi: ["B", "C"], eh: [["A", "B"], ["A", "C"]], badge: { A: "0", B: "1", C: "1" } }), { t: "arr", a: ["B", "C"], lab: "queue", idx: false }] },
    { t: "Ring 2", k: "Expand", x: "Pop B: D is new, distance 2. Pop C: D is already known, skip it.", s: [g({ ok: ["A", "B", "C"], hi: ["D"], eh: [["B", "D"]], badge: { A: "0", B: "1", C: "1", D: "2" } }), { t: "arr", a: ["D"], lab: "queue", idx: false }] },
    { t: "Ring 3", k: "Expand", x: "Pop D: E gets distance 3. The queue then empties and the search is over.", s: [g({ ok: ["A", "B", "C", "D"], hi: ["E"], eh: [["D", "E"]], badge: { A: "0", B: "1", C: "1", D: "2", E: "3" } }), { t: "arr", a: ["E"], lab: "queue", idx: false }] },
    { t: "Recap", k: "Recap", x: "Because nodes are reached in order of distance, the first time BFS sees a node is by a **shortest path** in number of edges.\n\nClues: *fewest steps*, *minimum moves*, *nearest*, level order. Cost: O(V + E).", n: ["say", "\"Edges are unweighted and I need the fewest steps, so BFS.\""], st: [["Time", "O(V + E)"], ["Space", "O(V)"]], s: g({ ok: ["A", "B", "C", "D", "E"], badge: { A: "0", B: "1", C: "1", D: "2", E: "3" } }) },
  ]);
  G("algo", "Graphs", "dfs", "Depth-first search", "Go as far as you can, then back up and try the next branch.", { mins: 6, level: "Beginner",
    learn: ["Recursion plus a visited set", "The order DFS explores in", "DFS versus BFS"],
    code: `
def dfs(graph, u, seen):
    seen.add(u)
    for v in graph[u]:
        if v not in seen:
            dfs(graph, v, seen)

seen = set()
dfs(graph, "A", seen)` }, [
    { t: "Dive", k: "Go deep", x: "From A take the first neighbour, B. From B take D. Keep going while there is somewhere new.", hl: [1, 2, 3, 4, 5], s: [g({ ok: ["A", "B"], hi: ["D"], eh: [["A", "B"], ["B", "D"]] }), { t: "stack", a: ["dfs(A)", "dfs(B)", "dfs(D)"], hi: [2] }] },
    { t: "Keep diving", k: "Go deep", x: "From D the first unseen neighbour is C. C's neighbours A and D are both seen: a dead end.", s: [g({ ok: ["A", "B", "D"], hi: ["C"], eh: [["A", "B"], ["B", "D"], ["C", "D"]] }), { t: "stack", a: ["dfs(A)", "dfs(B)", "dfs(D)", "dfs(C)"], hi: [3] }] },
    { t: "Back up", k: "Backtrack", x: "`dfs(C)` returns. Back in D, the next neighbour E is unseen, so dive again.", s: [g({ ok: ["A", "B", "D", "C"], hi: ["E"], eh: [["A", "B"], ["B", "D"], ["C", "D"], ["D", "E"]] }), { t: "stack", a: ["dfs(A)", "dfs(B)", "dfs(D)", "dfs(E)"], hi: [3] }] },
    { t: "Recap", k: "Recap", x: "DFS is O(V + E), like BFS. Use it to explore **everything reachable**: counting islands, finding any path, detecting cycles, topological order, backtracking.\n\nIt does **not** give shortest paths.", n: ["notice", "Python stops at about 1,000 nested calls. For very deep graphs use your own stack: `stack = [start]`, pop, push neighbours."], s: g({ ok: ["A", "B", "C", "D", "E"] }) },
  ]);
  const N2 = { A: [0, 0], B: [2, 0], C: [1, 1.6], D: [4, 0], E: [5, 1.6], F: [7, .8] }, E2 = [["A", "B"], ["B", "C"], ["A", "C"], ["D", "E"]];
  G("algo", "Graphs", "connected-components", "Connected components", "Count the separate islands of a graph.", { mins: 5, level: "Beginner",
    learn: ["Start a search from every unvisited node", "Each start is one component"],
    code: `
def count_components(graph, nodes):
    seen, count = set(), 0
    for u in nodes:
        if u not in seen:
            count += 1               # a new island
            dfs(graph, u, seen)      # flood all of it
    return count` }, [
    { t: "Separate pieces", k: "Problem", x: "Not every graph is in one piece. How many groups are there?", s: { t: "graph", n: N2, e: E2 } },
    { t: "Flood the first", k: "Step", x: "Start at A. A search marks everything reachable: A, B, C. That is component 1.", hl: [3, 4, 5, 6], s: { t: "graph", n: N2, e: E2, ok: ["A", "B", "C"], eh: [["A", "B"], ["B", "C"], ["A", "C"]], say: "count = 1" } },
    { t: "Next unvisited", k: "Step", x: "B and C are already seen, so skip them. D is not: new component. Then F, which has no edges, is a component by itself.", s: { t: "graph", n: N2, e: E2, ok: ["A", "B", "C"], hi: ["D", "E"], bad: ["F"], say: "count = 3" } },
    { t: "Recap", k: "Recap", x: "The outer loop tries every node; the visited set makes sure each is searched once: O(V + E).\n\nThis is \"number of islands\", \"number of provinces\" and \"friend circles\".", s: { t: "grid", g: [[1, 1, 0, 0], [1, 0, 0, 1], [0, 0, 1, 1]], c: { "0,0": "ok", "0,1": "ok", "1,0": "ok", "1,3": "hi", "2,2": "hi", "2,3": "hi" }, say: "2 islands in a grid" } },
  ]);
  const DN = { A: [0, 0], B: [2, 0], C: [4, 0], D: [2, 2] }, DE = [["A", "B"], ["B", "C"], ["C", "D"], ["D", "B"]];
  G("algo", "Graphs", "cycle-detection", "Cycle detection", "Three colours tell a back edge from a harmless revisit.", { mins: 6, level: "Intermediate",
    learn: ["Directed: nodes on the current path", "Undirected: ignore the parent"],
    code: `
def has_cycle(graph, nodes):
    state = {}                        # 1 = on the path, 2 = done
    def dfs(u):
        state[u] = 1
        for v in graph[u]:
            if state.get(v) == 1:     # back to the current path
                return True
            if v not in state and dfs(v):
                return True
        state[u] = 2
        return False
    return any(u not in state and dfs(u) for u in nodes)` }, [
    { t: "The question", k: "Problem", x: "Does following arrows ever bring you back to where you started? In a prerequisite graph, a cycle means the courses can never be finished.", s: { t: "graph", n: DN, e: DE, dir: true } },
    { t: "Mark the path", k: "Idea", x: "During DFS, mark a node **in progress** while it is on the current path, and **done** when everything below it is finished.", hl: [3, 4], s: { t: "graph", n: DN, e: DE, dir: true, hi: ["A", "B", "C"], eh: [["A", "B"], ["B", "C"]], say: "path: A → B → C" } },
    { t: "Back edge", k: "Detect", x: "From D there is an edge to B, and B is still in progress: we have walked into our own path. That is a cycle.", hl: [5, 6, 7], n: ["key", "Reaching an in-progress node means a cycle. Reaching a done node does not."], s: { t: "graph", n: DN, e: DE, dir: true, hi: ["A", "B", "C", "D"], bad: ["B"], eh: [["D", "B"]], say: "D → B closes a loop" } },
    { t: "Recap", k: "Recap", x: "In an **undirected** graph it is simpler: a cycle exists if you meet a visited node that is not the one you just came from. Union-find also works: an edge joining two nodes already in the same set closes a cycle.", st: [["Time", "O(V + E)"]], s: { t: "graph", n: DN, e: DE, dir: true, bad: ["B", "C", "D"], ok: ["A"] } },
  ]);
  const TN = { S: [0, 0], T: [2, 0], J: [4, 1], P: [0, 2], B: [2, 2] }, TE = [["S", "T"], ["T", "J"], ["P", "B"], ["B", "J"], ["S", "B"]];
  G("algo", "Graphs", "topological-sort", "Topological sort", "Order tasks so that every prerequisite comes first.", { mins: 7, level: "Intermediate",
    learn: ["In-degree", "Kahn's algorithm with a queue", "Detecting an impossible order"],
    code: `
from collections import deque

def topo_order(graph, nodes):
    indeg = {u: 0 for u in nodes}
    for u in nodes:
        for v in graph[u]:
            indeg[v] += 1
    q = deque(u for u in nodes if indeg[u] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in graph[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == len(nodes) else []   # [] = cycle` }, [
    { t: "Dependencies", k: "Problem", x: "An arrow A → B means A must come before B. Find an order that respects every arrow. Here: **S**hirt, **T**ie, **J**acket, **P** for trousers, **B**elt.", s: { t: "graph", n: TN, e: TE, dir: true } },
    { t: "Count what blocks each", k: "Setup", x: "A node's **in-degree** is how many arrows point into it. In-degree 0 means nothing is blocking it: it can go first.", hl: [4, 5, 6, 7, 8], s: { t: "graph", n: TN, e: TE, dir: true, badge: { S: "0", P: "0", T: "1", B: "2", J: "2" }, ok: ["S", "P"] } },
    { t: "Take one, unblock others", k: "Loop", x: "Take `shirt`. Remove its arrows: `tie` drops to 0 and becomes ready; `belt` drops to 1.", hl: [10, 11, 12, 13, 14, 15, 16], s: { t: "graph", n: TN, e: TE, dir: true, dim: ["S"], ed: [["S", "T"], ["S", "B"]], badge: { P: "0", T: "0", B: "1", J: "2" }, ok: ["P", "T"], say: "order: shirt" } },
    { t: "Until empty", k: "Loop", x: "Continue: trousers, tie, belt, and finally jacket once both of its prerequisites are done.", s: { t: "graph", n: TN, e: TE, dir: true, ok: ["S", "P", "T", "B", "J"], say: "shirt, trousers, tie, belt, jacket" } },
    { t: "Recap", k: "Recap", x: "If the order ends up shorter than the number of nodes, some nodes never reached in-degree 0: there is a **cycle** and no valid order.\n\nClues: *prerequisites*, *build order*, *course schedule*, *alien dictionary*.", hl: [17], st: [["Time", "O(V + E)"]], s: { t: "arr", a: ["shirt", "trousers", "tie", "belt", "jacket"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);
  const SN = { A: [0, 0], B: [2, 0], C: [1, 1.6], D: [4, 0], E: [6, 0], F: [5, 1.6] }, SE = [["A", "B"], ["B", "C"], ["C", "A"], ["B", "D"], ["D", "E"], ["E", "F"], ["F", "D"]];
  G("algo", "Graphs", "scc", "Strongly connected components", "Groups where every node can reach every other.", { mins: 6, level: "Advanced",
    learn: ["What strongly connected means", "Kosaraju's two passes"],
    code: `
def scc(graph, rgraph, nodes):
    seen, order = set(), []
    def dfs1(u):
        seen.add(u)
        for v in graph[u]:
            if v not in seen: dfs1(v)
        order.append(u)                  # finish time
    for u in nodes:
        if u not in seen: dfs1(u)
    seen.clear(); groups = []
    def dfs2(u, group):
        seen.add(u); group.append(u)
        for v in rgraph[u]:              # reversed edges
            if v not in seen: dfs2(v, group)
    for u in reversed(order):
        if u not in seen:
            groups.append([]); dfs2(u, groups[-1])
    return groups` }, [
    { t: "Mutual reachability", k: "Concept", x: "In a directed graph, a **strongly connected component** is a set of nodes where you can get from any one to any other and back.", s: { t: "graph", n: SN, e: SE, dir: true } },
    { t: "Two groups", k: "Example", x: "A, B, C form a loop, and so do D, E, F. The edge B → D goes one way only, so the two loops are separate components.", s: { t: "graph", n: SN, e: SE, dir: true, ok: ["A", "B", "C"], hi: ["D", "E", "F"], ed: [["B", "D"]] } },
    { t: "Pass 1: finish order", k: "Kosaraju", x: "Run DFS on the whole graph and record each node when it **finishes**. Nodes in \"upstream\" components finish last.", hl: [3, 4, 5, 6, 7, 8, 9], s: { t: "graph", n: SN, e: SE, dir: true, badge: { F: "1", E: "2", D: "3", C: "4", B: "5", A: "6" } } },
    { t: "Pass 2: reversed edges", k: "Kosaraju", x: "Flip every arrow. Starting from the last-finished node, each DFS on the reversed graph now stays trapped inside exactly one component.", hl: [11, 12, 13, 14, 15, 16, 17, 18], st: [["Time", "O(V + E)"], ["Components", "2"]], s: { t: "graph", n: SN, e: [["B", "A"], ["C", "B"], ["A", "C"], ["D", "B"], ["E", "D"], ["F", "E"], ["D", "F"]], dir: true, ok: ["A", "B", "C"], dim: ["D", "E", "F"], say: "from A: only A, C, B" } },
  ]);
  const WN = { A: [0, 1], B: [2, 0], C: [2, 2], D: [4, 0], E: [4, 2] }, WE = [["A", "B", 4], ["A", "C", 1], ["C", "B", 2], ["B", "D", 5], ["C", "E", 7], ["D", "E", 1]];
  const w = (o) => Object.assign({ t: "graph", n: WN, e: WE }, o);
  G("algo", "Graphs", "dijkstra", "Shortest paths", "Dijkstra: always settle the closest unsettled node next.", { mins: 9, level: "Intermediate",
    learn: ["Why BFS is not enough with weights", "The heap of (distance, node)", "Relaxing an edge", "The no-negative-weights rule"],
    code: `
import heapq

def dijkstra(graph, src):
    dist = {src: 0}
    heap = [(0, src)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue                        # stale entry
        for v, w in graph[u]:
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd                # relax
                heapq.heappush(heap, (nd, v))
    return dist` }, [
    { t: "Weights change things", k: "Problem", x: "Edges now have costs. The path with the fewest edges (A → B, cost 4) is not the cheapest: A → C → B costs 3. BFS would get this wrong.", s: w({ hi: ["A"], badge: { A: "0", B: "∞", C: "∞", D: "∞", E: "∞" } }) },
    { t: "Settle the closest", k: "Step", x: "Pop the smallest distance from the heap: A at 0. **Relax** its edges: B can be reached for 4, C for 1.", hl: [7, 10, 11, 12, 13, 14], s: w({ ok: ["A"], eh: [["A", "B"], ["A", "C"]], badge: { A: "0", B: "4", C: "1", D: "∞", E: "∞" } }) },
    { t: "A better route", k: "Relax", x: "The closest unsettled node is C at 1. Through C, B costs 1 + 2 = 3, which beats 4. Update B. E becomes 8.", n: ["key", "Relaxing: if going through u makes v cheaper, record the cheaper distance."], s: w({ ok: ["A", "C"], hi: ["B"], eh: [["A", "C"], ["C", "B"]], badge: { A: "0", B: "3", C: "1", D: "∞", E: "8" } }) },
    { t: "Carry on", k: "Step", x: "Settle B at 3: D becomes 8. Settle D at 8: E through D would be 9, no better than 8. Settle E.", hl: [8, 9], s: w({ ok: ["A", "B", "C", "D", "E"], eh: [["A", "C"], ["C", "B"], ["B", "D"], ["C", "E"]], badge: { A: "0", B: "3", C: "1", D: "8", E: "8" } }) },
    { t: "Why it works", k: "Rule", x: "When a node is popped, no later route can be cheaper, because every other candidate is already at least as far **and weights are never negative**.", n: ["watch", "One negative edge breaks Dijkstra. Use Bellman-Ford then."], s: w({ ok: ["A", "B", "C", "D", "E"], badge: { A: "0", B: "3", C: "1", D: "8", E: "8" } }) },
    { t: "Recap", k: "Recap", x: "**O((V + E) log V)** with a heap. Clues: *cheapest*, *fastest*, *minimum cost path* with non-negative weights: network delay time, path with minimum effort, cheapest flights.", n: ["say", "\"Weights are non-negative, so Dijkstra with a min-heap.\""], st: [["Unweighted", "BFS"], ["Weights ≥ 0", "Dijkstra", "ok"], ["Negative weights", "Bellman-Ford"]], s: w({ ok: ["A", "B", "C", "D", "E"] }) },
  ]);
  const BN = { A: [0, 1], B: [2, 0], C: [2, 2], D: [4, 1] }, BE = [["A", "B", 4], ["A", "C", 2], ["B", "C", -3], ["C", "D", 2]];
  G("algo", "Graphs", "bellman-ford", "Bellman-Ford", "Relax every edge V − 1 times; handles negative weights.", { mins: 6, level: "Advanced",
    learn: ["Rounds of relaxing all edges", "Detecting a negative cycle"],
    code: `
def bellman_ford(n, edges, src):
    dist = [float("inf")] * n
    dist[src] = 0
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    for u, v, w in edges:                 # one more round
        if dist[u] + w < dist[v]:
            return None                   # negative cycle
    return dist` }, [
    { t: "A negative edge", k: "Problem", x: "B → C has weight −3. Dijkstra would settle C at 2 too early and miss the route A → B → C that costs 1.", s: { t: "graph", n: BN, e: BE, dir: true, bad: ["C"], badge: { A: "0", C: "2?" } } },
    { t: "Round 1", k: "Relax all", x: "Go through **every** edge and relax it. After one round each node knows its best path using at most 1 edge, plus anything it picked up along the way.", hl: [4, 5, 6, 7], s: { t: "graph", n: BN, e: BE, dir: true, badge: { A: "0", B: "4", C: "1", D: "3" }, eh: [["A", "B"], ["B", "C"], ["C", "D"]] } },
    { t: "V − 1 rounds", k: "Why", x: "A shortest path has at most V − 1 edges. Each round locks in at least one more edge of it, so V − 1 rounds are always enough.", s: { t: "graph", n: BN, e: BE, dir: true, ok: ["A", "B", "C", "D"], badge: { A: "0", B: "4", C: "1", D: "3" } } },
    { t: "Negative cycles", k: "Check", x: "If an extra round can still improve something, there is a cycle whose total is negative. Going round it for ever keeps lowering the cost, so no shortest path exists.", hl: [8, 9, 10], st: [["Time", "O(V · E)", "warn"], ["Negative weights", "yes", "ok"]], s: { t: "graph", n: { A: [0, 0], B: [2, 0], C: [1, 1.6] }, e: [["A", "B", 1], ["B", "C", -3], ["C", "A", 1]], dir: true, bad: ["A", "B", "C"], say: "cycle total = −1" } },
  ]);
  G("algo", "Graphs", "floyd-warshall", "Floyd-Warshall", "Shortest paths between every pair, with three nested loops.", { mins: 5, level: "Advanced",
    learn: ["The \"through k\" idea", "When O(V³) is acceptable"],
    code: `
def floyd_warshall(d):            # d[i][j] = edge weight or inf
    n = len(d)
    for k in range(n):            # allowed middle node
        for i in range(n):
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    return d` }, [
    { t: "All pairs", k: "Problem", x: "Sometimes you need the distance from **every** node to every other. Start with a matrix of direct edge weights.", s: { t: "grid", g: [[0, 4, 1], ["∞", 0, "∞"], ["∞", 2, 0]], rl: ["A", "B", "C"], cl: ["A", "B", "C"] } },
    { t: "Allow a middle node", k: "Idea", x: "For each node k in turn, ask for every pair (i, j): is going **through k** shorter? With k = C: A → B is 4 directly, but A → C → B is 1 + 2 = 3.", hl: [3, 4, 5, 6, 7], n: ["watch", "k must be the outer loop."], s: { t: "grid", g: [[0, 3, 1], ["∞", 0, "∞"], ["∞", 2, 0]], rl: ["A", "B", "C"], cl: ["A", "B", "C"], c: { "0,1": "hi", "0,2": "soft", "2,1": "soft" }, say: "d[A][B] = d[A][C] + d[C][B]" } },
    { t: "Recap", k: "Recap", x: "**O(V³)** time and O(V²) space, so it suits small graphs (V up to a few hundred). It also handles negative edges.", st: [["Time", "O(V³)", "warn"], ["Good for", "V ≤ ~400"]], s: { t: "grid", g: [[0, 3, 1], ["∞", 0, "∞"], ["∞", 2, 0]], rl: ["A", "B", "C"], cl: ["A", "B", "C"], c: { "0,1": "ok" } } },
  ]);
  G("algo", "Graphs", "union-find", "Union-Find", "Track which group each item is in, and merge groups almost instantly.", { mins: 7, level: "Intermediate",
    learn: ["A parent pointer per item", "find with path compression", "union by size"],
    code: `
class DSU:
    def __init__(self, n):
        self.p = list(range(n))
        self.size = [1] * n
    def find(self, x):
        while self.p[x] != x:
            self.p[x] = self.p[self.p[x]]     # path compression
            x = self.p[x]
        return x
    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb: return False             # already together
        if self.size[ra] < self.size[rb]: ra, rb = rb, ra
        self.p[rb] = ra
        self.size[ra] += self.size[rb]
        return True` }, [
    { t: "Everyone alone", k: "Setup", x: "Each item starts as its own group and is its own **parent**.", hl: [2, 3, 4], s: { t: "arr", a: [0, 1, 2, 3, 4], lab: "parent" } },
    { t: "Union", k: "Merge", x: "`union(0, 1)` makes one root point at the other. `union(2, 3)` does the same. Two trees form.", hl: [10, 11, 12, 13, 14, 15, 16], s: [{ t: "arr", a: [0, 0, 2, 2, 4], lab: "parent", hi: [1, 3] }, { t: "tree", n: [["r", "·", null], [0, 0, "r"], [2, 2, "r"], [4, 4, "r"], [1, 1, 0], [3, 3, 2]], dim: ["r"] }] },
    { t: "Find", k: "Query", x: "`find(x)` follows parents up to the root. Two items are in the same group exactly when they have the same root.", hl: [5, 6, 7, 8, 9], s: [{ t: "arr", a: [0, 0, 0, 2, 4], lab: "parent" }, { t: "tree", n: [["r", "·", null], [0, 0, "r"], [4, 4, "r"], [1, 1, 0], [2, 2, 0], [3, 3, 2]], dim: ["r"], hi: [3], eh: [[2, 3], [0, 2]], say: "find(3) → 2 → 0" }] },
    { t: "Keep trees flat", k: "Speed", x: "**Path compression** re-points nodes closer to the root during `find`. **Union by size** hangs the smaller tree under the larger. Together, each operation is effectively O(1).", hl: [7, 13], s: [{ t: "arr", a: [0, 0, 0, 0, 4], lab: "parent", ok: [3] }, { t: "tree", n: [["r", "·", null], [0, 0, "r"], [4, 4, "r"], [1, 1, 0], [2, 2, 0], [3, 3, 0]], dim: ["r"], ok: [3] }] },
    { t: "Recap", k: "Recap", x: "Clues: *are these connected?*, groups that only ever **merge**, counting components as edges arrive, redundant connection, accounts merge, Kruskal's algorithm.", n: ["say", "\"Connectivity with merging only: I will use union-find with path compression and union by size.\""], st: [["find / union", "~O(1)", "ok"]], s: { t: "arr", a: [0, 0, 0, 0, 4], lab: "parent", say: "2 groups" } },
  ]);
  const MN = { A: [0, 0], B: [2, 0], C: [0, 2], D: [2, 2], E: [4, 1] }, ME = [["A", "B", 1], ["A", "C", 4], ["B", "D", 2], ["C", "D", 3], ["B", "E", 6], ["D", "E", 5]];
  const m = (o) => Object.assign({ t: "graph", n: MN, e: ME }, o);
  G("algo", "Graphs", "mst", "Minimum spanning trees", "Kruskal: connect everything with the cheapest edges that do not form a loop.", { mins: 6, level: "Intermediate",
    learn: ["What a spanning tree is", "Sort edges, skip those that close a cycle", "Union-find as the cycle test"],
    code: `
def kruskal(n, edges):                 # edges: (w, u, v)
    dsu, total, used = DSU(n), 0, []
    for w, u, v in sorted(edges):
        if dsu.union(u, v):            # different groups: keep it
            total += w
            used.append((u, v))
    return total, used` }, [
    { t: "Connect everything cheaply", k: "Problem", x: "Lay cable so that every town is connected, at the lowest total cost. The result has no loops (a loop would mean a wasted edge): a **spanning tree** with V − 1 edges.", s: m({}) },
    { t: "Cheapest first", k: "Greedy", x: "Sort the edges by weight. Take 1 (A–B), then 2 (B–D), then 3 (C–D). Each joins two separate groups.", hl: [3, 4, 5, 6], s: m({ eh: [["A", "B"], ["B", "D"], ["C", "D"]], ok: ["A", "B", "C", "D"], say: "total = 6" }) },
    { t: "Skip loops", k: "Rule", x: "Next is 4 (A–C), but A and C are already connected. Adding it would form a cycle, so skip it. Union-find answers that in near O(1).", hl: [4], s: m({ eh: [["A", "B"], ["B", "D"], ["C", "D"]], ed: [["A", "C"]], ok: ["A", "B", "C", "D"], say: "A–C would close a loop" }) },
    { t: "Done", k: "Done", x: "5 (D–E) connects the last town. V − 1 = 4 edges are in, total 11. Sorting dominates: **O(E log E)**.", st: [["Edges used", "4"], ["Total cost", "11", "ok"]], s: m({ eh: [["A", "B"], ["B", "D"], ["C", "D"], ["D", "E"]], ed: [["A", "C"], ["B", "E"]], ok: ["A", "B", "C", "D", "E"] }) },
  ]);
  G("algo", "Graphs", "prim", "Prim's algorithm", "Grow one tree outward, always adding the cheapest edge leaving it.", { mins: 5, level: "Intermediate",
    learn: ["Grow from a start node with a heap", "Prim versus Kruskal"],
    code: `
import heapq

def prim(graph, start):
    seen, total = set(), 0
    heap = [(0, start)]
    while heap:
        w, u = heapq.heappop(heap)
        if u in seen:
            continue
        seen.add(u)
        total += w
        for v, wv in graph[u]:
            if v not in seen:
                heapq.heappush(heap, (wv, v))
    return total` }, [
    { t: "Start anywhere", k: "Setup", x: "Begin with one node in the tree. Put its edges in a min-heap.", hl: [4, 5], s: m({ ok: ["A"], hi: ["B", "C"], say: "candidates: A–B 1, A–C 4" }) },
    { t: "Cheapest edge out", k: "Grow", x: "Pop the cheapest edge that leads to a node **outside** the tree: A–B (1). Add B and its edges. Then B–D (2), then D–C (3).", hl: [7, 8, 9, 10, 11, 12, 13, 14], s: m({ ok: ["A", "B", "C", "D"], eh: [["A", "B"], ["B", "D"], ["C", "D"]], say: "total = 6" }) },
    { t: "Finish", k: "Done", x: "The cheapest edge to E is D–E (5). Same tree as Kruskal, total 11.", s: m({ ok: ["A", "B", "C", "D", "E"], eh: [["A", "B"], ["B", "D"], ["C", "D"], ["D", "E"]], say: "total = 11" }) },
    { t: "Recap", k: "Recap", x: "Prim is Dijkstra with one change: the heap key is the **edge weight** alone, not the distance from the start. Prefer Prim for dense graphs or an adjacency list; Kruskal when you already have an edge list.", st: [["Prim", "O(E log V)"], ["Kruskal", "O(E log E)"]], s: m({ ok: ["A", "B", "C", "D", "E"] }) },
  ]);
})();
