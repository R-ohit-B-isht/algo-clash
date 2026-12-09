/* The interviewer's next question. After anything is answered, the requirement changes.
   pattern[name] = { ch: [[question, strong answer]], sd: [target, question, strong answer] }
   target is a chapter id, "lab:<id>" or "sdp:<id>". */
window.DSA = window.DSA || {};
DSA.NEXT = {
  pattern: {
    "Arrays & Hashing": {
      ch: [
        ["The input now arrives already sorted. Can you drop the hash map?", "Usually yes. Sorted order lets two pointers or binary search replace the lookup table, so extra memory falls from O(n) to O(1) while time stays O(n) or O(n log n). Say the trade aloud: the map bought speed on unsorted data; order gives you the same information for free."],
        ["The data no longer fits in memory: 50 GB on a machine with 4 GB. Now what?", "Split it by `hash(key) % k` into k files, so equal keys always land in the same file and each file fits in memory. Solve every file with the same in-memory code and combine the answers. If the question needs order instead, use an external merge sort: sort chunks, then k-way merge them with a heap."],
        ["The values arrive as an endless stream and you must answer at any moment.", "Keep only the running state the answer needs (a count map, a set of seen values, a running best) and update it per item in O(1). If even that state is too big, switch to an approximate structure: a Bloom filter for \"seen before\", a count-min sketch for frequencies, and state the error you accept."],
        ["Keys are now long strings, and many are almost identical. Does your O(1) lookup still hold?", "Hashing a key costs O(length of the key), so a lookup is O(L), not O(1). Python caches a string's hash after the first use, but comparing on a collision is still O(L). Mention it, and if prefixes matter, propose a trie."]
      ],
      sd: ["consistent-hashing", "One machine cannot hold the whole hash map. How do you spread the keys over 20 servers, and what happens when you add a 21st?", "`hash(key) % 20` works until the count changes: going to 21 remaps almost every key. Consistent hashing puts servers and keys on a ring so adding a server moves only about 1/21 of the keys. Virtual nodes even out the load."]
    },
    "Two Pointers": {
      ch: [
        ["The array is not sorted and you may not sort it (the original indices matter).", "Two pointers moving inward rely on order, so they no longer work. Either sort a copy of (value, index) pairs and keep the indices, costing O(n log n) time and O(n) space, or fall back to a hash map for O(n) time."],
        ["Extend it from a pair to a triple, then to k values.", "Fix one value with a loop and run the two-pointer pass on the rest: O(n²) for three. For k, recurse: fix one, solve k-1 on the suffix, and bottom out at the two-pointer pair. That is O(n^(k-1)). Skip equal neighbours at every level to avoid duplicate answers."],
        ["The input is a singly linked list, so you cannot walk backwards.", "Use fast and slow pointers to find the middle, reverse the second half in place, then walk both halves forward together. It stays O(n) time and O(1) space. Offer to restore the list afterwards if the caller still needs it."],
        ["There are duplicates and the answer must list each distinct result once.", "After recording a hit, advance the left pointer past every equal value and the right pointer back past every equal value. Doing it with pointer skips keeps O(1) extra space; a set of seen answers would work but costs memory."]
      ],
      sd: ["storage-engines", "You merged two sorted arrays with two pointers. A database has 40 sorted files on disk and must merge them. How?", "The same idea with a heap: a k-way merge keeps one cursor per file and a min-heap of the current heads, so memory is O(k) however large the files are. This is exactly how an LSM-tree storage engine compacts its sorted runs."]
    },
    "Sliding Window": {
      ch: [
        ["The numbers can now be negative. Does the window still work?", "Not for sum conditions. Shrinking the window is only safe when removing an element always moves the sum one way; negatives break that. Use prefix sums with a hash map (count of earlier prefixes equal to current minus target) or a monotonic deque for the shortest-window version."],
        ["Change \"at most k\" to \"exactly k\".", "Count windows with at most k and subtract windows with at most k-1. Each is one ordinary pass, so it is still O(n). Trying to hold \"exactly\" in a single window fails because the window is no longer monotonic."],
        ["The data is a live stream and the window is the last 5 minutes, not the last k items.", "Keep a deque of (timestamp, value). On each arrival, push it and pop from the front while the front is older than now minus 5 minutes, updating the running total as you pop. Each item enters and leaves once: O(1) amortised."],
        ["You need the maximum of every window, not the sum.", "A running sum cannot give a max back when the max leaves. Keep a deque of indices whose values are decreasing: pop smaller values from the back when a new one arrives, pop the front when it leaves the window. The front is always the max; O(n) overall."]
      ],
      sd: ["lab:rate-limiter", "\"At most 100 requests per user in any 60 seconds\" is a sliding window. Now build it for 10 million users across 30 servers.", "The counters must live in a shared store such as Redis, not in each server, or a user gets 100 per server. A sliding-window log is exact but stores every timestamp; a sliding-window counter (two fixed buckets, weighted) stores two numbers per user and is close enough. Decide what happens when the store is down: fail open or fail closed."]
    },
    "Stack": {
      ch: [
        ["Do it without recursion and without an explicit stack: O(1) extra space.", "Possible only when the structure lets you encode the stack elsewhere: a counter when there is one bracket type, the input array itself when you may overwrite it, or parent pointers in a tree. Otherwise say so: the stack depth is information the algorithm truly needs."],
        ["The input is 2 GB and deeply nested. What breaks first?", "Recursion: Python stops near 1,000 frames. An explicit list as the stack lives on the heap and survives. If the nesting itself is the 2 GB, process it as a stream and keep only the open items on the stack."],
        ["Add a getMin() that is O(1) at any time.", "Keep a second stack of minimums: push the smaller of the new value and the current minimum every time, pop both together. Or store (value, min so far) pairs. Both keep push, pop and getMin at O(1)."],
        ["You found the next greater element to the right. Now do it for a circular array.", "Walk the array twice (indices 0 to 2n-1, using i % n) with the same decreasing stack, pushing indices only during the first pass. Every index is still pushed and popped at most once, so it stays O(n)."]
      ],
      sd: ["sagas", "An order touches payment, stock and shipping, and step 3 fails. How do you undo steps 1 and 2 across three services?", "There is no shared transaction, so each step needs a compensating action, and the compensations run in reverse order of the steps that succeeded: last done, first undone. That is a stack. This pattern is a saga; the hard part is making each compensation safe to retry."]
    },
    "Binary Search": {
      ch: [
        ["The array has duplicates and you need the first position, not any position.", "On a match, do not return: record it and keep searching left (`hi = mid - 1`). That is the lower-bound template, `bisect_left` in Python. The last position is the mirror image, or `bisect_right - 1`."],
        ["The array was rotated at an unknown point.", "At each step one half is still sorted: compare `nums[lo]` with `nums[mid]` to see which. If the target lies inside the sorted half's range go there, otherwise go to the other half. Still O(log n). With duplicates the test can be ambiguous, and the worst case degrades to O(n)."],
        ["There is no array at all: find the smallest speed, capacity or day that works.", "Binary search the answer. It needs a yes/no check that is monotonic: once a value works, every larger value works. Search the range of possible answers and call the check at each midpoint: O(n log range)."],
        ["The array is too long to know its length (an API returns out-of-range for bad indices).", "Grow the upper bound by doubling (1, 2, 4, 8 ...) until it passes the target or runs off the end, then binary search inside the last interval. Both phases are O(log position)."]
      ],
      sd: ["indexes", "Binary search needs sorted data in memory. A table has 2 billion rows on disk. How does a database find one row quickly?", "A B-tree index: sorted keys in pages of a few hundred entries each, so the tree is only 3 or 4 levels deep and a lookup reads 3 or 4 pages instead of 31 probes scattered over the disk. The cost is slower writes and extra space for every index."]
    },
    "Linked List": {
      ch: [
        ["Do it in one pass and O(1) extra space.", "Use two pointers at a fixed gap or at two speeds: n steps apart to find the n-th from the end, fast and slow to find the middle or detect a cycle. A dummy head node removes the special case of changing the first node."],
        ["It is now a doubly linked list. What gets easier and what gets harder?", "Deleting a node you already hold becomes O(1) because you can reach its predecessor, which is what an LRU cache needs. The price is two pointers to fix on every insert and delete, and twice the pointer memory."],
        ["The list might contain a cycle.", "Your loop would never end. Run Floyd's fast and slow pointers first: if they meet there is a cycle. To find where it starts, move one pointer back to the head and advance both one step at a time; they meet at the entry."],
        ["Reverse it in groups of k instead of the whole list.", "Check that k nodes remain, reverse exactly those k with the usual three-pointer loop, connect the previous group's tail to the new head, and move on. A dummy head keeps the first group uniform. O(n) time, O(1) space."]
      ],
      sd: ["lab:kv-store", "A hash map plus a doubly linked list gave you an in-memory cache. Make it a cache shared by 200 application servers.", "It becomes its own service. Keys are spread over cache nodes with consistent hashing, each node runs the same map-plus-list eviction locally, and you must now decide on replication, what a node failure loses, and how to stop a stampede when a hot key expires."]
    },
    "Trees": {
      ch: [
        ["The tree is a linked list in disguise: 100,000 nodes, all on the left. What happens to your recursion?", "It overflows the stack: recursion depth equals the height, and the height is n. Convert to an explicit stack for depth-first or a queue for level order. Also state the complexity in terms of height h, not log n, because the tree is not balanced."],
        ["It is a binary search tree. What can you skip?", "Whole subtrees. At each node the ordering tells you which side can hold the answer, so searches drop from O(n) to O(h). An in-order walk visits the values in sorted order, which turns many tree questions into sorted-array questions."],
        ["Nodes have a parent pointer but you are not given the root.", "Walk upwards. For a lowest common ancestor, treat the two upward paths as two linked lists and find their intersection: either with a set of visited ancestors, or with the two-pointer switch trick in O(1) space."],
        ["Each node can have any number of children, not two.", "Replace `left` and `right` with a loop over `node.children`. Depth-first and breadth-first search are unchanged; in-order traversal stops meaning anything. Complexity is still O(n) because each node is visited once."]
      ],
      sd: ["storage-engines", "You balanced a tree in memory. Why do databases use B-trees on disk, and when do they pick an LSM-tree instead?", "A disk read fetches a whole page, so a node should fill a page: hundreds of keys per node, 3 or 4 levels for billions of rows. B-trees update pages in place and are good for reads. LSM-trees turn writes into sequential appends and merge later, so they win on write-heavy loads and pay with compaction work."]
    },
    "Tries": {
      ch: [
        ["Return the 5 most popular completions, not all of them.", "Walking the whole subtree on every keystroke is too slow. Store the top 5 at every node and update them along the path when a word's count changes. Lookup becomes O(length of the prefix); the cost moves to writes and memory."],
        ["Memory is the problem: 10 million words.", "Compress chains of single children into one edge (a radix tree), store children in a dict or sorted array instead of 26 slots, or share common suffixes too (a DAWG). If you only need membership, a hash set or Bloom filter is far smaller."],
        ["Support a wildcard: `.` matches any letter.", "On a `.`, branch into every child and continue with depth-first search; on a normal letter follow the one edge. Worst case is O(26^dots) for that word, so mention it and cap the number of wildcards if you can."],
        ["Words can be deleted.", "Unmark the end-of-word flag, then walk back up removing nodes that have no children and are not the end of another word. Keeping a pass-through count on each node makes that check O(1) and also answers \"how many words start with this prefix\"."]
      ],
      sd: ["sdp:typeahead", "The trie works on your laptop. Now it is search suggestions for 500 million users, with results in under 100 ms.", "Precompute the top results per prefix offline from query logs, shard by prefix, keep the hot prefixes in memory close to users, and debounce on the client so every keystroke is not a request. Freshness becomes a pipeline question: how quickly a trending query enters the suggestions."]
    },
    "Heap / Priority Queue": {
      ch: [
        ["k is nearly as large as n. Is the heap still the right tool?", "No. A heap of size k costs O(n log k), which is close to a full sort. Use a heap of size n-k for the opposite end, or quickselect for O(n) average time when you do not need the items in order."],
        ["Priorities change after items are inserted.", "A binary heap cannot find an item to update it. Push the new priority as a fresh entry and skip stale entries when they surface (lazy deletion), keeping the current priority in a dict. The heap grows, but every operation stays O(log n)."],
        ["Now return the median at any time, not the largest.", "Use two heaps: a max-heap for the lower half and a min-heap for the upper half, kept within one item of each other. Insert is O(log n) and the median is read from the tops in O(1)."],
        ["Items must also expire from a sliding window.", "A heap cannot delete from the middle. Either store (value, index) and discard tops that have left the window when you read, or use a balanced structure. For a window maximum specifically, a monotonic deque is simpler and O(n) overall."]
      ],
      sd: ["lab:leaderboard", "Top 10 with a heap is easy in one process. Build a live leaderboard for 50 million players.", "Use a sorted set (a skip list, as in Redis) so both \"update my score\" and \"read rank range\" are O(log n). Shard when one node is not enough and merge the per-shard top lists, cache the top page because almost everyone reads it, and decide how stale a displayed rank may be."]
    },
    "Backtracking": {
      ch: [
        ["The input has duplicates and each distinct answer must appear once.", "Sort first, then at each depth skip a value equal to the one just tried at that same depth (`if i > start and a[i] == a[i-1]: continue`). That prunes duplicate branches before they are explored, which is cheaper than filtering with a set at the end."],
        ["Only count the answers, or only say whether one exists.", "Then you do not need to build them. Existence can stop at the first hit. Counting usually has overlapping subproblems, so it becomes dynamic programming: the state is what the remaining choices depend on, not the path taken."],
        ["n grows from 10 to 25. Is it still feasible?", "2^25 is about 33 million subsets, fine; 25! permutations is not. State which you have. Then prune harder: check constraints before recursing, order choices so failures come early, and memoise on a bitmask if states repeat."],
        ["Return the answers one at a time without storing them all.", "Make the function a generator and `yield` each completed path (a copy of it). Memory falls from O(number of answers) to O(depth), and the caller can stop early."]
      ],
      sd: ["job-scheduler", "Your search explores millions of branches on one core. How do you spread it over 100 machines?", "Split the search space at the top levels into independent subtrees and put each on a queue as a job; workers pull, explore and report. You need to handle a worker dying mid-job (re-queue after a timeout), duplicate results, and a shared best-so-far if you prune by bound."]
    },
    "Graphs": {
      ch: [
        ["The edges now have weights.", "Breadth-first search no longer gives shortest paths. Use Dijkstra with a min-heap for non-negative weights, O(E log V). With negative edges use Bellman-Ford, O(V·E). If the weights are only 0 and 1, a deque (0-1 BFS) keeps it linear."],
        ["Edges are added over time and you must answer \"are these two connected?\" after each one.", "Re-running a search per query is O(V+E) each. Union-find with path compression and union by size makes each add and each query almost O(1). It cannot handle edge deletions, so ask whether those happen."],
        ["The graph is a grid with 10^8 cells and does not fit in memory as an adjacency list.", "Do not build one: neighbours of (r, c) are computed from the coordinates. Mark visited cells in place or in a bit array. If you only need the path between two points, bidirectional search or A* explores far fewer cells."],
        ["Return the actual path, not just its length.", "Record each node's parent when you first reach it. At the target, follow parents back to the source and reverse. The memory is O(V) and the search itself is unchanged."]
      ],
      sd: ["social-graph", "Friends-of-friends was a two-level search. Do it for a network with a billion users and people who have 50 million followers.", "The graph is sharded by user, so each hop is a fan-out of network calls; two hops from a celebrity touches millions of nodes. Precompute or cache the expensive answers, cap the fan-out, treat very high-degree nodes as a special case, and accept slightly stale results."]
    },
    "Advanced Graphs": {
      ch: [
        ["Some edges now have negative weights.", "Dijkstra is wrong here: it finalises a node before a cheaper path through a negative edge is found. Use Bellman-Ford, which relaxes every edge V-1 times, and one more round detects a negative cycle, in which case no shortest path exists."],
        ["You need the shortest path between every pair, not from one source.", "For a dense graph with a few hundred nodes, Floyd-Warshall is O(V³) and a few lines. For a large sparse graph run Dijkstra from each source: O(V·E log V). Say which case you are in."],
        ["At most k stops are allowed.", "The state is now (node, stops used), so a node may be worth revisiting with fewer stops. Run Bellman-Ford for exactly k+1 rounds using a copy of the previous round's distances, or Dijkstra over (cost, node, stops)."],
        ["Edge weights change while queries keep coming, as in live traffic.", "Recomputing from scratch per query is too slow. Precompute structure that changes rarely (contraction hierarchies, landmarks for A*), update only affected parts, and cache popular routes for a short time."]
      ],
      sd: ["proximity-rides", "Shortest path worked on 10,000 nodes. A ride app must find the nearest free drivers for a rider in a city with 200,000 moving cars.", "First it is a spatial lookup, not a graph search: index driver positions by geohash or a quadtree cell and query the rider's cell and its neighbours. Positions change every few seconds, so keep them in memory with a short expiry. Only then compute road distance for the few candidates."]
    },
    "1-D Dynamic Programming": {
      ch: [
        ["Cut the memory from O(n) to O(1).", "Look at which earlier states each step reads. If it is only the last one or two, keep those in variables and roll them forward. You lose the table, so if the interviewer later wants the actual choices you must keep parent information again."],
        ["Return the actual sequence of choices, not just the best value.", "Store, for each state, which choice produced its best value, then walk back from the final state. Or keep the full table and re-derive the choice at each step by checking which transition matches."],
        ["Count the number of ways instead of the best value.", "Replace `min` or `max` with a sum and set the base case to 1 way of doing nothing. Check whether order matters: looping over items outside and amounts inside counts combinations; the other way round counts permutations."],
        ["The houses are now in a circle, so the first and last are neighbours.", "Break the circle into two straight cases: solve without the first item, solve without the last, and take the better. The linear solution is reused unchanged."]
      ],
      sd: ["caching", "Memoisation stored answers so the function never repeated work. A web service computes an expensive result per user. Same idea?", "Yes: a cache is memoisation with two new problems. The inputs can change, so entries need invalidation or an expiry time, and memory is finite, so you need an eviction policy. Also guard against many requests recomputing the same missing key at once."]
    },
    "2-D Dynamic Programming": {
      ch: [
        ["Both strings are 100,000 long. Your table has 10^10 cells.", "Each row reads only the row above, so keep two rows: O(min(m, n)) memory. Time is still O(m·n), which is too slow here, so ask about structure: a small edit distance allows a banded table, O(n·k)."],
        ["Some cells are blocked, or moves can go in all four directions.", "Blocked cells are just states with value 0 or infinity. Four directions break the top-to-bottom fill order because states depend on each other in cycles; that is a shortest-path problem on a grid, so use breadth-first search or Dijkstra."],
        ["Reconstruct the alignment or the path, not just the score.", "Walk back from the last cell: at each cell see which neighbour produced its value and step there. This needs the whole table. To have both low memory and the path, Hirschberg's divide-and-conquer does it in linear space."],
        ["Top-down or bottom-up: which would you ship, and why?", "Top-down with memoisation is quicker to write and computes only reachable states, but can hit the recursion limit and has call overhead. Bottom-up needs the fill order worked out, runs faster and allows the rolling-row memory trick."]
      ],
      sd: ["batch-stream", "The table took seconds for one pair. You must compute similarity for 100 million document pairs every night.", "That is a batch job: partition the pairs, run them on many workers, write results to storage, and make each task safe to retry. First cut the pairs: a cheap filter such as MinHash signatures removes pairs that cannot be similar before the expensive table runs."]
    },
    "Greedy": {
      ch: [
        ["Prove the greedy choice is safe.", "Use an exchange argument: take any optimal answer that differs from yours at the first choice, swap in the greedy choice, and show it is no worse. If you cannot make that argument, look for a counter-example before trusting it."],
        ["Give an input where greedy fails.", "Coins 1, 3, 4 and amount 6: taking the largest first gives 4+1+1 (three coins) but 3+3 is two. When a local choice can block a better combination later, you need dynamic programming."],
        ["Each item now has a weight as well as a value.", "A single sort key may no longer be enough. Fractional knapsack is still greedy by value per weight; 0/1 knapsack is not and needs dynamic programming. Say which problem the change turned it into."],
        ["Items arrive one at a time and you must decide immediately.", "This is the online version. You cannot sort first, so keep a heap of what you have accepted and swap out the worst when a better item arrives, or accept a provable approximation and state its bound."]
      ],
      sd: ["load-balancing", "\"Send each job to the least busy machine\" is a greedy rule. What goes wrong with 2,000 servers and 50 load balancers?", "Each balancer sees stale load, so they all pick the same \"least busy\" server and overload it. Picking two servers at random and choosing the less loaded one avoids the herd with almost no coordination. Health checks and slow start for new servers matter as much as the rule."]
    },
    "Intervals": {
      ch: [
        ["Intervals arrive one at a time and you must keep the merged set current.", "Sorting once no longer works. Keep the merged intervals in a sorted structure, binary-search the insertion point, and merge with the neighbours it overlaps: O(log n) to find plus the number merged."],
        ["Do [1,2] and [2,3] overlap?", "Ask. Closed intervals touching at 2 overlap; half-open [start, end) do not, which is the usual convention for meetings. It changes `<` to `<=` in one comparison and is the most common bug here."],
        ["Instead of merging, find the largest number that overlap at once.", "Sweep line: turn each interval into +1 at its start and -1 at its end, sort the events (ends before starts at the same time for half-open intervals), and track the running total. A min-heap of end times gives the same answer."],
        ["There are a million intervals and many queries asking \"what covers point x?\"", "Sorting per query is wasteful. Build an interval tree or a segment tree once so each query is O(log n + answers). If the intervals do not overlap, a sorted list and binary search is enough."]
      ],
      sd: ["lab:ticket-booking", "Detecting overlap is easy on a list. Two users book the same seat at the same millisecond on different servers. What stops a double booking?", "The check and the write must be atomic in the database, not in application code: a unique constraint on (show, seat), or a conditional update that only succeeds if the seat is still free. A hold with an expiry covers the payment step; a queue in front protects the database during a rush."]
    },
    "Math & Geometry": {
      ch: [
        ["The numbers can exceed 64 bits.", "Python integers grow as needed, so the result is correct but each operation is no longer O(1): multiplying two n-digit numbers is more than linear. In other languages you would take the result modulo a prime at each step or use a big-integer type."],
        ["Do it without multiplication, division or the built-in power.", "Use shifts and addition: double a running value and add it when the matching bit is set. Division is repeated subtraction of the largest shifted divisor. Both are O(log n) steps."],
        ["Rotate or transform the matrix in place.", "Find the cycle each cell belongs to and move values around it with one temporary, or compose two simple in-place steps: transpose then reverse each row gives a 90-degree rotation. O(1) extra space."],
        ["The inputs are floating-point, not integers.", "Never compare floats with `==`: compare within a tolerance. Prefer integer arithmetic where you can, for example cross-multiplying instead of dividing to compare slopes, or use `fractions.Fraction`."]
      ],
      sd: ["napkin-math", "You estimated an algorithm's steps. Estimate a system: 50 million daily users each load a feed 10 times a day. How many servers?", "500 million requests a day is about 6,000 a second on average, perhaps 15,000 at peak. If one server handles 500 a second you need about 30, plus headroom for failures. Showing the arithmetic and stating the assumptions matters more than the exact number."]
    },
    "Bit Manipulation": {
      ch: [
        ["Every number appears three times except one. XOR no longer cancels.", "Count each bit position across all numbers modulo 3; the bits left over form the answer. In Python, handle the sign bit yourself because integers are unbounded: fix a 32-bit width and convert at the end."],
        ["Two numbers are unique instead of one.", "XOR everything to get a ^ b. Any set bit in that result is a position where they differ; split the numbers into two groups by that bit and XOR each group separately. Still O(n) time and O(1) space."],
        ["Represent a set of up to 20 items for a dynamic-programming state.", "Use an integer bitmask: bit i set means item i is in the set. Membership, add and remove are single operations, the mask is hashable, and there are 2^20, about a million, states."],
        ["Python has no fixed-width integers. Does your overflow trick still work?", "No: `~x` and left shifts never wrap. Mask with `& 0xFFFFFFFF` after each step to emulate 32 bits, and convert a result with the top bit set back to negative with `x - (1 << 32)`."]
      ],
      sd: ["bloom-filter", "A bitmask held a small set. You must check \"have we seen this URL?\" for 10 billion URLs.", "A Bloom filter: k hash functions set k bits in a large bit array. It never misses a URL it has seen but sometimes says yes wrongly; about 10 bits per item gives roughly 1% false positives, so 10 billion URLs need about 12 GB instead of hundreds."]
    }
  },

  /* Chains for specific problems: the requirement changes, then it becomes a system. { q, a, code?, open? } */
  prob: {
    "lru-cache": [
      { q: "Each entry must now expire 60 seconds after it was written.", a: "Store the expiry time next to the value. On `get`, an entry past its time is treated as missing and removed (lazy expiry), so no background thread is needed. Lazy expiry alone leaves dead entries taking up capacity until they are touched, so real caches also sweep a sample periodically.", code: "from collections import OrderedDict\n\nclass LRUCacheTTL:\n    def __init__(self, capacity, ttl):\n        self.cache = OrderedDict()          # key -> (value, expires_at)\n        self.cap, self.ttl = capacity, ttl\n\n    def get(self, key, now):\n        if key not in self.cache:\n            return -1\n        value, expires_at = self.cache[key]\n        if now >= expires_at:                # expired: behave as a miss\n            del self.cache[key]\n            return -1\n        self.cache.move_to_end(key)\n        return value\n\n    def put(self, key, value, now):\n        self.cache[key] = (value, now + self.ttl)\n        self.cache.move_to_end(key)\n        if len(self.cache) > self.cap:\n            self.cache.popitem(last=False)\n\nc = LRUCacheTTL(2, 60)\nc.put('a', 1, now=0)\nc.put('b', 2, now=30)\nprint(c.get('a', now=59))    # still alive\nprint(c.get('a', now=61))    # expired\nprint(c.get('b', now=61))    # written later, still alive" },
      { q: "Evict the least frequently used entry instead of the least recently used.", a: "Recency order is no longer enough: you need a use count per key and a way to find the smallest count in O(1). Keep a map from count to an ordered set of keys with that count, plus the current minimum count. A hit moves the key from bucket c to bucket c+1; ties inside a bucket are broken by recency.", open: "solve:lfu-cache" },
      { q: "Ten threads call get and put at the same time.", a: "`get` is a write here because it reorders the list, so a plain read lock is not enough. One lock around every operation is correct and simple. To scale, split the cache into N independent shards by `hash(key) % N`, each with its own lock, so threads rarely contend. Mention that the capacity is then per shard." },
      { q: "The capacity must be changeable while the cache is running.", a: "Growing is just changing the number. Shrinking must evict from the least-recent end until the size fits, which can be a long pause if done in one go; doing it gradually on later writes keeps each call O(1) amortised." },
      { q: "Now it is one cache shared by 200 application servers. Design it.", a: "It becomes a service. Spread keys over cache nodes with consistent hashing so adding a node moves few keys; each node runs this same LRU locally. Decide whether to replicate (a lost node otherwise means cold misses hitting the database), set expiry times, and stop a stampede when a hot key expires by letting one caller recompute while others wait.", open: "lab:kv-store" }
    ],
    "lfu-cache": [
      { q: "A key that was hot last week still has a huge count and never leaves. Fix it.", a: "Counts must age. Halve every count periodically, or count only within a recent window, so old popularity fades. Redis does this with a small probabilistic counter that decays over time." },
      { q: "Compare it with LRU. When is each one wrong?", a: "LRU is fooled by a one-off scan: a burst of new keys pushes out everything useful. LFU is fooled by history: stale popular keys linger and brand-new keys are evicted before they can prove themselves. Hybrids such as LRU-K, ARC and TinyLFU keep a little of both." },
      { q: "Across many servers you cannot afford an exact count per key. What then?", a: "Estimate. A count-min sketch stores approximate frequencies for millions of keys in a few megabytes, with a known overestimate. An admission filter built on it decides whether a new key deserves to replace the eviction candidate.", open: "chapter:sketches" }
    ],
    "min-stack": [
      { q: "Add getMax() too, also O(1).", a: "Mirror the idea: keep the running maximum beside the running minimum, either as a second auxiliary stack or as (value, min, max) triples. All operations stay O(1)." },
      { q: "Use O(1) extra space per element instead of a second stack.", a: "Store one number per entry: the difference between the pushed value and the current minimum. A negative difference marks the pushes that set a new minimum, and popping one of those restores the previous minimum from the difference. It works but is easy to get wrong; say you would only do it if memory truly mattered." },
      { q: "Now it is a queue, not a stack: getMin() of everything still in the queue.", a: "The minimum can leave from the front, so a stack of minimums fails. Keep a monotonic deque of candidates: when a value arrives, pop larger values from the back; when the front value leaves the queue, pop it from the deque. Amortised O(1)." }
    ],
    "implement-trie-prefix-tree": [
      { q: "Add delete(word).", a: "Clear the end-of-word flag, then walk back up removing nodes that have no children and do not end another word. A pass-through counter on each node makes that test O(1)." },
      { q: "Return the 5 most searched words for a prefix.", a: "Cache the top 5 at every node and update them along the word's path when its count changes, so a lookup is O(prefix length) with no subtree walk." },
      { q: "Serve it as search suggestions for 500 million users.", a: "Build the per-prefix top lists offline from query logs, shard by prefix, keep hot prefixes in memory near users, and debounce on the client. Decide how quickly a trending query should appear.", open: "sdp:typeahead" }
    ],
    "find-median-from-data-stream": [
      { q: "Now the median of only the last k numbers.", a: "Values must leave as well as arrive, and a heap cannot delete from the middle. Use two heaps with lazy deletion (count the pending removals and discard them when they reach a top), or a sorted list with binary-search insert." },
      { q: "All values are integers between 0 and 100.", a: "Keep 101 counters. Insert is O(1) and the median is a walk over at most 101 buckets, so both are constant. Bounded ranges often beat a general structure." },
      { q: "A billion values a day across many machines, and a 1% error is acceptable.", a: "Exact medians cannot be merged across machines; sketches can. Each machine keeps a t-digest or a fixed-bucket histogram, and merging them gives approximate percentiles for the whole fleet. This is how latency p50 and p99 are monitored.", open: "chapter:tail-latency" }
    ],
    "time-based-key-value-store": [
      { q: "Timestamps can now arrive out of order.", a: "Appending no longer keeps each key's list sorted. Insert at the position found by binary search (O(n) shift in a list), or use a balanced tree or skip list per key for O(log n) inserts." },
      { q: "Old versions must be deleted after 30 days.", a: "Because each key's versions are sorted by time, expired ones form a prefix: find the cut with binary search and drop it. Do it lazily on access or in a periodic sweep, and always keep the newest version if it is still the current value." },
      { q: "This is how a versioned database works. Scale it to billions of keys.", a: "Partition by key so all versions of a key live together, store versions sorted by (key, timestamp) so a read is one seek, and compact old versions in the background. Timestamps from different machines disagree, so decide whose clock orders the writes.", open: "chapter:clocks-ordering" }
    ],
    "design-twitter": [
      { q: "A user follows 5,000 people. Is getNewsFeed still fast?", a: "Merging 5,000 lists with a heap costs O(k log 5,000) for k tweets, which is fine, but only if you read just the newest few from each list. Keep each user's tweets newest first and push only one head per followee into the heap." },
      { q: "A celebrity with 80 million followers posts. What does your design do?", a: "If feeds are built on write, that one post is 80 million inserts. If built on read, every reader merges at request time. Real systems mix them: push for ordinary accounts, pull celebrity posts at read time and merge." },
      { q: "Design the real thing.", a: "Tweets in a store partitioned by author, a follow graph, per-user feed lists precomputed in a cache by fan-out workers reading from a queue, and ranking on top. Then discuss what a user sees when the fan-out is behind.", open: "sdp:feed" }
    ],
    "insert-delete-getrandom-o1": [
      { q: "Duplicates are now allowed, and each copy must be equally likely.", a: "Keep the array of values, but map each value to a set of its indices. Delete removes any one index of the value, moves the last array element into that slot and fixes that element's index set." },
      { q: "getRandom must favour items by weight.", a: "Uniform index picking no longer works. With static weights, build prefix sums and binary-search a random number: O(log n). With changing weights use a Fenwick tree so both update and sample are O(log n)." },
      { q: "The stream is endless and you may keep only k items, each equally likely.", a: "Reservoir sampling: keep the first k; for item number i after that, replace a random kept item with probability k/i. Every item ends up kept with probability k/i without knowing the length in advance." }
    ],
    "kth-largest-element-in-a-stream": [
      { q: "k changes between calls.", a: "A fixed-size heap is built for one k. Keep all values in a sorted structure or two heaps with a movable boundary; with a sorted list, add is O(n) and any k is O(1). An order-statistic tree gives O(log n) for both." },
      { q: "Values can also be removed.", a: "Use lazy deletion: record removed values in a counter and discard them when they reach the top of the heap. If the removed value belongs in the top k, you need the items below the cut too, so keep a second heap of the rest." },
      { q: "Build the top 100 scores for a game with 50 million players.", a: "A sorted set per leaderboard, sharded if needed with the per-shard tops merged, and the top page cached because nearly every read asks for it.", open: "lab:leaderboard" }
    ],
    "logger-rate-limiter": [
      { q: "Memory grows forever as new messages arrive. Fix it.", a: "Entries older than 10 seconds can never matter again. Keep a queue of (timestamp, message) in arrival order and pop expired ones from the front on each call, deleting them from the map as you go." },
      { q: "Allow 5 per message per 10 seconds instead of 1.", a: "One timestamp is no longer enough. Keep a deque of recent timestamps per message and drop those older than the window (exact), or two fixed-window counters weighted by overlap (two numbers per key, approximately right)." },
      { q: "Enforce it across 30 servers.", a: "State must be shared, or each server allows its own quota. Put the counters in a store such as Redis with atomic increment and expiry, and decide what to do when the store is unreachable.", open: "lab:rate-limiter" }
    ],
    "design-hashmap": [
      { q: "The buckets get long. When and how do you resize?", a: "Track the load factor, items divided by buckets, and when it passes about 0.75 allocate twice as many buckets and re-insert everything. One resize is O(n), but doubling makes the average cost per insert O(1)." },
      { q: "An attacker sends keys that all land in one bucket.", a: "Every operation degrades to O(n). Defences: a hash function seeded with a random secret per process (Python does this for strings), or buckets that turn into balanced trees when they grow, as Java does." },
      { q: "The map must outgrow one machine.", a: "Partition the keys across nodes. `hash % N` remaps nearly everything when N changes; consistent hashing moves only the keys next to the new node.", open: "chapter:consistent-hashing" }
    ],
    "two-sum": [
      { q: "The array is sorted. Use O(1) extra space.", a: "Two pointers from both ends: if the sum is too small move the left pointer right, if too large move the right pointer left. O(n) time and no map.", open: "solve:two-sum-ii-input-array-is-sorted" },
      { q: "Return every distinct pair, not one.", a: "Sort, run two pointers, and after each hit skip over equal values on both sides so a pair is reported once. With a hash map instead, keep a set of pairs already reported." },
      { q: "Now three numbers that sum to the target.", a: "Sort, fix one number with a loop, and run the two-pointer pass on the remainder: O(n²). Skip equal values of the fixed number to avoid duplicate triples.", open: "solve:3sum" },
      { q: "The numbers are a stream; add(x) and find(target) are called millions of times.", a: "Decide which call is hot. If adds dominate, store counts in a map and let find scan the keys, O(n). If finds dominate, precompute every pair sum on add into a set: O(n) per add and O(1) per find." }
    ],
    "number-of-islands": [
      { q: "Land cells are added one at a time; report the island count after each.", a: "Re-running the search each time is O(rows·cols) per update. Union-find: each new land cell starts as its own island (count +1), then union with each land neighbour (count -1 per successful union). Nearly O(1) per update." },
      { q: "The grid is 100,000 by 100,000 and lives on disk.", a: "Process it in strips that fit in memory, label components inside each strip, then merge labels along strip borders with union-find. Only the border rows of neighbouring strips are needed at once." },
      { q: "Count islands with distinct shapes.", a: "Give each island a signature that ignores position: record every cell relative to the island's first cell, or record the sequence of moves the search made including backtracks. Put the signatures in a set." }
    ],
    "merge-intervals": [
      { q: "Intervals arrive one at a time; keep the merged set up to date.", a: "Keep the merged intervals sorted, binary-search where the new one goes, and merge it with the neighbours it overlaps.", open: "solve:insert-interval" },
      { q: "How many meeting rooms are needed at the busiest moment?", a: "Sort start times and end times separately and sweep: a start adds a room, an end frees one. Or keep a min-heap of end times. The peak of the running count is the answer.", open: "solve:meeting-rooms-ii" },
      { q: "It is a calendar service: reject any booking that overlaps, with many users booking at once.", a: "The overlap check and the insert must be one atomic step in the database, or two requests can both pass the check. Use a constraint or a conditional write, and a short hold while the user confirms.", open: "lab:ticket-booking" }
    ],
    "top-k-frequent-elements": [
      { q: "Do better than O(n log n).", a: "Bucket sort by frequency: a count can be at most n, so make n+1 buckets, place each value in the bucket for its count, and read buckets from the top. O(n) time." },
      { q: "The stream never ends and there are too many distinct items to count exactly.", a: "Use an approximate summary: a count-min sketch with a small heap of current leaders, or the Space-Saving algorithm, which keeps a fixed number of counters and guarantees an error bound.", open: "chapter:sketches" },
      { q: "Trending topics over the last hour, across a fleet of servers.", a: "Count in small time buckets per server, merge the buckets downstream, and drop buckets older than an hour. Stream processors do this as windowed aggregation.", open: "chapter:event-counting" }
    ],
    "course-schedule": [
      { q: "Return a valid order, not just whether one exists.", a: "Kahn's algorithm already produces it: the order in which courses reach in-degree 0 is a valid schedule. If fewer than n come out, there is a cycle.", open: "solve:course-schedule-ii" },
      { q: "You can take any number of courses in parallel each term. What is the fewest terms?", a: "Process the in-degree-0 queue one whole level at a time; the number of levels is the answer, which is the longest path in the graph." },
      { q: "This is a build system or a job pipeline. What must it handle that your code does not?", a: "Tasks fail and take time: retries, timeouts, resuming from the failed step, and running independent tasks on many workers. The dependency graph is the same topological sort.", open: "chapter:workflow-engine" }
    ],
    "word-search": [
      { q: "Search for 10,000 words at once.", a: "Running the single-word search 10,000 times repeats the same walks. Put the words in a trie and walk the board once, advancing in the trie as you go and pruning any path that is not a prefix.", open: "solve:word-search-ii" },
      { q: "The same cell may be reused.", a: "Drop the visited marking. The state becomes (cell, index in word), which can be memoised, turning exponential search into O(cells × word length)." }
    ],
    "serialize-and-deserialize-binary-tree": [
      { q: "It is a binary search tree. Can the encoding be shorter?", a: "Yes: no null markers are needed. A preorder list alone rebuilds a BST, because each value's legal range tells you where the left subtree ends.", open: "solve:serialize-and-deserialize-bst" },
      { q: "The tree has a billion nodes and must be sent over a network.", a: "Do not build one giant string. Stream it: emit nodes as you traverse and rebuild incrementally on the other side, in chunks with a length prefix and a checksum so a broken transfer is detected and resumed." }
    ],
    "design-add-and-search-words-data-structure": [
      { q: "Many searches are mostly wildcards and are slow.", a: "Each `.` multiplies the branches. Group words by length first so a search only touches words of the right length, and for heavy wildcard use consider an index from (position, letter) to the set of words, intersecting the sets." },
      { q: "Add a `*` that matches any number of letters.", a: "At a `*`, try matching zero letters (advance the pattern) or one letter (advance in the trie and keep the `*`). Memoise on (node, pattern index) to stop the same state being explored repeatedly." }
    ],
    "implement-queue-using-stacks": [
      { q: "Prove that pop is O(1) on average.", a: "Each element is pushed to the in-stack once, moved to the out-stack once and popped once: at most three operations for its whole life. So n operations cost O(n) in total, even though one pop can take O(n)." },
      { q: "A single slow pop is unacceptable (a real-time system).", a: "Amortised is not worst-case. Either move a few elements on every operation so the transfer is spread out, or use a structure with true O(1) operations such as a linked list or a ring buffer." }
    ]
  },

  /* SQL: the requirement changes, shown on the company database. [question, query to run, answer] */
  sql: {
    "1. Reading rows": [
      ["Some employees have no department. Does `WHERE dept_id <> 1` return them?", "SELECT name, dept_id FROM employees WHERE dept_id <> 1 OR dept_id IS NULL ORDER BY dept_id IS NULL DESC, id", "No. Comparing NULL with anything gives unknown, not true, so those rows are dropped silently. You must ask for them: `OR dept_id IS NULL`. The first row of the run, Mohan, is the one a plain `<> 1` loses."],
      ["Gita and Hari both earn 70000. Is `ORDER BY salary LIMIT 5` the same every run?", "SELECT name, salary FROM employees ORDER BY salary, id LIMIT 6", "Not unless the sort key is unique. The cut falls between the two tied rows, so the database may return either one, and it can change between runs. Add a tie-breaker such as the primary key, as this run does."],
      ["The table has 500 million rows. What does `WHERE email LIKE '%corp.in'` cost?", "EXPLAIN QUERY PLAN SELECT name FROM employees WHERE email LIKE '%corp.in'", "A full scan: an index is sorted by the start of the value, so a pattern that begins with `%` cannot use it. A prefix pattern such as `'asha%'` can. For suffix searches store a reversed copy of the column and index that."]
    ],
    "2. Summarising": [
      ["Departments with no employees must appear with a count of 0.", "SELECT d.name, COUNT(e.id) AS people FROM departments d LEFT JOIN employees e ON e.dept_id = d.id GROUP BY d.id ORDER BY people", "Group from the departments side with a LEFT JOIN and count a column of the employees table. `COUNT(*)` would count the empty row and say 1; `COUNT(e.id)` skips NULL and says 0."],
      ["What is the difference between WHERE and HAVING here?", "SELECT dept_id, COUNT(*) AS people, AVG(salary) AS avg_salary FROM employees WHERE salary > 60000 GROUP BY dept_id HAVING COUNT(*) >= 2", "WHERE removes rows before grouping, so it changes what the averages are computed from. HAVING removes whole groups afterwards and may use totals. Put a row condition in WHERE: it is applied earlier and can use an index."],
      ["Does AVG(salary) count people whose salary is NULL?", "SELECT COUNT(*) AS all_rows, COUNT(salary) AS with_salary, AVG(salary) AS avg_ignoring_null, SUM(salary) * 1.0 / COUNT(*) AS avg_counting_null_as_0 FROM employees", "No. Aggregates skip NULL, so the average is over people who have a salary. If a missing salary should count as 0, write `AVG(COALESCE(salary, 0))`. In this table nobody is missing a salary, so the two columns agree; they differ as soon as one is NULL."]
    ],
    "3. Joining tables": [
      ["You filtered the right-hand table in WHERE after a LEFT JOIN. What happened to the unmatched rows?", "SELECT d.name, e.name AS engineer FROM departments d LEFT JOIN employees e ON e.dept_id = d.id AND e.salary > 120000 ORDER BY d.id", "A WHERE condition on the right table rejects the NULL rows the LEFT JOIN kept, turning it into an inner join. Put the condition in the ON clause, as in this run, to keep every department."],
      ["A join made your total too big. Why?", "SELECT d.name, COUNT(*) AS rows_after_join, COUNT(DISTINCT d.id) AS departments FROM departments d JOIN employees e ON e.dept_id = d.id GROUP BY d.id", "Joining one row to many repeats the one side, so any sum over its columns is multiplied. Aggregate the many side first in a subquery and then join, or count distinct keys."],
      ["Find each employee's manager's manager.", "SELECT e.name, m.name AS manager, mm.name AS managers_manager FROM employees e LEFT JOIN employees m ON m.id = e.manager_id LEFT JOIN employees mm ON mm.id = m.manager_id ORDER BY e.id LIMIT 8", "Join the table to itself twice with different aliases. LEFT JOIN keeps people near the top who have no manager. For an unknown number of levels this does not scale; use a recursive CTE."]
    ],
    "4. Subqueries and CTEs": [
      ["Your `NOT IN (subquery)` returned no rows at all. Why?", "SELECT name FROM employees e WHERE NOT EXISTS (SELECT 1 FROM employees x WHERE x.manager_id = e.id) ORDER BY id LIMIT 8", "If the subquery returns even one NULL, `NOT IN` is never true, because `x <> NULL` is unknown. `NOT EXISTS` does not have this trap, as the run shows. `manager_id` contains a NULL, so `NOT IN (SELECT manager_id ...)` would return nothing."],
      ["The correlated subquery runs once per row. Rewrite it for a large table.", "SELECT e.name, e.salary, a.avg_salary FROM employees e JOIN (SELECT dept_id, AVG(salary) AS avg_salary FROM employees GROUP BY dept_id) a ON a.dept_id = e.dept_id WHERE e.salary > a.avg_salary", "Compute the per-group value once in a derived table and join to it, or use a window function. The result is the same and the work is one pass over the table plus a join, instead of one subquery per row."],
      ["Walk the whole reporting chain under one manager, any depth.", "WITH RECURSIVE under(id, name, depth) AS (SELECT id, name, 0 FROM employees WHERE manager_id IS NULL UNION ALL SELECT e.id, e.name, u.depth + 1 FROM employees e JOIN under u ON e.manager_id = u.id) SELECT depth, name FROM under ORDER BY depth, id LIMIT 10", "A recursive CTE: the first part selects the starting rows, the second joins the table to the rows found so far, and it repeats until nothing new appears. Add a depth limit when the data could contain a cycle."]
    ],
    "5. Window functions": [
      ["Gita and Hari tie on salary. What do ROW_NUMBER, RANK and DENSE_RANK each say?", "SELECT name, salary, ROW_NUMBER() OVER (ORDER BY salary DESC) AS row_number, RANK() OVER (ORDER BY salary DESC) AS rank, DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rank FROM employees WHERE dept_id = 2", "ROW_NUMBER gives them 3 and 4, picking arbitrarily. RANK gives both 3 and would skip to 5 next. DENSE_RANK gives both 3 and would continue with 4. \"Second highest salary\" almost always means DENSE_RANK."],
      ["Top 2 earners per department: why can you not put the rank in WHERE?", "SELECT name, dept_id, salary FROM (SELECT name, dept_id, salary, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS r FROM employees WHERE dept_id IS NOT NULL) WHERE r <= 2 ORDER BY dept_id, salary DESC", "Window functions are computed after WHERE, so the rank does not exist yet when WHERE runs. Compute it in a subquery or CTE and filter in the outer query."],
      ["Show each person's salary next to the department average without collapsing the rows.", "SELECT name, dept_id, salary, ROUND(AVG(salary) OVER (PARTITION BY dept_id)) AS dept_avg, salary - ROUND(AVG(salary) OVER (PARTITION BY dept_id)) AS diff FROM employees WHERE dept_id IS NOT NULL ORDER BY dept_id, diff DESC LIMIT 8", "`AVG(...) OVER (PARTITION BY dept_id)` gives every row its group's average while keeping the row. GROUP BY would return one row per department and lose the names."]
    ],
    "6. Changing data": [
      ["You ran the UPDATE without a WHERE. How do you protect against that?", "SELECT COUNT(*) AS rows_an_unfiltered_update_would_touch, SUM(CASE WHEN dept_id = 1 THEN 1 ELSE 0 END) AS rows_you_meant FROM employees", "Run it inside a transaction, check the affected row count, and only then COMMIT; otherwise ROLLBACK. Before any UPDATE or DELETE, run the same WHERE as a SELECT COUNT(*) first, as here."],
      ["Two people run `UPDATE ... SET salary = salary + 1000` on the same row at once. Is a raise lost?", "SELECT name, salary, salary + 1000 AS after_one_raise, salary + 2000 AS after_both FROM employees WHERE id = 2", "Not when the arithmetic is inside the UPDATE: the database locks the row and applies them one after the other. A raise is lost when the application reads the salary, adds in code and writes the result back; use a single statement or SELECT ... FOR UPDATE."],
      ["The table has 200 million rows and you must delete 150 million of them.", "SELECT COUNT(*) AS total, SUM(CASE WHEN hired < '2019-01-01' THEN 1 ELSE 0 END) AS to_delete FROM employees", "One huge DELETE holds locks and fills the log for hours. Delete in batches of a few thousand with a pause between them, or, when most rows go, copy the rows you keep into a new table and swap the names."]
    ]
  },

  /* Design prompts: the interviewer pushes back. [question, options, index of right option, why] */
  sdp: {
    url: [
      ["You used a counter in base 62. The interviewer says: \"Then anyone can guess the next link.\" What do you change?", ["Keep the counter but pass it through a reversible scramble, or use random codes with a collision check", "Switch to an MD5 hash of the URL and keep the first 7 characters", "Make the codes 20 characters long", "Nothing; sequential codes are fine for private links"], 0, "Sequential codes leak volume and let people enumerate links. A keyed permutation of the counter keeps uniqueness with no lookup; random codes need a uniqueness check. A truncated hash collides and maps equal URLs to one code."],
      ["One link goes viral: 50,000 redirects a second for a single code. What takes the load?", ["A cache in front of the database, with the entry held in memory on every redirect server", "A bigger primary database", "More shards", "A message queue in front of the redirect"], 0, "A redirect is a read of one tiny immutable row, ideal for caching. More shards do not help: one key lives on one shard. A queue would add delay to something that must be instant."],
      ["Product now wants click counts per link, per day. Where does the count happen?", ["Emit an event per redirect to a queue and aggregate asynchronously", "UPDATE a counter row in the main database on every redirect", "Count on the client with JavaScript", "Read the web server logs by hand each night"], 0, "A synchronous counter update turns every cheap read into a write and makes a hot link a hot row. Publishing an event keeps the redirect fast; counts arrive a few seconds late, which is acceptable for analytics."],
      ["A user edits the destination of a link. You return 301 redirects. What goes wrong?", ["Browsers cache a 301 permanently, so earlier visitors keep going to the old destination", "Nothing; 301 always re-checks", "The short code must change", "Search engines will block the link"], 0, "301 means moved permanently, and browsers may never ask again. Use 302 or 307 if destinations can change or if you want to see every click."]
    ],
    feed: [
      ["A user with 80 million followers posts. Your fan-out-on-write design does what?", ["Tries to insert into 80 million feeds; switch such accounts to fan-out on read and merge at request time", "Handles it; inserts are cheap", "Drops the post", "Blocks the user until the fan-out is done"], 0, "Push is ideal for ordinary accounts and terrible for celebrities. The usual answer is a hybrid: precomputed feeds for most, and a small set of high-follower authors pulled and merged when the feed is read."],
      ["A user deletes a post that is already in millions of precomputed feeds.", ["Store only post ids in feeds and filter deleted posts when the feed is read", "Run a job that edits every feed before confirming the delete", "Deletes are not allowed", "Rebuild every follower's feed from scratch"], 0, "Feeds should hold references, not copies. Hydrating ids at read time gives one place to check that the post still exists and that the reader may see it; a background job can tidy the lists later."],
      ["The interviewer asks: \"Why not just query the posts table for people I follow, ordered by time?\"", ["It works at small scale; at large scale it is a scatter-gather over many shards on every page load", "It is impossible to write in SQL", "It would return posts in the wrong order", "It breaks privacy"], 0, "Acknowledge that it is the right first version. The problem is cost per read once posts are sharded by author and reads vastly outnumber writes, which is what justifies precomputing."],
      ["The feed cache node holding a user's feed dies.", ["Rebuild that feed on demand from the follow graph and recent posts, as for a new user", "The user's feed is lost permanently", "Stop all writes until it is restored", "Serve another user's feed meanwhile"], 0, "The cache is derived data: the source of truth is the posts and the follow graph. Design the rebuild path first and treat it as the normal path for cold users."]
    ],
    chat: [
      ["The recipient is offline. Where does the message live, and how does it arrive later?", ["Persist it first, then deliver on reconnect from a per-user inbox using the last acknowledged id", "Keep it in the sender's memory and retry", "Drop it; chat is best effort", "Hold the WebSocket open until they return"], 0, "Store before acknowledging the sender. On reconnect the client says what it last received and the server sends everything after it. That also gives multi-device sync."],
      ["Two messages are sent at almost the same time from two phones. Who decides the order?", ["The server assigns a sequence number per conversation", "Each phone's clock timestamp", "Alphabetical order of the text", "The order they reach the recipient's phone"], 0, "Client clocks drift and can be wrong by minutes. A per-conversation counter assigned by the server gives one order all participants agree on."],
      ["The app retries a send after a timeout and the user sees the message twice.", ["Attach a client-generated id to each message and have the server ignore repeats", "Disable retries", "Increase the timeout to a minute", "Ask users to delete the duplicate"], 0, "A timeout does not tell you whether the first attempt succeeded. Retries are required, so the operation must be idempotent: the same id written twice has the effect of once."],
      ["A group has 100,000 members. What changes?", ["Do not push a copy per member; store once per group and let clients pull, with fan-out of only a notification", "Nothing; send 100,000 copies", "Cap groups at 100 members", "Use email for big groups"], 0, "Per-recipient inbox writes are fine for small groups but explode for huge ones. Large groups read from a shared log with a per-member read position."]
    ],
    rate: [
      ["You count requests per user per minute in fixed windows. What does a user do at 11:59:59?", ["Send a full quota at the end of one window and another at the start of the next: double the limit in two seconds", "Nothing unusual", "Get blocked for an hour", "Cause the counter to overflow"], 0, "Fixed windows allow bursts at the boundary. A sliding window counter (two buckets weighted by overlap) or a token bucket smooths it."],
      ["The shared counter store is down. Do requests pass or fail?", ["Decide per endpoint: fail open for normal traffic, fail closed for costly or sensitive actions", "Always block everything", "Always allow everything and tell no one", "Restart the API servers"], 0, "There is no universal answer; the point is to choose deliberately. A limiter that takes the whole site down when it fails is worse than a brief loss of limiting, except where abuse is costly."],
      ["Each of 30 servers checks the count and then increments it. What is the bug?", ["Check-then-increment is a race: many servers read 99 and all allow; use one atomic increment", "Nothing; it is correct", "The count will be too high", "It only fails on weekends"], 0, "Read and write must be one atomic operation in the store: increment first and compare the returned value, or run a small script server-side."],
      ["An attacker rotates through 100,000 IP addresses.", ["Limit on more than one key (account, API key, device) and add a global ceiling per endpoint", "Lower the per-IP limit to 1", "Block all traffic", "Nothing can be done"], 0, "Per-IP limits stop accidents, not determined abuse. Layer the limits and protect the expensive resources with a total budget."]
    ],
    typeahead: [
      ["A new query starts trending. How long until it is suggested?", ["Run a small real-time layer for recent queries beside the batch-built index and merge the two", "Rebuild the whole index on every search", "It never appears", "Ask the user to type the full query"], 0, "The main index is rebuilt offline because it is large. A separate short-window counter catches spikes within minutes. This is the batch-plus-stream pattern."],
      ["The user types fast: 8 keystrokes in a second. How many requests reach you?", ["Ideally one or two: debounce on the client and cancel stale requests", "Eight, always", "None", "Sixty-four"], 0, "Client behaviour is part of the design. Debouncing cuts load several times over and prevents results for `ca` arriving after results for `cat`."],
      ["Suggestions must not include offensive or illegal completions.", ["Filter when building the index and keep a blocklist that can be applied at serving time immediately", "Trust the logs", "Remove typeahead", "Let users report them later"], 0, "Build-time filtering handles the bulk; a serving-time blocklist is the emergency switch that takes effect in seconds."],
      ["Why not query the search index itself on every keystroke?", ["Latency: a full search takes far longer than the tens of milliseconds a suggestion is allowed", "It would return too few results", "Search indexes cannot do prefixes", "It is illegal"], 0, "Typeahead is a separate, much smaller, precomputed structure, because its budget is one keystroke."]
    ],
    storage: [
      ["A user changes one line in a 2 GB file. What gets uploaded?", ["Only the changed chunks: files are split into blocks identified by their hash", "The whole 2 GB", "Nothing until midnight", "A screenshot of the change"], 0, "Chunking with content hashes makes sync cost proportional to the change, lets uploads resume, and gives de-duplication for free."],
      ["The same file is edited offline on two laptops. Both come online.", ["Detect the conflict with version numbers and keep both copies, one renamed as a conflicted copy", "Last upload silently wins", "Delete both", "Merge the bytes together"], 0, "Silently discarding work is the worst outcome. Each device sends the version it started from; if that is not the current one, it is a conflict to surface, not to hide."],
      ["Metadata and file blocks: do they belong in the same store?", ["No: small, transactional metadata in a database; large immutable blocks in object storage", "Yes, all in one SQL table", "Yes, all in memory", "Blocks in the database, metadata in object storage"], 0, "They have opposite needs. Metadata needs transactions and queries; blocks need cheap durable bulk storage."],
      ["How do other devices learn that a file changed?", ["A long-lived connection or long poll for a \"something changed\" signal, then fetch the changes since a cursor", "Poll every file every second", "Email the user", "They do not"], 0, "Push a tiny notification, then pull the change list from a cursor. That keeps the push channel simple and the sync resumable."]
    ],
    notify: [
      ["The push provider times out. You retry, and the user gets the notification three times.", ["Give every notification an id and de-duplicate at the sender and on the device", "Never retry", "Retry immediately in a tight loop", "Send by SMS as well"], 0, "At-least-once delivery plus an idempotency key is the standard answer. Retries should back off with jitter so a recovering provider is not hit by a wave."],
      ["Marketing sends a campaign to 40 million users at 9:00.", ["Queue it and drain at a controlled rate, in a lower-priority queue than one-time codes", "Send all at once from the API servers", "Reject it", "Put it in the same queue as password resets"], 0, "Separate queues by priority so bulk traffic cannot delay time-critical messages, and rate-limit to what providers and your own services can absorb when users tap."],
      ["A user turned off promotional notifications one second ago.", ["Check preferences at send time, not only when the job was queued", "Too late; it was already queued", "Preferences are checked weekly", "Ignore preferences for campaigns"], 0, "Queued work can be minutes old. The preference check must be as late as possible in the pipeline."],
      ["How do you know notifications are actually arriving?", ["Track each one through states (queued, sent, delivered, opened) and alert on drops in the delivery rate", "Assume they are", "Ask users", "Count rows in the queue"], 0, "Providers accept messages they later drop. Delivery receipts and funnel metrics are the only way to notice a silent failure such as an expired credential."]
    ],
    video: [
      ["A creator uploads a 4K video. When can viewers watch it?", ["After asynchronous transcoding into several resolutions; publish the lowest first", "Immediately, as uploaded", "After a human reviews it", "Next day"], 0, "Transcoding is slow and CPU-heavy, so it runs on workers fed by a queue, split into segments processed in parallel."],
      ["A viewer on a train has bandwidth that keeps changing.", ["Adaptive bitrate: the video is cut into short segments at several qualities and the player switches between them", "Buffer the whole video first", "Always send 4K", "Stop playback until the signal is good"], 0, "HLS and DASH work this way. A manifest lists the variants and the player picks per segment based on measured throughput."],
      ["Where do the video bytes come from when 2 million people watch the same match?", ["A CDN: edge servers near viewers cache the segments", "Your application servers", "The database", "The uploader's phone"], 0, "Video is the classic CDN workload: large, immutable, cacheable segments. Your origin should see a tiny fraction of the requests."],
      ["Is a view count that is 30 seconds stale acceptable?", ["Yes: count views through an event stream and aggregate, rather than a write per view", "No, it must be exact and immediate", "Views should not be counted", "Only if the video is short"], 0, "Exact real-time counters on a hot row do not scale and nobody needs them. Naming where you accept staleness is the skill being tested."]
    ],
    ride: [
      ["200,000 drivers send a location every 4 seconds. Where do those writes go?", ["An in-memory store keyed by geographic cell with a short expiry; not the main database", "The main SQL database, one UPDATE each", "A file on each server", "Nowhere; ask drivers when needed"], 0, "That is 50,000 writes a second of data that is worthless after a few seconds. Keep it in memory; persist only trip events and sampled traces."],
      ["Two riders are offered the same driver at the same moment.", ["Reserve the driver atomically for one offer with a short timeout", "Let both accept and sort it out later", "Offer every driver to every rider", "Pick alphabetically"], 0, "Matching is a small transaction: a conditional update that only one request can win, with an expiry so an ignored offer frees the driver."],
      ["How do you find drivers near a rider without scanning them all?", ["Index positions by geohash or grid cell and look in the rider's cell and its neighbours", "Compute the distance to every driver", "Sort drivers by name", "Ask the nearest phone mast"], 0, "A spatial index turns \"nearby\" into a few key lookups. Check neighbouring cells, because the nearest driver may be just across a cell border."],
      ["The city's matching service fails. What still works?", ["Trips in progress, because each trip's state is stored durably and tracked independently", "Nothing", "Only payments", "Only new sign-ups"], 0, "Isolate the failure: losing new matching is bad, losing active trips is far worse. Regional isolation also stops one city's outage spreading."]
    ],
    crawler: [
      ["Your crawler finds a calendar page that links to \"next month\" forever.", ["Cap depth and pages per site, and detect near-duplicate content", "Follow every link; completeness matters", "Stop crawling that country", "Restart the crawler"], 0, "Crawler traps are infinite. Budgets per host, URL normalisation and content fingerprints keep the crawl finite."],
      ["How do you avoid fetching a URL you have already seen, across 10 billion URLs?", ["A Bloom filter in front of a durable store of seen URLs", "Keep them all in a Python set on one machine", "Do not check", "Ask the website"], 0, "An exact in-memory set is hundreds of gigabytes. A Bloom filter answers \"definitely new\" cheaply; the rare false positive just skips a page."],
      ["You have 1,000 fetcher machines. What stops them hammering one small website?", ["A per-host queue with a politeness delay, and obeying robots.txt", "Nothing; faster is better", "Use only one machine", "Fetch at night"], 0, "Politeness is a hard requirement. Route all URLs of a host to the same queue so one place enforces the delay."],
      ["A fetcher crashes halfway through its batch.", ["URLs are leased from the queue with a timeout and return to it if not acknowledged", "Those URLs are lost", "Restart the whole crawl", "The other fetchers stop"], 0, "Visibility timeouts give at-least-once processing. Since a page may then be fetched twice, storing it must be idempotent."]
    ]
  },

  /* Design labs without a matching prompt: [question, options, right, why] */
  lab: {
    "kv-store": [
      ["A node dies. Its replica has slightly older data. Do you serve reads from it?", ["It depends on the requirement: yes if stale reads are acceptable, otherwise read from a quorum", "Always yes", "Always no; return errors", "Delete the replica"], 0, "This is the consistency versus availability choice. With N replicas, reading R and writing W where R + W > N guarantees a read sees the latest acknowledged write."],
      ["One key receives 30% of all traffic.", ["Cache it in front, or split that key's reads across replicas; more shards do not help one key", "Add shards", "Rename the key", "Throttle everyone"], 0, "Partitioning spreads many keys, not one. Hot keys need replication for reads, local caching, or splitting the value."],
      ["You add a node to a 10-node cluster using `hash(key) % N`.", ["Almost every key moves to a different node; use consistent hashing so only about 1/11 move", "Nothing moves", "Exactly half the keys move", "Only new keys are affected"], 0, "Changing N changes nearly every remainder. A hash ring limits movement to the keys adjacent to the new node."]
    ],
    "image-hosting": [
      ["Do the image bytes go through your application servers?", ["No: issue a signed URL so clients upload to and download from object storage or the CDN directly", "Yes, always", "Only for small images", "Store them in the database"], 0, "Proxying large files wastes application servers on copying bytes. Signed URLs keep them for metadata and authorisation."],
      ["A user uploads a 12 MB photo and the feed needs a 200-pixel thumbnail.", ["Generate resized variants asynchronously after upload and serve the right size", "Send the original and let the phone shrink it", "Reject photos over 1 MB", "Resize on every request with no cache"], 0, "Bandwidth and load time dominate. Derivatives are produced by workers from a queue and cached at the CDN."],
      ["An image is deleted for legal reasons but is cached at 200 edge locations.", ["Purge it from the CDN, and keep cache lifetimes or versioned URLs so stale copies expire", "Wait a year", "It cannot be removed", "Turn off the CDN"], 0, "Caching trades freshness for speed; a design needs an invalidation path for the cases where that trade is unacceptable."]
    ],
    leaderboard: [
      ["A player asks \"what is my rank?\" among 50 million.", ["A sorted set gives rank in O(log n); a plain SQL COUNT of higher scores scans millions of rows", "Sort all players per request", "Store rank in each player's row and update all rows on every change", "Estimate from the top 10"], 0, "Rank queries need an order-statistic structure. Storing ranks directly makes one score change rewrite millions of rows."],
      ["Scores update 20,000 times a second. Must the displayed board be exact?", ["No: refresh the cached top page every second or so and show slightly stale ranks", "Yes, recompute on each update", "Stop accepting updates during reads", "Show nothing"], 0, "Nobody can perceive a one-second delay on a leaderboard. Saying so removes the hardest part of the problem."],
      ["The board resets every week.", ["Write to a new key per period and expire the old one, instead of deleting 50 million entries", "Delete every row at midnight in one transaction", "Subtract last week's scores", "Ask players to reset themselves"], 0, "Namespacing by time period makes reset free and keeps history available for prizes or disputes."]
    ],
    "ticket-booking": [
      ["10 million people arrive for 50,000 seats at 10:00:00.", ["Put a virtual waiting room in front and admit users at the rate the booking system can handle", "Let everyone hit the database", "Add servers until it holds", "Close the site"], 0, "Demand exceeds supply by 200 times; no amount of scaling serves everyone. Shed load at the edge, fairly, and protect the transactional core."],
      ["A user selects a seat and then spends 8 minutes paying.", ["Hold the seat with an expiry and release it automatically if payment does not complete", "Lock the database row until they finish", "Sell it to someone else meanwhile", "Charge before showing seats"], 0, "A time-limited hold separates the short atomic reservation from the slow payment and never leaves a seat locked for ever."],
      ["Payment succeeded but your service crashed before marking the seat sold.", ["Reconcile: an idempotent confirmation step retried from a durable record of the payment", "The customer loses the money", "Refund everyone", "It cannot happen"], 0, "Two systems cannot commit atomically. Record intent first, make each step idempotent, and run a reconciliation job for anything stuck in between."]
    ]
  },

  /* Any system-design chapter: the standard pushes, answered about the component just studied. [question, what a strong answer covers] */
  sdGeneric: [
    ["Traffic grows 10 times overnight. Which part of this gives way first, and what do you do about it?", "Name the single bottleneck (usually the stateful part: a database, a lock, one hot key), give the number that shows it, then one fix: add replicas for reads, partition for writes, cache, or queue. Say what the fix costs."],
    ["One machine running this dies. What does the user see?", "Say whether there is a replica, how failure is detected, how long failover takes, and what is lost in that gap. A good answer distinguishes losing availability from losing data."],
    ["What did you trade away to get this?", "Every design choice gives something up: freshness for speed, consistency for availability, simplicity for scale, money for latency. State the trade in one sentence and when you would choose the opposite."],
    ["How would you know it is broken at 3 a.m.?", "Name a metric and a threshold that would page someone: error rate, tail latency, queue depth, replication lag. Then say which log or trace you would open first."]
  ],

  /* Anything at all: the probes an interviewer uses to tell recall from understanding. [question, what a strong answer covers] */
  any: [
    ["Explain this to someone who has never seen it, in three sentences and with one concrete example.", "No jargon without a definition, one small example with real values, and the reason it exists: what was harder or slower before it. If you need more than three sentences you are still reciting rather than explaining."],
    ["When is this the wrong tool? Give a case where you would not use it.", "A specific situation with a reason: the input is too small to matter, the data has the wrong shape, the cost is paid in the wrong place, or a simpler thing does the job. Naming limits is what separates understanding from memorising."],
    ["What does it cost, and at what size does that cost start to hurt?", "Time and memory in terms of the input, then a number: with a million items, is it instant, a second or an hour? Tie the cost to the step that causes it."],
    ["It gives the wrong answer in production. What do you check first?", "The smallest input that fails, then the usual suspects: empty input, one element, duplicates, the boundaries, and anything the code assumes without checking. Say how you would confirm each one, not just list them."]
  ],

  /* Behavioural: the follow-up probes. [question, what a strong answer has] */
  story: {
    any: [
      ["What exactly did you do, as opposed to the team?", "Switch every \"we\" to \"I\" and name two concrete actions and one decision that was yours. If you cannot, the story is about the team and you need a different one."],
      ["What would you do differently if you did it again?", "One specific change, not \"communicate better\". Show you already applied it somewhere since."],
      ["How did you know it worked? Give me a number.", "A measurement from before and after: time saved, errors reduced, users affected. If you never measured, say what you would measure and why."]
    ],
    conflict: [["What did the other person think of the outcome?", "Describe their view fairly and what you conceded. Interviewers are checking whether you can disagree without making an enemy."], ["When did you realise you might be the one who was wrong?", "Name the moment and what evidence you looked at. A story where you were simply right teaches them little."]],
    failure: [["Who else was affected, and what did you tell them?", "Say who you told, how soon, and that you brought the fix along with the bad news."], ["What stops it happening again?", "A change to a process, test or checklist that outlives you, not a promise to be more careful."]],
    lead: [["Nobody asked you to. Why did you, and how did you get others to follow?", "Explain the cost of nobody doing it, and the specific way you made it easy for others to say yes."], ["What did you delegate, and what did you keep?", "Show judgement: you kept the risky or ambiguous part and gave away the well-defined work with clear outcomes."]],
    deadline: [["What did you decide not to do?", "Name the thing you cut and who you told. Prioritising means something visibly did not get done."], ["Would you have asked for more time? Why not?", "Show that you weighed it: what a delay would have cost versus the reduced scope you shipped."]],
    hard: [["What did you try first that did not work?", "One or two dead ends and what each ruled out. This shows method rather than luck."], ["How did you narrow it down?", "Describe halving the search space: what you measured, what you compared, what you turned off."]],
    ambiguity: [["What was the first question you asked, and whom?", "A question that removed the most uncertainty, asked of the person who owned the answer."], ["What did you assume, and how did you check it cheaply?", "State the assumption and the smallest experiment or prototype that confirmed it."]],
    learn: [["How did you decide what not to learn?", "You learned the part the task needed and deferred the rest; say how you chose."], ["How would you teach it to someone else in ten minutes?", "Give the three ideas you would start with. If you can, you understood it."]],
    feedback: [["What was hard to hear about it?", "Admit the sting, then show the specific behaviour you changed and how others noticed."], ["Tell me about feedback you gave that was not welcome.", "What you said, how you framed it around the work rather than the person, and what happened next."]],
    team: [["Who was the hardest person to work with, and what did you change?", "Describe your own adjustment, not their faults."], ["How did you make someone else on the team better?", "A concrete instance: a review, pairing, documentation, unblocking."]],
    proud: [["Why does that one matter to you?", "Connect it to what you care about in work; this is what the question is really asking."], ["What part was not your doing?", "Give credit precisely. It makes the rest of your claim believable."]],
    user: [["How did you find out what the user actually needed?", "You watched, asked or measured rather than guessed."], ["When did you say no to a user?", "Explain the reason, the alternative you offered, and how they took it."]],
    why: [["What would make you leave within a year?", "An honest deal-breaker that this role plausibly does not have."], ["What do you know about how we work that most candidates do not?", "One specific thing from their engineering blog, product or public incidents, and why it appeals."]]
  }
};
