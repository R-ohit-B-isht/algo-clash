T("Recursion & backtracking", "recursion-patterns", "Recursion: the patterns", "depends on the branching", `
Every recursive function needs a **base case** (the smallest input, answered directly) and a **recursive case** (a smaller version of the same problem). Trust that the smaller call works.

\`\`\`py
def power(x, n):                       # fast exponentiation: O(log n)
    if n == 0:
        return 1
    half = power(x, n // 2)
    return half * half * (x if n % 2 else 1)

def hanoi(n, src="A", dst="C", via="B"):
    if n == 0:
        return []
    return hanoi(n - 1, src, via, dst) + [(src, dst)] + hanoi(n - 1, via, dst, src)

def flatten(x):
    return [y for item in x for y in flatten(item)] if isinstance(x, list) else [x]

def josephus(n, k):                    # position of the survivor, 0-indexed
    return 0 if n == 1 else (josephus(n - 1, k) + k) % n

print(power(2, 10), len(hanoi(4)), flatten([1, [2, [3, 4]], 5]), josephus(7, 3))
\`\`\`

- **Linear**: one call per step (factorial, reverse a list). O(n).
- **Divide and conquer**: split in half, solve both, combine (merge sort). O(n log n).
- **Tree recursion**: several calls per step (naive Fibonacci, subsets). Exponential unless you cache.
- **Tail recursion** can always be rewritten as a loop. Python does not optimise it, and its default depth limit is about 1,000 calls.
- Cost = (number of calls) × (work per call). Draw the call tree to count calls.
- **Master theorem** shortcuts: \`T(n) = 2T(n/2) + n\` is n log n; \`T(n) = T(n/2) + 1\` is log n; \`T(n) = 2T(n/2) + 1\` is n; \`T(n) = T(n-1) + n\` is n².`);

T("Recursion & backtracking", "backtracking-templates", "Backtracking: subsets, combinations, permutations", "O(2ⁿ) or O(n!)", `
Build the answer one choice at a time. At each step: choose, explore, undo.

\`\`\`py
def subsets(nums):
    out, path = [], []
    def go(i):
        if i == len(nums):
            out.append(path[:])
            return
        path.append(nums[i]); go(i + 1); path.pop()     # take it
        go(i + 1)                                       # skip it
    go(0)
    return out

def combinations(n, k):
    out, path = [], []
    def go(start):
        if len(path) == k:
            out.append(path[:])
            return
        for x in range(start, n + 1):
            path.append(x); go(x + 1); path.pop()
    go(1)
    return out

def permutations(nums):
    out, path, used = [], [], [False] * len(nums)
    def go():
        if len(path) == len(nums):
            out.append(path[:])
            return
        for i, x in enumerate(nums):
            if used[i]:
                continue
            used[i] = True; path.append(x)
            go()
            path.pop(); used[i] = False
    go()
    return out

def combination_sum(cands, target):    # reuse allowed: recurse with i, not i + 1
    out, path = [], []
    def go(start, left):
        if left == 0:
            out.append(path[:])
            return
        for i in range(start, len(cands)):
            if cands[i] <= left:
                path.append(cands[i]); go(i, left - cands[i]); path.pop()
    go(0, target)
    return out

print(subsets([1, 2, 3]))
print(combinations(4, 2))
print(permutations([1, 2, 3]))
print(combination_sum([2, 3, 6, 7], 7))
\`\`\`

## Duplicates in the input
Sort first, then skip a value equal to the previous one **at the same depth**:

\`\`\`py
def subsets_with_dup(nums):
    nums.sort()
    out, path = [], []
    def go(start):
        out.append(path[:])
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue
            path.append(nums[i]); go(i + 1); path.pop()
    go(0)
    return out

print(subsets_with_dup([1, 2, 2]))
\`\`\`

- **Order matters?** Permutations: loop over everything unused. **Order does not matter?** Combinations: loop from \`start\`.
- Always append a **copy** (\`path[:]\`), or every answer ends up empty.
- Sizes: n ≤ 20 for subsets (2ⁿ), n ≤ 10 for permutations (n!).`);

T("Recursion & backtracking", "constraint-search", "Constraint search: N-Queens, Sudoku, word search", "exponential, cut down by pruning", `
Place one piece at a time and abandon a branch the moment it breaks a rule. Fast validity checks (sets) are what make it practical.

\`\`\`py
def n_queens(n):
    cols, diag, anti, out, board = set(), set(), set(), [], []
    def place(r):
        if r == n:
            out.append(board[:])
            return
        for c in range(n):
            if c in cols or r - c in diag or r + c in anti:
                continue
            cols.add(c); diag.add(r - c); anti.add(r + c); board.append(c)
            place(r + 1)
            cols.remove(c); diag.remove(r - c); anti.remove(r + c); board.pop()
    place(0)
    return out

def word_search(grid, word):
    rows, cols = len(grid), len(grid[0])
    def go(r, c, i):
        if i == len(word):
            return True
        if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] != word[i]:
            return False
        grid[r][c] = "#"               # mark as used on this path
        found = any(go(r + dr, c + dc, i + 1) for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        grid[r][c] = word[i]           # undo
        return found
    return any(go(r, c, 0) for r in range(rows) for c in range(cols))

def solve_sudoku(b):
    for r in range(9):
        for c in range(9):
            if b[r][c] == 0:
                for d in range(1, 10):
                    if all(b[r][j] != d and b[j][c] != d for j in range(9)) and all(
                        b[r // 3 * 3 + i][c // 3 * 3 + j] != d for i in range(3) for j in range(3)):
                        b[r][c] = d
                        if solve_sudoku(b):
                            return True
                        b[r][c] = 0
                return False           # no digit fits: backtrack
    return True

print(len(n_queens(6)), n_queens(4))
print(word_search([list("ABCE"), list("SFCS"), list("ADEE")], "ABCCED"))
puzzle = [[5,3,0,0,7,0,0,0,0],[6,0,0,1,9,5,0,0,0],[0,9,8,0,0,0,0,6,0],[8,0,0,0,6,0,0,0,3],[4,0,0,8,0,3,0,0,1],
          [7,0,0,0,2,0,0,0,6],[0,6,0,0,0,0,2,8,0],[0,0,0,4,1,9,0,0,5],[0,0,0,0,8,0,0,7,9]]
print(solve_sudoku(puzzle), puzzle[0])
\`\`\`

Other problems with this shape: rat in a maze, graph colouring, palindrome partitioning, generate parentheses, restore IP addresses, letter combinations of a phone number, partition into k equal-sum subsets.

**Pruning ideas:** sort so large choices fail early; stop when the remaining total cannot reach the target; skip symmetric choices; cache states you have proved hopeless.`);

T("Recursion & backtracking", "meet-in-middle", "Meet in the middle and bitmask enumeration", "O(2^(n/2))", `
When n is about 40, 2ⁿ is too many but 2²⁰ is fine. Split the input in half, list every subset sum of each half, and combine the halves with sorting and binary search.

\`\`\`py
from bisect import bisect_right

def count_subsets_at_most(nums, limit):
    def sums(a):
        out = [0]
        for x in a:
            out += [s + x for s in out]
        return out
    half = len(nums) // 2
    left, right = sums(nums[:half]), sorted(sums(nums[half:]))
    return sum(bisect_right(right, limit - s) for s in left)

print(count_subsets_at_most([3, 5, 6, 7, 8, 9, 10, 12], 15))
\`\`\`

## Subsets as bitmasks
\`\`\`py
items = ["a", "b", "c"]
for mask in range(1 << len(items)):
    print(mask, [items[i] for i in range(len(items)) if mask >> i & 1])

mask = 0b1011
sub = mask
subs = []
while sub:                             # every non-empty sub-mask of mask
    subs.append(bin(sub))
    sub = (sub - 1) & mask
print(subs)
\`\`\``);

T("Greedy", "greedy-method", "Greedy: when it works and how to argue it", "usually O(n log n) for the sort", `
A greedy algorithm makes the best-looking choice now and never reconsiders. It is right only when a local best choice is always part of some overall best answer.

**How to argue it (exchange argument):** take any optimal answer that differs from yours; show you can swap in your greedy choice without making it worse. Repeat until it equals yours.

\`\`\`py
def max_meetings(intervals):           # activity selection: earliest finish first
    count, free_at = 0, float("-inf")
    for start, end in sorted(intervals, key=lambda x: x[1]):
        if start >= free_at:
            count += 1
            free_at = end
    return count

def fractional_knapsack(items, cap):   # (value, weight): best value per weight first
    total = 0
    for value, weight in sorted(items, key=lambda x: -x[0] / x[1]):
        take = min(weight, cap)
        total += value * take / weight
        cap -= take
    return total

def can_jump(nums):                    # track the farthest reachable index
    reach = 0
    for i, x in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + x)
    return True

def gas_station(gas, cost):
    if sum(gas) < sum(cost):
        return -1
    tank = start = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:                   # cannot start anywhere in start..i
            tank, start = 0, i + 1
    return start

print(max_meetings([(1, 3), (2, 4), (3, 5), (0, 6), (5, 7)]))
print(fractional_knapsack([(60, 10), (100, 20), (120, 30)], 50))
print(can_jump([2, 3, 1, 1, 4]), can_jump([3, 2, 1, 0, 4]), gas_station([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]))
\`\`\`

**Where greedy fails:** coin change with arbitrary coins (coins 1, 3, 4 and amount 6: greedy gives 4+1+1, best is 3+3) and 0/1 knapsack. If you can find a small counter-example, switch to DP.

**Common greedy keys:** earliest end time (most non-overlapping intervals), earliest start (merging), largest first (assign cookies, boats), deadline (job scheduling), ratio (fractional knapsack), difference between two options (two-city scheduling).`);

T("Greedy", "intervals", "Interval problems", "O(n log n)", `
Sort first. By **start** to merge; by **end** to keep the most.

\`\`\`py
import heapq

def merge(intervals):
    out = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out

def insert(intervals, new):
    out = []
    for i, (s, e) in enumerate(intervals):
        if e < new[0]:
            out.append([s, e])
        elif s > new[1]:
            return out + [new] + intervals[i:]
        else:
            new = [min(s, new[0]), max(e, new[1])]
    return out + [new]

def min_removals(intervals):           # keep the most that do not overlap
    kept_end, removed = float("-inf"), 0
    for s, e in sorted(intervals, key=lambda x: x[1]):
        if s >= kept_end:
            kept_end = e
        else:
            removed += 1
    return removed

def rooms_needed(intervals):           # heap of end times
    ends = []
    for s, e in sorted(intervals):
        if ends and ends[0] <= s:
            heapq.heappop(ends)
        heapq.heappush(ends, e)
    return len(ends)

def intersect(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        lo, hi = max(a[i][0], b[j][0]), min(a[i][1], b[j][1])
        if lo <= hi:
            out.append([lo, hi])
        if a[i][1] < b[j][1]:
            i += 1
        else:
            j += 1
    return out

print(merge([[1, 3], [2, 6], [8, 10], [15, 18]]), insert([[1, 3], [6, 9]], [2, 5]))
print(min_removals([[1, 2], [2, 3], [3, 4], [1, 3]]), rooms_needed([[0, 30], [5, 10], [15, 20]]))
print(intersect([[0, 2], [5, 10]], [[1, 5], [8, 12]]))
\`\`\`

Two intervals \`[a, b]\` and \`[c, d]\` overlap exactly when \`a <= d and c <= b\`.`);

T("Greedy", "sweep-line", "Sweep line", "O(n log n)", `
Turn each interval into two events, +1 at its start and −1 at its end, sort the events, and sweep while keeping a running count.

\`\`\`py
import heapq

def max_overlap(intervals):
    events = []
    for s, e in intervals:
        events.append((s, 1))
        events.append((e, -1))         # at a tie, -1 sorts first: [1,2] and [2,3] do not overlap
    best = cur = 0
    for _, delta in sorted(events):
        cur += delta
        best = max(best, cur)
    return best

def skyline(buildings):
    events = sorted([(l, -h, r) for l, r, h in buildings] + [(r, 0, 0) for _, r, _ in buildings])
    out, heap = [[0, 0]], [(0, float("inf"))]          # (negative height, ends at)
    for x, neg_h, r in events:
        while heap[0][1] <= x:
            heapq.heappop(heap)                        # drop buildings that have ended
        if neg_h:
            heapq.heappush(heap, (neg_h, r))
        if out[-1][1] != -heap[0][0]:
            out.append([x, -heap[0][0]])
    return out[1:]

print(max_overlap([(0, 30), (5, 10), (15, 20), (9, 16)]))
print(skyline([[2, 9, 10], [3, 7, 15], [5, 12, 12], [15, 20, 10], [19, 24, 8]]))
\`\`\`

Sweep line also solves: car pooling, my calendar, the number of flowers in bloom, the area of the union of rectangles, and closest pair of points.`);

T("Greedy", "huffman", "Huffman coding and other heap-driven greedy", "O(n log n)", `
Give frequent symbols short codes. Repeatedly merge the two least frequent nodes; a heap finds them.

\`\`\`py
import heapq
from collections import Counter

def huffman(text):
    heap = [[freq, i, ch] for i, (ch, freq) in enumerate(Counter(text).items())]
    heapq.heapify(heap)
    uid = len(heap)
    while len(heap) > 1:
        a, b = heapq.heappop(heap), heapq.heappop(heap)
        heapq.heappush(heap, [a[0] + b[0], uid, (a, b)])
        uid += 1
    codes = {}
    def walk(node, code):
        if isinstance(node[2], str):
            codes[node[2]] = code or "0"
        else:
            walk(node[2][0], code + "0"); walk(node[2][1], code + "1")
    walk(heap[0], "")
    return codes

def connect_ropes(lengths):            # same greedy: always join the two shortest
    heapq.heapify(lengths)
    cost = 0
    while len(lengths) > 1:
        s = heapq.heappop(lengths) + heapq.heappop(lengths)
        cost += s
        heapq.heappush(lengths, s)
    return cost

def reorganize(s):                     # no two equal neighbours: always place the most frequent
    heap = [(-c, ch) for ch, c in Counter(s).items()]
    heapq.heapify(heap)
    out, hold = [], None
    while heap:
        c, ch = heapq.heappop(heap)
        out.append(ch)
        if hold:
            heapq.heappush(heap, hold)
        hold = (c + 1, ch) if c + 1 < 0 else None
    return "".join(out) if len(out) == len(s) else ""

codes = huffman("abracadabra")
print(codes, sum(len(codes[c]) for c in "abracadabra"))
print(connect_ropes([4, 3, 2, 6]), reorganize("aaabbc"))
\`\`\`

Same family: task scheduler, IPO, minimum number of refuelling stops, course schedule III (take the course; if over time, drop the longest taken so far).`);
