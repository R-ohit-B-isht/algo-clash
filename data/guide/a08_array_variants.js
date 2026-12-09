G("algo", "Arrays & Strings", "read-write-pointers", "Read and write pointers", "Rewrite a list in place: one pointer reads everything, the other writes only what you keep.", { mins: 5, level: "Beginner",
  learn: ["The reader and writer roles", "Remove duplicates from a sorted list", "Move zeroes and remove element with the same loop"],
  q: [["Why can the writer never overtake the reader?", "The writer moves at most once per reader move, so `w <= r` always. Nothing unread is overwritten."], ["How do you allow each value at most twice?", "Keep a value when `w < 2` or `a[r] != a[w - 2]`."]],
  pr: ["remove-duplicates-from-sorted-array", "remove-element", "move-zeroes", "remove-duplicates-from-sorted-array-ii"],
  code: `
def dedupe(a):                  # a is sorted
    w = 1                       # next slot to write
    for r in range(1, len(a)):
        if a[r] != a[w - 1]:    # new value: keep it
            a[w] = a[r]
            w += 1
    return w                    # a[:w] is the answer

a = [1, 1, 2, 2, 2, 3]
print(dedupe(a), a[:3])   # 3 [1, 2, 3]` }, [
  { t: "No extra list allowed", k: "Problem", x: "Remove duplicates from a sorted list **in place** with O(1) extra memory. Deleting with `pop(i)` shifts everything after it, O(n) each time, O(n²) in total.", s: { t: "arr", a: [1, 1, 2, 2, 2, 3], bad: [1, 3, 4], say: "three duplicates" } },
  { t: "Two roles", k: "Idea", x: "`r` **reads** every item. `w` marks the **next slot to write**. Everything before `w` is the cleaned result so far.", hl: [2, 3], n: ["key", "Left of w: finished. Between w and r: junk. Right of r: unread."], s: { t: "arr", a: [1, 1, 2, 2, 2, 3], ok: [0], p: { w: 1, r: 1 } } },
  { t: "Keep only new values", k: "Step", x: "`a[1]` is 1, same as the last kept value: skip. `a[2]` is 2, new: copy it to slot `w` and advance `w`.", hl: [4, 5, 6], s: { t: "arr", a: [1, 2, 2, 2, 2, 3], ok: [0, 1], hi: [2], p: { w: 2, r: 2 } } },
  { t: "Finish", k: "Result", x: "The reader skips the other 2s, then copies 3. `w` ends at 3: the first three cells are the answer, and the rest is ignored.", hl: [7], s: { t: "arr", a: [1, 2, 3, 2, 2, 3], ok: [0, 1, 2], p: { w: 3 }, say: "answer = a[:3]" }, st: [["Time", "O(n)", "ok"], ["Extra space", "O(1)", "ok"]] },
  { t: "Same loop, other tests", k: "Recap", x: "Change only the keep-test. **Remove element**: keep when `a[r] != val`. **Move zeroes**: keep non-zeros, then fill the tail with 0. **At most twice**: keep when `a[r] != a[w − 2]`.", s: { t: "arr", a: [4, 1, 3, 0, 0], ok: [0, 1, 2], lab: "move zeroes: [0, 4, 0, 1, 3] becomes", p: { w: 3 } } },
]);
G("algo", "Arrays & Strings", "three-sum", "3-sum and k-sum", "Sort, fix one number, and let two pointers find the rest.", { mins: 7, level: "Intermediate",
  learn: ["Reducing 3-sum to many 2-sums", "Moving the pointers by comparing with the target", "Skipping duplicates at each level", "Extending to 4-sum and closest-sum"],
  q: [["Why sort first?", "Sorting makes the two-pointer move rule valid (sum too small: move left up) and puts duplicates side by side so they can be skipped."], ["What is the cost of k-sum this way?", "O(n^(k−1)): each extra number adds one loop, the last two share one pass."]],
  pr: ["two-sum-ii-input-array-is-sorted", "3sum", "container-with-most-water"],
  code: `
def three_sum(nums):
    nums.sort()
    out = []
    for i in range(len(nums) - 2):
        if i and nums[i] == nums[i - 1]:
            continue                      # same first number: skip
        l, r = i + 1, len(nums) - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s < 0:
                l += 1
            elif s > 0:
                r -= 1
            else:
                out.append([nums[i], nums[l], nums[r]])
                l += 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1                # same second number: skip
    return out

print(three_sum([-1, 0, 1, 2, -1, -4]))   # [[-1, -1, 2], [-1, 0, 1]]` }, [
  { t: "Three numbers, sum zero", k: "Problem", x: "Find every unique triple that adds to 0. Three nested loops is O(n³). A set of pairs helps but makes duplicates painful.", s: { t: "arr", a: [-1, 0, 1, 2, -1, -4], say: "find a + b + c = 0" }, st: [["Brute force", "O(n³)", "bad"]] },
  { t: "Sort, then fix one", k: "Idea", x: "Sort. For each index `i`, the problem becomes: find two numbers to its right that add to `−nums[i]`. That is two-sum on a sorted list.", hl: [2, 4, 7], s: { t: "arr", a: [-4, -1, -1, 0, 1, 2], hi: [1], p: { i: 1, l: 2, r: 5 }, say: "need two that add to 1" } },
  { t: "Move by comparing", k: "Step", x: "−1 + −1 + 2 = 0: a hit. Record it and move `l`. Had the sum been too small, move `l` right for a bigger number; too large, move `r` left.", hl: [9, 10, 11, 12, 13, 14, 15], s: { t: "arr", a: [-4, -1, -1, 0, 1, 2], hi: [1], ok: [2, 5], p: { i: 1, l: 2, r: 5 }, say: "−1 − 1 + 2 = 0" } },
  { t: "Second hit", k: "Step", x: "Now `l` is at 0 and `r` at 2: sum is 1, too big, so `r` moves left. 0 + 1 with the fixed −1 gives 0 again: `[−1, 0, 1]`.", hl: [12, 13], s: { t: "arr", a: [-4, -1, -1, 0, 1, 2], hi: [1], ok: [3, 4], p: { i: 1, l: 3, r: 4 }, say: "−1 + 0 + 1 = 0" } },
  { t: "Skip duplicates", k: "Detail", x: "Index 2 is also −1. Starting from it would repeat triples already found, so skip any `i` equal to the one before. Do the same for `l` after a hit.", hl: [5, 6, 17, 18], n: ["warn", "Skip on the same level only: `i and nums[i] == nums[i−1]`. The pair −1, −1 inside one triple is still allowed."], s: { t: "arr", a: [-4, -1, -1, 0, 1, 2], bad: [2], p: { i: 2 }, say: "same first number · skip" } },
  { t: "Recap", k: "Recap", x: "**k-sum**: sort, loop on the first k − 2 numbers, two pointers for the last two. **Closest sum**: same loop, track the smallest gap. **Count triples below a target**: when the sum is small enough, all of `r − l` pairs count at once.", s: { t: "arr", a: [-4, -1, -1, 0, 1, 2], ok: [1, 2, 5], lab: "sorted" }, st: [["3-sum", "O(n²)", "ok"], ["4-sum", "O(n³)"], ["Extra space", "O(1)"]] },
]);
G("algo", "Arrays & Strings", "dutch-flag", "Three-way partition", "Sort three kinds of items in one pass with three pointers.", { mins: 5, level: "Intermediate",
  learn: ["The four regions and their borders", "Why mid does not advance after a swap with high", "Where this appears inside quicksort"],
  q: [["After swapping with `high`, why not advance `mid`?", "The item that arrived from the right has not been looked at yet."], ["After swapping with `low`, why is advancing `mid` safe?", "The item that arrives from `low` was already examined: it can only be a 1 (or mid itself)."]],
  pr: ["sort-colors"],
  code: `
def sort_colors(a):
    low, mid, high = 0, 0, len(a) - 1
    while mid <= high:
        if a[mid] == 0:
            a[low], a[mid] = a[mid], a[low]
            low += 1
            mid += 1
        elif a[mid] == 1:
            mid += 1
        else:
            a[mid], a[high] = a[high], a[mid]
            high -= 1
    return a

print(sort_colors([2, 0, 1, 2, 0, 1]))   # [0, 0, 1, 1, 2, 2]` }, [
  { t: "Only three values", k: "Problem", x: "Sort a list of 0s, 1s and 2s in one pass and in place. Counting works too, but needs two passes and does not generalise to \"less / equal / greater than a pivot\".", s: { t: "arr", a: [2, 0, 1, 2, 0, 1] } },
  { t: "Four regions", k: "Idea", x: "Keep three pointers. Left of `low`: all 0s. From `low` to `mid`: all 1s. Right of `high`: all 2s. Between `mid` and `high`: **unknown**. Shrink the unknown part to nothing.", hl: [2, 3], s: { t: "arr", a: [2, 0, 1, 2, 0, 1], p: { low: 0, mid: 0, high: 5 }, say: "everything unknown" } },
  { t: "A 2 goes to the back", k: "Step", x: "`a[mid]` is 2: swap it with `a[high]` and shrink `high`. Do **not** advance `mid`: the value that came back is unexamined.", hl: [10, 11, 12], s: { t: "arr", a: [1, 0, 1, 2, 0, 2], bad: [5], p: { low: 0, mid: 0, high: 4 } } },
  { t: "A 1 stays, a 0 goes forward", k: "Step", x: "1: just advance `mid`. Then 0: swap with `a[low]`, advance both.", hl: [4, 5, 6, 7, 8, 9], s: { t: "arr", a: [0, 1, 1, 2, 0, 2], ok: [0], hi: [1], bad: [5], p: { low: 1, mid: 2, high: 4 } } },
  { t: "Done when mid passes high", k: "Result", x: "Continue until the unknown region is empty. One pass, constant memory. Quicksort uses the same partition to handle many equal keys.", st: [["Time", "O(n)", "ok"], ["Extra space", "O(1)", "ok"]], s: { t: "arr", a: [0, 0, 1, 1, 2, 2], ok: [0, 1], hi: [2, 3], bad: [4, 5], say: "0s · 1s · 2s" } },
]);
G("algo", "Arrays & Strings", "window-at-most-k", "Windows that count: at most k, exactly k", "Grow on the right, shrink on the left, and count every valid window in one pass.", { mins: 8, level: "Intermediate",
  learn: ["The grow-then-shrink loop for a variable window", "Counting windows: add right − left + 1", "Exactly k = at most k − at most k − 1", "When this works and when it does not"],
  q: [["Why does `r − l + 1` count the windows ending at r?", "If `[l..r]` is valid, every shorter window ending at r is valid too, and there are `r − l + 1` starts."], ["Why can't you count \"exactly k\" directly?", "Shrinking and growing no longer move the answer one way: a window with exactly k can stay exactly k while its left edge moves, so one left pointer is not enough."]],
  pr: ["longest-substring-without-repeating-characters", "longest-substring-with-at-most-k-distinct-characters", "fruit-into-baskets", "max-consecutive-ones-iii", "longest-repeating-character-replacement", "subarray-product-less-than-k"],
  code: `
from collections import Counter

def at_most(a, k):              # windows with <= k distinct values
    have = Counter()
    l = total = 0
    for r, v in enumerate(a):
        have[v] += 1                    # grow
        while len(have) > k:            # shrink until valid
            have[a[l]] -= 1
            if have[a[l]] == 0:
                del have[a[l]]
            l += 1
        total += r - l + 1              # all windows ending at r
    return total

def exactly(a, k):
    return at_most(a, k) - at_most(a, k - 1)

print(at_most([1, 2, 1, 3], 2), exactly([1, 2, 1, 3], 2))   # 8 4` }, [
  { t: "A window that changes size", k: "Problem", x: "\"Longest stretch with at most 2 distinct values\" or \"how many stretches have at most 2\". The window is not a fixed size: it grows while valid and shrinks when it breaks the rule.", s: { t: "arr", a: [1, 2, 1, 3], win: [0, 2], ok: [0, 1, 2], say: "longest with ≤ 2 distinct" } },
  { t: "Grow, then repair", k: "Loop", x: "Each step adds `a[r]`. If the rule breaks, move `l` right until it holds again. Each item enters once and leaves once, so the whole thing is O(n).", hl: [6, 7, 8, 9, 10, 11, 12], n: ["key", "The inner while loop looks like O(n²) but l only ever moves forward: O(n) total."], s: { t: "arr", a: [1, 2, 1, 3], win: [2, 3], hi: [3], bad: [0, 1], p: { l: 2, r: 3 }, say: "3 arrives · drop 1, 2" } },
  { t: "Count windows, not just the longest", k: "Counting", x: "When `[l..r]` is valid, so is every window that ends at `r` and starts later. That is `r − l + 1` windows. Add it at every step.", hl: [13], s: { t: "grid", g: [[1, 2, 3, 2]], cl: ["r=0", "r=1", "r=2", "r=3"], rl: ["r − l + 1"], lab: "windows ending at each r", say: "1 + 2 + 3 + 2 = 8" }, st: [["at_most(2)", "8", "ok"]] },
  { t: "Exactly k by subtraction", k: "Trick", x: "Windows with **exactly** 2 distinct = windows with at most 2 − windows with at most 1. Here 8 − 4 = 4: `[1,2]`, `[2,1]`, `[1,2,1]`, `[1,3]`.", hl: [16, 17], n: ["key", "exactly(k) = atMost(k) − atMost(k − 1). Works for distinct counts, odd counts, sums of non-negative numbers."], s: { t: "grid", g: [[8, 4, 4]], cl: ["at most 2", "at most 1", "exactly 2"], c: { "0,2": "ok" } } },
  { t: "When it applies", k: "Recap", x: "The rule must be **monotonic**: growing can only break it, shrinking can only fix it. True for distinct counts, counts of a bad item, and sums of non-negative numbers. False for sums with negatives: use prefix sums with a count map there.", st: [["Time", "O(n)", "ok"], ["Space", "O(k)"]], s: { t: "arr", a: [1, 2, 1, 3], win: [0, 2], ok: [0, 1, 2] } },
]);
G("algo", "Arrays & Strings", "min-window", "Minimum window", "The smallest stretch that contains everything you need: grow until covered, shrink while still covered.", { mins: 7, level: "Advanced",
  learn: ["Need counts and a single \"missing\" number", "Grow until covered, then shrink to tighten", "Why each letter is touched at most twice"],
  q: [["Why keep one `missing` counter instead of comparing two dicts each step?", "Comparing dicts costs O(alphabet) per step. `missing` updates in O(1)."], ["What does a negative need count mean?", "The window holds more of that letter than required, so dropping one keeps it covered."]],
  pr: ["minimum-window-substring", "minimum-size-subarray-sum", "permutation-in-string", "find-all-anagrams-in-a-string"],
  code: `
from collections import Counter

def min_window(s, t):
    need = Counter(t)
    missing = len(t)                 # letters still to collect
    best, l = "", 0
    for r, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1                # negative = surplus
        while missing == 0:          # covered: try to shrink
            if not best or r - l + 1 < len(best):
                best = s[l:r + 1]
            need[s[l]] += 1
            if need[s[l]] > 0:       # we just lost a needed letter
                missing += 1
            l += 1
    return best

print(min_window("ADOBECODEBANC", "ABC"))   # BANC` }, [
  { t: "Smallest cover", k: "Problem", x: "Find the shortest piece of `ADOBECODEBANC` that contains A, B and C. This is a \"shortest window\" problem: the opposite shape from \"longest window\".", s: { t: "arr", a: ["A", "D", "O", "B", "E", "C", "O", "D", "E", "B", "A", "N", "C"], tag: "need A B C" } },
  { t: "Grow until covered", k: "Grow", x: "Move `r` right, counting down what is still needed. `missing` reaches 0 at index 5: `ADOBEC` covers everything.", hl: [7, 8, 9, 10], s: { t: "arr", a: ["A", "D", "O", "B", "E", "C", "O", "D", "E", "B", "A", "N", "C"], win: [0, 5], ok: [0, 3, 5], p: { l: 0, r: 5 }, say: "covered · length 6" }, st: [["missing", "0", "ok"], ["best", "6"]] },
  { t: "Shrink while covered", k: "Shrink", x: "Record the window, then drop `s[l]`. Dropping A makes its need positive again: the window is no longer covered, so stop shrinking and go back to growing.", hl: [11, 12, 13, 14, 15, 16, 17], n: ["key", "Longest window: shrink while invalid. Shortest window: shrink while valid."], s: { t: "arr", a: ["A", "D", "O", "B", "E", "C", "O", "D", "E", "B", "A", "N", "C"], win: [1, 5], bad: [0], ok: [3, 5], p: { l: 1, r: 5 }, say: "lost A · grow again" }, st: [["missing", "1", "bad"], ["best", "6"]] },
  { t: "The tight one", k: "Result", x: "`r` reaches the next A, then C. Each time the window is covered, `l` skips surplus letters. The final shrink leaves `BANC`, length 4.", hl: [12, 13], s: { t: "arr", a: ["A", "D", "O", "B", "E", "C", "O", "D", "E", "B", "A", "N", "C"], win: [9, 12], ok: [9, 10, 12], p: { l: 9, r: 12 }, say: "BANC · length 4" }, st: [["best", "4", "ok"]] },
  { t: "Recap", k: "Recap", x: "Both pointers only move forward, so each letter is added once and removed once. The same skeleton solves \"shortest subarray with sum ≥ target\" (non-negative numbers) and, with a fixed length, \"find all anagrams\".", st: [["Time", "O(n + m)", "ok"], ["Space", "O(alphabet)"]], s: { t: "arr", a: ["B", "A", "N", "C"], ok: [0, 1, 3] } },
]);
G("algo", "Arrays & Strings", "prefix-variants", "Prefix variants: 2D, product, XOR, remainder", "The running-total idea works for any operation you can undo.", { mins: 8, level: "Intermediate",
  learn: ["2D prefix sums and the four-corner formula", "Prefix and suffix products without division", "Prefix XOR", "Running remainder for divisible-by-k"],
  q: [["Why is the top-left block added back in the 2D formula?", "It was subtracted twice, once with the top strip and once with the left strip."], ["Two prefixes have the same remainder mod k. What does that say about the stretch between them?", "Its sum is a multiple of k."]],
  pr: ["range-sum-query-immutable", "range-sum-query-2d-immutable", "product-of-array-except-self", "subarray-sums-divisible-by-k", "contiguous-array", "count-triplets-that-can-form-two-arrays-of-equal-xor"],
  code: `
def build_2d(g):
    R, C = len(g), len(g[0])
    P = [[0] * (C + 1) for _ in range(R + 1)]
    for r in range(R):
        for c in range(C):
            P[r + 1][c + 1] = g[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c]
    return P

def rect(P, r1, c1, r2, c2):        # inclusive corners
    return P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1]

def product_except_self(a):
    out, run = [1] * len(a), 1
    for i in range(len(a)):          # products of everything left
        out[i] = run
        run *= a[i]
    run = 1
    for i in reversed(range(len(a))):  # times everything right
        out[i] *= run
        run *= a[i]
    return out

P = build_2d([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
print(rect(P, 1, 1, 2, 2))                 # 28
print(product_except_self([1, 2, 3, 4]))   # [24, 12, 8, 6]` }, [
  { t: "Rectangles in a grid", k: "2D", x: "\"Sum of the cells in this rectangle\", asked many times. Build `P` where `P[r][c]` is the sum of everything above and to the left. One extra row and column of zeros avoids edge checks.", hl: [1, 2, 3, 4, 5, 6], s: [{ t: "grid", g: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], lab: "grid", c: { "1,1": "hi", "1,2": "hi", "2,1": "hi", "2,2": "hi" } }, { t: "grid", g: [[0, 0, 0, 0], [0, 1, 3, 6], [0, 5, 12, 21], [0, 12, 27, 45]], lab: "P" }] },
  { t: "Four corners", k: "2D query", x: "Rectangle = whole block to its bottom-right corner, minus the strip above, minus the strip to the left, plus the top-left block that was removed twice. 45 − 6 − 12 + 1 = 28.", hl: [9, 10], n: ["key", "Add, subtract, subtract, add back. Each query is O(1)."], s: { t: "grid", g: [[0, 0, 0, 0], [0, 1, 3, 6], [0, 5, 12, 21], [0, 12, 27, 45]], c: { "3,3": "ok", "1,3": "bad", "3,1": "bad", "1,1": "hi" }, say: "45 − 6 − 12 + 1 = 28" } },
  { t: "Products without dividing", k: "Product", x: "\"Product of everything except me.\" Division fails on zeros. Instead multiply the **product of everything to my left** by the **product of everything to my right**: two passes, no division.", hl: [12, 13, 14, 15, 16, 17, 18, 19, 20], s: [{ t: "arr", a: [1, 1, 2, 6], lab: "left products" }, { t: "arr", a: [24, 12, 4, 1], lab: "right products" }, { t: "arr", a: [24, 12, 8, 6], ok: [0, 1, 2, 3], lab: "multiplied" }] },
  { t: "XOR undoes itself", k: "XOR", x: "XOR is its own inverse: `x ^ x = 0`. So the XOR of a stretch is `pre[r + 1] ^ pre[l]`, exactly like sums with subtraction replaced by XOR.", s: [{ t: "arr", a: [5, 1, 4, 1], lab: "a", win: [1, 2] }, { t: "arr", a: [0, 5, 4, 0, 1], lab: "prefix XOR", hi: [3], bad: [1], say: "0 ^ 5 = 5 = 1 ^ 4" }] },
  { t: "Remainders", k: "Mod", x: "A stretch is divisible by k when the two running totals around it have the **same remainder**. Count remainders in a dict; each repeat of a remainder adds that many stretches.", n: ["warn", "In Python `%` is already non-negative for a positive k. In other languages fix negative remainders."], s: [{ t: "arr", a: [4, 5, 0, -2, -3, 1], lab: "a, k = 5" }, { t: "arr", a: [0, 4, 4, 4, 2, 4, 0], lab: "running total % 5", hi: [1, 2, 3, 5], ok: [0, 6], say: "4 appears 4× → 6 pairs · 0 appears 2× → 1" }], st: [["Answer", "7", "ok"]] },
  { t: "Recap", k: "Recap", x: "A prefix trick needs an operation with an undo: + and −, × and ÷ (or left/right passes), XOR and XOR. Min and max have no undo, so they need a different tool (monotonic queue, sparse table, segment tree).", s: { t: "grid", g: [["sum", "subtract"], ["xor", "xor again"], ["product", "left × right"], ["min / max", "no undo"]], cl: ["operation", "undo"], c: { "3,1": "bad" } } },
]);
G("algo", "Arrays & Strings", "kadane-variants", "Kadane variants: product and circular", "Two twists on maximum subarray that break the simple version.", { mins: 6, level: "Intermediate",
  learn: ["Why products need both a max and a min", "Circular arrays: total minus the minimum subarray", "The all-negative edge case"],
  q: [["Why track the minimum product?", "A very negative product becomes the largest when multiplied by another negative."], ["In the circular version, when is `total − min_sub` wrong?", "When every number is negative: the minimum subarray is the whole array and the wrap answer would be an empty subarray. Return the plain maximum instead."]],
  pr: ["maximum-product-subarray", "maximum-sum-circular-subarray"],
  code: `
def max_product(a):
    best = hi = lo = a[0]
    for v in a[1:]:
        if v < 0:
            hi, lo = lo, hi            # a negative swaps the roles
        hi = max(v, hi * v)
        lo = min(v, lo * v)
        best = max(best, hi)
    return best

def max_circular(a):
    total = cur_max = cur_min = 0
    best_max, best_min = a[0], a[0]
    for v in a:
        cur_max = max(v, cur_max + v); best_max = max(best_max, cur_max)
        cur_min = min(v, cur_min + v); best_min = min(best_min, cur_min)
        total += v
    return best_max if best_max < 0 else max(best_max, total - best_min)

print(max_product([2, 3, -2, -4]))   # 48
print(max_circular([5, -3, 5]))      # 10` }, [
  { t: "Products flip sign", k: "Problem", x: "For sums, a bad prefix is simply dropped. For products, a very negative prefix may become the best one after the next negative number.", s: { t: "arr", a: [2, 3, -2, -4], bad: [2, 3], say: "6 → −12 → 48" } },
  { t: "Carry max and min", k: "Product", x: "At each position keep the **largest** and **smallest** product ending here. A negative value swaps them before multiplying.", hl: [2, 3, 4, 5, 6, 7, 8], s: { t: "grid", g: [[2, 6, -2, 48], [2, 3, -12, -4]], rl: ["hi", "lo"], cl: ["2", "3", "−2", "−4"], c: { "1,2": "hi", "0,3": "ok" }, say: "lo −12 × −4 = 48" }, st: [["best", "48", "ok"]] },
  { t: "Circular arrays", k: "Circular", x: "The end connects to the start. The best stretch either sits in the middle (plain Kadane) or **wraps around**. A wrapping stretch is everything **except** a middle piece.", s: { t: "arr", a: [5, -3, 5], ok: [0, 2], bad: [1], say: "wrap: 5 + 5 = 10" } },
  { t: "Total minus the worst", k: "Circular", x: "Best wrapping sum = total − **minimum** subarray. Run Kadane for max and for min in the same loop. Answer = max(plain, total − min). Here 7 − (−3) = 10.", hl: [11, 12, 13, 14, 15, 16, 17, 18], n: ["warn", "All negative: total − min is 0, an empty stretch. Return the plain max in that case."], st: [["Plain max", "7"], ["Total − min", "10", "ok"]], s: { t: "bars", a: [5, -3, 5], ok: [0, 2], bad: [1] } },
]);
G("algo", "Arrays & Strings", "interval-variants", "Interval variants: insert, intersect, count rooms", "Three more interval problems and the sweep that solves the counting ones.", { mins: 8, level: "Intermediate",
  learn: ["Insert into a sorted list in three phases", "Intersect two sorted lists with two pointers", "Count overlaps with a sweep of +1 and −1 events", "The overlap test in one line"],
  q: [["When do two intervals overlap?", "`a.start <= b.end and b.start <= a.end` (use `<` if touching ends do not count)."], ["In the room sweep, why process an end before a start at the same time?", "A meeting ending at 10 frees its room for one starting at 10. Sorting (time, −1) before (time, +1) does that."]],
  pr: ["insert-interval", "interval-list-intersections", "meeting-rooms", "meeting-rooms-ii"],
  code: `
def insert(iv, new):
    out, i, n = [], 0, len(iv)
    while i < n and iv[i][1] < new[0]:        # 1. entirely before
        out.append(iv[i]); i += 1
    while i < n and iv[i][0] <= new[1]:       # 2. overlapping: absorb
        new = [min(new[0], iv[i][0]), max(new[1], iv[i][1])]
        i += 1
    return out + [new] + iv[i:]               # 3. entirely after

def intersect(A, B):
    out, i, j = [], 0, 0
    while i < len(A) and j < len(B):
        lo, hi = max(A[i][0], B[j][0]), min(A[i][1], B[j][1])
        if lo <= hi:
            out.append([lo, hi])
        if A[i][1] < B[j][1]: i += 1          # drop the one that ends first
        else: j += 1
    return out

def rooms(meetings):
    events = sorted([(s, 1) for s, e in meetings] + [(e, -1) for s, e in meetings])
    best = cur = 0
    for _, d in events:
        cur += d
        best = max(best, cur)
    return best

print(insert([[1, 3], [6, 9]], [2, 5]))                    # [[1, 5], [6, 9]]
print(intersect([[0, 2], [5, 10]], [[1, 5], [8, 12]]))     # [[1, 2], [5, 5], [8, 10]]
print(rooms([(0, 30), (5, 10), (15, 20)]))                 # 2` }, [
  { t: "Insert one interval", k: "Insert", x: "The list is sorted and non-overlapping. Walk it in three phases: copy everything that ends before the new one starts, **absorb** everything that overlaps, then copy the rest.", hl: [1, 2, 3, 4, 5, 6, 7, 8], s: { t: "bars", a: [3, 5, 9], lab: "ends: [1,3] + new [2,5] → [1,5], then [6,9]", hi: [1], ok: [0] } },
  { t: "Intersect two lists", k: "Two pointers", x: "One pointer per list. The overlap of the two current intervals is `[max(starts), min(ends)]` if that is not empty. Then advance whichever **ends first**: it cannot overlap anything else.", hl: [10, 11, 12, 13, 14, 15, 16, 17, 18], n: ["key", "Overlap = [max of starts, min of ends], valid when start ≤ end."], s: { t: "grid", g: [["[0,2]", "[5,10]"], ["[1,5]", "[8,12]"], ["[1,2]", "[5,5] [8,10]"]], rl: ["A", "B", "both"], c: { "2,0": "ok", "2,1": "ok" } } },
  { t: "How many at once?", k: "Sweep", x: "\"Minimum meeting rooms\" asks for the largest number of intervals alive at the same moment. Turn each interval into two events: **+1 at its start, −1 at its end**. Sort the events and keep a running count.", hl: [20, 21, 22, 23, 24, 25, 26], s: { t: "grid", g: [[0, 5, 10, 15, 20, 30], ["+1", "+1", "−1", "+1", "−1", "−1"], [1, 2, 1, 2, 1, 0]], rl: ["time", "event", "rooms"], c: { "2,1": "ok", "2,3": "ok" }, say: "peak = 2" } },
  { t: "Recap", k: "Recap", x: "Sort first, nearly always by start. The sweep is the difference-array idea on a timeline. A min-heap of end times gives the same room count and also tells you **which** room frees up.", st: [["Insert", "O(n)"], ["Intersect", "O(n + m)"], ["Rooms", "O(n log n)"]], s: { t: "bars", a: [1, 2, 1, 2, 1, 0], ok: [1, 3], lab: "rooms in use over time" } },
]);
G("algo", "Arrays & Strings", "cyclic-sort", "Cyclic sort and index marking", "When values are 1..n, the array can be its own hash table.", { mins: 6, level: "Intermediate",
  learn: ["Putting each value in its home slot by swapping", "Reading the answer from the first slot that is wrong", "Marking seen values by negating", "The XOR and sum shortcuts for one missing number"],
  q: [["Why is cyclic sort O(n) despite the inner while loop?", "Every swap puts at least one value in its final slot, so there are at most n swaps in total."], ["Which values does first-missing-positive ignore?", "Anything ≤ 0 or > n: the answer is always in 1..n+1."]],
  pr: ["missing-number", "find-all-numbers-disappeared-in-an-array", "find-the-duplicate-number", "first-missing-positive"],
  code: `
def first_missing_positive(a):
    n = len(a)
    for i in range(n):
        while 1 <= a[i] <= n and a[a[i] - 1] != a[i]:
            j = a[i] - 1                  # home slot of value a[i]
            a[i], a[j] = a[j], a[i]
    for i in range(n):
        if a[i] != i + 1:
            return i + 1
    return n + 1

def disappeared(a):                       # values 1..n, mark by negating
    for v in a:
        i = abs(v) - 1
        a[i] = -abs(a[i])
    return [i + 1 for i, v in enumerate(a) if v > 0]

print(first_missing_positive([3, 4, -1, 1]))        # 2
print(disappeared([4, 3, 2, 7, 8, 2, 3, 1]))        # [5, 6]` }, [
  { t: "Values match indexes", k: "Clue", x: "\"n numbers in the range 1..n\", find the missing or duplicated one in O(n) time and O(1) space. A set would be O(n) space. The clue is that every value has a natural **home slot**: value v belongs at index v − 1.", s: { t: "arr", a: [3, 4, -1, 1], say: "1 belongs at index 0, 2 at index 1 …" } },
  { t: "Send each value home", k: "Swap", x: "At index 0 sits 3: swap it into index 2. Now −1 is here: it has no home, move on. Keep swapping at the same index until the value there is in place or homeless.", hl: [3, 4, 5, 6], s: { t: "arr", a: [-1, 4, 3, 1], ok: [2], bad: [0], p: { i: 0 }, say: "3 is home" } },
  { t: "Finish the swaps", k: "Swap", x: "4 goes to index 3, which brings 1 to index 1; 1 goes to index 0. Every swap fixes one value for good, so there are at most n swaps.", hl: [4, 5, 6], s: { t: "arr", a: [1, -1, 3, 4], ok: [0, 2, 3], bad: [1], say: "1, 3, 4 are home" } },
  { t: "Read the answer", k: "Scan", x: "Scan for the first index whose value is not `i + 1`. Index 1 should hold 2: that is the first missing positive.", hl: [7, 8, 9, 10], s: { t: "arr", a: [1, -1, 3, 4], bad: [1], p: { i: 1 }, say: "missing 2" }, st: [["Time", "O(n)", "ok"], ["Extra space", "O(1)", "ok"]] },
  { t: "Marking instead of moving", k: "Variant", x: "Another way to use indexes as memory: for each value v, **negate** the item at index v − 1. Slots still positive at the end were never pointed at, so those values are missing.", hl: [12, 13, 14, 15, 16], s: { t: "arr", a: [-4, -3, -2, -7, 8, 2, -3, -1], bad: [4, 5], say: "indexes 4, 5 positive → 5, 6 missing" } },
  { t: "Recap", k: "Recap", x: "One missing number in 0..n: `n(n+1)/2 − sum`, or XOR all indexes and values. Several missing or duplicated: cyclic sort or negation marking. Duplicate without modifying the array: treat values as pointers and find the cycle start.", s: { t: "arr", a: [1, 2, 3, 4], ok: [0, 1, 2, 3], lab: "every value at index value − 1" } },
]);
G("algo", "Arrays & Strings", "majority-vote", "Majority vote", "Find the value that fills more than half the list with one counter.", { mins: 5, level: "Intermediate",
  learn: ["Cancelling pairs of different values", "Why the majority survives", "The verification pass", "More than n/3: two candidates"],
  q: [["When is the second pass required?", "When a majority is not guaranteed. The survivor is only a candidate."], ["How many values can appear more than n/3 times?", "At most two, so keep two candidates and two counters."]],
  pr: ["majority-element", "majority-element-ii"],
  code: `
def majority(a):
    cand, count = None, 0
    for v in a:
        if count == 0:
            cand = v              # pick a new candidate
        count += 1 if v == cand else -1
    return cand if a.count(cand) > len(a) // 2 else None

print(majority([2, 2, 1, 1, 2, 2, 3]))   # 2` }, [
  { t: "More than half", k: "Problem", x: "One value appears more than n/2 times. A Counter finds it in O(n) space. Can it be done with O(1)?", s: { t: "arr", a: [2, 2, 1, 1, 2, 2, 3], hi: [0, 1, 4, 5], say: "2 appears 4 of 7" } },
  { t: "Cancel in pairs", k: "Idea", x: "Pair each item with a **different** one and throw both away. The majority has more than half the items, so even if every other value cancels against it, some copies are left.", n: ["key", "Removing two different items never removes the majority's lead."], s: { t: "arr", a: [2, 2, 1, 1, 2, 2, 3], bad: [0, 1, 2, 3], say: "2, 2 cancelled by 1, 1" } },
  { t: "One candidate, one counter", k: "Loop", x: "Same value as the candidate: count up. Different: count down (one cancellation). Count at 0: the next item becomes the candidate.", hl: [3, 4, 5, 6], s: { t: "grid", g: [[2, 2, 1, 1, 2, 2, 3], [2, 2, 2, 2, 2, 2, 2], [1, 2, 1, 0, 1, 2, 1]], rl: ["value", "cand", "count"], c: { "2,3": "bad", "1,6": "ok" } } },
  { t: "Verify, and n/3", k: "Recap", x: "If a majority is not promised, count the candidate in a second pass. For \"more than n/3\" keep two candidates; when a value matches neither and both counters are non-zero, decrease both.", hl: [7], st: [["Time", "O(n)", "ok"], ["Extra space", "O(1)", "ok"]], s: { t: "arr", a: [2, 2, 1, 1, 2, 2, 3], ok: [0, 1, 4, 5] } },
]);
G("algo", "Arrays & Strings", "next-permutation", "Next permutation", "Step to the next arrangement in dictionary order without generating them all.", { mins: 6, level: "Intermediate",
  learn: ["Find the pivot: the last rise from the right", "Swap with the smallest larger value to its right", "Reverse the tail", "The last permutation wraps to the first"],
  q: [["Why reverse the tail instead of sorting it?", "The tail is in descending order and stays so after the swap, so reversing gives ascending order in O(n)."], ["What happens for `[3, 2, 1]`?", "There is no pivot. Reverse everything: `[1, 2, 3]`."]],
  pr: ["next-permutation"],
  code: `
def next_permutation(a):
    i = len(a) - 2
    while i >= 0 and a[i] >= a[i + 1]:    # 1. find the pivot
        i -= 1
    if i >= 0:
        j = len(a) - 1
        while a[j] <= a[i]:               # 2. smallest value above it
            j -= 1
        a[i], a[j] = a[j], a[i]
    a[i + 1:] = reversed(a[i + 1:])       # 3. smallest possible tail
    return a

print(next_permutation([1, 3, 5, 4, 2]))   # [1, 4, 2, 3, 5]` }, [
  { t: "The next one in order", k: "Problem", x: "Given `[1, 3, 5, 4, 2]`, produce the arrangement that comes right after it in dictionary order. We want the **smallest possible increase**, so change as far right as possible.", s: { t: "arr", a: [1, 3, 5, 4, 2] } },
  { t: "Find the pivot", k: "Step 1", x: "Scan from the right while the values keep rising (right to left). The tail `5, 4, 2` is descending: it is already the largest arrangement of those items. The item just before it, 3, is the **pivot**.", hl: [2, 3, 4], s: { t: "arr", a: [1, 3, 5, 4, 2], hi: [1], bad: [2, 3, 4], p: { i: 1 }, say: "tail 5 4 2 cannot grow" } },
  { t: "Swap with the next larger", k: "Step 2", x: "Replace the pivot with the **smallest value in the tail that is larger than it**: scanning from the right, that is the first one bigger than 3, which is 4.", hl: [5, 6, 7, 8, 9], s: { t: "arr", a: [1, 4, 5, 3, 2], ok: [1], hi: [3], p: { i: 1, j: 3 }, say: "swap 3 and 4" } },
  { t: "Reverse the tail", k: "Step 3", x: "The tail `5, 3, 2` is still descending. Reverse it to get the smallest tail: `2, 3, 5`. Result: `[1, 4, 2, 3, 5]`.", hl: [10], s: { t: "arr", a: [1, 4, 2, 3, 5], ok: [1, 2, 3, 4] }, st: [["Time", "O(n)", "ok"], ["Extra space", "O(1)", "ok"]] },
  { t: "Recap", k: "Recap", x: "No pivot means the list is fully descending, the last permutation: the reverse step turns it into the first. Calling this n! times lists every permutation in order, and it handles repeated values without producing duplicates.", s: { t: "arr", a: [3, 2, 1], bad: [0, 1, 2], say: "no pivot → [1, 2, 3]" } },
]);
G("algo", "Arrays & Strings", "matrix-moves", "Matrix moves: spiral, rotate, mark", "Three standard grid manipulations done in place.", { mins: 7, level: "Intermediate",
  learn: ["Spiral order with four shrinking borders", "Rotate 90° as transpose then reverse rows", "Using the first row and column as markers"],
  q: [["Rotate 90° anticlockwise?", "Transpose, then reverse the order of the rows (or reverse each row first, then transpose)."], ["In spiral order, why check `top <= bottom` again before the bottom row?", "For a single remaining row, the top pass already consumed it; without the check it is read twice."]],
  pr: ["spiral-matrix", "spiral-matrix-ii", "rotate-image", "set-matrix-zeroes"],
  code: `
def spiral(g):
    out = []
    top, bottom, left, right = 0, len(g) - 1, 0, len(g[0]) - 1
    while top <= bottom and left <= right:
        out += [g[top][c] for c in range(left, right + 1)]; top += 1
        out += [g[r][right] for r in range(top, bottom + 1)]; right -= 1
        if top <= bottom:
            out += [g[bottom][c] for c in range(right, left - 1, -1)]; bottom -= 1
        if left <= right:
            out += [g[r][left] for r in range(bottom, top - 1, -1)]; left += 1
    return out

def rotate(g):                       # 90 degrees clockwise, in place
    n = len(g)
    for r in range(n):
        for c in range(r + 1, n):
            g[r][c], g[c][r] = g[c][r], g[r][c]   # transpose
    for row in g:
        row.reverse()
    return g

print(spiral([[1, 2, 3], [4, 5, 6], [7, 8, 9]]))   # [1, 2, 3, 6, 9, 8, 7, 4, 5]
print(rotate([[1, 2], [3, 4]]))                    # [[3, 1], [4, 2]]` }, [
  { t: "Spiral order", k: "Spiral", x: "Keep four borders. Read the top row, then the right column, the bottom row backwards, the left column upwards. After each side, move that border inward.", hl: [2, 3, 4, 5, 6, 7, 8, 9, 10], s: { t: "grid", g: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], c: { "0,0": "hi", "0,1": "hi", "0,2": "hi", "1,2": "ok", "2,2": "ok" }, say: "top row, then right column" } },
  { t: "Guard the last two sides", k: "Spiral", x: "After the top and right passes, the borders may have crossed. Check again before the bottom and left passes or a single row or column is read twice.", hl: [7, 9], n: ["warn", "Test with a 1 × n and an n × 1 grid: that is where spiral code breaks."], s: { t: "grid", g: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], c: { "2,1": "hi", "2,0": "hi", "1,0": "ok", "1,1": "bad" }, say: "… 8, 7, 4, then 5" } },
  { t: "Rotate = transpose + reverse", k: "Rotate", x: "Swapping `g[r][c]` with `g[c][r]` flips the grid over its diagonal. Reversing each row then gives a clockwise quarter turn, with no second grid.", hl: [13, 14, 15, 16, 17, 18, 19], s: [{ t: "grid", g: [[1, 2], [3, 4]], lab: "start" }, { t: "grid", g: [[1, 3], [2, 4]], lab: "transposed", c: { "0,1": "hi", "1,0": "hi" } }, { t: "grid", g: [[3, 1], [4, 2]], lab: "rows reversed", c: { "0,0": "ok", "0,1": "ok", "1,0": "ok", "1,1": "ok" } }] },
  { t: "Mark with the first row and column", k: "Mark", x: "\"If a cell is 0, zero its whole row and column\" in O(1) space: record each zero in the **first cell of its row and column**, then apply the marks in a second pass. Two booleans remember whether the first row and column themselves need clearing.", s: { t: "grid", g: [[1, 0, 1], [0, 0, 1], [1, 0, 1]], c: { "0,1": "hi", "1,0": "hi", "1,1": "bad" }, lab: "zero at (1,1) marks (0,1) and (1,0)" } },
]);
G("algo", "Arrays & Strings", "palindrome-centers", "Palindromes from the centre", "Every palindrome grows outward from a middle: try all 2n − 1 of them.", { mins: 6, level: "Intermediate",
  learn: ["Two pointers inward to test one string", "Expanding outward from each centre", "Odd and even centres", "Counting palindromic substrings"],
  q: [["Why 2n − 1 centres?", "n single letters (odd lengths) plus n − 1 gaps between letters (even lengths)."], ["How do you allow deleting at most one character?", "Go inward; at the first mismatch test both `s[l+1..r]` and `s[l..r−1]` as plain palindromes."]],
  pr: ["valid-palindrome", "valid-palindrome-ii", "longest-palindromic-substring", "palindromic-substrings"],
  code: `
def longest_palindrome(s):
    best = ""
    for mid in range(len(s)):
        for l, r in ((mid, mid), (mid, mid + 1)):    # odd, even
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l -= 1
                r += 1
            if r - l - 1 > len(best):
                best = s[l + 1:r]
    return best

print(longest_palindrome("abacdd"))   # aba` }, [
  { t: "Checking one string", k: "Inward", x: "To test whether a string is a palindrome, put pointers at both ends and walk inward while the letters match.", s: { t: "arr", a: ["r", "a", "c", "e", "c", "a", "r"], ok: [0, 6], p: { l: 0, r: 6 } } },
  { t: "Finding the longest inside a string", k: "Problem", x: "Testing every substring that way is O(n³). Turn it around: pick a **centre** and grow outward while the two sides match.", hl: [3, 5, 6, 7], s: { t: "arr", a: ["a", "b", "a", "c", "d", "d"], hi: [1], ok: [0, 2], p: { l: 0, r: 2 }, say: "centre b → aba" } },
  { t: "Even lengths", k: "Detail", x: "`dd` has no middle letter: its centre is the gap between two letters. So each index starts two expansions: `(mid, mid)` and `(mid, mid + 1)`.", hl: [4], n: ["warn", "Forgetting the even centre is the classic bug: \"abba\" returns \"a\"."], s: { t: "arr", a: ["a", "b", "a", "c", "d", "d"], ok: [4, 5], p: { l: 4, r: 5 }, say: "centre between d and d" } },
  { t: "Recap", k: "Recap", x: "Each expansion that succeeds is one palindromic substring, so counting them is the same loop with a counter. O(n²) time, O(1) space; Manacher's algorithm reaches O(n) but is rarely expected.", st: [["Time", "O(n²)"], ["Extra space", "O(1)", "ok"]], s: { t: "arr", a: ["a", "b", "a", "c", "d", "d"], ok: [0, 1, 2] } },
]);
G("algo", "Arrays & Strings", "frequency-counting", "Frequency counting", "Count letters once, then compare counts instead of strings.", { mins: 6, level: "Beginner",
  learn: ["Counter and the 26-slot list", "A canonical key for grouping anagrams", "Bucket by count for top-k frequent", "A sliding count for anagrams inside a string"],
  q: [["Sorted letters or a count tuple as the key?", "Sorted is O(k log k) per word and simple. A 26-count tuple is O(k) and better for long words."], ["How does bucket-by-count avoid sorting?", "A count is at most n, so index a list of n + 1 buckets by count and read it from the top."]],
  pr: ["valid-anagram", "group-anagrams", "find-all-anagrams-in-a-string", "permutation-in-string", "longest-palindrome"],
  code: `
from collections import Counter, defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for w in words:
        key = [0] * 26
        for ch in w:
            key[ord(ch) - ord("a")] += 1
        groups[tuple(key)].append(w)
    return list(groups.values())

def top_k(nums, k):
    buckets = [[] for _ in range(len(nums) + 1)]
    for v, c in Counter(nums).items():
        buckets[c].append(v)
    out = [v for b in reversed(buckets) for v in b]
    return out[:k]

print(group_anagrams(["eat", "tea", "tan", "ate", "nat"]))   # [['eat', 'tea', 'ate'], ['tan', 'nat']]
print(top_k([1, 1, 1, 2, 2, 3], 2))                          # [1, 2]` }, [
  { t: "Same letters, different order", k: "Problem", x: "`eat`, `tea` and `ate` are anagrams. Comparing every pair of words is O(n²). Give each word a **key** that is identical for all its anagrams and group by key.", s: { t: "hash", b: [["eat", "tea", "ate"], ["tan", "nat"]], lab: "groups", say: "same key → same group" } },
  { t: "The key is the counts", k: "Key", x: "Count each letter into 26 slots and use the tuple as the dict key. Order of letters no longer matters.", hl: [5, 6, 7, 8, 9], s: { t: "grid", g: [[1, 1, 1], [1, 1, 1]], cl: ["a", "e", "t"], rl: ["eat", "tea"], c: { "0,0": "ok", "0,1": "ok", "0,2": "ok", "1,0": "ok", "1,1": "ok", "1,2": "ok" }, say: "equal counts" } },
  { t: "Bucket by count", k: "Top k", x: "For the k most frequent values, count them, then drop each value into the bucket numbered by its count. Reading buckets from the highest gives the order with no sort.", hl: [12, 13, 14, 15, 16, 17], s: { t: "hash", b: [[], ["3"], ["2"], ["1"]], hi: [3], lab: "bucket index = how many times", say: "read from the bottom" }, st: [["Time", "O(n)", "ok"]] },
  { t: "Counts that slide", k: "Window", x: "\"Find all anagrams of p inside s\": slide a window of length `len(p)`, adding one letter and removing one, and compare counts. Track how many of the 26 slots match to make each step O(1).", s: { t: "arr", a: ["c", "b", "a", "e", "b", "a", "b"], win: [0, 2], ok: [0, 1, 2], tag: "p = abc" } },
]);
G("algo", "Arrays & Strings", "rolling-hash", "Rolling hash", "Compare a whole window with one number, and update that number in O(1) as the window slides.", { mins: 7, level: "Advanced",
  learn: ["A string as a number in base B", "Sliding: drop the left digit, shift, add the right", "Collisions and why to verify", "Uses: search, repeated substrings"],
  q: [["Why take everything modulo a large prime?", "To keep the numbers small and fixed-size; a prime spreads the hashes evenly."], ["Equal hashes: are the strings equal?", "Probably, not certainly. Compare the actual text on a hit (or use two different moduli)."]],
  pr: ["find-the-index-of-the-first-occurrence-in-a-string", "repeated-dna-sequences"],
  code: `
def find(text, pat, B=256, M=1_000_000_007):
    n, m = len(text), len(pat)
    if m > n:
        return -1
    top = pow(B, m - 1, M)                 # weight of the leftmost letter
    hp = ht = 0
    for i in range(m):
        hp = (hp * B + ord(pat[i])) % M
        ht = (ht * B + ord(text[i])) % M
    for i in range(n - m + 1):
        if hp == ht and text[i:i + m] == pat:     # verify on a hit
            return i
        if i + m < n:
            ht = ((ht - ord(text[i]) * top) * B + ord(text[i + m])) % M
    return -1

print(find("abracadabra", "cad"))   # 4` }, [
  { t: "Comparing windows is slow", k: "Problem", x: "Checking the pattern at every position compares up to m letters each time: O(n · m). If every window had a single number as a fingerprint, each comparison would be O(1).", s: { t: "arr", a: ["a", "b", "r", "a", "c", "a", "d"], win: [0, 2], tag: "pattern cad" } },
  { t: "A window as a number", k: "Hash", x: "Read the letters as digits in base B. With base 10 and a=1, b=2, r=18 the idea is the same as reading \"123\" as one hundred and twenty-three: `h = (h × B + letter) % M`.", hl: [5, 6, 7, 8, 9], s: { t: "grid", g: [["a", "b", "r"], ["× B²", "× B", "× 1"]], rl: ["letter", "weight"], say: "hash = a·B² + b·B + r" } },
  { t: "Roll it", k: "Slide", x: "To move one step right: subtract the left letter times its weight, multiply by B, add the new letter. Three operations, whatever the window length.", hl: [13, 14], n: ["key", "Remove the leading digit, shift left, append a digit: 123 → 23 → 230 → 234."], s: { t: "arr", a: ["a", "b", "r", "a", "c", "a", "d"], win: [1, 3], bad: [0], hi: [3], say: "drop a · add a" } },
  { t: "Verify on a hit", k: "Collisions", x: "Different windows can share a hash. When hashes match, compare the real letters. With a large prime modulus false hits are rare, so the expected cost stays O(n + m).", hl: [11, 12], s: { t: "arr", a: ["a", "b", "r", "a", "c", "a", "d"], win: [4, 6], ok: [4, 5, 6], say: "hash equal · text equal · index 4" }, st: [["Expected", "O(n + m)", "ok"], ["Worst case", "O(n · m)"]] },
  { t: "Recap", k: "Recap", x: "Rolling hashes shine when there are **many windows to compare with each other**: repeated substrings of length L (store hashes in a set), longest duplicate substring (binary search on L), comparing many patterns of equal length.", s: { t: "hash", b: [["AAAAACCCCC"], ["CCCCCAAAAA"]], lab: "set of hashes of every length-10 window" } },
]);
G("algo", "Arrays & Strings", "z-algorithm", "Z-algorithm", "For every position, how much of the string's own beginning repeats there, all in O(n).", { mins: 7, level: "Advanced",
  learn: ["What z[i] means", "Reusing the rightmost matched box", "Pattern search with pattern + separator + text"],
  q: [["How do you search for a pattern with Z?", "Build `pattern + '$' + text`; every index with `z[i] == len(pattern)` is a match."], ["Why is it linear?", "The right edge `r` of the box only moves forward, and every successful comparison moves it."]],
  pr: ["find-the-index-of-the-first-occurrence-in-a-string"],
  code: `
def z_array(s):
    n = len(s)
    z = [0] * n
    l = r = 0                       # rightmost matched box is s[l:r]
    for i in range(1, n):
        if i < r:
            z[i] = min(r - i, z[i - l])     # copy from the mirror
        while i + z[i] < n and s[z[i]] == s[i + z[i]]:
            z[i] += 1                       # extend by comparing
        if i + z[i] > r:
            l, r = i, i + z[i]
    return z

print(z_array("aabxaab"))                     # [0, 1, 0, 0, 3, 1, 0]
z = z_array("ab$xabab")
print([i - 3 for i, v in enumerate(z) if v == 2])   # [1, 3]` }, [
  { t: "What z[i] says", k: "Definition", x: "`z[i]` is the length of the longest piece starting at `i` that equals the **start of the string**. In `aabxaab`, position 4 starts `aab`, which matches the first three letters: `z[4] = 3`.", s: [{ t: "arr", a: ["a", "a", "b", "x", "a", "a", "b"], ok: [0, 1, 2], hi: [4, 5, 6] }, { t: "arr", a: [0, 1, 0, 0, 3, 1, 0], lab: "z", hi: [4] }] },
  { t: "Remember the last box", k: "Idea", x: "After matching `s[4:7]` with `s[0:3]`, we know that part of the string is a copy of the beginning. For position 5 inside that box, the answer is already known from its **mirror**, position 1.", hl: [4, 5, 6, 7], n: ["key", "Inside the box, z[i] starts from z[i − l], capped at the box edge."], s: [{ t: "arr", a: ["a", "a", "b", "x", "a", "a", "b"], win: [4, 6], hi: [5], ok: [1], p: { l: 4, i: 5 } }, { t: "arr", a: [0, 1, 0, 0, 3, 1, 0], lab: "z", hi: [5], ok: [1], say: "z[5] starts at z[1] = 1" }] },
  { t: "Extend past the box", k: "Step", x: "Only when the copied value reaches the edge of the box do we compare more letters, and every such comparison pushes the box's right edge forward. That is why the total work is O(n).", hl: [8, 9, 10, 11], st: [["Time", "O(n)", "ok"], ["Space", "O(n)"]], s: { t: "arr", a: ["a", "a", "b", "x", "a", "a", "b"], win: [4, 6] } },
  { t: "Searching with it", k: "Use", x: "Glue `pattern + \"$\" + text`. Wherever `z[i]` equals the pattern length, the pattern occurs in the text. The separator stops matches from running across the join.", hl: [15, 16], s: [{ t: "arr", a: ["a", "b", "$", "x", "a", "b", "a", "b"], ok: [0, 1], hi: [4, 5, 6, 7] }, { t: "arr", a: [0, 0, 0, 0, 2, 0, 2, 0], lab: "z", ok: [4, 6], say: "matches at text index 1 and 3" }] },
]);
