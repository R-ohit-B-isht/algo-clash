G("algo", "Greedy Algorithms", "interval-scheduling", "Interval scheduling", "Fit in the most meetings by always taking the one that ends first.", { mins: 6, level: "Intermediate",
  learn: ["What a greedy choice is", "Why earliest end time is the right one"],
  code: `
def max_meetings(intervals):
    intervals.sort(key=lambda x: x[1])     # by end time
    count, free_at = 0, float("-inf")
    for s, e in intervals:
        if s >= free_at:                   # no clash
            count += 1
            free_at = e
    return count` }, [
  { t: "The problem", k: "Problem", x: "One room, several meeting requests. Accept as many as possible with no overlap.", s: { t: "arr", a: ["1–4", "3–5", "0–6", "5–7", "8–9", "5–9"], idx: false } },
  { t: "The greedy choice", k: "Idea", x: "A **greedy** algorithm makes the best-looking local choice and never goes back. Here: take the meeting that **ends earliest**. It leaves the most room for everything after it.", hl: [2], n: ["key", "Earliest end, not earliest start and not shortest. Those two fail on simple examples."], s: { t: "arr", a: ["1–4", "3–5", "0–6", "5–7", "8–9", "5–9"], idx: false, ok: [0], say: "sorted by end · take 1–4" } },
  { t: "Skip clashes", k: "Loop", x: "3–5 and 0–6 start before 4, so skip them. 5–7 starts at 5 ≥ 4: take it. 8–9 starts at 8 ≥ 7: take it.", hl: [4, 5, 6, 7], s: { t: "arr", a: ["1–4", "3–5", "0–6", "5–7", "8–9", "5–9"], idx: false, ok: [0, 3, 4], bad: [1, 2, 5], say: "3 meetings" } },
  { t: "Recap", k: "Recap", x: "Sort then one pass: **O(n log n)**. The same idea solves \"non-overlapping intervals\" (answer = n − kept) and \"minimum arrows to burst balloons\".", n: ["say", "\"Greedy by earliest end time: finishing sooner can never leave less room than any other choice.\""], s: { t: "arr", a: ["1–4", "5–7", "8–9"], idx: false, ok: [0, 1, 2] } },
]);
G("algo", "Greedy Algorithms", "huffman", "Huffman coding", "Give frequent letters short codes by merging the two rarest again and again.", { mins: 6, level: "Intermediate",
  learn: ["Variable-length codes", "Building the tree with a min-heap"],
  code: `
import heapq

def huffman(freq):                        # {"a": 5, ...}
    heap = [(f, i, ch) for i, (ch, f) in enumerate(freq.items())]
    heapq.heapify(heap)
    n = len(heap)
    while len(heap) > 1:
        f1, _, a = heapq.heappop(heap)    # two rarest
        f2, _, b = heapq.heappop(heap)
        heapq.heappush(heap, (f1 + f2, n, (a, b)))
        n += 1
    return heap[0][2]                     # nested tuples = the tree` }, [
  { t: "Unequal letters", k: "Problem", x: "In a message, `a` appears 5 times, `b` 2, `c` 1 and `d` 1. Fixed 2-bit codes cost 18 bits. Shorter codes for common letters would cost less.", s: { t: "bars", a: [5, 2, 1, 1], labs: ["a", "b", "c", "d"], lab: "frequency" } },
  { t: "Merge the two rarest", k: "Greedy", x: "Pop the two smallest counts (c and d), join them under a new node with count 2, and push it back.", hl: [7, 8, 9, 10], s: { t: "tree", a: ["2", "c", "d"], badge: { 0: "c + d" }, hi: [0] } },
  { t: "Repeat", k: "Greedy", x: "Now the rarest are `b` (2) and the new node (2): merge to 4. Then merge 4 with `a` (5) to make the root, 9.", s: { t: "tree", a: ["9", "a", "4", null, null, "b", "2", null, null, null, null, null, null, "c", "d"], ok: [1], badge: { 1: "0", 5: "10", 13: "110", 14: "111" } } },
  { t: "Read the codes", k: "Result", x: "Left is 0, right is 1. `a` = 0, `b` = 10, `c` = 110, `d` = 111. Total: 5×1 + 2×2 + 1×3 + 1×3 = **15 bits**, down from 18. No code is a prefix of another, so decoding is unambiguous.", st: [["Fixed codes", "18 bits"], ["Huffman", "15 bits", "ok"], ["Time", "O(n log n)"]], s: { t: "bars", a: [1, 2, 3, 3], labs: ["a", "b", "c", "d"], ok: [0], lab: "code length" } },
]);
G("algo", "Greedy Algorithms", "greedy-fails", "When greedy fails", "A local best choice is not always part of the global best.", { mins: 5, level: "Intermediate",
  learn: ["A counter-example with coins", "How to test a greedy idea", "Falling back to DP"],
  code: `
def greedy_coins(coins, amount):          # wrong in general
    count = 0
    for c in sorted(coins, reverse=True):
        count += amount // c
        amount %= c
    return count if amount == 0 else -1

print(greedy_coins([1, 3, 4], 6))   # 3  (4 + 1 + 1)
# best is 2  (3 + 3)` }, [
  { t: "Looks reasonable", k: "Idea", x: "Make 6 with coins 1, 3 and 4 using the fewest coins. Greedy says: take the biggest coin that fits.", s: { t: "arr", a: [4, 1, 1], hi: [0], idx: false, tag: "amount 6", say: "greedy: 3 coins" } },
  { t: "But it is wrong", k: "Counter-example", x: "Two 3s make 6 with only **2** coins. Taking the 4 first locked greedy out of the best answer.", hl: [8, 9], n: ["watch", "Greedy never reconsiders. If an early choice can block a better combination later, it fails."], s: { t: "arr", a: [3, 3], ok: [0, 1], idx: false, tag: "amount 6", say: "best: 2 coins" } },
  { t: "How to tell", k: "Test", x: "Before trusting a greedy rule, **hunt for a small counter-example**. If you find one, the problem needs to consider several choices: use dynamic programming.\n\nGreedy is safe when you can argue that swapping any other choice for the greedy one never makes things worse.", s: { t: "arr", a: [0, 1, 2, 1, 1, 2, 2], lab: "DP: fewest coins for each amount 0..6", ok: [6] } },
  { t: "Recap", k: "Recap", x: "Greedy usually works for: intervals by end time, \"jump game\", Huffman, MST, Dijkstra. It usually fails for: coin change with odd coins, 0/1 knapsack, longest path.", n: ["say", "\"Let me check a greedy idea against a small example before committing to it.\""], s: { t: "arr", a: [3, 3], ok: [0, 1], idx: false } },
]);
G("algo", "Backtracking", "subsets", "Subsets", "Every item is a yes/no choice: explore the tree of decisions.", { mins: 7, level: "Intermediate",
  learn: ["The choose, explore, un-choose template", "Why there are 2ⁿ subsets"],
  code: `
def subsets(nums):
    res, path = [], []
    def go(i):
        if i == len(nums):
            res.append(path[:])      # copy!
            return
        path.append(nums[i])         # choose
        go(i + 1)                    # explore
        path.pop()                   # un-choose
        go(i + 1)                    # explore without it
    go(0)
    return res` }, [
  { t: "A tree of decisions", k: "Concept", x: "For `[1, 2, 3]`, each number is either in or out. Two choices per item gives 2 × 2 × 2 = 8 subsets. Backtracking walks every branch.", s: { t: "tree", a: ["·", "1", "–", "2", "–", "2", "–"], badge: { 1: "take 1", 2: "skip 1" } } },
  { t: "Choose and explore", k: "Go down", x: "Add 1 to `path` and recurse to the next item. Add 2, recurse. Add 3: all items decided, so record `[1, 2, 3]`.", hl: [7, 8, 4, 5, 6], s: [{ t: "tree", a: ["·", "1", "–", "2", "–", "2", "–"], hi: [1, 3], eh: [[0, 1], [1, 3]] }, { t: "arr", a: [1, 2, 3], lab: "path", ok: [0, 1, 2], idx: false }] },
  { t: "Un-choose", k: "Back up", x: "Return, **pop** 3 off the path, and explore the branch without it: record `[1, 2]`. The pop restores the path to exactly what it was before the choice.", hl: [9, 10], n: ["watch", "Append `path[:]`, a copy. Appending `path` itself stores one list that keeps changing."], s: [{ t: "tree", a: ["·", "1", "–", "2", "–", "2", "–"], hi: [1, 3], eh: [[0, 1], [1, 3]] }, { t: "arr", a: [1, 2], lab: "path", ok: [0, 1], idx: false, say: "3 removed" }] },
  { t: "Recap", k: "Recap", x: "The template is always **choose → explore → un-choose**. Time is O(n · 2ⁿ), so expect n ≤ about 20.\n\nClues: *all subsets*, *all combinations*, *every way to…*.", st: [["Subsets of 3", "8"], ["Subsets of 20", "1,048,576", "warn"]], n: ["say", "\"n is at most 20 and they want all combinations, so backtracking is expected.\""], s: { t: "arr", a: ["[]", "[3]", "[2]", "[2,3]", "[1]", "[1,3]", "[1,2]", "[1,2,3]"], idx: false, ok: [0, 1, 2, 3, 4, 5, 6, 7] } },
]);
G("algo", "Backtracking", "permutations", "Permutations", "Every ordering: at each position try each unused item.", { mins: 5, level: "Intermediate",
  learn: ["A used set", "n! growth"],
  code: `
def permutations(nums):
    res, path, used = [], [], set()
    def go():
        if len(path) == len(nums):
            res.append(path[:]); return
        for x in nums:
            if x in used: continue
            used.add(x); path.append(x)     # choose
            go()                            # explore
            path.pop(); used.remove(x)      # un-choose
    go()
    return res` }, [
  { t: "Order matters", k: "Concept", x: "Subsets ask *which* items; permutations ask *in what order*. For 3 items: 3 choices for the first slot, 2 for the second, 1 for the last = 6.", s: { t: "tree", a: ["·", "1", "2", "12", "13", "21", "23"], say: "first slot, then second…" } },
  { t: "Skip what is used", k: "Loop", x: "At each level loop over **all** items and skip those already in the path. Path `[2]` can continue with 1 or 3.", hl: [6, 7, 8, 9, 10], s: [{ t: "arr", a: [1, 2, 3], dim: [1], hi: [0, 2], lab: "available", idx: false }, { t: "arr", a: [2, "", ""], ok: [0], lab: "path", idx: false }] },
  { t: "Recap", k: "Recap", x: "There are n! permutations: 10! is 3.6 million, so n ≤ about 10. With duplicate values, sort first and skip a value equal to its unused left neighbour.", st: [["3 items", "6"], ["8 items", "40,320"], ["10 items", "3,628,800", "warn"]], s: { t: "arr", a: ["123", "132", "213", "231", "312", "321"], idx: false, ok: [0, 1, 2, 3, 4, 5] } },
]);
G("algo", "Backtracking", "n-queens", "N-Queens", "Place one queen per row, and back up the moment a row has no safe square.", { mins: 7, level: "Advanced",
  learn: ["Pruning: reject bad branches early", "Tracking columns and diagonals in sets"],
  code: `
def solve_n_queens(n):
    res, cols, d1, d2, board = [], set(), set(), set(), []
    def place(r):
        if r == n:
            res.append(board[:]); return
        for c in range(n):
            if c in cols or r - c in d1 or r + c in d2:
                continue                       # attacked: prune
            cols.add(c); d1.add(r - c); d2.add(r + c); board.append(c)
            place(r + 1)
            cols.remove(c); d1.remove(r - c); d2.remove(r + c); board.pop()
    place(0)
    return res` }, [
  { t: "The puzzle", k: "Problem", x: "Put 4 queens on a 4 × 4 board so that none shares a row, column or diagonal. One queen per row, so decide a column for each row.", s: { t: "grid", g: [["", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""]] } },
  { t: "Place and mark", k: "Choose", x: "Queen in row 0, column 0. Every square on a diagonal shares the same `r − c` or the same `r + c`, so three sets record what is attacked.", hl: [7, 8, 9], s: { t: "grid", g: [["Q", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""]], c: { "0,0": "hi", "1,0": "bad", "2,0": "bad", "3,0": "bad", "1,1": "bad", "2,2": "bad", "3,3": "bad" } } },
  { t: "Dead end", k: "Prune", x: "Row 1 goes in column 2. Now every square in row 2 is attacked. There is no point going deeper: return at once.", hl: [6, 7, 8], n: ["key", "Pruning is what makes backtracking practical: whole subtrees are skipped."], s: { t: "grid", g: [["Q", "", "", ""], ["", "", "Q", ""], ["", "", "", ""], ["", "", "", ""]], c: { "0,0": "ok", "1,2": "hi", "2,0": "bad", "2,1": "bad", "2,2": "bad", "2,3": "bad" }, say: "row 2 has no safe square" } },
  { t: "Back up and retry", k: "Un-choose", x: "Remove the last queen and try the next column. Eventually the first queen moves to column 1 and a full solution appears.", hl: [10, 11], s: { t: "grid", g: [["", "Q", "", ""], ["", "", "", "Q"], ["Q", "", "", ""], ["", "", "Q", ""]], c: { "0,1": "ok", "1,3": "ok", "2,0": "ok", "3,2": "ok" }, say: "solved" } },
  { t: "Recap", k: "Recap", x: "The same template as subsets, plus a **validity check before recursing**. Sudoku, word search and combination sum work the same way.", s: { t: "grid", g: [["", "Q", "", ""], ["", "", "", "Q"], ["Q", "", "", ""], ["", "", "Q", ""]], c: { "0,1": "ok", "1,3": "ok", "2,0": "ok", "3,2": "ok" } } },
]);
G("algo", "Backtracking", "maze", "Maze", "Depth-first search on a grid with mark and unmark.", { mins: 5, level: "Intermediate",
  learn: ["Marking the current path", "When to unmark"],
  code: `
def has_path(g, r, c, seen):
    if not (0 <= r < len(g) and 0 <= c < len(g[0])): return False
    if g[r][c] == "#" or (r, c) in seen: return False
    if g[r][c] == "E": return True
    seen.add((r, c))                           # choose
    for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0)):
        if has_path(g, r + dr, c + dc, seen):
            return True
    seen.remove((r, c))                        # un-choose
    return False` }, [
  { t: "Find a way out", k: "Problem", x: "From S, reach E moving up, down, left or right through open cells.", s: { t: "grid", g: [["S", "", "#", ""], ["#", "", "#", ""], ["", "", "", ""], ["", "#", "#", "E"]], c: { "0,2": "wall", "1,0": "wall", "1,2": "wall", "3,1": "wall", "3,2": "wall", "0,0": "hi" } } },
  { t: "Walk and mark", k: "Explore", x: "Step into a cell, mark it as on the current path, and try each direction in turn.", hl: [5, 6, 7, 8], s: { t: "grid", g: [["S", "", "#", ""], ["#", "", "#", ""], ["", "", "", ""], ["", "#", "#", "E"]], c: { "0,2": "wall", "1,0": "wall", "1,2": "wall", "3,1": "wall", "3,2": "wall", "0,0": "soft", "0,1": "soft", "1,1": "soft", "2,1": "soft", "2,0": "hi" } } },
  { t: "Dead end, back up", k: "Backtrack", x: "The bottom-left corner leads nowhere. Unmark those cells on the way back and take the other turning.", hl: [9, 10], s: { t: "grid", g: [["S", "", "#", ""], ["#", "", "#", ""], ["", "", "", ""], ["", "#", "#", "E"]], c: { "0,2": "wall", "1,0": "wall", "1,2": "wall", "3,1": "wall", "3,2": "wall", "0,0": "soft", "0,1": "soft", "1,1": "soft", "2,1": "soft", "2,0": "bad", "3,0": "bad", "2,2": "hi" } } },
  { t: "Recap", k: "Recap", x: "Unmarking is needed when you must list **all paths** or the path itself matters (word search). If you only ask \"is there any path?\", leave cells marked: plain DFS, O(R·C). For the **shortest** path use BFS.", s: { t: "grid", g: [["S", "", "#", ""], ["#", "", "#", ""], ["", "", "", ""], ["", "#", "#", "E"]], c: { "0,2": "wall", "1,0": "wall", "1,2": "wall", "3,1": "wall", "3,2": "wall", "0,0": "ok", "0,1": "ok", "1,1": "ok", "2,1": "ok", "2,2": "ok", "2,3": "ok", "3,3": "ok" }, say: "path found" } },
]);
G("algo", "Dynamic Programming", "memoization", "Memoization", "Remember the answer to each subproblem so it is solved only once.", { mins: 7, level: "Intermediate",
  learn: ["Overlapping subproblems", "Top-down DP with a cache", "From exponential to linear"],
  code: `
from functools import lru_cache

def fib_slow(n):
    return n if n < 2 else fib_slow(n - 1) + fib_slow(n - 2)

@lru_cache(None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

def fib_memo(n, memo={}):
    if n < 2: return n
    if n not in memo:
        memo[n] = fib_memo(n - 1) + fib_memo(n - 2)
    return memo[n]` }, [
  { t: "Repeated work", k: "Problem", x: "`fib(5)` calls `fib(4)` and `fib(3)`. But `fib(4)` calls `fib(3)` again. The same subproblems are solved over and over: the call tree doubles at each level.", hl: [3, 4], s: { t: "tree", a: ["f5", "f4", "f3", "f3", "f2", "f2", "f1"], bad: [2, 3], say: "f3 computed twice, f2 three times" }, st: [["Calls for fib(5)", "15"], ["Calls for fib(40)", "331 million", "bad"]] },
  { t: "Write it down", k: "Fix", x: "Keep a table of answers. Before computing, look in the table; after computing, store the result. That is **memoization**.", hl: [10, 11, 12, 13, 14], n: ["key", "DP = recursion + remembering. Nothing more."], s: { t: "arr", a: [0, 1, 1, 2, "", ""], ok: [0, 1, 2, 3], lab: "memo[n]", p: { n: 4 } } },
  { t: "Each one once", k: "Result", x: "Now each `fib(k)` is computed a single time; every repeat is a table lookup. The tree collapses into a chain.", hl: [6, 7, 8], s: { t: "tree", a: ["f5", "f4", "f3", "f3", "f2"], ok: [2, 4], say: "green = answered from the table" }, st: [["Calls for fib(40)", "79", "ok"], ["Time", "O(n)", "ok"]] },
  { t: "Recap", k: "Recap", x: "Use DP when a problem has **overlapping subproblems** and the best answer is built from the best answers to smaller ones.\n\nRecipe: write the plain recursion first, find what its arguments are (the **state**), then cache on those arguments. `@lru_cache(None)` does it in one line.", n: ["say", "\"The recursion repeats subproblems, so I will memoize on (i, remaining). That makes it O(states × work per state).\""], s: { t: "arr", a: [0, 1, 1, 2, 3, 5], ok: [0, 1, 2, 3, 4, 5], lab: "memo[n]" } },
]);
G("algo", "Dynamic Programming", "tabulation", "Tabulation", "Fill the table from the smallest case upward with a loop.", { mins: 6, level: "Intermediate",
  learn: ["Bottom-up order", "Space optimisation", "Top-down versus bottom-up"],
  code: `
def climb(n):                       # ways to climb n stairs, 1 or 2 at a time
    dp = [0] * (n + 1)
    dp[0] = dp[1] = 1
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    return dp[n]

def climb_small(n):
    a, b = 1, 1
    for _ in range(n - 1):
        a, b = b, a + b
    return b` }, [
  { t: "Start from the bottom", k: "Idea", x: "Instead of recursing down from n, fill a list **up** from the base cases. To stand on stair `i` you came from `i − 1` or `i − 2`.", hl: [2, 3], s: { t: "arr", a: [1, 1, "", "", "", ""], ok: [0, 1], lab: "dp[i] = ways to reach stair i" } },
  { t: "Fill in order", k: "Loop", x: "Each cell is the sum of the two before it. By the time you need them, they are already filled.", hl: [4, 5], s: { t: "arr", a: [1, 1, 2, 3, "", ""], ok: [0, 1, 2], hi: [3], p: { i: 3 }, lab: "dp", say: "dp[3] = dp[2] + dp[1] = 3" } },
  { t: "Keep only what you need", k: "Space", x: "Each cell reads only the previous two, so two variables are enough: O(1) space.", hl: [8, 9, 10, 11, 12], s: { t: "arr", a: [1, 1, 2, 3, 5, 8], dim: [0, 1, 2, 3], ok: [4, 5], p: { a: 4, b: 5 }, lab: "dp" } },
  { t: "Recap", k: "Recap", x: "**Top-down** (memoization) is easier to write and only visits needed states. **Bottom-up** (tabulation) has no recursion limit and allows space tricks. Both are the same DP.\n\nFive questions for any DP: state, base case, transition, order, answer.", st: [["Time", "O(n)"], ["Space, table", "O(n)"], ["Space, two variables", "O(1)", "ok"]], s: { t: "arr", a: [1, 1, 2, 3, 5, 8], ok: [5], lab: "dp", say: "8 ways to climb 5 stairs" } },
]);
G("algo", "Dynamic Programming", "grid-paths", "Grid paths", "Each cell's answer comes from the cell above and the cell to the left.", { mins: 5, level: "Intermediate",
  learn: ["2D state", "First row and column as base cases"],
  code: `
def unique_paths(m, n):
    dp = [[1] * n for _ in range(m)]
    for r in range(1, m):
        for c in range(1, n):
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1]
    return dp[-1][-1]` }, [
  { t: "The problem", k: "Problem", x: "A robot starts top-left and may move only right or down. How many different routes reach the bottom-right?", s: { t: "grid", g: [["S", "", "", ""], ["", "", "", ""], ["", "", "", "E"]], c: { "0,0": "hi", "2,3": "ok" } } },
  { t: "Base cases", k: "Setup", x: "Along the top row and left column there is only one way: straight along. Fill them with 1.", hl: [2], s: { t: "grid", g: [[1, 1, 1, 1], [1, "", "", ""], [1, "", "", ""]], c: { "0,0": "ok", "0,1": "ok", "0,2": "ok", "0,3": "ok", "1,0": "ok", "2,0": "ok" } } },
  { t: "Above plus left", k: "Transition", x: "To reach a cell you came from above or from the left, so its count is the sum of those two.", hl: [3, 4, 5], s: { t: "grid", g: [[1, 1, 1, 1], [1, 2, 3, ""], [1, "", "", ""]], c: { "1,2": "hi", "0,2": "soft", "1,1": "soft" }, say: "1 + 2 = 3" } },
  { t: "Recap", k: "Recap", x: "The answer sits in the last cell: 10. **O(m·n)** time. With obstacles, set blocked cells to 0. For minimum path sum, replace `+` with `min(...) + cost`.", s: { t: "grid", g: [[1, 1, 1, 1], [1, 2, 3, 4], [1, 3, 6, 10]], c: { "2,3": "ok" } } },
]);
G("algo", "Dynamic Programming", "knapsack", "Knapsack", "Take or skip each item under a weight limit.", { mins: 8, level: "Advanced",
  learn: ["State: (items considered, capacity left)", "The take/skip transition", "The 1D version and why it loops backwards"],
  code: `
def knapsack(weights, values, cap):
    dp = [0] * (cap + 1)                # dp[w] = best value with capacity w
    for wt, val in zip(weights, values):
        for w in range(cap, wt - 1, -1):          # backwards!
            dp[w] = max(dp[w], dp[w - wt] + val)  # skip or take
    return dp[cap]` }, [
  { t: "The problem", k: "Problem", x: "Bag capacity 5. Items: (weight 1, value 6), (2, 10), (3, 12). Each may be taken once. Maximise the value.", s: { t: "bars", a: [6, 10, 12], labs: ["w1", "w2", "w3"], lab: "value", tag: "capacity 5" } },
  { t: "Take or skip", k: "Transition", x: "For each item and each capacity `w`: either **skip** it (keep the old best) or **take** it (its value plus the best for the remaining `w − wt`).", hl: [5], n: ["key", "0/1 knapsack is the model for every \"choose a subset under a limit\" DP."], s: { t: "grid", g: [[0, 6, 6, 6, 6, 6], [0, 6, 10, 16, 16, 16], [0, 6, 10, 16, "", ""]], rl: ["item 1", "item 2", "item 3"], cl: [0, 1, 2, 3, 4, 5], c: { "2,4": "hi", "1,4": "soft", "1,1": "soft" }, say: "max(16, 6 + 12) = 18" } },
  { t: "Final table", k: "Result", x: "The bottom-right cell is the answer: 22, from the items of weight 2 and 3.", s: { t: "grid", g: [[0, 6, 6, 6, 6, 6], [0, 6, 10, 16, 16, 16], [0, 6, 10, 16, 18, 22]], rl: ["item 1", "item 2", "item 3"], cl: [0, 1, 2, 3, 4, 5], c: { "2,5": "ok" } } },
  { t: "One row is enough", k: "Space", x: "Each row reads only the row above, so keep one list and loop the capacity **downwards**. Going upwards would reuse the same item twice (which is exactly the unbounded knapsack).", hl: [4], n: ["watch", "Backwards for use-once items; forwards when items may repeat."], s: { t: "arr", a: [0, 6, 10, 16, 18, 22], ok: [5], lab: "dp[w]" } },
  { t: "Recap", k: "Recap", x: "**O(n · cap)** time. Same shape: partition equal subset sum, target sum, last stone weight II, and coin change (the repeatable version).", st: [["Time", "O(n · cap)"], ["Space", "O(cap)", "ok"]], s: { t: "arr", a: [0, 6, 10, 16, 18, 22], ok: [5], lab: "dp[w]" } },
]);
G("algo", "Dynamic Programming", "coin-change", "Coin change", "Fewest coins for every amount from 0 up to the target.", { mins: 6, level: "Intermediate",
  learn: ["State: the amount", "Trying every coin as the last coin"],
  code: `
def coin_change(coins, amount):
    INF = float("inf")
    dp = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] < INF else -1` }, [
  { t: "The problem", k: "Problem", x: "Coins 1, 3 and 4. Fewest coins to make 6? Greedy gives 3 (4 + 1 + 1), which is wrong.", s: { t: "arr", a: [0, "∞", "∞", "∞", "∞", "∞", "∞"], ok: [0], lab: "dp[amount]" } },
  { t: "Which coin was last?", k: "Transition", x: "For amount `a`, try each coin `c` as the **last** coin used. The rest is amount `a − c`, already solved. Take the best and add 1.", hl: [4, 5, 6, 7], s: { t: "arr", a: [0, 1, 2, 1, 1, "", ""], ok: [0, 1, 2, 3, 4], hi: [5], lab: "dp", say: "dp[5] = 1 + min(dp[4], dp[2], dp[1]) = 2" } },
  { t: "Amount 6", k: "Result", x: "`dp[6] = 1 + min(dp[5], dp[3], dp[2]) = 1 + 1 = 2`, using 3 + 3.", s: { t: "arr", a: [0, 1, 2, 1, 1, 2, 2], ok: [6], hi: [3], lab: "dp", say: "3 + 3" } },
  { t: "Recap", k: "Recap", x: "**O(amount × coins)**. Unreachable amounts stay at infinity, so return −1 for them. To count the **number of ways** instead, loop coins on the outside and add instead of taking the minimum.", hl: [8], st: [["Greedy", "3 coins", "bad"], ["DP", "2 coins", "ok"]], s: { t: "arr", a: [0, 1, 2, 1, 1, 2, 2], ok: [6], lab: "dp" } },
]);
G("algo", "Dynamic Programming", "lis", "Longest increasing subsequence", "For each item, the best chain that ends on it.", { mins: 7, level: "Intermediate",
  learn: ["State: ending index", "The O(n²) DP", "The O(n log n) tails trick"],
  code: `
def lis(nums):
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)

import bisect
def lis_fast(nums):
    tails = []
    for x in nums:
        i = bisect.bisect_left(tails, x)
        if i == len(tails): tails.append(x)
        else: tails[i] = x
    return len(tails)` }, [
  { t: "Subsequence, not subarray", k: "Problem", x: "Pick items in order, skipping any you like, so that they strictly increase. What is the longest such chain?", s: { t: "arr", a: [10, 9, 2, 5, 3, 7, 101, 18], ok: [2, 4, 5, 7], say: "2, 3, 7, 18 → length 4" } },
  { t: "Best chain ending here", k: "State", x: "`dp[i]` = length of the longest increasing subsequence that **ends at** index i. Every item alone is a chain of 1.", hl: [2], s: [{ t: "arr", a: [10, 9, 2, 5, 3, 7, 101, 18], lab: "nums" }, { t: "arr", a: [1, 1, 1, 1, 1, 1, 1, 1], lab: "dp" }] },
  { t: "Extend an earlier chain", k: "Transition", x: "For 7 at index 5, look at every earlier smaller value: 2, 5 and 3. The best of their chains is 2, so `dp[5] = 3`.", hl: [3, 4, 5, 6], s: [{ t: "arr", a: [10, 9, 2, 5, 3, 7, 101, 18], lab: "nums", hi: [5], ok: [2, 3, 4], p: { i: 5 } }, { t: "arr", a: [1, 1, 1, 2, 2, 3, 1, 1], lab: "dp", hi: [5] }] },
  { t: "Faster", k: "Optimise", x: "Keep `tails[k]` = the smallest value that can end a chain of length k + 1. For each number, binary search for its place: replace or append. The length of `tails` is the answer.", hl: [10, 11, 12, 13, 14, 15, 16], st: [["DP", "O(n²)"], ["tails + bisect", "O(n log n)", "ok"]], s: { t: "arr", a: [2, 3, 7, 18], ok: [0, 1, 2, 3], lab: "tails", idx: false, say: "length 4" } },
]);
G("algo", "Dynamic Programming", "lcs", "Sequences", "Longest common subsequence: the standard two-string table.", { mins: 7, level: "Intermediate",
  learn: ["State: a prefix of each string", "Match: diagonal + 1. Mismatch: best of up and left"],
  code: `
def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]` }, [
  { t: "The problem", k: "Problem", x: "What is the longest sequence of letters that appears, in order, in both `ACE` and `ABCDE`? (`ACE`, length 3.)", s: [{ t: "arr", a: [..."ABCDE"], ok: [0, 2, 4], lab: "b" }, { t: "arr", a: [..."ACE"], ok: [0, 1, 2], lab: "a" }] },
  { t: "A table of prefixes", k: "State", x: "`dp[i][j]` = the answer for the first `i` letters of `a` and the first `j` letters of `b`. Row 0 and column 0 are empty strings: 0.", hl: [2], s: { t: "grid", g: [[0, 0, 0, 0, 0, 0], [0, "", "", "", "", ""], [0, "", "", "", "", ""], [0, "", "", "", "", ""]], rl: ["", "A", "C", "E"], cl: ["", "A", "B", "C", "D", "E"] } },
  { t: "Match or not", k: "Transition", x: "Letters equal: take the **diagonal** value and add 1. Different: take the larger of the cell **above** and the cell to the **left** (drop one letter from either string).", hl: [5, 6, 7, 8], s: { t: "grid", g: [[0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 1], [0, 1, 1, 2, "", ""], [0, "", "", "", "", ""]], rl: ["", "A", "C", "E"], cl: ["", "A", "B", "C", "D", "E"], c: { "2,3": "hi", "1,2": "soft" }, say: "C = C · 1 + 1 = 2" } },
  { t: "Recap", k: "Recap", x: "Answer in the last cell: 3. **O(m·n)**. Nearly every two-string DP uses this same grid: edit distance, longest common substring, shortest common supersequence, interleaving string.", s: { t: "grid", g: [[0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 1], [0, 1, 1, 2, 2, 2], [0, 1, 1, 2, 2, 3]], rl: ["", "A", "C", "E"], cl: ["", "A", "B", "C", "D", "E"], c: { "3,5": "ok", "2,3": "ok", "1,1": "ok" } } },
]);
G("algo", "Dynamic Programming", "edit-distance", "Edit distance", "The fewest inserts, deletes and replacements to turn one word into another.", { mins: 7, level: "Advanced",
  learn: ["Three operations, three neighbouring cells", "Base row and column"],
  code: `
def edit_distance(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1): dp[i][0] = i          # delete all
    for j in range(n + 1): dp[0][j] = j          # insert all
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j],      # delete
                                   dp[i][j - 1],      # insert
                                   dp[i - 1][j - 1])  # replace
    return dp[m][n]` }, [
  { t: "The problem", k: "Problem", x: "Turn `cat` into `cut`... or `horse` into `ros`. Each insert, delete or replace costs 1. Find the minimum.", s: [{ t: "arr", a: [..."cat"], lab: "a", bad: [1] }, { t: "arr", a: [..."cut"], lab: "b", ok: [1], say: "1 replace" }] },
  { t: "Base cases", k: "Setup", x: "Turning a prefix into the empty string takes one delete per letter; building from empty takes one insert per letter.", hl: [4, 5], s: { t: "grid", g: [[0, 1, 2, 3], [1, "", "", ""], [2, "", "", ""], [3, "", "", ""]], rl: ["", "c", "a", "t"], cl: ["", "c", "u", "t"], c: { "0,1": "soft", "0,2": "soft", "0,3": "soft", "1,0": "soft", "2,0": "soft", "3,0": "soft" } } },
  { t: "Three ways in", k: "Transition", x: "Same letters: copy the diagonal, no cost. Otherwise 1 + the cheapest of **above** (delete), **left** (insert) and **diagonal** (replace).", hl: [8, 9, 10, 11, 12, 13], s: { t: "grid", g: [[0, 1, 2, 3], [1, 0, 1, 2], [2, 1, 1, ""], [3, "", "", ""]], rl: ["", "c", "a", "t"], cl: ["", "c", "u", "t"], c: { "2,2": "hi", "1,1": "soft", "1,2": "soft", "2,1": "soft" }, say: "a ≠ u · 1 + min(0, 1, 1) = 1" } },
  { t: "Recap", k: "Recap", x: "Answer: 1. **O(m·n)** time. It is the engine behind spell-checkers and diff tools.", st: [["Time", "O(m · n)"], ["Space", "O(m · n), or O(n) with two rows"]], s: { t: "grid", g: [[0, 1, 2, 3], [1, 0, 1, 2], [2, 1, 1, 2], [3, 2, 2, 1]], rl: ["", "c", "a", "t"], cl: ["", "c", "u", "t"], c: { "3,3": "ok" } } },
]);
G("algo", "Bit Manipulation", "bits-masks", "Bits and masks", "Numbers as rows of 0s and 1s, and the six operators that work on them.", { mins: 6, level: "Beginner",
  learn: ["Binary place values", "AND, OR, XOR, NOT and shifts", "Test, set and clear one bit"],
  code: `
x = 0b1010            # 10
x & 0b0110            # AND  → 0b0010
x | 0b0110            # OR   → 0b1110
x ^ 0b0110            # XOR  → 0b1100
x << 1                # 20   (× 2)
x >> 1                # 5    (// 2)

i = 1
(x >> i) & 1          # test bit i   → 1
x | (1 << i)          # set bit i
x & ~(1 << i)         # clear bit i
bin(x), x.bit_count() # '0b1010', 2` }, [
  { t: "Binary", k: "Concept", x: "Each position is a power of two. `1010` means 8 + 2 = 10.", hl: [1], s: { t: "arr", a: [1, 0, 1, 0], hi: [0, 2], idx: false, lab: "8  4  2  1", say: "8 + 2 = 10" } },
  { t: "AND, OR, XOR", k: "Operators", x: "They work column by column. **AND**: 1 if both. **OR**: 1 if either. **XOR**: 1 if they differ.", hl: [2, 3, 4], s: [{ t: "arr", a: [1, 0, 1, 0], idx: false, lab: "x" }, { t: "arr", a: [0, 1, 1, 0], idx: false, lab: "mask" }, { t: "arr", a: [1, 1, 0, 0], idx: false, lab: "x ^ mask", ok: [0, 1] }] },
  { t: "Shifts", k: "Operators", x: "`<< 1` moves every bit one place left (doubles the number). `>> 1` moves right (halves it, dropping the last bit).", hl: [5, 6], s: [{ t: "arr", a: [0, 1, 0, 1, 0], idx: false, lab: "x = 10" }, { t: "arr", a: [1, 0, 1, 0, 0], idx: false, lab: "x << 1 = 20", hi: [0, 2] }] },
  { t: "One bit at a time", k: "Masks", x: "`1 << i` is a **mask** with only bit i set. AND with it to test, OR to set, AND with its inverse to clear.", hl: [8, 9, 10, 11], s: [{ t: "arr", a: [1, 0, 1, 0], idx: false, lab: "x" }, { t: "arr", a: [0, 0, 1, 0], idx: false, lab: "1 << 1", hi: [2], say: "x & mask ≠ 0 → bit 1 is set" }] },
  { t: "Recap", k: "Recap", x: "A whole integer can act as a small **set**: bit i on means item i is present. That gives O(1) union (`|`), intersection (`&`) and membership, and is the basis of bitmask DP.", s: { t: "arr", a: [1, 0, 1, 0], idx: false, ok: [0, 2], lab: "the set {1, 3}" } },
]);
G("algo", "Bit Manipulation", "bit-tricks", "Bit tricks", "A few identities that solve a surprising number of problems.", { mins: 6, level: "Intermediate",
  learn: ["XOR cancels pairs", "n & (n − 1) removes the lowest set bit", "Power-of-two test"],
  code: `
def single_number(nums):          # every value twice except one
    x = 0
    for v in nums:
        x ^= v
    return x

def count_ones(n):
    c = 0
    while n:
        n &= n - 1                # drop the lowest 1
        c += 1
    return c

def is_power_of_two(n):
    return n > 0 and n & (n - 1) == 0` }, [
  { t: "XOR cancels", k: "Trick 1", x: "`a ^ a = 0` and `a ^ 0 = a`, in any order. XOR a whole list together and every pair wipes itself out, leaving the value that appears once.", hl: [1, 2, 3, 4, 5], s: { t: "arr", a: [4, 1, 2, 1, 2], dim: [1, 2, 3, 4], ok: [0], say: "4 ^ 1 ^ 2 ^ 1 ^ 2 = 4" }, st: [["Time", "O(n)"], ["Space", "O(1)", "ok"]] },
  { t: "Drop the lowest 1", k: "Trick 2", x: "Subtracting 1 flips the lowest set bit and everything below it. AND that with the original and the lowest 1 disappears.", hl: [7, 8, 9, 10, 11, 12], s: [{ t: "arr", a: [1, 1, 0, 0], idx: false, lab: "n = 12" }, { t: "arr", a: [1, 0, 1, 1], idx: false, lab: "n − 1 = 11" }, { t: "arr", a: [1, 0, 0, 0], idx: false, lab: "n & (n − 1) = 8", ok: [0], bad: [1] }] },
  { t: "Power of two", k: "Trick 3", x: "A power of two has exactly one bit set. Remove it and nothing is left.", hl: [14, 15], s: [{ t: "arr", a: [1, 0, 0, 0], idx: false, lab: "8" }, { t: "arr", a: [0, 1, 1, 1], idx: false, lab: "7" }, { t: "arr", a: [0, 0, 0, 0], idx: false, lab: "8 & 7 = 0", ok: [0, 1, 2, 3] }] },
  { t: "Recap", k: "Recap", x: "Also useful: `n & -n` isolates the lowest set bit; `n & 1` tests odd; `a ^ b` shows which bits differ (Hamming distance); XOR of 0..n with the list finds a missing number.", n: ["notice", "Python integers never overflow, so problems that rely on 32-bit wraparound need `& 0xFFFFFFFF`."], s: { t: "arr", a: [0, 1, 0, 0], idx: false, hi: [1], lab: "12 & −12 = 4" } },
]);
G("algo", "Bit Manipulation", "bitsets", "Bitsets", "Use the bits of one integer as a set, and loop over every subset.", { mins: 6, level: "Advanced",
  learn: ["Every subset is a number from 0 to 2ⁿ − 1", "Bitmask DP state"],
  code: `
items = ["a", "b", "c"]
n = len(items)
for mask in range(1 << n):                 # 0 .. 7
    subset = [items[i] for i in range(n) if mask >> i & 1]
    print(f"{mask:03b}", subset)

full = (1 << n) - 1                         # all items: 0b111
seen = 0
seen |= 1 << 2                              # add item 2
if seen == full: pass                       # everything visited` }, [
  { t: "A subset is a number", k: "Idea", x: "With 3 items, a 3-bit number says which are included. `101` means items 0 and 2.", hl: [3, 4], s: [{ t: "arr", a: [1, 0, 1], idx: false, lab: "mask = 5 (bits 2 1 0)", hi: [0, 2] }, { t: "arr", a: ["c", "b", "a"], idx: false, ok: [0, 2], dim: [1], lab: "items" }] },
  { t: "Count to enumerate", k: "Loop", x: "Counting from 0 to 2ⁿ − 1 passes through **every** subset exactly once. No recursion needed.", hl: [3, 4, 5], s: { t: "grid", g: [[0, 0, 0], [0, 0, 1], [0, 1, 0], [0, 1, 1], [1, 0, 0], [1, 0, 1], [1, 1, 0], [1, 1, 1]], rl: ["{}", "{a}", "{b}", "{a,b}", "{c}", "{a,c}", "{b,c}", "{a,b,c}"], cl: ["c", "b", "a"], c: { "5,0": "hi", "5,2": "hi" } } },
  { t: "As DP state", k: "Bitmask DP", x: "\"Which cities have I visited?\" fits in one integer, so it can be a dict key or a list index. `dp[mask][last]` solves the travelling salesman for about 20 cities.", hl: [7, 8, 9, 10], st: [["States for n = 20", "2²⁰ × 20 ≈ 21 M", "warn"]], n: ["say", "\"n is at most 20, which hints at a bitmask over the items.\""], s: { t: "arr", a: [1, 1, 1], idx: false, ok: [0, 1, 2], lab: "full = 0b111" } },
]);
G("algo", "Hard Problems", "p-vs-np", "P vs NP", "Some problems are easy to check but, as far as anyone knows, hard to solve.", { mins: 6, level: "Advanced",
  learn: ["P, NP and NP-complete in plain words", "How to recognise a hard problem", "What to do about it"],
  code: `
from itertools import combinations

def subset_sum(nums, target):            # NP-complete
    for r in range(len(nums) + 1):
        for combo in combinations(nums, r):   # 2^n subsets
            if sum(combo) == target:
                return combo
    return None

def verify(combo, target):               # easy: O(n)
    return sum(combo) == target` }, [
  { t: "Easy to solve: P", k: "Class", x: "**P** is the set of problems solvable in polynomial time: O(n), O(n log n), O(n³). Sorting, shortest paths and everything else in this course so far are in P.", s: { t: "bars", a: [8, 24, 64], labs: ["n", "n log n", "n²"], ok: [0, 1, 2], lab: "polynomial growth" } },
  { t: "Easy to check: NP", k: "Class", x: "**NP** is the set of problems where a proposed answer can be **verified** quickly, even if finding it seems to need a search through exponentially many candidates.", hl: [10, 11], s: { t: "arr", a: [3, 34, 4, 12, 5, 2], ok: [2, 4], tag: "target 9", say: "4 + 5 = 9 ✓ checked in O(n)" } },
  { t: "NP-complete", k: "Class", x: "The hardest problems in NP. Each can be translated into any other, so a fast algorithm for one would solve all. Nobody has found one, and nobody has proved it impossible: that is the open **P vs NP** question.", hl: [3, 4, 5, 6, 7, 8], s: { t: "bars", a: [8, 64, 256], labs: ["n", "n²", "2ⁿ"], bad: [2], lab: "n = 8", say: "exponential search" } },
  { t: "Recognise them", k: "Examples", x: "Subset sum, 0/1 knapsack, travelling salesman, graph colouring, Sudoku on an n × n board, boolean satisfiability, longest path, vertex cover.\n\nClue in an interview: tiny constraints such as **n ≤ 20**.", n: ["key", "Small n is the interviewer telling you an exponential solution is expected."], s: { t: "graph", n: { A: [0, 0], B: [2, 0], C: [0, 2], D: [2, 2] }, e: [["A", "B", 3], ["A", "C", 1], ["A", "D", 4], ["B", "C", 2], ["B", "D", 5], ["C", "D", 6]], eh: [["A", "C"], ["C", "B"], ["B", "D"], ["D", "A"]], say: "travelling salesman: try every tour?" } },
  { t: "What to do", k: "Recap", x: "- **Backtracking with pruning** for small n.\n- **Bitmask DP** to turn n! into 2ⁿ · n.\n- **Pseudo-polynomial DP** when numbers are small (knapsack in O(n · cap)).\n- **Greedy or approximation** when a good answer is enough.", n: ["say", "\"This looks NP-hard in general, but with n ≤ 20 a bitmask DP over subsets is fine.\""], s: { t: "bars", a: [20, 400, 1048576], labs: ["n", "n²", "2ⁿ"], ok: [0, 1], bad: [2], lab: "n = 20" } },
]);
