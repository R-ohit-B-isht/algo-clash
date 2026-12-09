/* Static content for the study desk. Sources: the user's "12-Week Python DSA Roadmap"
   and "Ultimate Python DSA & Interview Master Compendium" PDFs. */
(function () {
  "use strict";

  const T = {};

  T.twoPointers = `def two_sum_sorted(nums, target):
    left, right = 0, len(nums) - 1
    while left < right:
        curr_sum = nums[left] + nums[right]
        if curr_sum == target:
            return [left, right]
        elif curr_sum < target:
            left += 1      # need a bigger sum
        else:
            right -= 1     # need a smaller sum
    return []`;

  T.twoPointersAll = `def all_pairs_with_sum(nums, target):
    # nums is sorted
    pairs = []
    left, right = 0, len(nums) - 1
    while left < right:
        curr_sum = nums[left] + nums[right]
        if curr_sum == target:
            pairs.append((nums[left], nums[right]))
            left += 1
            right -= 1
            # skip duplicates so each pair appears once
            while left < right and nums[left] == nums[left - 1]:
                left += 1
        elif curr_sum < target:
            left += 1
        else:
            right -= 1
    return pairs`;

  T.threeSum = `def three_sum(nums):
    nums.sort()
    res = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue                     # skip duplicate anchors
        left, right = i + 1, len(nums) - 1
        while left < right:
            total = nums[i] + nums[left] + nums[right]
            if total == 0:
                res.append([nums[i], nums[left], nums[right]])
                left += 1
                while left < right and nums[left] == nums[left - 1]:
                    left += 1
            elif total < 0:
                left += 1
            else:
                right -= 1
    return res`;

  T.backtracking = `def subsets_with_dup(nums):
    nums.sort()                          # sorting groups duplicates
    res = []

    def backtrack(start, path):
        res.append(path[:])              # make a shallow copy!
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue                 # skip duplicate choices
            path.append(nums[i])         # 1. Choose
            backtrack(i + 1, path)       # 2. Explore
            path.pop()                   # 3. Unchoose (undo)

    backtrack(0, [])
    return res`;

  T.backtrackExists = `def can_reach_target(nums, target):
    # N <= 20, so trying every include/skip choice is fine
    def explore(i, remaining):
        if remaining == 0:
            return True
        if i == len(nums) or remaining < 0:
            return False
        # choose nums[i], or skip it
        return explore(i + 1, remaining - nums[i]) or explore(i + 1, remaining)

    return explore(0, target)`;

  T.memo = `def count_ways(nums, target):
    memo = {}

    def dp(i, remaining):
        if remaining == 0:
            return 1                     # found one valid way
        if i == len(nums) or remaining < 0:
            return 0
        if (i, remaining) in memo:
            return memo[(i, remaining)]
        take = dp(i + 1, remaining - nums[i])
        skip = dp(i + 1, remaining)
        memo[(i, remaining)] = take + skip
        return memo[(i, remaining)]

    return dp(0, target)`;

  T.lis = `def length_of_lis(nums):
    # dp[i] = length of the longest increasing run ending at i
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp, default=0)`;

  T.binarySearch = `def binary_search(nums, target):
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = left + (right - left) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1                            # not found`;

  T.binarySearchAnswer = `def min_speed(piles, hours):
    # Binary search on the answer: smallest k where can_finish(k) is True
    def can_finish(k):
        return sum((p + k - 1) // k for p in piles) <= hours

    left, right = 1, max(piles)
    while left < right:
        mid = (left + right) // 2
        if can_finish(mid):
            right = mid                  # mid works, try smaller
        else:
            left = mid + 1               # mid too slow
    return left`;

  T.backtrackString = `def partition(s):
    res = []

    def is_pal(sub):
        return sub == sub[::-1]

    def backtrack(start, path):
        if start == len(s):
            res.append(path[:])          # copy the current split
            return
        for end in range(start + 1, len(s) + 1):
            piece = s[start:end]
            if is_pal(piece):
                path.append(piece)       # 1. Choose
                backtrack(end, path)     # 2. Explore
                path.pop()               # 3. Unchoose

    backtrack(0, [])
    return res`;

  T.expandCenter = `def count_substrings(s):
    count = 0

    def expand(left, right):
        found = 0
        while left >= 0 and right < len(s) and s[left] == s[right]:
            found += 1
            left -= 1
            right += 1
        return found

    for center in range(len(s)):
        count += expand(center, center)       # odd length
        count += expand(center, center + 1)   # even length
    return count`;

  T.anagramWindow = `from collections import Counter

def find_anagrams(s, p):
    res = []
    need = Counter(p)
    window = Counter()
    k = len(p)
    for right, ch in enumerate(s):
        window[ch] += 1                  # add the new char
        if right >= k:
            old = s[right - k]           # drop the char leaving
            window[old] -= 1
            if window[old] == 0:
                del window[old]
        if window == need:
            res.append(right - k + 1)
    return res`;

  T.slidingWindow = `def length_of_longest_substring(s):
    left = 0
    best = 0
    seen = {}                            # char -> count in window
    for right in range(len(s)):
        ch = s[right]
        seen[ch] = seen.get(ch, 0) + 1   # 1. Add s[right]
        while seen[ch] > 1:              # window is invalid
            seen[s[left]] -= 1           # 2. Remove s[left]
            left += 1
        best = max(best, right - left + 1)
    return best`;

  T.dp2d = `def longest_common_subsequence(a, b):
    rows, cols = len(a), len(b)
    # dp[i][j] = answer for a[:i] and b[:j]
    dp = [[0] * (cols + 1) for _ in range(rows + 1)]
    for i in range(1, rows + 1):
        for j in range(1, cols + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[rows][cols]`;

  T.wordBreakMemo = `def word_break(s, words):
    words = set(words)                   # O(1) lookups
    memo = {}

    def can_split(start):
        if start == len(s):
            return True
        if start in memo:
            return memo[start]
        for end in range(start + 1, len(s) + 1):
            if s[start:end] in words and can_split(end):
                memo[start] = True
                return True
        memo[start] = False
        return False

    return can_split(0)`;

  T.wordBreakDp = `def word_break(s, words):
    words = set(words)
    # ok[i] = True if s[:i] can be split into words
    ok = [False] * (len(s) + 1)
    ok[0] = True
    for i in range(1, len(s) + 1):
        for j in range(i):
            if ok[j] and s[j:i] in words:
                ok[i] = True
                break
    return ok[len(s)]`;

  T.counterCompare = `from collections import Counter

def is_anagram(s, t):
    if len(s) != len(t):
        return False
    return Counter(s) == Counter(t)

def is_palindrome(s):
    left, right = 0, len(s) - 1
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True`;

  T.gridBacktrack = `def exist(board, word):
    rows, cols = len(board), len(board[0])

    def backtrack(r, c, i):
        if i == len(word):
            return True
        if not (0 <= r < rows and 0 <= c < cols):
            return False
        if board[r][c] != word[i]:
            return False
        saved = board[r][c]
        board[r][c] = "#"                # 1. Choose (mark used)
        found = (backtrack(r + 1, c, i + 1) or
                 backtrack(r - 1, c, i + 1) or
                 backtrack(r, c + 1, i + 1) or
                 backtrack(r, c - 1, i + 1))   # 2. Explore
        board[r][c] = saved              # 3. Unchoose
        return found

    for r in range(rows):
        for c in range(cols):
            if backtrack(r, c, 0):
                return True
    return False`;

  T.gridDfs = `def num_islands(grid):
    rows, cols = len(grid), len(grid[0])
    visited = set()

    def dfs(r, c):
        if not (0 <= r < rows and 0 <= c < cols):
            return
        if grid[r][c] != "1" or (r, c) in visited:
            return
        visited.add((r, c))
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            dfs(r + dr, c + dc)

    islands = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1" and (r, c) not in visited:
                dfs(r, c)
                islands += 1
    return islands`;

  T.gridBfs = `from collections import deque

def shortest_path(grid, start, goal):
    rows, cols = len(grid), len(grid[0])
    queue = deque([start])
    visited = {start}                    # mark when pushing
    steps = 0
    while queue:
        for _ in range(len(queue)):      # one BFS level
            r, c = queue.popleft()
            if (r, c) == goal:
                return steps
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if (0 <= nr < rows and 0 <= nc < cols
                        and grid[nr][nc] == 0
                        and (nr, nc) not in visited):
                    visited.add((nr, nc))
                    queue.append((nr, nc))
        steps += 1
    return -1                            # goal unreachable`;

  T.gridDp = `def unique_paths(rows, cols):
    # dp[r][c] = number of ways to reach cell (r, c)
    dp = [[1] * cols for _ in range(rows)]
    for r in range(1, rows):
        for c in range(1, cols):
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1]
    return dp[rows - 1][cols - 1]`;

  T.treePaths = `def all_root_to_leaf_paths(root):
    res = []

    def dfs(node, path):
        if not node:
            return
        path.append(node.val)            # 1. Choose
        if not node.left and not node.right:
            res.append(path[:])          # leaf: save a copy
        else:
            dfs(node.left, path)         # 2. Explore
            dfs(node.right, path)
        path.pop()                       # 3. Unchoose

    dfs(root, [])
    return res`;

  T.treeDfs = `def max_depth(root):
    if not root:                         # base case
        return 0
    left = max_depth(root.left)          # ask the children
    right = max_depth(root.right)
    return 1 + max(left, right)          # combine answers`;

  T.treeBfs = `from collections import deque

def level_order(root):
    if not root:
        return []
    res = []
    queue = deque([root])
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        res.append(level)
    return res`;

  T.treeBool = `def has_path_sum(root, target):
    if not root:
        return False
    if not root.left and not root.right:     # leaf
        return root.val == target
    remaining = target - root.val
    return (has_path_sum(root.left, remaining) or
            has_path_sum(root.right, remaining))`;

  T.llBacktrack = `def subsets_of_list(head):
    # Tiny input: copy values into a Python list first
    nums = []
    while head:
        nums.append(head.val)
        head = head.next

    res = []

    def backtrack(start, path):
        res.append(path[:])
        for i in range(start, len(nums)):
            path.append(nums[i])         # Choose
            backtrack(i + 1, path)       # Explore
            path.pop()                   # Unchoose

    backtrack(0, [])
    return res`;

  T.monoStack = `def next_larger_nodes(head):
    vals = []
    while head:                          # 1. walk the list once
        vals.append(head.val)
        head = head.next

    res = [0] * len(vals)
    stack = []                           # indexes still waiting
    for i, v in enumerate(vals):
        while stack and vals[stack[-1]] < v:
            res[stack.pop()] = v         # v is their next greater
        stack.append(i)
    return res`;

  T.fastSlowMiddle = `def pair_sum(head):
    # 1. fast/slow: slow stops at the middle
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next

    # 2. reverse the second half
    prev = None
    while slow:
        slow.next, prev, slow = prev, slow, slow.next

    # 3. walk both halves together
    best = 0
    first, second = head, prev
    while second:
        best = max(best, first.val + second.val)
        first, second = first.next, second.next
    return best`;

  T.dummyNode = `def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)            # handles removing the head
    fast = slow = dummy
    for _ in range(n + 1):               # gap of n nodes
        fast = fast.next
    while fast:
        fast = fast.next
        slow = slow.next
    slow.next = slow.next.next           # skip the target
    return dummy.next`;

  T.fastSlowCycle = `def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next                 # 1 step
        fast = fast.next.next            # 2 steps
        if slow is fast:
            return True                  # they met: cycle
    return False`;

  const N_BUDGET = {
    small: "N ≤ 20 means about 2²⁰ ≈ 1 million steps, which is fine. Exponential O(2ᴺ) or O(N!) is allowed, so you can explore every choice.",
    mid: "N ≤ 5,000 means N² ≈ 25 million steps, which is fine. Nested loops or a 2D table are allowed.",
    large: "N ≤ 10⁵ means N² = 10 billion steps, which is too slow. Aim for O(N) or O(N log N). Python does roughly 10⁷ simple steps per second.",
  };

  const OPTIONS = {
    input: [
      { id: "sorted", label: "Sorted array" },
      { id: "string", label: "String / substring" },
      { id: "grid", label: "2D grid" },
      { id: "tree", label: "Binary tree" },
      { id: "list", label: "Linked list" },
    ],
    n: [
      { id: "small", label: "N ≤ 20" },
      { id: "mid", label: "N ≤ 5,000" },
      { id: "large", label: "N ≤ 10⁵" },
    ],
    goal: [
      { id: "all", label: "All combinations" },
      { id: "best", label: "Min / max / # ways" },
      { id: "bool", label: "Yes / no" },
    ],
  };

  const E = (pattern, time, space, why, tpl, examples, extra) =>
    Object.assign({ pattern, time, space, why, tpl, examples }, extra || {});

  const treeNote = { note: "For trees, N is the number of nodes. Any size is visited once with DFS or BFS, so the constraint rarely changes the pattern." };

  const FINDER = {
    sorted: {
      all: {
        small: E("Backtracking (sort, then skip duplicates)", "O(N · 2ᴺ)", "O(N) recursion depth",
          "\"All combinations\" plus a tiny N is the classic backtracking clue. The input is already sorted, so equal values sit side by side and you can skip duplicate choices.",
          "backtracking", ["Subsets II", "Combination Sum II", "Permutations II"]),
        mid: E("Sort + Two Pointers per anchor", "O(N²)", "O(1) extra (excluding output)",
          "Fix one element with a loop, then run opposite-end two pointers on the rest. N ≤ 5,000 makes O(N²) affordable.",
          "threeSum", ["3Sum", "4Sum", "3Sum Closest"]),
        large: E("Two Pointers (opposite ends)", "O(N)", "O(1) extra",
          "Sorted order means moving the left pointer raises the sum and moving the right pointer lowers it. One sweep finds every pair.",
          "twoPointersAll", ["Two Sum II", "Boats to Save People"]),
      },
      best: {
        small: E("Recursion + memo (include / skip)", "O(N · target) with memo", "O(N · target)",
          "Tiny N lets you try include or skip for every element. Add a memo dict and the same code becomes dynamic programming.",
          "memo", ["Combination Sum IV", "Target Sum", "Partition Equal Subset Sum"]),
        mid: E("1D Dynamic Programming", "O(N²)", "O(N)",
          "Asking for a longest, shortest or count over subsequences, with N ≤ 5,000, points to dp[i] built from every earlier j.",
          "lis", ["Longest Increasing Subsequence", "Largest Divisible Subset"]),
        large: E("Binary Search (on the answer)", "O(N log N)", "O(1)",
          "When the answer is a number and \"if X works, anything bigger works too\", binary search over X and check each guess in O(N).",
          "binarySearchAnswer", ["Koko Eating Bananas", "Capacity To Ship Packages Within D Days", "Find First and Last Position"],
          { alt: { label: "Exact-match binary search", tpl: "binarySearch" } }),
      },
      bool: {
        small: E("Backtracking with early return", "O(2ᴺ)", "O(N)",
          "Tiny N means you can try every include/skip choice and stop the moment one works.",
          "backtrackExists", ["Partition to K Equal Sum Subsets", "Matchsticks to Square"]),
        mid: E("Sort + Two Pointers per anchor", "O(N²)", "O(1)",
          "Same as 3Sum, but return True on the first hit instead of collecting results.",
          "threeSum", ["3Sum (does any triplet exist?)", "Valid Triangle Number"]),
        large: E("Binary Search", "O(log N)", "O(1)",
          "Sorted plus \"is it there?\" means binary search, which halves the search space every step.",
          "binarySearch", ["Binary Search", "Search a 2D Matrix", "Search Insert Position"]),
      },
    },
    string: {
      all: {
        small: E("Backtracking over split points", "O(N · 2ᴺ)", "O(N)",
          "\"Return all\" partitions, permutations or letter combinations of a short string means exploring every choice.",
          "backtrackString", ["Palindrome Partitioning", "Letter Combinations of a Phone Number", "Generate Parentheses"]),
        mid: E("Expand Around Center", "O(N²)", "O(1)",
          "Enumerating all palindromic substrings: each of the 2N−1 centers expands outward. N ≤ 5,000 allows O(N²).",
          "expandCenter", ["Palindromic Substrings", "Longest Palindromic Substring"]),
        large: E("Fixed-Size Sliding Window + Counter", "O(N)", "O(alphabet)",
          "Finding every substring that matches a pattern of fixed length: slide a window of that length and update counts in O(1).",
          "anagramWindow", ["Find All Anagrams in a String", "Permutation in String", "Repeated DNA Sequences"]),
      },
      best: {
        small: E("Recursion + memo", "O(N²) with memo", "O(N)",
          "With a short string, write the honest recursive brute force first. A memo dict turns it into DP without rewriting.",
          "memo", ["Decode Ways", "Word Break II (count)", "Target Sum"]),
        mid: E("2D Dynamic Programming", "O(N · M)", "O(N · M)",
          "Comparing two strings for a longest, shortest or count answer, with N ≤ 5,000, fits a dp[i][j] table over both prefixes.",
          "dp2d", ["Longest Common Subsequence", "Edit Distance", "Distinct Subsequences"]),
        large: E("Variable-Size Sliding Window", "O(N)", "O(alphabet)",
          "\"Longest or shortest contiguous substring that satisfies X\" with large N: grow the right side and shrink the left while the window is invalid.",
          "slidingWindow", ["Longest Substring Without Repeating Characters", "Longest Repeating Character Replacement", "Minimum Window Substring"]),
      },
      bool: {
        small: E("Recursion with early return + memo", "O(N²)", "O(N)",
          "Try every prefix that is a valid word, recurse on the rest, and return True as soon as one split works.",
          "wordBreakMemo", ["Word Break", "Valid Parenthesis String"]),
        mid: E("1D Dynamic Programming", "O(N²)", "O(N)",
          "ok[i] means s[:i] works. Build it from earlier ok[j] values. N ≤ 5,000 allows the double loop.",
          "wordBreakDp", ["Word Break", "Interleaving String"]),
        large: E("Hash Map / Counter or Two Pointers", "O(N)", "O(alphabet)",
          "Yes/no checks on long strings usually compare counts with Counter or walk inward with two pointers.",
          "counterCompare", ["Valid Anagram", "Valid Palindrome", "Ransom Note"]),
      },
    },
    grid: {
      all: {
        small: E("Grid Backtracking (mark, explore, unmark)", "O(R · C · 4ᴸ)", "O(L) recursion",
          "Tiny grid plus \"all paths\" or \"find this word\": walk in 4 directions, mark the cell, then undo the mark on the way back.",
          "gridBacktrack", ["Word Search", "Unique Paths III", "Path with Maximum Gold"]),
        mid: E("DFS Flood Fill", "O(R · C)", "O(R · C) visited",
          "Listing or counting every connected region: start a DFS from each unvisited land cell.",
          "gridDfs", ["Number of Islands", "Max Area of Island", "Pacific Atlantic Water Flow"]),
        large: E("DFS Flood Fill", "O(R · C)", "O(R · C) visited",
          "Each cell is visited once. For very large grids, an explicit stack or BFS avoids deep recursion.",
          "gridDfs", ["Number of Islands", "Surrounded Regions", "Number of Enclaves"],
          { alt: { label: "BFS version", tpl: "gridBfs" } }),
      },
      best: {
        small: E("Grid Backtracking", "O(4^(R·C)) worst", "O(R · C)",
          "On a tiny grid you can try every path and keep the best one.",
          "gridBacktrack", ["Path with Maximum Gold", "Unique Paths III"]),
        mid: E("BFS (shortest steps) or Grid DP (ways)", "O(R · C)", "O(R · C)",
          "Fewest steps in an unweighted grid means BFS level by level. Counting ways moving only right or down means a DP table.",
          "gridBfs", ["Shortest Path in Binary Matrix", "Rotting Oranges", "Unique Paths"],
          { alt: { label: "Grid DP (count ways)", tpl: "gridDp" } }),
        large: E("BFS (shortest steps) or Grid DP (ways)", "O(R · C)", "O(R · C)",
          "Every cell is processed once. Mark visited when pushing to the queue, not when popping.",
          "gridBfs", ["Rotting Oranges", "01 Matrix", "Minimum Path Sum"],
          { alt: { label: "Grid DP (count ways)", tpl: "gridDp" } }),
      },
      bool: {
        small: E("DFS reachability", "O(R · C)", "O(R · C)",
          "\"Can I reach X?\": flood out from the start and return True when you touch the target.",
          "gridDfs", ["Flood Fill", "Word Search"], { alt: { label: "Backtracking (word path)", tpl: "gridBacktrack" } }),
        mid: E("DFS / BFS reachability", "O(R · C)", "O(R · C)",
          "Each cell is visited at most once, so it is linear in the grid size.",
          "gridDfs", ["The Maze", "Path exists in grid", "Surrounded Regions"], { alt: { label: "BFS version", tpl: "gridBfs" } }),
        large: E("BFS reachability", "O(R · C)", "O(R · C)",
          "Use BFS with a deque to avoid Python's recursion limit on big grids.",
          "gridBfs", ["Rotting Oranges (is it possible?)", "Escape a Large Maze"]),
      },
    },
    tree: {
      all: {
        small: E("DFS + Backtracking path", "O(N · H)", "O(H)", "\"All root-to-leaf paths\": push the node on the way down, save a copy at each leaf, pop on the way up.", "treePaths", ["Binary Tree Paths", "Path Sum II"], treeNote),
        mid: E("DFS + Backtracking path", "O(N · H)", "O(H)", "\"All root-to-leaf paths\": push the node on the way down, save a copy at each leaf, pop on the way up.", "treePaths", ["Binary Tree Paths", "Path Sum II", "Sum Root to Leaf Numbers"], treeNote),
        large: E("DFS + Backtracking path", "O(N · H)", "O(H)", "Visit each node once. Copy the path only at leaves.", "treePaths", ["Path Sum II", "Sum Root to Leaf Numbers"], treeNote),
      },
      best: {
        small: E("Recursive DFS (return a value)", "O(N)", "O(H)", "Ask each child for its answer, then combine: 1 + max(left, right). This solves depth, diameter and max path sum.", "treeDfs", ["Maximum Depth of Binary Tree", "Diameter of Binary Tree"], Object.assign({ alt: { label: "BFS (min depth / per level)", tpl: "treeBfs" } }, treeNote)),
        mid: E("Recursive DFS (return a value)", "O(N)", "O(H)", "Ask each child for its answer, then combine. Use BFS when the question is about levels or minimum depth.", "treeDfs", ["Maximum Depth of Binary Tree", "Diameter of Binary Tree", "Binary Tree Maximum Path Sum"], Object.assign({ alt: { label: "BFS (min depth / per level)", tpl: "treeBfs" } }, treeNote)),
        large: E("Recursive DFS (return a value)", "O(N)", "O(H)", "Each node is visited once. On a skewed tree with 10⁵ nodes, recursion depth can hit Python's limit, so prefer BFS or an explicit stack.", "treeDfs", ["Diameter of Binary Tree", "Binary Tree Maximum Path Sum", "Minimum Depth of Binary Tree"], Object.assign({ alt: { label: "BFS (min depth / per level)", tpl: "treeBfs" } }, treeNote)),
      },
      bool: {
        small: E("Recursive DFS (return True/False)", "O(N)", "O(H)", "Base case at None or a leaf, then combine children with and/or.", "treeBool", ["Path Sum", "Same Tree", "Symmetric Tree"], treeNote),
        mid: E("Recursive DFS (return True/False)", "O(N)", "O(H)", "Base case at None or a leaf, then combine children with and/or. Short-circuiting stops early.", "treeBool", ["Path Sum", "Validate Binary Search Tree", "Balanced Binary Tree"], treeNote),
        large: E("Recursive DFS (return True/False)", "O(N)", "O(H)", "Linear in the node count. Pass bounds (low, high) down to validate a BST.", "treeBool", ["Validate Binary Search Tree", "Subtree of Another Tree"], treeNote),
      },
    },
    list: {
      all: {
        small: E("Copy to a list, then Backtracking", "O(N · 2ᴺ)", "O(N)",
          "Linked lists rarely ask for combinations. With a tiny N, copy the values into a Python list and use the normal backtracking template.",
          "llBacktrack", ["Subsets (on list values)"]),
        mid: E("Traverse + Monotonic Stack", "O(N)", "O(N)",
          "\"For every node, find the next greater value\": walk once into a list, then keep a stack of indexes still waiting for an answer.",
          "monoStack", ["Next Greater Node In Linked List", "Daily Temperatures"]),
        large: E("Traverse + Monotonic Stack", "O(N)", "O(N)",
          "Each index is pushed and popped at most once, so the total is linear.",
          "monoStack", ["Next Greater Node In Linked List", "Daily Temperatures"]),
      },
      best: {
        small: E("Fast & Slow Pointers + Reverse", "O(N)", "O(1)",
          "Middle, twin sums and kth-from-end all come from two pointers moving at different speeds.",
          "fastSlowMiddle", ["Middle of the Linked List", "Maximum Twin Sum of a Linked List"],
          { alt: { label: "Dummy node (kth from end)", tpl: "dummyNode" } }),
        mid: E("Fast & Slow Pointers + Reverse", "O(N)", "O(1)",
          "Find the middle with fast/slow, reverse the second half, then walk both halves together.",
          "fastSlowMiddle", ["Maximum Twin Sum of a Linked List", "Reorder List"],
          { alt: { label: "Dummy node (kth from end)", tpl: "dummyNode" } }),
        large: E("Fast & Slow Pointers + Reverse", "O(N)", "O(1)",
          "One pass, constant extra space. Draw the arrows before rewiring them.",
          "fastSlowMiddle", ["Maximum Twin Sum of a Linked List", "Remove Nth Node From End of List"],
          { alt: { label: "Dummy node (kth from end)", tpl: "dummyNode" } }),
      },
      bool: {
        small: E("Fast & Slow Pointers (Floyd)", "O(N)", "O(1)", "The fast pointer laps the slow one only if there is a cycle.", "fastSlowCycle", ["Linked List Cycle", "Happy Number"]),
        mid: E("Fast & Slow Pointers (Floyd)", "O(N)", "O(1)", "The fast pointer laps the slow one only if there is a cycle. For palindrome checks, find the middle and compare halves.", "fastSlowCycle", ["Linked List Cycle", "Palindrome Linked List"]),
        large: E("Fast & Slow Pointers (Floyd)", "O(N)", "O(1)", "Constant memory beats storing every node in a set.", "fastSlowCycle", ["Linked List Cycle", "Palindrome Linked List", "Happy Number"]),
      },
    },
  };

  const UMPIRE = [
    {
      key: "U", title: "Understand", sub: "Repeat and clarify inputs and outputs",
      checks: ["Restate the input and expected output in plain words", "Ask: can the input be empty, negative, or contain duplicates?", "Confirm the size of N and any value ranges"],
      phrases: [
        "Let me make sure I understand: we are given [input], and we need to return [output].",
        "Can the input be empty, or contain negative numbers or duplicates?",
        "Roughly how large can N get?",
      ],
    },
    {
      key: "M", title: "Match", sub: "Match the clues to a known pattern",
      checks: ["Name the input type (sorted, substring, grid, tree, linked list)", "Turn N into a Big-O budget", "Match the output goal (all / best / yes-no) to a pattern"],
      phrases: [
        "Since the input is sorted, two pointers or binary search could fit.",
        "N can be up to 10⁵, so I'm aiming for O(N) or O(N log N).",
        "It asks for all combinations, which points me to backtracking.",
      ],
    },
    {
      key: "P", title: "Plan", sub: "Trace a tiny case, say brute force, then optimize",
      checks: ["Trace a 3-element example by hand", "State the brute force and its complexity", "Propose the optimization and get a nod before coding"],
      phrases: [
        "Let me walk through a small example with 3 elements: [2, 5, 1]. By hand, the answer should be [X] because…",
        "The straightforward approach checks all pairs, which is O(N²). Can a dictionary or two pointers avoid the repeated work?",
        "Does this plan sound reasonable before I start coding?",
      ],
    },
    {
      key: "I", title: "Implement", sub: "Narrate while coding cleanly",
      checks: ["Write the function signature and clearly named variables", "Narrate each block as you write it", "Reach for set, dict, Counter, deque or heapq instead of hand-rolling"],
      phrases: [
        "I'll initialize a dictionary to track seen values, then loop through the array once.",
        "I'll write this part as a helper and come back to it.",
        "Here I'm using a deque so popping from the front stays O(1).",
      ],
    },
    {
      key: "R", title: "Review", sub: "Dry-run line by line before saying done",
      checks: ["Dry-run your example through the code line by line", "Check empty, single-element and all-equal inputs", "Check off-by-one boundaries (< vs <=) and path[:] copies"],
      phrases: [
        "Before running, let me trace my code line by line on a small example.",
        "Let me check an edge case, like an empty list or [3, 3, 3].",
        "Let me double-check this boundary: should it be < or <=?",
      ],
    },
    {
      key: "E", title: "Evaluate", sub: "State complexity and trade-offs",
      checks: ["State time and space complexity", "Mention one trade-off or alternative", "Say what you would test or improve next"],
      phrases: [
        "Overall, this runs in O(N) time and O(N) extra space.",
        "If memory were tight, I could sort first and use two pointers for O(1) extra space.",
        "With more time, I'd add tests for negatives and very large inputs.",
      ],
    },
  ];

  const SOS = [
    "Let me take a moment to think out loud about this.",
    "Let me restate the problem to make sure I've got it: we're given…, and we need to return…",
    "Let me try a tiny example by hand, something like [4, 2, 7].",
    "The simplest approach I can think of checks every option. It's slow, but let me start there.",
    "Can a dictionary help me remember what I've already seen?",
    "Would sorting the input first make this easier?",
    "What if I scan from both ends at the same time?",
    "Let me check how large N can be. That tells me how fast this needs to be.",
    "Is it okay if I write the brute force first and then optimize it?",
    "I'm stuck on this one part. Can I talk through what I have so far?",
    "Could I break this into a smaller version of the same problem?",
    "Let me step back and look at exactly what the output needs to be.",
    "Am I allowed to use extra memory here?",
  ];

  const W = (n, phase, title, goal, tools, items) => ({ n, phase, title, goal, tools, items });
  const WEEKS = [
    W(1, "Python Foundations & Hash Maps", "Lists, loops & Big-O intuition", "Get comfortable with indexing, loops and what makes code slow.",
      ["list", "range()", "enumerate()", "slicing"],
      ["Loop over a list with for, range() and enumerate()", "Practice slicing, append(), pop() and sort() in a Python shell", "Explain O(1), O(N) and O(N²) out loud using a loop you wrote", "Solve: Concatenation of Array", "Solve: Running Sum of 1d Array", "Solve: Richest Customer Wealth", "Re-solve 2 problems from a blank page, out loud"]),
    W(2, "Python Foundations & Hash Maps", "Dicts, sets & counting", "Turn slow double loops into single-pass lookups.",
      ["dict", "set", "collections.Counter"],
      ["Count frequencies with a dict, then again with Counter", "Replace a nested-loop lookup with a set", "Solve: Contains Duplicate", "Solve: Two Sum", "Solve: Valid Anagram", "Solve: Group Anagrams", "Solve: Top K Frequent Elements", "Re-solve 2 problems from a blank page, out loud"]),
    W(3, "Two Pointers & Sliding Window", "Two pointers", "Scan from both ends of a sorted list to find pairs.",
      ["while left < right", "sort()"],
      ["Trace two pointers on a sorted list on paper", "Solve: Valid Palindrome", "Solve: Two Sum II", "Solve: 3Sum", "Solve: Container With Most Water", "Re-solve 2 problems from a blank page, out loud"]),
    W(4, "Two Pointers & Sliding Window", "Sliding window", "Keep a moving window over contiguous subarrays and substrings.",
      ["string slicing", "max()", "min()", "dict counts"],
      ["Trace a window growing and shrinking on paper", "Explain fixed-size vs variable-size windows", "Solve: Best Time to Buy and Sell Stock", "Solve: Longest Substring Without Repeating Characters", "Solve: Permutation in String", "Stretch: Minimum Window Substring", "Re-solve 2 problems from a blank page, out loud"]),
    W(5, "Prefix Sums & Binary Search", "Prefix sums & binary search", "Precompute running totals; halve sorted search spaces without infinite loops.",
      ["mid = (left + right) // 2", "bisect", "sort()"],
      ["Build a prefix-sum array and answer a range query", "Write binary search with left <= right from memory", "Solve: Range Sum Query - Immutable", "Solve: Subarray Sum Equals K", "Solve: Binary Search", "Solve: Search Insert Position", "Solve: Find Minimum in Rotated Sorted Array", "Re-solve 2 problems from a blank page, out loud"]),
    W(6, "Linked Lists & Stacks / Queues", "Linked lists", "Rewire pointers safely with dummy nodes and fast/slow pointers.",
      ["dummy = ListNode(0)", "fast / slow"],
      ["Draw nodes and arrows before rewiring any pointer", "Use dummy = ListNode(0) to simplify head edge cases", "Solve: Reverse Linked List", "Solve: Merge Two Sorted Lists", "Solve: Linked List Cycle", "Solve: Remove Nth Node From End of List", "Re-solve 2 problems from a blank page, out loud"]),
    W(7, "Linked Lists & Stacks / Queues", "Stacks & queues", "LIFO and FIFO order: matching brackets and next-greater elements.",
      ["list.append() / pop()", "collections.deque"],
      ["Explain LIFO with list.append()/pop() and FIFO with deque", "Solve: Valid Parentheses", "Solve: Min Stack", "Solve: Daily Temperatures", "Solve: Implement Queue using Stacks", "Re-solve 2 problems from a blank page, out loud"]),
    W(8, "Recursion & Binary Trees", "Recursion & tree DFS", "Base case first, then the recursive step. Preorder, inorder and postorder.",
      ["recursive helper functions"],
      ["Write the base case before the recursive step, every time", "Trace preorder, inorder and postorder on a 5-node tree", "Solve: Maximum Depth of Binary Tree", "Solve: Invert Binary Tree", "Solve: Same Tree", "Solve: Diameter of Binary Tree", "Re-solve 2 problems from a blank page, out loud"]),
    W(9, "Recursion & Binary Trees", "BFS & binary search trees", "Traverse level by level; use BST ordering to skip half the tree.",
      ["deque for level order"],
      ["Write level-order traversal with deque from memory", "Use BST ordering to skip half the tree", "Solve: Binary Tree Level Order Traversal", "Solve: Binary Tree Right Side View", "Solve: Validate Binary Search Tree", "Solve: Lowest Common Ancestor of a BST", "Re-solve 2 problems from a blank page, out loud"]),
    W(10, "Backtracking & Heaps", "Backtracking & heaps", "Choose, explore, unchoose for N ≤ 20. Keep the top K with a heap.",
      ["path.append() / path.pop()", "heapq.heappush() / heappop()"],
      ["Say \"choose, explore, unchoose\" while you code", "Always save res.append(path[:]), never the live path", "Use heapq, and negate values for a max-heap", "Solve: Subsets", "Solve: Permutations", "Solve: Combination Sum", "Solve: Kth Largest Element in an Array", "Solve: K Closest Points to Origin", "Re-solve 2 problems from a blank page, out loud"]),
    W(11, "Graphs & Intro Dynamic Programming", "Graphs & grids", "Explore islands and mazes while tracking visited nodes.",
      ["visited = set()", "defaultdict(list)", "deque"],
      ["Check 0 <= r < rows and 0 <= c < cols before grid[r][c]", "Mark visited when pushing to the queue, not when popping", "Build an adjacency list with defaultdict(list)", "Solve: Flood Fill", "Solve: Number of Islands", "Solve: Rotting Oranges", "Solve: Course Schedule", "Re-solve 2 problems from a blank page, out loud"]),
    W(12, "Graphs & Intro Dynamic Programming", "Intro dynamic programming", "Break big problems into overlapping subproblems with caching.",
      ["memoization dict", "@functools.cache"],
      ["Write the recursive brute force, then add a memo dict", "Convert one memo solution into a bottom-up table", "Solve: Climbing Stairs", "Solve: House Robber", "Solve: Coin Change", "Solve: Unique Paths", "Do one mock interview (Pramp or a friend) using UMPIRE"]),
  ];

  const CHEAT = [
    { group: "list", rows: [
      ["lst[i], lst[i] = x", "O(1)", "Index read and write"],
      ["lst.append(x)", "O(1)", "Amortized; also how you push to a stack"],
      ["lst.pop()", "O(1)", "Pop from the end"],
      ["lst.pop(0), lst.insert(0, x)", "O(N)", "Shifts every item. Use deque.popleft() for queues"],
      ["x in lst", "O(N)", "Inside a loop this hides O(N²). Convert to a set() first"],
      ["lst[a:b]", "O(k)", "Slicing copies k items"],
      ["lst.sort(), sorted(lst)", "O(N log N)", "key=lambda x: (x[0], -x[1]) for multi-key sorts"],
      ["len(lst)", "O(1)", ""],
      ["min(), max(), sum()", "O(N)", "Start trackers with float('inf') / float('-inf')"],
    ]},
    { group: "dict", rows: [
      ["d[k], d[k] = v, k in d", "O(1)", "Average case hash lookup"],
      ["del d[k], d.get(k, 0)", "O(1)", ""],
      ["for k, v in d.items()", "O(N)", ""],
      ["defaultdict(list)", "O(1) access", "graph[u].append(v) with no key check"],
      ["Counter(arr)", "O(N) build", "Instant frequency map"],
      ["counts.most_common(k)", "O(N log k)", "Top-K frequent"],
    ]},
    { group: "set", rows: [
      ["s.add(x), x in s, s.remove(x)", "O(1)", "Average case"],
      ["s | t (union)", "O(len(s) + len(t))", ""],
      ["s & t (intersection)", "O(min(len(s), len(t)))", ""],
    ]},
    { group: "str", rows: [
      ["s[i], len(s)", "O(1)", ""],
      ["s[a:b], s[::-1]", "O(k)", "Creates a new string"],
      ["\"\".join(parts)", "O(N)", "Build a list of chars, join once at the end"],
      ["s += ch in a loop", "O(N²)", "Strings are immutable, so each += copies"],
      ["sub in s", "O(N · M) worst", ""],
    ]},
    { group: "deque", rows: [
      ["dq.append(x), dq.appendleft(x)", "O(1)", ""],
      ["dq.pop(), dq.popleft()", "O(1)", "Use this for BFS queues"],
      ["dq[i] (middle)", "O(N)", "Fast at both ends only"],
    ]},
    { group: "heapq", rows: [
      ["heapq.heappush(h, x)", "O(log N)", "Min-heap only"],
      ["heapq.heappop(h)", "O(log N)", "Push -x for a max-heap"],
      ["h[0]", "O(1)", "Peek at the smallest"],
      ["heapq.heapify(lst)", "O(N)", "Faster than N pushes"],
      ["heapq.nlargest(k, lst)", "O(N log k)", ""],
    ]},
    { group: "bisect", rows: [
      ["bisect_left(a, x)", "O(log N)", "First index where x could go (lower bound)"],
      ["bisect_right(a, x)", "O(log N)", "After any existing x (upper bound)"],
      ["insort(a, x)", "O(N)", "The search is log N, but inserting shifts items"],
    ]},
  ];

  const PATTERNS = ["Hash Map / Set", "Two Pointers", "Sliding Window", "Prefix Sum", "Binary Search", "Linked List", "Stack / Queue", "Tree DFS", "Tree BFS", "Backtracking", "Heap", "Graph / Grid", "Dynamic Programming", "Other"];

  window.DSA = { T, N_BUDGET, OPTIONS, FINDER, UMPIRE, SOS, WEEKS, CHEAT, PATTERNS };
})();
