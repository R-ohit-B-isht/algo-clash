window.DSA = window.DSA || {};
/* Pattern map: order = suggested study order; needs = prerequisites (edges of the dependency tree). */
window.DSA.PATTERN_MAP = [
  { id: "Arrays & Hashing", short: "Arrays & Hashing", row: 0, needs: [], tpl: "hashMap", cost: "O(n) time, O(n) space",
    clue: "“Have I seen this before?”, counting, grouping, duplicates, unsorted input.",
    idea: "Trade memory for speed. A dict or set answers a lookup in O(1), so a nested loop that searches for something collapses into a single pass that remembers what it has seen." },
  { id: "Two Pointers", short: "Two Pointers", row: 1, needs: ["Arrays & Hashing"], tpl: "twoPointers", cost: "O(n) time, O(1) space",
    clue: "Sorted array, pairs or triplets, palindromes, “in place”.",
    idea: "Put one index at each end (or two moving the same way). At every step the order of the data tells you which pointer to move, so you never try a pair that cannot work." },
  { id: "Stack", short: "Stack", row: 1, needs: ["Arrays & Hashing"], tpl: "stack", cost: "O(n) time, O(n) space",
    clue: "Matching brackets, “next greater element”, undo, nested structure.",
    idea: "Keep unfinished items on a stack. When a new item resolves the one on top, pop it. A monotonic stack keeps its contents sorted so each item is pushed and popped once." },
  { id: "Binary Search", short: "Binary Search", row: 2, needs: ["Two Pointers"], tpl: "binarySearch", cost: "O(log n) time, O(1) space",
    clue: "Sorted input, “find the minimum X such that…”, huge limits (10⁹).",
    idea: "Look at the middle and discard the half that cannot hold the answer. Also works on the answer itself when feasibility flips from false to true exactly once." },
  { id: "Sliding Window", short: "Sliding Window", row: 2, needs: ["Two Pointers"], tpl: "slidingWindow", cost: "O(n) time, O(k) space",
    clue: "Longest / shortest contiguous substring or subarray with a condition.",
    idea: "Grow a window to the right. When it breaks the rule, shrink from the left until it is valid again. Each element enters and leaves once." },
  { id: "Linked List", short: "Linked List", row: 2, needs: ["Two Pointers"], tpl: "linkedList", cost: "O(n) time, O(1) space",
    clue: "Nodes with .next, reverse, merge, find the middle, detect a cycle.",
    idea: "Rewire pointers instead of moving data. A dummy head removes edge cases, and fast/slow pointers find the middle or a cycle." },
  { id: "Trees", short: "Trees", row: 3, needs: ["Binary Search", "Linked List"], tpl: "treeDfs", cost: "O(n) time, O(height) space",
    clue: "Root node with left and right children; depth, paths, validity.",
    idea: "Every subtree is a smaller tree, so write a recursive function: handle the empty node, recurse left and right, combine the two answers. Use a queue for level-by-level questions." },
  { id: "Tries", short: "Tries", row: 4, needs: ["Trees"], tpl: "trie", cost: "O(word length) per operation",
    clue: "Prefix lookup, autocomplete, many words searched at once.",
    idea: "A tree where each edge is a letter. Words sharing a prefix share a path, so checking a prefix costs only its length." },
  { id: "Heap / Priority Queue", short: "Heap", row: 4, needs: ["Trees"], tpl: "heap", cost: "O(n log k) time, O(k) space",
    clue: "“K largest / smallest / closest / most frequent”, repeatedly take the best.",
    idea: "A heap always gives the smallest item in O(log n). Keep a heap of size k and you never need to sort everything." },
  { id: "Backtracking", short: "Backtracking", row: 4, needs: ["Trees"], tpl: "backtracking", cost: "O(2ⁿ) or O(n!) time",
    clue: "“All combinations / subsets / permutations”, small n (≤ 20), puzzles.",
    idea: "Build an answer one choice at a time: choose, recurse, un-choose. Abandon a branch the moment it cannot lead to a valid answer." },
  { id: "Intervals", short: "Intervals", row: 5, needs: ["Heap / Priority Queue"], tpl: "intervals", cost: "O(n log n) time",
    clue: "Pairs of [start, end], overlaps, meetings, merging ranges.",
    idea: "Sort by start time. Two intervals overlap when the next start is not after the current end; then merge by extending the end." },
  { id: "Greedy", short: "Greedy", row: 5, needs: ["Heap / Priority Queue"], tpl: "greedy", cost: "O(n) or O(n log n) time",
    clue: "“Maximum / minimum” where a locally best choice is never regretted.",
    idea: "Make the best-looking choice at each step and never go back. Works only when you can argue that the local choice cannot hurt the final answer." },
  { id: "Graphs", short: "Graphs", row: 5, needs: ["Backtracking"], tpl: "graphBFS", cost: "O(nodes + edges)",
    clue: "Grid of cells, islands, connections, prerequisites, shortest path in steps.",
    idea: "Explore with DFS (go deep) or BFS (level by level, shortest path) and keep a visited set so nothing is processed twice." },
  { id: "1-D Dynamic Programming", short: "1-D DP", row: 5, needs: ["Backtracking"], tpl: "dp1d", cost: "O(n) to O(n²) time",
    clue: "“Number of ways”, “min / max cost”, choices that overlap, n ≤ 5,000.",
    idea: "Write the recursive brute force, notice it solves the same sub-problem repeatedly, and cache each answer. Then fill a table from the smallest case up." },
  { id: "Advanced Graphs", short: "Advanced Graphs", row: 6, needs: ["Graphs", "Heap / Priority Queue"], tpl: "dijkstra", cost: "O(E log V) time",
    clue: "Weighted edges, cheapest path, connect everything at minimum cost.",
    idea: "When steps have different costs, BFS becomes Dijkstra: always expand the cheapest known node using a heap. Union-find and topological sort live here too." },
  { id: "2-D Dynamic Programming", short: "2-D DP", row: 6, needs: ["Graphs", "1-D Dynamic Programming"], tpl: "dp2d", cost: "O(n · m) time",
    clue: "Two strings, a grid of paths, or a choice plus a remaining capacity.",
    idea: "The state needs two numbers (for example, a position in each string). Fill a table where each cell depends on its neighbours." },
  { id: "Bit Manipulation", short: "Bit Manipulation", row: 6, needs: ["1-D Dynamic Programming"], tpl: "bits", cost: "O(1) or O(n) time",
    clue: "“Without extra space”, single number, powers of two, binary form.",
    idea: "Treat a number as a row of switches. XOR cancels pairs, AND tests a bit, shifts move through the bits." },
  { id: "Math & Geometry", short: "Math & Geometry", row: 7, needs: ["Graphs", "Bit Manipulation"], tpl: "matrix", cost: "varies",
    clue: "Matrices to rotate or spiral, digits, powers, coordinates.",
    idea: "Mostly careful index work. Draw a small example, write down where each cell moves, and code the pattern you see." },
];

window.DSA.EXTRA_T = {
  hashMap: `def two_sum(nums, target):
    seen = {}                       # value -> index
    for i, n in enumerate(nums):
        need = target - n
        if need in seen:
            return [seen[need], i]
        seen[n] = i
    return []`,
  stack: `def next_greater(nums):
    result = [-1] * len(nums)
    stack = []                      # indexes still waiting for a bigger value
    for i, n in enumerate(nums):
        while stack and nums[stack[-1]] < n:
            result[stack.pop()] = n
        stack.append(i)
    return result`,
  linkedList: `def reverse_list(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next              # save
        cur.next = prev             # flip
        prev, cur = cur, nxt        # advance
    return prev

def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    return slow`,
  trie: `class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True            # end-of-word marker

    def starts_with(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node:
                return False
            node = node[ch]
        return True`,
  heap: `import heapq

def k_largest(nums, k):
    heap = []                       # min-heap of the k biggest so far
    for n in nums:
        heapq.heappush(heap, n)
        if len(heap) > k:
            heapq.heappop(heap)     # drop the smallest
    return heap`,
  intervals: `def merge(intervals):
    intervals.sort()                # by start
    merged = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= merged[-1][1]:  # overlaps the last one
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged`,
  greedy: `def max_subarray(nums):
    best = cur = nums[0]
    for n in nums[1:]:
        cur = max(n, cur + n)       # extend, or start fresh here
        best = max(best, cur)
    return best`,
  graphBFS: `from collections import deque

def count_islands(grid):
    rows, cols = len(grid), len(grid[0])
    seen, count = set(), 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1" and (r, c) not in seen:
                count += 1
                q = deque([(r, c)])
                seen.add((r, c))
                while q:
                    cr, cc = q.popleft()
                    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nr, nc = cr + dr, cc + dc
                        if (0 <= nr < rows and 0 <= nc < cols
                                and grid[nr][nc] == "1" and (nr, nc) not in seen):
                            seen.add((nr, nc))
                            q.append((nr, nc))
    return count`,
  dp1d: `def climb_stairs(n):
    # ways(i) = ways(i - 1) + ways(i - 2)
    one_back, two_back = 1, 1
    for _ in range(n - 1):
        one_back, two_back = one_back + two_back, one_back
    return one_back

def coin_change(coins, amount):
    dp = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != float("inf") else -1`,
  dijkstra: `import heapq

def shortest_paths(graph, start):
    # graph: node -> list of (neighbour, weight)
    dist = {start: 0}
    heap = [(0, start)]
    while heap:
        d, node = heapq.heappop(heap)
        if d > dist.get(node, float("inf")):
            continue                # stale entry
        for nxt, w in graph[node]:
            nd = d + w
            if nd < dist.get(nxt, float("inf")):
                dist[nxt] = nd
                heapq.heappush(heap, (nd, nxt))
    return dist`,
  dp2d: `def longest_common_subsequence(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) - 1, -1, -1):
        for j in range(len(b) - 1, -1, -1):
            if a[i] == b[j]:
                dp[i][j] = 1 + dp[i + 1][j + 1]
            else:
                dp[i][j] = max(dp[i + 1][j], dp[i][j + 1])
    return dp[0][0]`,
  bits: `def count_ones(n):
    count = 0
    while n:
        n &= n - 1                  # clears the lowest set bit
        count += 1
    return count

def single_number(nums):
    out = 0
    for n in nums:
        out ^= n                    # pairs cancel out
    return out`,
  matrix: `def rotate(matrix):
    matrix.reverse()                # flip top to bottom
    for r in range(len(matrix)):
        for c in range(r + 1, len(matrix)):
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]   # transpose`,
};

/* Data-structure operation costs (average case unless noted). */
window.DSA.DS_TABLE = {
  cols: ["Access", "Search", "Insert", "Delete", "Space"],
  rows: [
    ["Array (Python list)", "O(1)", "O(n)", "O(n)", "O(n)", "O(n)", "Insert/delete at the end is O(1)"],
    ["Stack (list)", "O(n)", "O(n)", "O(1)", "O(1)", "O(n)", "Push and pop at the end only"],
    ["Queue (deque)", "O(n)", "O(n)", "O(1)", "O(1)", "O(n)", "Both ends are O(1)"],
    ["Singly linked list", "O(n)", "O(n)", "O(1)", "O(1)", "O(n)", "O(1) only once you hold the node"],
    ["Hash table (dict, set)", "—", "O(1)", "O(1)", "O(1)", "O(n)", "Worst case O(n) with heavy collisions"],
    ["Binary search tree", "O(log n)", "O(log n)", "O(log n)", "O(log n)", "O(n)", "Degrades to O(n) if unbalanced"],
    ["Balanced tree (AVL, red-black)", "O(log n)", "O(log n)", "O(log n)", "O(log n)", "O(n)", "Guaranteed"],
    ["Binary heap (heapq)", "O(1) min", "O(n)", "O(log n)", "O(log n)", "O(n)", "heapify is O(n)"],
    ["Trie", "—", "O(L)", "O(L)", "O(L)", "O(total letters)", "L = word length"],
    ["Graph (adjacency list)", "—", "O(V + E)", "O(1)", "O(E)", "O(V + E)", "Search means a full traversal"],
  ],
};
window.DSA.SORT_TABLE = [
  ["Bubble sort", "O(n)", "O(n²)", "O(n²)", "O(1)", "Yes"],
  ["Selection sort", "O(n²)", "O(n²)", "O(n²)", "O(1)", "No"],
  ["Insertion sort", "O(n)", "O(n²)", "O(n²)", "O(1)", "Yes"],
  ["Merge sort", "O(n log n)", "O(n log n)", "O(n log n)", "O(n)", "Yes"],
  ["Quick sort", "O(n log n)", "O(n log n)", "O(n²)", "O(log n)", "No"],
  ["Heap sort", "O(n log n)", "O(n log n)", "O(n log n)", "O(1)", "No"],
  ["Python sorted() (Timsort)", "O(n)", "O(n log n)", "O(n log n)", "O(n)", "Yes"],
  ["Counting sort", "O(n + k)", "O(n + k)", "O(n + k)", "O(k)", "Yes"],
];
window.DSA.GROWTH = [
  ["O(1)", "Constant", "1", "1", "1", "Dict lookup, append, arithmetic", "great"],
  ["O(log n)", "Logarithmic", "3", "10", "20", "Binary search, heap push", "great"],
  ["O(n)", "Linear", "10", "1,000", "1,000,000", "One loop, hash-map pass", "good"],
  ["O(n log n)", "Linearithmic", "33", "10,000", "20,000,000", "Sorting", "good"],
  ["O(n²)", "Quadratic", "100", "1,000,000", "10¹²", "Nested loops", "fair"],
  ["O(2ⁿ)", "Exponential", "1,024", "10³⁰¹", "—", "All subsets", "bad"],
  ["O(n!)", "Factorial", "3,628,800", "—", "—", "All orderings", "bad"],
];
window.DSA.MORE_CHEAT = [
  { group: "str", rows: [
    ["s[i], len(s)", "O(1)", "Strings are immutable"],
    ["s + t", "O(n + m)", "In a loop this is O(n²). Collect parts in a list, then ''.join(parts)"],
    ["''.join(parts)", "O(n)", "The right way to build a string"],
    ["s[a:b], s[::-1]", "O(k)", "Slicing copies"],
    ["x in s, s.find(x)", "O(n · m)", "Substring search"],
    ["s.split(), s.strip(), s.lower()", "O(n)", ""],
    ["sorted(s)", "O(n log n)", "Returns a list of characters"],
  ]},
  { group: "collections", rows: [
    ["Counter(items)", "O(n)", "Counts in one pass"],
    ["counter.most_common(k)", "O(n log k)", ""],
    ["defaultdict(list)[key].append(x)", "O(1)", "No KeyError for new keys"],
    ["bisect.bisect_left(sorted_list, x)", "O(log n)", "Binary search built in"],
    ["bisect.insort(sorted_list, x)", "O(n)", "Finding the spot is O(log n); the insert shifts"],
  ]},
];

/* Mock interview script. Minutes are for a 45-minute round and scale with the chosen length. */
window.DSA.INTERVIEW_PHASES = [
  { key: "U", title: "Understand", min: 5, say: "Read the problem aloud. Restate it in your own words. Ask about empty input, duplicates, negatives and the size of n.",
    interviewer: ["Take a minute to read the problem, then tell me what it is asking in your own words.", "What questions do you have before you start?"] },
  { key: "M", title: "Match", min: 3, say: "Name the input type, turn n into a time budget, and say which pattern the clues point to.",
    interviewer: ["What kind of problem does this look like to you?"] },
  { key: "P", title: "Plan", min: 7, say: "Trace a tiny example by hand. Say the brute force and its cost. Then explain the faster idea before writing code.",
    interviewer: ["Walk me through a small example.", "What is the simplest solution, and how fast is it?", "Can you do better than that?"] },
  { key: "I", title: "Implement", min: 20, say: "Write the code and narrate each line: what the variable holds, why the loop stops.",
    interviewer: ["Go ahead and code it. Keep talking me through what you write."] },
  { key: "R", title: "Review", min: 6, say: "Dry-run your code on the example line by line. Then try an empty input and a one-element input.",
    interviewer: ["Walk through your code with an example.", "Which edge cases could break this?"] },
  { key: "E", title: "Evaluate", min: 4, say: "State time and space complexity and why. Mention one trade-off or improvement.",
    interviewer: ["What are the time and space complexity?", "If you had more time, what would you change?"] },
];
window.DSA.RUBRIC = [
  ["talk", "Communication", "I kept talking, even when unsure. No long silences."],
  ["clarify", "Understanding", "I restated the problem and asked about edge cases before coding."],
  ["approach", "Problem solving", "I said the brute force first, then explained the better idea."],
  ["code", "Coding", "My code ran, with clear names and no major rewrites."],
  ["verify", "Verification", "I dry-ran an example and stated time and space complexity."],
];
window.DSA.UNFREEZE = [
  ["Breathe and say it", "“Let me take a moment to think out loud.” Silence is the only wrong answer."],
  ["Restate", "Say the input and output again in one sentence. Half of freezes are a misread problem."],
  ["Tiny example", "Write a 3-element input and solve it by hand. Describe what your hands just did."],
  ["Brute force", "Say the slow, obvious solution and its cost. Now you have something to improve."],
];

/* Pattern picker: ask in order, stop at the first "yes". */
window.DSA.PICKER = [
  { q: "Is the input sorted, or would sorting it help?", a: [["Binary search", "Binary Search", "Look for one value or a boundary in O(log n)."], ["Two pointers", "Two Pointers", "Pairs or triplets: move in from both ends."]] },
  { q: "Does it ask about a contiguous subarray or substring?", a: [["Sliding window", "Sliding Window", "Longest or shortest stretch that satisfies a rule."], ["Prefix sums", "Arrays & Hashing", "Count or find subarrays with a given sum: store running totals in a dict."], ["Kadane", "Greedy", "Maximum subarray sum: extend the run or start fresh."]] },
  { q: "Is the input a list of intervals (start, end)?", a: [["Merge / sweep", "Intervals", "Sort by start, then merge overlaps or sweep through start and end events."]] },
  { q: "Is it a linked list?", a: [["Reverse / dummy node / fast and slow", "Linked List", "Rewire pointers; a dummy head removes edge cases; fast and slow pointers find the middle or a cycle."]] },
  { q: "Does it ask for the next greater or smaller element, or involve a histogram?", a: [["Monotonic stack", "Stack", "Keep a stack that stays sorted; each element is pushed and popped once."]] },
  { q: "Is it a tree?", a: [["BFS", "Trees", "Level by level: use a queue."], ["DFS", "Trees", "Paths, depths and subtrees: recurse and combine the children's answers."]] },
  { q: "Does it involve prefixes of many words?", a: [["Trie", "Tries", "Share common prefixes in a letter tree."]] },
  { q: "Does it ask for the top K, or a running median?", a: [["Heap", "Heap / Priority Queue", "A heap of size K, or two heaps for a median."]] },
  { q: "Must you generate all combinations, subsets or permutations?", a: [["Backtracking", "Backtracking", "Choose, explore, un-choose. Expect small n."]] },
  { q: "Is it a graph of dependencies or connections?", a: [["Topological sort", "Graphs", "Ordering with prerequisites."], ["Union-find", "Advanced Graphs", "Counting or merging components."], ["Dijkstra", "Advanced Graphs", "Cheapest path with weighted edges."], ["BFS", "Graphs", "Fewest steps with unweighted edges."]] },
  { q: "Is it min / max / count with overlapping sub-problems?", a: [["Dynamic programming", "1-D Dynamic Programming", "Define the state, write the recurrence, cache it."], ["Two-dimensional DP", "2-D Dynamic Programming", "When the state needs two indexes: two strings, or a grid."]] },
  { q: "Is it a grid with regions to explore?", a: [["Grid DFS / BFS", "Graphs", "Each cell is a node with four neighbours; mark cells as visited."]] },
  { q: "Does it ask for a cache or a structure with O(1) operations?", a: [["Hash map + linked list design", "Linked List", "Combine a dict for lookup with a doubly linked list for order (LRU cache)."]] },
];
