G("algo", "Sorting & Searching", "binary-search", "Binary search", "Halve a sorted range until the answer is the only thing left.", { mins: 7, level: "Beginner",
  learn: ["lo, hi and mid", "Which half to discard", "The off-by-one traps", "bisect"],
  code: `
def binary_search(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            return mid
        if a[mid] < x:
            lo = mid + 1        # discard the left half
        else:
            hi = mid - 1        # discard the right half
    return -1

import bisect
bisect.bisect_left(a, x)        # first index with a[i] >= x` }, [
  { t: "Sorted means searchable", k: "Problem", x: "Find 23 in a sorted list. A scan is O(n). Because the list is sorted, one comparison can rule out half of it.", s: { t: "arr", a: [2, 5, 8, 12, 16, 23, 38, 56], p: { lo: 0, hi: 7 }, tag: "find 23" } },
  { t: "Look in the middle", k: "Step", x: "`mid` is index 3, value 12. 12 < 23, so 23 cannot be at index 3 or anywhere left of it. Move `lo` to `mid + 1`.", hl: [4, 7, 8], s: { t: "arr", a: [2, 5, 8, 12, 16, 23, 38, 56], p: { lo: 4, mid: 3, hi: 7 }, dim: [0, 1, 2, 3], tag: "find 23", say: "12 < 23 · go right" } },
  { t: "Halve again", k: "Step", x: "Now `mid` is index 5, value 23. Found, after two comparisons.", hl: [5, 6], s: { t: "arr", a: [2, 5, 8, 12, 16, 23, 38, 56], p: { lo: 4, mid: 5, hi: 7 }, dim: [0, 1, 2, 3], ok: [5], tag: "find 23" } },
  { t: "The traps", k: "Care", x: "- `while lo <= hi` when `hi` is the last valid index.\n- Always move past `mid`: `mid + 1` or `mid − 1`. Setting `lo = mid` can loop for ever.\n- If the loop ends, `lo` is where x **would be inserted**.", hl: [3, 8, 10], n: ["watch", "Most binary search bugs are an infinite loop or an off-by-one at the edges. Test with 1 and 2 items."], s: { t: "arr", a: [2, 5], p: { lo: 0, mid: 0, hi: 1 }, tag: "find 5" } },
  { t: "Recap", k: "Recap", x: "**O(log n)**: a billion items need about 30 steps. Clues: *sorted*, or a target of O(log n). Python's `bisect_left` and `bisect_right` give the insertion points without writing the loop.", hl: [13, 14], st: [["n = 1,000,000", "20 steps", "ok"], ["Linear scan", "1,000,000", "bad"]], s: { t: "arr", a: [2, 5, 8, 12, 16, 23, 38, 56], ok: [5] } },
]);
G("algo", "Sorting & Searching", "binary-search-answer", "Binary search on the answer", "When you cannot compute the answer directly, guess it and test the guess.", { mins: 7, level: "Intermediate",
  learn: ["A yes/no test that flips once", "Searching a range of answers, not an array"],
  code: `
import math

def min_speed(piles, h):
    def can_finish(speed):
        return sum(math.ceil(p / speed) for p in piles) <= h
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if can_finish(mid):
            hi = mid            # works: try slower
        else:
            lo = mid + 1        # too slow
    return lo` }, [
  { t: "The problem", k: "Problem", x: "Koko must eat piles `[3, 6, 7, 11]` within 8 hours, one pile per hour at most `speed` bananas. What is the **smallest** speed that works?", s: { t: "bars", a: [3, 6, 7, 11], labs: ["pile", "pile", "pile", "pile"], tag: "h = 8" } },
  { t: "A test that flips once", k: "Idea", x: "Given a speed, checking it is easy: add up the hours. And if speed 4 works, every faster speed works too. The answers form a row of no, no, no, **yes, yes, yes**.", hl: [4, 5], n: ["key", "A monotonic yes/no test means you can binary search for the boundary."], s: { t: "arr", a: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], bad: [0, 1, 2], ok: [3, 4, 5, 6, 7, 8, 9, 10], idx: false, lab: "speed", say: "first yes = 4" } },
  { t: "Search the speeds", k: "Step", x: "lo = 1, hi = 11. Try 6: works, so the answer is 6 or less. Try 3: needs 10 hours, too slow. Try 4: works. Try... lo meets hi at 4.", hl: [6, 7, 8, 9, 10, 11, 12, 13], s: { t: "arr", a: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], dim: [0, 1, 2, 6, 7, 8, 9, 10], hi: [3], p: { lo: 3, hi: 3 }, idx: false, lab: "speed" } },
  { t: "Recap", k: "Recap", x: "Cost: O(n · log(range)). Clues: *minimum capacity / speed / days such that…*, *maximise the minimum*, *split array largest sum*. Write the `can(x)` test first, then wrap it in the search.", n: ["say", "\"If x works then anything larger works, so I can binary search on x.\""], s: { t: "bars", a: [1, 2, 2, 3], labs: ["3", "6", "7", "11"], ok: [0, 1, 2, 3], lab: "hours at speed 4", say: "8 hours" } },
]);
G("algo", "Sorting & Searching", "simple-sorts", "Simple sorts", "Bubble, selection and insertion: easy to follow, O(n²).", { mins: 6, level: "Beginner",
  learn: ["How each one makes progress", "Why insertion sort is the useful one"],
  code: `
def insertion_sort(a):
    for i in range(1, len(a)):
        x, j = a[i], i - 1
        while j >= 0 and a[j] > x:
            a[j + 1] = a[j]          # shift right
            j -= 1
        a[j + 1] = x

def selection_sort(a):
    for i in range(len(a)):
        m = min(range(i, len(a)), key=a.__getitem__)
        a[i], a[m] = a[m], a[i]` }, [
  { t: "Bubble sort", k: "Sort 1", x: "Compare neighbours and swap them if they are out of order. After one pass the largest value has bubbled to the end.", s: { t: "bars", a: [3, 1, 4, 2, 5], hi: [2, 3], ok: [4], say: "pass 1 done · 5 is in place" } },
  { t: "Selection sort", k: "Sort 2", x: "Find the smallest value in the unsorted part and swap it to the front. Always n²/2 comparisons, but at most n swaps.", hl: [9, 10, 11, 12], s: { t: "bars", a: [1, 5, 4, 2, 3], ok: [0], hi: [3], p: { i: 1, min: 3 } } },
  { t: "Insertion sort", k: "Sort 3", x: "Take the next value and slide it left into its place among the already sorted ones, like sorting a hand of cards.", hl: [1, 2, 3, 4, 5, 6, 7], s: { t: "bars", a: [1, 4, 5, 2, 3], ok: [0, 1, 2], hi: [3], say: "2 slides left past 5 and 4" } },
  { t: "Recap", k: "Recap", x: "All three are O(n²) in the worst case and O(1) space. Insertion sort is O(n) on nearly sorted data, which is why real libraries use it for small pieces. In Python just call `sorted(a)` or `a.sort()`.", st: [["Bubble", "O(n²)"], ["Selection", "O(n²)"], ["Insertion, nearly sorted", "O(n)", "ok"]], s: { t: "bars", a: [1, 2, 3, 4, 5], ok: [0, 1, 2, 3, 4] } },
]);
G("algo", "Sorting & Searching", "merge-sort", "Merge sort", "Split to single items, then merge sorted halves back together.", { mins: 6, level: "Intermediate",
  learn: ["The merge step with two pointers", "O(n log n) guaranteed, O(n) extra space", "Stability"],
  code: `
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    L, R = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(L) and j < len(R):
        if L[i] <= R[j]:
            out.append(L[i]); i += 1
        else:
            out.append(R[j]); j += 1
    return out + L[i:] + R[j:]` }, [
  { t: "Split", k: "Divide", x: "Halve the list until every piece has one item.", hl: [2, 3, 4, 5], s: [{ t: "arr", a: [6, 3, 8, 1], lab: "left half" }, { t: "arr", a: [7, 2, 5, 4], lab: "right half" }] },
  { t: "Merge pairs", k: "Combine", x: "Merge neighbours into sorted pairs, then pairs into fours.", s: [{ t: "arr", a: [1, 3, 6, 8], ok: [0, 1, 2, 3], lab: "left half, sorted" }, { t: "arr", a: [2, 4, 5, 7], ok: [0, 1, 2, 3], lab: "right half, sorted" }] },
  { t: "The final merge", k: "Combine", x: "Two pointers, one per half. Take the smaller front value each time. `<=` keeps equal items in their original order, which makes the sort **stable**.", hl: [6, 7, 8, 9, 10, 11, 12], s: [{ t: "arr", a: [1, 3, 6, 8], p: { i: 2 }, dim: [0, 1], lab: "L" }, { t: "arr", a: [2, 4, 5, 7], p: { j: 1 }, dim: [0], lab: "R" }, { t: "arr", a: [1, 2, 3, "", "", "", "", ""], ok: [0, 1, 2], lab: "out", say: "4 < 6 · take 4" }] },
  { t: "Recap", k: "Recap", x: "log n levels of O(n) merging: **O(n log n)** in every case, with O(n) extra memory. It is the natural choice for linked lists and for sorting data too big for memory.", st: [["Time", "O(n log n)", "ok"], ["Extra space", "O(n)", "warn"], ["Stable", "yes", "ok"]], s: { t: "arr", a: [1, 2, 3, 4, 5, 6, 7, 8], ok: [0, 1, 2, 3, 4, 5, 6, 7] } },
]);
G("algo", "Sorting & Searching", "quick-sort", "Quick sort", "Pick a pivot, put smaller values left and larger right, recurse.", { mins: 7, level: "Intermediate",
  learn: ["Partitioning around a pivot", "Average O(n log n), worst O(n²)", "Why a random pivot helps"],
  code: `
import random

def quick_sort(a, lo=0, hi=None):
    if hi is None: hi = len(a) - 1
    if lo >= hi: return
    r = random.randint(lo, hi)
    a[r], a[hi] = a[hi], a[r]          # random pivot to the end
    pivot, i = a[hi], lo
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]          # pivot into place
    quick_sort(a, lo, i - 1)
    quick_sort(a, i + 1, hi)` }, [
  { t: "Choose a pivot", k: "Setup", x: "Pick one value as the **pivot** (here the last, 4). The goal of one pass: everything smaller on its left, everything larger on its right.", hl: [8], s: { t: "arr", a: [7, 2, 6, 1, 5, 4], hi: [5], say: "pivot = 4" } },
  { t: "Partition", k: "Step", x: "`j` scans the list. Whenever `a[j]` is smaller than the pivot, swap it into the growing \"small\" region at `i`.", hl: [9, 10, 11, 12], s: { t: "arr", a: [2, 1, 6, 7, 5, 4], ok: [0, 1], p: { i: 2, j: 4 }, hi: [5], say: "2 and 1 are < 4" } },
  { t: "Pivot lands", k: "Step", x: "Swap the pivot with `a[i]`. The pivot is now in its **final sorted position** and never moves again.", hl: [13], n: ["key", "Each partition fixes one item for good."], s: { t: "arr", a: [2, 1, 4, 7, 5, 6], ok: [2], dim: [0, 1], p: { pivot: 2 } } },
  { t: "Recurse on both sides", k: "Divide", x: "Sort the left part and the right part the same way.", hl: [14, 15], s: { t: "arr", a: [1, 2, 4, 5, 6, 7], ok: [0, 1, 2, 3, 4, 5] } },
  { t: "Recap", k: "Recap", x: "Good pivots split evenly: O(n log n). A bad pivot every time (smallest or largest, as with sorted input and a last-element pivot) gives **O(n²)**. A random pivot makes that vanishingly unlikely.", st: [["Average", "O(n log n)", "ok"], ["Worst", "O(n²)", "bad"], ["Extra space", "O(log n)"]], n: ["say", "\"Quick sort is O(n log n) on average; I would randomise the pivot to avoid the O(n²) case.\""], s: { t: "arr", a: [1, 2, 4, 5, 6, 7], ok: [0, 1, 2, 3, 4, 5] } },
]);
G("algo", "Sorting & Searching", "quickselect", "Quickselect", "Find the k-th smallest without sorting everything.", { mins: 5, level: "Intermediate",
  learn: ["Partition, then recurse into one side only", "Average O(n)"],
  code: `
import random

def kth_smallest(a, k):            # k is 0-based
    pivot = random.choice(a)
    less = [x for x in a if x < pivot]
    same = [x for x in a if x == pivot]
    more = [x for x in a if x > pivot]
    if k < len(less):
        return kth_smallest(less, k)
    if k < len(less) + len(same):
        return pivot
    return kth_smallest(more, k - len(less) - len(same))` }, [
  { t: "Only one position matters", k: "Problem", x: "Find the 3rd smallest. Sorting works but orders items we do not care about.", s: { t: "arr", a: [7, 2, 6, 1, 5, 4], tag: "k = 3rd smallest" } },
  { t: "Partition once", k: "Step", x: "Partition around a pivot (4). It lands at index 2, with 2 smaller values on its left. So 4 **is** the 3rd smallest.", hl: [4, 5, 6, 7, 10, 11], s: { t: "arr", a: [2, 1, 4, 7, 5, 6], ok: [2], dim: [0, 1, 3, 4, 5], say: "pivot index 2 = k" } },
  { t: "Otherwise pick a side", k: "Step", x: "Had we wanted the 5th smallest, it must be on the right: recurse **only there**. The other side is thrown away.", hl: [8, 9, 12], s: { t: "arr", a: [2, 1, 4, 7, 5, 6], dim: [0, 1, 2], hi: [3, 4, 5], say: "search only the right part" } },
  { t: "Recap", k: "Recap", x: "Work is n + n/2 + n/4 + … ≈ 2n: **O(n) on average**, O(n²) in the worst case. Used for kth largest element and top-k when order within the top does not matter.", st: [["Sort then index", "O(n log n)"], ["Heap of k", "O(n log k)"], ["Quickselect", "O(n) avg", "ok"]], s: { t: "arr", a: [2, 1, 4, 7, 5, 6], ok: [2] } },
]);
G("algo", "Sorting & Searching", "counting-radix-sort", "Counting and radix sort", "Sorting without comparing, when the keys are small integers.", { mins: 6, level: "Intermediate",
  learn: ["Count occurrences, then write them out", "Radix: one digit at a time", "When this beats n log n"],
  code: `
def counting_sort(a, k):           # values in 0..k
    count = [0] * (k + 1)
    for v in a:
        count[v] += 1
    out = []
    for v, c in enumerate(count):
        out.extend([v] * c)
    return out

def radix_sort(a):
    place = 1
    while max(a) // place:
        a.sort(key=lambda v: v // place % 10)   # stable, per digit
        place *= 10
    return a` }, [
  { t: "Count", k: "Counting sort", x: "If the values are small integers (0 to 4 here), count how many of each there are. No comparisons at all.", hl: [2, 3, 4], s: [{ t: "arr", a: [3, 1, 4, 1, 0, 3, 1], lab: "input" }, { t: "arr", a: [1, 3, 0, 2, 1], lab: "count of 0..4", hi: [1] }] },
  { t: "Write out", k: "Counting sort", x: "Walk the counts in order and emit each value that many times. Cost: O(n + k), where k is the largest value.", hl: [5, 6, 7, 8], s: { t: "arr", a: [0, 1, 1, 1, 3, 3, 4], ok: [0, 1, 2, 3, 4, 5, 6] } },
  { t: "Radix sort", k: "Radix", x: "For bigger numbers, sort by the last digit, then the tens, then the hundreds, each time with a **stable** sort. After the last digit the list is fully sorted.", hl: [10, 11, 12, 13, 14, 15], s: [{ t: "arr", a: [170, 45, 75, 90, 2], lab: "start", idx: false }, { t: "arr", a: [170, 90, 2, 45, 75], lab: "by ones", idx: false }, { t: "arr", a: [2, 45, 170, 75, 90], lab: "by tens", idx: false }] },
  { t: "Recap", k: "Recap", x: "Comparison sorts cannot beat O(n log n). These do, by using the keys as indexes, but only for integers (or fixed-length strings) in a limited range. The same counting idea is **bucket sort**, used in top-k frequent.", st: [["Counting", "O(n + k)", "ok"], ["Radix", "O(d · n)", "ok"]], s: { t: "arr", a: [2, 45, 75, 90, 170], ok: [0, 1, 2, 3, 4], idx: false } },
]);
G("algo", "Sorting & Searching", "sort-stability", "Stability and limits", "What Python's sort guarantees, and how to sort by anything.", { mins: 5, level: "Beginner",
  learn: ["Stable sorting", "key functions and multi-key sorts", "The n log n lower bound"],
  code: `
people = [("ann", 30), ("bob", 25), ("cy", 30), ("dee", 25)]

by_age = sorted(people, key=lambda p: p[1])            # stable
by_age_desc_name = sorted(people, key=lambda p: (-p[1], p[0]))
nums = [3, 1, 2]
nums.sort(reverse=True)        # in place, returns None` }, [
  { t: "Stable", k: "Concept", x: "A **stable** sort keeps items with equal keys in their original order. Sorting by age leaves `bob` before `dee` and `ann` before `cy`.", hl: [1, 3], s: [{ t: "arr", a: ["ann 30", "bob 25", "cy 30", "dee 25"], idx: false, lab: "before" }, { t: "arr", a: ["bob 25", "dee 25", "ann 30", "cy 30"], idx: false, ok: [0, 1], hi: [2, 3], lab: "after, by age" }] },
  { t: "Sort by a key", k: "Python", x: "`key=` computes what to compare. Return a **tuple** to sort by several things; negate a number to reverse just that part.", hl: [4], n: ["watch", "`a.sort()` returns None. Writing `a = a.sort()` loses your list. Use `sorted(a)` when you want a new one."], s: { t: "arr", a: ["ann 30", "cy 30", "bob 25", "dee 25"], idx: false, ok: [0, 1, 2, 3], lab: "age descending, then name" } },
  { t: "The limit", k: "Theory", x: "Any sort that works by comparing pairs needs at least about n log n comparisons in the worst case. Python's Timsort is O(n log n), stable, and O(n) on already sorted data.", st: [["sorted / .sort", "O(n log n)"], ["Stable", "yes", "ok"], ["Space", "O(n)"]], n: ["say", "\"Sorting costs O(n log n), which dominates the linear pass after it.\""], s: { t: "bars", a: [8, 24, 64], labs: ["n", "n log n", "n²"], ok: [1], bad: [2], lab: "n = 8" } },
]);
