/* Binary search family: one summary lesson plus four fully worked problems. */
G("algo", "Sorting & Searching", "binary-search-variants", "Binary search: six variants, one loop", "Exact match, leftmost, rightmost, rotated, search the answer, peak: how to tell them apart and write each one.", { mins: 9, level: "Intermediate",
  learn: ["The four clues that say \"binary search\"", "The two loop shapes and why you never mix them", "Leftmost and rightmost as \"first yes\" questions", "Rotated, search-the-answer and peak as the same loop", "The traps: endless loops and off-by-one"],
  q: [["Which loop shape finds an exact match, and which finds a boundary?", "Exact match: `hi = len(a) - 1`, `while lo <= hi`, return on a hit. Boundary: `hi = len(a)` (or the largest answer), `while lo < hi`, `hi = mid` on a yes, return `lo`."], ["How many times does 8 occur in a sorted list?", "First index with value > 8 minus first index with value ≥ 8. For `[5, 7, 7, 8, 8, 10]` that is 5 − 3 = 2."], ["Why can `lo = mid` loop forever?", "With two cells left, `mid` equals `lo`, so `lo = mid` changes nothing. Always move `lo` to `mid + 1`."], ["The list is not sorted. Can binary search still apply?", "Yes, if a yes/no test flips exactly once across the range: no, no, no, yes, yes. Peak finding and search-the-answer both rely on that."], ["About how many steps for a billion items?", "About 30, because 2³⁰ is about a billion. A million items takes about 20."]],
  pr: ["binary-search", "search-insert-position", "find-first-and-last-position-of-element-in-sorted-array", "find-minimum-in-rotated-sorted-array", "koko-eating-bananas", "find-peak-element"],
  code: `
def exact(a, x):                       # shape A: closed range, stop on a hit
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x: return mid
        if a[mid] < x: lo = mid + 1
        else: hi = mid - 1
    return -1

def first_yes(lo, hi, ok):             # shape B: first position where ok flips to True
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid): hi = mid           # mid may be the answer: keep it
        else: lo = mid + 1             # mid is a no: drop it
    return lo

a = [5, 7, 7, 8, 8, 10]
print(exact(a, 8))                                          # 4
print(first_yes(0, len(a), lambda i: a[i] >= 8))            # 3
print(first_yes(0, len(a), lambda i: a[i] > 8) - 1)         # 4
r = [15, 18, 22, 3, 7, 11]
print(first_yes(0, len(r) - 1, lambda i: r[i] <= r[-1]))    # 3
piles = [3, 6, 7, 11]
print(first_yes(1, max(piles), lambda k: sum((p + k - 1) // k for p in piles) <= 8))   # 4
m = [1, 3, 7, 8, 6, 2]
print(first_yes(0, len(m) - 1, lambda i: m[i] > m[i + 1]))  # 3` }, [
  { t: "When to reach for it", k: "Clues", x: "Four clues point to binary search. The input is **sorted** (or sorted then rotated). The question asks for the **first, last, smallest or largest** thing that works. A **yes/no test flips once** as you move along. Or `n` is so large (10⁵ to 10⁹) that looking at everything is too slow.", n: ["key", "Binary search does not need sorted values. It needs a test that is \"no\" up to some point and \"yes\" from there on."], s: { t: "grid", g: [["sorted or rotated-sorted input"], ["asks for first / last / smallest / largest"], ["a yes/no test that flips once"], ["n up to 10⁹: O(n) is too slow"]], rl: ["1", "2", "3", "4"], c: { "2,0": "hi" }, lab: "any one of these is a clue" }, st: [["1,000,000 items", "about 20 steps", "ok"], ["1,000,000,000 items", "about 30 steps", "ok"]] },
  { t: "Two loop shapes", k: "Shapes", x: "Every variant is one of two loops. **Shape A** searches a closed range and returns the moment it hits the target. **Shape B** never returns early: it squeezes `lo` and `hi` together onto the first position where the answer is yes. Pick one shape and use all of its parts.", n: ["warn", "Mixing them is the classic bug: `lo <= hi` with `hi = mid` never ends, and `lo < hi` with `hi = len(a) - 1` can skip the last cell."], hl: [2, 3, 12, 14, 15], s: { t: "grid", g: [["len(a) − 1", "lo <= hi", "return mid on a hit", "mid − 1"], ["len(a) or largest answer", "lo < hi", "return lo at the end", "mid"]], rl: ["A · exact", "B · boundary"], cl: ["hi starts at", "loop while", "answer", "on \"go left\", hi ="], c: { "0,1": "hi", "1,1": "ok" } } },
  { t: "1 · Exact match", k: "Variant", x: "Find where 8 is. `mid = 2` holds 7, which is too small, so everything up to `mid` is dropped: `lo = 3`. The next `mid = 4` holds 8: return 4. If `lo` passes `hi`, the target is absent: return −1.", hl: [2, 3, 4, 5, 6, 7], s: { t: "arr", a: [5, 7, 7, 8, 8, 10], win: [3, 5], ok: [4], bad: [0, 1, 2], p: { lo: 3, mid: 4, hi: 5 }, say: "a[4] = 8 · found" }, st: [["Returns", "index or −1"]] },
  { t: "2 and 3 · Leftmost and rightmost", k: "Variant", x: "With repeats, \"any 8\" is not enough. Ask a yes/no question of every index: **is `a[i] >= 8`?** The answers read no, no, no, yes, yes, yes, and the first yes (index 3) is the leftmost 8. For the rightmost, flip the test to `a[i] > 8`, find the first yes (index 5) and **step back one**: index 4.", n: ["key", "Leftmost = first index with value ≥ target. Rightmost = (first index with value > target) − 1. Their difference is how many times the target occurs."], hl: [11, 12, 13, 14, 15, 19, 20], s: [{ t: "arr", a: [5, 7, 7, 8, 8, 10], ok: [3, 4], lab: "a", p: { first: 3, last: 4 } }, { t: "grid", g: [["no", "no", "no", "yes", "yes", "yes"], ["no", "no", "no", "no", "no", "yes"]], rl: ["a[i] >= 8", "a[i] > 8"], c: { "0,3": "ok", "1,5": "hi" }, say: "first yes: 3 · first yes: 5, minus 1 = 4" }] },
  { t: "4 · Rotated: trust the sorted half", k: "Variant", x: "A sorted list cut and swapped has two rising runs. Compare `a[mid]` with the **right end**. If `a[mid]` is bigger, `mid` sits in the high run and the smallest value is to its right. Otherwise `mid` is in the low run and the smallest is at `mid` or to its left. That is again a test that flips once: `a[i] <= a[-1]`.", hl: [21, 22], s: [{ t: "bars", a: [15, 18, 22, 3, 7, 11], bad: [0, 1, 2], ok: [3], hi: [4, 5], lab: "high run, then low run", say: "smallest = where the low run starts" }, { t: "grid", g: [["no", "no", "no", "yes", "yes", "yes"]], rl: ["a[i] <= 11"], c: { "0,3": "ok" } }] },
  { t: "5 · Search the answer", k: "Variant", x: "Sometimes there is no list to search. \"Smallest speed that finishes in 8 hours\": the candidates are the speeds 1 to 11. Slow speeds fail, and once a speed works every faster one works too. Binary search the **speeds** with a function `works(speed)` as the test.", n: ["key", "Search the speed or size, not the list. `lo` = smallest possible answer, `hi` = largest possible answer."], hl: [23, 24], s: { t: "grid", g: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ["no", "no", "no", "yes", "yes", "yes", "yes", "yes", "yes", "yes", "yes"]], rl: ["speed", "works?"], c: { "0,3": "ok", "1,3": "ok" }, say: "first yes = 4" } },
  { t: "6 · Peak: follow the uphill side", k: "Variant", x: "Nothing is sorted here, but compare `a[mid]` with its right neighbour. If the list is still **rising** at `mid`, a peak lies to the right. If it is **falling**, the peak is `mid` or to its left. The test `a[i] > a[i + 1]` flips once on a mountain.", hl: [25, 26], s: { t: "bars", a: [1, 3, 7, 8, 6, 2], ok: [3], hi: [2], lab: "rising at index 2: go right", say: "peak at index 3" } },
  { t: "The traps", k: "Bugs", x: "**Endless loop:** `lo = mid` instead of `lo = mid + 1`. With two cells left, `mid` equals `lo` and nothing moves. **Lost answer:** `hi = mid - 1` in shape B throws away a `mid` that might be the answer. **Overflow:** Python integers never overflow, but in Java or C++ write `mid = lo + (hi - lo) / 2`.", n: ["warn", "Test every binary search on a list of length 1 and length 2 before you trust it."], hl: [13, 14], s: { t: "arr", a: [7, 8], win: [0, 1], bad: [0], p: { lo: 0, mid: 0, hi: 1 }, say: "lo = mid leaves lo at 0 for ever" } },
  { t: "Six variants in one breath", k: "Recap", x: "**Exact:** `lo <= hi`, return on a hit. **Leftmost:** `hi = mid`, find the first yes. **Rightmost:** flip the test, then step back one. **Rotated:** trust the sorted half. **Search the answer:** search the speed or size, not the list. **Peak:** follow the uphill side. In Python, `bisect_left` and `bisect_right` are the leftmost and \"first greater\" searches ready-made.", n: ["say", "\"The check flips from no to yes exactly once, so I can binary search for the first yes: `hi = mid` when it works, `lo = mid + 1` when it does not, and return `lo`.\""], s: { t: "grid", g: [["find the target", "a[mid] == x, closed range", "index or −1"], ["first value ≥ x", "a[mid] < x → go right", "first acceptable index"], ["last value = x", "a[mid] <= x → go right, then − 1", "last index"], ["sorted, then rotated", "compare a[mid] with a[hi]", "index or smallest"], ["smallest value that works", "works(mid) flips once", "smallest feasible answer"], ["a peak, unsorted", "a[mid] < a[mid + 1] → go right", "peak index"]], rl: ["exact", "leftmost", "rightmost", "rotated", "answer", "peak"], cl: ["spot it when", "test at mid", "returns"], c: { "0,0": "hi", "1,0": "hi", "2,0": "hi", "3,0": "hi", "4,0": "hi", "5,0": "hi" } }, st: [["Time", "O(log n)", "ok"], ["Space", "O(1)", "ok"]] },
]);

G("algo", "Sorting & Searching", "first-last-two-searches", "Worked: first and last position", "Two binary searches, one for each edge: on a match, save it and keep going.", { mins: 7, level: "Intermediate",
  learn: ["Why one matching index is not enough", "Match, save, keep searching towards an edge", "One helper with a direction flag", "Why two searches are still O(log n)"],
  q: [["What are the three outcomes at `mid`, and what does each do?", "Too small: `lo = mid + 1`. Too big: `hi = mid - 1`. Equal: save `mid`, then move towards the edge you want."], ["Trace `[5, 7, 7, 8, 8, 10]` with target 6.", "mid 2 (7, too big) → hi = 1; mid 0 (5, too small) → lo = 1; mid 1 (7, too big) → hi = 0. The range is empty and nothing was saved: `[-1, -1]`."], ["Every element equals the target. What comes back?", "`[0, n - 1]`. For `[8, 8, 8]` the answer is `[0, 2]`."], ["Why is running two searches not O(log² n)?", "They run one after the other, not one inside the other: log n + log n is still O(log n)."]],
  pr: ["find-first-and-last-position-of-element-in-sorted-array", "search-insert-position", "binary-search"],
  code: `
def search_range(nums, target):
    def edge(go_left):
        lo, hi = 0, len(nums) - 1
        found = -1
        while lo <= hi:
            mid = (lo + hi) // 2
            if nums[mid] < target:
                lo = mid + 1
            elif nums[mid] > target:
                hi = mid - 1
            else:
                found = mid              # a match: remember it
                if go_left:
                    hi = mid - 1         # is there an earlier one?
                else:
                    lo = mid + 1         # is there a later one?
        return found
    return [edge(True), edge(False)]

print(search_range([5, 7, 7, 8, 8, 10], 8))   # [3, 4]
print(search_range([5, 7, 7, 8, 8, 10], 6))   # [-1, -1]
print(search_range([8, 8, 8], 8))             # [0, 2]` }, [
  { t: "The question", k: "Problem", x: "A sorted list may hold repeats. Return the index of the **first** and the **last** occurrence of the target, or `[-1, -1]` if it is absent, in O(log n). For `[5, 7, 7, 8, 8, 10]` and target 8 the answer is `[3, 4]`.", s: { t: "arr", a: [5, 7, 7, 8, 8, 10], ok: [3, 4], win: [3, 4], tag: "target = 8", say: "want [3, 4]" } },
  { t: "Why not scan", k: "Cost", x: "Walking left to right finds both edges but may look at all `n` items. The words \"sorted\" and \"O(log n)\" together mean binary search. An ordinary binary search stops at **any** 8, though, and that might be the first, the last or one in the middle.", s: { t: "arr", a: [5, 7, 7, 8, 8, 10], hi: [4], p: { mid: 4 }, say: "a hit · but which 8 is it?" }, st: [["Scan", "O(n)", "bad"], ["Two binary searches", "O(log n)", "ok"]] },
  { t: "A match is only a candidate", k: "Idea", x: "Change one thing: when `nums[mid]` equals the target, **do not return**. Save `mid` as the best answer so far, then keep searching on the side where a better one could be: left for the first position, right for the last.", n: ["key", "Match → save → push towards the edge."], hl: [11, 12, 13, 14, 15, 16], s: { t: "grid", g: [["search right", "lo = mid + 1"], ["search left", "hi = mid − 1"], ["save mid, then go towards the edge", "hi = mid − 1  or  lo = mid + 1"]], rl: ["too small", "too big", "equal"], c: { "2,0": "ok", "2,1": "ok" } } },
  { t: "Finding the first 8", k: "Trace", x: "`mid = 2` holds 7: too small, `lo = 3`. `mid = 4` holds 8: save 4 and look left, `hi = 3`. `mid = 3` holds 8: save 3 and look left, `hi = 2`. Now `lo > hi`, so the search ends with 3 saved.", hl: [5, 6, 12, 13, 14], s: { t: "arr", a: [5, 7, 7, 8, 8, 10], bad: [0, 1, 2], hi: [4], ok: [3], p: { mid: 3 }, say: "saved 4, then 3 · first = 3" }, st: [["found", "3", "ok"]] },
  { t: "Finding the last 8", k: "Trace", x: "Same loop, opposite move on a match. `mid = 2`: too small, `lo = 3`. `mid = 4` holds 8: save 4 and look right, `lo = 5`. `mid = 5` holds 10: too big, `hi = 4`. The range is empty with 4 saved.", hl: [12, 15, 16], s: { t: "arr", a: [5, 7, 7, 8, 8, 10], bad: [5], ok: [4], hi: [3], p: { mid: 4 }, say: "saved 4 · nothing later · last = 4" }, st: [["found", "4", "ok"]] },
  { t: "One helper, two calls", k: "Code", x: "Both searches share every line except the move after a match, so one helper takes a flag. If the target is never matched, `found` stays −1 and both calls return −1 with no special case.", n: ["warn", "The two searches run one after the other, so the cost is 2 · log n, which is still O(log n)."], hl: [2, 4, 18], s: { t: "grid", g: [["edge(True)", "3"], ["edge(False)", "4"]], rl: ["first", "last"], c: { "0,1": "ok", "1,1": "ok" }, say: "[3, 4]" } },
  { t: "Recap", k: "Recap", x: "Sorted input means binary search is valid. On a match, save the index. Move left for the first position, right for the last. Search twice and return both. This is the same answer the leftmost and rightmost bounds give; use whichever you can write without hesitating.", n: ["say", "\"I will binary search twice. On a match I record the index and keep going, left for the first occurrence and right for the last, so each search is O(log n) with O(1) space.\""], s: { t: "arr", a: [5, 7, 7, 8, 8, 10], ok: [3, 4], p: { first: 3, last: 4 } }, st: [["Time", "O(log n)", "ok"], ["Space", "O(1)", "ok"]] },
]);

G("algo", "Sorting & Searching", "koko-speed", "Worked: Koko eating bananas", "Binary search the speed, not the piles: find the first speed that finishes in time.", { mins: 8, level: "Intermediate",
  learn: ["Seeing that the answer, not the list, is what you search", "Turning one speed into hours with a rounded-up division", "Why faster never takes longer (the single flip)", "Choosing lo and hi for the answer range", "Why a speed that works must be kept"],
  q: [["How many hours does a pile of `p` take at speed `k`?", "`p / k` rounded up, because a leftover part still uses a whole hour."], ["Write that rounding up with whole-number arithmetic only.", "`(p + k - 1) // k`. It avoids floats, which can be wrong for very large numbers."], ["Why is `max(piles)` a safe upper end?", "At that speed every pile takes exactly one hour, and going faster cannot help because she eats from one pile per hour."], ["At speed 3, how many hours for `[3, 6, 7, 11]`?", "1 + 2 + 3 + 4 = 10, which is more than 8: too slow."], ["The total hours equal `h` exactly. Which way does the search move?", "It counts as working, so `hi = mid`: keep it and look for something slower."]],
  pr: ["koko-eating-bananas", "capacity-to-ship-packages-within-d-days", "split-array-largest-sum"],
  code: `
def min_eating_speed(piles, h):
    def hours(k):                        # time needed at speed k
        return sum((p + k - 1) // k for p in piles)
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if hours(mid) <= h:
            hi = mid                     # fast enough: keep it, try slower
        else:
            lo = mid + 1                 # too slow: drop it
    return lo

print(min_eating_speed([3, 6, 7, 11], 8))     # 4
print(min_eating_speed([30, 11, 23, 4, 20], 5))   # 30` }, [
  { t: "The question", k: "Problem", x: "There are piles of bananas. Koko picks one speed `k` bananas per hour. Each hour she eats from **one** pile; if it has fewer than `k` left she finishes it and waits. She has `h` hours. Find the **smallest whole speed** that finishes every pile. Here: piles `[3, 6, 7, 11]`, `h = 8`.", s: { t: "bars", a: [3, 6, 7, 11], lab: "piles", say: "8 hours · slowest speed that works?" } },
  { t: "Search the speed, not the piles", k: "Idea", x: "The piles are not sorted and we are not looking for a position in them. The thing we are choosing is the **speed**, and the candidates are 1, 2, 3 … up to the biggest pile. We want the first candidate that passes a time test.", n: ["key", "\"Smallest value that still works\" is the clue for searching the answer range."], s: { t: "arr", a: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], lab: "candidate speeds", p: { lo: 0, hi: 10 } } },
  { t: "One speed → hours", k: "Test", x: "A pile of `p` at speed `k` takes `p / k` hours **rounded up**: a leftover still costs a whole hour. In whole-number arithmetic that is `(p + k - 1) // k`. At speed 4: 1 + 2 + 2 + 3 = 8 hours, which fits in 8.", hl: [2, 3], s: { t: "grid", g: [[3, 6, 7, 11], [1, 2, 2, 3]], rl: ["pile", "hours at k = 4"], c: { "1,0": "ok", "1,1": "ok", "1,2": "ok", "1,3": "ok" }, say: "1 + 2 + 2 + 3 = 8 ≤ 8 · works" }, st: [["hours(4)", "8", "ok"], ["hours(3)", "10", "bad"]] },
  { t: "Faster never takes longer", k: "Why it works", x: "Raising the speed cannot add hours to any pile. So the speeds split cleanly: every speed below some point is **too slow**, and every speed from that point on **works**. One flip means binary search can find it.", s: { t: "grid", g: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [27, 15, 10, 8, 8, 6, 5, 5, 5, 5, 4], ["no", "no", "no", "yes", "yes", "yes", "yes", "yes", "yes", "yes", "yes"]], rl: ["speed", "hours", "≤ 8?"], c: { "0,3": "ok", "1,3": "ok", "2,3": "ok" }, say: "the first yes is the answer" } },
  { t: "Set the range and the moves", k: "Plan", x: "`lo = 1` is the slowest possible speed. `hi = max(piles) = 11` always works, because every pile then takes one hour. If `mid` works, it might be the answer, so keep it: `hi = mid`. If it is too slow, drop it: `lo = mid + 1`.", n: ["warn", "Writing `hi = mid - 1` here throws away a speed that might be the smallest one that works."], hl: [4, 5, 6, 7, 8, 9, 10], s: { t: "arr", a: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], win: [0, 10], hi: [5], p: { lo: 0, mid: 5, hi: 10 }, say: "mid = 6 · 6 hours ≤ 8 · works" } },
  { t: "Dry run", k: "Trace", x: "Speed 6 needs 6 hours: works, `hi = 6`. Speed 3 needs 10: too slow, `lo = 4`. Speed 5 needs 8: works, `hi = 5`. Speed 4 needs 8: works, `hi = 4`. Now `lo == hi == 4`.", hl: [5, 6, 7, 8, 10, 11], s: { t: "grid", g: [[1, 11, 6, 6, "works → hi = 6"], [1, 6, 3, 10, "too slow → lo = 4"], [4, 6, 5, 8, "works → hi = 5"], [4, 5, 4, 8, "works → hi = 4"]], cl: ["lo", "hi", "mid", "hours", "move"], rl: ["1", "2", "3", "4"], c: { "1,3": "bad", "3,2": "ok" }, say: "lo = hi = 4" }, st: [["Answer", "4", "ok"]] },
  { t: "Recap", k: "Recap", x: "Set the range (1 to the largest pile). Count the hours for a guess. Test it against `h`. Works: go left and keep it. Too slow: go right. Return the first speed that works. The same shape solves \"smallest ship capacity\", \"smallest largest part when splitting\", and any \"minimum X such that …\" question.", n: ["say", "\"If a speed works, every faster speed works too, so I can binary search the speed. The check is O(n), so the total is O(n log m) where m is the largest pile.\""], s: { t: "bars", a: [1, 2, 2, 3], ok: [0, 1, 2, 3], lab: "hours per pile at speed 4", say: "8 hours · exactly on time" }, st: [["Time", "O(n log m)", "ok"], ["Space", "O(1)", "ok"]] },
]);

G("algo", "Sorting & Searching", "rotated-minimum", "Worked: minimum of a rotated array", "A sorted list with its front moved to the back: find where the low run starts.", { mins: 7, level: "Intermediate",
  learn: ["Rotation leaves two sorted runs", "Keeping the answer inside lo..hi", "Why you compare with the right end, not the left", "Why the else branch keeps mid", "Stopping when one index is left"],
  q: [["What are the starting values of `lo` and `hi`?", "`0` and `len(nums) - 1`. The smallest value is always somewhere in that closed range."], ["For `[15, 18, 22, 3, 7, 11]`, what is the first comparison?", "`mid = 2`; `nums[2] = 22` is greater than `nums[5] = 11`, so the smallest is to the right: `lo = 3`."], ["Why `hi = mid` and not `hi = mid - 1`?", "When `nums[mid] <= nums[hi]`, `mid` itself may be the smallest value. Dropping it could lose the answer."], ["Why compare with the right end instead of the left?", "On a list that was not rotated at all, such as `[1, 2, 3]`, comparing with the left end says \"go right\" and walks away from the answer. The right-end test is correct for every rotation."], ["What does it cost?", "O(log n) time and O(1) space. It assumes a non-empty list with distinct values."]],
  pr: ["find-minimum-in-rotated-sorted-array", "search-in-rotated-sorted-array", "find-peak-element"],
  code: `
def find_min(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1                 # mid is in the high run
        else:
            hi = mid                     # mid may be the smallest: keep it
    return nums[lo]

print(find_min([15, 18, 22, 3, 7, 11]))   # 3
print(find_min([1, 2, 3]))                # 1
print(find_min([2, 1]))                   # 1` }, [
  { t: "The question", k: "Problem", x: "A list of different numbers was sorted, then a chunk was taken off the front and put on the back. Find the smallest number while looking at only about log n of them. `[15, 18, 22, 3, 7, 11]` was `[3, 7, 11, 15, 18, 22]` before the move, so the answer is 3.", s: { t: "arr", a: [15, 18, 22, 3, 7, 11], ok: [3], say: "smallest = 3" } },
  { t: "Two sorted runs", k: "Idea", x: "Rotation leaves a **high run** followed by a **low run**, each still sorted. The smallest value is the first item of the low run, so the job is to find the border between them.", n: ["key", "The list is not sorted as a whole, but the border between the runs can be found by halving."], s: { t: "bars", a: [15, 18, 22, 3, 7, 11], bad: [0, 1, 2], ok: [3, 4, 5], lab: "high run · low run", say: "the border is the answer" } },
  { t: "Keep the answer in range", k: "Invariant", x: "Start with `lo = 0` and `hi = n − 1`. The promise is that the smallest value is always inside `lo..hi`. Never drop a region unless a comparison proves the smallest cannot be in it.", hl: [2], s: { t: "arr", a: [15, 18, 22, 3, 7, 11], win: [0, 5], p: { lo: 0, hi: 5 }, say: "smallest is in lo..hi" } },
  { t: "Compare mid with the right end", k: "Rule", x: "If `nums[mid] > nums[hi]`, `mid` is in the high run, so the border is strictly to its right: `lo = mid + 1`. Otherwise `mid` is in the low run and may itself be the smallest: `hi = mid`.", n: ["warn", "Use the right end. On an unrotated list such as `[1, 2, 3]`, comparing with the left end sends you the wrong way."], hl: [4, 5, 6, 7, 8], s: { t: "arr", a: [15, 18, 22, 3, 7, 11], win: [0, 5], bad: [2], hi: [5], p: { lo: 0, mid: 2, hi: 5 }, say: "22 > 11 · border is to the right" } },
  { t: "Dry run", k: "Trace", x: "`[0, 5]`: mid 2, 22 > 11, so `lo = 3`. `[3, 5]`: mid 4, 7 < 11, so `hi = 4`. `[3, 4]`: mid 3, 3 < 7, so `hi = 3`. Six candidates become three, then two, then one.", hl: [3, 4, 5, 6, 8], s: { t: "grid", g: [[0, 5, 2, "22 > 11", "lo = 3"], [3, 5, 4, "7 < 11", "hi = 4"], [3, 4, 3, "3 < 7", "hi = 3"]], cl: ["lo", "hi", "mid", "compare", "move"], rl: ["1", "2", "3"], c: { "2,4": "ok" }, say: "[0,5] → [3,5] → [3,4] → [3,3]" } },
  { t: "Stop when they meet", k: "Finish", x: "When `lo == hi` one index is left, and by the promise it holds the smallest value. No further comparison is needed: return `nums[lo]`.", hl: [3, 9], s: { t: "arr", a: [15, 18, 22, 3, 7, 11], ok: [3], bad: [0, 1, 2, 4, 5], p: { "lo = hi": 3 }, say: "nums[3] = 3" }, st: [["Answer", "3", "ok"]] },
  { t: "Recap", k: "Recap", x: "Bracket the whole list. Compare `nums[mid]` with `nums[hi]`. Greater: `lo = mid + 1`. Otherwise: `hi = mid`. Stop when they meet and return `nums[lo]`. Returning `lo` instead gives the rotation point, which is the first step of some other problems.", n: ["say", "\"The smallest value is where the low run starts. If the middle is bigger than the right end, that border is to the right; otherwise it is at mid or to the left.\""], s: { t: "bars", a: [15, 18, 22, 3, 7, 11], ok: [3], lab: "the border", say: "O(log n)" }, st: [["Time", "O(log n)", "ok"], ["Space", "O(1)", "ok"]] },
]);

G("algo", "Sorting & Searching", "rotated-target", "Worked: search a rotated array", "Find a target in a rotated sorted list: find the sorted half, then ask if the target is inside it.", { mins: 8, level: "Intermediate",
  learn: ["Why both halves cannot be broken at once", "Telling which half is sorted", "Testing whether the target lies in the sorted half", "Tracing a hit and a miss", "Edge cases the loop already handles"],
  q: [["For `[6, 7, 9, 1, 2, 4]` and target 2, what are the first `lo`, `mid`, `hi`?", "0, 2, 5. `nums[2] = 9`; the left half `6..9` is sorted and 2 is not in it, so `lo = 3`. Then `mid = 4` holds 2: return 4."], ["Target 18 in `[15, 18, 22, 3, 7, 11]`: does the first sorted half contain it?", "Yes. The left half is sorted and 15 ≤ 18 < 22, so `hi = 1`. Then mid 0 (15), `lo = 1`, mid 1 holds 18: return 1."], ["Trace target 10 in `[15, 18, 22, 3, 7, 11]`.", "mid 2 (22): left sorted, 10 not in 15..22, `lo = 3`. mid 4 (7): left part 3..7 sorted, 10 not in it, `lo = 5`. mid 5 (11): not in range, `lo = 6`. The range is empty: return −1."], ["Why must the values be distinct?", "With repeats, `nums[lo] == nums[mid] == nums[hi]` can happen and you cannot tell which half is sorted. Then you can only shrink the range by one, and the worst case becomes O(n)."]],
  pr: ["search-in-rotated-sorted-array", "search-in-rotated-sorted-array-ii", "find-minimum-in-rotated-sorted-array"],
  code: `
def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:                  # left half is sorted
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1                       # target is inside it
            else:
                lo = mid + 1
        else:                                      # right half is sorted
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1                       # target is inside it
            else:
                hi = mid - 1
    return -1

nums = [15, 18, 22, 3, 7, 11]
print(search(nums, 7))                    # 4
print(search(nums, 18))                   # 1
print(search(nums, 10))                   # -1
print(search([6, 7, 9, 1, 2, 4], 2))      # 4
print(search([], 5), search([5], 5))      # -1 0` }, [
  { t: "The question", k: "Problem", x: "A list of distinct numbers was sorted and then rotated at an unknown point. Return the **index** of the target, or −1 if it is absent, in O(log n). For `[15, 18, 22, 3, 7, 11]` and target 7 the answer is 4.", s: { t: "arr", a: [15, 18, 22, 3, 7, 11], ok: [4], tag: "target = 7", say: "want index 4" }, st: [["Scan", "O(n)", "bad"], ["Required", "O(log n)", "ok"]] },
  { t: "One half is always sorted", k: "Idea", x: "The list has exactly one break. Wherever `mid` lands, the break is on one side of it, so the **other side is fully sorted**. Both halves cannot be broken at the same time.", n: ["key", "Find the half you can trust first. Only a sorted half lets you say for certain whether the target is inside it."], s: { t: "bars", a: [15, 18, 22, 3, 7, 11], ok: [0, 1, 2], bad: [3, 4, 5], hi: [2], lab: "mid = 2: left side rises all the way", say: "the break is on the right" } },
  { t: "Which half is sorted?", k: "Test", x: "Compare the left end with the middle. If `nums[lo] <= nums[mid]` the left half rises all the way, so it is sorted. Otherwise the break is in the left half and the right half is the sorted one.", hl: [7, 12], s: { t: "arr", a: [15, 18, 22, 3, 7, 11], win: [0, 2], ok: [0, 2], p: { lo: 0, mid: 2, hi: 5 }, say: "15 ≤ 22 · left half is sorted" } },
  { t: "Is the target inside it?", k: "Decide", x: "A sorted half covers a known range of values. Left half sorted: the target is inside when `nums[lo] <= target < nums[mid]`. If so, keep that half; if not, the target can only be in the other half. Check `nums[mid] == target` first, so `mid` itself is never needed again.", n: ["warn", "The ends count: `<=` on the outer end, `<` next to mid. Getting one of these wrong loses targets that sit at an end."], hl: [5, 6, 8, 9, 10, 11], s: { t: "arr", a: [15, 18, 22, 3, 7, 11], bad: [0, 1, 2], win: [3, 5], p: { lo: 3, hi: 5 }, say: "7 is not in 15..22 · search the right side" } },
  { t: "Dry run: target 7", k: "Trace", x: "Round 1: `lo 0, mid 2, hi 5`. 22 is not 7. Left half is sorted (15 ≤ 22) and 7 is not between 15 and 22, so `lo = 3`. Round 2: `lo 3, mid 4, hi 5`. `nums[4]` is 7: return 4.", hl: [3, 4, 5, 6], s: { t: "arr", a: [15, 18, 22, 3, 7, 11], bad: [0, 1, 2], ok: [4], win: [3, 5], p: { lo: 3, mid: 4, hi: 5 }, say: "nums[4] = 7 · return 4" }, st: [["Answer", "4", "ok"], ["Rounds", "2"]] },
  { t: "Dry run: a miss", k: "Trace", x: "Target 10. mid 2 (22): left sorted, 10 not inside, `lo = 3`. mid 4 (7): the part 3..7 is sorted, 10 not inside, `lo = 5`. mid 5 (11): not inside, `lo = 6`. Now `lo > hi`, the range is empty: return −1.", hl: [3, 17], s: { t: "grid", g: [[0, 5, 2, 22, "left sorted, 10 not in 15..22", "lo = 3"], [3, 5, 4, 7, "left sorted, 10 not in 3..7", "lo = 5"], [5, 5, 5, 11, "10 not in range", "lo = 6"]], cl: ["lo", "hi", "mid", "nums[mid]", "decision", "move"], rl: ["1", "2", "3"], c: { "2,5": "bad" }, say: "lo > hi · return −1" } },
  { t: "Recap", k: "Recap", x: "Set the bounds. Return at once if `nums[mid]` is the target. Find the sorted half by comparing `nums[lo]` with `nums[mid]`. Keep that half only when the target fits its values. Otherwise take the other half. The same loop handles an empty list, one element, a missing target and a list that was never rotated.", n: ["say", "\"One half around mid is always sorted. I check whether the target lies in that half's range; if yes I search it, if not I search the other half. That halves the range each round.\""], s: { t: "grid", g: [["return mid if nums[mid] == target"], ["nums[lo] <= nums[mid] ? left sorted : right sorted"], ["target inside the sorted half ? keep it : take the other"], ["range empty → −1"]], rl: ["1", "2", "3", "4"], c: { "1,0": "hi" } }, st: [["Time", "O(log n)", "ok"], ["Space", "O(1)", "ok"]] },
]);
