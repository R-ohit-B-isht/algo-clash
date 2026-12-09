G("algo", "Arrays & Strings", "arrays", "Arrays", "Items side by side: instant reads, slow inserts in the middle.", { mins: 6, level: "Beginner",
  learn: ["Why reading by index is O(1)", "Why inserting or deleting in the middle is O(n)", "Which Python list operations are cheap"],
  code: `
a = [4, 8, 15, 16, 23]
x = a[2]          # O(1) read
a[2] = 42         # O(1) write
a.append(99)      # O(1) at the end
a.pop()           # O(1) at the end
a.insert(1, 7)    # O(n): shifts everything after
a.pop(0)          # O(n): shifts everything left
15 in a           # O(n): scans` }, [
  { t: "Read by index", k: "Fast", x: "The list knows where it starts and every slot is the same size, so `a[2]` is one jump.", hl: [2, 3], s: { t: "arr", a: [4, 8, 15, 16, 23], hi: [2], say: "a[2] = 15 · 1 step" } },
  { t: "Append at the end", k: "Fast", x: "There is spare room after the last item, so `append` and `pop()` only touch the end.", hl: [4, 5], s: { t: "arr", a: [4, 8, 15, 16, 23, 99], ok: [5], say: "append 99" } },
  { t: "Insert in the middle", k: "Slow", x: "To insert 7 at index 1, every later item must move one slot right first. That is up to n moves.", hl: [6], n: ["watch", "`insert(0, x)` and `pop(0)` inside a loop silently make an O(n) solution O(n²). Use `collections.deque` for the front."], s: { t: "arr", a: [4, 7, 8, 15, 16, 23], hi: [1], bad: [2, 3, 4, 5], say: "4 items shifted right" } },
  { t: "Search by value", k: "Slow", x: "`15 in a` has no shortcut. It checks items one by one: O(n). If you need many lookups, put the values in a `set` first.", hl: [8], s: { t: "arr", a: [4, 7, 8, 15, 16, 23], dim: [0, 1, 2], hi: [3], p: { i: 3 }, say: "found after 4 checks" } },
  { t: "Recap", k: "Recap", x: "| Operation | Cost |\n|---|---|\n| `a[i]`, `a[i] = x` | O(1) |\n| `append`, `pop()` | O(1) |\n| `insert(i, x)`, `pop(i)`, `del a[i]` | O(n) |\n| `x in a`, `a.index(x)` | O(n) |\n| `a[i:j]` | O(j − i) |", s: { t: "arr", a: [4, 7, 8, 15, 16, 23], ok: [0, 5], say: "ends are cheap, the middle is not" } },
]);
G("algo", "Arrays & Strings", "dynamic-arrays", "Dynamic arrays", "How a list grows without you asking, and why append is still O(1).", { mins: 6, level: "Beginner",
  learn: ["Capacity versus length", "What happens when the block is full", "Amortised O(1)"],
  code: `
class DynArray:
    def __init__(self):
        self.cap, self.n = 2, 0
        self.data = [None] * self.cap
    def append(self, x):
        if self.n == self.cap:          # full: grow
            self.cap *= 2
            new = [None] * self.cap
            new[:self.n] = self.data    # copy everything
            self.data = new
        self.data[self.n] = x
        self.n += 1` }, [
  { t: "Length and capacity", k: "Concept", x: "A list reserves more slots than it uses. **Length** is how many items you stored; **capacity** is how many fit before it must move.", hl: [3, 4], s: { t: "arr", a: [5, 9, "", ""], ok: [0, 1], dim: [2, 3], say: "length 2 · capacity 4" } },
  { t: "Room to spare", k: "Cheap", x: "While there is space, append writes into the next free slot. One step.", hl: [11, 12], s: { t: "arr", a: [5, 9, 3, 6], ok: [0, 1, 2], hi: [3], say: "length 4 · capacity 4" } },
  { t: "Full", k: "Expensive", x: "The next append has nowhere to go. The list asks for a block **twice as big**, copies all items across, then writes the new one. This one append costs O(n).", hl: [6, 7, 8, 9, 10], s: [{ t: "arr", a: [5, 9, 3, 6], dim: [0, 1, 2, 3], lab: "old block" }, { t: "arr", a: [5, 9, 3, 6, 1, "", "", ""], ok: [0, 1, 2, 3], hi: [4], lab: "new block", say: "copied 4, wrote 1" }] },
  { t: "Why it is still O(1)", k: "Amortised", x: "Doubling means the costly copies get rarer as the list grows. Over 8 appends the copies total 2 + 4 = 6 moves: less than one extra move per append.\n\nAveraged over many appends, each costs O(1). This is **amortised** O(1).", n: ["key", "Doubling is the trick. Growing by a fixed amount would make appends O(n) on average."], s: { t: "bars", a: [1, 1, 3, 1, 5, 1, 1, 1], labs: ["1", "2", "3", "4", "5", "6", "7", "8"], bad: [2, 4], lab: "cost of each append" }, st: [["Appends", "8"], ["Total work", "14"], ["Per append", "1.75", "ok"]] },
  { t: "Recap", k: "Recap", x: "Python's `list` is a dynamic array. `append` is amortised O(1), so building a result with `append` in a loop is O(n).\n\nRepeated `s += ch` on strings is different: strings cannot grow in place, so collect pieces in a list and `\"\".join` them.", n: ["say", "\"Append is amortised constant time, so this loop is linear.\""], s: { t: "arr", a: [5, 9, 3, 6, 1, "", "", ""], ok: [0, 1, 2, 3, 4], dim: [5, 6, 7] } },
]);
G("algo", "Arrays & Strings", "two-pointers", "Two pointers", "Two indexes moving through sorted data replace a nested loop.", { mins: 8, level: "Beginner",
  learn: ["Why sorted order lets you discard candidates", "The move rule for pair sum", "When this pattern applies"],
  code: `
def pair_sum(a, target):        # a is sorted
    l, r = 0, len(a) - 1
    while l < r:
        s = a[l] + a[r]
        if s == target:
            return [l, r]
        if s < target:
            l += 1              # need a bigger sum
        else:
            r -= 1              # need a smaller sum
    return []` }, [
  { t: "The slow way", k: "Problem", x: "Find two numbers in a **sorted** list that add to 14. Trying every pair is O(n²).\n\nSorted order gives us something better.", s: { t: "arr", a: [1, 3, 4, 6, 8, 10, 13], tag: "target 14" } },
  { t: "Start at both ends", k: "Setup", x: "Put `l` on the smallest and `r` on the largest. Their sum is 1 + 13 = 14? Let us pretend the target is harder and trace the general rule.", hl: [2], s: { t: "arr", a: [1, 3, 4, 6, 8, 10, 13], p: { l: 0, r: 6 }, hi: [0, 6], tag: "target 16", say: "1 + 13 = 14" } },
  { t: "Too small: move left up", k: "Move", x: "14 is below 16. `a[l]` is paired with the **largest** value already, so 1 can never work. Discard it: `l += 1`.", hl: [7, 8], n: ["key", "Each move throws away one value for good. That is why n moves are enough."], s: { t: "arr", a: [1, 3, 4, 6, 8, 10, 13], p: { l: 1, r: 6 }, dim: [0], hi: [1, 6], tag: "target 16", say: "3 + 13 = 16" } },
  { t: "Found", k: "Done", x: "3 + 13 = 16. Return the indexes.\n\nHad the sum been too big, the largest value could not pair with anything remaining, and we would move `r` down.", hl: [5, 6, 9, 10], s: { t: "arr", a: [1, 3, 4, 6, 8, 10, 13], p: { l: 1, r: 6 }, dim: [0], ok: [1, 6], tag: "target 16", say: "match" } },
  { t: "Cost", k: "Cost", x: "The pointers only move towards each other, so there are at most n steps: **O(n) time, O(1) space**.", st: [["Pairs, brute force", "21", "bad"], ["Pointer moves", "1", "ok"]], s: { t: "arr", a: [1, 3, 4, 6, 8, 10, 13], ok: [1, 6], tag: "target 16" } },
  { t: "When to use it", k: "Recap", x: "Clues: a **sorted** array (or one you may sort), and a question about a **pair or triple**, a palindrome, or partitioning in place.\n\nVariants: opposite ends (pair sum, container with most water), and same direction with a slow and a fast index (remove duplicates, move zeroes).", n: ["say", "\"The array is sorted, so I can use two pointers from the ends and get O(n).\""], s: { t: "arr", a: [1, 1, 2, 2, 3, 4, 4], p: { slow: 2, fast: 4 }, ok: [0, 1, 2], hi: [4], lab: "same direction: remove duplicates" } },
]);
G("algo", "Arrays & Strings", "sliding-window", "Sliding window", "Keep a running answer for a stretch of the array and slide it along.", { mins: 8, level: "Beginner",
  learn: ["Fixed windows: add one, drop one", "Variable windows: grow right, shrink left", "Why each item is touched at most twice"],
  code: `
def longest_unique(s):
    seen = set()
    l = best = 0
    for r, ch in enumerate(s):
        while ch in seen:        # shrink until valid
            seen.remove(s[l])
            l += 1
        seen.add(ch)             # grow
        best = max(best, r - l + 1)
    return best` }, [
  { t: "Contiguous stretch", k: "Problem", x: "Find the longest stretch of `abcabcbb` with no repeated letter. Checking every substring is O(n²) or worse.\n\nA **window** `[l, r]` slides over the string and remembers what is inside it.", s: { t: "arr", a: [..."abcabcbb"] } },
  { t: "Grow right", k: "Grow", x: "Move `r` one step at a time and add each new letter to the set. `abc` has no repeats, so the window keeps growing.", hl: [4, 8, 9], s: { t: "arr", a: [..."abcabcbb"], win: [0, 2], p: { l: 0, r: 2 }, say: "seen = {a, b, c} · best 3" } },
  { t: "A repeat arrives", k: "Invalid", x: "`r` reaches the second `a`. It is already in the set, so the window is now invalid.", hl: [5], s: { t: "arr", a: [..."abcabcbb"], win: [0, 3], p: { l: 0, r: 3 }, bad: [0, 3], say: "a is already inside" } },
  { t: "Shrink left", k: "Shrink", x: "Remove letters from the left until the repeat is gone. Dropping the first `a` is enough. Then add the new `a`.", hl: [5, 6, 7], s: { t: "arr", a: [..."abcabcbb"], win: [1, 3], p: { l: 1, r: 3 }, dim: [0], say: "seen = {b, c, a} · best 3" } },
  { t: "Keep sliding", k: "Loop", x: "The same two moves repeat to the end. At the last `b` the window shrinks to a single letter.", s: { t: "arr", a: [..."abcabcbb"], win: [7, 7], p: { l: 7, r: 7 }, dim: [0, 1, 2, 3, 4, 5, 6], say: "best stays 3" } },
  { t: "Cost and clues", k: "Recap", x: "`r` moves right n times and `l` moves right at most n times: **O(n)**.\n\nClues: the words **substring** or **subarray**, with *longest*, *shortest*, *at most k*, or a fixed size k.", n: ["say", "\"I will grow the window on the right and shrink from the left whenever it becomes invalid.\""], st: [["Substrings", "36", "bad"], ["Pointer moves", "16", "ok"], ["Answer", "3"]], s: { t: "arr", a: [..."abcabcbb"], win: [0, 2], ok: [0, 1, 2] } },
]);
G("algo", "Arrays & Strings", "prefix-sums", "Prefix sums", "Precompute running totals so any range sum is one subtraction.", { mins: 6, level: "Beginner",
  learn: ["Building the prefix array", "Range sum in O(1)", "Prefix sums with a hash map for subarray-sum problems"],
  code: `
a = [3, 1, 4, 1, 5, 9]
pre = [0]
for v in a:
    pre.append(pre[-1] + v)      # pre[i] = sum of a[:i]

def range_sum(l, r):             # inclusive
    return pre[r + 1] - pre[l]

print(range_sum(1, 4))  # 11` }, [
  { t: "Many range questions", k: "Problem", x: "\"What is the sum from index 1 to 4?\" Adding it up is O(n). If there are thousands of such questions, that is too slow.", s: { t: "arr", a: [3, 1, 4, 1, 5, 9], win: [1, 4], say: "1 + 4 + 1 + 5 = 11" } },
  { t: "Running totals", k: "Build", x: "Build `pre` where `pre[i]` is the sum of the first `i` items. Start with 0 so empty prefixes work. One pass, O(n).", hl: [2, 3, 4], s: [{ t: "arr", a: [3, 1, 4, 1, 5, 9], lab: "a" }, { t: "arr", a: [0, 3, 4, 8, 9, 14, 23], lab: "pre", ok: [0, 1, 2, 3, 4, 5, 6] }] },
  { t: "Subtract two totals", k: "Query", x: "The sum of `a[1..4]` is everything up to index 4, minus everything before index 1: `pre[5] − pre[1]` = 14 − 3 = 11.", hl: [6, 7], n: ["key", "A range is the difference of two prefixes."], s: [{ t: "arr", a: [3, 1, 4, 1, 5, 9], lab: "a", win: [1, 4] }, { t: "arr", a: [0, 3, 4, 8, 9, 14, 23], lab: "pre", hi: [5], bad: [1], say: "14 − 3 = 11" }] },
  { t: "With a hash map", k: "Extend", x: "\"How many subarrays sum to k?\" At each position, a subarray ending here sums to k exactly when an **earlier prefix equals current − k**. Count prefixes in a dict as you go: O(n).", s: [{ t: "arr", a: [3, 1, 4, 1, 5, 9], lab: "a", win: [2, 3], tag: "k = 5" }, { t: "arr", a: [0, 3, 4, 8, 9, 14, 23], lab: "pre", hi: [4], ok: [2], say: "9 − 5 = 4 was seen" }] },
  { t: "Recap", k: "Recap", x: "Clues: **range sum**, **subarray sum equals k**, counts in a range, or \"product except self\". The same idea works in 2D for rectangles of a grid.", st: [["Build", "O(n)"], ["Each query", "O(1)", "ok"]], s: { t: "arr", a: [0, 3, 4, 8, 9, 14, 23], ok: [0, 1, 2, 3, 4, 5, 6], lab: "pre" } },
]);
G("algo", "Arrays & Strings", "prefix-count-map", "Prefix sums with a count map", "Count the stretches that add up to exactly k, in one pass, even with negative numbers.", { mins: 8, level: "Intermediate",
  q: [["Why does `seen` start as `{0: 1}`?", "So stretches that begin at index 0 are counted: the total before anything is taken is 0."], ["Why look up before storing?", "Otherwise with k = 0 the current total matches itself and counts an empty stretch."]], pr: ["subarray-sum-equals-k", "contiguous-array", "subarray-sums-divisible-by-k"],
  learn: ["Why a sliding window breaks with negatives", "A stretch sum as the difference of two running totals", "Why the dict starts as {0: 1}", "Why you look up before you store", "The family of problems this solves"],
  code: `
def count_subarrays(nums, k):
    seen = {0: 1}                    # total 0, seen once: "nothing taken yet"
    running = 0
    count = 0
    for value in nums:
        running += value
        count += seen.get(running - k, 0)          # look up first
        seen[running] = seen.get(running, 0) + 1   # then store
    return count

print(count_subarrays([3, 4, -2, 1, 2], 3))   # 3` }, [
  { t: "The question", k: "Problem", x: "How many **contiguous stretches** of `[3, 4, −2, 1, 2]` add up to exactly `k = 3`? Trying every start and every end is O(n²). We want one pass.", s: { t: "arr", a: [3, 4, -2, 1, 2], win: [1, 3], hi: [1, 2, 3], tag: "k = 3", say: "4 − 2 + 1 = 3 · one of them" }, st: [["Every start × end", "O(n²)", "bad"]] },
  { t: "Why not a sliding window", k: "Trap", x: "A window needs a rule: too small, grow; too big, shrink. With **negative numbers** growing can lower the total and shrinking can raise it, so neither edge can be moved with confidence. Here the window `[3, 4]` is already 7, above k, yet the answer `[4, −2, 1]` needs it to grow further.", n: ["warn", "Sliding window for sums only works when every number is non-negative."], s: { t: "arr", a: [3, 4, -2, 1, 2], win: [0, 1], bad: [2], say: "total 7 > 3 · shrink? grow? unknown" } },
  { t: "A stretch is a difference", k: "Idea", x: "Keep a **running total**. The sum of a stretch is the total at its end minus the total just before its start. For `[4, −2, 1]`: 6 − 3 = 3. Subtraction does not care about signs.", n: ["key", "stretch sum = running total now − an earlier running total. That subtraction is the \"prefix difference\"."], s: [{ t: "arr", a: [3, 4, -2, 1, 2], lab: "nums", win: [1, 3] }, { t: "arr", a: [0, 3, 7, 5, 6, 8], lab: "running totals (0 = nothing taken yet)", hi: [4], bad: [1], say: "6 − 3 = 3" }] },
  { t: "Turn it into a lookup", k: "Trick", x: "We want `running − earlier = k`, so `earlier = running − k`. At each position ask one question: **how many earlier totals equal `running − k`?** A dict of total → times seen answers it in O(1).", hl: [6, 7], n: ["key", "Same \"remember what you have seen\" idea as two-sum, applied to running totals instead of raw values."], s: { t: "grid", g: [[0, 3, 7, 5], [1, 1, 1, 1]], rl: ["total", "seen"], c: { "0,1": "hi", "1,1": "hi" }, lab: "at index 3: running = 6, need 6 − 3 = 3", say: "3 was seen once · +1" } },
  { t: "Why seen starts as {0: 1}", k: "Detail", x: "The first value is 3, so `running = 3` and we look up `3 − 3 = 0`. The stretch `[3]` starts at index 0, so there is no earlier total to subtract, except the total **before anything was taken**: 0. Seeding the dict with it counts every stretch that starts at the beginning.", hl: [2], n: ["warn", "Forget {0: 1} and you miss every stretch that starts at index 0."], s: [{ t: "arr", a: [3, 4, -2, 1, 2], win: [0, 0], hi: [0], p: { "value": 0 } }, { t: "grid", g: [[0], [1]], rl: ["total", "seen"], c: { "0,0": "ok", "1,0": "ok" }, say: "need 0 · found · count = 1" }], st: [["running", "3"], ["count", "1", "ok"]] },
  { t: "Walk the middle", k: "Trace", x: "Index 1: running 7, need 4, not seen. Index 2: running 5, need 2, not seen. Each total is stored after its lookup. Index 3: running 6, need 3: seen once, so `[4, −2, 1]` is counted.", hl: [5, 6, 7, 8], s: [{ t: "arr", a: [3, 4, -2, 1, 2], win: [1, 3], hi: [3], p: { "value": 3 } }, { t: "grid", g: [[0, 3, 7, 5], [1, 1, 1, 1]], rl: ["total", "seen"], c: { "0,1": "ok", "1,1": "ok" }, say: "need 3 · found · count = 2" }], st: [["running", "6"], ["count", "2", "ok"]] },
  { t: "Last value", k: "Trace", x: "Index 4: running 8, need 5: seen once (after index 2), so `[1, 2]` is counted. The answer is 3: `[3]`, `[4, −2, 1]` and `[1, 2]`. If a needed total had been seen twice, both would be added at once: that is why the dict holds counts, not just yes/no.", hl: [7, 9], s: [{ t: "arr", a: [3, 4, -2, 1, 2], win: [3, 4], hi: [4], p: { "value": 4 } }, { t: "grid", g: [[0, 3, 7, 5, 6], [1, 1, 1, 1, 1]], rl: ["total", "seen"], c: { "0,3": "ok", "1,3": "ok" }, say: "need 5 · found · count = 3" }], st: [["running", "8"], ["count", "3", "ok"]] },
  { t: "Look up, then store", k: "Order", x: "Line 7 runs before line 8 on purpose. With `k = 0` we look up `running − 0 = running`. If the current total were already stored, it would match **itself** and count an empty stretch. Counting first guarantees the earlier total is strictly earlier, so the stretch has at least one item.", hl: [7, 8], n: ["warn", "Store first and k = 0 gives an answer that is too large by n."], s: { t: "grid", g: [["look up running − k", "stretch ends here, starts earlier"], ["store running", "available to later positions"]], rl: ["1", "2"], c: { "0,0": "hi", "1,0": "ok" } } },
  { t: "Recap", k: "Recap", x: "Clues: **count** or **longest** stretch with an **exact** sum, and negatives allowed. Variants keep the same loop and change what the dict stores. *Longest stretch with sum k*: store the first index of each total. *Sum divisible by k*: key on `running % k`. *Equal 0s and 1s*: treat 0 as −1 and look for the same total again. *Exactly k odd numbers*: add 1 for each odd number.", n: ["say", "\"The values can be negative, so a window will not work. I will keep a running total and a dict of totals seen; a stretch ending here sums to k when running − k was seen before.\""], st: [["Time", "O(n)", "ok"], ["Space", "O(n)"]], s: [{ t: "arr", a: [3, 4, -2, 1, 2], ok: [0], lab: "three stretches: [3], [4, −2, 1], [1, 2]", win: [1, 3] }] },
]);
G("algo", "Arrays & Strings", "difference-arrays", "Difference arrays", "Prefix sums in reverse: mark where a range update starts and stops, then rebuild once.", { mins: 6, level: "Intermediate",
  q: [["Why does `diff` have n + 1 cells?", "So the `diff[r + 1] -= v` mark never falls off the end when r is the last index."], ["Mixed updates and reads?", "A difference array only answers after all updates. Use a Fenwick or segment tree when they are interleaved."]], pr: ["car-pooling", "car-pooling", "meeting-rooms-ii"],
  learn: ["Why updating every cell in a range is slow", "A range update as two marks", "Rebuilding with one prefix-sum pass", "When to use it"],
  code: `
def range_updates(n, updates):
    diff = [0] * (n + 1)
    for l, r, v in updates:          # add v to a[l..r]
        diff[l] += v                 # the rise starts here
        diff[r + 1] -= v             # and stops after r
    out, run = [], 0
    for i in range(n):               # one prefix-sum pass
        run += diff[i]
        out.append(run)
    return out

print(range_updates(5, [(1, 3, 2), (2, 4, 3)]))   # [0, 2, 5, 5, 3]` }, [
  { t: "Many range updates", k: "Problem", x: "Start with five zeros. Apply \"add 2 to indexes 1..3\" and \"add 3 to indexes 2..4\". Touching every cell of every range costs O(n) per update: with 100,000 updates on 100,000 cells that is 10 billion steps.", s: { t: "arr", a: [0, 2, 2, 2, 0], hi: [1, 2, 3], win: [1, 3], say: "+2 on 1..3 · three writes" }, st: [["Per update", "O(n)", "bad"], ["q updates", "O(n · q)", "bad"]] },
  { t: "Store the changes", k: "Idea", x: "A **difference array** stores how much each cell differs from the one before it: `diff[i] = a[i] − a[i−1]`. It is the opposite of a prefix sum, and taking the prefix sum of `diff` gives the original array back.", n: ["key", "Prefix sum and difference undo each other, like adding and subtracting."], s: [{ t: "arr", a: [3, 5, 5, 9, 4], lab: "a" }, { t: "arr", a: [3, 2, 0, 4, -5], lab: "diff: change from the previous cell", hi: [1, 3] }] },
  { t: "A range update is two marks", k: "Trick", x: "Adding `v` to `a[l..r]` changes only two differences: the value **rises by v at l** and **falls back by v just after r**. Everything between keeps the same step from its neighbour.", hl: [3, 4, 5], s: [{ t: "arr", a: [0, 2, 0, 0, -2, 0], hi: [1], bad: [4], lab: "diff after +2 on 1..3", p: { l: 1, "r+1": 4 } }], st: [["Per update", "O(1)", "ok"]] },
  { t: "Second update", k: "Step", x: "\"Add 3 to 2..4\": `diff[2] += 3` and `diff[5] −= 3`. The extra slot at the end is why `diff` has n + 1 cells, so `r + 1` never falls off the list.", hl: [2, 4, 5], s: { t: "arr", a: [0, 2, 3, 0, -2, -3], hi: [2], bad: [5], lab: "diff after both updates", p: { l: 2, "r+1": 5 } } },
  { t: "Rebuild once", k: "Finish", x: "After all updates, run one prefix sum over `diff`. The running total at each index is the final value.", hl: [6, 7, 8, 9, 10], s: [{ t: "arr", a: [0, 2, 3, 0, -2], lab: "diff" }, { t: "arr", a: [0, 2, 5, 5, 3], ok: [0, 1, 2, 3, 4], lab: "running total: 0, 0+2, 2+3, 5+0, 5−2" }], st: [["All updates", "O(q)", "ok"], ["Rebuild", "O(n)", "ok"], ["Total", "O(n + q)", "ok"]] },
  { t: "Recap", k: "Recap", x: "Use it when there are **many range updates and the reads come afterwards**: flight bookings, car pooling, meeting rooms (+1 at each start, −1 at each end, the largest running total is the answer), range addition. If reads and updates are mixed, use a Fenwick or segment tree. The same idea works in 2D with four corner marks.", n: ["say", "\"Each booking is a range add, so I mark +v at the start and −v after the end, then one prefix-sum pass gives every total: O(n + q).\""], s: { t: "bars", a: [0, 2, 5, 5, 3], ok: [2, 3], lab: "final values", say: "peak 5 on indexes 2..3" } },
]);
G("algo", "Arrays & Strings", "max-subarray", "Maximum subarray", "Kadane's algorithm: extend the run or start again.", { mins: 6, level: "Beginner",
  learn: ["The one decision at each item", "Why a negative running sum is dropped"],
  code: `
def max_subarray(a):
    cur = best = a[0]
    for v in a[1:]:
        cur = max(v, cur + v)    # extend or restart
        best = max(best, cur)
    return best` }, [
  { t: "Best contiguous sum", k: "Problem", x: "Find the stretch with the largest sum. There are O(n²) stretches, but one pass is enough.", s: { t: "arr", a: [-2, 1, -3, 4, -1, 2, 1, -5, 4] } },
  { t: "One decision", k: "Idea", x: "At each item ask: is the best run **ending here** the old run plus this item, or this item alone?\n\nAt index 1 the old run is −2. Carrying −2 only hurts, so restart at 1.", hl: [4], n: ["key", "A negative running sum can never help what comes next. Drop it."], s: { t: "arr", a: [-2, 1, -3, 4, -1, 2, 1, -5, 4], dim: [0], hi: [1], p: { v: 1 }, say: "cur = max(1, −2 + 1) = 1" } },
  { t: "Restart at 4", k: "Step", x: "By index 3 the run is 1 − 3 = −2 again. Restart at 4.", hl: [4, 5], s: { t: "arr", a: [-2, 1, -3, 4, -1, 2, 1, -5, 4], dim: [0, 1, 2], hi: [3], p: { v: 3 }, say: "cur = 4 · best = 4" } },
  { t: "Extend through a dip", k: "Step", x: "−1 lowers the run to 3, but 3 is still positive, so keep it. Then +2 and +1 lift it to 6.", s: { t: "arr", a: [-2, 1, -3, 4, -1, 2, 1, -5, 4], dim: [0, 1, 2], win: [3, 6], p: { v: 6 }, say: "cur = 6 · best = 6" } },
  { t: "Finish", k: "Done", x: "−5 drops the run to 1 and +4 lifts it to 5, never beating 6. Answer: 6, from `[4, −1, 2, 1]`. **O(n) time, O(1) space.**", st: [["Best", "6", "ok"], ["Time", "O(n)"]], s: { t: "arr", a: [-2, 1, -3, 4, -1, 2, 1, -5, 4], ok: [3, 4, 5, 6], dim: [0, 1, 2, 7, 8] } },
]);
G("algo", "Arrays & Strings", "merge-intervals", "Merge intervals", "Sort by start, then sweep once and join what overlaps.", { mins: 6, level: "Beginner",
  learn: ["Why sorting by start makes it easy", "The overlap test"],
  code: `
def merge(intervals):
    intervals.sort()                       # by start
    out = [intervals[0]]
    for s, e in intervals[1:]:
        if s <= out[-1][1]:                # overlaps the last one
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out` }, [
  { t: "Overlapping ranges", k: "Problem", x: "Given meetings `[1,3] [8,10] [2,6] [15,18]`, join the ones that overlap.", s: { t: "arr", a: ["1–3", "8–10", "2–6", "15–18"], idx: false } },
  { t: "Sort by start", k: "Setup", x: "After sorting, anything that overlaps an interval must come right after it. Only neighbours need comparing.", hl: [2], s: { t: "arr", a: ["1–3", "2–6", "8–10", "15–18"], idx: false, say: "sorted by start" } },
  { t: "Overlap: extend", k: "Step", x: "`2 ≤ 3`, so `[2,6]` starts before the last one ends. Stretch the end to `max(3, 6)`.", hl: [5, 6], n: ["watch", "Use max. `[1,10]` followed by `[2,3]` must stay `[1,10]`."], s: { t: "arr", a: ["1–6", "8–10", "15–18"], hi: [0], idx: false, say: "[1,3] + [2,6] → [1,6]" } },
  { t: "Gap: start new", k: "Step", x: "`8 > 6`, so there is a gap. Push `[8,10]` as a new interval. Same for `[15,18]`.", hl: [7, 8], s: { t: "arr", a: ["1–6", "8–10", "15–18"], ok: [0, 1, 2], idx: false } },
  { t: "Recap", k: "Recap", x: "Sorting dominates: **O(n log n)**. Clues: the word *intervals*, meetings, ranges, or \"minimum rooms\". Sort by start to merge; sort by **end** to pick the most non-overlapping.", s: { t: "arr", a: ["1–6", "8–10", "15–18"], ok: [0, 1, 2], idx: false } },
]);
G("algo", "Arrays & Strings", "pattern-matching", "Pattern matching", "Finding one string inside another, the simple way.", { mins: 5, level: "Beginner",
  learn: ["The naive scan and its cost", "Where the wasted work is"],
  code: `
def find(text, pat):
    n, m = len(text), len(pat)
    for i in range(n - m + 1):
        if text[i:i + m] == pat:     # up to m comparisons
            return i
    return -1` }, [
  { t: "Find the needle", k: "Problem", x: "Where does `aab` first appear in `aaaab`?", s: [{ t: "arr", a: [..."aaaab"], lab: "text" }, { t: "arr", a: [..."aab"], lab: "pattern" }] },
  { t: "Try position 0", k: "Step", x: "Line the pattern up at index 0 and compare letter by letter. `a a` match, then `a` versus `b` fails.", hl: [3, 4], s: [{ t: "arr", a: [..."aaaab"], lab: "text", ok: [0, 1], bad: [2] }, { t: "arr", a: [..."aab"], lab: "pattern", ok: [0, 1], bad: [2] }] },
  { t: "Slide by one", k: "Step", x: "Move one place right and start comparing **from scratch**, even though we already know the text there is `aa`.", n: ["notice", "That re-checking is the waste. KMP, in the next lesson, removes it."], s: [{ t: "arr", a: [..."aaaab"], lab: "text", dim: [0], ok: [1, 2], bad: [3] }, { t: "arr", a: ["", ..."aab"], lab: "pattern", ok: [1, 2], bad: [3], idx: false }] },
  { t: "Match", k: "Done", x: "At index 2 all three letters match.", hl: [5], s: [{ t: "arr", a: [..."aaaab"], lab: "text", dim: [0, 1], ok: [2, 3, 4] }, { t: "arr", a: ["", "", ..."aab"], lab: "pattern", ok: [2, 3, 4], idx: false }] },
  { t: "Cost", k: "Recap", x: "Worst case **O(n·m)**. In practice Python's `text.find(pat)` and `pat in text` are heavily optimised and are what you should use unless the problem is about matching itself.", st: [["Positions tried", "3"], ["Comparisons", "9"]], s: { t: "arr", a: [..."aaaab"], ok: [2, 3, 4] } },
]);
G("algo", "Arrays & Strings", "kmp", "KMP search", "Never re-read the text: use what the pattern tells you about itself.", { mins: 9, level: "Intermediate",
  learn: ["The LPS (longest prefix that is also a suffix) table", "How a mismatch reuses earlier matches", "Why the total is O(n + m)"],
  code: `
def lps_table(p):
    lps, k = [0] * len(p), 0
    for i in range(1, len(p)):
        while k and p[i] != p[k]:
            k = lps[k - 1]
        if p[i] == p[k]:
            k += 1
        lps[i] = k
    return lps

def kmp(text, p):
    lps, k = lps_table(p), 0
    for i, ch in enumerate(text):
        while k and ch != p[k]:
            k = lps[k - 1]           # fall back, do not rewind i
        if ch == p[k]:
            k += 1
        if k == len(p):
            return i - k + 1
    return -1` }, [
  { t: "The idea", k: "Concept", x: "When a comparison fails after matching some letters, we already know those letters. KMP asks the **pattern** how far it can safely jump.", s: [{ t: "arr", a: [..."ababcabab"], lab: "text" }, { t: "arr", a: [..."abab"], lab: "pattern" }] },
  { t: "The LPS table", k: "Build", x: "For each prefix of the pattern, store the length of the longest proper prefix that is also its suffix.\n\nFor `abab`: `a`→0, `ab`→0, `aba`→1 (`a`), `abab`→2 (`ab`).", hl: [1, 2, 3, 4, 5, 6, 7, 8, 9], s: [{ t: "arr", a: [..."abab"], lab: "pattern" }, { t: "arr", a: [0, 0, 1, 2], lab: "lps", ok: [2, 3], idx: false }] },
  { t: "Match, then mismatch", k: "Scan", x: "`abab` matches the first four letters. Suppose we were searching for `ababd` instead: at text index 4 (`c`) the fifth letter fails with k = 4.", hl: [13, 14], s: [{ t: "arr", a: [..."ababcabab"], lab: "text", ok: [0, 1, 2, 3], bad: [4], p: { i: 4 } }, { t: "arr", a: [..."ababd"], lab: "pattern", ok: [0, 1, 2, 3], bad: [4], p: { k: 4 } }] },
  { t: "Fall back", k: "Jump", x: "`lps[3]` is 2: the last two matched letters `ab` are also the first two of the pattern. So set k = 2 and compare the **same** text letter again. `i` never moves backwards.", hl: [14, 15], n: ["key", "The text pointer only moves forward. That is the whole speed-up."], s: [{ t: "arr", a: [..."ababcabab"], lab: "text", dim: [0, 1], ok: [2, 3], hi: [4], p: { i: 4 } }, { t: "arr", a: ["", "", ..."ababd"], lab: "pattern", ok: [2, 3], hi: [4], p: { k: 4 }, idx: false }] },
  { t: "Cost", k: "Recap", x: "Building the table is O(m) and the scan is O(n): **O(n + m)** in total.\n\nYou rarely write KMP in an interview, but the LPS table solves \"shortest palindrome\" and \"repeated substring pattern\" directly.", st: [["Naive worst case", "O(n·m)", "bad"], ["KMP", "O(n + m)", "ok"]], s: [{ t: "arr", a: [..."abab"], lab: "pattern" }, { t: "arr", a: [0, 0, 1, 2], lab: "lps", ok: [0, 1, 2, 3], idx: false }] },
]);
G("algo", "Arrays & Strings", "2d-arrays", "2D arrays", "Grids: rows, columns, neighbours and common walks.", { mins: 6, level: "Beginner",
  learn: ["Row and column indexing", "Visiting the four neighbours safely", "Transpose and rotate"],
  code: `
g = [[1, 2, 3],
     [4, 5, 6],
     [7, 8, 9]]
R, C = len(g), len(g[0])

for r in range(R):
    for c in range(C):
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C:
                pass                      # g[nr][nc] is a neighbour

rotated = [list(row)[::-1] for row in zip(*g)]   # 90° clockwise` }, [
  { t: "Row first, then column", k: "Concept", x: "A grid is a list of rows. `g[r][c]` picks row `r`, then column `c`. `g[1][2]` is 6.", hl: [1, 2, 3, 4], s: { t: "grid", g: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], c: { "1,2": "hi" }, rl: ["r0", "r1", "r2"], cl: ["c0", "c1", "c2"], say: "g[1][2] = 6" } },
  { t: "Neighbours", k: "Walk", x: "Most grid problems move up, down, left and right. Keep the four offsets in a tuple and loop over them.", hl: [8, 9], s: { t: "grid", g: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], c: { "1,1": "hi", "0,1": "soft", "2,1": "soft", "1,0": "soft", "1,2": "soft" } } },
  { t: "Stay inside", k: "Guard", x: "A corner has only two neighbours. Always check bounds **before** indexing.", hl: [10], n: ["watch", "In Python `g[-1]` does not fail. It quietly reads the last row, which hides the bug."], s: { t: "grid", g: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], c: { "0,0": "hi", "0,1": "soft", "1,0": "soft" }, say: "2 valid neighbours" } },
  { t: "Rotate", k: "Trick", x: "`zip(*g)` turns rows into columns (transpose). Reversing each new row gives a 90° clockwise rotation.", hl: [13], s: { t: "grid", g: [[7, 4, 1], [8, 5, 2], [9, 6, 3]], c: { "0,0": "ok", "0,1": "ok", "0,2": "ok" }, say: "old first column is now the first row" } },
  { t: "Recap", k: "Recap", x: "Visiting every cell is O(R·C). Grids are graphs in disguise: cells are nodes and neighbours are edges, so BFS and DFS apply directly (islands, shortest path in a maze, rotting oranges).", s: { t: "grid", g: [[1, 1, 0], [0, 1, 0], [0, 0, 1]], c: { "0,0": "ok", "0,1": "ok", "1,1": "ok", "2,2": "hi" }, say: "2 islands" } },
]);
