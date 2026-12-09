G("algo", "Dynamic Programming", "take-or-skip", "Take or skip", "The simplest DP shape: at each item, the best of taking it or leaving it.", { mins: 6, level: "Beginner",
  learn: ["The state: best answer using the first i items", "The recurrence: skip, or take and jump back two", "Two variables instead of an array", "Circular street and delete-and-earn"],
  q: [["House robber recurrence?", "`best[i] = max(best[i−1], best[i−2] + value[i])`."], ["Houses in a circle?", "The first and last cannot both be taken: answer = max(rob houses 0..n−2, rob houses 1..n−1)."]],
  pr: ["climbing-stairs", "min-cost-climbing-stairs", "house-robber", "house-robber-ii", "delete-and-earn"],
  code: `
def rob(values):
    prev = cur = 0                   # best up to i-2, best up to i-1
    for v in values:
        prev, cur = cur, max(cur, prev + v)
    return cur

def rob_circle(values):
    if len(values) == 1:
        return values[0]
    return max(rob(values[:-1]), rob(values[1:]))

print(rob([2, 7, 9, 3, 1]), rob_circle([2, 3, 2]))   # 12 3` }, [
  { t: "No two neighbours", k: "Problem", x: "Pick values from a row to maximise the sum, but never two adjacent ones. Greedy \"take the biggest\" fails; trying all subsets is 2ⁿ.", s: { t: "bars", a: [2, 7, 9, 3, 1], ok: [0, 2, 4], say: "2 + 9 + 1 = 12" } },
  { t: "One decision per item", k: "Recurrence", x: "For item i there are two options. **Skip** it: the answer is the best for the first i − 1. **Take** it: its value plus the best for the first i − 2.", hl: [3, 4], n: ["key", "best[i] = max(best[i−1], best[i−2] + value[i])."], s: [{ t: "arr", a: [2, 7, 9, 3, 1], lab: "values", hi: [2] }, { t: "arr", a: [2, 7, 11, 11, 12], lab: "best so far", hi: [2], ok: [0], bad: [1], say: "max(7, 2 + 9) = 11" }] },
  { t: "Two variables are enough", k: "Space", x: "Each answer looks back only two steps, so keep `prev` and `cur` and slide them along.", hl: [2, 3, 4, 5], st: [["Time", "O(n)", "ok"], ["Space", "O(1)", "ok"]], s: { t: "arr", a: [2, 7, 11, 11, 12], ok: [4], p: { prev: 3, cur: 4 } } },
  { t: "Same shape, new costume", k: "Recap", x: "**Circle**: run it twice, once without the first house, once without the last. **Delete and earn**: total the points per value; taking v forbids v − 1 and v + 1, which is this problem on the value line. **Climbing stairs**: same look-back with + instead of max.", hl: [7, 8, 9, 10], s: { t: "arr", a: [2, 3, 2], bad: [0, 2], ok: [1], say: "ends are neighbours → 3" } },
]);
G("algo", "Dynamic Programming", "stock-states", "State machines: buying and selling", "When each day you are in one of a few states, keep the best value for each state.", { mins: 7, level: "Intermediate",
  learn: ["One transaction: lowest price so far", "Unlimited: holding and not-holding states", "Cooldown and fees as extra states or costs", "Drawing the state diagram first"],
  q: [["What are the two states for unlimited transactions?", "`hold` (best profit while owning a share) and `cash` (best profit while not owning one)."], ["How does a fee change the code?", "Subtract it once per round trip, for example when selling: `cash = max(cash, hold + price − fee)`."]],
  pr: ["best-time-to-buy-and-sell-stock", "best-time-to-buy-and-sell-stock-ii", "best-time-to-buy-and-sell-stock-with-cooldown"],
  code: `
def one_trade(prices):
    low, best = prices[0], 0
    for p in prices:
        low = min(low, p)
        best = max(best, p - low)
    return best

def with_cooldown(prices):
    hold, sold, rest = float("-inf"), 0, 0
    for p in prices:
        hold, sold, rest = max(hold, rest - p), hold + p, max(rest, sold)
    return max(sold, rest)

print(one_trade([7, 1, 5, 3, 6, 4]))    # 5
print(with_cooldown([1, 2, 3, 0, 2]))   # 3` }, [
  { t: "One buy, one sell", k: "Simple", x: "The best sale today uses the **lowest price seen so far**. Track that minimum and the best gap in one pass.", hl: [1, 2, 3, 4, 5, 6], s: { t: "bars", a: [7, 1, 5, 3, 6, 4], ok: [4], hi: [1], say: "buy 1 · sell 6 · profit 5" } },
  { t: "States instead of choices", k: "Idea", x: "With many trades and rules, ask \"what situation am I in at the end of today?\" **Holding** a share, **just sold**, or **resting**. Keep the best profit for each.", n: ["key", "Draw the states and arrows. Each arrow is one term in a max()."], s: { t: "graph", n: { rest: [0, 0], hold: [2, 0], sold: [1, 1.5] }, e: [["rest", "hold"], ["hold", "sold"], ["sold", "rest"]], dir: true, hi: ["hold"], say: "buy → sell → cooldown" } },
  { t: "Update all states each day", k: "Loop", x: "`hold` = keep holding, or buy from rest. `sold` = sell what you held. `rest` = keep resting, or come off a sale. Update them together so each uses yesterday's values.", hl: [8, 9, 10, 11, 12], s: { t: "grid", g: [[-1, -1, -1, 1, 1], ["−∞", 1, 2, -1, 3], [0, 0, 1, 2, 2]], rl: ["hold", "sold", "rest"], cl: ["1", "2", "3", "0", "2"], c: { "1,4": "ok" }, say: "best = 3" } },
  { t: "Recap", k: "Recap", x: "Unlimited trades without cooldown needs just `hold` and `cash` (or: add every upward step). At most k trades adds a trade counter to the state. A fee is subtracted on the sell arrow.", st: [["Time", "O(n · states)", "ok"], ["Space", "O(states)"]], s: { t: "bars", a: [1, 2, 3, 0, 2], ok: [0, 1, 3, 4], bad: [2], say: "buy 1, sell 2, wait, buy 0, sell 2" } },
]);
G("algo", "Dynamic Programming", "subset-sum", "Subset sum", "Can some of the numbers add up to a target? A knapsack with yes/no cells.", { mins: 7, level: "Intermediate",
  learn: ["reachable[s]: can sum s be made", "Why the loop over sums runs backwards", "Partition into two equal halves", "Counting ways and target sum"],
  q: [["Why iterate sums from high to low?", "So each number is used at most once: `reach[s − v]` is still the value from before this number."], ["Equal partition of an odd total?", "Impossible: return False immediately."]],
  pr: ["partition-equal-subset-sum", "target-sum", "last-stone-weight-ii", "partition-to-k-equal-sum-subsets"],
  code: `
def can_make(nums, target):
    reach = [True] + [False] * target
    for v in nums:
        for s in range(target, v - 1, -1):     # backwards: use v once
            if reach[s - v]:
                reach[s] = True
    return reach[target]

def can_partition(nums):
    total = sum(nums)
    return total % 2 == 0 and can_make(nums, total // 2)

def count_ways(nums, target):
    ways = [1] + [0] * target
    for v in nums:
        for s in range(target, v - 1, -1):
            ways[s] += ways[s - v]
    return ways[target]

print(can_partition([1, 5, 11, 5]), count_ways([1, 2, 3, 4], 5))   # True 2` }, [
  { t: "Split into equal halves", k: "Problem", x: "Can `[1, 5, 11, 5]` be split into two groups with the same sum? The total is 22, so the question is: can **some subset make 11**?", s: { t: "arr", a: [1, 5, 11, 5], ok: [2], hi: [0, 1, 3], say: "11 = 1 + 5 + 5" } },
  { t: "Which sums are reachable?", k: "State", x: "Keep a row of booleans: `reach[s]` is True if some subset of the numbers seen so far adds to s. Start with only 0 reachable. Each new number v turns on `s` wherever `s − v` was on.", hl: [2, 3, 4, 5, 6], s: { t: "grid", g: [[0, 1, 2, 3, 4, 5], ["T", "T", "·", "·", "·", "T"], [6, 7, 8, 9, 10, 11], ["T", "·", "·", "·", "·", "·"]], rl: ["sum", "reach", "sum", "reach"], lab: "after 1, 5", c: { "1,0": "ok", "1,1": "ok", "1,5": "ok", "3,0": "ok" } } },
  { t: "Go backwards", k: "Detail", x: "Scanning sums upward would let the same number be used twice in one pass (5 turns on 5, then 5 turns on 10). Scanning **downward** reads only values from before this number.", hl: [4], n: ["warn", "Downward loop = each item once (0/1 knapsack). Upward loop = unlimited use (coin change)."], s: { t: "grid", g: [[0, 1, 2, 3, 4, 5], ["T", "T", "·", "·", "·", "T"], [6, 7, 8, 9, 10, 11], ["T", "·", "·", "·", "T", "T"]], rl: ["sum", "reach", "sum", "reach"], lab: "after 1, 5, 11, 5", c: { "3,5": "ok", "3,4": "hi" } }, st: [["Time", "O(n · target)"], ["Space", "O(target)", "ok"]] },
  { t: "Recap", k: "Recap", x: "Swap `True/False` for counts and `or` for `+` to count the subsets. **Target sum** (assign + or − to each number) becomes: count subsets with sum `(total + target) / 2`. **Last stone weight II**: find the reachable sum closest to half the total.", hl: [13, 14, 15, 16, 17, 18], s: { t: "grid", g: [["1 + 4", "2 + 3"]], lab: "subsets of [1, 2, 3, 4] that make 5" } },
]);
G("algo", "Dynamic Programming", "string-prefix-dp", "DP over string prefixes", "dp[i] answers the question for the first i characters; try every last piece.", { mins: 7, level: "Intermediate",
  learn: ["The state: the first i characters", "Word break: is some last word valid and the rest breakable", "Decode ways: last one or two digits", "Empty prefix as the base case"],
  q: [["Why is `dp[0]` True (or 1)?", "The empty prefix is trivially breakable; it lets the first word or digit be counted."], ["In decode ways, when can two digits be taken together?", "When they form a number from 10 to 26."]],
  pr: ["word-break", "decode-ways", "word-break-ii"],
  code: `
def word_break(s, words):
    words = set(words)
    ok = [True] + [False] * len(s)
    for i in range(1, len(s) + 1):
        for j in range(i):
            if ok[j] and s[j:i] in words:      # s[:j] works and s[j:i] is a word
                ok[i] = True
                break
    return ok[len(s)]

def decode_ways(s):
    ways = [1] + [0] * len(s)
    for i in range(1, len(s) + 1):
        if s[i - 1] != "0":
            ways[i] += ways[i - 1]             # last digit alone
        if i >= 2 and 10 <= int(s[i - 2:i]) <= 26:
            ways[i] += ways[i - 2]             # last two digits together
    return ways[len(s)]

print(word_break("applepie", ["apple", "pie", "app"]), decode_ways("226"))   # True 3` }, [
  { t: "Can it be split into words?", k: "Problem", x: "Is `applepie` a sequence of dictionary words? Backtracking retries the same suffix many times. Ask a smaller question instead: is the **first i characters** breakable?", s: { t: "arr", a: ["a", "p", "p", "l", "e", "p", "i", "e"], win: [0, 4], hi: [5, 6, 7], say: "apple | pie" } },
  { t: "Try every last word", k: "Recurrence", x: "`ok[i]` is True if there is a cut `j` where `ok[j]` is True and `s[j:i]` is a word. `ok[0]` is True: nothing left to break.", hl: [3, 4, 5, 6, 7, 8], n: ["key", "Prefix answer = some earlier prefix answer + one valid last piece."], s: { t: "grid", g: [["T", "·", "·", "T", "·", "T", "·", "·", "T"]], cl: ["0", "1", "2", "3", "4", "5", "6", "7", "8"], rl: ["ok"], c: { "0,3": "hi", "0,5": "ok", "0,8": "ok" }, say: "app · apple · apple+pie" }, st: [["Time", "O(n²) lookups"]] },
  { t: "Counting decodings", k: "Decode", x: "With A=1 … Z=26, how many ways to read `226`? The last piece is one digit (if not 0) or two digits (if 10..26). Add the counts of what remains.", hl: [11, 12, 13, 14, 15, 16, 17, 18], s: { t: "grid", g: [[1, 1, 2, 3]], cl: ["\"\"", "2", "22", "226"], rl: ["ways"], c: { "0,3": "ok" }, say: "2|2|6, 22|6, 2|26" }, st: [["Time", "O(n)", "ok"]] },
]);
G("algo", "Dynamic Programming", "palindrome-dp", "Palindrome DP", "A table over (start, end) filled from short substrings to long ones.", { mins: 6, level: "Intermediate",
  learn: ["is_pal[i][j] from the inside out", "Filling by length", "Longest palindromic subsequence", "Substring versus subsequence"],
  q: [["When is `s[i..j]` a palindrome?", "`s[i] == s[j]` and the inside `s[i+1..j−1]` is a palindrome (or the length is at most 2)."], ["Subsequence recurrence when the ends differ?", "`max(dp[i+1][j], dp[i][j−1])`: drop one end."]],
  pr: ["longest-palindromic-substring", "palindromic-substrings", "longest-palindromic-subsequence", "palindrome-partitioning-ii"],
  code: `
def longest_pal_subseq(s):
    n = len(s)
    dp = [[0] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):             # start, from the right
        dp[i][i] = 1
        for j in range(i + 1, n):              # end
            if s[i] == s[j]:
                dp[i][j] = dp[i + 1][j - 1] + 2
            else:
                dp[i][j] = max(dp[i + 1][j], dp[i][j - 1])
    return dp[0][n - 1]

print(longest_pal_subseq("bbbab"))   # 4` }, [
  { t: "Substring or subsequence", k: "Problem", x: "A **substring** is contiguous; a **subsequence** may skip letters. In `bbbab` the longest palindromic substring is `bbb` (3) but the longest palindromic subsequence is `bbbb` (4).", s: { t: "arr", a: ["b", "b", "b", "a", "b"], ok: [0, 1, 2, 4], bad: [3], say: "skip a → bbbb" } },
  { t: "State: a pair of ends", k: "State", x: "`dp[i][j]` is the answer for `s[i..j]`. If the two end letters match, they wrap the best answer inside: `dp[i+1][j−1] + 2`. Otherwise drop one end and keep the better result.", hl: [7, 8, 9, 10], n: ["key", "Two ends → a 2D table indexed by (start, end)."], s: { t: "grid", g: [[1, 2, 3, 3, 4], ["", 1, 2, 2, 3], ["", "", 1, 1, 3], ["", "", "", 1, 1], ["", "", "", "", 1]], rl: ["i=0", "1", "2", "3", "4"], cl: ["j=0", "1", "2", "3", "4"], c: { "0,4": "ok", "1,3": "hi" }, say: "dp[0][4] = dp[1][3] + 2" } },
  { t: "Fill order", k: "Order", x: "Each cell needs the cell below, the cell to the left and the one diagonally below-left. So fill `i` from the bottom up and `j` from left to right, or equivalently by increasing length.", hl: [4, 5, 6], st: [["Time", "O(n²)"], ["Space", "O(n²)"]], s: { t: "grid", g: [["", "", "←", "●"], ["", "", "↙", "↓"]], lab: "a cell reads from left, below and diagonal" } },
]);
G("algo", "Dynamic Programming", "interval-dp", "Interval DP", "Solve every sub-range by choosing the last thing that happens inside it.", { mins: 8, level: "Advanced",
  learn: ["The state: a range (i, j)", "Choosing the last operation, not the first", "Filling by increasing length", "Burst balloons, cutting a stick, matrix chain"],
  q: [["Why choose the *last* balloon to burst in a range?", "Then the two sides never interact: the last balloon separates them, and its neighbours at that moment are the range borders."], ["Typical cost?", "O(n³): n² ranges, each trying up to n split points."]],
  pr: ["burst-balloons", "minimum-cost-to-cut-a-stick", "stone-game"],
  code: `
def max_coins(nums):
    a = [1] + nums + [1]                       # borders that are never burst
    n = len(a)
    dp = [[0] * n for _ in range(n)]           # dp[i][j]: best for balloons strictly between i and j
    for length in range(2, n):
        for i in range(n - length):
            j = i + length
            for k in range(i + 1, j):          # k is the LAST balloon burst in (i, j)
                dp[i][j] = max(dp[i][j], dp[i][k] + a[i] * a[k] * a[j] + dp[k][j])
    return dp[0][n - 1]

print(max_coins([3, 1, 5, 8]))   # 167` }, [
  { t: "Order changes everything", k: "Problem", x: "Bursting balloon k earns `left × k × right`, using its **current** neighbours. Bursting one changes the neighbours of others, so the order matters and there are n! orders.", s: { t: "arr", a: [1, 3, 1, 5, 8, 1], dim: [0, 5], hi: [2], say: "burst 1 first: 3 × 1 × 5 = 15" } },
  { t: "Think about the last one", k: "Idea", x: "Choosing the first balloon merges the two sides into a new problem. Choose the **last** balloon in a range instead: everything else in the range is gone by then, so its neighbours are the two borders, and the left and right parts were solved separately.", hl: [8, 9], n: ["key", "dp[i][j] = max over k of dp[i][k] + a[i]·a[k]·a[j] + dp[k][j]."], s: { t: "arr", a: [1, 3, 1, 5, 8, 1], dim: [0, 5], ok: [4], win: [1, 3], say: "8 last: 1 × 8 × 1, plus the left range" } },
  { t: "Short ranges first", k: "Order", x: "A range depends on shorter ranges inside it. Loop over the length, then the start, then the split point.", hl: [5, 6, 7, 8], st: [["Ranges", "O(n²)"], ["Time", "O(n³)"]], s: { t: "grid", g: [[0, 0, 3, 30, 159, 167], ["", 0, 0, 15, 135, 159], ["", "", 0, 0, 40, 48], ["", "", "", 0, 0, 40], ["", "", "", "", 0, 0]], rl: ["i=0", "1", "2", "3", "4"], cl: ["j=0", "1", "2", "3", "4", "5"], c: { "0,5": "ok" }, say: "answer dp[0][5] = 167" } },
  { t: "Recap", k: "Recap", x: "Clues: operations on a line whose cost depends on what is adjacent, and \"merge / cut / burst in the best order\". Same skeleton: cutting a stick (k is the first cut), matrix chain multiplication, merging stones, two-player games taking from the ends.", s: { t: "grid", g: [["burst balloons", "last balloon"], ["cut a stick", "first cut"], ["matrix chain", "last multiplication"]], cl: ["problem", "what k means"] } },
]);
G("algo", "Dynamic Programming", "bitmask-dp", "Bitmask DP", "When n is at most about 20, a set of used items fits in one integer and can be a DP state.", { mins: 8, level: "Advanced",
  learn: ["A subset as the bits of an integer", "State: (set visited, where I am)", "Travelling salesman in O(2ⁿ · n²)", "Recognising it from n ≤ 20"],
  q: [["How do you test and add item j in a mask?", "Test: `mask >> j & 1`. Add: `mask | (1 << j)`."], ["Why is bitmask DP better than trying all orders?", "n! orders collapse into 2ⁿ sets: the order in which a set was visited does not matter, only the set and the current position."]],
  pr: ["partition-to-k-equal-sum-subsets", "matchsticks-to-square", "find-unique-binary-string"],
  code: `
def tsp(dist):
    n = len(dist)
    INF = float("inf")
    best = [[INF] * n for _ in range(1 << n)]  # best[mask][last]
    best[1][0] = 0                             # only city 0 visited, standing at 0
    for mask in range(1 << n):
        for last in range(n):
            if best[mask][last] == INF:
                continue
            for nxt in range(n):
                if mask >> nxt & 1:
                    continue                   # already visited
                m2 = mask | (1 << nxt)
                best[m2][nxt] = min(best[m2][nxt], best[mask][last] + dist[last][nxt])
    full = (1 << n) - 1
    return min(best[full][j] + dist[j][0] for j in range(n))

d = [[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]]
print(tsp(d))   # 80` }, [
  { t: "Visit everything once", k: "Problem", x: "Shortest round trip through 4 cities. Trying every order is n!: fine for 4, hopeless for 15 (over a trillion).", s: { t: "graph", n: { A: [0, 0], B: [2, 0], C: [0, 1.6], D: [2, 1.6] }, e: [["A", "B"], ["A", "C"], ["A", "D"], ["B", "C"], ["B", "D"], ["C", "D"]], hi: ["A"], eh: [["A", "B"], ["B", "D"], ["C", "D"], ["A", "C"]], say: "A → B → D → C → A = 80" } },
  { t: "A set in one integer", k: "Mask", x: "Bit j is 1 when city j has been visited. `0b0101` means cities 0 and 2. Sets become array indexes, and adding a city is one OR.", n: ["key", "n ≤ 20 in the constraints is the clue: 2²⁰ is about a million states."], s: { t: "grid", g: [[0, 1, 0, 1]], cl: ["city 3", "city 2", "city 1", "city 0"], rl: ["mask 5"], c: { "0,1": "ok", "0,3": "ok" }, say: "visited {0, 2}" } },
  { t: "State: set + position", k: "DP", x: "`best[mask][last]` is the shortest way to have visited exactly the cities in `mask`, ending at `last`. How those cities were ordered no longer matters. From each state, go to any unvisited city.", hl: [6, 7, 8, 9, 10, 11, 12, 13, 14], s: { t: "grid", g: [["0001", "A", 0], ["0011", "B", 10], ["1011", "D", 35], ["1111", "C", 65]], cl: ["mask", "last", "cost"], c: { "3,2": "hi" }, say: "+ 15 back to A = 80" }, st: [["States", "2ⁿ · n"], ["Time", "O(2ⁿ · n²)"]] },
  { t: "Recap", k: "Recap", x: "Use it for assigning n jobs to n workers, partitioning into k equal groups, shortest path visiting all nodes, and any \"choose an order for at most 20 things\" where only the **set used so far** affects the future.", s: { t: "bars", a: [24, 64], lab: "n = 4: orders vs states", ok: [1], say: "n = 15: 1.3 trillion vs 490 thousand" } },
]);
G("algo", "Dynamic Programming", "tree-dp", "DP on trees", "Each node returns a small summary to its parent; the answer is assembled on the way up.", { mins: 7, level: "Intermediate",
  learn: ["Post-order: children first, then the node", "Return one thing, record another", "Diameter and maximum path sum", "Two states per node: taken or not"],
  q: [["In diameter, what does a node return and what does it record?", "It returns its height (one branch only). It records left height + right height as a candidate answer."], ["House robber on a tree?", "Each node returns a pair: best if robbed, best if not robbed."]],
  pr: ["diameter-of-binary-tree", "binary-tree-maximum-path-sum", "house-robber-iii", "maximum-depth-of-binary-tree"],
  code: `
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def max_path_sum(root):
    best = float("-inf")
    def down(node):                      # best path that starts at node and goes down
        nonlocal best
        if not node:
            return 0
        left = max(down(node.left), 0)   # a negative branch is not worth taking
        right = max(down(node.right), 0)
        best = max(best, left + node.val + right)   # path bending at this node
        return node.val + max(left, right)          # only one branch goes up
    down(root)
    return best

def rob(node):                           # returns (take node, skip node)
    if not node:
        return 0, 0
    lt, ls = rob(node.left)
    rt, rs = rob(node.right)
    return node.val + ls + rs, max(lt, ls) + max(rt, rs)

t = Node(-10, Node(9), Node(20, Node(15), Node(7)))
print(max_path_sum(t), max(rob(t)))   # 42 31` }, [
  { t: "Paths that bend", k: "Problem", x: "Find the path with the largest sum; it may start and end anywhere. The best path here goes 15 → 20 → 7 and never touches the root.", s: { t: "tree", n: [["a", -10, null], ["b", 9, "a"], ["c", 20, "a"], ["d", 15, "c"], ["e", 7, "c"]], ok: ["c", "d", "e"], eh: [["c", "d"], ["c", "e"]], say: "15 + 20 + 7 = 42" } },
  { t: "Return one thing, record another", k: "Idea", x: "A parent can extend only a path that goes **straight down** one side, so each node **returns** `val + max(left, right)`. But the best path may **bend** at this node, so it also **records** `left + val + right`.", hl: [10, 11, 12, 13], n: ["key", "What you return to the parent and what you compare with the answer are different values."], s: { t: "tree", n: [["a", -10, null], ["b", 9, "a"], ["c", 20, "a"], ["d", 15, "c"], ["e", 7, "c"]], hi: ["c"], ok: ["d"], dim: ["e"], eh: [["c", "d"]], say: "20 returns 35 · records 42" } },
  { t: "Children before parents", k: "Order", x: "This is a post-order walk: a node needs its children's summaries first. Every node is visited once.", hl: [7, 8, 9, 14, 15], st: [["Time", "O(n)", "ok"], ["Space", "O(height)"]], s: { t: "tree", n: [["a", "25", null], ["b", "9", "a"], ["c", "35", "a"], ["d", "15", "c"], ["e", "7", "c"]], hi: ["a"], lab: "value each node returns" } },
  { t: "Two states per node", k: "Variant", x: "When a node's choice restricts its children (rob a house: its children are off limits), return **a pair**: best if this node is taken, best if it is skipped. The parent combines the pairs.", hl: [17, 18, 19, 20, 21, 22], s: { t: "tree", n: [["a", -10, null], ["b", 9, "a"], ["c", 20, "a"], ["d", 15, "c"], ["e", 7, "c"]], ok: ["b", "d", "e"], bad: ["a", "c"], say: "skip −10 and 20: 9 + 15 + 7 = 31" } },
]);
G("algo", "Greedy Algorithms", "jump-game", "Jump game", "Track the farthest index you can reach; never look back.", { mins: 5, level: "Intermediate",
  learn: ["Farthest reach as the only state", "Stuck when the index passes the reach", "Fewest jumps: count the levels"],
  q: [["When are you stuck?", "When the current index is greater than the farthest reachable index."], ["How does the minimum-jumps version relate to BFS?", "All indexes reachable with j jumps form one level; when you pass the end of the level, take one more jump to the farthest point seen."]],
  pr: ["jump-game", "jump-game-ii", "jump-game-vii"],
  code: `
def can_reach(a):
    far = 0
    for i, step in enumerate(a):
        if i > far:
            return False             # a gap we cannot cross
        far = max(far, i + step)
    return True

def min_jumps(a):
    jumps = end = far = 0
    for i in range(len(a) - 1):
        far = max(far, i + a[i])
        if i == end:                 # finished the current level
            jumps += 1
            end = far
    return jumps

print(can_reach([2, 3, 1, 1, 4]), can_reach([3, 2, 1, 0, 4]), min_jumps([2, 3, 1, 1, 4]))   # True False 2` }, [
  { t: "Can you reach the end?", k: "Problem", x: "Each number is the longest jump allowed from that index. DP over \"can I reach i\" is O(n²). A single number does the job: the **farthest index reachable so far**.", s: { t: "arr", a: [2, 3, 1, 1, 4], p: { i: 0 }, win: [0, 2], say: "from 0 reach up to 2" } },
  { t: "Extend the reach", k: "Greedy", x: "At each index inside the reach, update `far = max(far, i + a[i])`. Index 1 extends the reach to 4, the last index.", hl: [2, 3, 6], s: { t: "arr", a: [2, 3, 1, 1, 4], hi: [1], win: [0, 4], ok: [4], p: { i: 1 }, say: "1 + 3 = 4 · end reachable" } },
  { t: "Stuck", k: "Fail", x: "In `[3, 2, 1, 0, 4]` every route lands on index 3, whose jump is 0. The reach stays at 3, and when `i` becomes 4 it is beyond the reach.", hl: [4, 5], s: { t: "arr", a: [3, 2, 1, 0, 4], bad: [3, 4], win: [0, 3], say: "far = 3 · index 4 unreachable" } },
  { t: "Fewest jumps", k: "Variant", x: "Treat indexes reachable with the same number of jumps as one level. When `i` reaches the end of the current level, one more jump is needed and the next level ends at `far`.", hl: [9, 10, 11, 12, 13, 14, 15, 16], st: [["Time", "O(n)", "ok"], ["Space", "O(1)", "ok"]], s: { t: "arr", a: [2, 3, 1, 1, 4], hi: [1, 2], ok: [3, 4], say: "level 1: indexes 1-2 · level 2: 3-4" } },
]);
G("algo", "Greedy Algorithms", "gas-station", "Gas station", "If the running total goes negative, no start before this point can work.", { mins: 5, level: "Intermediate",
  learn: ["Total gas versus total cost decides if any start works", "Resetting the start after the tank goes negative", "Why skipped starts are safe to skip"],
  q: [["Why can every station between the old start and the failure point be skipped?", "Arriving at any of them from the old start gave a tank ≥ 0. Starting there with an empty tank is no better, so it fails at the same place or earlier."], ["When is there no answer?", "When total gas < total cost."]],
  pr: ["gas-station", "partition-labels", "hand-of-straights"],
  code: `
def start_station(gas, cost):
    if sum(gas) < sum(cost):
        return -1
    tank = start = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:                 # cannot get from start to i + 1
            start = i + 1
            tank = 0
    return start

print(start_station([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]))   # 3` }, [
  { t: "A circular route", k: "Problem", x: "At station i you gain `gas[i]` and spend `cost[i]` to reach the next. Which start completes the loop? Trying each start is O(n²).", s: { t: "bars", a: [1, 2, 3, 4, 5], lab: "gas (cost: 3 4 5 1 2)" } },
  { t: "Look at the net change", k: "Idea", x: "Only `gas[i] − cost[i]` matters. If the total is negative there is no answer. Otherwise exactly the right start exists and one pass finds it.", hl: [2, 3], s: { t: "grid", g: [[-2, -2, -2, 3, 3]], cl: ["0", "1", "2", "3", "4"], rl: ["net"], c: { "0,0": "bad", "0,1": "bad", "0,2": "bad", "0,3": "ok", "0,4": "ok" }, say: "total = 0 · possible" } },
  { t: "Reset after a failure", k: "Greedy", x: "Starting at 0 the tank is negative at once. So is any start up to the failure point: move the start to the **next station** and empty the tank. Station 3 never fails afterwards.", hl: [5, 6, 7, 8, 9], n: ["key", "A failed stretch rules out every start inside it."], st: [["Time", "O(n)", "ok"]], s: { t: "grid", g: [[-2, -2, -2, 3, 3]], cl: ["0", "1", "2", "3", "4"], rl: ["net"], c: { "0,3": "ok" }, say: "start = 3 · tank 3, 6, 4, 2, 0" } },
]);
G("algo", "Bit Manipulation", "xor-tricks", "XOR tricks", "Pairs cancel under XOR: find the odd one out with no extra memory.", { mins: 6, level: "Intermediate",
  learn: ["x ^ x = 0 and x ^ 0 = x", "The single number among pairs", "Missing number with indexes", "Two single numbers: split by a differing bit"],
  q: [["Why does XOR-ing everything leave the single number?", "XOR is order-free and each pair cancels to 0."], ["How do you add two integers without +?", "XOR gives the sum without carries, AND shifted left gives the carries; repeat until no carry is left."]],
  pr: ["single-number", "missing-number", "number-of-1-bits", "counting-bits", "reverse-bits", "sum-of-two-integers"],
  code: `
from functools import reduce
from operator import xor

def single(nums):
    return reduce(xor, nums)

def missing(nums):                       # values 0..n with one missing
    return reduce(xor, nums, 0) ^ reduce(xor, range(len(nums) + 1))

def two_singles(nums):
    both = reduce(xor, nums)             # a ^ b
    bit = both & -both                   # a bit where a and b differ
    a = reduce(xor, (v for v in nums if v & bit), 0)
    return sorted([a, both ^ a])

print(single([4, 1, 2, 1, 2]), missing([3, 0, 1]), two_singles([1, 2, 1, 3, 2, 5]))   # 4 2 [3, 5]` }, [
  { t: "Everything twice, except one", k: "Problem", x: "Every value appears twice except one. A set finds it with O(n) memory. XOR finds it with none.", s: { t: "arr", a: [4, 1, 2, 1, 2], bad: [1, 3], hi: [2, 4], ok: [0], say: "pairs cancel" } },
  { t: "Pairs vanish", k: "XOR", x: "`x ^ x = 0`, `x ^ 0 = x`, and the order does not matter. XOR the whole list: each pair cancels and the lonely value remains.", hl: [4, 5], n: ["key", "XOR is addition without carry: doing it twice undoes it."], s: { t: "grid", g: [[1, 0, 0], [0, 0, 1], [0, 1, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]], rl: ["4", "1", "2", "1", "2", "xor"], c: { "5,0": "ok", "5,1": "ok", "5,2": "ok" }, say: "each column: odd count of 1s → 1" }, st: [["Time", "O(n)", "ok"], ["Extra space", "O(1)", "ok"]] },
  { t: "Missing number", k: "Variant", x: "XOR all values with all indexes 0..n. Every present value meets its index and cancels; the missing one is left.", hl: [7, 8], s: [{ t: "arr", a: [3, 0, 1], lab: "values" }, { t: "arr", a: [0, 1, 2, 3], lab: "0..n", ok: [2], say: "2 has no partner" }] },
  { t: "Two odd ones out", k: "Variant", x: "XOR of everything is `a ^ b`. Any set bit in it marks a position where a and b differ. Split the list by that bit: a and b fall into different halves, and each half is a single-number problem.", hl: [10, 11, 12, 13, 14], s: { t: "grid", g: [["2, 3, 2", "→ 3"], ["1, 1, 5", "→ 5"]], rl: ["bit set", "bit clear"], lab: "3 ^ 5 = 6 = 110 · split by its lowest set bit (value 2)", c: { "0,0": "hi" } } },
]);
