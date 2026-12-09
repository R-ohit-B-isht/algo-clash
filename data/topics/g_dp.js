T("Dynamic programming", "dp-method", "Dynamic programming: the five steps", "states × work per state", `
DP applies when the answer is built from answers to smaller versions of the same problem, and those smaller versions repeat.

- **1. State**: what do you need to know to describe a sub-problem? ("index i", "index i and remaining capacity c")
- **2. Meaning**: say in words what \`dp[state]\` holds. ("the fewest coins that make amount a")
- **3. Recurrence**: how does a state follow from smaller ones? Think about the **last decision**.
- **4. Base cases**: the smallest states, answered directly.
- **5. Order and answer**: fill so that what you need is ready; say where the final answer is.

Start with plain recursion, add a cache (top-down), then convert to a table (bottom-up) if asked.

\`\`\`py
from functools import lru_cache

def coin_change_top_down(coins, amount):
    @lru_cache(maxsize=None)
    def best(a):
        if a == 0:
            return 0
        options = [best(a - c) + 1 for c in coins if c <= a]
        return min(options, default=float("inf"))
    ans = best(amount)
    return -1 if ans == float("inf") else ans

def coin_change_bottom_up(coins, amount):
    dp = [0] + [float("inf")] * amount          # dp[a] = fewest coins making a
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return -1 if dp[amount] == float("inf") else dp[amount]

print(coin_change_top_down((1, 3, 4), 6), coin_change_bottom_up([1, 2, 5], 11))
\`\`\`

**Cost** = number of states × work per state. Coin change: \`amount\` states × \`len(coins)\` each.

**Signals:** "minimum / maximum", "how many ways", "is it possible", with choices at each step, and a greedy counter-example exists.

**Space saving:** if a row only reads the previous row, keep two rows or one.`);

T("Dynamic programming", "dp-linear", "Linear DP: stairs, robber, decode, word break", "O(n) to O(n²)", `
The state is a position. Ask: what was the last step that got me here?

\`\`\`py
def climb_stairs(n):                   # ways(n) = ways(n-1) + ways(n-2)
    a, b = 1, 1
    for _ in range(n):
        a, b = b, a + b
    return a

def rob(nums):                         # best(i) = max(skip i, take i + best(i-2))
    take, skip = 0, 0
    for x in nums:
        take, skip = skip + x, max(skip, take)
    return max(take, skip)

def rob_circle(nums):                  # first and last are neighbours: solve twice
    return max(nums[0], rob(nums[1:]), rob(nums[:-1]))

def decode_ways(s):                    # "12" -> "AB" or "L"
    prev2, prev1 = 1, 0 if s[0] == "0" else 1
    for i in range(1, len(s)):
        cur = 0
        if s[i] != "0":
            cur += prev1
        if 10 <= int(s[i - 1:i + 1]) <= 26:
            cur += prev2
        prev2, prev1 = prev1, cur
    return prev1

def word_break(s, words):              # dp[i] = can s[:i] be split?
    words = set(words)
    dp = [True] + [False] * len(s)
    for i in range(1, len(s) + 1):
        dp[i] = any(dp[j] and s[j:i] in words for j in range(i))
    return dp[-1]

def max_product(nums):                 # keep both the largest and the smallest
    best = hi = lo = nums[0]
    for x in nums[1:]:
        hi, lo = max(x, hi * x, lo * x), min(x, hi * x, lo * x)
        best = max(best, hi)
    return best

print(climb_stairs(5), rob([2, 7, 9, 3, 1]), rob_circle([2, 3, 2]))
print(decode_ways("226"), word_break("leetcode", ["leet", "code"]), max_product([2, 3, -2, 4]))
\`\`\``);

T("Dynamic programming", "dp-knapsack", "Knapsack family", "O(n × capacity)", `
Items with a weight and a value; a capacity. Three variants differ only in loop order.

\`\`\`py
def knapsack_01(items, cap):           # each item at most once: capacity loop goes DOWN
    dp = [0] * (cap + 1)
    for value, weight in items:
        for c in range(cap, weight - 1, -1):
            dp[c] = max(dp[c], dp[c - weight] + value)
    return dp[cap]

def knapsack_unbounded(items, cap):    # unlimited copies: capacity loop goes UP
    dp = [0] * (cap + 1)
    for value, weight in items:
        for c in range(weight, cap + 1):
            dp[c] = max(dp[c], dp[c - weight] + value)
    return dp[cap]

def can_partition(nums):               # subset sum to half the total
    total = sum(nums)
    if total % 2:
        return False
    dp = [True] + [False] * (total // 2)
    for x in nums:
        for s in range(total // 2, x - 1, -1):
            dp[s] = dp[s] or dp[s - x]
    return dp[-1]

def ways_to_make(coins, amount):       # combinations: coins in the OUTER loop
    dp = [1] + [0] * amount
    for c in coins:
        for a in range(c, amount + 1):
            dp[a] += dp[a - c]
    return dp[amount]

def orderings_to_make(nums, target):   # permutations: amount in the OUTER loop
    dp = [1] + [0] * target
    for a in range(1, target + 1):
        dp[a] = sum(dp[a - x] for x in nums if x <= a)
    return dp[target]

def target_sum(nums, target):          # assign + or -: count subsets with sum (total + target) / 2
    total = sum(nums)
    if (total + target) % 2 or abs(target) > total:
        return 0
    want = (total + target) // 2
    dp = [1] + [0] * want
    for x in nums:
        for s in range(want, x - 1, -1):
            dp[s] += dp[s - x]
    return dp[want]

print(knapsack_01([(60, 1), (100, 2), (120, 3)], 5), knapsack_unbounded([(10, 1), (40, 3), (50, 4)], 8))
print(can_partition([1, 5, 11, 5]), ways_to_make([1, 2, 5], 5), orderings_to_make([1, 2, 3], 4), target_sum([1, 1, 1, 1, 1], 3))
\`\`\`

- **Why down for 0/1?** Going down, \`dp[c - weight]\` still holds the value from before this item, so the item is used once.
- **Bounded knapsack** (k copies): split k into 1, 2, 4, … pieces and treat each as a 0/1 item.
- Problems in disguise: last stone weight II, ones and zeroes (two capacities), perfect squares, minimum cost for tickets, rod cutting.`);

T("Dynamic programming", "dp-lis", "Longest increasing subsequence", "O(n²) DP, O(n log n) with binary search", `
\`\`\`py
from bisect import bisect_left

def lis_dp(nums):                      # dp[i] = longest ending at i
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp, default=0)

def lis_fast(nums):
    tails = []                         # tails[k] = smallest possible tail of an increasing run of length k + 1
    for x in nums:
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)

def lis_sequence(nums):                # also rebuild the sequence
    dp, prev = [1] * len(nums), [-1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i] and dp[j] + 1 > dp[i]:
                dp[i], prev[i] = dp[j] + 1, j
    i = max(range(len(nums)), key=dp.__getitem__)
    out = []
    while i != -1:
        out.append(nums[i]); i = prev[i]
    return out[::-1]

a = [10, 9, 2, 5, 3, 7, 101, 18]
print(lis_dp(a), lis_fast(a), lis_sequence(a))
\`\`\`

- Non-decreasing: use \`bisect_right\`.
- **Russian doll envelopes**: sort by width ascending and height descending, then LIS on heights.
- **Number of LIS**: keep a count alongside each length.
- Same shape: longest chain of pairs, largest divisible subset, longest string chain, maximum sum increasing subsequence, longest bitonic subsequence (LIS from the left + LIS from the right − 1).`);

T("Dynamic programming", "dp-two-strings", "Two-sequence DP: LCS, edit distance, matching", "O(m × n)", `
State: a prefix of each string. \`dp[i][j]\` answers the question for \`a[:i]\` and \`b[:j]\`. Compare the last characters.

\`\`\`py
def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]

def edit_distance(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1):
        dp[i][0] = i                   # delete everything
    for j in range(len(b) + 1):
        dp[0][j] = j                   # insert everything
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j],        # delete
                                   dp[i][j - 1],        # insert
                                   dp[i - 1][j - 1])    # replace
    return dp[-1][-1]

def longest_common_substring(a, b):    # contiguous: reset to 0 on a mismatch
    best, prev = 0, [0] * (len(b) + 1)
    for i in range(1, len(a) + 1):
        cur = [0] * (len(b) + 1)
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                cur[j] = prev[j - 1] + 1
                best = max(best, cur[j])
        prev = cur
    return best

def distinct_subsequences(s, t):       # ways to pick t out of s
    dp = [1] + [0] * len(t)
    for ch in s:
        for j in range(len(t), 0, -1):
            if t[j - 1] == ch:
                dp[j] += dp[j - 1]
    return dp[-1]

def wildcard_match(s, p):              # ? = any one, * = any run
    dp = [[False] * (len(p) + 1) for _ in range(len(s) + 1)]
    dp[0][0] = True
    for j in range(1, len(p) + 1):
        dp[0][j] = dp[0][j - 1] and p[j - 1] == "*"
    for i in range(1, len(s) + 1):
        for j in range(1, len(p) + 1):
            if p[j - 1] == "*":
                dp[i][j] = dp[i][j - 1] or dp[i - 1][j]
            else:
                dp[i][j] = dp[i - 1][j - 1] and p[j - 1] in ("?", s[i - 1])
    return dp[-1][-1]

print(lcs("abcde", "ace"), edit_distance("horse", "ros"), longest_common_substring("abcdxyz", "xyzabcd"))
print(distinct_subsequences("rabbbit", "rabbit"), wildcard_match("adceb", "*a*b"))
\`\`\`

Built on LCS: shortest common supersequence (m + n − LCS), minimum deletions to make two strings equal, longest palindromic subsequence (LCS of the string and its reverse), minimum insertions to make a palindrome, interleaving strings, regular expression matching.`);

T("Dynamic programming", "dp-grid", "Grid DP", "O(rows × cols)", `
Each cell's answer comes from the cells you could have arrived from.

\`\`\`py
def unique_paths(grid):                # 1 = obstacle; moves: right or down
    cols = len(grid[0])
    dp = [0] * cols
    dp[0] = 1
    for row in grid:
        for c in range(cols):
            if row[c]:
                dp[c] = 0
            elif c:
                dp[c] += dp[c - 1]     # from above (old dp[c]) + from the left
    return dp[-1]

def min_path_sum(grid):
    rows, cols = len(grid), len(grid[0])
    dp = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            best = min(dp[r - 1][c] if r else float("inf"), dp[r][c - 1] if c else float("inf"))
            dp[r][c] = grid[r][c] + (0 if best == float("inf") else best)
    return dp[-1][-1]

def maximal_square(grid):              # dp = side of the largest square ending at this cell
    best, prev = 0, [0] * (len(grid[0]) + 1)
    for row in grid:
        cur = [0] * (len(row) + 1)
        for c, v in enumerate(row, 1):
            if v:
                cur[c] = 1 + min(prev[c], prev[c - 1], cur[c - 1])
                best = max(best, cur[c])
        prev = cur
    return best * best

def triangle(rows):                    # bottom-up avoids edge cases
    dp = rows[-1][:]
    for row in reversed(rows[:-1]):
        dp = [x + min(dp[i], dp[i + 1]) for i, x in enumerate(row)]
    return dp[0]

print(unique_paths([[0, 0, 0], [0, 1, 0], [0, 0, 0]]), min_path_sum([[1, 3, 1], [1, 5, 1], [4, 2, 1]]))
print(maximal_square([[1, 0, 1, 0, 0], [1, 0, 1, 1, 1], [1, 1, 1, 1, 1], [1, 0, 0, 1, 0]]), triangle([[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]]))
\`\`\`

- **Longest increasing path in a matrix**: DFS with a cache; no fixed fill order exists, so top-down is easier.
- **Dungeon game**: fill from the bottom-right, because the requirement depends on the future.
- **Cherry pickup**: move two walkers at once; the state is both positions at the same step.`);

T("Dynamic programming", "dp-interval", "Interval DP", "O(n³)", `
The state is a range \`[i, j]\`. Solve short ranges first, and try every split point or every "last action" inside the range.

\`\`\`py
from functools import lru_cache

def burst_balloons(nums):
    a = [1] + nums + [1]
    @lru_cache(maxsize=None)
    def best(l, r):                    # balloons strictly between l and r
        return max((a[l] * a[k] * a[r] + best(l, k) + best(k, r) for k in range(l + 1, r)), default=0)
    return best(0, len(a) - 1)         # k is the LAST balloon burst in the range

def matrix_chain(dims):                # matrices i has shape dims[i] x dims[i+1]
    n = len(dims) - 1
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            dp[i][j] = min(dp[i][k] + dp[k + 1][j] + dims[i] * dims[k + 1] * dims[j + 1] for k in range(i, j))
    return dp[0][n - 1]

def longest_palindromic_subsequence(s):
    n = len(s)
    dp = [[0] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):
        dp[i][i] = 1
        for j in range(i + 1, n):
            dp[i][j] = dp[i + 1][j - 1] + 2 if s[i] == s[j] else max(dp[i + 1][j], dp[i][j - 1])
    return dp[0][n - 1]

def min_palindrome_cuts(s):
    n = len(s)
    pal = [[False] * n for _ in range(n)]
    cuts = list(range(n))
    for j in range(n):
        for i in range(j + 1):
            if s[i] == s[j] and (j - i < 2 or pal[i + 1][j - 1]):
                pal[i][j] = True
                cuts[j] = 0 if i == 0 else min(cuts[j], cuts[i - 1] + 1)
    return cuts[-1]

print(burst_balloons([3, 1, 5, 8]), matrix_chain([10, 30, 5, 60]))
print(longest_palindromic_subsequence("bbbab"), min_palindrome_cuts("aab"))
\`\`\`

Same family: stone game, minimum cost to merge stones, minimum score triangulation, strange printer, optimal binary search tree, egg drop.`);

T("Dynamic programming", "dp-stocks", "Stock problems as a state machine", "O(n) or O(n × k)", `
Each day you are in one of a few states (holding, not holding, cooling down). Write how each state follows from yesterday's states.

\`\`\`py
def one_trade(prices):
    low, best = float("inf"), 0
    for p in prices:
        low = min(low, p)
        best = max(best, p - low)
    return best

def unlimited(prices):                 # take every rise
    return sum(max(0, b - a) for a, b in zip(prices, prices[1:]))

def with_cooldown(prices):
    hold, sold, rest = float("-inf"), 0, 0
    for p in prices:
        hold, sold, rest = max(hold, rest - p), hold + p, max(rest, sold)
    return max(sold, rest)

def with_fee(prices, fee):
    hold, cash = float("-inf"), 0
    for p in prices:
        hold, cash = max(hold, cash - p), max(cash, hold + p - fee)
    return cash

def at_most_k(prices, k):
    hold = [float("-inf")] * (k + 1)   # hold[j] = best while holding the j-th purchase
    cash = [0] * (k + 1)               # cash[j] = best after j completed sales
    for p in prices:
        for j in range(1, k + 1):
            hold[j] = max(hold[j], cash[j - 1] - p)
            cash[j] = max(cash[j], hold[j] + p)
    return cash[k]

p = [3, 3, 5, 0, 0, 3, 1, 4]
print(one_trade(p), unlimited(p), with_cooldown([1, 2, 3, 0, 2]), with_fee([1, 3, 2, 8, 4, 9], 2), at_most_k(p, 2))
\`\`\`

All six classic stock problems are this one template with different transitions.`);

T("Dynamic programming", "dp-bitmask", "Bitmask DP", "O(2ⁿ × n)", `
When n ≤ about 20 and the state is "which items have been used", store that set as the bits of an integer.

\`\`\`py
from functools import lru_cache

def tsp(dist):                         # shortest tour visiting every city, starting and ending at 0
    n = len(dist)
    @lru_cache(maxsize=None)
    def go(mask, last):
        if mask == (1 << n) - 1:
            return dist[last][0]
        return min(dist[last][nxt] + go(mask | 1 << nxt, nxt) for nxt in range(n) if not mask >> nxt & 1)
    return go(1, 0)

def assign_jobs(cost):                 # worker i gets one job; minimise total cost
    n = len(cost)
    dp = [float("inf")] * (1 << n)
    dp[0] = 0
    for mask in range(1 << n):
        worker = bin(mask).count("1")  # workers 0..worker-1 already have jobs
        if worker < n:
            for job in range(n):
                if not mask >> job & 1:
                    dp[mask | 1 << job] = min(dp[mask | 1 << job], dp[mask] + cost[worker][job])
    return dp[-1]

def can_split_k_equal(nums, k):
    total = sum(nums)
    if total % k:
        return False
    side = total // k
    @lru_cache(maxsize=None)
    def go(mask, filled):              # filled = amount in the bucket being filled
        if mask == (1 << len(nums)) - 1:
            return True
        return any(not mask >> i & 1 and filled + x <= side and go(mask | 1 << i, (filled + x) % side) for i, x in enumerate(nums))
    return go(0, 0)

print(tsp([[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]]))
print(assign_jobs([[9, 2, 7], [6, 4, 3], [5, 8, 1]]), can_split_k_equal([4, 3, 2, 3, 5, 2, 1], 4))
\`\`\``);

T("Dynamic programming", "dp-trees-digits", "DP on trees, digit DP, probability DP", "O(n) / O(digits × states)", `
## DP on trees
Each node returns a small tuple of answers for its subtree.

\`\`\`py
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def rob_tree(root):
    def go(node):                      # (best if this node is taken, best if skipped)
        if not node:
            return 0, 0
        lt, ls = go(node.left)
        rt, rs = go(node.right)
        return node.val + ls + rs, max(lt, ls) + max(rt, rs)
    return max(go(root))

print(rob_tree(Node(3, Node(2, None, Node(3)), Node(3, None, Node(1)))))
\`\`\`

## Digit DP
Count numbers up to N with some property by building the number digit by digit. The state is the position, whether you are still "tight" against N's prefix, and whatever the property needs.

\`\`\`py
from functools import lru_cache

def count_without_digit(n, banned):    # numbers in 1..n that do not contain the digit
    s = str(n)
    @lru_cache(maxsize=None)
    def go(i, tight, started):
        if i == len(s):
            return 1 if started else 0
        total = 0
        for d in range(0, (int(s[i]) if tight else 9) + 1):
            if d == banned and (started or d):
                continue
            total += go(i + 1, tight and d == int(s[i]), started or d > 0)
        return total
    return go(0, True, False)

print(count_without_digit(100, 4), sum("4" not in str(x) for x in range(1, 101)))
\`\`\`

## Probability and expected value
The recurrence is a weighted average of the next states.

\`\`\`py
from functools import lru_cache

def knight_stays(n, k, r, c):          # probability a knight is still on an n x n board after k moves
    moves = [(1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1)]
    @lru_cache(maxsize=None)
    def p(k, r, c):
        if not (0 <= r < n and 0 <= c < n):
            return 0.0
        if k == 0:
            return 1.0
        return sum(p(k - 1, r + dr, c + dc) for dr, dc in moves) / 8
    return p(k, r, c)

def expected_rolls_to_reach(target):   # expected dice rolls until the running total is at least target
    @lru_cache(maxsize=None)
    def e(left):
        return 0 if left <= 0 else 1 + sum(e(left - d) for d in range(1, 7)) / 6
    return e(target)

print(round(knight_stays(3, 2, 0, 0), 4), round(expected_rolls_to_reach(10), 3))
\`\`\``);

T("Dynamic programming", "dp-catalog", "DP pattern catalogue", "reference", `
Find the family, then reuse its state.

| Family | State | Examples |
| --- | --- | --- |
| Linear | dp[i] | climbing stairs, house robber, decode ways, jump game, word break |
| Kadane-style | best ending here | maximum subarray, maximum product, longest turbulent subarray |
| 0/1 knapsack | dp[capacity], loop down | partition equal subset, target sum, last stone weight II |
| Unbounded knapsack | dp[capacity], loop up | coin change, perfect squares, rod cutting |
| LIS | dp[i] over earlier j | LIS, envelopes, longest chain, largest divisible subset |
| Two sequences | dp[i][j] over prefixes | LCS, edit distance, interleaving, regex and wildcard |
| Grid | dp[r][c] | unique paths, minimum path sum, maximal square |
| Palindromes | dp[i][j] over a range | longest palindromic substring/subsequence, minimum cuts |
| Interval | dp[i][j] with split k | burst balloons, matrix chain, merge stones |
| State machine | dp[day][state] | stocks, paint house, delete and earn |
| Bitmask | dp[mask] | travelling salesman, assignment, k equal subsets |
| Tree | tuple per node | house robber III, tree cameras, diameter |
| Digit | (position, tight, …) | count numbers with a digit property |
| Game | best score difference | stone game, predict the winner, can I win |
| Counting | ways[state] | unique BSTs (Catalan), domino tiling, dice rolls with target |

**Game DP in one line:** \`score(state) = max over moves of (gain − score(next state))\`: your best lead is your gain minus the opponent's best lead afterwards.

\`\`\`py
from functools import lru_cache

def first_player_lead(piles):          # take from either end
    @lru_cache(maxsize=None)
    def lead(i, j):
        if i > j:
            return 0
        return max(piles[i] - lead(i + 1, j), piles[j] - lead(i, j - 1))
    return lead(0, len(piles) - 1)

def unique_bsts(n):                    # Catalan numbers
    dp = [1] + [0] * n
    for size in range(1, n + 1):
        dp[size] = sum(dp[left] * dp[size - 1 - left] for left in range(size))
    return dp[n]

print(first_player_lead((5, 3, 4, 5)), [unique_bsts(i) for i in range(1, 7)])
\`\`\``);
