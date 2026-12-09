window.DSA = window.DSA || {};
/* Topic library. T(group, id, title, cost, body). Body is mini-markdown; ```py blocks are runnable. */
window.DSA.TOPICS = [];
window.DSA.TOPIC_GROUPS = [];
function T(group, id, title, cost, body) {
  if (!window.DSA.TOPIC_GROUPS.includes(group)) window.DSA.TOPIC_GROUPS.push(group);
  window.DSA.TOPICS.push({ group, id, title, cost, body });
}
T("Array techniques", "prefix-sum", "Prefix sums", "Build O(n), each range sum O(1)", `
Store running totals so the sum of any range is one subtraction: \`sum(a[l..r]) = pre[r + 1] - pre[l]\`.

\`\`\`py
def build(a):
    pre = [0]
    for x in a:
        pre.append(pre[-1] + x)
    return pre

a = [3, 1, 4, 1, 5, 9]
pre = build(a)
print(pre[5] - pre[2])      # sum of a[2..4] = 4 + 1 + 5
\`\`\`

## Counting subarrays with a given sum
A subarray ending here sums to k exactly when an earlier running total equals \`total - k\`. Count earlier totals in a dict. This works with negative numbers, where a sliding window does not.

\`\`\`py
def subarray_sum(nums, k):
    seen = {0: 1}
    total = count = 0
    for x in nums:
        total += x
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count

print(subarray_sum([1, 2, 3, -3, 3], 3))
\`\`\`

- **Divisible by k**: store \`total % k\` instead of \`total\`.
- **Equal 0s and 1s**: treat 0 as -1 and look for a repeated running total.
- **2-D**: \`pre[r][c] = grid + up + left - diagonal\`; a rectangle sum is four lookups.`);

T("Array techniques", "difference-array", "Difference array (range updates)", "Each update O(1), rebuild O(n)", `
To add a value to every element in a range many times, mark only the two ends, then take one prefix sum at the end.

\`\`\`py
def apply_updates(n, updates):
    diff = [0] * (n + 1)
    for l, r, v in updates:      # add v to every index in l..r
        diff[l] += v
        diff[r + 1] -= v
    out, run = [], 0
    for i in range(n):
        run += diff[i]
        out.append(run)
    return out

print(apply_updates(5, [(1, 3, 2), (2, 4, 3), (0, 2, -2)]))
\`\`\`

Use it for flight bookings, car pooling, and "how many intervals cover each point".`);

T("Array techniques", "kadane", "Kadane's algorithm (maximum subarray)", "O(n) time, O(1) space", `
At each element decide: extend the current run, or start fresh here. A run with a negative sum can only hurt what follows, so drop it.

\`\`\`py
def max_subarray(nums):
    best = cur = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best

print(max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))
\`\`\`

- **Circular array**: the answer is \`max(kadane_max, total - kadane_min)\`, unless every number is negative.
- **Maximum product**: track both the largest and smallest product, because a negative number swaps them.`);

T("Array techniques", "two-pointers", "Two pointers: the three shapes", "O(n) time, O(1) space", `
## Opposite ends (sorted input)
\`\`\`py
def pair_with_sum(a, target):
    l, r = 0, len(a) - 1
    while l < r:
        s = a[l] + a[r]
        if s == target:
            return [l, r]
        if s < target:
            l += 1          # need a bigger sum
        else:
            r -= 1          # need a smaller sum
    return []

print(pair_with_sum([1, 3, 4, 6, 9], 10))
\`\`\`

## Read and write (in-place filtering)
One pointer reads every element; the other marks where the next kept element goes.

\`\`\`py
def remove_duplicates(a):
    w = 1
    for r in range(1, len(a)):
        if a[r] != a[r - 1]:
            a[w] = a[r]
            w += 1
    return a[:w]

print(remove_duplicates([1, 1, 2, 2, 2, 3]))
\`\`\`

## Two sequences
Advance whichever pointer is behind: merging sorted lists, checking a subsequence, intersecting intervals.

\`\`\`py
def is_subsequence(s, t):
    i = 0
    for ch in t:
        if i < len(s) and s[i] == ch:
            i += 1
    return i == len(s)

print(is_subsequence("ace", "abcde"))
\`\`\`

**When it does not work:** the array has negatives and you need a sum of a contiguous range. Moving a pointer no longer changes the sum in a known direction; use prefix sums with a dict.`);

T("Array techniques", "k-sum", "2-sum, 3-sum, k-sum", "O(n^(k-1)) time", `
Sort, fix the first number with a loop, and solve the smaller problem on the rest. The base case is two pointers.

\`\`\`py
def k_sum(nums, target, k):
    nums.sort()
    def go(start, k, target):
        out = []
        if k == 2:
            l, r = start, len(nums) - 1
            while l < r:
                s = nums[l] + nums[r]
                if s == target:
                    out.append([nums[l], nums[r]])
                    l += 1
                    while l < r and nums[l] == nums[l - 1]:
                        l += 1          # skip duplicates
                elif s < target:
                    l += 1
                else:
                    r -= 1
            return out
        for i in range(start, len(nums) - k + 1):
            if i > start and nums[i] == nums[i - 1]:
                continue                # skip duplicates
            for rest in go(i + 1, k - 1, target - nums[i]):
                out.append([nums[i]] + rest)
        return out
    return go(0, k, target)

print(k_sum([-1, 0, 1, 2, -1, -4], 0, 3))
\`\`\``);

T("Array techniques", "sliding-window", "Sliding window templates", "O(n) time", `
## Fixed size
\`\`\`py
def max_sum_of_size(a, k):
    window = sum(a[:k])
    best = window
    for i in range(k, len(a)):
        window += a[i] - a[i - k]      # one in, one out
        best = max(best, window)
    return best

print(max_sum_of_size([2, 1, 5, 1, 3, 2], 3))
\`\`\`

## Variable size: longest valid window
Grow right; while the window is invalid, shrink from the left.

\`\`\`py
def longest_k_distinct(s, k):
    count, left, best = {}, 0, 0
    for right, ch in enumerate(s):
        count[ch] = count.get(ch, 0) + 1
        while len(count) > k:
            count[s[left]] -= 1
            if count[s[left]] == 0:
                del count[s[left]]
            left += 1
        best = max(best, right - left + 1)
    return best

print(longest_k_distinct("eceba", 2))
\`\`\`

## Variable size: shortest valid window
Grow right; while the window is valid, record it and shrink.

\`\`\`py
def min_len_at_least(target, a):
    left = total = 0
    best = float("inf")
    for right, x in enumerate(a):
        total += x
        while total >= target:
            best = min(best, right - left + 1)
            total -= a[left]
            left += 1
    return 0 if best == float("inf") else best

print(min_len_at_least(7, [2, 3, 1, 2, 4, 3]))
\`\`\`

- **Exactly k** = at most k minus at most k - 1.
- The window trick needs monotonic behaviour: adding an element can only make the window "more" of something. With negative numbers and sums it breaks.`);

T("Array techniques", "dutch-flag", "Dutch national flag (three-way partition)", "O(n) time, O(1) space", `
Sort an array of three kinds of values in one pass with three pointers: everything before \`lo\` is small, everything after \`hi\` is large, \`mid\` scans.

\`\`\`py
def sort_colors(a):
    lo, mid, hi = 0, 0, len(a) - 1
    while mid <= hi:
        if a[mid] == 0:
            a[lo], a[mid] = a[mid], a[lo]
            lo += 1
            mid += 1
        elif a[mid] == 2:
            a[mid], a[hi] = a[hi], a[mid]
            hi -= 1                 # do not advance mid: the swapped-in value is unseen
        else:
            mid += 1
    return a

print(sort_colors([2, 0, 2, 1, 1, 0]))
\`\`\``);

T("Array techniques", "cyclic-sort", "Cyclic sort (values 1..n)", "O(n) time, O(1) space", `
When the values are a permutation of 1..n (or nearly), each value has a home index \`value - 1\`. Swap values home; any index left holding the wrong value reveals a missing or duplicate number.

\`\`\`py
def first_missing_positive(a):
    n = len(a)
    for i in range(n):
        while 1 <= a[i] <= n and a[a[i] - 1] != a[i]:
            j = a[i] - 1
            a[i], a[j] = a[j], a[i]
    for i in range(n):
        if a[i] != i + 1:
            return i + 1
    return n + 1

print(first_missing_positive([3, 4, -1, 1]))
\`\`\`

Each swap puts one value in its final place, so the total work is O(n) despite the nested loop.`);

T("Array techniques", "boyer-moore", "Boyer-Moore majority vote", "O(n) time, O(1) space", `
To find the value that appears more than half the time, keep one candidate and a counter. A different value cancels one vote. The true majority survives all cancellations.

\`\`\`py
def majority(nums):
    cand, count = None, 0
    for x in nums:
        if count == 0:
            cand = x
        count += 1 if x == cand else -1
    return cand

print(majority([2, 2, 1, 1, 1, 2, 2]))
\`\`\`

For "more than n / 3" keep two candidates and two counters, then verify both with a second pass.`);

T("Array techniques", "next-permutation", "Next permutation", "O(n) time, O(1) space", `
- Scan from the right for the first index \`i\` where \`a[i] < a[i + 1]\`.
- Swap \`a[i]\` with the smallest value to its right that is larger than it.
- Reverse everything after \`i\`.

\`\`\`py
def next_permutation(a):
    i = len(a) - 2
    while i >= 0 and a[i] >= a[i + 1]:
        i -= 1
    if i >= 0:
        j = len(a) - 1
        while a[j] <= a[i]:
            j -= 1
        a[i], a[j] = a[j], a[i]
    a[i + 1:] = reversed(a[i + 1:])
    return a

print(next_permutation([1, 3, 2]), next_permutation([3, 2, 1]))
\`\`\``);

T("Array techniques", "matrix-moves", "Matrix moves: rotate, spiral, diagonals", "O(rows × cols)", `
\`\`\`py
def rotate_clockwise(m):          # transpose, then reverse each row
    return [list(row)[::-1] for row in zip(*m)]

def spiral(m):
    out = []
    while m:
        out += m.pop(0)                         # take the top row
        m = [list(r) for r in zip(*m)][::-1]    # rotate the rest counter-clockwise
    return out

g = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
print(rotate_clockwise(g))
print(spiral([row[:] for row in g]))
\`\`\`

- Cells on the same diagonal share \`r - c\`; cells on the same anti-diagonal share \`r + c\`.
- Neighbours: \`for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1))\`, then check \`0 <= nr < rows and 0 <= nc < cols\`.
- To mark rows and columns without extra space, use the first row and first column as flags.`);

T("Searching", "binary-search-templates", "Binary search: one template for everything", "O(log n)", `
Almost every binary search is "find the smallest value where a condition becomes true". Write the condition; the loop never changes.

\`\`\`py
def first_true(lo, hi, ok):
    # smallest x in [lo, hi] with ok(x) True; hi must be a value that is known to work (or one past the end)
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo

a = [1, 3, 3, 5, 8]
print(first_true(0, len(a), lambda i: a[i] >= 3))        # lower bound -> 1
print(first_true(0, len(a), lambda i: a[i] > 3))         # upper bound -> 3
\`\`\`

## Binary search on the answer
When "can we do it with capacity x?" flips from no to yes exactly once, search over x.

\`\`\`py
def first_true(lo, hi, ok):
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo

def ship_within_days(weights, days):
    def ok(cap):
        need, load = 1, 0
        for w in weights:
            if load + w > cap:
                need, load = need + 1, 0
            load += w
        return need <= days
    return first_true(max(weights), sum(weights), ok)

print(ship_within_days([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5))
\`\`\`

- **lo** = the smallest possible answer, **hi** = the largest possible answer.
- "Minimise the maximum" and "maximise the minimum" are nearly always this pattern.
- **Rotated sorted array**: one half is always sorted; check whether the target lies inside it.
- Built in: \`bisect.bisect_left(a, x)\` is the lower bound, \`bisect.bisect_right(a, x)\` the upper bound.`);

T("Searching", "other-searches", "Linear, jump, exponential, interpolation, ternary", "varies", `
- **Linear search**: check every element. O(n). The only option for unsorted data without a hash set.
- **Jump search**: on sorted data, jump ahead √n at a time, then scan back one block. O(√n).
- **Exponential search**: double the index until you pass the target, then binary search that range. O(log i), good for unbounded or very long lists.
- **Interpolation search**: guess the position from the value, like opening a dictionary near the right letter. O(log log n) on evenly spread data, O(n) worst case.
- **Ternary search**: for a function that rises then falls, compare two interior points and discard a third of the range.

\`\`\`py
import bisect

def exponential_search(a, target):
    if not a:
        return -1
    bound = 1
    while bound < len(a) and a[bound] < target:
        bound *= 2
    i = bisect.bisect_left(a, target, bound // 2, min(bound + 1, len(a)))
    return i if i < len(a) and a[i] == target else -1

def peak_of_unimodal(f, lo, hi):
    while hi - lo > 2:
        m1 = lo + (hi - lo) // 3
        m2 = hi - (hi - lo) // 3
        if f(m1) < f(m2):
            lo = m1
        else:
            hi = m2
    return max(range(lo, hi + 1), key=f)

print(exponential_search([1, 2, 4, 8, 16, 32, 64], 16))
print(peak_of_unimodal(lambda x: -(x - 7) ** 2, 0, 20))
\`\`\``);

T("Searching", "quickselect", "Quickselect (k-th smallest)", "O(n) average, O(n²) worst", `
Partition like quick sort, but only recurse into the side that contains position k. On average the work halves each round: n + n/2 + n/4 + … = O(n).

\`\`\`py
import random

def kth_smallest(a, k):            # k is 0-indexed
    a = a[:]
    lo, hi = 0, len(a) - 1
    while True:
        p = random.randint(lo, hi)
        a[p], a[hi] = a[hi], a[p]
        store = lo
        for i in range(lo, hi):
            if a[i] < a[hi]:
                a[i], a[store] = a[store], a[i]
                store += 1
        a[store], a[hi] = a[hi], a[store]
        if store == k:
            return a[store]
        if store < k:
            lo = store + 1
        else:
            hi = store - 1

print(kth_smallest([7, 2, 9, 4, 1, 5], 2))
\`\`\`

A heap of size k gives the same answer in O(n log k) and is easier to get right in an interview. \`heapq.nlargest(k, a)\` does it in one line.`);
T("Sorting", "simple-sorts", "Bubble, selection and insertion sort", "O(n²) time, O(1) space", `
The three simple sorts. You will rarely write them in an interview, but you must be able to explain them.

\`\`\`py
def bubble(a):
    a = a[:]
    for end in range(len(a) - 1, 0, -1):
        swapped = False
        for i in range(end):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swapped = True
        if not swapped:
            break               # already sorted: O(n) best case
    return a

def selection(a):
    a = a[:]
    for i in range(len(a)):
        m = min(range(i, len(a)), key=a.__getitem__)
        a[i], a[m] = a[m], a[i]
    return a

def insertion(a):
    a = a[:]
    for i in range(1, len(a)):
        x, j = a[i], i - 1
        while j >= 0 and a[j] > x:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = x
    return a

data = [5, 2, 9, 1, 5, 6]
print(bubble(data), selection(data), insertion(data))
\`\`\`

- **Bubble**: swap neighbours that are out of order; the largest value floats to the end each pass. Stable.
- **Selection**: pick the smallest remaining value and put it next. Fewest swaps (n), not stable.
- **Insertion**: slide each value left into the sorted part. Stable, and fast on nearly sorted input, which is why real sort routines use it for short runs.`);

T("Sorting", "merge-sort", "Merge sort and counting inversions", "O(n log n) time, O(n) space, stable", `
Split in half, sort each half, merge. The merge step is also the tool for "count pairs out of order".

\`\`\`py
def sort_count(a):
    if len(a) <= 1:
        return a, 0
    mid = len(a) // 2
    left, x = sort_count(a[:mid])
    right, y = sort_count(a[mid:])
    out, i, j, inv = [], 0, 0, x + y
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
            inv += len(left) - i        # every remaining left value is bigger
    return out + left[i:] + right[j:], inv

print(sort_count([2, 4, 1, 3, 5]))
\`\`\`

Merge sort is the natural choice for linked lists (no random access needed) and for data too large for memory (external sort).`);

T("Sorting", "quick-sort", "Quick sort and partitioning", "O(n log n) average, O(n²) worst, in place", `
Choose a pivot, move smaller values left and larger right, recurse on both sides. A random pivot makes the worst case very unlikely.

\`\`\`py
import random

def quick_sort(a, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo >= hi:
        return a
    p = random.randint(lo, hi)
    a[p], a[hi] = a[hi], a[p]
    store = lo
    for i in range(lo, hi):             # Lomuto partition
        if a[i] < a[hi]:
            a[i], a[store] = a[store], a[i]
            store += 1
    a[store], a[hi] = a[hi], a[store]
    quick_sort(a, lo, store - 1)
    quick_sort(a, store + 1, hi)
    return a

print(quick_sort([5, 2, 9, 1, 5, 6]))
\`\`\`

- Not stable. Uses O(log n) stack space on average.
- With many equal values, use the three-way partition (Dutch flag) so equal values are not re-sorted.`);

T("Sorting", "heap-sort", "Heap sort", "O(n log n) time, O(1) space", `
Build a max-heap inside the array, then repeatedly swap the top to the end and repair the heap.

\`\`\`py
def heap_sort(a):
    n = len(a)
    def sift_down(i, size):
        while True:
            big = i
            for c in (2 * i + 1, 2 * i + 2):
                if c < size and a[c] > a[big]:
                    big = c
            if big == i:
                return
            a[i], a[big] = a[big], a[i]
            i = big
    for i in range(n // 2 - 1, -1, -1):      # build the heap in O(n)
        sift_down(i, n)
    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        sift_down(0, end)
    return a

print(heap_sort([5, 2, 9, 1, 5, 6]))
\`\`\`

Guaranteed O(n log n) with no extra memory, but not stable and slower in practice than quick sort.`);

T("Sorting", "linear-sorts", "Counting, radix and bucket sort", "O(n + k) time", `
Comparison sorts cannot beat O(n log n). These avoid comparisons by using the values as indexes.

\`\`\`py
def counting_sort(a, max_value):
    count = [0] * (max_value + 1)
    for x in a:
        count[x] += 1
    out = []
    for v, c in enumerate(count):
        out += [v] * c
    return out

def radix_sort(a):                    # non-negative integers
    exp = 1
    while a and max(a) // exp > 0:
        buckets = [[] for _ in range(10)]
        for x in a:
            buckets[x // exp % 10].append(x)     # stable per digit
        a = [x for b in buckets for x in b]
        exp *= 10
    return a

def bucket_sort(a, n_buckets=5):      # floats in [0, 1)
    buckets = [[] for _ in range(n_buckets)]
    for x in a:
        buckets[int(x * n_buckets)].append(x)
    return [x for b in buckets for x in sorted(b)]

print(counting_sort([4, 2, 2, 8, 3, 3, 1], 8))
print(radix_sort([170, 45, 75, 90, 802, 24, 2, 66]))
print(bucket_sort([0.42, 0.32, 0.33, 0.52, 0.37, 0.47, 0.51]))
\`\`\`

- **Counting sort**: when values lie in a small range k.
- **Radix sort**: sort by each digit, least significant first. O(d × (n + 10)).
- **Bucket sort**: spread values into ranges, sort each. Also the trick behind "top k frequent" (bucket by count) and "maximum gap".`);

T("Sorting", "other-sorts", "Shell, comb, cocktail, gnome, cycle, pancake, Tim sort", "varies", `
Variations you may be asked to recognise.

- **Shell sort**: insertion sort on elements a gap apart, shrinking the gap to 1. About O(n^1.5).
- **Comb sort**: bubble sort with a shrinking gap (divide by 1.3). Removes small values stuck near the end.
- **Cocktail shaker**: bubble sort alternating direction each pass.
- **Gnome sort**: step forward if in order, otherwise swap and step back. O(n²).
- **Cycle sort**: minimises writes by rotating each cycle of the permutation. O(n²), used when writes are expensive.
- **Pancake sort**: only allowed move is reversing a prefix. Flip the largest to the front, then flip it to its place.
- **Tim sort**: what Python's \`sort\` uses. Finds runs that are already sorted, extends short runs with insertion sort, and merges runs. O(n) on sorted input, O(n log n) worst, stable.

\`\`\`py
def shell_sort(a):
    gap = len(a) // 2
    while gap:
        for i in range(gap, len(a)):
            x, j = a[i], i
            while j >= gap and a[j - gap] > x:
                a[j] = a[j - gap]
                j -= gap
            a[j] = x
        gap //= 2
    return a

def pancake_sort(a):
    flips = []
    for size in range(len(a), 1, -1):
        i = a.index(max(a[:size]))
        if i != size - 1:
            a[:i + 1] = a[:i + 1][::-1]
            a[:size] = a[:size][::-1]
            flips += [i + 1, size]
    return a, flips

print(shell_sort([5, 2, 9, 1, 5, 6]))
print(pancake_sort([3, 2, 4, 1]))
\`\`\``);

T("Sorting", "python-sorting", "Sorting in Python: keys, ties, custom order", "O(n log n)", `
\`\`\`py
from functools import cmp_to_key

people = [("Ann", 30), ("Bob", 25), ("Cy", 30)]
print(sorted(people, key=lambda p: (-p[1], p[0])))      # age descending, then name

words = ["bb", "a", "ccc"]
words.sort(key=len, reverse=True)
print(words)

# custom comparison: arrange numbers to form the largest number
nums = ["3", "30", "34", "5", "9"]
nums.sort(key=cmp_to_key(lambda a, b: -1 if a + b > b + a else 1))
print("".join(nums))
\`\`\`

- \`sorted(x)\` returns a new list; \`x.sort()\` sorts in place and returns \`None\`.
- The sort is **stable**: equal keys keep their original order, so you can sort by a secondary key first, then the primary.
- A tuple key sorts by the first item, then the second. Negate a number to reverse just that part.
- **Stable sorts**: merge, insertion, bubble, counting, Tim. **Not stable**: quick, heap, selection, shell.`);
T("Data structures", "dynamic-array", "Dynamic array (Python list)", "Index O(1), append O(1) amortised, insert O(n)", `
A list is a block of slots. When it fills, Python allocates a larger block and copies everything over. Because the block grows by a fraction each time, the copying averages out to O(1) per append: this is **amortised** cost.

\`\`\`py
class DynamicArray:
    def __init__(self):
        self.cap, self.n, self.data = 1, 0, [None]
    def append(self, x):
        if self.n == self.cap:
            self.cap *= 2
            self.data = self.data + [None] * (self.cap - self.n)   # copy to a bigger block
        self.data[self.n] = x
        self.n += 1
    def get(self, i):
        return self.data[i]

a = DynamicArray()
for i in range(10):
    a.append(i * i)
print(a.get(7), a.n, a.cap)
\`\`\`

Why doubling is cheap: the copies cost 1 + 2 + 4 + … + n, which is less than 2n in total.`);

T("Data structures", "hash-table", "Hash table (dict and set)", "Insert, find, delete O(1) average", `
A hash function turns a key into a bucket index. Two keys can land in the same bucket (a collision), so each bucket holds a short list.

\`\`\`py
class HashMap:
    def __init__(self, size=8):
        self.buckets = [[] for _ in range(size)]
        self.n = 0
    def _bucket(self, key):
        return self.buckets[hash(key) % len(self.buckets)]
    def put(self, key, value):
        b = self._bucket(key)
        for pair in b:
            if pair[0] == key:
                pair[1] = value
                return
        b.append([key, value])
        self.n += 1
        if self.n > 2 * len(self.buckets):       # keep buckets short
            old = [p for b in self.buckets for p in b]
            self.buckets = [[] for _ in range(2 * len(self.buckets))]
            self.n = 0
            for k, v in old:
                self.put(k, v)
    def get(self, key, default=None):
        for k, v in self._bucket(key):
            if k == key:
                return v
        return default

m = HashMap()
for i, w in enumerate("the quick brown fox jumps over the lazy dog".split()):
    m.put(w, i)
print(m.get("the"), m.get("fox"), m.get("cat", -1))
\`\`\`

- **Chaining** (above) stores a list per bucket. **Open addressing** stores entries in the table itself and probes for the next free slot; Python's dict does this.
- **Load factor** = entries ÷ buckets. Resize when it grows too large.
- Keys must be hashable: numbers, strings, tuples. Not lists, sets or dicts. Use \`tuple(a)\` or \`frozenset(s)\`.
- Worst case is O(n) if every key collides; you can say "O(1) on average" in interviews.`);

T("Data structures", "linked-lists", "Linked lists: singly, doubly, circular", "Insert/delete at a known node O(1), search O(n)", `
\`\`\`py
class Node:
    def __init__(self, val):
        self.val, self.prev, self.next = val, None, None

class DoublyLinkedList:
    def __init__(self):
        self.head, self.tail = Node(None), Node(None)      # sentinels: no edge cases
        self.head.next, self.tail.prev = self.tail, self.head
    def add_back(self, node):
        last = self.tail.prev
        last.next = node; node.prev = last
        node.next = self.tail; self.tail.prev = node
    def remove(self, node):
        node.prev.next, node.next.prev = node.next, node.prev
    def values(self):
        out, cur = [], self.head.next
        while cur is not self.tail:
            out.append(cur.val); cur = cur.next
        return out

d = DoublyLinkedList()
nodes = [Node(v) for v in "abcd"]
for n in nodes:
    d.add_back(n)
d.remove(nodes[1])
print(d.values())
\`\`\`

- **Singly linked**: each node points to the next. To delete a node you need the one before it.
- **Doubly linked**: also points back, so a node can remove itself in O(1). This is what an LRU cache needs.
- **Circular**: the last node points to the first. Used for round-robin scheduling and the Josephus problem.

## The five moves that solve most list problems
- **Dummy head**: start with \`dummy = ListNode(0, head)\` and return \`dummy.next\`.
- **Reverse**: \`prev, cur = None, head\`; loop \`cur.next, prev, cur = prev, cur, cur.next\`.
- **Fast and slow**: slow moves 1, fast moves 2. Fast at the end means slow is in the middle; if they meet there is a cycle.
- **Gap of n**: move one pointer n steps first to find the n-th node from the end.
- **Merge**: build a new list by always taking the smaller head.`);

T("Data structures", "floyd-cycle", "Floyd's cycle detection", "O(n) time, O(1) space", `
Slow moves one step, fast moves two. If there is a cycle they must meet. To find where the cycle starts, move one pointer back to the head and advance both one step at a time; they meet at the entrance.

\`\`\`py
def cycle_start(nxt, head):
    slow = fast = head
    while True:
        slow = nxt[slow]
        fast = nxt[nxt[fast]]
        if slow == fast:
            break
    slow = head
    while slow != fast:
        slow, fast = nxt[slow], nxt[fast]
    return slow

# find the duplicate in [1, 3, 4, 2, 2] by treating values as "next" pointers
print(cycle_start([1, 3, 4, 2, 2], 0))
\`\`\`

Why it works: when they meet, the distance from the head to the entrance equals the distance from the meeting point onward to the entrance (mod the cycle length).`);

T("Data structures", "stack-queue-deque", "Stack, queue, deque, circular buffer", "All end operations O(1)", `
\`\`\`py
from collections import deque

stack = []
stack.append(1); stack.append(2)
print(stack.pop(), stack[-1])          # last in, first out

q = deque([1, 2, 3])
q.append(4)
print(q.popleft(), q[0], q[-1])        # first in, first out

class CircularQueue:                   # fixed size, no shifting
    def __init__(self, k):
        self.a, self.head, self.n = [None] * k, 0, 0
    def push(self, x):
        if self.n == len(self.a):
            return False
        self.a[(self.head + self.n) % len(self.a)] = x
        self.n += 1
        return True
    def pop(self):
        if not self.n:
            return None
        x = self.a[self.head]
        self.head = (self.head + 1) % len(self.a)
        self.n -= 1
        return x

c = CircularQueue(2)
print(c.push(1), c.push(2), c.push(3), c.pop(), c.push(3), c.pop(), c.pop())
\`\`\`

- Never use \`list.pop(0)\` as a queue: it is O(n). Use \`deque.popleft()\`.
- **Queue from two stacks**: push onto one; to pop, pour it into the other when the other is empty. Amortised O(1).
- **Stack from one queue**: after each push, rotate the queue so the new item is at the front.
- **Min stack**: store \`(value, minimum so far)\` pairs.`);

T("Data structures", "monotonic-stack", "Monotonic stack", "O(n): each element is pushed and popped once", `
Keep a stack whose values stay in sorted order. When a new value breaks the order, pop: the new value is the "next greater" for everything popped.

\`\`\`py
def next_greater(a):
    out, stack = [-1] * len(a), []          # stack holds indexes of values still waiting
    for i, x in enumerate(a):
        while stack and a[stack[-1]] < x:
            out[stack.pop()] = x
        stack.append(i)
    return out

def largest_rectangle(heights):
    best, stack = 0, []
    for i, h in enumerate(heights + [0]):   # the 0 flushes the stack at the end
        start = i
        while stack and stack[-1][1] > h:
            start, height = stack.pop()
            best = max(best, height * (i - start))
        stack.append((start, h))
    return best

print(next_greater([2, 1, 2, 4, 3]))
print(largest_rectangle([2, 1, 5, 6, 2, 3]))
\`\`\`

- **Next greater**: pop while the top is smaller (stack is decreasing).
- **Next smaller**: pop while the top is larger (stack is increasing).
- **Previous greater/smaller**: after popping, the new top is the answer for the current element.
- **Circular array**: loop over the indexes twice using \`i % n\`.
- Used in: daily temperatures, stock span, trapping rain water, histogram, remove k digits, sum of subarray minimums.`);

T("Data structures", "monotonic-queue", "Monotonic queue (sliding window maximum)", "O(n)", `
A deque of indexes whose values decrease from front to back. The front is always the window maximum. A new value removes every smaller value from the back, because those can never be the maximum again.

\`\`\`py
from collections import deque

def window_max(a, k):
    dq, out = deque(), []
    for i, x in enumerate(a):
        while dq and a[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:            # the front has left the window
            dq.popleft()
        if i >= k - 1:
            out.append(a[dq[0]])
    return out

print(window_max([1, 3, -1, -3, 5, 3, 6, 7], 3))
\`\`\`

The same idea speeds up DP of the form \`dp[i] = best(dp[i-k..i-1]) + cost\`, and "shortest subarray with sum at least k" when numbers can be negative.`);

T("Data structures", "binary-heap", "Binary heap and priority queue", "Push/pop O(log n), peek O(1), build O(n)", `
A complete binary tree stored in a list: the children of index i are at 2i + 1 and 2i + 2. Every parent is ≤ its children, so the minimum is always at index 0.

\`\`\`py
class MinHeap:
    def __init__(self):
        self.a = []
    def push(self, x):
        a = self.a
        a.append(x)
        i = len(a) - 1
        while i and a[(i - 1) // 2] > a[i]:               # sift up
            a[i], a[(i - 1) // 2] = a[(i - 1) // 2], a[i]
            i = (i - 1) // 2
    def pop(self):
        a = self.a
        a[0], a[-1] = a[-1], a[0]
        top, i = a.pop(), 0
        while True:                                       # sift down
            small = i
            for c in (2 * i + 1, 2 * i + 2):
                if c < len(a) and a[c] < a[small]:
                    small = c
            if small == i:
                return top
            a[i], a[small] = a[small], a[i]
            i = small

h = MinHeap()
for x in [5, 3, 8, 1, 9, 2]:
    h.push(x)
print([h.pop() for _ in range(6)])
\`\`\`

In Python use \`heapq\`:

\`\`\`py
import heapq

h = [5, 3, 8]
heapq.heapify(h)                 # O(n)
heapq.heappush(h, 1)
print(heapq.heappop(h), h[0])

# max-heap: push negatives
mx = [-x for x in [5, 3, 8]]
heapq.heapify(mx)
print(-heapq.heappop(mx))

# k largest with a min-heap of size k: O(n log k)
def k_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return sorted(heap, reverse=True)

print(k_largest([3, 2, 1, 5, 6, 4], 2))
\`\`\`

- For the **k largest** keep a **min**-heap of size k (the smallest of the big ones is on top, ready to be evicted).
- Push tuples \`(priority, tie_breaker, item)\` to order by priority.
- There is no "decrease key": push a new entry and skip stale ones when popped (lazy deletion).`);

T("Data structures", "two-heaps", "Two heaps (running median)", "Add O(log n), median O(1)", `
Keep the smaller half in a max-heap and the larger half in a min-heap, with sizes differing by at most one. The median is on top of one or both.

\`\`\`py
import heapq

class MedianFinder:
    def __init__(self):
        self.lo, self.hi = [], []          # lo is a max-heap stored as negatives
    def add(self, x):
        heapq.heappush(self.lo, -x)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))     # largest of lo moves up
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))
    def median(self):
        if len(self.lo) > len(self.hi):
            return -self.lo[0]
        return (-self.lo[0] + self.hi[0]) / 2

m = MedianFinder()
out = []
for x in [5, 15, 1, 3]:
    m.add(x)
    out.append(m.median())
print(out)
\`\`\`

The same shape solves "IPO" style problems: one heap holds what you can afford, the other what you cannot yet.`);

T("Data structures", "k-way-merge", "K-way merge", "O(n log k)", `
Put the first item of each sorted list in a heap. Pop the smallest, then push the next item from the same list.

\`\`\`py
import heapq

def merge_k(lists):
    heap = [(lst[0], i, 0) for i, lst in enumerate(lists) if lst]
    heapq.heapify(heap)
    out = []
    while heap:
        val, i, j = heapq.heappop(heap)
        out.append(val)
        if j + 1 < len(lists[i]):
            heapq.heappush(heap, (lists[i][j + 1], i, j + 1))
    return out

print(merge_k([[1, 4, 5], [1, 3, 4], [2, 6]]))
\`\`\`

Use it for: merge k sorted lists, k-th smallest in a sorted matrix, smallest range covering k lists, k pairs with smallest sums.`);

T("Data structures", "trie", "Trie (prefix tree)", "Insert and search O(length of word)", `
\`\`\`py
class Trie:
    def __init__(self):
        self.root = {}
    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True                    # marks the end of a word
    def _walk(self, s):
        node = self.root
        for ch in s:
            if ch not in node:
                return None
            node = node[ch]
        return node
    def search(self, word):
        node = self._walk(word)
        return bool(node and "$" in node)
    def starts_with(self, prefix):
        return self._walk(prefix) is not None
    def complete(self, prefix):
        out = []
        def dfs(node, path):
            if "$" in node:
                out.append(prefix + path)
            for ch in sorted(k for k in node if k != "$"):
                dfs(node[ch], path + ch)
        start = self._walk(prefix)
        if start:
            dfs(start, "")
        return out

t = Trie()
for w in ["apple", "app", "apt", "bat"]:
    t.insert(w)
print(t.search("app"), t.search("ap"), t.starts_with("ap"), t.complete("ap"))
\`\`\`

- **Wildcard search** (\`.\` matches any letter): at a dot, try every child with DFS.
- **Word search on a grid**: walk the trie and the grid together so dead prefixes are abandoned early.
- **Maximum XOR**: a trie over the bits of each number; at each bit, go the opposite way if you can.`);

T("Data structures", "union-find", "Union-find (disjoint set union)", "Nearly O(1) per operation", `
Tracks which items belong to the same group. Each group is a tree; \`find\` returns the root. Two optimisations make it almost constant time: path compression and union by size.

\`\`\`py
class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n
        self.groups = n
    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]     # path compression
            x = self.parent[x]
        return x
    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False                 # already connected: this edge closes a cycle
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a
        self.size[a] += self.size[b]
        self.groups -= 1
        return True

d = DSU(5)
print(d.union(0, 1), d.union(1, 2), d.union(0, 2), d.groups, d.find(2) == d.find(0))
\`\`\`

Use it for: number of connected components, redundant connection (cycle in an undirected graph), accounts merge, Kruskal's minimum spanning tree, "are these two connected yet?" as edges arrive.

It cannot remove edges. For that, process the events in reverse and add edges instead.`);

T("Data structures", "lru-lfu", "LRU and LFU cache design", "get and put O(1)", `
**LRU** evicts the least recently used key. You need fast lookup (a dict) and fast reordering (a doubly linked list). Python's \`OrderedDict\` is exactly that pair.

\`\`\`py
from collections import OrderedDict, defaultdict

class LRUCache:
    def __init__(self, capacity):
        self.cap, self.d = capacity, OrderedDict()
    def get(self, key):
        if key not in self.d:
            return -1
        self.d.move_to_end(key)             # mark as most recent
        return self.d[key]
    def put(self, key, value):
        self.d[key] = value
        self.d.move_to_end(key)
        if len(self.d) > self.cap:
            self.d.popitem(last=False)      # evict the oldest

c = LRUCache(2)
c.put(1, 1); c.put(2, 2); c.get(1); c.put(3, 3)
print(c.get(2), c.get(1), c.get(3))
\`\`\`

**LFU** evicts the least frequently used key, breaking ties by least recent. Keep one ordered dict per frequency, and remember the smallest frequency in use.

\`\`\`py
from collections import OrderedDict, defaultdict

class LFUCache:
    def __init__(self, capacity):
        self.cap, self.val, self.freq = capacity, {}, {}
        self.groups, self.minf = defaultdict(OrderedDict), 0
    def _touch(self, key):
        f = self.freq[key]
        del self.groups[f][key]
        if not self.groups[f] and self.minf == f:
            self.minf += 1
        self.freq[key] = f + 1
        self.groups[f + 1][key] = None
    def get(self, key):
        if key not in self.val:
            return -1
        self._touch(key)
        return self.val[key]
    def put(self, key, value):
        if self.cap == 0:
            return
        if key in self.val:
            self.val[key] = value
            return self._touch(key)
        if len(self.val) == self.cap:
            old, _ = self.groups[self.minf].popitem(last=False)
            del self.val[old], self.freq[old]
        self.val[key], self.freq[key], self.minf = value, 1, 1
        self.groups[1][key] = None

c = LFUCache(2)
c.put(1, 1); c.put(2, 2); c.get(1); c.put(3, 3)
print(c.get(2), c.get(3), c.get(1))
\`\`\`

In an interview, be ready to write the doubly linked list by hand: two sentinel nodes, \`remove(node)\` and \`add_to_front(node)\`.`);

T("Data structures", "design-patterns-ds", "Design problems: combining structures", "varies", `
Design questions are solved by pairing structures so each covers the other's weakness.

- **Insert, delete, get random in O(1)**: a list of values plus a dict from value to its index. To delete, swap the value with the last one and pop.
- **Min stack**: each entry stores the minimum so far.
- **Time-based key-value store**: a dict of lists of \`(time, value)\`; binary search the list.
- **Hit counter / rate limiter**: a deque of timestamps; drop old ones from the left.
- **Browser history**: a list and a current index; visiting truncates the list.
- **Twitter feed**: per-user lists of \`(time, tweet)\`; merge the newest from followed users with a heap.
- **Autocomplete**: a trie whose nodes store their top suggestions.
- **Iterator over nested data**: a stack of iterators; flatten lazily.

\`\`\`py
import random

class RandomizedSet:
    def __init__(self):
        self.vals, self.pos = [], {}
    def insert(self, x):
        if x in self.pos:
            return False
        self.pos[x] = len(self.vals)
        self.vals.append(x)
        return True
    def remove(self, x):
        if x not in self.pos:
            return False
        i, last = self.pos[x], self.vals[-1]
        self.vals[i], self.pos[last] = last, i       # move the last value into the hole
        self.vals.pop()
        del self.pos[x]
        return True
    def get_random(self):
        return random.choice(self.vals)

s = RandomizedSet()
print(s.insert(1), s.insert(2), s.remove(1), s.insert(2), s.get_random())
\`\`\``);
T("Trees", "tree-traversals", "Tree traversals: recursive and iterative", "O(n) time, O(height) space", `
\`\`\`py
from collections import deque

class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

root = Node(4, Node(2, Node(1), Node(3)), Node(6, Node(5), Node(7)))

def inorder(node):                    # left, node, right: sorted order for a BST
    return inorder(node.left) + [node.val] + inorder(node.right) if node else []

def preorder_iter(root):              # node, left, right
    out, stack = [], [root]
    while stack:
        node = stack.pop()
        if node:
            out.append(node.val)
            stack.append(node.right)   # right first so left is processed first
            stack.append(node.left)
    return out

def inorder_iter(root):
    out, stack, cur = [], [], root
    while cur or stack:
        while cur:
            stack.append(cur)
            cur = cur.left
        cur = stack.pop()
        out.append(cur.val)
        cur = cur.right
    return out

def postorder_iter(root):             # left, right, node = reverse of (node, right, left)
    out, stack = [], [root]
    while stack:
        node = stack.pop()
        if node:
            out.append(node.val)
            stack.append(node.left)
            stack.append(node.right)
    return out[::-1]

def levels(root):
    out, q = [], deque([root])
    while q:
        out.append([n.val for n in q])
        for _ in range(len(q)):
            n = q.popleft()
            for c in (n.left, n.right):
                if c:
                    q.append(c)
    return out

print(inorder(root), preorder_iter(root))
print(inorder_iter(root), postorder_iter(root))
print(levels(root))
\`\`\`

- **Preorder**: copy or serialise a tree. **Inorder**: BST in sorted order. **Postorder**: when a node needs its children's answers first (height, delete, diameter).
- **Level order**: anything "per level": right side view, zigzag, level averages, minimum depth.
- **Vertical order**: BFS carrying a column number; left is column - 1, right is column + 1.`);

T("Trees", "tree-recursion", "The tree recursion recipe", "O(n)", `
Nearly every tree problem is: ask each child a question, combine the answers, return your own answer upward. Sometimes the value you return differs from the value you record as the best.

\`\`\`py
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

root = Node(1, Node(2, Node(4), Node(5)), Node(3))

def height(node):
    return 0 if not node else 1 + max(height(node.left), height(node.right))

def diameter(root):
    best = 0
    def depth(node):
        nonlocal best
        if not node:
            return 0
        l, r = depth(node.left), depth(node.right)
        best = max(best, l + r)        # record: path through this node
        return 1 + max(l, r)           # return: one branch only
    depth(root)
    return best

def is_balanced(root):
    def check(node):                   # returns height, or -1 if unbalanced
        if not node:
            return 0
        l, r = check(node.left), check(node.right)
        if l < 0 or r < 0 or abs(l - r) > 1:
            return -1
        return 1 + max(l, r)
    return check(root) >= 0

def path_sums(node, target, path=()):
    if not node:
        return []
    path = path + (node.val,)
    if not node.left and not node.right:
        return [list(path)] if sum(path) == target else []
    return path_sums(node.left, target, path) + path_sums(node.right, target, path)

print(height(root), diameter(root), is_balanced(root), path_sums(root, 7))
\`\`\`

- **Top-down**: pass information down as parameters (depth so far, allowed range, path).
- **Bottom-up**: return information up (height, sum, whether valid).
- **Same tree / mirror / subtree**: recurse on two nodes at once.
- **Maximum path sum**: return the best single branch, record branch + node + branch, and treat negative branches as 0.`);

T("Trees", "bst", "Binary search tree: search, insert, delete, validate", "O(height): O(log n) balanced, O(n) worst", `
\`\`\`py
class Node:
    def __init__(self, val):
        self.val, self.left, self.right = val, None, None

def insert(node, val):
    if not node:
        return Node(val)
    if val < node.val:
        node.left = insert(node.left, val)
    else:
        node.right = insert(node.right, val)
    return node

def search(node, val):
    while node and node.val != val:
        node = node.left if val < node.val else node.right
    return node is not None

def delete(node, val):
    if not node:
        return None
    if val < node.val:
        node.left = delete(node.left, val)
    elif val > node.val:
        node.right = delete(node.right, val)
    else:
        if not node.left:
            return node.right
        if not node.right:
            return node.left
        succ = node.right                # two children: copy the next larger value up
        while succ.left:
            succ = succ.left
        node.val = succ.val
        node.right = delete(node.right, succ.val)
    return node

def is_valid(node, lo=float("-inf"), hi=float("inf")):
    if not node:
        return True
    return lo < node.val < hi and is_valid(node.left, lo, node.val) and is_valid(node.right, node.val, hi)

def inorder(node):
    return inorder(node.left) + [node.val] + inorder(node.right) if node else []

root = None
for v in [5, 3, 8, 1, 4, 7, 9]:
    root = insert(root, v)
root = delete(root, 5)
print(inorder(root), search(root, 4), search(root, 5), is_valid(root))
\`\`\`

- **k-th smallest**: inorder traversal, stop at the k-th node.
- **Lowest common ancestor in a BST**: walk down from the root; the first node whose value lies between the two targets is the answer.
- **Inorder successor**: the leftmost node of the right subtree, or the last ancestor where you turned left.
- **Sorted array to BST**: the middle element is the root; recurse on each half.`);

T("Trees", "lca", "Lowest common ancestor", "O(n) one query; O(log n) per query with binary lifting", `
\`\`\`py
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def lca(node, p, q):
    if not node or node.val in (p, q):
        return node
    left, right = lca(node.left, p, q), lca(node.right, p, q)
    if left and right:
        return node                   # p and q are on different sides
    return left or right

root = Node(3, Node(5, Node(6), Node(2, Node(7), Node(4))), Node(1, Node(0), Node(8)))
print(lca(root, 5, 1).val, lca(root, 6, 4).val)
\`\`\`

## Many queries: binary lifting
Store for every node its ancestor 1, 2, 4, 8, … steps up. Lift the deeper node to the same depth, then lift both as far as possible without meeting.

\`\`\`py
def build(parent, depth, n):
    LOG = max(1, n.bit_length())
    up = [parent[:]]                                  # up[j][v] = ancestor 2^j above v
    for j in range(1, LOG):
        up.append([up[j - 1][up[j - 1][v]] for v in range(n)])
    def lca(a, b):
        if depth[a] < depth[b]:
            a, b = b, a
        diff = depth[a] - depth[b]
        for j in range(LOG):
            if diff >> j & 1:
                a = up[j][a]
        if a == b:
            return a
        for j in range(LOG - 1, -1, -1):
            if up[j][a] != up[j][b]:
                a, b = up[j][a], up[j][b]
        return up[0][a]
    return lca

#        0
#      1   2
#     3 4   5
parent = [0, 0, 0, 1, 1, 2]
depth = [0, 1, 1, 2, 2, 2]
f = build(parent, depth, 6)
print(f(3, 4), f(3, 5), f(4, 1))
\`\`\`

The distance between two nodes is \`depth[a] + depth[b] - 2 * depth[lca]\`.`);

T("Trees", "tree-build-serialize", "Build and serialise trees", "O(n)", `
\`\`\`py
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def build(preorder, inorder):
    pos = {v: i for i, v in enumerate(inorder)}
    it = iter(preorder)
    def go(lo, hi):
        if lo > hi:
            return None
        node = Node(next(it))           # the next preorder value is this subtree's root
        mid = pos[node.val]
        node.left = go(lo, mid - 1)
        node.right = go(mid + 1, hi)
        return node
    return go(0, len(inorder) - 1)

def serialize(node):
    return "#" if not node else f"{node.val},{serialize(node.left)},{serialize(node.right)}"

def deserialize(s):
    it = iter(s.split(","))
    def go():
        v = next(it)
        if v == "#":
            return None
        return Node(int(v), go(), go())
    return go()

t = build([3, 9, 20, 15, 7], [9, 3, 15, 20, 7])
s = serialize(t)
print(s, serialize(deserialize(s)) == s)
\`\`\`

- Preorder (or postorder) plus inorder defines a unique tree when values are distinct. Preorder plus postorder does not.
- Writing null markers makes one traversal enough.
- **Flatten to a linked list**: for each node, hang the right subtree off the rightmost node of the left subtree, then move the left subtree to the right.`);

T("Trees", "balanced-trees", "Balanced trees: AVL, red-black, B-tree, treap", "Search, insert, delete O(log n)", `
A plain BST degrades to a linked list if you insert sorted data. Balanced trees fix their shape after every change using **rotations**.

- **AVL tree**: the heights of the two subtrees of any node differ by at most 1. Strictly balanced, so lookups are fastest.
- **Red-black tree**: nodes are coloured so no path is more than twice as long as another. Fewer rotations than AVL; used by most language libraries for ordered maps.
- **B-tree / B+ tree**: each node holds many keys and has many children, so the tree is very shallow. Used by databases and file systems because each node is one disk page.
- **Treap**: a BST by key and a heap by random priority. Simple to code and balanced on average.
- **Splay tree**: moves each accessed node to the root; fast for repeated access.
- **Skip list**: a sorted linked list with random express lanes. O(log n) on average without rotations.

\`\`\`py
class Node:
    def __init__(self, key):
        self.key, self.left, self.right, self.h = key, None, None, 1

def h(n): return n.h if n else 0
def fix(n): n.h = 1 + max(h(n.left), h(n.right)); return n

def rot_right(y):
    x = y.left
    y.left, x.right = x.right, y
    fix(y); return fix(x)

def rot_left(x):
    y = x.right
    x.right, y.left = y.left, x
    fix(x); return fix(y)

def insert(n, key):
    if not n:
        return Node(key)
    if key < n.key:
        n.left = insert(n.left, key)
    else:
        n.right = insert(n.right, key)
    fix(n)
    bal = h(n.left) - h(n.right)
    if bal > 1:                                   # left heavy
        if key >= n.left.key:
            n.left = rot_left(n.left)             # left-right case
        return rot_right(n)
    if bal < -1:                                  # right heavy
        if key < n.right.key:
            n.right = rot_right(n.right)          # right-left case
        return rot_left(n)
    return n

root = None
for k in range(1, 16):                # sorted input would make a plain BST 15 deep
    root = insert(root, k)
print(root.key, root.h)
\`\`\`

Python has no built-in balanced tree. In interviews, a sorted list with \`bisect\` (O(n) insert, O(log n) search) or a heap is usually accepted; say so out loud.`);

T("Trees", "fenwick", "Fenwick tree (binary indexed tree)", "Update and prefix sum O(log n)", `
When the array changes between queries, a plain prefix-sum array costs O(n) per update. A Fenwick tree does both in O(log n) with a few lines.

\`\`\`py
class Fenwick:
    def __init__(self, n):
        self.t = [0] * (n + 1)
    def add(self, i, delta):          # a[i] += delta, 0-indexed
        i += 1
        while i < len(self.t):
            self.t[i] += delta
            i += i & -i               # jump to the next node that covers i
    def prefix(self, i):              # sum of a[0..i]
        i += 1
        s = 0
        while i:
            s += self.t[i]
            i -= i & -i               # strip the lowest set bit
        return s
    def range(self, l, r):
        return self.prefix(r) - (self.prefix(l - 1) if l else 0)

f = Fenwick(6)
for i, x in enumerate([3, 1, 4, 1, 5, 9]):
    f.add(i, x)
print(f.range(2, 4))
f.add(3, 10)
print(f.range(2, 4))
\`\`\`

Classic use: count how many smaller numbers appear to the right of each element (process from the right, indexing the tree by value rank).`);

T("Trees", "segment-tree", "Segment tree", "Build O(n), update and query O(log n)", `
A tree where each node stores the answer (sum, minimum, maximum, gcd) for a range. Any range is the union of O(log n) nodes.

\`\`\`py
class SegTree:
    def __init__(self, a, op=min, empty=float("inf")):
        self.n, self.op, self.empty = len(a), op, empty
        self.t = [empty] * self.n + a[:]
        for i in range(self.n - 1, 0, -1):
            self.t[i] = op(self.t[2 * i], self.t[2 * i + 1])
    def update(self, i, val):
        i += self.n
        self.t[i] = val
        while i > 1:
            i //= 2
            self.t[i] = self.op(self.t[2 * i], self.t[2 * i + 1])
    def query(self, l, r):            # inclusive l..r
        res, l, r = self.empty, l + self.n, r + self.n + 1
        while l < r:
            if l & 1:
                res = self.op(res, self.t[l]); l += 1
            if r & 1:
                r -= 1; res = self.op(res, self.t[r])
            l //= 2; r //= 2
        return res

st = SegTree([5, 2, 8, 1, 9, 3])
print(st.query(0, 2), st.query(2, 5))
st.update(3, 7)
print(st.query(2, 5))
\`\`\`

- **Fenwick or segment tree?** Fenwick for sums (shorter code); segment tree for min/max and anything that cannot be undone by subtraction.
- **Lazy propagation**: to update a whole range at once, store the pending change on a node and push it to the children only when you next visit them.
- **Sparse table**: for min/max on an array that never changes, precompute the answer for every range of length 2^k: O(n log n) build, O(1) query.`);

T("Trees", "sparse-table-sqrt", "Sparse table and square-root decomposition", "O(1) query / O(√n) query", `
\`\`\`py
def build_sparse(a):
    table = [a[:]]
    j = 1
    while (1 << j) <= len(a):
        prev = table[-1]
        table.append([min(prev[i], prev[i + (1 << (j - 1))]) for i in range(len(a) - (1 << j) + 1)])
        j += 1
    def query(l, r):                  # min of a[l..r]: two overlapping power-of-two ranges
        k = (r - l + 1).bit_length() - 1
        return min(table[k][l], table[k][r - (1 << k) + 1])
    return query

q = build_sparse([5, 2, 8, 1, 9, 3])
print(q(0, 2), q(2, 5), q(4, 5))
\`\`\`

## Square-root decomposition
Split the array into blocks of size about √n and store each block's sum. A query adds whole blocks plus the loose ends: O(√n). An update changes one element and one block: O(1). Simpler than a segment tree and flexible.

\`\`\`py
import math

class SqrtSum:
    def __init__(self, a):
        self.a, self.b = a[:], max(1, int(math.sqrt(len(a))))
        self.blocks = [sum(a[i:i + self.b]) for i in range(0, len(a), self.b)]
    def update(self, i, val):
        self.blocks[i // self.b] += val - self.a[i]
        self.a[i] = val
    def query(self, l, r):
        s = 0
        while l <= r:
            if l % self.b == 0 and l + self.b - 1 <= r:
                s += self.blocks[l // self.b]; l += self.b
            else:
                s += self.a[l]; l += 1
        return s

s = SqrtSum([3, 1, 4, 1, 5, 9, 2, 6, 5])
print(s.query(1, 7))
s.update(4, 0)
print(s.query(1, 7))
\`\`\`

**Mo's algorithm** uses the same idea for offline queries: sort the queries by block of the left end, then by right end, and slide a window between them. Total O((n + q) √n).`);

T("Trees", "n-ary-and-special", "N-ary trees, tries of bits, Morris traversal, threaded trees", "varies", `
- **N-ary tree**: each node has a list of children. Every recipe still works; loop over \`node.children\` instead of left and right.
- **Morris traversal**: inorder with O(1) extra space. Before going left, make the rightmost node of the left subtree point back to the current node; remove the link on the way back.
- **Tree diameter, any tree**: BFS from any node to find the farthest node A; BFS from A; the farthest distance is the diameter.
- **Rerooting**: compute an answer for one root, then move the root across each edge and adjust in O(1).
- **Euler tour**: record entry and exit times in a DFS; a subtree becomes a contiguous range, so subtree queries become range queries.

\`\`\`py
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def morris_inorder(root):
    out, cur = [], root
    while cur:
        if not cur.left:
            out.append(cur.val)
            cur = cur.right
        else:
            pred = cur.left
            while pred.right and pred.right is not cur:
                pred = pred.right
            if not pred.right:
                pred.right = cur          # thread back
                cur = cur.left
            else:
                pred.right = None         # remove the thread
                out.append(cur.val)
                cur = cur.right
    return out

from collections import deque
def tree_diameter(adj):
    def far(src):
        dist = {src: 0}
        q = deque([src])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if v not in dist:
                    dist[v] = dist[u] + 1
                    q.append(v)
        node = max(dist, key=dist.get)
        return node, dist[node]
    a, _ = far(0)
    return far(a)[1]

print(morris_inorder(Node(4, Node(2, Node(1), Node(3)), Node(6))))
print(tree_diameter({0: [1, 2], 1: [0, 3, 4], 2: [0], 3: [1], 4: [1, 5], 5: [4]}))
\`\`\``);
T("Graphs", "graph-representation", "Representing graphs", "Adjacency list: O(V + E) space", `
\`\`\`py
from collections import defaultdict

edges = [(0, 1), (0, 2), (1, 2), (2, 3)]

adj = defaultdict(list)               # adjacency list: the default choice
for u, v in edges:
    adj[u].append(v)
    adj[v].append(u)                  # leave this out for a directed graph

n = 4
matrix = [[0] * n for _ in range(n)]  # adjacency matrix: O(1) edge check, O(V²) space
for u, v in edges:
    matrix[u][v] = matrix[v][u] = 1

weighted = defaultdict(list)          # weighted: store (neighbour, weight)
for u, v, w in [(0, 1, 4), (0, 2, 1), (2, 1, 2)]:
    weighted[u].append((v, w))

print(dict(adj), matrix[1][2], dict(weighted))
\`\`\`

- **Adjacency list** for sparse graphs (most problems). **Matrix** when V is small (≤ about 400) or you need all pairs.
- A **grid** is a graph: each cell is a node, neighbours are up, down, left, right. No need to build anything.
- **Implicit graphs**: words that differ by one letter, lock combinations, board states. Generate neighbours on the fly.
- Terms: degree, directed, weighted, cycle, connected component, DAG (directed, no cycles), bipartite (two-colourable), tree (connected, V - 1 edges).`);

T("Graphs", "bfs-dfs", "BFS and DFS templates", "O(V + E)", `
\`\`\`py
from collections import deque

adj = {0: [1, 2], 1: [0, 3], 2: [0, 3], 3: [1, 2, 4], 4: [3], 5: []}

def bfs(src):                          # shortest distances in an unweighted graph
    dist = {src: 0}
    q = deque([src])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if v not in dist:          # mark when you add, not when you pop
                dist[v] = dist[u] + 1
                q.append(v)
    return dist

def dfs(u, seen):
    seen.add(u)
    for v in adj[u]:
        if v not in seen:
            dfs(v, seen)
    return seen

def components():
    seen, count = set(), 0
    for u in adj:
        if u not in seen:
            dfs(u, seen)
            count += 1
    return count

def path(src, dst):                    # rebuild the route with a parent map
    parent = {src: None}
    q = deque([src])
    while q:
        u = q.popleft()
        if u == dst:
            out = []
            while u is not None:
                out.append(u); u = parent[u]
            return out[::-1]
        for v in adj[u]:
            if v not in parent:
                parent[v] = u
                q.append(v)

print(bfs(0), components(), path(0, 4))
\`\`\`

## On a grid
\`\`\`py
def count_islands(grid):
    rows, cols, count = len(grid), len(grid[0]), 0
    def sink(r, c):
        if 0 <= r < rows and 0 <= c < cols and grid[r][c] == "1":
            grid[r][c] = "0"
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                sink(r + dr, c + dc)
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                count += 1
                sink(r, c)
    return count

print(count_islands([list("11000"), list("11000"), list("00100"), list("00011")]))
\`\`\`

- **BFS** for fewest steps. **DFS** for reachability, components, cycles, and anything needing the path so far.
- **Multi-source BFS**: put every source in the queue at distance 0 (rotting oranges, walls and gates, nearest 0).
- **BFS over states**: when you carry a key, remaining obstacles to break, or a bitmask, the node is \`(position, state)\`.
- **Bidirectional BFS**: search from both ends and meet in the middle; much smaller frontier.
- **Border trick**: for "surrounded regions", start from the border cells and mark what they reach.`);

T("Graphs", "cycle-bipartite", "Cycle detection and bipartite check", "O(V + E)", `
\`\`\`py
def has_cycle_directed(n, adj):
    state = [0] * n                    # 0 = unvisited, 1 = on the current path, 2 = finished
    def dfs(u):
        state[u] = 1
        for v in adj[u]:
            if state[v] == 1 or (state[v] == 0 and dfs(v)):
                return True            # reached a node on the current path: a back edge
        state[u] = 2
        return False
    return any(state[u] == 0 and dfs(u) for u in range(n))

def has_cycle_undirected(n, adj):
    seen = set()
    def dfs(u, parent):
        seen.add(u)
        for v in adj[u]:
            if v == parent:
                continue
            if v in seen or dfs(v, u):
                return True
        return False
    return any(u not in seen and dfs(u, -1) for u in range(n))

def is_bipartite(n, adj):
    colour = {}
    for s in range(n):
        if s in colour:
            continue
        colour[s] = 0
        stack = [s]
        while stack:
            u = stack.pop()
            for v in adj[u]:
                if v not in colour:
                    colour[v] = 1 - colour[u]
                    stack.append(v)
                elif colour[v] == colour[u]:
                    return False       # an odd cycle
    return True

print(has_cycle_directed(3, {0: [1], 1: [2], 2: [0]}), has_cycle_directed(3, {0: [1, 2], 1: [2], 2: []}))
print(has_cycle_undirected(3, {0: [1], 1: [0, 2], 2: [1]}))
print(is_bipartite(4, {0: [1, 3], 1: [0, 2], 2: [1, 3], 3: [0, 2]}), is_bipartite(3, {0: [1, 2], 1: [0, 2], 2: [0, 1]}))
\`\`\`

A graph is bipartite exactly when it has no cycle of odd length. Union-find also detects cycles in undirected graphs: an edge whose ends are already connected closes one.`);

T("Graphs", "topological-sort", "Topological sort", "O(V + E)", `
Order the nodes of a directed graph so every edge points forward. Possible only when there is no cycle.

\`\`\`py
from collections import deque

def topo_kahn(n, edges):               # edges: (before, after)
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in edges:
        adj[a].append(b)
        indeg[b] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else []     # shorter means a cycle

def topo_dfs(n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
    state, order = [0] * n, []
    def dfs(u):
        state[u] = 1
        for v in adj[u]:
            if state[v] == 1 or (state[v] == 0 and not dfs(v)):
                return False
        state[u] = 2
        order.append(u)                # add after all descendants
        return True
    if all(state[u] or dfs(u) for u in range(n)):
        return order[::-1]
    return []

e = [(0, 1), (0, 2), (1, 3), (2, 3)]
print(topo_kahn(4, e), topo_dfs(4, e), topo_kahn(2, [(0, 1), (1, 0)]))
\`\`\`

- **Kahn's algorithm** (queue of nodes with no remaining prerequisites) is the easiest to explain.
- Use a heap instead of a queue for the smallest order in dictionary order.
- **Longest path in a DAG / minimum semesters**: process in topological order and take \`dist[v] = max(dist[v], dist[u] + 1)\`.
- **Alien dictionary**: compare adjacent words; the first differing letters give an edge.`);

T("Graphs", "dijkstra", "Dijkstra's shortest path", "O(E log V)", `
BFS with a heap: always expand the closest unfinished node. Requires non-negative weights.

\`\`\`py
import heapq

def dijkstra(adj, src):
    dist = {src: 0}
    heap = [(0, src)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist.get(u, float("inf")):
            continue                   # a stale entry
        for v, w in adj.get(u, []):
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd
                heapq.heappush(heap, (nd, v))
    return dist

adj = {"A": [("B", 4), ("C", 1)], "C": [("B", 2), ("D", 5)], "B": [("D", 1)]}
print(dijkstra(adj, "A"))
\`\`\`

- **Path**: store \`parent[v] = u\` whenever you improve \`dist[v]\`.
- **Minimise the maximum edge** (path with minimum effort, swim in rising water): replace \`d + w\` with \`max(d, w)\`.
- **Maximise a probability**: multiply instead of add, and use a max-heap.
- **Limited stops**: make the state \`(node, stops used)\`.
- **0-1 BFS**: when weights are only 0 or 1, use a deque: push to the front for 0, to the back for 1. O(V + E).`);

T("Graphs", "bellman-ford", "Bellman-Ford and SPFA", "O(V × E)", `
Relax every edge V - 1 times. Slower than Dijkstra but handles negative weights, and one more round detects a negative cycle.

\`\`\`py
def bellman_ford(n, edges, src):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(n - 1):
        changed = False
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                changed = True
        if not changed:
            break
    for u, v, w in edges:
        if dist[u] + w < dist[v]:
            return None                # negative cycle reachable from src
    return dist

print(bellman_ford(4, [(0, 1, 4), (0, 2, 5), (1, 2, -3), (2, 3, 4)], 0))
print(bellman_ford(3, [(0, 1, 1), (1, 2, -1), (2, 1, -1)], 0))
\`\`\`

- **At most k edges** (cheapest flights within k stops): run k + 1 rounds, each reading from a copy of the previous round's distances.
- **SPFA**: keep a queue of nodes whose distance just improved and relax only their edges. Fast in practice, same worst case.`);

T("Graphs", "floyd-warshall", "Floyd-Warshall (all pairs)", "O(V³) time, O(V²) space", `
For each possible middle node k, check whether going through k shortens the route from i to j.

\`\`\`py
def floyd_warshall(n, edges):
    INF = float("inf")
    d = [[0 if i == j else INF for j in range(n)] for i in range(n)]
    for u, v, w in edges:
        d[u][v] = min(d[u][v], w)
    for k in range(n):                 # k must be the outer loop
        for i in range(n):
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    return d

for row in floyd_warshall(4, [(0, 1, 3), (1, 2, 1), (0, 2, 7), (2, 3, 2)]):
    print(row)
\`\`\`

Use it when V ≤ about 400 and you need every pair, or for **transitive closure** ("is j reachable from i?") with \`or\` and \`and\` instead of \`min\` and \`+\`. A negative value on the diagonal means a negative cycle.

**Which shortest-path algorithm?**
- Unweighted: BFS.
- Weights 0 or 1: 0-1 BFS.
- Non-negative weights: Dijkstra.
- Negative weights or a limit on edges: Bellman-Ford.
- All pairs, small V: Floyd-Warshall.
- DAG: one pass in topological order.`);

T("Graphs", "mst", "Minimum spanning tree: Kruskal and Prim", "O(E log E)", `
The cheapest set of edges that connects every node.

\`\`\`py
import heapq

def kruskal(n, edges):                 # sort edges, add each one that joins two groups
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total, used = 0, 0
    for w, u, v in sorted((w, u, v) for u, v, w in edges):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            total += w
            used += 1
    return total if used == n - 1 else -1

def prim(n, adj):                      # grow one tree, always taking the cheapest edge out
    seen, total = set(), 0
    heap = [(0, 0)]
    while heap and len(seen) < n:
        w, u = heapq.heappop(heap)
        if u in seen:
            continue
        seen.add(u)
        total += w
        for v, wv in adj[u]:
            if v not in seen:
                heapq.heappush(heap, (wv, v))
    return total

edges = [(0, 1, 4), (0, 2, 1), (1, 2, 2), (1, 3, 5), (2, 3, 8)]
adj = {i: [] for i in range(4)}
for u, v, w in edges:
    adj[u].append((v, w)); adj[v].append((u, w))
print(kruskal(4, edges), prim(4, adj))
\`\`\`

- **Kruskal** is natural with an edge list; **Prim** with an adjacency list or a dense graph (min cost to connect all points).
- Both are greedy and correct because the cheapest edge crossing any cut is always safe to take.`);

T("Graphs", "scc", "Strongly connected components, bridges, articulation points", "O(V + E)", `
In a directed graph, a strongly connected component is a group where every node can reach every other.

\`\`\`py
import sys
sys.setrecursionlimit(10000)

def tarjan_scc(n, adj):
    index, low, on_stack, stack, out = {}, {}, set(), [], []
    def dfs(u):
        index[u] = low[u] = len(index)
        stack.append(u); on_stack.add(u)
        for v in adj[u]:
            if v not in index:
                dfs(v)
                low[u] = min(low[u], low[v])
            elif v in on_stack:
                low[u] = min(low[u], index[v])
        if low[u] == index[u]:          # u is the root of a component
            comp = []
            while True:
                v = stack.pop(); on_stack.discard(v); comp.append(v)
                if v == u:
                    break
            out.append(sorted(comp))
    for u in range(n):
        if u not in index:
            dfs(u)
    return out

def bridges(n, adj):                    # undirected edges whose removal disconnects the graph
    disc, low, out = {}, {}, []
    def dfs(u, parent):
        disc[u] = low[u] = len(disc)
        for v in adj[u]:
            if v == parent:
                continue
            if v in disc:
                low[u] = min(low[u], disc[v])
            else:
                dfs(v, u)
                low[u] = min(low[u], low[v])
                if low[v] > disc[u]:    # v's subtree cannot climb above u without this edge
                    out.append((u, v))
    for u in range(n):
        if u not in disc:
            dfs(u, -1)
    return out

print(tarjan_scc(5, {0: [1], 1: [2], 2: [0, 3], 3: [4], 4: []}))
print(bridges(5, {0: [1, 2], 1: [0, 2], 2: [0, 1, 3], 3: [2, 4], 4: [3]}))
\`\`\`

- **Kosaraju's algorithm** is the alternative: DFS to get finish order, reverse every edge, DFS again in reverse finish order; each tree in the second pass is one component.
- Collapsing each component to one node always gives a DAG.
- **Articulation point**: a node whose removal disconnects the graph: a non-root \`u\` with a child \`v\` where \`low[v] >= disc[u]\`, or a root with two or more DFS children.
- **2-SAT**: each variable and its negation are nodes; a clause (a or b) adds edges not-a → b and not-b → a. Satisfiable exactly when no variable shares a component with its negation.`);

T("Graphs", "euler-hamilton", "Eulerian and Hamiltonian paths", "Euler O(E); Hamilton O(2ⁿ n²)", `
- **Eulerian path** uses every **edge** exactly once. Undirected: exists when the graph is connected and 0 or 2 nodes have odd degree. Directed: at most one node with out − in = 1 (the start) and one with in − out = 1 (the end).
- **Hamiltonian path** visits every **node** exactly once. No fast algorithm is known; use bitmask DP for n ≤ about 20.

\`\`\`py
from collections import defaultdict

def euler_path(tickets, start):        # Hierholzer: reconstruct itinerary
    adj = defaultdict(list)
    for a, b in sorted(tickets, reverse=True):
        adj[a].append(b)               # smallest destination is popped first
    route = []
    def dfs(u):
        while adj[u]:
            dfs(adj[u].pop())
        route.append(u)                # add when stuck: builds the path backwards
    dfs(start)
    return route[::-1]

def hamiltonian_paths(n, adj):         # count paths that visit every node once
    dp = [[0] * n for _ in range(1 << n)]
    for i in range(n):
        dp[1 << i][i] = 1
    for mask in range(1 << n):
        for last in range(n):
            if dp[mask][last]:
                for nxt in adj[last]:
                    if not mask >> nxt & 1:
                        dp[mask | 1 << nxt][nxt] += dp[mask][last]
    return sum(dp[(1 << n) - 1])

print(euler_path([["JFK", "SFO"], ["JFK", "ATL"], ["SFO", "ATL"], ["ATL", "JFK"], ["ATL", "SFO"]], "JFK"))
print(hamiltonian_paths(4, {0: [1, 2], 1: [0, 2, 3], 2: [0, 1, 3], 3: [1, 2]}))
\`\`\`

- **Travelling salesman** is the same bitmask DP with distances and \`min\`.
- **De Bruijn sequence** (crack the safe) is an Eulerian circuit on the graph of (n − 1)-digit states.
- **Knight's tour** is a Hamiltonian path; solve it with backtracking and "fewest onward moves first".`);

T("Graphs", "flow-matching", "Maximum flow, minimum cut, bipartite matching", "Edmonds-Karp O(V × E²)", `
Each edge has a capacity. Maximum flow is the most that can be sent from source to sink. Repeatedly find a path with spare capacity (using BFS) and push flow along it; reverse edges let later paths undo earlier choices.

\`\`\`py
from collections import deque

def max_flow(n, edges, s, t):
    cap = [[0] * n for _ in range(n)]
    for u, v, c in edges:
        cap[u][v] += c
    flow = 0
    while True:
        parent = [-1] * n
        parent[s] = s
        q = deque([s])
        while q and parent[t] == -1:
            u = q.popleft()
            for v in range(n):
                if parent[v] == -1 and cap[u][v] > 0:
                    parent[v] = u
                    q.append(v)
        if parent[t] == -1:
            return flow
        push, v = float("inf"), t
        while v != s:
            push = min(push, cap[parent[v]][v]); v = parent[v]
        v = t
        while v != s:
            cap[parent[v]][v] -= push
            cap[v][parent[v]] += push          # reverse edge
            v = parent[v]
        flow += push

print(max_flow(4, [(0, 1, 3), (0, 2, 2), (1, 2, 1), (1, 3, 2), (2, 3, 3)], 0, 3))
\`\`\`

- **Max-flow min-cut theorem**: the maximum flow equals the smallest total capacity of edges whose removal separates source from sink.
- **Bipartite matching** (assign workers to jobs): source → each worker → jobs they can do → sink, all with capacity 1. The flow is the number of matches.
- **Edge-disjoint paths**: give every edge capacity 1.

\`\`\`py
def max_matching(left, adj):           # Kuhn's augmenting paths
    match = {}
    def try_assign(u, seen):
        for v in adj[u]:
            if v in seen:
                continue
            seen.add(v)
            if v not in match or try_assign(match[v], seen):
                match[v] = u
                return True
        return False
    return sum(try_assign(u, set()) for u in left)

print(max_matching([0, 1, 2], {0: ["a", "b"], 1: ["a"], 2: ["b", "c"]}))
\`\`\``);

T("Graphs", "a-star", "A* search and other path-finding ideas", "depends on the heuristic", `
A* is Dijkstra with a hint: order the heap by \`cost so far + estimated cost to the goal\`. If the estimate never overstates the true cost, the first time you pop the goal is optimal.

\`\`\`py
import heapq

def a_star(grid, start, goal):
    rows, cols = len(grid), len(grid[0])
    est = lambda p: abs(p[0] - goal[0]) + abs(p[1] - goal[1])      # Manhattan distance
    best = {start: 0}
    heap = [(est(start), 0, start)]
    while heap:
        _, g, (r, c) = heapq.heappop(heap)
        if (r, c) == goal:
            return g
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0 and g + 1 < best.get((nr, nc), 1e9):
                best[(nr, nc)] = g + 1
                heapq.heappush(heap, (g + 1 + est((nr, nc)), g + 1, (nr, nc)))
    return -1

grid = [[0, 0, 0, 0],
        [1, 1, 0, 1],
        [0, 0, 0, 0],
        [0, 1, 1, 0]]
print(a_star(grid, (0, 0), (3, 3)))
\`\`\`

- **Flood fill**: DFS or BFS from one cell, recolouring connected cells of the same colour.
- **Iterative deepening**: DFS with a depth limit that grows by one each round; BFS's answer with DFS's memory.
- **Johnson's algorithm**: all-pairs shortest paths on sparse graphs with negative edges: one Bellman-Ford to reweight, then Dijkstra from every node.`);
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
T("Strings", "string-basics", "String techniques", "mostly O(n)", `
\`\`\`py
from collections import Counter

def is_palindrome(s):
    t = [c.lower() for c in s if c.isalnum()]
    return t == t[::-1]

def is_anagram(a, b):
    return Counter(a) == Counter(b)

def group_anagrams(words):
    groups = {}
    for w in words:
        groups.setdefault("".join(sorted(w)), []).append(w)
    return list(groups.values())

def longest_palindrome(s):             # expand around each of the 2n - 1 centres: O(n²)
    best = ""
    for i in range(len(s)):
        for l, r in ((i, i), (i, i + 1)):
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l -= 1; r += 1
            if r - l - 1 > len(best):
                best = s[l + 1:r]
    return best

def compress(s):                       # run-length encoding
    out, i = [], 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        out.append(s[i] + (str(j - i) if j - i > 1 else ""))
        i = j
    return "".join(out)

def atoi(s):
    s = s.strip()
    sign = -1 if s[:1] == "-" else 1
    num = 0
    for ch in s[1:] if s[:1] in "+-" else s:
        if not ch.isdigit():
            break
        num = num * 10 + int(ch)
    return max(-2**31, min(2**31 - 1, sign * num))

print(is_palindrome("A man, a plan, a canal: Panama"), is_anagram("listen", "silent"))
print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))
print(longest_palindrome("babad"), compress("aaabccdddd"), atoi("  -42abc"))
\`\`\`

- Strings are immutable. Build a list and \`"".join\` it; \`s += ch\` in a loop is O(n²).
- A count of 26 letters as a tuple is a hashable signature for anagrams without sorting.
- \`ord("a")\` is 97; \`chr(ord("a") + 1)\` is \`"b"\`.
- **Rotation check**: \`b\` is a rotation of \`a\` when the lengths match and \`b in a + a\`.
- **Stack decoding** (\`3[a2[c]]\`): push the current string and count at \`[\`, pop and repeat at \`]\`.`);

T("Strings", "kmp", "KMP string matching", "O(n + m)", `
The naive search restarts after a mismatch. KMP never moves backwards in the text: a table tells it how much of the pattern still matches.

\`lps[i]\` is the length of the longest proper prefix of \`pattern[:i + 1]\` that is also its suffix.

\`\`\`py
def build_lps(p):
    lps, k = [0] * len(p), 0
    for i in range(1, len(p)):
        while k and p[i] != p[k]:
            k = lps[k - 1]             # fall back to a shorter border
        if p[i] == p[k]:
            k += 1
        lps[i] = k
    return lps

def find_all(text, p):
    lps, k, out = build_lps(p), 0, []
    for i, ch in enumerate(text):
        while k and ch != p[k]:
            k = lps[k - 1]
        if ch == p[k]:
            k += 1
        if k == len(p):
            out.append(i - k + 1)
            k = lps[k - 1]
    return out

def repeated_pattern(s):               # is s made of a repeated block?
    k = build_lps(s)[-1]
    return k > 0 and len(s) % (len(s) - k) == 0

print(build_lps("aabaaab"), find_all("abababcabab", "abab"), repeated_pattern("abcabcabc"))
\`\`\`

The same table gives: the shortest palindrome by adding characters in front (\`lps\` of \`s + "#" + reversed s\`), and the longest prefix that is also a suffix.`);

T("Strings", "rabin-karp", "Rabin-Karp and rolling hash", "O(n + m) average", `
Hash the pattern, then slide a window over the text updating the hash in O(1). Compare the strings only when the hashes match.

\`\`\`py
def find(text, p, base=256, mod=1_000_000_007):
    n, m = len(text), len(p)
    if m > n:
        return -1
    high = pow(base, m - 1, mod)
    hp = ht = 0
    for i in range(m):
        hp = (hp * base + ord(p[i])) % mod
        ht = (ht * base + ord(text[i])) % mod
    for i in range(n - m + 1):
        if hp == ht and text[i:i + m] == p:
            return i
        if i + m < n:
            ht = ((ht - ord(text[i]) * high) * base + ord(text[i + m])) % mod
    return -1

def longest_repeated_substring(s):     # binary search the length, hash every window
    def has(length):
        seen = set()
        for i in range(len(s) - length + 1):
            w = s[i:i + length]        # Python hashes the slice; a rolling hash avoids the copy
            if w in seen:
                return w
            seen.add(w)
        return ""
    lo, hi, best = 1, len(s) - 1, ""
    while lo <= hi:
        mid = (lo + hi) // 2
        w = has(mid)
        if w:
            best, lo = w, mid + 1
        else:
            hi = mid - 1
    return best

print(find("the quick brown fox", "brown"), longest_repeated_substring("banana"))
\`\`\`

Use a rolling hash for: repeated DNA sequences, longest duplicate substring, comparing many substrings for equality in O(1) each (with prefix hashes).`);

T("Strings", "z-manacher", "Z algorithm and Manacher's algorithm", "O(n)", `
**Z array**: \`z[i]\` is the length of the longest substring starting at i that matches a prefix of the string. Search by building Z for \`pattern + "$" + text\`.

\`\`\`py
def z_array(s):
    n, l, r = len(s), 0, 0
    z = [0] * n
    for i in range(1, n):
        if i < r:
            z[i] = min(r - i, z[i - l])       # reuse what the current match box already knows
        while i + z[i] < n and s[z[i]] == s[i + z[i]]:
            z[i] += 1
        if i + z[i] > r:
            l, r = i, i + z[i]
    return z

def z_find(text, p):
    z = z_array(p + "$" + text)
    return [i - len(p) - 1 for i in range(len(p) + 1, len(z)) if z[i] == len(p)]

print(z_array("aabxaab"), z_find("abababcabab", "abab"))
\`\`\`

**Manacher**: the longest palindromic substring in O(n). Insert separators so every palindrome has odd length, then reuse the mirror of each centre inside the rightmost palindrome found so far.

\`\`\`py
def manacher(s):
    t = "#" + "#".join(s) + "#"
    p, centre, right = [0] * len(t), 0, 0
    for i in range(len(t)):
        if i < right:
            p[i] = min(right - i, p[2 * centre - i])
        while i - p[i] - 1 >= 0 and i + p[i] + 1 < len(t) and t[i - p[i] - 1] == t[i + p[i] + 1]:
            p[i] += 1
        if i + p[i] > right:
            centre, right = i, i + p[i]
    k = max(range(len(t)), key=p.__getitem__)
    return s[(k - p[k]) // 2:(k + p[k]) // 2]

print(manacher("forgeeksskeegfor"))
\`\`\``);

T("Strings", "suffix-aho", "Suffix array, Aho-Corasick, Boyer-Moore", "varies", `
- **Suffix array**: all suffixes of a string in sorted order, stored as their start positions. Any substring is a prefix of some suffix, so you can binary search for it. Neighbouring suffixes share long prefixes (the LCP array), which gives the longest repeated substring and the number of distinct substrings.
- **Aho-Corasick**: search for many patterns at once. Build a trie of the patterns and add "failure links" (KMP generalised to a trie). One pass over the text finds every match.
- **Boyer-Moore**: compare the pattern from its last character and skip ahead using the mismatched character; often sub-linear in practice.
- **Suffix tree / automaton**: a compressed trie of all suffixes; O(n) to build, but long to code. Know that it exists.

\`\`\`py
def suffix_array(s):                   # simple O(n² log n) version; fine for interviews
    return sorted(range(len(s)), key=lambda i: s[i:])

def lcp_array(s, sa):
    def common(a, b):
        k = 0
        while a + k < len(s) and b + k < len(s) and s[a + k] == s[b + k]:
            k += 1
        return k
    return [common(sa[i - 1], sa[i]) for i in range(1, len(sa))]

def distinct_substrings(s):
    sa = suffix_array(s)
    return len(s) * (len(s) + 1) // 2 - sum(lcp_array(s, sa))

from collections import deque
def aho_corasick(text, words):
    trie, fail, out = [{}], [0], [[]]
    for w in words:
        node = 0
        for ch in w:
            if ch not in trie[node]:
                trie[node][ch] = len(trie)
                trie.append({}); fail.append(0); out.append([])
            node = trie[node][ch]
        out[node].append(w)
    q = deque(trie[0].values())
    while q:
        u = q.popleft()
        for ch, v in trie[u].items():
            f = fail[u]
            while f and ch not in trie[f]:
                f = fail[f]
            fail[v] = trie[f].get(ch, 0)
            out[v] += out[fail[v]]
            q.append(v)
    found, node = [], 0
    for i, ch in enumerate(text):
        while node and ch not in trie[node]:
            node = fail[node]
        node = trie[node].get(ch, 0)
        found += [(i - len(w) + 1, w) for w in out[node]]
    return found

print(suffix_array("banana"), distinct_substrings("banana"))
print(aho_corasick("ushers", ["he", "she", "his", "hers"]))
\`\`\``);
T("Math & number theory", "gcd-primes", "GCD, LCM, primes, sieve, factorisation", "gcd O(log n), sieve O(n log log n)", `
\`\`\`py
def gcd(a, b):                         # Euclid: gcd(a, b) = gcd(b, a mod b)
    while b:
        a, b = b, a % b
    return a

def lcm(a, b):
    return a // gcd(a, b) * b

def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:                  # a factor above the square root pairs with one below it
        if n % i == 0:
            return False
        i += 1
    return True

def sieve(n):                          # all primes up to n
    ok = [True] * (n + 1)
    ok[0:2] = [False, False]
    for i in range(2, int(n ** 0.5) + 1):
        if ok[i]:
            for j in range(i * i, n + 1, i):
                ok[j] = False
    return [i for i, v in enumerate(ok) if v]

def factorise(n):
    out, d = [], 2
    while d * d <= n:
        while n % d == 0:
            out.append(d); n //= d
        d += 1
    return out + ([n] if n > 1 else [])

def divisors(n):
    small = [d for d in range(1, int(n ** 0.5) + 1) if n % d == 0]
    return sorted(set(small + [n // d for d in small]))

def extended_gcd(a, b):                # returns g, x, y with a*x + b*y = g
    if b == 0:
        return a, 1, 0
    g, x, y = extended_gcd(b, a % b)
    return g, y, x - a // b * y

print(gcd(48, 18), lcm(4, 6), is_prime(97), sieve(30))
print(factorise(360), divisors(36), extended_gcd(30, 12))
\`\`\`

- If n = p₁^a × p₂^b × …, it has (a + 1)(b + 1)… divisors.
- **Euler's totient** φ(n) counts numbers below n that share no factor with n: multiply n by (1 − 1/p) for each distinct prime p.
- The number of primes up to n is about n / ln n.
- Python has \`math.gcd\`, \`math.lcm\`, \`math.isqrt\`.`);

T("Math & number theory", "modular", "Modular arithmetic", "pow O(log n)", `
When the answer "may be very large, return it modulo 10⁹ + 7", take the remainder after every addition and multiplication.

\`\`\`py
MOD = 10**9 + 7

def power(base, exp, mod):             # square and multiply; same as pow(base, exp, mod)
    result = 1
    base %= mod
    while exp:
        if exp & 1:
            result = result * base % mod
        base = base * base % mod
        exp >>= 1
    return result

def inverse(a, mod=MOD):               # Fermat: a^(mod-2) when mod is prime
    return pow(a, mod - 2, mod)

def make_choose(n, mod=MOD):           # precompute factorials: each nCr is then O(1)
    fact = [1] * (n + 1)
    for i in range(1, n + 1):
        fact[i] = fact[i - 1] * i % mod
    inv = [1] * (n + 1)
    inv[n] = pow(fact[n], mod - 2, mod)
    for i in range(n, 0, -1):
        inv[i - 1] = inv[i] * i % mod
    return lambda n, r: fact[n] * inv[r] % mod * inv[n - r] % mod if 0 <= r <= n else 0

choose = make_choose(1000)
print(power(2, 100, MOD), pow(2, 100, MOD), 3 * inverse(3) % MOD, choose(10, 3), choose(1000, 500))
\`\`\`

- \`(a + b) % m\`, \`(a − b) % m\` and \`(a × b) % m\` can be done piece by piece. **Division cannot**: multiply by the modular inverse instead.
- Python's \`%\` always returns a non-negative result for a positive modulus.
- **Chinese remainder theorem**: remainders for several pairwise coprime moduli determine one value modulo their product.
- **Matrix exponentiation**: raise a transition matrix to the n-th power to get the n-th term of a linear recurrence (Fibonacci) in O(log n).

\`\`\`py
def fib(n, mod=10**9 + 7):
    def mul(a, b):
        return [[sum(a[i][k] * b[k][j] for k in range(2)) % mod for j in range(2)] for i in range(2)]
    result, m = [[1, 0], [0, 1]], [[1, 1], [1, 0]]
    while n:
        if n & 1:
            result = mul(result, m)
        m = mul(m, m)
        n >>= 1
    return result[0][1]

print([fib(i) for i in range(10)], fib(10**18))
\`\`\``);

T("Math & number theory", "combinatorics", "Counting: permutations, combinations, Catalan, inclusion-exclusion", "reference", `
- **Product rule**: independent choices multiply. **Sum rule**: exclusive cases add.
- **Permutations** of n distinct items: n!. Choosing r in order: n! / (n − r)!.
- **Combinations**: C(n, r) = n! / (r! (n − r)!). Pascal: C(n, r) = C(n − 1, r − 1) + C(n − 1, r).
- **With repeats** (word with repeated letters): n! divided by the factorial of each letter's count.
- **Stars and bars**: ways to split n identical items into k groups: C(n + k − 1, k − 1).
- **Catalan numbers** 1, 1, 2, 5, 14, 42: balanced bracket strings, binary search trees with n nodes, ways to triangulate a polygon. C(2n, n) / (n + 1).
- **Derangements** (no item in its own place): D(n) = (n − 1)(D(n − 1) + D(n − 2)).
- **Inclusion-exclusion**: |A ∪ B| = |A| + |B| − |A ∩ B|; with more sets, alternate signs.
- **Pigeonhole**: n + 1 items in n boxes means some box holds two.
- **Grid paths** from corner to corner moving right or down: C(rows + cols − 2, rows − 1).

\`\`\`py
from math import comb, factorial, perm

def pascal(n):
    rows = [[1]]
    for _ in range(n - 1):
        prev = rows[-1]
        rows.append([1] + [prev[i] + prev[i + 1] for i in range(len(prev) - 1)] + [1])
    return rows

def catalan(n):
    return comb(2 * n, n) // (n + 1)

def derangements(n):
    a, b = 1, 0                        # D(0), D(1)
    for i in range(2, n + 1):
        a, b = b, (i - 1) * (a + b)
    return b if n else 1

def divisible_by_any(n, primes):       # inclusion-exclusion over subsets of primes
    total = 0
    for mask in range(1, 1 << len(primes)):
        prod, bits = 1, 0
        for i, p in enumerate(primes):
            if mask >> i & 1:
                prod *= p; bits += 1
        total += (n // prod) * (1 if bits % 2 else -1)
    return total

def kth_permutation(n, k):             # k is 1-indexed
    items, k, out = list(range(1, n + 1)), k - 1, []
    for i in range(n, 0, -1):
        idx, k = divmod(k, factorial(i - 1))
        out.append(items.pop(idx))
    return out

print(pascal(5)[-1], perm(5, 2), comb(5, 2), [catalan(i) for i in range(6)], derangements(4))
print(divisible_by_any(100, [2, 3, 5]), kth_permutation(3, 3))
\`\`\``);

T("Math & number theory", "probability-random", "Probability, expected value, random sampling", "reference", `
- **Probability** = favourable outcomes ÷ all equally likely outcomes.
- **Complement**: P(at least one) = 1 − P(none).
- **Independent events**: P(A and B) = P(A) × P(B).
- **Conditional**: P(A given B) = P(A and B) ÷ P(B).
- **Expected value**: the sum of value × probability. Expected values add, even for dependent events (linearity of expectation).
- **Geometric**: if each try succeeds with probability p, the expected number of tries is 1 / p.

\`\`\`py
import random

def shuffle(a):                        # Fisher-Yates: every order equally likely
    for i in range(len(a) - 1, 0, -1):
        j = random.randint(0, i)
        a[i], a[j] = a[j], a[i]
    return a

def reservoir_sample(stream, k):       # k items from a stream of unknown length, each equally likely
    out = []
    for i, x in enumerate(stream):
        if i < k:
            out.append(x)
        else:
            j = random.randint(0, i)
            if j < k:
                out[j] = x
    return out

def weighted_pick(weights):            # prefix sums + binary search
    import bisect, itertools
    pre = list(itertools.accumulate(weights))
    return bisect.bisect_right(pre, random.random() * pre[-1])

def rand10(rand7):                     # rejection sampling
    while True:
        v = (rand7() - 1) * 7 + rand7()          # uniform over 1..49
        if v <= 40:
            return (v - 1) % 10 + 1

random.seed(1)
print(shuffle(list(range(6))), reservoir_sample(range(100), 3))
counts = [0, 0, 0]
for _ in range(6000):
    counts[weighted_pick([1, 2, 3])] += 1
print(counts, sorted({rand10(lambda: random.randint(1, 7)) for _ in range(500)}))
\`\`\`

**Birthday paradox**: with 23 people, two share a birthday more often than not. In general collisions appear after about √n random picks from n values, which is why hash collisions arrive sooner than intuition suggests.`);

T("Math & number theory", "number-tricks", "Number tricks: digits, bases, overflow, big numbers", "O(digits)", `
\`\`\`py
def digits(n):
    out = []
    while n:
        n, d = divmod(n, 10)
        out.append(d)
    return out[::-1]

def reverse_int(x):
    sign = -1 if x < 0 else 1
    r = int(str(abs(x))[::-1]) * sign
    return r if -2**31 <= r < 2**31 else 0

def to_base(n, b):
    if n == 0:
        return "0"
    out = []
    while n:
        n, d = divmod(n, b)
        out.append("0123456789abcdef"[d])
    return "".join(reversed(out))

def add_strings(a, b):                 # schoolbook addition with a carry
    i, j, carry, out = len(a) - 1, len(b) - 1, 0, []
    while i >= 0 or j >= 0 or carry:
        s = carry + (int(a[i]) if i >= 0 else 0) + (int(b[j]) if j >= 0 else 0)
        out.append(str(s % 10)); carry = s // 10
        i -= 1; j -= 1
    return "".join(reversed(out))

def multiply_strings(a, b):
    res = [0] * (len(a) + len(b))
    for i in range(len(a) - 1, -1, -1):
        for j in range(len(b) - 1, -1, -1):
            cur = res[i + j + 1] + int(a[i]) * int(b[j])
            res[i + j + 1] = cur % 10
            res[i + j] += cur // 10
    return "".join(map(str, res)).lstrip("0") or "0"

def int_sqrt(x):                       # binary search: largest r with r*r <= x
    lo, hi = 0, x
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if mid * mid <= x:
            lo = mid
        else:
            hi = mid - 1
    return lo

def is_happy(n):                       # cycle detection on a number sequence
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(d) ** 2 for d in str(n))
    return n == 1

def roman_to_int(s):
    v = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
    return sum(-v[c] if i + 1 < len(s) and v[c] < v[s[i + 1]] else v[c] for i, c in enumerate(s))

print(digits(9045), reverse_int(-123), to_base(255, 2), to_base(255, 16), int("ff", 16))
print(add_strings("999", "27"), multiply_strings("123", "456"), int_sqrt(17), is_happy(19), roman_to_int("MCMXCIV"))
\`\`\`

- Python integers never overflow, but interviews often ask you to respect the 32-bit range −2³¹ to 2³¹ − 1.
- \`//\` rounds down, so \`-7 // 2\` is −4. Use \`int(a / b)\` to round toward zero.
- Sum of 1..n is n(n + 1)/2. Sum of a geometric series 1 + r + … + rⁿ is (rⁿ⁺¹ − 1)/(r − 1).
- Trailing zeros of n! = n//5 + n//25 + n//125 + …`);

T("Math & number theory", "game-theory", "Game theory: Nim and Grundy numbers", "reference", `
In a two-player game where the last player able to move wins, every position is **winning** (some move leads to a losing position for the opponent) or **losing** (every move leads to a winning position for the opponent).

\`\`\`py
from functools import lru_cache

def wins_take_1_to_3(n):               # take 1-3 stones; taking the last stone wins
    return n % 4 != 0

@lru_cache(maxsize=None)
def wins(n, moves=(1, 3, 4)):          # general version: try every move
    return any(m <= n and not wins(n - m, moves) for m in moves)

def nim(piles):                        # several piles, take any amount from one: XOR decides
    x = 0
    for p in piles:
        x ^= p
    return x != 0                      # True = the player to move wins

def grundy(n, moves=(1, 3, 4)):
    g = [0] * (n + 1)
    for i in range(1, n + 1):
        reach = {g[i - m] for m in moves if m <= i}
        g[i] = next(v for v in range(len(reach) + 1) if v not in reach)    # mex
    return g

print([wins_take_1_to_3(n) for n in range(1, 9)])
print([wins(n) for n in range(8)], nim([3, 4, 5]), nim([1, 2, 3]), grundy(8))
\`\`\`

- **Nim**: the first player wins exactly when the XOR of the pile sizes is not zero; the winning move makes it zero.
- **Sprague-Grundy**: every position has a Grundy number, the smallest non-negative integer not among its moves' Grundy numbers (mex). A position is losing when its number is 0. For several independent games, XOR their numbers.
- For games on scores (take from either end), use DP on the score difference instead.`);

T("Math & number theory", "geometry", "Geometry: cross product, areas, convex hull", "hull O(n log n)", `
Avoid floating point where you can; the cross product answers most questions with integers.

\`\`\`py
def cross(o, a, b):                    # > 0 left turn, < 0 right turn, 0 collinear
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

def polygon_area(pts):                 # shoelace formula
    return abs(sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))) / 2

def segments_intersect(p1, p2, p3, p4):
    d1, d2 = cross(p3, p4, p1), cross(p3, p4, p2)
    d3, d4 = cross(p1, p2, p3), cross(p1, p2, p4)
    if (d1 > 0) != (d2 > 0) and (d3 > 0) != (d4 > 0) and 0 not in (d1, d2, d3, d4):
        return True
    on = lambda a, b, c: cross(a, b, c) == 0 and min(a[0], b[0]) <= c[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= c[1] <= max(a[1], b[1])
    return on(p3, p4, p1) or on(p3, p4, p2) or on(p1, p2, p3) or on(p1, p2, p4)

def convex_hull(points):               # Andrew's monotone chain
    pts = sorted(set(points))
    if len(pts) <= 2:
        return pts
    def half(seq):
        out = []
        for p in seq:
            while len(out) >= 2 and cross(out[-2], out[-1], p) <= 0:
                out.pop()
            out.append(p)
        return out[:-1]
    return half(pts) + half(reversed(pts))

def point_in_polygon(pt, poly):        # ray casting: count edge crossings
    x, y = pt
    inside = False
    for i in range(len(poly)):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % len(poly)]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            inside = not inside
    return inside

def rect_overlap_area(a, b):           # rectangles as (x1, y1, x2, y2)
    w = min(a[2], b[2]) - max(a[0], b[0])
    h = min(a[3], b[3]) - max(a[1], b[1])
    return max(0, w) * max(0, h)

sq = [(0, 0), (4, 0), (4, 4), (0, 4)]
print(polygon_area(sq), segments_intersect((0, 0), (4, 4), (0, 4), (4, 0)), segments_intersect((0, 0), (1, 1), (2, 2), (3, 3)))
print(convex_hull([(0, 0), (2, 1), (4, 0), (4, 4), (0, 4), (2, 2)]), point_in_polygon((2, 2), sq), rect_overlap_area((0, 0, 2, 2), (1, 1, 3, 3)))
\`\`\`

- **Distance**: Euclidean √(dx² + dy²); compare squared distances to stay in integers. Manhattan |dx| + |dy|.
- **Max points on a line**: for each point, count slopes to the others as reduced fractions (dy/g, dx/g).
- **Closest pair of points**: divide and conquer or a sweep, O(n log n).
- **K closest points to the origin**: a heap of size k, or quickselect.
- **Pick's theorem**: area = interior points + boundary points/2 − 1 for a lattice polygon.`);

T("Bit manipulation", "bit-basics", "Bit operations and tricks", "O(1) each", `
\`\`\`py
x = 0b10110
print(x & 1, x >> 1, x << 1)           # is odd? halve, double
print(x >> 2 & 1)                      # read bit 2
print(bin(x | 1 << 0))                 # set bit 0
print(bin(x & ~(1 << 1)))              # clear bit 1
print(bin(x ^ 1 << 4))                 # flip bit 4
print(bin(x & (x - 1)))                # remove the lowest set bit
print(bin(x & -x))                     # isolate the lowest set bit
print(x & (x - 1) == 0)                # power of two? (for x > 0)
print(bin(x).count("1"), x.bit_length())
\`\`\`

| Operator | Meaning | Use |
| --- | --- | --- |
| a & b | 1 where both are 1 | masking, test a bit |
| a \\| b | 1 where either is 1 | set a bit, union of sets |
| a ^ b | 1 where they differ | cancel pairs, toggle, swap |
| ~a | flip every bit | \`~a == -a - 1\` in Python |
| a << k | multiply by 2ᵏ | build a mask |
| a >> k | divide by 2ᵏ | read a bit |

\`\`\`py
def single_number(nums):               # every other value appears twice: x ^ x = 0
    out = 0
    for x in nums:
        out ^= x
    return out

def count_bits(n):                     # bits(i) = bits(i // 2) + last bit
    dp = [0] * (n + 1)
    for i in range(1, n + 1):
        dp[i] = dp[i >> 1] + (i & 1)
    return dp

def missing_number(nums):              # XOR indexes and values
    out = len(nums)
    for i, x in enumerate(nums):
        out ^= i ^ x
    return out

def add(a, b):                         # addition without +, 32-bit
    mask = 0xFFFFFFFF
    while b & mask:
        a, b = a ^ b, (a & b) << 1
    a &= mask
    return a if a < 2**31 else a - 2**32

def two_singles(nums):                 # two values appear once: split by a bit where they differ
    x = 0
    for v in nums:
        x ^= v
    low = x & -x
    a = 0
    for v in nums:
        if v & low:
            a ^= v
    return sorted([a, a ^ x])

def reverse_bits(n):
    out = 0
    for _ in range(32):
        out = out << 1 | n & 1
        n >>= 1
    return out

print(single_number([4, 1, 2, 1, 2]), count_bits(5), missing_number([3, 0, 1]), add(-2, 3))
print(two_singles([1, 2, 1, 3, 2, 5]), reverse_bits(0b1011) == 0b1101 << 28)
\`\`\`

- Python integers are unbounded and negatives act like infinite two's complement. Mask with \`& 0xFFFFFFFF\` for 32-bit behaviour.
- **Appears three times except one**: count each bit position modulo 3.
- **Gray code**: \`i ^ (i >> 1)\`; neighbours differ in exactly one bit.
- **Hamming distance**: the number of set bits in \`a ^ b\`.`);
T("Strategy", "constraints-to-complexity", "Read the constraints: what speed do you need?", "reference", `
The size limit in the problem statement tells you which algorithms can pass. A computer does roughly 10⁸ simple steps per second; Python manages about 10⁷.

| Largest n | Target | Typical technique |
| --- | --- | --- |
| ≤ 10 | O(n!) | permutations, brute force |
| ≤ 20 | O(2ⁿ) | subsets, backtracking, bitmask DP |
| ≤ 40 | O(2^(n/2)) | meet in the middle |
| ≤ 100 | O(n⁴) | 3-D or 4-D DP |
| ≤ 500 | O(n³) | Floyd-Warshall, interval DP |
| ≤ 5,000 | O(n²) | 2-D DP, all pairs |
| ≤ 10⁵ | O(n log n) | sorting, heap, binary search, segment tree |
| ≤ 10⁶ | O(n) | hash map, two pointers, sliding window, prefix sums |
| ≤ 10⁹ and more | O(log n) or O(1) | binary search on the answer, math |

Other clues in the statement:

- **Sorted input** → binary search or two pointers.
- **"Contiguous"** → sliding window, prefix sums, Kadane.
- **"Subsequence"** → DP or greedy with binary search.
- **"All possible"** → backtracking. **"How many" / "minimum" / "maximum"** → DP or greedy.
- **"K-th" / "top K"** → heap or quickselect.
- **"Shortest" on a graph or grid** → BFS (unweighted) or Dijkstra.
- **"Connected", "groups", "islands"** → DFS/BFS or union-find.
- **"Prerequisites", "order"** → topological sort.
- **"Prefix", "dictionary of words"** → trie.
- **"Next greater", "span", "histogram"** → monotonic stack.
- **Values limited to a small range** → counting, bucket, or bitmask.
- **"In place", O(1) space** → two pointers, cyclic sort, bit tricks, reuse the input as storage.
- **Answer modulo 10⁹ + 7** → counting DP or combinatorics.`);

T("Strategy", "solving-framework", "A repeatable way to solve any problem", "reference", `
The freeze comes from trying to see the whole solution at once. Follow steps instead.

- **1. Restate** the problem in your own words. Confirm the input types, sizes, and what to return.
- **2. Examples.** Work one normal example by hand. Then write the edge cases: empty, one element, all equal, already sorted, negatives, duplicates, very large.
- **3. Brute force first.** Say it out loud even if it is slow: "The simple way is to check every pair, O(n²)." This always earns credit and gives you something to improve.
- **4. Find the waste.** What does the brute force recompute? Repeated lookups → hash map. Repeated range sums → prefix sums. Repeated sub-problems → DP. Re-scanning a window → sliding window. Sorted but scanning → binary search.
- **5. Match a pattern.** Use the clue list and the pattern picker.
- **6. Plan in comments** before any code: three to six lines of plain English.
- **7. Code** it, speaking as you type. Use clear names.
- **8. Trace** your code on the small example, line by line, as if you were the computer.
- **9. State** the time and space cost and one possible improvement.

## When you are stuck
- Solve a smaller version (n = 1, 2, 3) by hand and look for the rule you used.
- Sort the input and see whether it gets easier.
- Ask "what would I need to know at index i to answer in O(1)?" and store that.
- Work backwards from the output.
- Try a different structure: hash map, heap, stack, two pointers.
- Fix one variable and search for the other.

## Common ways to improve a solution
| Slow step | Replace with |
| --- | --- |
| \`x in list\` inside a loop | a set or dict |
| re-summing a range | prefix sums |
| \`min\` / \`max\` of a changing collection | a heap |
| \`min\` / \`max\` of a sliding window | a monotonic deque |
| sorting again and again | keep a heap, or \`bisect.insort\` |
| recursion repeating work | \`@lru_cache\` |
| nested loop over pairs in sorted data | two pointers |
| string concatenation in a loop | list and \`"".join\` |`);

T("Strategy", "edge-cases-bugs", "Edge cases and the bugs that cost offers", "reference", `
## Inputs to test in your head
- Empty input, a single element, two elements.
- All elements equal; duplicates.
- Already sorted; sorted in reverse.
- Negative numbers and zero.
- The target at the first or last position; the target missing.
- A tree that is a single chain; a tree with one node; \`None\`.
- A graph with no edges; a disconnected graph; a self-loop; a cycle.
- A string with spaces, mixed case, or one repeated character.
- Very large values (overflow in other languages; say so).

## Bugs that appear again and again
- **Off by one**: \`range(n)\` stops at n − 1. In binary search decide once whether \`hi\` is inclusive.
- **Changing a list while looping over it**: loop over a copy, or build a new list.
- **Shared rows**: \`[[0] * n] * m\` makes m references to one row. Use \`[[0] * n for _ in range(m)]\`.
- **Appending the path itself** in backtracking instead of a copy (\`path[:]\`).
- **Forgetting to mark visited** when adding to the queue, so nodes are queued many times.
- **Missing base case** or a recursive call that does not shrink the input.
- **Integer division of negatives**: \`-7 // 2\` is −4.
- **Mutable default argument**: \`def f(x, seen=[])\` shares one list across calls. Use \`None\`.
- **Comparing floats with ==**: compare with a tolerance.
- **Heap of tuples with equal priorities**: Python then compares the next item, which fails for objects. Add a counter as a tie-breaker.
- **Returning inside the loop** too early; returning nothing (\`None\`) on one branch.
- **Recursion depth**: Python stops near 1,000 calls. Mention it, or switch to an explicit stack.

\`\`\`py
bad = [[0] * 3] * 2
bad[0][0] = 1
good = [[0] * 3 for _ in range(2)]
good[0][0] = 1
print(bad, good)

def append_bad(x, seen=[]):
    seen.append(x)
    return seen

print(append_bad(1), append_bad(2))
print(-7 // 2, int(-7 / 2), 0.1 + 0.2 == 0.3, abs(0.1 + 0.2 - 0.3) < 1e-9)
\`\`\``);

T("Strategy", "python-idioms", "Python idioms that save minutes", "reference", `
\`\`\`py
from collections import Counter, defaultdict, deque, OrderedDict
from functools import lru_cache, reduce
from itertools import accumulate, combinations, permutations, product, groupby, zip_longest
import heapq, bisect, math

nums = [3, 1, 4, 1, 5, 9, 2, 6]

print(Counter(nums).most_common(2))                    # frequencies
graph = defaultdict(list); graph["a"].append("b")      # no key checks
print(list(accumulate(nums)))                          # prefix sums
print(list(combinations([1, 2, 3], 2)), list(product("ab", repeat=2)))
print([(k, len(list(g))) for k, g in groupby("aaabbc")])   # runs
print(heapq.nlargest(3, nums), heapq.nsmallest(2, nums))
print(bisect.bisect_left([1, 3, 5, 7], 5))
print(list(zip(nums, nums[1:]))[:3])                   # neighbouring pairs
print(list(enumerate("ab", start=1)), list(zip(*[[1, 2], [3, 4]])))   # transpose
print(sorted(nums, key=lambda x: (-x % 2, x)))         # multi-key sort
print(any(x > 8 for x in nums), all(x > 0 for x in nums))
print(max(nums, default=0), min(range(len(nums)), key=nums.__getitem__))   # argmin
print(divmod(17, 5), float("inf") > 10**18, math.inf)
a, b = 1, 2
a, b = b, a                                            # swap
print(a, b, nums[::-1][:3], nums[-2:], "x".join(map(str, nums[:3])))
lo, *mid, hi = sorted(nums)
print(lo, hi, {x: x * x for x in range(3)}, {c for c in "hello"})

@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(60))
\`\`\`

- \`dict.get(k, default)\`, \`dict.setdefault(k, [])\`, \`collections.defaultdict(int)\`.
- \`for i, x in enumerate(a)\`; \`for a, b in zip(x, y)\`; \`for x in reversed(a)\`.
- \`nonlocal\` lets a nested function assign to a variable of the enclosing function.
- \`sys.setrecursionlimit(10**6)\` raises the depth limit when you must recurse deeply.
- Strings: \`s.split()\`, \`s.strip()\`, \`s.isdigit()\`, \`s.isalnum()\`, \`s.lower()\`, \`s[::-1]\`, \`s.find(t)\`.`);

T("Strategy", "how-to-practise", "How to practise so it sticks", "reference", `
Solving more problems is not the goal; recognising patterns faster is.

- **Learn by pattern, not at random.** Do 5–8 problems of one pattern in a row so the shape sinks in, then mix.
- **Time-box.** Give a problem 20–30 minutes of real effort. If you are stuck after that, read the hints, then the walkthrough.
- **Never just read a solution.** Close it and write the code yourself from a blank page. Then again three days later.
- **Say it out loud.** Explain your approach as if to an interviewer, even alone.
- **Keep a mistake log.** One line per problem: what tripped you up, and the clue you should have noticed.
- **Review beats new.** A problem you can re-solve cold is worth five you once got accepted.
- **Easy and medium first.** Hard problems are mostly two medium ideas combined.
- **Write the cost** of every solution. It becomes automatic.
- **Mock interviews weekly** once you have covered the main patterns: 45 minutes, one or two problems, no pausing.

## A sensible order
- 1. Arrays and hashing, two pointers, sliding window, stack.
- 2. Binary search, linked lists, trees.
- 3. Heaps, backtracking, tries.
- 4. Graphs, 1-D dynamic programming, intervals, greedy.
- 5. 2-D DP, advanced graphs, bit manipulation, math.

## Three levels of knowing a problem
- **Recognise**: you can name the pattern in 30 seconds.
- **Reproduce**: you can write the solution from a blank page.
- **Explain**: you can say why it is correct, what it costs, and how it changes if the question changes.

Aim for "explain" on the Core 75, "reproduce" on the Classic 150, and "recognise" on the rest.`);

T("Strategy", "interview-day", "The interview itself", "reference", `
## What the interviewer scores
- **Communication**: do you ask questions, think aloud, and listen to hints?
- **Problem solving**: do you reach a working approach and weigh trade-offs?
- **Coding**: is the code correct, clean and reasonably fast to write?
- **Verification**: do you test your own code and find your own bugs?

## A 45-minute round
| Minutes | Do |
| --- | --- |
| 0–5 | Restate the problem, ask questions, write an example |
| 5–12 | Brute force aloud, then the better idea; agree the approach before coding |
| 12–32 | Code while talking |
| 32–40 | Trace an example, fix bugs, edge cases |
| 40–45 | Time and space cost, improvements, your questions |

## Questions worth asking
- How large can the input be? Can it be empty?
- Can values be negative, repeated, or not integers?
- Is the input sorted? May I change it in place?
- What should I return when there is no answer?
- Is there exactly one answer?

## Phrases for hard moments
- **Need time**: "Let me think about this for a moment."
- **Stuck**: "I'm not seeing the optimal approach yet, so let me start with brute force and improve it."
- **Got a hint**: "That helps. So if I keep a running total, then…"
- **Found a bug**: "I see a problem on this line: when the list is empty this fails. Let me fix that."
- **Unsure**: "I believe this is O(n log n) because of the sort; let me check the loop."
- **Out of time**: "I'd finish by handling this case, and then test with an empty input."

## The day before and the day of
- Re-solve three easy problems you know well; do not learn anything new.
- Test your editor, camera and microphone.
- Have water, paper and a pen.
- First two minutes: breathe out slowly, read the whole problem twice, and write the example before anything else.`);
T("Object-oriented programming", "oop-pillars", "Classes and the four pillars", "reference", `
A **class** is a blueprint; an **object** is one thing built from it. Interviewers ask you to define and show the four pillars.

\`\`\`py
from abc import ABC, abstractmethod

class Shape(ABC):                      # abstraction: says what a shape can do, not how
    def __init__(self, name):
        self._name = name              # encapsulation: one underscore = internal by convention
    @abstractmethod
    def area(self): ...
    def describe(self):
        return f"{self._name} with area {self.area():.1f}"

class Circle(Shape):                   # inheritance: a Circle is a Shape
    def __init__(self, r):
        super().__init__("circle")
        self.r = r
    def area(self):
        return 3.14159 * self.r ** 2

class Rect(Shape):
    def __init__(self, w, h):
        super().__init__("rectangle")
        self.w, self.h = w, h
    def area(self):
        return self.w * self.h

for s in (Circle(1), Rect(2, 3)):      # polymorphism: same call, different behaviour
    print(s.describe())
\`\`\`

- **Encapsulation**: keep data and the code that changes it together; hide the internals behind methods.
- **Abstraction**: expose what something does and hide how.
- **Inheritance**: a child class reuses and extends a parent. Models "is a".
- **Polymorphism**: one interface, many implementations. *Overriding* replaces a parent method at run time; *overloading* (same name, different parameters) is done in Python with default arguments.

## Python specifics
\`\`\`py
class Account:
    count = 0                          # class attribute: shared by all objects
    def __init__(self, owner, balance=0):
        self.owner, self.__balance = owner, balance     # two underscores: name-mangled, "private"
        Account.count += 1
    @property
    def balance(self):                 # read like an attribute, computed by a method
        return self.__balance
    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self.__balance += amount
    @classmethod
    def empty(cls, owner):             # alternative constructor
        return cls(owner, 0)
    @staticmethod
    def valid_name(name):              # helper that needs neither the object nor the class
        return name.isalpha()
    def __repr__(self):
        return f"Account({self.owner!r}, {self.__balance})"
    def __eq__(self, other):
        return (self.owner, self.balance) == (other.owner, other.balance)
    def __lt__(self, other):
        return self.balance < other.balance

a, b = Account("Ann", 50), Account.empty("Bob")
b.deposit(20)
print(a, b, a.balance, Account.count, sorted([a, b]), Account.valid_name("Ann"))
\`\`\`

- **Composition over inheritance**: prefer "has a" (a Car has an Engine) to deep class trees.
- **Abstract class vs interface**: an abstract class may hold shared code and state; an interface only lists methods. Python uses \`ABC\` for both.
- **Multiple inheritance**: Python resolves methods by the MRO (method resolution order), left to right; \`super()\` follows it.
- **Dunder methods**: \`__init__\`, \`__repr__\`, \`__eq__\`, \`__hash__\`, \`__lt__\`, \`__len__\`, \`__iter__\`, \`__getitem__\`, \`__enter__\` / \`__exit__\`.
- **Shallow vs deep copy**: \`copy.copy\` duplicates the outer object only; \`copy.deepcopy\` duplicates everything inside.`);

T("Object-oriented programming", "solid-patterns", "SOLID and the design patterns asked most", "reference", `
## SOLID
- **S: single responsibility.** A class has one reason to change.
- **O: open/closed.** Add behaviour by adding code, not by editing working code.
- **L: Liskov substitution.** A child must work anywhere its parent does.
- **I: interface segregation.** Many small interfaces beat one large one.
- **D: dependency inversion.** Depend on abstractions; pass dependencies in.

## Patterns
\`\`\`py
# Strategy: swap an algorithm at run time
class Checkout:
    def __init__(self, pricing):
        self.pricing = pricing
    def total(self, amount):
        return self.pricing(amount)

print(Checkout(lambda x: x).total(100), Checkout(lambda x: x * 0.9).total(100))

# Observer: subscribers are told when something happens
class Event:
    def __init__(self):
        self.handlers = []
    def subscribe(self, fn):
        self.handlers.append(fn)
    def fire(self, data):
        for fn in self.handlers:
            fn(data)

log = []
e = Event(); e.subscribe(log.append); e.subscribe(lambda d: log.append(d.upper())); e.fire("paid")
print(log)

# Factory: one place decides which class to build
class Dog:
    def speak(self): return "Woof"
class Cat:
    def speak(self): return "Meow"
def animal(kind):
    return {"dog": Dog, "cat": Cat}[kind]()
print(animal("cat").speak())

# Singleton: only one instance
class Config:
    _instance = None
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
print(Config() is Config())

# Decorator: wrap behaviour around a function
def logged(fn):
    def wrapper(*args):
        result = fn(*args)
        print(f"{fn.__name__}{args} -> {result}")
        return result
    return wrapper

@logged
def add(a, b):
    return a + b
add(2, 3)
\`\`\`

| Pattern | Kind | Use when |
| --- | --- | --- |
| Singleton | creational | exactly one shared object (config, connection pool) |
| Factory | creational | the caller should not choose the concrete class |
| Builder | creational | an object needs many optional parts |
| Adapter | structural | two interfaces do not match |
| Decorator | structural | add behaviour without changing the class |
| Facade | structural | one simple entry point to a complex subsystem |
| Proxy | structural | control access: caching, lazy loading, permissions |
| Strategy | behavioural | interchangeable algorithms |
| Observer | behavioural | many listeners react to one event |
| State | behavioural | behaviour depends on the current state |
| Command | behavioural | queue, log or undo actions |
| Iterator | behavioural | walk a collection without exposing its internals |`);

T("Object-oriented programming", "lld", "Low-level design: how to answer", "reference", `
"Design a parking lot / elevator / library system" tests whether you can turn requirements into classes.

- **1. Clarify** the scope: which features, how many users, what is out of scope.
- **2. List the nouns**: they become classes. List the verbs: they become methods.
- **3. Draw relationships**: is-a (inheritance), has-a (composition), uses.
- **4. Define the core flows** end to end.
- **5. Apply patterns** where they earn their place (strategy for pricing, state for a vending machine, observer for notifications).
- **6. Discuss** concurrency, errors and how it would extend.

\`\`\`py
from enum import Enum
from datetime import datetime

class Size(Enum):
    BIKE = 1
    CAR = 2
    TRUCK = 3

class Vehicle:
    def __init__(self, plate, size):
        self.plate, self.size = plate, size

class Spot:
    def __init__(self, number, size):
        self.number, self.size, self.vehicle = number, size, None
    def fits(self, vehicle):
        return self.vehicle is None and vehicle.size.value <= self.size.value

class Ticket:
    def __init__(self, vehicle, spot):
        self.vehicle, self.spot, self.entered = vehicle, spot, datetime.now()

class ParkingLot:
    RATE = {Size.BIKE: 1, Size.CAR: 2, Size.TRUCK: 4}
    def __init__(self, spots):
        self.spots, self.tickets = spots, {}
    def park(self, vehicle):
        spot = next((s for s in self.spots if s.fits(vehicle)), None)   # smallest spot that fits
        if not spot:
            return None
        spot.vehicle = vehicle
        self.tickets[vehicle.plate] = Ticket(vehicle, spot)
        return self.tickets[vehicle.plate]
    def leave(self, plate, hours):
        t = self.tickets.pop(plate)
        t.spot.vehicle = None
        return hours * self.RATE[t.vehicle.size]

lot = ParkingLot([Spot(1, Size.BIKE), Spot(2, Size.CAR), Spot(3, Size.TRUCK)])
t = lot.park(Vehicle("KA01", Size.CAR))
print(t.spot.number, lot.park(Vehicle("KA02", Size.CAR)).spot.number, lot.park(Vehicle("KA03", Size.TRUCK)), lot.leave("KA01", 3))
\`\`\`

**Practise these:** parking lot, elevator, library, vending machine, ATM, chess or tic-tac-toe, snake and ladders, movie ticket booking, ride sharing, food delivery, splitwise, rate limiter, LRU cache, logger, in-memory key-value store, file system, deck of cards.`);

T("Operating systems", "os-processes", "Processes, threads and scheduling", "reference", `
- **Program**: code on disk. **Process**: a running program with its own memory. **Thread**: a path of execution inside a process; threads share the process's memory.
- **Context switch**: saving one task's state and loading another's. Switching threads is cheaper than switching processes.
- **Process states**: new → ready → running → waiting → terminated.
- **PCB** (process control block): what the OS stores about a process: id, state, registers, memory maps, open files.
- **User mode vs kernel mode**: programs ask the kernel for services through **system calls** (read, write, fork, exec).
- **Concurrency** is dealing with many tasks by interleaving; **parallelism** is running them at the same instant on several cores.

| | Process | Thread |
| --- | --- | --- |
| Memory | separate | shared |
| Creation and switching | slow | fast |
| A crash | isolated | can take down the process |
| Communication | pipes, sockets, shared memory | shared variables |

## CPU scheduling
- **FCFS**: first come, first served. Simple; short jobs wait behind long ones (convoy effect).
- **SJF**: shortest job first. Lowest average wait; needs job lengths; long jobs may starve.
- **SRTF**: SJF with preemption.
- **Round robin**: each task gets a time slice in turn. Fair and responsive.
- **Priority**: highest priority first; **ageing** raises the priority of waiting tasks to prevent starvation.
- **Multilevel feedback queue**: several queues with different slices; tasks move between them. What real systems use.

Terms: turnaround time = finish − arrival; waiting time = turnaround − burst; response time = first run − arrival; throughput = jobs per unit of time.

\`\`\`py
from collections import deque

def round_robin(bursts, quantum):
    left, q, t, finish = bursts[:], deque(range(len(bursts))), 0, {}
    while q:
        i = q.popleft()
        run = min(quantum, left[i])
        t += run
        left[i] -= run
        if left[i]:
            q.append(i)
        else:
            finish[i] = t
    return [finish[i] - bursts[i] for i in range(len(bursts))]      # waiting times

def sjf(bursts):
    t, waits = 0, {}
    for i in sorted(range(len(bursts)), key=bursts.__getitem__):
        waits[i] = t
        t += bursts[i]
    return [waits[i] for i in range(len(bursts))]

print(round_robin([5, 3, 8], 2), sjf([5, 3, 8]))
\`\`\`

**Python note:** the GIL lets only one thread run Python bytecode at a time. Use threads or \`asyncio\` for waiting on I/O, and \`multiprocessing\` for CPU-heavy work.`);

T("Operating systems", "os-sync-deadlock", "Synchronisation and deadlock", "reference", `
- **Race condition**: the result depends on the timing of threads touching shared data.
- **Critical section**: code that must not run in two threads at once.
- **Mutex (lock)**: only the thread that holds it may enter.
- **Semaphore**: a counter that allows up to n holders. A binary semaphore is like a lock but can be released by another thread.
- **Monitor / condition variable**: a lock plus wait and notify.
- **Spinlock**: loops while waiting; good only for very short waits.
- **Atomic operation**: completes entirely or not at all.

\`\`\`python
import threading

count = 0
lock = threading.Lock()

def work():
    global count
    for _ in range(10000):
        with lock:                     # without the lock, updates can be lost
            count += 1

threads = [threading.Thread(target=work) for _ in range(4)]
for t in threads: t.start()
for t in threads: t.join()
print(count)
\`\`\`

## Deadlock
Two or more tasks each wait for something the other holds. All four conditions must hold:

- **Mutual exclusion**: a resource is held by one task at a time.
- **Hold and wait**: a task holds one resource while waiting for another.
- **No preemption**: resources cannot be taken away.
- **Circular wait**: a cycle of tasks each waiting for the next.

Break any one to prevent it. The usual fix is to **always acquire locks in the same order**. Other tools: timeouts, the banker's algorithm (avoidance: grant a request only if a safe order still exists), or detect a cycle in the wait-for graph and kill a task.

- **Starvation**: a task never gets its turn. **Livelock**: tasks keep reacting to each other and make no progress.
- **Classic problems**: producer-consumer (bounded buffer), readers-writers, dining philosophers, sleeping barber.

\`\`\`python
import threading, queue

q = queue.Queue(maxsize=3)             # a thread-safe bounded buffer
out = []

def producer():
    for i in range(6):
        q.put(i)                       # blocks while the buffer is full
    q.put(None)

def consumer():
    while (item := q.get()) is not None:   # blocks while it is empty
        out.append(item * item)

a, b = threading.Thread(target=producer), threading.Thread(target=consumer)
a.start(); b.start(); a.join(); b.join()
print(out)
\`\`\``);

T("Operating systems", "os-memory", "Memory, paging and file systems", "reference", `
- **Virtual memory**: each process sees its own large address space; the OS maps it to physical RAM and disk.
- **Paging**: memory is split into fixed-size pages (often 4 KB). A **page table** maps virtual pages to physical frames. The **TLB** caches recent translations.
- **Page fault**: the page is not in RAM; the OS loads it from disk.
- **Thrashing**: so many page faults that the system spends its time swapping.
- **Segmentation**: variable-size logical parts (code, stack, heap).
- **Fragmentation**: *internal* is wasted space inside an allocated block; *external* is free space split into pieces too small to use. Paging removes external fragmentation.
- **Stack vs heap**: the stack holds function calls and local variables and is freed automatically; the heap holds objects that outlive a call.
- **Allocation strategies**: first fit, best fit, worst fit.

## Page replacement
- **FIFO**: evict the oldest page. Can get worse with more memory (Belady's anomaly).
- **LRU**: evict the least recently used. Good in practice.
- **Optimal**: evict the page used farthest in the future. Not implementable; a benchmark.
- **Clock (second chance)**: an approximation of LRU with one reference bit.

\`\`\`py
from collections import OrderedDict, deque

def faults_fifo(pages, frames):
    mem, order, faults = set(), deque(), 0
    for p in pages:
        if p not in mem:
            faults += 1
            if len(mem) == frames:
                mem.remove(order.popleft())
            mem.add(p); order.append(p)
    return faults

def faults_lru(pages, frames):
    mem, faults = OrderedDict(), 0
    for p in pages:
        if p in mem:
            mem.move_to_end(p)
        else:
            faults += 1
            if len(mem) == frames:
                mem.popitem(last=False)
            mem[p] = True
    return faults

ref = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2]
print(faults_fifo(ref, 3), faults_lru(ref, 3))
\`\`\`

## Files and disks
- **Inode**: a file's metadata and the locations of its blocks. A directory maps names to inodes.
- **Hard link**: another name for the same inode. **Soft link**: a file holding a path.
- **Disk scheduling**: FCFS, SSTF (nearest request first), SCAN (the elevator), C-SCAN.
- **RAID**: 0 stripes (speed), 1 mirrors (safety), 5 stripes with parity (one disk may fail).
- **Booting**: firmware → bootloader → kernel → init process.
- **IPC**: pipes, message queues, shared memory, sockets, signals.`);

T("Databases & SQL", "sql-queries", "SQL: the queries you must be able to write", "reference", `
The order a query runs in: **FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT**. That is why you cannot use a SELECT alias in WHERE.

\`\`\`sql
-- filter, sort, limit
SELECT name, salary FROM employees
WHERE dept_id = 3 AND salary > 50000
ORDER BY salary DESC
LIMIT 5;

-- aggregate: WHERE filters rows, HAVING filters groups
SELECT dept_id, COUNT(*) AS people, AVG(salary) AS avg_salary
FROM employees
GROUP BY dept_id
HAVING COUNT(*) >= 5;

-- joins
SELECT e.name, d.name AS dept
FROM employees e
LEFT JOIN departments d ON d.id = e.dept_id;      -- keeps employees with no department

-- self join: employees who earn more than their manager
SELECT e.name
FROM employees e JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary;

-- second highest salary
SELECT MAX(salary) FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);

-- N-th highest and top N per group: window functions
SELECT name, dept_id, salary FROM (
  SELECT e.*, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
  FROM employees e
) t WHERE rnk <= 3;

-- duplicates
SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;

-- rows with no match
SELECT c.name FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;

-- running total and comparison with the previous row
SELECT day, amount,
       SUM(amount) OVER (ORDER BY day) AS running_total,
       amount - LAG(amount) OVER (ORDER BY day) AS change
FROM sales;

-- common table expression
WITH big AS (SELECT dept_id FROM employees GROUP BY dept_id HAVING COUNT(*) > 10)
SELECT * FROM departments WHERE id IN (SELECT dept_id FROM big);
\`\`\`

| Join | Returns |
| --- | --- |
| INNER | rows with a match in both tables |
| LEFT | all left rows, with NULLs where the right has no match |
| RIGHT | all right rows |
| FULL OUTER | all rows from both |
| CROSS | every pairing |
| SELF | a table joined to itself |

- **DDL** defines structure (CREATE, ALTER, DROP, TRUNCATE). **DML** changes data (INSERT, UPDATE, DELETE). **DCL** grants rights. **TCL** controls transactions (COMMIT, ROLLBACK).
- **DELETE** removes chosen rows and can be rolled back; **TRUNCATE** empties the table quickly; **DROP** removes the table itself.
- **UNION** removes duplicates; **UNION ALL** keeps them and is faster.
- \`NULL\` is unknown: use \`IS NULL\`, never \`= NULL\`. \`COUNT(col)\` skips NULLs; \`COUNT(*)\` does not.
- **RANK** leaves gaps after ties (1, 1, 3); **DENSE_RANK** does not (1, 1, 2); **ROW_NUMBER** never ties.
- **IN vs EXISTS**: EXISTS stops at the first match and suits large subqueries.
- **View**: a saved query. **Stored procedure**: saved code run on the server. **Trigger**: code run automatically on a change.`);

T("Databases & SQL", "dbms-core", "DBMS: keys, normalisation, transactions, indexes", "reference", `
## Keys
- **Primary key**: uniquely identifies a row; never NULL.
- **Candidate key**: any minimal set of columns that could be the primary key. **Super key**: any set containing one.
- **Foreign key**: refers to a primary key in another table; enforces referential integrity.
- **Composite key**: made of several columns. **Unique key**: unique, but may allow a NULL.

## Normalisation
Splitting tables to remove repeated data and the update problems it causes.

- **1NF**: every cell holds one value; no repeating groups.
- **2NF**: 1NF, and every non-key column depends on the **whole** key (no partial dependency).
- **3NF**: 2NF, and non-key columns do not depend on other non-key columns (no transitive dependency).
- **BCNF**: for every dependency X → Y, X is a super key.
- **Denormalisation**: deliberately duplicating data to make reads faster.

## Transactions: ACID
- **Atomicity**: all or nothing.
- **Consistency**: rules hold before and after.
- **Isolation**: concurrent transactions do not interfere.
- **Durability**: once committed, it survives a crash.

| Isolation level | Dirty read | Non-repeatable read | Phantom read |
| --- | --- | --- | --- |
| Read uncommitted | possible | possible | possible |
| Read committed | no | possible | possible |
| Repeatable read | no | no | possible |
| Serializable | no | no | no |

- **Dirty read**: seeing uncommitted data. **Non-repeatable read**: the same row changes between two reads. **Phantom**: new rows appear in a repeated range query.
- **Locks**: shared (read) and exclusive (write). **Two-phase locking** acquires, then releases. **Optimistic** control checks for conflicts at commit; **MVCC** keeps versions so readers do not block writers.

## Indexes
- An index is a sorted structure (usually a **B+ tree**) that turns a full scan into an O(log n) lookup, at the cost of slower writes and more storage.
- **Clustered**: the table rows themselves are stored in index order; one per table. **Non-clustered**: a separate structure pointing to rows.
- **Composite index** on (a, b) helps queries on a, or on a and b, but not on b alone (leftmost prefix rule).
- **Hash index**: O(1) equality lookups, no range queries.
- Index columns used in WHERE, JOIN and ORDER BY; avoid indexing columns with few distinct values.

## SQL vs NoSQL
| | SQL | NoSQL |
| --- | --- | --- |
| Model | tables with a fixed schema | documents, key-value, wide-column, graph |
| Scaling | mostly vertical; sharding is manual | horizontal by design |
| Consistency | ACID | often eventual (BASE) |
| Good for | relations, joins, transactions | huge volume, flexible or changing shape |

- **CAP theorem**: during a network partition a distributed store must choose between consistency and availability.
- **Sharding** splits data across machines by key; **replication** copies it for safety and read speed.
- **ER model**: entities, attributes, relationships (one-to-one, one-to-many, many-to-many via a join table).`);

T("Computer networks", "net-layers", "Network layers, TCP and UDP", "reference", `
| OSI layer | Job | Examples |
| --- | --- | --- |
| 7 Application | what the user's program speaks | HTTP, DNS, SMTP, FTP |
| 6 Presentation | encoding, encryption | TLS, JPEG |
| 5 Session | opening and closing conversations | sockets |
| 4 Transport | process-to-process delivery | TCP, UDP |
| 3 Network | routing between networks | IP, ICMP, routers |
| 2 Data link | delivery on one link | Ethernet, MAC, switches |
| 1 Physical | bits on a wire or radio | cables, hubs |

The TCP/IP model merges these into four: application, transport, internet, link.

| | TCP | UDP |
| --- | --- | --- |
| Connection | yes (handshake) | no |
| Delivery | reliable, in order | best effort |
| Speed | slower, more overhead | fast |
| Used by | web, email, file transfer | video calls, games, DNS |

- **Three-way handshake**: SYN → SYN-ACK → ACK. Closing takes four steps: FIN, ACK, FIN, ACK.
- **Flow control**: the receiver advertises a window so it is not overwhelmed. **Congestion control**: slow start, congestion avoidance, fast retransmit.
- **IP address**: locates a machine on a network (IPv4 is 32 bits, IPv6 is 128). **MAC address**: identifies a network card on the local link. **Port**: identifies a program on the machine.
- **Subnet mask / CIDR**: \`192.168.1.0/24\` means the first 24 bits are the network; 256 addresses, 254 usable.
- **ARP** finds the MAC for an IP. **DHCP** hands out IP addresses. **NAT** lets many private addresses share one public one. **ICMP** carries errors and ping.
- **Hub** repeats to everyone; **switch** forwards by MAC; **router** forwards by IP.
- Well-known ports: 20/21 FTP, 22 SSH, 25 SMTP, 53 DNS, 80 HTTP, 443 HTTPS.

\`\`\`py
import ipaddress

net = ipaddress.ip_network("192.168.1.0/26")
print(net.netmask, net.num_addresses, net.network_address, net.broadcast_address)
print(ipaddress.ip_address("192.168.1.70") in net)
\`\`\``);

T("Computer networks", "net-web", "What happens when you open a web page", "reference", `
A favourite interview question. The steps:

- **1. DNS**: the browser turns the name into an IP address, checking its cache, the OS, the resolver, then root → top-level domain → authoritative servers.
- **2. TCP**: a three-way handshake opens a connection to port 443.
- **3. TLS**: the server proves its identity with a certificate; both sides agree a session key.
- **4. HTTP request**: \`GET /path\` with headers and cookies.
- **5. Server side**: load balancer → web server → application → cache or database.
- **6. Response**: a status code, headers and a body.
- **7. Render**: parse HTML, fetch CSS, scripts and images, build the page.

## HTTP
| Method | Meaning | Safe to repeat? |
| --- | --- | --- |
| GET | read | yes |
| POST | create | no |
| PUT | replace | yes |
| PATCH | change part | not always |
| DELETE | remove | yes |

- **Status codes**: 2xx success (200 OK, 201 Created, 204 No Content); 3xx redirect (301 moved, 304 not modified); 4xx your fault (400 bad request, 401 not logged in, 403 not allowed, 404 not found, 429 too many requests); 5xx server fault (500, 502 bad gateway, 503 unavailable).
- **HTTP is stateless**: each request stands alone. State lives in **cookies**, **sessions** (an id stored server-side) or **tokens** (JWT, signed and stored by the client).
- **HTTP/1.1** keeps connections alive; **HTTP/2** runs many requests over one connection; **HTTP/3** uses QUIC over UDP.
- **HTTPS** = HTTP inside TLS. **Symmetric** encryption uses one shared key and is fast; **asymmetric** uses a public and a private key and is used to exchange the shared key.
- **REST**: resources named by URLs, acted on with HTTP methods. **WebSocket**: one long-lived two-way connection. **gRPC**: fast binary calls between services.
- **CORS**: a browser rule controlling which sites may call an API.
- **CDN**: copies of static files kept near users.
- **Authentication** proves who you are; **authorisation** decides what you may do.
- **Common attacks**: SQL injection (use parameters), XSS (escape output), CSRF (use tokens), man in the middle (use TLS), DDoS (rate limit).`);
T("System design", "sd-method", "System design: the method", "reference", `
You are asked to design something large ("design a URL shortener") in 45 minutes. There is no single right answer; you are scored on structure and trade-offs.

- **1. Requirements (5 min).** Functional: what must it do? Non-functional: how many users, read-heavy or write-heavy, how fast, how available?
- **2. Estimates (3 min).** Requests per second, storage per year, bandwidth. Round boldly.
- **3. API (3 min).** The handful of endpoints and their inputs and outputs.
- **4. Data model (5 min).** Tables or documents, keys, and which store.
- **5. High-level diagram (10 min).** Client → load balancer → services → cache → database, plus queues.
- **6. Deep dive (15 min).** The hardest part: scaling the hot path, consistency, failures.
- **7. Wrap up.** Bottlenecks, monitoring, what you would do next.

## Numbers worth knowing
| Thing | Rough value |
| --- | --- |
| Seconds in a day | about 86,400 (use 10⁵) |
| 1 million requests a day | about 12 per second |
| Read from memory | about 100 nanoseconds |
| Read from SSD | about 100 microseconds |
| Round trip inside a data centre | about 0.5 milliseconds |
| Round trip across continents | about 150 milliseconds |
| One server | thousands of simple requests per second |
| A character | 1 byte; a typical row 100 bytes to 1 KB |

\`\`\`py
daily_users = 10_000_000
writes_per_user, reads_per_write, bytes_per_item = 2, 100, 500

writes_per_sec = daily_users * writes_per_user / 86_400
reads_per_sec = writes_per_sec * reads_per_write
storage_per_year_gb = daily_users * writes_per_user * bytes_per_item * 365 / 1e9
print(round(writes_per_sec), round(reads_per_sec), round(storage_per_year_gb))
\`\`\``);

T("System design", "sd-building-blocks", "System design: the building blocks", "reference", `
- **Vertical scaling**: a bigger machine. Simple, with a ceiling. **Horizontal scaling**: more machines. Needs stateless servers and a load balancer.
- **Load balancer**: spreads requests (round robin, least connections, hash of the user). Also removes unhealthy servers.
- **Cache**: keep hot data in memory (Redis, Memcached). *Cache-aside*: read the cache, on a miss read the database and fill the cache. Decide on expiry (TTL) and eviction (LRU). Invalidate on write.
- **CDN**: serve static files from locations near users.
- **Database replication**: one leader takes writes, followers serve reads. Followers may lag.
- **Sharding (partitioning)**: split data across databases by key. Choose a key that spreads load; cross-shard queries become hard.
- **Consistent hashing**: place servers and keys on a ring so adding a server moves only a small share of keys.
- **Message queue** (Kafka, RabbitMQ, SQS): decouple producers from consumers, absorb bursts, retry failures. Make consumers **idempotent** because messages can arrive twice.
- **Rate limiter**: token bucket or sliding window per user or IP.
- **Blob storage** for files; a **search index** for text search; a **time-series store** for metrics.
- **Microservices vs monolith**: independent deployment and scaling, at the cost of network calls and operational work.
- **API gateway**: one entry point handling authentication, rate limits and routing.
- **Heartbeats and health checks** detect failures; **circuit breakers** stop calling a failing service; **retries with backoff** handle brief faults.
- **Strong vs eventual consistency**: read-your-writes immediately, or accept a short delay for availability and speed.
- **Bloom filter**: a small bit array that answers "definitely not present" or "probably present".
- **Push vs pull**: precompute each user's feed on write (fast reads, costly for users with many followers) or build it on read.
- **Unique ids**: database sequences, UUIDs, or time-based ids (timestamp + machine + counter) that sort by time.

\`\`\`py
import time, hashlib, bisect

class TokenBucket:
    def __init__(self, rate, capacity):
        self.rate, self.cap, self.tokens, self.last = rate, capacity, capacity, time.monotonic()
    def allow(self):
        now = time.monotonic()
        self.tokens = min(self.cap, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

class HashRing:
    def __init__(self, nodes, replicas=50):
        self.ring = sorted((self._h(f"{n}-{i}"), n) for n in nodes for i in range(replicas))
    def _h(self, key):
        return int(hashlib.md5(key.encode()).hexdigest(), 16)
    def node_for(self, key):
        i = bisect.bisect(self.ring, (self._h(key), "")) % len(self.ring)
        return self.ring[i][1]

b = TokenBucket(rate=1, capacity=3)
print([b.allow() for _ in range(5)])
keys = [f"user{i}" for i in range(1000)]
before, after = HashRing(["a", "b", "c"]), HashRing(["a", "b", "c", "d"])
print(sum(before.node_for(k) != after.node_for(k) for k in keys), "of 1000 keys moved")
\`\`\``);

T("System design", "sd-examples", "System design: worked examples", "reference", `
## URL shortener
- **Requirements**: create a short link, redirect fast, links rarely change; reads far outnumber writes.
- **API**: \`POST /links {url}\` → code; \`GET /{code}\` → 301 redirect.
- **Code**: take a unique numeric id and write it in base 62 (a–z, A–Z, 0–9). Seven characters cover 62⁷ ≈ 3.5 trillion links.
- **Store**: a key-value store, code → URL. Cache hot codes. Many stateless web servers behind a load balancer.
- **Extras**: custom aliases, expiry, click counts written through a queue.

\`\`\`py
ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def encode(n):
    out = []
    while n:
        n, r = divmod(n, 62)
        out.append(ALPHABET[r])
    return "".join(reversed(out)) or "0"

def decode(s):
    n = 0
    for ch in s:
        n = n * 62 + ALPHABET.index(ch)
    return n

print(encode(125), encode(10**9), decode(encode(10**9)))
\`\`\`

## News feed
- Posts are written to a store; a **fan-out** worker pushes each new post id into the cached feeds of followers.
- Users with millions of followers are not pushed; their posts are merged in when a follower reads.
- The feed is a list of post ids in a cache; post bodies and media are fetched separately (media from a CDN).

## Chat
- Each client holds a **WebSocket** to a chat server; a registry records which server each user is on.
- A message is saved, then routed to the recipient's server, or queued for push notification if they are offline.
- Per-conversation sequence numbers keep order; delivery and read receipts are small messages back.

## Rate limiter
- Token bucket per user kept in a shared in-memory store so every server sees the same count.
- Return 429 with a retry time when the bucket is empty.

## Others to practise
- **Web crawler**: a queue of URLs, workers, a seen-set (Bloom filter), politeness per site.
- **Autocomplete**: a trie with the top suggestions stored at each node, rebuilt from search logs.
- **File storage**: split files into chunks, store chunks by hash, keep metadata in a database.
- **Video streaming**: upload → transcode into several qualities → CDN; the player picks a quality by bandwidth.
- **Ride sharing**: drivers report location into a geo index (grid cells or geohash); match the nearest free driver.
- **Ticket booking**: hold a seat with a short lock, confirm on payment, release on timeout.
- **Notification service**: a queue per channel, retries, user preferences, deduplication.
- **Key-value store**: partition with consistent hashing, replicate to N nodes, read and write quorums.`);

T("Behavioural interview", "behavioural-star", "Behavioural questions and the STAR method", "reference", `
Every company asks these. They check how you work with people and handle difficulty. Prepare real stories in advance; do not improvise.

## STAR
- **Situation**: one or two sentences of context.
- **Task**: what you were responsible for.
- **Action**: what **you** did, step by step. Say "I", not "we". This is most of the answer.
- **Result**: what happened, with a number if you have one, and what you learned.

Aim for 90 seconds to two minutes.

## Prepare six stories that cover these
- A project you are proud of.
- A hard technical problem or bug.
- A conflict or disagreement with a teammate.
- A failure or mistake, and what you changed afterwards.
- A time you led, or took initiative without being asked.
- A tight deadline or changing requirements.

One story can answer several questions. Write each as four bullet points and practise aloud.

## Common questions
- Tell me about yourself. (Present → past → why this role; under two minutes.)
- Why this company? Why this role?
- What is your biggest strength? Weakness? (A real one, plus what you do about it.)
- Tell me about a time you disagreed with your manager.
- Tell me about a time you received hard feedback.
- Tell me about a time you had to learn something quickly.
- Describe a time you helped a teammate.
- How do you prioritise when everything is urgent?
- Where do you see yourself in a few years?
- Do you have any questions for us?

## Questions to ask them
- What does a typical week look like for this team?
- How do you decide what to build next?
- What would success look like in my first three months?
- How does code get reviewed and released?
- What do you like most, and least, about working here?

## Mistakes to avoid
- Blaming others. Own your part.
- A "failure" that is really a boast.
- Vague answers with no specific actions.
- Speaking badly of a past employer.
- Having no questions at the end.

## Before you apply
- **CV**: one page; each bullet says what you did, how, and the measurable result. Put projects with links near the top if you have little experience.
- **Projects**: be ready to explain every design choice, what was hard, and what you would do differently.
- **Negotiation**: be polite, ask for time to consider, and compare the whole package, not just base pay.`);

T("Aptitude", "aptitude-quant", "Quantitative aptitude: the formulas", "reference", `
Many campus and service-company tests include these. Each needs one formula and care.

- **Percentages**: x% of y = xy/100. An increase of a% then b% is a + b + ab/100 percent overall.
- **Profit and loss**: profit % = (selling − cost) ÷ cost × 100. Discount is taken on the marked price.
- **Simple interest**: P × R × T / 100. **Compound**: amount = P (1 + R/100)ᵀ.
- **Ratio**: split T in a : b as T·a/(a + b) and T·b/(a + b).
- **Averages**: sum ÷ count. When one value changes, the average changes by (change ÷ count).
- **Speed**: distance = speed × time. Average speed over equal distances = 2ab/(a + b). km/h × 5/18 = m/s.
- **Trains**: time to pass = total length ÷ relative speed (add speeds if opposite, subtract if same direction).
- **Boats**: downstream = boat + stream; upstream = boat − stream.
- **Time and work**: if A takes a days and B takes b days, together they take ab/(a + b) days. Work in "fraction of the job per day".
- **Pipes**: the same, with emptying pipes subtracting.
- **Mixtures (alligation)**: quantities are in the ratio of the differences from the mean price.
- **Ages**: write an equation with one unknown.
- **Number system**: divisibility (by 3 if the digit sum is; by 4 if the last two digits are; by 9 if the digit sum is; by 11 if the alternating digit sum is). LCM × HCF = product of two numbers.
- **Permutations**: n!/(n − r)!. **Combinations**: n!/(r!(n − r)!). Around a circle: (n − 1)!.
- **Probability**: favourable ÷ total; P(A or B) = P(A) + P(B) − P(A and B).
- **Progressions**: arithmetic n-th term a + (n − 1)d, sum n/2 (first + last); geometric n-th term a·rⁿ⁻¹.
- **Clocks**: the hands' angle = |30h − 5.5m| degrees. They overlap 11 times in 12 hours.
- **Calendars**: a normal year shifts the weekday by 1, a leap year by 2.

\`\`\`py
from fractions import Fraction as F

together = 1 / (F(1, 12) + F(1, 18))                # A: 12 days, B: 18 days
avg_speed = 2 * 40 * 60 / (40 + 60)                 # equal distances at 40 and 60
compound = 10000 * (1 + 8 / 100) ** 2
clock = abs(30 * 3 - 5.5 * 30)                      # angle at 3:30
train_secs = (120 + 180) / ((54 + 36) * 5 / 18)     # two trains, opposite directions
print(together, avg_speed, round(compound, 2), clock, train_secs)
\`\`\``);

T("Aptitude", "aptitude-puzzles", "Logical reasoning and classic puzzles", "reference", `
## Reasoning question types
- **Series**: look at differences, then differences of differences, then ratios, squares, cubes, primes, or two interleaved series.
- **Coding-decoding**: find the shift or swap applied to letters (A = 1 … Z = 26).
- **Blood relations**: draw a family tree; do not hold it in your head.
- **Directions**: draw the path; use Pythagoras for the final distance.
- **Seating and arrangements**: draw the row or circle; place the most constrained person first.
- **Syllogisms**: draw Venn diagrams; a conclusion must hold in every possible diagram.
- **Data sufficiency**: decide whether you *could* answer; do not actually compute.

## Puzzles interviewers reuse
- **Two eggs, 100 floors**: drop the first egg at floors 14, 27, 39, … (steps shrinking by one). At most 14 drops.
- **25 horses, 5 tracks, find the fastest 3**: 7 races. Five heats, a race of the winners, then one race among the five horses that could still be second or third.
- **3 and 5 litre jugs, measure 4**: fill 5, pour into 3 (leaves 2), empty 3, pour the 2 in, fill 5, top up the 3 (leaves 4).
- **9 balls, one heavier, a balance**: 2 weighings. Weigh three against three; then one against one from the heavier group.
- **Two ropes that each burn in 60 minutes unevenly, measure 45**: light one rope at both ends and the other at one end; when the first finishes (30 min), light the other end of the second (15 more).
- **Bridge and torch** (1, 2, 5, 10 minutes): 17 minutes. Send the two fastest, return the fastest, send the two slowest, return the second fastest, send the two fastest.
- **100 prisoners and hats / 100 lockers**: lockers left open are the perfect squares, because only squares have an odd number of divisors.
- **Monty Hall**: switch; you win two times in three.
- **Poisoned bottle among 1,000 with 10 testers**: number the bottles in binary; tester k drinks from bottles whose k-th bit is 1.
- **Counterfeit stack of coins with one weighing**: take 1 coin from stack 1, 2 from stack 2, …; the excess weight names the stack.

\`\`\`py
from functools import lru_cache
import random

@lru_cache(maxsize=None)
def egg_drops(eggs, floors):
    if floors <= 1 or eggs == 1:
        return floors
    return 1 + min(max(egg_drops(eggs - 1, f - 1), egg_drops(eggs, floors - f)) for f in range(1, floors + 1))

def monty(switch, trials=20000):
    wins = 0
    for _ in range(trials):
        car, pick = random.randrange(3), random.randrange(3)
        wins += (pick != car) if switch else (pick == car)
    return round(wins / trials, 2)

print(egg_drops(2, 100), [i * i for i in range(1, 11)], monty(True), monty(False))
\`\`\``);
T("Operating systems", "os-kernel-syscalls", "The kernel, system calls, interrupts and booting", "reference", `
An operating system is the program that owns the hardware and shares it out. Everything else runs as its guest.

## Why a kernel exists at all
If every program could touch the disk, memory and network card directly, one bug would corrupt everyone. So the CPU has (at least) two privilege levels:

- **Kernel mode**: every instruction is allowed, including talking to devices and changing memory maps.
- **User mode**: those instructions trap. Your program runs here.

The only way from user mode into kernel mode is through a controlled gate: a **system call**, an **interrupt** or an **exception**.

## What a system call really does
\`print("hi")\` in Python ends as the \`write\` system call. Step by step:

1. The C library puts the call number and arguments into CPU registers.
2. It runs a special instruction (\`syscall\` on x86-64). The CPU switches to kernel mode and jumps to an address the kernel registered at boot.
3. The kernel saves the user registers, looks up the call number in a table, and runs the handler.
4. The handler checks the arguments (is this file descriptor yours? is that pointer inside your memory?), does the work, and puts a result in a register.
5. The CPU returns to user mode right after the \`syscall\` instruction.

That round trip costs roughly 100 ns to 1 µs. It is why programs **buffer** output: one \`write\` of 4,096 bytes is far cheaper than 4,096 writes of one byte.

| Group | Calls | What they do |
| --- | --- | --- |
| Processes | \`fork\`, \`exec\`, \`wait\`, \`exit\`, \`kill\` | create, replace, reap, end, signal |
| Files | \`open\`, \`read\`, \`write\`, \`close\`, \`lseek\`, \`stat\` | work with file descriptors |
| Memory | \`mmap\`, \`munmap\`, \`brk\` | get and return address space |
| Network | \`socket\`, \`bind\`, \`listen\`, \`accept\`, \`connect\`, \`send\`, \`recv\` | sockets |
| Waiting | \`select\`, \`poll\`, \`epoll_wait\` | sleep until one of many descriptors is ready |

## Interrupts and exceptions
- **Hardware interrupt**: a device raises a line (key pressed, packet arrived, timer ticked). The CPU finishes the current instruction, saves state, and runs the kernel's handler for that interrupt number.
- **Timer interrupt**: fires every few milliseconds. This is how the kernel takes the CPU back from a program stuck in a loop. Without it, scheduling would depend on programs being polite.
- **Exception (trap/fault)**: caused by the instruction itself: divide by zero, an illegal instruction, a **page fault**. Some are fixed and the instruction is retried (page fault); others kill the process (segmentation fault).

## Kernel designs
| Design | Idea | Trade-off |
| --- | --- | --- |
| Monolithic (Linux) | drivers, file systems and networking all inside the kernel | fast calls between parts; a driver bug can crash everything |
| Microkernel (QNX, seL4) | kernel does only scheduling, memory and messages; the rest are user processes | isolated and robust; more message passing |
| Hybrid (Windows, macOS) | a mix | practical middle |

## Booting, in order
1. Power on: the CPU starts at a fixed address in firmware (BIOS or UEFI).
2. Firmware tests the hardware and finds a boot device.
3. It loads the **bootloader** (GRUB), which loads the kernel image into memory.
4. The kernel sets up memory maps, the interrupt table and drivers, and mounts the root file system.
5. It starts the first user process (\`init\` or \`systemd\`, process id 1), which starts everything else.

## fork and exec
\`fork\` copies the calling process; \`exec\` replaces the current program with another. A shell runs a command by forking, then exec-ing in the child, then waiting. \`fork\` is cheap because memory is shared **copy-on-write**: pages are copied only when one side writes to them.

- **Zombie**: a child that has exited but whose parent has not yet read its exit status with \`wait\`. It holds only a process-table entry.
- **Orphan**: a child whose parent exited first; process 1 adopts it.

\`\`\`py
# A toy model of the system-call table: user code may only go through the gate.
class Kernel:
    def __init__(self):
        self.files, self.next_fd = {}, 3
        self.table = {"open": self.open, "write": self.write, "close": self.close}

    def syscall(self, name, *args):
        if name not in self.table:
            return -1                       # like ENOSYS
        return self.table[name](*args)

    def open(self, path):
        fd, self.next_fd = self.next_fd, self.next_fd + 1
        self.files[fd] = [path, ""]
        return fd

    def write(self, fd, data):
        if fd not in self.files:
            return -1                       # like EBADF: not your descriptor
        self.files[fd][1] += data
        return len(data)

    def close(self, fd):
        return 0 if self.files.pop(fd, None) else -1

k = Kernel()
fd = k.syscall("open", "/tmp/a")
print(fd, k.syscall("write", fd, "hello"), k.syscall("write", 99, "x"), k.syscall("close", fd))
\`\`\`

**Asked often:** "What happens between pressing a key and the letter appearing?" Keyboard interrupt → kernel driver reads the scan code → the input goes to the terminal's buffer → the waiting process's \`read\` returns → the program handles it and calls \`write\` → the kernel sends characters to the display driver.`);

T("Operating systems", "os-scheduling-worked", "CPU scheduling: worked examples", "reference", `
Scheduling questions are arithmetic. Draw the Gantt chart, then read the numbers off it.

- **Turnaround** = finish − arrival.
- **Waiting** = turnaround − burst.
- **Response** = first time on the CPU − arrival.

## One data set, four algorithms
| Process | Arrival | Burst |
| --- | --- | --- |
| P1 | 0 | 7 |
| P2 | 2 | 4 |
| P3 | 4 | 1 |
| P4 | 5 | 4 |

- **FCFS**: P1 0–7, P2 7–11, P3 11–12, P4 12–16. Waits 0, 5, 7, 7. Average 4.75.
- **SJF (no preemption)**: at 7 the shortest waiting job is P3. P1 0–7, P3 7–8, P2 8–12, P4 12–16. Waits 0, 6, 3, 7. Average 4.
- **SRTF (preemptive)**: P1 0–2, P2 2–4, P3 4–5, P2 5–7, P4 7–11, P1 11–16. Waits 9, 1, 0, 2. Average 3.
- **Round robin, quantum 2**: more context switches and a better response time; the average wait is usually worse than SJF.

Why SJF gives the least average wait: moving a short job ahead of a long one reduces the short job's wait by the long burst and increases the long job's wait by only the short burst.

## Why real systems do not use SJF
Nobody knows the burst length in advance. Systems **estimate** it from history with an exponential average: \`next = α · last + (1 − α) · previous estimate\`. The multilevel feedback queue does this without arithmetic: a task that uses its whole slice is probably CPU-bound and drops to a lower-priority queue with a longer slice; a task that blocks early is probably interactive and stays high.

Linux's fair scheduler keeps, for each task, how much CPU time it has had (weighted by priority) and always runs the task that has had the least. The tasks sit in a balanced tree keyed by that number, so picking the next one is O(log n).

## Things to say when asked
- **Starvation**: a task that never gets picked (low priority, long job under SJF). Cure: **ageing**.
- **Convoy effect**: short jobs stuck behind one long job under FCFS.
- **Quantum too small**: all time goes to context switches. **Too large**: round robin turns into FCFS. Typical values are 1–100 ms.
- **Priority inversion**: a high-priority task waits for a lock held by a low-priority task that a medium-priority task keeps preempting. Cure: **priority inheritance** (the holder temporarily runs at the waiter's priority).
- **Multi-core**: each core has its own queue (good for cache warmth), with periodic balancing between queues.

\`\`\`py
import heapq

def srtf(jobs):                      # jobs: (arrival, burst); returns waiting times
    order = sorted(range(len(jobs)), key=lambda i: jobs[i][0])
    left = [b for _, b in jobs]
    finish, ready, t, k = {}, [], 0, 0
    while len(finish) < len(jobs):
        while k < len(order) and jobs[order[k]][0] <= t:
            heapq.heappush(ready, (left[order[k]], order[k]))
            k += 1
        if not ready:
            t = jobs[order[k]][0]
            continue
        _, i = heapq.heappop(ready)
        nxt = jobs[order[k]][0] if k < len(order) else float("inf")
        run = min(left[i], nxt - t)          # run until done or the next arrival
        t += run
        left[i] -= run
        if left[i]:
            heapq.heappush(ready, (left[i], i))
        else:
            finish[i] = t
    return [finish[i] - a - b for i, (a, b) in enumerate(jobs)]

def fcfs(jobs):
    t, waits = 0, []
    for a, b in jobs:
        t = max(t, a)
        waits.append(t - a)
        t += b
    return waits

jobs = [(0, 7), (2, 4), (4, 1), (5, 4)]
print(fcfs(jobs), sum(fcfs(jobs)) / 4)
print(srtf(jobs), sum(srtf(jobs)) / 4)
\`\`\``);

T("Operating systems", "os-virtual-memory", "Virtual memory in depth: paging, TLB, page replacement", "reference", `
Each process believes it owns a large, private, contiguous block of memory. That is an illusion kept up by the CPU and the kernel together.

## Why virtual addresses
- **Isolation**: process A cannot name process B's memory at all.
- **Simplicity**: every program can be compiled as if it starts at the same address.
- **More than RAM**: pages not in use can live on disk.
- **Sharing**: one copy of a library is mapped into many processes.

## Translation
Memory is cut into fixed **pages** (usually 4 KB); physical memory into **frames** of the same size. A virtual address is \`(page number, offset)\`. The **page table** maps page number → frame number; the offset is kept as is.

With 48-bit addresses a flat table would need 2³⁶ entries per process. So the table is a **tree** with four levels: each 9 bits of the address pick an entry at one level. Parts of the address space that are unused have no sub-tables, so the tree stays small.

Each entry also holds flags: present, writable, user-accessible, accessed, dirty.

## The TLB
Walking four levels on every memory access would make each access five accesses. The **translation lookaside buffer** is a small cache inside the CPU of recent page → frame translations. A hit costs nothing extra; a miss costs a table walk. This is one reason code that touches memory in order is fast: it stays on few pages. On a context switch the TLB must be flushed or tagged with a process id, which is a hidden cost of switching processes (threads of one process share the table, so they do not pay it).

**Effective access time**: with TLB hit rate \`h\`, memory time \`m\` and TLB time \`t\`: \`h · (t + m) + (1 − h) · (t + (levels + 1) · m)\`.

## Page faults
The CPU finds an entry marked not present and traps to the kernel, which decides:

1. **Invalid address** → segmentation fault; the process is killed.
2. **Valid, never touched** (new heap or stack page) → give it a zeroed frame. This is *demand paging*: memory you allocate costs nothing until you touch it.
3. **Valid, on disk** (swapped out or a mapped file) → find a free frame (maybe evicting another page), read the page in, update the table, and re-run the instruction. This takes milliseconds: about 100,000 times slower than a normal access.
4. **Write to a copy-on-write page** → copy the page, then let the write go on.

## Page replacement
When no frame is free, which page should go?

| Policy | Rule | Notes |
| --- | --- | --- |
| FIFO | oldest loaded | simple; can get **worse with more frames** (Belady's anomaly) |
| Optimal | the one used furthest in the future | impossible in practice; the yardstick |
| LRU | least recently used | close to optimal; exact tracking is too costly |
| Clock (second chance) | sweep a circle; skip and clear pages whose "accessed" bit is set | what real kernels approximate |

**Thrashing**: the processes together need more pages than there are frames, so the system spends its time faulting. Signs: CPU use falls while disk activity rises. Cure: run fewer processes or add memory. The **working set** of a process is the set of pages it used recently; the kernel tries to keep that in memory.

## Fragmentation and allocation
- **Internal**: space wasted inside an allocated block (a 4 KB page for 100 bytes).
- **External**: free space cut into pieces too small to use. Paging removes it for physical memory; heaps still have it.
- **Segmentation**: variable-sized regions (code, stack, heap) with a base and limit. Modern systems use paging, with segments as a logical idea.
- \`malloc\` asks the kernel for big regions (\`brk\`, \`mmap\`) and cuts them up itself using free lists by size class, so most allocations need no system call.

## Stack and heap
| | Stack | Heap |
| --- | --- | --- |
| Holds | call frames: return address, local variables | objects that outlive a call |
| Allocation | move one pointer | search free lists |
| Freed | automatically on return | explicitly or by a garbage collector |
| Limit | small (about 8 MB) → stack overflow on deep recursion | large |

In Python every object lives on the heap; the stack holds frames with references to them. That is why deep recursion hits \`RecursionError\` long before memory runs out.

\`\`\`py
from collections import OrderedDict

def fifo(refs, frames):
    mem, order, faults = set(), [], 0
    for p in refs:
        if p not in mem:
            faults += 1
            if len(mem) == frames:
                mem.discard(order.pop(0))
            mem.add(p)
            order.append(p)
    return faults

def lru(refs, frames):
    mem, faults = OrderedDict(), 0
    for p in refs:
        if p in mem:
            mem.move_to_end(p)
        else:
            faults += 1
            if len(mem) == frames:
                mem.popitem(last=False)
            mem[p] = True
    return faults

def optimal(refs, frames):
    mem, faults = [], 0
    for i, p in enumerate(refs):
        if p in mem:
            continue
        faults += 1
        if len(mem) == frames:
            later = refs[i + 1:]
            victim = max(mem, key=lambda q: later.index(q) if q in later else len(later) + 1)
            mem.remove(victim)
        mem.append(p)
    return faults

refs = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]
print(fifo(refs, 3), fifo(refs, 4))      # 9 then 10: more frames, more faults (Belady)
print(lru(refs, 3), optimal(refs, 3))

def translate(vaddr, table, page_size=4096):
    page, offset = divmod(vaddr, page_size)
    if page not in table:
        return "page fault"
    return table[page] * page_size + offset

print(translate(8200, {0: 5, 2: 9}), translate(4100, {0: 5, 2: 9}))
\`\`\``);

T("Operating systems", "os-concurrency-primitives", "Concurrency: locks, semaphores, monitors and the classic problems", "reference", `
Two threads that share data and can be interrupted at any instruction will, sooner or later, interleave badly.

## Why \`count += 1\` is not safe
It is three steps: read \`count\`, add one, write it back. If thread A reads 5, is paused, thread B reads 5 and writes 6, then A writes 6, one update is lost. This is a **race condition**. The code that touches the shared data is a **critical section**. A correct solution needs:

1. **Mutual exclusion**: at most one thread inside.
2. **Progress**: if nobody is inside, someone who wants in gets in.
3. **Bounded waiting**: nobody waits for ever.

\`\`\`py
def increment(shared):
    value = shared["count"]        # read
    yield                          # the thread can be paused here
    shared["count"] = value + 1    # write back a stale value

shared = {"count": 0}
a, b = increment(shared), increment(shared)
next(a); next(b)                   # both read 0
for t in (a, b):
    try: next(t)
    except StopIteration: pass
print(shared["count"])             # 1, not 2: one update was lost
\`\`\`

## How a lock is built
A lock cannot be built from ordinary reads and writes alone, because "check that it is free, then take it" is itself a race. The CPU provides an **atomic** instruction, such as *compare-and-swap*: "if this memory holds X, set it to Y, and tell me whether you did", done as one indivisible step.

- **Spinlock**: loop on compare-and-swap until it succeeds. Good only when the wait is shorter than a context switch.
- **Mutex**: try once; if taken, ask the kernel to put the thread to sleep until the holder releases (Linux: \`futex\`). No CPU is burned while waiting.

## The tools
| Tool | What it is | Use it for |
| --- | --- | --- |
| Mutex | one holder; only the holder may unlock | protecting a critical section |
| Semaphore | a counter with \`wait\` (decrement, sleep if it would go below 0) and \`signal\` (increment, wake one) | limiting to N users; signalling between threads |
| Condition variable | "sleep until someone says the state changed", always used with a mutex and a \`while\` loop | waiting for a condition (queue not empty) |
| Monitor | an object whose methods all hold one lock, plus condition variables | Java \`synchronized\`, Python \`with lock\` |
| Read-write lock | many readers or one writer | read-heavy data |
| Atomic variable | single values updated with compare-and-swap | counters, flags |

**Why \`while\` and not \`if\` around a condition wait:** between being woken and getting the lock back, another thread may have taken the item; also, wake-ups can happen for no reason. Always re-check.

## Producer and consumer (bounded buffer)
Producers must wait when the buffer is full; consumers when it is empty. Two counting semaphores (\`empty\` slots, \`full\` slots) and one mutex. Taking the mutex **before** the semaphore deadlocks: a producer would hold the mutex while sleeping on a full buffer, and no consumer could get in to empty it.

\`\`\`py
# Threads cannot be started in this page, so each "thread" is a generator and
# \`yield\` marks a point where the scheduler may switch to another one.
import collections, random

class Semaphore:
    def __init__(self, n): self.n = n
    def try_acquire(self):
        if self.n == 0: return False
        self.n -= 1
        return True
    def release(self): self.n += 1

buf, SIZE = collections.deque(), 3
empty, full = Semaphore(SIZE), Semaphore(0)
out, peak = [], 0

def producer(n):
    for i in range(n):
        while not empty.try_acquire():     # wait for a free slot
            yield
        buf.append(i)                      # critical section (no yield inside = mutex held)
        full.release()                     # one more item
        yield

def consumer(n):
    for _ in range(n):
        while not full.try_acquire():      # wait for an item
            yield
        out.append(buf.popleft())
        empty.release()
        yield

random.seed(1)
tasks = [producer(10), consumer(10)]
while tasks:
    t = random.choice(tasks)               # an arbitrary interleaving
    try:
        next(t)
        peak = max(peak, len(buf))
    except StopIteration:
        tasks.remove(t)
print(out, "largest buffer:", peak)
\`\`\`

## Readers and writers
Many readers may read together; a writer needs to be alone. The simple solution (count the readers; the first reader locks out writers, the last lets them in) can **starve writers** when readers keep arriving. The fair version makes new readers queue behind a waiting writer.

## Dining philosophers
Five philosophers, five forks, each needs both neighbours' forks. If all pick up the left fork at once, nobody can get the right one: **deadlock**. Fixes:

- **Order the resources**: always take the lower-numbered fork first. A cycle of waiting becomes impossible.
- Let at most four sit down at once (a semaphore of 4).
- Take both forks or neither, inside one lock.

\`\`\`py
# Simulated with generators: \`yield\` is where a thread could be paused.
def run(order_forks, rounds=3, N=5):
    holder = [None] * N
    meals = [0] * N

    def philosopher(i):
        first, second = order_forks(i, N)
        for _ in range(rounds):
            for f in (first, second):
                while holder[f] is not None:
                    yield "waiting"
                holder[f] = i
                yield "took"
            meals[i] += 1
            holder[first] = holder[second] = None
            yield "ate"

    tasks = {i: philosopher(i) for i in range(N)}
    while tasks:
        states = {}
        for i in list(tasks):              # round robin: the worst case for the naive order
            try:
                states[i] = next(tasks[i])
            except StopIteration:
                del tasks[i]
        if tasks and all(v == "waiting" for v in states.values()):
            return "deadlock", meals
    return "finished", meals

print(run(lambda i, N: (i, (i + 1) % N)))                 # everyone takes the left fork first
print(run(lambda i, N: tuple(sorted((i, (i + 1) % N)))))  # global order: lower number first
\`\`\`

## Other failures
- **Deadlock**: threads wait on each other in a cycle; nothing moves.
- **Livelock**: threads keep reacting to each other and changing state, but no work gets done (two people stepping aside in a corridor).
- **Starvation**: one thread never gets its turn although others progress.

**Python:** the GIL makes each bytecode atomic, not each statement. \`count += 1\` across threads can still lose updates. Use \`threading.Lock\`, or \`queue.Queue\`, which is a ready-made bounded buffer. (The examples here simulate threads with generators because this page's Python cannot start real threads.)`);

T("Operating systems", "os-deadlock-bankers", "Deadlock: conditions, detection and the banker's algorithm", "reference", `
A set of processes is deadlocked when each waits for a resource held by another in the set.

## The four conditions (all must hold)
1. **Mutual exclusion**: the resource cannot be shared.
2. **Hold and wait**: a process holds one resource while waiting for another.
3. **No preemption**: a resource cannot be taken away.
4. **Circular wait**: a cycle P1 → P2 → … → P1 of "waits for".

Break any one and deadlock is impossible. That is **prevention**:

| Break | How | Cost |
| --- | --- | --- |
| Mutual exclusion | make it shareable (read-only), or spool | rarely possible |
| Hold and wait | ask for everything at once | low use of resources; starvation |
| No preemption | if a request fails, release what you hold and retry | work may be lost |
| Circular wait | number the resources; always acquire in increasing order | the practical one: **lock ordering** |

## The other strategies
- **Avoidance**: grant a request only if the system stays in a *safe state* (banker's algorithm below). Needs each process's maximum claim in advance.
- **Detection and recovery**: let it happen; look for a cycle in the wait-for graph now and then; kill or roll back a victim. Databases do this.
- **Ignore it** (the "ostrich" approach): what general-purpose operating systems do for user programs, because prevention costs more than the rare deadlock.

## Banker's algorithm
A state is **safe** if there is some order in which every process can finish, each one getting its remaining need from what is free plus what earlier finishers return.

- \`available[j]\`: free units of resource \`j\`.
- \`allocation[i][j]\`: what process \`i\` holds.
- \`need[i][j] = max[i][j] − allocation[i][j]\`.

Safety check: repeatedly find a process whose need ≤ available; pretend it runs and returns its allocation; mark it done. If all get marked, the state is safe. To handle a request: pretend to grant it, run the safety check, and undo it if the result is unsafe.

Unsafe does not mean deadlocked; it means deadlock can no longer be ruled out.

\`\`\`py
def safe_sequence(available, allocation, need):
    work, n = available[:], len(allocation)
    done, order = [False] * n, []
    progress = True
    while progress:
        progress = False
        for i in range(n):
            if not done[i] and all(x <= w for x, w in zip(need[i], work)):
                work = [w + a for w, a in zip(work, allocation[i])]
                done[i] = progress = True
                order.append(i)
    return order if all(done) else None

allocation = [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]]
maximum    = [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]]
need = [[m - a for m, a in zip(mr, ar)] for mr, ar in zip(maximum, allocation)]
print(safe_sequence([3, 3, 2], allocation, need))        # a safe order exists
print(safe_sequence([0, 1, 0], allocation, need))        # None: unsafe

def has_cycle(waits_for):                                 # detection on a wait-for graph
    state = {}
    def visit(u):
        state[u] = 1
        for v in waits_for.get(u, []):
            if state.get(v) == 1 or (v not in state and visit(v)):
                return True
        state[u] = 2
        return False
    return any(u not in state and visit(u) for u in waits_for)

print(has_cycle({"A": ["B"], "B": ["C"], "C": ["A"]}), has_cycle({"A": ["B"], "B": ["C"]}))
\`\`\``);

T("Operating systems", "os-files-disks-io", "File systems, disks and I/O", "reference", `
A disk is a huge array of blocks. A file system turns it into named files in folders.

## What a file is on disk
- **Inode**: a file's record: size, owner, permissions, times, and where its data blocks are. It does **not** contain the name.
- **Directory**: a file whose content is a table of \`name → inode number\`.
- **Hard link**: a second name for the same inode. The inode counts its links and is freed when the count reaches zero and no process has it open.
- **Soft (symbolic) link**: a small file holding a path. It can cross file systems and can dangle.
- **File descriptor**: a small integer in a per-process table that points to an open-file record (position, mode), which points to the inode. 0, 1 and 2 are standard input, output and error.

## Finding the blocks
| Method | How | Good | Bad |
| --- | --- | --- | --- |
| Contiguous | start + length | fastest reads | files cannot grow; fragmentation |
| Linked (FAT) | each block names the next (in a table) | simple | random access walks the chain |
| Indexed (inodes) | inode holds 12 direct pointers, then single, double and triple indirect blocks | fast random access, big files | extra reads for big files |
| Extents (ext4, NTFS) | list of (start, length) runs | compact and fast | |

With 4 KB blocks and 4-byte pointers, one indirect block holds 1,024 pointers: 12 direct blocks cover 48 KB, single indirect 4 MB more, double indirect 4 GB more.

## Surviving a crash
Creating a file changes several blocks (inode, directory, free-space map). Power loss between them leaves the disk inconsistent. A **journaling** file system first writes "I am about to do these changes" to a log, then does them, then marks the entry done. After a crash it replays or discards incomplete entries: seconds instead of a full disk scan. Copy-on-write file systems (ZFS, Btrfs) never overwrite: they write new blocks and switch one root pointer.

## The page cache and why \`fsync\` exists
\`write\` copies your bytes into the kernel's memory (the page cache) and returns. The kernel writes them to the device later. This makes writes fast, and means data can be lost if power fails. \`fsync(fd)\` blocks until the device has the data. Databases call it at every commit.

## Disks
- **Hard disk**: platters and a moving head. Cost of a read = seek (move the head, about 5 ms) + rotation + transfer. Sequential reads are 100 times faster than random ones.
- **SSD**: no moving parts; random reads are fast (about 0.1 ms). Flash cells are erased in large blocks and wear out, so the drive's controller remaps writes (wear levelling).

Disk scheduling for hard disks (requests at tracks; head position given):

- **FCFS**: in arrival order.
- **SSTF**: nearest request first; can starve far ones.
- **SCAN (elevator)**: sweep to one end serving requests, then back.
- **C-SCAN**: sweep one way only, then jump back; more even waits.
- **LOOK / C-LOOK**: like SCAN, but turn at the last request instead of the edge.

## RAID
| Level | Layout | Survives | Notes |
| --- | --- | --- | --- |
| 0 | striping | nothing | speed only |
| 1 | mirroring | one disk | half the capacity |
| 5 | striping + one parity block per stripe | one disk | parity is the XOR of the data blocks |
| 6 | two parities | two disks | |
| 10 | mirrors, striped | one per mirror | fast and safe, costly |

## How programs wait for I/O
- **Blocking**: the thread sleeps until data is ready. Simple; one thread per connection.
- **Non-blocking + polling**: the call returns "not ready"; wasteful if you loop.
- **I/O multiplexing** (\`select\`, \`poll\`, \`epoll\`): one thread asks "which of these 10,000 sockets are ready?" This is what event loops (\`asyncio\`, Node.js, nginx) are built on.
- **Asynchronous I/O**: start the operation; get told when it is finished.
- **DMA**: the device copies data straight into memory and raises one interrupt at the end, instead of one per byte.

\`\`\`py
def total_seek(order, head):
    moved = 0
    for t in order:
        moved += abs(t - head)
        head = t
    return moved

def sstf(reqs, head):
    left, order = reqs[:], []
    while left:
        nxt = min(left, key=lambda t: abs(t - head))
        left.remove(nxt)
        order.append(nxt)
        head = nxt
    return order

def look(reqs, head):                 # going up first
    up = sorted(t for t in reqs if t >= head)
    down = sorted((t for t in reqs if t < head), reverse=True)
    return up + down

reqs, head = [98, 183, 37, 122, 14, 124, 65, 67], 53
print(total_seek(reqs, head), total_seek(sstf(reqs, head), head), total_seek(look(reqs, head), head))

def parity(blocks):                   # RAID 5: rebuild a lost block from the others
    p = 0
    for b in blocks:
        p ^= b
    return p

data = [0b1011, 0b0110, 0b1100]
p = parity(data)
print(parity([data[0], data[2], p]) == data[1])
\`\`\``);

T("Operating systems", "os-ipc-signals", "Inter-process communication, signals and containers", "reference", `
Processes have separate memory, so they need the kernel's help to talk.

| Mechanism | What it is | When |
| --- | --- | --- |
| Pipe | one-way byte stream between related processes (a shell pipeline) | shell pipelines |
| Named pipe (FIFO) | a pipe with a name in the file system | unrelated processes on one machine |
| Message queue | kernel-held queue of discrete messages | decoupled sender and receiver |
| Shared memory | the same frames mapped into both processes | fastest (no copying); needs your own locking |
| Socket | two-way channel, local or over a network | everything networked |
| Signal | a small asynchronous notification | "stop", "child exited", "reload config" |
| File / memory-mapped file | both read and write the same file | simple persistence |

## Pipes in detail
A pipe is a small buffer in the kernel (64 KB on Linux) with a read end and a write end. A writer blocks when it is full; a reader blocks when it is empty; a reader gets end-of-file when every write end is closed. \`ls | wc\` works like this: the shell creates a pipe, forks twice, points the first child's output and the second child's input at the pipe's two ends, and exec-s the programs.

## Signals
The kernel interrupts the process and runs its handler (or the default action).

| Signal | Sent when | Default |
| --- | --- | --- |
| \`SIGINT\` | Ctrl+C | terminate |
| \`SIGTERM\` | polite "please exit" (\`kill\`) | terminate; can be handled to clean up |
| \`SIGKILL\` | \`kill -9\` | terminate; **cannot** be caught |
| \`SIGSEGV\` | invalid memory access | terminate with core dump |
| \`SIGCHLD\` | a child exited | ignore |
| \`SIGSTOP\` / \`SIGCONT\` | pause / resume | cannot be caught / continue |

Graceful shutdown = handle \`SIGTERM\`: stop taking new work, finish what is in flight, flush, exit.

## Threads, processes, coroutines
| | Process | Thread | Coroutine (\`async\`) |
| --- | --- | --- | --- |
| Scheduled by | kernel | kernel | your program's event loop |
| Memory | separate | shared | shared |
| Switch cost | highest | medium | a function call |
| Uses many cores | yes | yes (not for Python code, because of the GIL) | no |
| Best for | isolation, CPU work in Python | blocking I/O | very many waiting connections |

## Virtual machines and containers
- **Virtual machine**: a hypervisor pretends to be hardware; each VM runs its own kernel. Strong isolation, heavier.
- **Container**: an ordinary process that the kernel has given a restricted view: **namespaces** (its own process ids, network, mount points) and **cgroups** (limits on CPU and memory). All containers share the host kernel. Starts in milliseconds.

\`\`\`py
from collections import deque

# Message passing instead of shared memory. Each worker is a generator standing in
# for a process; the only thing they share is the two queues.
jobs, results = deque(), []

def worker(name):
    while True:
        while not jobs:
            yield                      # blocked on an empty queue
        n = jobs.popleft()
        if n is None:                  # the "poison pill" that tells a worker to stop
            return
        results.append((name, n, n * n))
        yield

workers = [worker(w) for w in "ABC"]
for n in range(6): jobs.append(n)
for _ in workers: jobs.append(None)
while workers:
    for w in workers[:]:
        try:
            next(w)
        except StopIteration:
            workers.remove(w)
print(results)
\`\`\`

## Quick answers
- **Why is a thread switch cheaper than a process switch?** Same address space: no page-table change and no TLB flush.
- **What is shared between threads?** Code, heap, globals, open files. Not shared: stack, registers, program counter.
- **What is a daemon?** A background process with no terminal.
- **What does \`kill -9\` skip?** Every clean-up handler; buffers are not flushed.`);
T("Databases & SQL", "db-relational-model", "The relational model, ER design and keys", "reference", `
A relational database stores facts as rows in tables and lets you ask questions without saying how to find the answer.

## Why tables
Before relational databases, programs followed pointers between records; changing the layout broke every program. The relational model separates **what** you ask (SQL) from **how** it is stored (files, indexes), so storage can change without touching queries. This is called *data independence*.

## Vocabulary
| Term | Meaning |
| --- | --- |
| Relation | a table |
| Tuple | a row |
| Attribute | a column |
| Domain | the allowed values of a column |
| Schema | the table definitions |
| Instance | the rows at this moment |

## Keys
- **Super key**: any set of columns that identifies a row.
- **Candidate key**: a super key with nothing spare (remove any column and it stops identifying).
- **Primary key**: the candidate key you chose. Unique and not null.
- **Alternate key**: the candidate keys you did not choose.
- **Composite key**: a key of several columns.
- **Foreign key**: columns that must match a key in another table (or be null). This is **referential integrity**.
- **Surrogate key**: a made-up id (auto-increment, UUID) used instead of a natural key such as an email, because natural values change.

When a referenced row is deleted, the foreign key says what happens: \`RESTRICT\` (refuse), \`CASCADE\` (delete the children too), \`SET NULL\`.

## ER modelling
Draw **entities** (things: Student, Course), their **attributes**, and **relationships** (Student *enrols in* Course) with a **cardinality**.

| Relationship | Turn it into |
| --- | --- |
| One-to-one | a foreign key with a unique constraint on either side, or one merged table |
| One-to-many | a foreign key on the "many" side (each order row holds its customer id) |
| Many-to-many | a **junction table** holding both keys (enrolment: student id, course id, grade) |
| Multi-valued attribute (several phone numbers) | its own table |
| Weak entity (order line, which has no meaning without its order) | a table whose key includes the owner's key |

## Constraints
\`PRIMARY KEY\`, \`FOREIGN KEY\`, \`UNIQUE\`, \`NOT NULL\`, \`CHECK (price >= 0)\`, \`DEFAULT\`. A constraint in the database protects the data from every program, including the buggy ones.

## Relational algebra: what SQL turns into
| Operator | Symbol | SQL |
| --- | --- | --- |
| Selection | σ | \`WHERE\` |
| Projection | π | the column list |
| Join | ⋈ | \`JOIN … ON\` |
| Union, difference, intersection | ∪ − ∩ | \`UNION\`, \`EXCEPT\`, \`INTERSECT\` |
| Cartesian product | × | \`CROSS JOIN\` |
| Rename | ρ | \`AS\` |
| Grouping | γ | \`GROUP BY\` |

The database's planner rewrites your query as a tree of these and rearranges it (for example, filtering before joining) because the algebra guarantees the same answer.

## NULL
\`NULL\` means "unknown". Any comparison with it is unknown, not true or false, so \`WHERE x = NULL\` matches nothing; use \`IS NULL\`. \`COUNT(col)\` skips nulls, \`COUNT(*)\` does not. \`NOT IN (subquery)\` returns nothing if the subquery contains a null; prefer \`NOT EXISTS\`.

\`\`\`py
# Tables as lists of dicts; the three core operators in a few lines each.
students = [{"sid": 1, "name": "Asha"}, {"sid": 2, "name": "Ravi"}, {"sid": 3, "name": "Meera"}]
enrol = [{"sid": 1, "course": "DB"}, {"sid": 1, "course": "OS"}, {"sid": 2, "course": "DB"}]

select = lambda rows, pred: [r for r in rows if pred(r)]
project = lambda rows, cols: [{c: r[c] for c in cols} for r in rows]
def join(left, right, key):
    index = {}
    for r in right:
        index.setdefault(r[key], []).append(r)
    return [{**l, **r} for l in left for r in index.get(l[key], [])]

db = select(join(students, enrol, "sid"), lambda r: r["course"] == "DB")
print(project(db, ["name"]))

def violates_fk(child, parent, key):
    keys = {p[key] for p in parent}
    return [c for c in child if c[key] not in keys]

print(violates_fk(enrol + [{"sid": 9, "course": "CN"}], students, "sid"))
\`\`\``);

T("Databases & SQL", "db-normalisation-worked", "Normalisation worked step by step", "reference", `
Normalisation removes repeated facts so that each fact is stored once. Repetition is what causes the three **anomalies**.

Start with one wide table of orders:

| order_id | customer | cust_city | product | price | qty |
| --- | --- | --- | --- | --- | --- |
| 1 | Asha | Pune | Pen | 10 | 3 |
| 1 | Asha | Pune | Book | 200 | 1 |
| 2 | Ravi | Delhi | Pen | 10 | 5 |

- **Update anomaly**: Asha moves; you must change several rows and may miss one.
- **Insert anomaly**: you cannot record a new product until someone orders it.
- **Delete anomaly**: delete order 2 and you lose Ravi's city.

## Functional dependencies
\`X → Y\` means: rows that agree on X always agree on Y. Here: \`order_id → customer\`, \`customer → cust_city\`, \`product → price\`, \`(order_id, product) → qty\`. The key is \`(order_id, product)\`.

## The normal forms
| Form | Rule | What breaks it here |
| --- | --- | --- |
| 1NF | every cell holds one value; no repeating groups | a cell like "Pen, Book" |
| 2NF | 1NF, and no non-key column depends on only **part** of the key | \`product → price\`, \`order_id → customer\` |
| 3NF | 2NF, and no non-key column depends on another non-key column | \`customer → cust_city\` |
| BCNF | for every dependency \`X → Y\`, X is a super key | rare leftovers when candidate keys overlap |

The usual memory aid: every non-key column depends on **the key** (1NF), **the whole key** (2NF), and **nothing but the key** (3NF).

## Decomposing
1. 2NF: split off what depends on part of the key. \`products(product, price)\`, \`orders(order_id, customer, cust_city)\`, \`lines(order_id, product, qty)\`.
2. 3NF: split off what depends on a non-key column. \`customers(customer, cust_city)\`, \`orders(order_id, customer)\`.

A good decomposition is **lossless** (joining the pieces gives back exactly the original rows; true when the shared columns are a key of one piece) and **dependency-preserving** (each dependency can be checked inside one table).

## Finding keys: attribute closure
The closure of a set of columns is everything they determine. Start with the set; repeatedly add \`Y\` for any \`X → Y\` whose \`X\` is already inside. A set is a super key when its closure is all columns.

## When to denormalise
Joins cost time. Read-heavy systems sometimes store a copy on purpose (the customer's name on each order, a running total) and accept the work of keeping it in step. Normalise first; denormalise with a measured reason.

\`\`\`py
def closure(attrs, fds):
    result = set(attrs)
    changed = True
    while changed:
        changed = False
        for left, right in fds:
            if set(left) <= result and not set(right) <= result:
                result |= set(right)
                changed = True
    return result

fds = [("O", "C"), ("C", "T"), ("P", "R"), ("OP", "Q")]   # O order, C customer, T city, P product, R price, Q qty
print(sorted(closure("O", fds)))
print(sorted(closure("OP", fds)), closure("OP", fds) == set("OCTPRQ"))

from itertools import combinations
def candidate_keys(all_attrs, fds):
    keys = []
    for size in range(1, len(all_attrs) + 1):
        for combo in combinations(sorted(all_attrs), size):
            if closure(combo, fds) == set(all_attrs) and not any(set(k) <= set(combo) for k in keys):
                keys.append(combo)
    return keys

print(candidate_keys("OCTPRQ", fds))
\`\`\``);

T("Databases & SQL", "db-indexes-internals", "Indexes inside: B+ trees, hash indexes, and when an index is used", "reference", `
Without an index, finding rows means reading the whole table. An index is a second, sorted structure that points to the rows.

## Why a B+ tree and not a binary tree
Data lives on disk in **pages** (4–16 KB), and reading a page is the expensive step. A binary tree with a million keys is 20 levels deep: 20 page reads. A B+ tree node fills a whole page and holds hundreds of keys, so its **fan-out** is in the hundreds. With fan-out 200, three levels reach 8 million rows and four levels reach 1.6 billion. The top levels stay in memory, so a lookup is usually one or two disk reads.

Structure:

- **Internal nodes** hold only keys and child pointers: signposts.
- **Leaf nodes** hold the keys with row pointers (or the rows themselves) and are **linked** left to right.
- All leaves are at the same depth; the tree is always balanced.
- Insert into a full node → **split** it and push the middle key up. Delete below half full → borrow from or merge with a neighbour.

Because the leaves are a sorted linked list, a B+ tree serves \`=\`, \`<\`, \`BETWEEN\`, \`ORDER BY\`, and prefix matches (\`LIKE 'abc%'\`). It cannot serve \`LIKE '%abc'\`.

## Other kinds
| Index | Good for | Not for |
| --- | --- | --- |
| Hash | exact match in O(1) | ranges, sorting |
| LSM tree (Cassandra, RocksDB) | very heavy writes: append to memory, flush sorted files, merge in the background | reads check several files (Bloom filters help) |
| Bitmap | columns with few distinct values, in analytics | frequent updates |
| Inverted | full-text search: word → list of documents | |
| R-tree / geohash | spatial: "points near here" | |

## Clustered and secondary
- **Clustered index**: the table itself is stored in key order; the leaves **are** the rows. One per table (the primary key in MySQL InnoDB).
- **Secondary index**: a separate tree whose leaves hold the key plus a pointer to the row (in InnoDB, the primary key, which costs a second lookup).
- **Covering index**: contains every column the query needs, so the table is never touched.

## Composite indexes and the leftmost-prefix rule
An index on \`(a, b, c)\` is sorted by \`a\`, then \`b\` within equal \`a\`, then \`c\`. It can be used for conditions on \`a\`, on \`a, b\`, or on \`a, b, c\`. It cannot be used for \`b\` alone, in the same way a phone book sorted by surname does not help you find a first name. After a range condition on one column, the later columns are no longer in order.

Put equality columns first, then the range or sort column.

## When the planner ignores your index
- The condition matches a large share of the table; scanning is cheaper than many random lookups.
- A function is applied to the column: \`WHERE LOWER(email) = …\` or \`WHERE year(d) = 2024\`. Rewrite as a range, or index the expression.
- A type mismatch forces a conversion.
- A leading wildcard, or \`OR\` across different columns.
- Out-of-date statistics.

## The cost
Every insert, update and delete must also update every index. Indexes take disk and memory. Index what you filter, join and sort on, and no more. Use \`EXPLAIN\` to see whether a query does an index lookup or a full scan.

\`\`\`py
import bisect

class BPlusLeafLevel:
    """The idea of the leaf level: sorted keys give both point and range lookups."""
    def __init__(self, rows, key):
        self.entries = sorted((r[key], i) for i, r in enumerate(rows))
        self.keys = [k for k, _ in self.entries]
        self.rows = rows

    def equal(self, value):
        lo, hi = bisect.bisect_left(self.keys, value), bisect.bisect_right(self.keys, value)
        return [self.rows[i] for _, i in self.entries[lo:hi]]

    def between(self, low, high):
        lo, hi = bisect.bisect_left(self.keys, low), bisect.bisect_right(self.keys, high)
        return [self.rows[i] for _, i in self.entries[lo:hi]]

rows = [{"id": i, "age": a} for i, a in enumerate([31, 25, 40, 25, 19, 33])]
idx = BPlusLeafLevel(rows, "age")
print(idx.equal(25))
print([r["id"] for r in idx.between(25, 33)])

import math
def levels(rows, fanout):
    return max(1, math.ceil(math.log(rows, fanout)))
print(levels(10**6, 2), levels(10**6, 200), levels(10**9, 200))
\`\`\``);

T("Databases & SQL", "db-transactions-isolation", "Transactions: ACID, anomalies, isolation levels, locks and MVCC", "reference", `
A transaction is a group of statements that must behave as one step.

## ACID, and how each is delivered
| Letter | Promise | Mechanism |
| --- | --- | --- |
| Atomicity | all or nothing | undo log: on failure, roll changes back |
| Consistency | constraints hold before and after | constraints + your own correct logic |
| Isolation | concurrent transactions do not see each other's half-done work | locks or multi-versioning |
| Durability | once committed, it survives a crash | write-ahead log flushed to disk at commit |

## What goes wrong without isolation
| Anomaly | What happens |
| --- | --- |
| Dirty read | you read a change that is later rolled back |
| Non-repeatable read | you read a row twice and get different values, because another transaction committed in between |
| Phantom read | you run the same range query twice and new rows appear |
| Lost update | two transactions read a value, both write back, one overwrites the other |
| Write skew | two transactions each read a condition that holds, each change a **different** row, and together break the condition (two doctors both go off call) |

## Isolation levels
| Level | Dirty read | Non-repeatable | Phantom |
| --- | --- | --- | --- |
| Read uncommitted | possible | possible | possible |
| Read committed (PostgreSQL default) | no | possible | possible |
| Repeatable read (MySQL default) | no | no | possible in the standard |
| Serializable | no | no | no |

Higher levels are safer and allow less concurrency. **Serializable** means the result equals some one-at-a-time order of the transactions.

## Locking
- **Shared (S)** lock to read; **exclusive (X)** lock to write. Many S locks can coexist; X excludes everything.
- **Two-phase locking (2PL)**: a transaction only acquires locks, then only releases them. This guarantees serializability. *Strict* 2PL holds all locks until commit, which also prevents dirty reads.
- Locks can cause **deadlock**. The database finds a cycle in the wait-for graph and aborts one transaction; your code should retry.
- Granularity: row locks (more concurrency, more bookkeeping) or table locks.

## MVCC: readers do not block writers
Instead of overwriting, an update writes a **new version** of the row stamped with the writer's transaction id. Each transaction reads from a **snapshot**: it sees only versions committed before it started. So a long report does not block updates and updates do not block the report. Old versions are cleaned up later (PostgreSQL's \`VACUUM\`). The cost is extra storage and the write-skew anomaly at snapshot isolation.

## Optimistic and pessimistic
- **Pessimistic**: lock first (\`SELECT … FOR UPDATE\`). Good when conflicts are common.
- **Optimistic**: read a version number; update with \`WHERE version = old\`; if no row changed, someone else got there first, so retry. Good when conflicts are rare.

Fix for a lost update: \`UPDATE accounts SET balance = balance - 100 WHERE id = 1\` (let the database do the read and write atomically), or one of the two approaches above.

\`\`\`py
def is_conflict_serializable(schedule):
    """schedule: list of (txn, 'R' or 'W', item). Build the precedence graph; look for a cycle."""
    edges = set()
    for i, (t1, op1, x1) in enumerate(schedule):
        for t2, op2, x2 in schedule[i + 1:]:
            if t1 != t2 and x1 == x2 and "W" in (op1, op2):
                edges.add((t1, t2))
    graph = {}
    for a, b in edges:
        graph.setdefault(a, []).append(b)
    state = {}
    def cyclic(u):
        state[u] = 1
        for v in graph.get(u, []):
            if state.get(v) == 1 or (v not in state and cyclic(v)):
                return True
        state[u] = 2
        return False
    return not any(u not in state and cyclic(u) for u in list(graph))

lost_update = [(1, "R", "x"), (2, "R", "x"), (1, "W", "x"), (2, "W", "x")]
fine = [(1, "R", "x"), (1, "W", "x"), (2, "R", "x"), (2, "W", "x")]
print(is_conflict_serializable(lost_update), is_conflict_serializable(fine))

class MVCC:
    def __init__(self): self.versions, self.clock = {}, 0
    def begin(self):
        self.clock += 1
        return self.clock
    def write(self, key, value):                    # commit immediately, for the demo
        self.clock += 1
        self.versions.setdefault(key, []).append((self.clock, value))
    def read(self, snapshot, key):
        seen = [v for ts, v in self.versions.get(key, []) if ts <= snapshot]
        return seen[-1] if seen else None

db = MVCC()
db.write("balance", 100)
reader = db.begin()
db.write("balance", 50)
print(db.read(reader, "balance"), db.read(db.begin(), "balance"))   # the old snapshot still sees 100
\`\`\``);

T("Databases & SQL", "db-recovery-wal", "Crash recovery: the write-ahead log, checkpoints and replication logs", "reference", `
A database changes pages in memory and writes them to disk later. A crash in between must not lose committed work or keep uncommitted work.

## The write-ahead rule
**Before a changed page reaches disk, the log record describing the change must already be on disk. Before a commit is acknowledged, its log records must be on disk.**

The log is an append-only file. Each record holds a sequence number (LSN), the transaction id, the page, and the old and new values. Appending is sequential, which disks do fast, so a commit costs one small sequential write instead of many random page writes.

## Why both undo and redo
- A committed transaction's pages may still be only in memory at the crash → **redo** it from the log.
- An uncommitted transaction's pages may already have been written to disk (the buffer pool needed the space) → **undo** it from the log.

## Recovery in three passes (ARIES)
1. **Analysis**: scan from the last checkpoint; work out which transactions were active and which pages might be dirty.
2. **Redo**: replay every logged change from that point, committed or not, bringing the pages to the exact state at the crash ("repeating history").
3. **Undo**: roll back the transactions that never committed, newest change first, logging each undo so that a crash during recovery is also safe.

## Checkpoints
Without them, recovery would replay the log from the beginning. A checkpoint records which pages are dirty and which transactions are active, and flushes old dirty pages, so recovery starts near the end of the log and old log files can be deleted.

## The same log, reused
- **Replication**: ship the log to a replica, which applies it. This is how followers stay in step.
- **Point-in-time recovery**: restore last night's backup, then replay the log up to 10:42.
- **Change data capture**: other systems read the log to learn about changes (to update a search index or a cache).

## Backups
- **Full**: everything. **Incremental**: changes since the last backup of any kind. **Differential**: changes since the last full one.
- A backup you have never restored is not a backup. State the two numbers: **RPO** (how much data you can afford to lose) and **RTO** (how long you can be down).

\`\`\`py
class TinyDB:
    def __init__(self):
        self.log, self.disk = [], {}                 # the log survives a crash; so does disk

    def run(self, ops, crash_after=None):
        memory = dict(self.disk)
        for n, op in enumerate(ops):
            if crash_after is not None and n == crash_after:
                return                                # power cut: memory is lost
            kind, txn = op[0], op[1]
            if kind == "set":
                _, _, key, value = op
                self.log.append(("set", txn, key, memory.get(key), value))   # log first
                memory[key] = value
                if key == "b":                        # pretend the buffer pool flushed this page early
                    self.disk[key] = value
            elif kind == "commit":
                self.log.append(("commit", txn))

    def recover(self):
        committed = {rec[1] for rec in self.log if rec[0] == "commit"}
        for rec in self.log:                          # redo everything
            if rec[0] == "set":
                self.disk[rec[2]] = rec[4]
        for rec in reversed(self.log):                # undo the losers
            if rec[0] == "set" and rec[1] not in committed:
                if rec[3] is None:
                    self.disk.pop(rec[2], None)
                else:
                    self.disk[rec[2]] = rec[3]
        return self.disk

db = TinyDB()
ops = [("set", 1, "a", 10), ("commit", 1), ("set", 2, "b", 99), ("set", 2, "a", 77), ("commit", 2)]
db.run(ops, crash_after=4)            # crash before transaction 2 commits
print(db.disk)                        # b=99 is on disk although uncommitted; a=10 is missing although committed
print(db.recover())                   # a=10 redone, b=99 undone
\`\`\``);

T("Databases & SQL", "db-query-processing", "How a query runs: parsing, planning, join algorithms and EXPLAIN", "reference", `
SQL says what you want. The database decides how to get it, and the difference between a good and a bad plan can be a factor of a million.

## The pipeline
1. **Parse**: text → syntax tree; check that tables and columns exist.
2. **Rewrite**: expand views, simplify conditions, flatten subqueries.
3. **Plan**: list possible ways to run it, estimate each one's cost from **statistics** (row counts, distinct values, histograms), and choose the cheapest.
4. **Execute**: each operator pulls rows from the operators below it.

## Logical order of a SELECT
\`FROM\` and \`JOIN\` → \`WHERE\` → \`GROUP BY\` → \`HAVING\` → \`SELECT\` (and window functions) → \`DISTINCT\` → \`ORDER BY\` → \`LIMIT\`. This is why \`WHERE\` cannot use a column alias or an aggregate, and \`HAVING\` can filter on \`COUNT(*)\`.

## Ways to read a table
- **Sequential scan**: read every page. Best when most rows are needed.
- **Index scan**: walk the index, fetch matching rows. Best for few rows.
- **Index-only scan**: the index covers the query.
- **Bitmap scan**: collect matching row locations from one or more indexes, sort them, then read the pages in order.

## Join algorithms
| Algorithm | How | Cost | Best when |
| --- | --- | --- | --- |
| Nested loop | for each outer row, look up matches in the inner table | O(n · m), or O(n log m) with an index on the inner side | the outer side is small and the inner side is indexed |
| Hash join | build a hash table on the smaller input, probe with the larger | O(n + m), needs memory | equality joins on large unsorted inputs |
| Sort-merge | sort both, walk them together | O(n log n + m log m) | inputs already sorted, or range joins |

## What the optimiser rearranges
- **Push filters down**: filter before joining, not after.
- **Join order**: with \`n\` tables there are \`n!\` orders; it searches them with dynamic programming over subsets, and falls back to heuristics for many tables.
- **Use indexes** for filters, joins, and to avoid a sort for \`ORDER BY\`.

Bad estimates give bad plans. If a query is suddenly slow, refresh the statistics (\`ANALYZE\`).

## Reading EXPLAIN
Look for: a full scan on a big table where you expected an index; estimated rows far from actual rows; a nested loop over two large inputs; a sort or hash that spills to disk.

## Fixing slow queries, in order
1. Find it (slow query log) and read its plan.
2. Add or fix an index for the filter and join columns.
3. Select only the columns you need; avoid \`SELECT *\`.
4. Remove functions on indexed columns.
5. Replace the **N + 1** pattern (one query for the list, then one per item) with a join or an \`IN\` list.
6. Page with a key (\`WHERE id > last_seen LIMIT 20\`), not a large \`OFFSET\`, which reads and discards rows.
7. Then consider caching, a read replica, or a summary table.

\`\`\`py
import random, time
random.seed(0)
orders = [(i, random.randrange(2000)) for i in range(20000)]        # (order id, customer id)
customers = [(c, "name%d" % c) for c in range(2000)]

def nested_loop(outer, inner):
    return sum(1 for o in outer for c in inner if o[1] == c[0])

def hash_join(outer, inner):
    table = {}
    for c in inner:
        table.setdefault(c[0], []).append(c)
    return sum(len(table.get(o[1], ())) for o in outer)

def sort_merge(outer, inner):
    a, b = sorted(outer, key=lambda o: o[1]), sorted(inner)
    i = j = count = 0
    while i < len(a) and j < len(b):
        if a[i][1] < b[j][0]: i += 1
        elif a[i][1] > b[j][0]: j += 1
        else:
            count += 1                       # customer ids are unique on the right
            i += 1
    return count

for f, rows in ((nested_loop, orders[:500]), (hash_join, orders), (sort_merge, orders)):
    t = time.time()
    n = f(rows, customers)
    print("%-12s %5d rows -> %5d matches in %4d ms" % (f.__name__, len(rows), n, (time.time() - t) * 1000))
\`\`\``);

T("Databases & SQL", "db-distributed-nosql", "Distributed databases: replication, sharding, CAP and NoSQL", "reference", `
One machine has a ceiling. Past it, data must live on several machines, and that brings new problems.

## Replication: copies of the same data
Why: survive a machine failure, serve reads from more machines, put data near users.

| Style | How | Trade-off |
| --- | --- | --- |
| Leader–follower | all writes go to one leader, which streams its log to followers | simple; the leader limits write throughput; followers may lag |
| Multi-leader | several nodes accept writes | writes in several regions; needs conflict resolution |
| Leaderless (Dynamo, Cassandra) | write to any \`W\` of \`N\` replicas, read from \`R\` | always writable; you choose the consistency |

- **Synchronous** replication waits for a follower before confirming: no data loss, slower, and a slow follower stalls writes. **Asynchronous** confirms at once: fast, and may lose the last writes on failover.
- **Replication lag** shows up as a user not seeing their own post. Fix: read your own writes from the leader for a short time.
- **Quorum**: with \`N\` replicas, if \`W + R > N\`, every read overlaps at least one replica holding the newest write. Typical: N = 3, W = 2, R = 2.
- **Failover**: detect a dead leader (missed heartbeats), elect a new one, redirect clients. The danger is **split brain**: two nodes both believing they are leader. Consensus (Raft, Paxos) prevents it by requiring a majority vote.

## Sharding: different data on different machines
| Scheme | How | Problem |
| --- | --- | --- |
| Range | keys A–M here, N–Z there | hot ranges (everyone writes "today") |
| Hash | \`hash(key) % n\` | changing \`n\` moves almost every key |
| Consistent hashing | keys and nodes on a ring; a key belongs to the next node clockwise | adding a node moves only about \`1/n\` of the keys |
| Directory | a lookup table says where each key lives | the table is one more thing to run |

Choosing the **shard key** matters most: it must spread load evenly and let common queries hit one shard. Cross-shard joins and transactions are slow or unsupported; a transaction across shards needs **two-phase commit** (a coordinator asks everyone to prepare, then tells everyone to commit), which blocks if the coordinator dies.

## CAP
When the network splits (a **P**artition), a distributed store must choose: answer anyway and risk stale or conflicting data (**A**vailability), or refuse some requests to stay correct (**C**onsistency). Partitions cannot be ruled out, so the real choice is C or A *during* a partition. Without a partition, the trade is latency against consistency (PACELC).

- **Strong consistency**: every read sees the latest write (bank balance).
- **Eventual consistency**: replicas agree once writes stop (like counts).
- **BASE**: basically available, soft state, eventually consistent; the opposite emphasis from ACID.

## NoSQL families
| Kind | Model | Examples | Good for |
| --- | --- | --- | --- |
| Key–value | key → opaque value | Redis, DynamoDB | caches, sessions, counters |
| Document | key → JSON-like document, queryable | MongoDB | records whose shape varies |
| Wide-column | row key → many columns, sorted on disk | Cassandra, HBase | huge write volumes, time series |
| Graph | nodes and edges | Neo4j | relationships several hops deep |
| Search | inverted index | Elasticsearch | full-text search |

**SQL or NoSQL?** Pick SQL when you need joins, transactions and flexible queries, which is most of the time. Pick NoSQL when the access pattern is simple and known, the volume is beyond one machine, or the data's shape varies.

\`\`\`py
import bisect, hashlib

def h(s):
    return int(hashlib.md5(s.encode()).hexdigest(), 16)

class Ring:
    def __init__(self, nodes, vnodes=200):
        self.points = sorted((h("%s#%d" % (n, v)), n) for n in nodes for v in range(vnodes))
        self.keys = [p for p, _ in self.points]
    def node(self, key):
        i = bisect.bisect(self.keys, h(key)) % len(self.points)
        return self.points[i][1]

keys = ["user%d" % i for i in range(5000)]
before, after = Ring(["A", "B", "C"]), Ring(["A", "B", "C", "D"])
moved = sum(before.node(k) != after.node(k) for k in keys)
naive = sum(h(k) % 3 != h(k) % 4 for k in keys)
print("consistent hashing moved %d%%, modulo moved %d%%" % (moved * 100 // 5000, naive * 100 // 5000))

def quorum_read(replicas, r):                  # replicas: list of (version, value)
    return max(replicas[:r])[1]                # newest version among the R answers

replicas = [(2, "new"), (2, "new"), (1, "old")]      # W = 2 of N = 3 have the new value
print(quorum_read(list(reversed(replicas)), 2))      # R = 2 always overlaps a new copy
\`\`\``);
T("Computer networks", "net-link-layer", "The link layer: Ethernet, MAC addresses, switches and ARP", "reference", `
The link layer moves a **frame** between two machines on the same local network. Everything above rides on it.

## Why layers
Each layer solves one problem and hides it from the layer above, so any part can be replaced: Wi-Fi instead of cable changes nothing for your browser.

| Layer | Unit | Address | Job | Examples |
| --- | --- | --- | --- | --- |
| Application | message | name / URL | what the program means | HTTP, DNS, SMTP |
| Transport | segment | port | process to process; reliability | TCP, UDP |
| Network | packet | IP address | machine to machine across networks | IP, ICMP |
| Link | frame | MAC address | one hop on a local network | Ethernet, Wi-Fi |
| Physical | bits | none | voltages, light, radio | cables, fibre |

Going down, each layer wraps the data in its own header (**encapsulation**); going up, each strips its header off.

## MAC addresses and frames
Every network card has a 48-bit **MAC address** (\`a4:83:e7:12:9c:01\`), meant to be unique in the world. An Ethernet frame is: destination MAC, source MAC, type (what is inside, e.g. IPv4), the payload (up to 1,500 bytes, the **MTU**), and a CRC checksum. A frame with a bad checksum is dropped silently; recovery is someone else's job.

## Hub, switch, router
- **Hub**: repeats every bit to every port. Everyone hears everything; collisions.
- **Switch**: learns which MAC is on which port by reading the **source** address of frames it sees, then sends each frame only to the right port. An unknown destination is flooded to all ports.
- **Router**: connects different networks; it works on IP addresses and replaces the frame's MAC addresses at every hop.

## ARP: from IP address to MAC address
To send to 192.168.1.7 on your own network you need its MAC. Your machine broadcasts "who has 192.168.1.7?"; the owner replies with its MAC; you cache the answer for a few minutes. For an address **outside** your network you ARP for the **gateway** (your router) instead. The IP destination stays the far machine; the MAC destination is the next hop.

ARP has no authentication, so a machine can lie ("I am the gateway") and intercept traffic: ARP spoofing.

## Sharing a wire or the air
- **CSMA/CD** (old shared Ethernet): listen before sending; if a collision is detected, stop and wait a random time that doubles with each failure (exponential backoff).
- **CSMA/CA** (Wi-Fi): a radio cannot hear a collision while sending, so it tries to avoid them: wait a random time first and require an acknowledgement for each frame.

## Finding errors
- **Parity**: one extra bit; catches any single-bit error.
- **Checksum**: add up the data; cheap, weak. Used by IP, TCP and UDP.
- **CRC**: treat the data as a polynomial and keep the remainder after division; catches bursts. Used by Ethernet.
- **Hamming code**: enough extra bits to locate and **correct** a single-bit error.

## VLANs
One physical switch can be split into several separate logical networks by tagging frames, so the accounts team and the guest Wi-Fi cannot see each other.

\`\`\`py
class Switch:
    def __init__(self, ports):
        self.table, self.ports = {}, ports
    def receive(self, port, src, dst):
        self.table[src] = port                         # learn from the source
        if dst in self.table:
            return [self.table[dst]]                   # forward to one port
        return [p for p in range(self.ports) if p != port]   # flood

sw = Switch(4)
print(sw.receive(0, "A", "B"))      # B unknown: flood
print(sw.receive(2, "B", "A"))      # A was learned on port 0
print(sw.receive(0, "A", "B"))      # B was learned on port 2

def crc(bits, poly):                # remainder of division modulo 2
    data = bits + [0] * (len(poly) - 1)
    for i in range(len(bits)):
        if data[i]:
            for j, p in enumerate(poly):
                data[i + j] ^= p
    return data[-(len(poly) - 1):]

msg, poly = [1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0], [1, 0, 1, 1]
check = crc(msg, poly)
print(check, crc(msg[:3] + [1] + msg[4:], poly) == check)     # a flipped bit changes the remainder
\`\`\``);

T("Computer networks", "net-ip-subnetting", "IP addressing, subnetting, NAT and DHCP", "reference", `
IP's job is to get a packet from any machine to any other across many networks. It makes one promise: best effort. Packets may be lost, repeated or reordered.

## Addresses
An IPv4 address is 32 bits written as four numbers (\`192.168.1.10\`). It has a **network part** (which network) and a **host part** (which machine on it). The split is given by the prefix length: \`/24\` means the first 24 bits are the network. The **subnet mask** says the same thing: \`/24\` = \`255.255.255.0\`.

For a block with prefix \`/p\`:

- addresses in the block: \`2^(32 − p)\`
- usable hosts: that minus 2 (the first is the **network address**, the last is the **broadcast address**)
- network address = IP AND mask; broadcast = network OR (NOT mask)

| Prefix | Mask | Addresses | Usable hosts |
| --- | --- | --- | --- |
| /8 | 255.0.0.0 | 16,777,216 | 16,777,214 |
| /16 | 255.255.0.0 | 65,536 | 65,534 |
| /24 | 255.255.255.0 | 256 | 254 |
| /26 | 255.255.255.192 | 64 | 62 |
| /30 | 255.255.255.252 | 4 | 2 |

**Worked example:** \`192.168.10.77/26\`. The block size is 64, so blocks start at .0, .64, .128, .192. 77 falls in .64–.127: network \`192.168.10.64\`, broadcast \`192.168.10.127\`, hosts .65–.126.

**How a machine decides where to send:** AND the destination with its own mask. Same network as mine → deliver directly (ARP for the destination). Different → send to the default gateway.

## Private addresses and NAT
\`10.0.0.0/8\`, \`172.16.0.0/12\` and \`192.168.0.0/16\` are private: free to use inside, never routed on the internet. Your router does **NAT**: it rewrites the source of outgoing packets to its one public address and a fresh port, remembers the mapping, and reverses it for replies. That is how a home shares one public address, and why a machine outside cannot start a connection to one inside without port forwarding.

\`127.0.0.1\` is **loopback**: this machine.

## DHCP: getting an address
A new machine has no address, so it broadcasts. Four messages (DORA): **D**iscover → **O**ffer → **R**equest → **A**cknowledge. The lease includes the IP, mask, gateway and DNS servers, and expires.

## The IP header fields worth knowing
- **TTL**: decreased by each router; at 0 the packet is dropped and an ICMP "time exceeded" goes back. It stops packets circling for ever. \`traceroute\` sends packets with TTL 1, 2, 3… and reads who complains.
- **Protocol**: what is inside (6 = TCP, 17 = UDP).
- **Fragmentation**: a packet larger than a link's MTU is split, or dropped with an ICMP message if "don't fragment" is set.
- **ICMP**: IP's error and diagnostic messages. \`ping\` is ICMP echo request and reply.

## IPv6
128-bit addresses written in hex (\`2001:db8::1\`), because 4.3 billion IPv4 addresses ran out. No NAT needed, no broadcast (multicast instead), a simpler fixed header, and addresses a machine can configure itself.

\`\`\`py
def to_int(ip):
    a, b, c, d = map(int, ip.split("."))
    return a << 24 | b << 16 | c << 8 | d

def to_ip(n):
    return ".".join(str(n >> s & 255) for s in (24, 16, 8, 0))

def subnet(cidr):
    ip, prefix = cidr.split("/")
    prefix = int(prefix)
    mask = (0xFFFFFFFF << (32 - prefix)) & 0xFFFFFFFF
    network = to_int(ip) & mask
    broadcast = network | (~mask & 0xFFFFFFFF)
    return {"mask": to_ip(mask), "network": to_ip(network), "broadcast": to_ip(broadcast),
            "first": to_ip(network + 1), "last": to_ip(broadcast - 1), "hosts": broadcast - network - 1}

print(subnet("192.168.10.77/26"))

def same_network(a, b, prefix):
    mask = (0xFFFFFFFF << (32 - prefix)) & 0xFFFFFFFF
    return to_int(a) & mask == to_int(b) & mask

print(same_network("192.168.10.77", "192.168.10.100", 26), same_network("192.168.10.77", "192.168.10.130", 26))

def split(cidr, parts):                       # cut a block into equal subnets
    ip, prefix = cidr.split("/")
    extra = (parts - 1).bit_length()
    size = 1 << (32 - int(prefix) - extra)
    return ["%s/%d" % (to_ip(to_int(ip) + i * size), int(prefix) + extra) for i in range(parts)]

print(split("10.0.0.0/24", 4))
\`\`\``);

T("Computer networks", "net-routing", "Routing: forwarding tables, distance vector, link state and BGP", "reference", `
A router receives a packet, looks up the destination in its **forwarding table**, and sends it out of one interface. Routing protocols are how that table gets filled.

## Longest prefix match
A table holds entries such as \`10.0.0.0/8 → port 1\`, \`10.1.0.0/16 → port 2\`, \`0.0.0.0/0 → port 3\` (the default route). Several can match one address; the **most specific** (longest prefix) wins. \`10.1.2.3\` goes to port 2; \`10.9.9.9\` to port 1; \`8.8.8.8\` to port 3. Routers do this with a trie over address bits, or special hardware.

## Two families of routing protocol
| | Distance vector (RIP) | Link state (OSPF) |
| --- | --- | --- |
| Each router knows | its neighbours' distances to every destination | the whole map |
| It tells | its neighbours, its whole table | everyone, about its own links |
| Algorithm | Bellman-Ford: \`dist(me, x) = min over neighbours n of cost(me, n) + dist(n, x)\` | Dijkstra on the full map |
| Converges | slowly | fast |
| Weakness | **count to infinity** | more memory and CPU |

**Count to infinity:** A—B—C. C's link dies. B thinks "A can still reach C in 2, so I can in 3"; A then updates to 4; they count upwards together. Remedies: *split horizon* (never advertise a route back to the neighbour you learned it from) and a small maximum (16 in RIP).

## Between organisations: BGP
The internet is a network of **autonomous systems** (an ISP, a company, a university), each running its own internal protocol. Between them, **BGP** announces "I can reach these prefixes through this list of systems". It chooses routes by policy and business agreements, not just shortest distance, and the listed path prevents loops. A wrong BGP announcement can take a large site offline for a whole region.

## What a router does to each packet
1. Check the header checksum; drop it if wrong.
2. Decrease TTL; if it reaches 0, drop it and send ICMP "time exceeded".
3. Longest-prefix lookup → outgoing interface and next hop.
4. Find the next hop's MAC (ARP cache), build a new frame, send.

The IP source and destination never change on the way (except through NAT); the MAC addresses change at every hop.

\`\`\`py
def longest_prefix(table, ip):
    def bits(addr):
        return "".join("{:08b}".format(int(x)) for x in addr.split("."))
    best, port = -1, None
    for cidr, out in table.items():
        net, prefix = cidr.split("/")
        prefix = int(prefix)
        if bits(net)[:prefix] == bits(ip)[:prefix] and prefix > best:
            best, port = prefix, out
    return port

table = {"10.0.0.0/8": 1, "10.1.0.0/16": 2, "0.0.0.0/0": 3}
print([longest_prefix(table, ip) for ip in ("10.1.2.3", "10.9.9.9", "8.8.8.8")])

def distance_vector(links, nodes):
    INF = float("inf")
    dist = {u: {v: (0 if u == v else INF) for v in nodes} for u in nodes}
    cost = {}
    for u, v, w in links:
        cost[u, v] = cost[v, u] = w
    rounds, changed = 0, True
    while changed:                                    # each round: everyone hears its neighbours
        changed, rounds = False, rounds + 1
        new = {u: dict(d) for u, d in dist.items()}
        for (u, n), w in cost.items():
            for x in nodes:
                if w + dist[n][x] < new[u][x]:
                    new[u][x] = w + dist[n][x]
                    changed = True
        dist = new
    return dist, rounds

dist, rounds = distance_vector([("A", "B", 1), ("B", "C", 2), ("A", "C", 5), ("C", "D", 1)], "ABCD")
print(dist["A"], "after", rounds, "rounds")
\`\`\``);

T("Computer networks", "net-tcp-deep", "TCP in depth: handshake, reliability, flow control and congestion control", "reference", `
IP loses, repeats and reorders packets. TCP builds a reliable, ordered byte stream on top of it. Each feature exists to fix one specific problem.

## Ports and sockets
A **port** (16 bits) identifies a program on a machine. A connection is identified by four values: source IP, source port, destination IP, destination port. That is why one server port (443) can hold a million connections: each differs in the client's address or port.

## Opening: the three-way handshake
1. Client → \`SYN\`, with a random starting sequence number \`x\`.
2. Server → \`SYN + ACK\`, with its own number \`y\`, acknowledging \`x + 1\`.
3. Client → \`ACK\` of \`y + 1\`.

Why three and not two: **both** sides must choose a starting number and **both** must hear it acknowledged. With two messages, the server could not tell a fresh request from an old delayed \`SYN\` and would open connections nobody wants. The numbers start at random values so that stray packets from an old connection, or an attacker's guess, are not accepted.

**SYN flood:** an attacker sends many \`SYN\`s and never finishes; the server holds half-open state for each. Defence: *SYN cookies* (encode the state in the sequence number and keep nothing until the final \`ACK\`).

## Closing: four messages
Each direction closes separately: \`FIN\` → \`ACK\`, then \`FIN\` → \`ACK\` from the other side. The side that closes first waits in **TIME_WAIT** for twice the maximum packet lifetime, so that a lost final \`ACK\` can be resent and old packets die before the same ports are reused. \`RST\` aborts at once.

## Reliability
- Every byte has a **sequence number**. The receiver replies with the number of the next byte it expects (**cumulative ACK**).
- The sender keeps a timer. No ACK in time → **retransmit**. The timeout is computed from measured round-trip times and doubles after each loss.
- **Fast retransmit**: three duplicate ACKs for the same number mean one segment is missing and later ones arrived; resend at once without waiting for the timer.
- The receiver reorders segments and drops duplicates using the sequence numbers.
- A **checksum** catches corrupted segments.

## Flow control: do not overwhelm the receiver
The receiver advertises a **window**: how many more bytes its buffer can take. The sender never has more than that unacknowledged. A window of 0 pauses the sender.

## Congestion control: do not overwhelm the network
The network gives no signal except loss and delay. The sender keeps a **congestion window** (\`cwnd\`) and sends at most \`min(cwnd, receiver window)\`.

1. **Slow start**: begin with a few segments; double \`cwnd\` each round trip (exponential) until a threshold.
2. **Congestion avoidance**: then add one segment per round trip (linear).
3. **On three duplicate ACKs**: halve \`cwnd\` and continue linearly (fast recovery).
4. **On a timeout**: set the threshold to half, drop \`cwnd\` back to 1, slow start again.

This "additive increase, multiplicative decrease" is why throughput looks like a sawtooth, and why many flows sharing a link drift towards equal shares.

## TCP against UDP
| | TCP | UDP |
| --- | --- | --- |
| Connection | handshake first | none |
| Delivery | reliable, ordered | best effort |
| Unit | byte stream (no message boundaries) | separate datagrams |
| Header | 20 bytes or more | 8 bytes |
| Used for | web, email, file transfer, databases | DNS, video calls, games, QUIC |

**Head-of-line blocking:** one lost TCP segment holds back everything behind it, even data for unrelated requests. This is the reason HTTP/3 moved to QUIC over UDP.

\`\`\`py
def congestion_window(events, ssthresh=8):
    cwnd, trace = 1, []
    for e in events:
        trace.append(cwnd)
        if e == "ack":
            cwnd = min(cwnd * 2, ssthresh) if cwnd < ssthresh else cwnd + 1
        elif e == "dup3":                    # three duplicate ACKs
            ssthresh = max(cwnd // 2, 2)
            cwnd = ssthresh
        elif e == "timeout":
            ssthresh = max(cwnd // 2, 2)
            cwnd = 1
    return trace

print(congestion_window(["ack"] * 6 + ["dup3"] + ["ack"] * 3 + ["timeout"] + ["ack"] * 4))

def stop_and_wait(packets, lost):
    """Send one packet, wait for its ACK, resend on loss. \`lost\` = set of (seq, attempt) that vanish."""
    sent, received = 0, []
    for seq, data in enumerate(packets):
        attempt = 0
        while True:
            sent += 1
            if (seq, attempt) not in lost:
                received.append(data)
                break
            attempt += 1                      # the timer fired: retransmit
    return received, sent

print(stop_and_wait(list("TCP!"), {(1, 0), (1, 1), (3, 0)}))
\`\`\``);

T("Computer networks", "net-dns-http-tls", "DNS, HTTP/1.1 to HTTP/3, and TLS", "reference", `
Three protocols sit between typing a name and seeing a page.

## DNS: names to addresses
The name space is a tree read right to left: root → \`com\` → \`example\` → \`www\`. No server knows everything; each knows whom to ask next.

1. Your program asks the **resolver** (run by your ISP, or 8.8.8.8). If the answer is cached, done.
2. The resolver asks a **root** server: "who handles \`.com\`?"
3. It asks the \`.com\` server: "who handles \`example.com\`?"
4. It asks that **authoritative** server: "what is \`www.example.com\`?" and gets the address.
5. It caches the answer for the record's **TTL** and replies.

| Record | Holds |
| --- | --- |
| A / AAAA | IPv4 / IPv6 address |
| CNAME | "this name is an alias of that name" |
| MX | mail servers |
| NS | the authoritative servers for a zone |
| TXT | free text (domain verification, email policy) |

DNS uses UDP port 53 for small answers and TCP for large ones. Low TTLs let you move traffic fast and cost more lookups. DNS is also used for load balancing (several addresses) and for sending users to a nearby data centre.

## HTTP
A request is a method, a path, headers and an optional body; a response is a status code, headers and a body. HTTP is **stateless**: each request stands alone, so identity travels in a cookie or a token.

| Method | Meaning | Safe | Idempotent |
| --- | --- | --- | --- |
| GET | read | yes | yes |
| POST | create / do | no | no |
| PUT | replace | no | yes |
| PATCH | partial change | no | not guaranteed |
| DELETE | remove | no | yes |

*Idempotent* means doing it twice has the same effect as once, which is what makes a retry safe.

| Code | Meaning |
| --- | --- |
| 200, 201, 204 | OK, created, no content |
| 301, 302, 304 | moved permanently, found (temporary), not modified (use your cache) |
| 400, 401, 403, 404, 409, 429 | bad request, not logged in, not allowed, not found, conflict, too many requests |
| 500, 502, 503, 504 | server error, bad gateway, unavailable, gateway timeout |

## Versions
| Version | Change | Problem left |
| --- | --- | --- |
| 1.0 | one request per TCP connection | a handshake for every file |
| 1.1 | keep-alive connections | one response at a time per connection, so browsers open six |
| 2 | binary frames; many **streams** multiplexed on one connection; header compression | one lost TCP packet stalls every stream |
| 3 | runs on **QUIC** over UDP: streams are independent, the handshake includes encryption, connections survive a change of network | newer, UDP sometimes blocked |

Caching headers: \`Cache-Control: max-age=…\` (how long a copy is fresh) and \`ETag\` with \`If-None-Match\` (ask "has it changed?" and get a tiny 304).

## TLS: the S in HTTPS
TLS gives **confidentiality** (nobody can read it), **integrity** (nobody can change it) and **authentication** (you are talking to the real site).

1. The client says hello with the versions and ciphers it supports and a key share.
2. The server replies with its key share and its **certificate**: its public key and name, signed by a certificate authority.
3. The client checks the signature chain up to a root it already trusts, the name, and the dates.
4. Both sides combine the key shares (Diffie-Hellman) into the same **session key**, which was never sent.
5. Everything after is encrypted with that symmetric key.

Why two kinds of cryptography: asymmetric (public and private key) solves "how do strangers agree on a secret" and is slow; symmetric is fast and needs a shared secret. TLS uses the first to set up the second. A fresh key exchange per session gives **forward secrecy**: stealing the server's private key later does not decrypt old recordings.

## Cookies, sessions, tokens
- **Session**: the server stores your state and gives you an id in a cookie. Easy to revoke; needs shared storage across servers.
- **JWT**: a signed token carrying the claims itself. No lookup; hard to revoke before it expires.
- Cookie flags: \`HttpOnly\` (scripts cannot read it), \`Secure\` (HTTPS only), \`SameSite\` (limits cross-site sending).

\`\`\`py
def resolve(name, zones, cache):
    if name in cache:
        return cache[name], ["cache hit"]
    steps, server = [], "root"
    while True:
        answer = zones[server].get(name) or next((v for k, v in zones[server].items() if name.endswith(k)), None)
        steps.append(server)
        if answer in zones:                # a referral to another server
            server = answer
        else:
            cache[name] = answer
            return answer, steps

zones = {
    "root": {".com": "com-server"},
    "com-server": {"example.com": "ns.example"},
    "ns.example": {"www.example.com": "93.184.216.34"},
}
cache = {}
print(resolve("www.example.com", zones, cache))
print(resolve("www.example.com", zones, cache))

def diffie_hellman(p, g, a, b):
    A, B = pow(g, a, p), pow(g, b, p)          # these two are sent in the open
    return pow(B, a, p), pow(A, b, p)          # each side computes the same secret

print(diffie_hellman(23, 5, 6, 15))
\`\`\``);

T("Computer networks", "net-security-sockets", "Network security, sockets and real-time communication", "reference", `
## The attacks to know
| Attack | What happens | Defence |
| --- | --- | --- |
| Eavesdropping | someone on the path reads your traffic | TLS |
| Man in the middle | someone on the path pretends to be the other side | certificates |
| DDoS | many machines flood a target | rate limits, CDN and scrubbing, SYN cookies |
| DNS spoofing | a false answer sends you to the wrong address | DNSSEC, HTTPS |
| SQL injection | user input is run as SQL | parameterised queries |
| XSS | an attacker's script runs in another user's page | escape output, content security policy |
| CSRF | another site makes your browser send a request with your cookies | \`SameSite\` cookies, CSRF tokens |
| Replay | a recorded valid message is sent again | nonces, timestamps |

## Cryptography in one table
| Tool | Gives | Example |
| --- | --- | --- |
| Symmetric cipher | secrecy with one shared key; fast | AES |
| Asymmetric cipher | secrecy and signatures with a key pair; slow | RSA, elliptic curves |
| Hash | a fixed-size fingerprint; one-way | SHA-256 |
| MAC | proof that a message was not altered, using a shared key | HMAC |
| Digital signature | proof of who wrote it, using a private key | certificates |

**Passwords** are stored as a slow, **salted** hash (bcrypt, Argon2), never encrypted and never as a plain fast hash. The salt is a random value per user so that equal passwords give different hashes and precomputed tables are useless.

- **Authentication**: who are you? **Authorisation**: what may you do?
- **OAuth 2**: lets an app act for you without seeing your password; you approve at the provider, the app gets a limited token.

## Firewalls and friends
- **Firewall**: allows or drops packets by address, port and connection state.
- **Proxy**: stands in for clients (hides them, filters, caches). **Reverse proxy**: stands in for servers (TLS, load balancing, caching).
- **VPN**: an encrypted tunnel that makes a remote machine appear to be on a private network.

## Sockets: the programmer's view
Server: \`socket\` → \`bind\` (to a port) → \`listen\` → \`accept\` (blocks, returns a **new** socket for each client) → \`recv\` / \`send\` → \`close\`. Client: \`socket\` → \`connect\` → \`send\` / \`recv\` → \`close\`.

TCP is a byte stream, so one \`send\` of 100 bytes may arrive as two \`recv\`s. Programs must frame their own messages: a length prefix, or a delimiter such as a newline.

Handling many clients: one thread each (simple, limited to thousands), or one thread with \`epoll\` and non-blocking sockets (an event loop, hundreds of thousands).

## Getting updates from a server
| Technique | How | Use |
| --- | --- | --- |
| Polling | ask every few seconds | simple, wasteful |
| Long polling | the server holds the request until there is news | works everywhere |
| Server-sent events | one long response; the server streams events | one-way feeds |
| WebSocket | an HTTP request upgraded to a two-way connection | chat, games, live editing |

## Load balancing
- **Layer 4**: forwards by IP and port; fast, sees no content.
- **Layer 7**: reads the HTTP request; can route by path, terminate TLS, retry.
- Methods: round robin, least connections, hash of the client (sticky sessions).

A **CDN** keeps copies of your static files in many cities and answers from the nearest one.

\`\`\`py
import hashlib, hmac, os

def slow_hash(password, salt, rounds=20_000):
    digest = salt + password.encode()
    for _ in range(rounds):                # deliberately slow, so guessing is expensive
        digest = hashlib.sha256(salt + digest).digest()
    return digest                          # the idea only: real systems use bcrypt or Argon2

def store_password(password):
    salt = os.urandom(16)
    return salt, slow_hash(password, salt)

def check_password(password, salt, stored):
    return hmac.compare_digest(slow_hash(password, salt), stored)

salt, stored = store_password("correct horse")
print(check_password("correct horse", salt, stored), check_password("wrong", salt, stored))
print(store_password("same")[1] != store_password("same")[1])       # different salts, different hashes

def sign(message, key):
    return hmac.new(key, message, hashlib.sha256).hexdigest()

key = b"shared-secret"
tag = sign(b"pay 10 to bob", key)
print(hmac.compare_digest(tag, sign(b"pay 10 to bob", key)), hmac.compare_digest(tag, sign(b"pay 99 to bob", key)))

def frame(messages):                       # length-prefixed framing over a byte stream
    return b"".join(len(m).to_bytes(2, "big") + m for m in messages)

def unframe(stream):
    out, i = [], 0
    while i < len(stream):
        n = int.from_bytes(stream[i:i + 2], "big")
        out.append(stream[i + 2:i + 2 + n])
        i += 2 + n
    return out

print(unframe(frame([b"hello", b"", b"two words"])))
\`\`\``);
T("System design", "sd-estimation", "Back-of-the-envelope estimation", "reference", `
Estimates decide the design: 10 requests a second fits on a laptop; 100,000 needs a fleet. You are expected to reach the right power of ten in two minutes.

## Numbers to memorise
| Thing | Value |
| --- | --- |
| Seconds in a day | 86,400 ≈ 10⁵ |
| Seconds in a year | ≈ 3 × 10⁷ |
| 1 million requests a day | ≈ 12 a second |
| 2¹⁰, 2²⁰, 2³⁰, 2⁴⁰ | thousand (KB), million (MB), billion (GB), trillion (TB) |
| A character / an integer / a UUID | 1 byte / 4–8 bytes / 16 bytes |
| A tweet-sized record with metadata | ≈ 1 KB |
| A photo / a minute of video | ≈ 1 MB / ≈ 50 MB |

| Operation | Time |
| --- | --- |
| Memory reference | 100 ns |
| Read 1 MB from memory | 0.25 ms |
| SSD random read | 0.1 ms |
| Round trip inside a data centre | 0.5 ms |
| Disk seek | 10 ms |
| Round trip between continents | 150 ms |

The lesson of the second table: memory is about a thousand times faster than SSD and a hundred thousand times faster than a disk seek or a cross-continent call. Avoid the network and the disk on the hot path.

| Availability | Downtime per year |
| --- | --- |
| 99% | 3.65 days |
| 99.9% | 8.8 hours |
| 99.99% | 53 minutes |
| 99.999% | 5 minutes |

Parts in series multiply: two 99.9% services in a chain give 99.8%. Parts in parallel fail only together: two 99% replicas give 99.99%.

## The method
1. **Users**: daily active users (DAU).
2. **Requests**: actions per user per day → per second = total ÷ 10⁵. **Peak** is 2–3 times the average.
3. **Read to write ratio**: decides whether you optimise with caches and replicas (reads) or queues and sharding (writes).
4. **Storage**: writes per day × size × days kept × replication factor.
5. **Bandwidth**: requests per second × payload size.
6. **Machines**: peak requests ÷ what one server handles (about 1,000 simple requests a second is a safe guess).

## Worked example: a photo-sharing app
- 100 million DAU; each views 50 photos and uploads 0.1 a day.
- Reads: 5 × 10⁹ a day ≈ 50,000 a second; peak 150,000.
- Writes: 10⁷ a day ≈ 100 a second. The ratio is 500 to 1: read-heavy → CDN and caches.
- Storage: 10⁷ × 1 MB = 10 TB a day ≈ 3.6 PB a year, times 3 copies ≈ 11 PB. This must be object storage, not a database.
- Metadata: 10⁷ × 1 KB = 10 GB a day: a sharded database handles it.
- Outgoing bandwidth: 50,000 × 1 MB = 50 GB a second at full size. That number says: serve thumbnails and use a CDN.

Round hard, say your assumptions out loud, and state what each number means for the design.

\`\`\`py
def estimate(dau, reads_per_user, writes_per_user, item_bytes, years=1, replicas=3, per_server=1000):
    day = 86_400
    read_qps, write_qps = dau * reads_per_user / day, dau * writes_per_user / day
    storage = dau * writes_per_user * item_bytes * 365 * years * replicas
    def human(b):
        for unit in ("B", "KB", "MB", "GB", "TB", "PB"):
            if b < 1000:
                return "%.1f %s" % (b, unit)
            b /= 1000
        return "%.1f EB" % b
    return {"read qps": round(read_qps), "peak read qps": round(read_qps * 3), "write qps": round(write_qps),
            "read:write": round(read_qps / write_qps), "storage": human(storage),
            "servers at peak": -(-round(read_qps * 3) // per_server)}

print(estimate(100_000_000, 50, 0.1, 1_000_000))

def availability(parts, in_series=True):
    total = 1.0
    for a in parts:
        total *= a if in_series else 1 - a
    return total if in_series else 1 - total

print(round(availability([0.999, 0.999]), 5), round(availability([0.99, 0.99], in_series=False), 5))
\`\`\``);

T("System design", "sd-caching-deep", "Caching in depth", "reference", `
A cache keeps the answer to an expensive question close by. It is the first tool for a read-heavy system and the source of its most confusing bugs.

## Where caches sit
Browser → CDN → reverse proxy → application memory → a shared cache (Redis, Memcached) → the database's own buffer pool. Each layer catches what the one before missed.

## How the application uses a cache
| Pattern | Read path | Write path | Notes |
| --- | --- | --- | --- |
| Cache-aside | look in the cache; on a miss read the database and store the result | write the database, then **delete** the cache entry | the usual default |
| Read-through | the cache library loads on a miss | same as above | same idea, tidier code |
| Write-through | | write the cache and the database together | cache always fresh; slower writes |
| Write-behind | | write the cache; flush to the database later | fastest; data can be lost on a crash |

**Why delete instead of update on a write:** two writers can update the database in one order and the cache in the other, leaving the cache wrong for ever. Deleting is safe to repeat; the next reader reloads.

## Eviction: what to drop when full
- **LRU**: the least recently used. The standard choice.
- **LFU**: the least often used. Better when popularity is stable.
- **FIFO**, **random**: cheap.
- **TTL**: every entry expires after a time, which also bounds how stale data can get.

## Invalidation
"There are two hard problems…" The options: a short TTL (simple, briefly stale), delete on write (precise, easy to miss a code path), or versioned keys (\`user:42:v7\`; a change bumps the version and old entries age out).

## Failure modes, with cures
| Problem | What happens | Cure |
| --- | --- | --- |
| Stampede (thundering herd) | a hot entry expires and a thousand requests all rebuild it at once | a per-key lock so one rebuilds; refresh before expiry; serve stale meanwhile |
| Avalanche | many entries expire together, or the cache restarts empty | add random jitter to TTLs; warm up; replicas |
| Penetration | requests for keys that do not exist always miss and hit the database | cache the "not found" answer briefly; a Bloom filter in front |
| Hot key | one key gets more traffic than a node can take | copy it to several nodes; keep a local in-process copy |
| Inconsistency | the cache and database disagree | TTL as a backstop; delete after write; accept and document it |

## What to cache, and what not to
Good: read often, changed rarely, costly to compute, safe if slightly stale (profiles, product pages, counts). Bad: changes on every read, must be exactly right (an account balance at the moment of payment), or huge and rarely read.

**Hit rate** is the number that matters: with a 1 ms cache and a 50 ms database, 90% hits gives 5.9 ms on average and 99% gives 1.5 ms.

## Redis in one paragraph
An in-memory store with data types: strings, hashes, lists, sets, **sorted sets** (leaderboards, rate limiters), plus expiry, atomic increments and publish/subscribe. It is single-threaded for commands, so each command is atomic. It can persist by snapshot or append-only log and replicate to followers.

\`\`\`py
from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.data, self.capacity = OrderedDict(), capacity
        self.hits = self.misses = 0
    def get(self, key):
        if key in self.data:
            self.data.move_to_end(key)
            self.hits += 1
            return self.data[key]
        self.misses += 1
        return None
    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.capacity:
            self.data.popitem(last=False)
    def delete(self, key):
        self.data.pop(key, None)

db = {"u%d" % i: "profile %d" % i for i in range(1000)}
cache, db_reads = LRUCache(100), 0

def get_user(key):                      # cache-aside
    global db_reads
    value = cache.get(key)
    if value is None:
        db_reads += 1
        value = db[key]
        cache.put(key, value)
    return value

def update_user(key, value):
    db[key] = value
    cache.delete(key)                   # delete, do not update

import random
random.seed(0)
for _ in range(20000):                  # 80% of requests go to 5% of the users
    get_user("u%d" % (random.randrange(50) if random.random() < 0.8 else random.randrange(1000)))
print("hit rate %.0f%%, database reads %d" % (100 * cache.hits / (cache.hits + cache.misses), db_reads))
update_user("u1", "new profile")
print(get_user("u1"))

def average_latency(hit_rate, cache_ms=1, db_ms=50):
    return hit_rate * cache_ms + (1 - hit_rate) * (cache_ms + db_ms)
print(average_latency(0.9), average_latency(0.99))
\`\`\``);

T("System design", "sd-data-scaling", "Scaling the data layer step by step", "reference", `
The stateless web tier scales by adding machines. The database is where scaling gets hard, so go one step at a time and stop when the numbers are met.

## The ladder
1. **One database, tuned**: indexes, better queries, connection pooling. Often enough for millions of users.
2. **Vertical scaling**: a bigger machine. Simple; has a ceiling and is a single point of failure.
3. **Cache** in front for hot reads.
4. **Read replicas**: the leader takes writes; followers serve reads. Fixes read load; brings replication lag.
5. **Split by function**: users in one database, orders in another. Each service owns its data.
6. **Partition one table** (sharding): rows are divided between machines by a shard key. Fixes write load and size; costs you cross-shard joins and transactions.
7. **Specialised stores**: a search index for text, object storage for files, a time-series store for metrics, a warehouse for analytics.

## Choosing a shard key
- Spread: no shard should get much more traffic than another. A celebrity's user id is a **hot key**.
- Locality: the most common query should hit one shard. Messages sharded by conversation id; orders by customer id.
- Stability: the key must not change.

Use consistent hashing or a directory so that adding a shard moves little data. Generate ids that do not need a central counter: a UUID, or a **Snowflake** id (timestamp + machine id + sequence), which is also roughly sorted by time.

## Keeping several stores in step
One user action may need to update a database, a cache, a search index and a queue. There is no transaction across them.

- **Dual writes** (write to A, then B) leave them inconsistent when the second write fails.
- **Outbox pattern**: write the change and an "event to send" row in the **same** database transaction; a separate process reads the outbox and publishes. Nothing is lost, and delivery is at least once.
- **Change data capture**: read the database's log and feed the other stores from it.
- **Saga**: a business transaction across services as a chain of local transactions, each with a **compensating** action to undo it (book flight → book hotel fails → cancel flight).

## Storage choices
| Data | Store | Why |
| --- | --- | --- |
| Users, orders, payments | relational database | transactions and joins |
| Photos, videos, backups | object storage (S3-like) + CDN | cheap, effectively unlimited; the database holds only the path |
| Sessions, counters, leaderboards | key–value in memory | microsecond reads |
| Text search | inverted index | relevance, prefixes, typos |
| Metrics, logs | time-series or append-only store | heavy writes; old data dropped by age |
| Feeds, timelines | wide-column or key–value | simple access pattern, huge volume |
| Reports | columnar warehouse | scans a few columns of billions of rows |

**OLTP** is many small transactions (the app). **OLAP** is few huge scans (analysis). Do not run reports on the transactional database.

\`\`\`py
import time

class Snowflake:
    """64-bit ids: 41 bits of milliseconds, 10 bits of machine, 12 bits of sequence."""
    def __init__(self, machine):
        self.machine, self.last, self.seq = machine, -1, 0
    def next(self, now_ms):
        if now_ms == self.last:
            self.seq = (self.seq + 1) & 0xFFF
        else:
            self.last, self.seq = now_ms, 0
        return now_ms << 22 | self.machine << 12 | self.seq

gen = Snowflake(machine=5)
ids = [gen.next(1_700_000_000_000), gen.next(1_700_000_000_000), gen.next(1_700_000_000_001)]
print(ids == sorted(ids), [i & 0xFFF for i in ids], ids[0] >> 12 & 0x3FF)

def outbox_demo(fail_publish):
    db = {"orders": [], "outbox": []}
    published = []
    db["orders"].append("order-1")                 # one local transaction:
    db["outbox"].append("order-1 created")         # both rows or neither
    def relay():
        while db["outbox"]:
            event = db["outbox"][0]
            if fail_publish and not published and relay.tries == 0:
                relay.tries += 1
                return                              # the broker was down; the row stays
            published.append(event)
            db["outbox"].pop(0)
    relay.tries = 0
    relay(); relay()                                # the relay runs again later
    return published

print(outbox_demo(fail_publish=True))

def shard_load(keys, shards):
    load = [0] * shards
    for k in keys:
        load[hash(k) % shards] += 1
    return load

print(shard_load(range(10000), 4), shard_load([7] * 9000 + list(range(1000)), 4))    # even, then a hot key
\`\`\``);

T("System design", "sd-messaging", "Message queues, streams and event-driven design", "reference", `
A queue lets one part of a system hand work to another without waiting for it.

## Why put a queue in the middle
- **Decoupling**: the sender does not need to know who handles the message, or whether they are up right now.
- **Smoothing bursts**: a spike piles up in the queue instead of overloading the workers.
- **Faster responses**: reply to the user now; send the email, resize the image and update the search index afterwards.
- **Retry**: a failed job goes back on the queue.

## Two models
| | Queue (RabbitMQ, SQS) | Log / stream (Kafka) |
| --- | --- | --- |
| A message is | removed once a worker confirms it | kept for a set time; consumers keep their own position (**offset**) |
| Consumers | compete: each message goes to one worker | each **consumer group** reads everything; inside a group a partition goes to one member |
| Replay | no | yes: rewind the offset |
| Order | not guaranteed with several workers | guaranteed inside a partition |
| Use | background jobs | event streams, feeding many systems, analytics |

A Kafka topic is split into **partitions**. The message key chooses the partition, so all events for one user stay in order. More partitions give more parallelism.

## Delivery guarantees
- **At most once**: send and forget. May lose messages.
- **At least once**: resend until acknowledged. May deliver duplicates. This is what you normally get.
- **Exactly once**: not possible in general across a network; you get its effect with at-least-once delivery plus an **idempotent** consumer.

**Making a consumer idempotent:** give every message an id and record the ids you have processed (in the same transaction as the work), or make the work naturally repeatable ("set the balance to 50", not "subtract 10").

## Things that go wrong
- **Poison message**: one that always fails, retried for ever and blocking the rest. After a few attempts move it to a **dead-letter queue** for a person to look at.
- **Backlog**: producers are faster than consumers. Add consumers, or apply **backpressure** (slow or reject producers).
- **Out-of-order events**: carry a version or timestamp and ignore anything older than what you have.
- **Retries that make it worse**: retry with **exponential backoff and jitter** (wait 1 s, 2 s, 4 s… plus a random part), so that failed clients do not all return at the same moment.

## Event-driven patterns
- **Publish/subscribe**: one event, many independent subscribers (order placed → email, inventory, analytics).
- **Event sourcing**: store the events themselves as the source of truth; the current state is the result of replaying them. Gives a full history; makes queries harder.
- **CQRS**: separate models for writing and for reading; the read side is built from events.

## Synchronous or asynchronous?
Call directly when the user is waiting for the answer and it is fast. Use a queue when the work is slow, can be retried, or fans out to several systems.

\`\`\`py
import random
from collections import deque

class Queue:
    def __init__(self, max_attempts=3):
        self.items, self.dead, self.max = deque(), [], max_attempts
    def publish(self, msg_id, body):
        self.items.append([msg_id, body, 0])
    def consume(self, handler):
        while self.items:
            msg = self.items.popleft()
            msg[2] += 1
            try:
                handler(msg[0], msg[1])
            except Exception:
                (self.dead if msg[2] >= self.max else self.items).append(msg)

random.seed(3)
balance, seen, calls = {"total": 0}, set(), [0]

def handler(msg_id, amount):
    calls[0] += 1
    if amount < 0:
        raise ValueError("poison message")
    if msg_id in seen:                       # idempotent: a duplicate is ignored
        return
    balance["total"] += amount
    seen.add(msg_id)
    if random.random() < 0.3:
        raise RuntimeError("crashed after doing the work, before the acknowledgement")

q = Queue()
for i, amount in enumerate([10, 20, -1, 30]):
    q.publish(i, amount)
q.consume(handler)
print(balance["total"], "handler calls:", calls[0], "dead letters:", [(m[0], m[1]) for m in q.dead])

def backoff(attempt, base=1.0, cap=30.0):
    return random.uniform(0, min(cap, base * 2 ** attempt))       # "full jitter"
print([round(backoff(a), 1) for a in range(6)])

def partition(key, partitions):
    return sum(key.encode()) % partitions
events = [("alice", "login"), ("bob", "login"), ("alice", "buy"), ("alice", "logout")]
print([(k, e, partition(k, 3)) for k, e in events])            # one user, one partition, in order
\`\`\``);

T("System design", "sd-consistency-consensus", "Consistency models, consensus and distributed time", "reference", `
Once data is on more than one machine, "what is the current value?" stops having an obvious answer.

## Why it is hard
- Messages can be lost, delayed or reordered, and you cannot tell a slow machine from a dead one.
- Clocks on different machines disagree, and drift.
- Machines stop and restart at any moment.

## Consistency models, strongest first
| Model | Promise | Cost |
| --- | --- | --- |
| Linearizable (strong) | the system behaves like one copy; once a write returns, everyone sees it | coordination on every operation; unavailable during a partition |
| Sequential | everyone sees the same order, though not in real time | |
| Causal | an effect is never seen before its cause (a reply never before its question) | |
| Read-your-writes | you always see your own updates | route your reads to the leader, or wait |
| Monotonic reads | you never go back in time between two reads | stick to one replica |
| Eventual | replicas agree some time after writes stop | readers may see stale or different values |

Choose per feature: payments and inventory need strong; likes, view counts and feeds are fine with eventual.

## Time without a clock
You cannot order events between machines by wall-clock time. Use logical clocks:

- **Lamport clock**: every node keeps a counter; it increments on each event, sends the value with each message, and on receiving sets its counter to \`max(own, received) + 1\`. If A caused B, then A's number is smaller. The reverse does not hold.
- **Vector clock**: one counter per node. Comparing two vectors tells you whether one event came before the other or whether they were **concurrent**, which is a conflict that must be resolved.

Resolving conflicts: **last write wins** (simple; silently drops one), merging in the application, or **CRDTs** (data types such as counters and sets built so that merges always agree).

## Consensus: getting machines to agree
The problem: several nodes must agree on one value (who the leader is, what the next log entry is) even if some fail. With \`2f + 1\` nodes you can tolerate \`f\` failures, because any two majorities overlap.

**Raft**, in brief:

1. Every node is a follower, a candidate or the leader. Time is divided into numbered **terms**.
2. A follower that hears nothing from a leader for a random timeout becomes a candidate and asks for votes. Each node votes once per term. A majority wins. The random timeouts make ties unlikely.
3. The leader appends client commands to its log and sends them to the followers. An entry is **committed** when a majority have stored it; then it is applied.
4. A candidate whose log is behind cannot win, so committed entries are never lost.

A partitioned minority cannot elect a leader or commit anything, which is exactly how split brain is prevented. Systems built on consensus: ZooKeeper, etcd, and the metadata layer of most distributed databases.

## Things built from these
- **Leader election** and **distributed locks**: use a consensus service. A lock needs a **fencing token** (a number that increases with each grant) so that a holder who paused and came back late is rejected by the resource.
- **Two-phase commit**: all participants prepare, then all commit. It blocks if the coordinator fails after "prepare".
- **Gossip**: each node tells a few random others what it knows; information spreads to everyone in about log n rounds. Used for membership and failure detection.
- **Heartbeats**: "I am alive" messages; several missed means suspected dead.

\`\`\`py
class Node:
    def __init__(self, name, peers):
        self.name, self.clock = name, 0
        self.vector = {p: 0 for p in peers}
    def local(self):
        self.clock += 1
        self.vector[self.name] += 1
    def send(self):
        self.local()
        return self.clock, dict(self.vector)
    def receive(self, msg):
        clock, vector = msg
        self.clock = max(self.clock, clock) + 1
        for k, v in vector.items():
            self.vector[k] = max(self.vector[k], v)
        self.vector[self.name] += 1

def compare(v1, v2):
    less = all(v1[k] <= v2[k] for k in v1)
    more = all(v1[k] >= v2[k] for k in v1)
    return "same" if less and more else "before" if less else "after" if more else "concurrent"

a, b = Node("a", "ab"), Node("b", "ab")
a.local(); snapshot_a = dict(a.vector)
b.local(); snapshot_b = dict(b.vector)
print(compare(snapshot_a, snapshot_b))            # neither knew of the other: concurrent
b.receive(a.send())
print(a.clock, b.clock, compare(snapshot_a, b.vector))

def election(logs, candidate):
    """A node votes for the candidate only if the candidate's log is at least as long as its own."""
    votes = sum(len(logs[candidate]) >= len(log) for log in logs.values())
    return votes > len(logs) // 2

logs = {"n1": [1, 2, 3], "n2": [1, 2, 3], "n3": [1, 2], "n4": [1], "n5": [1]}
print(election(logs, "n1"), election(logs, "n4"))

def quorums_overlap(n):
    majority = n // 2 + 1
    return majority + majority > n
print([quorums_overlap(n) for n in (3, 4, 5)])
\`\`\``);

T("System design", "sd-reliability", "Reliability: timeouts, retries, circuit breakers, rate limiting and observability", "reference", `
At scale, something is always broken. A reliable system is one that keeps working while parts of it fail.

## Single points of failure
Go through the diagram and ask of each box: "what happens when this dies?" Anything with one copy needs a second: load balancers in pairs, database replicas with automatic failover, more than one data centre zone.

- **Active–passive**: a standby takes over on failure.
- **Active–active**: all copies serve traffic; losing one only reduces capacity.

## Protecting calls to another service
| Tool | What it does | Why |
| --- | --- | --- |
| Timeout | give up after a set time | without one, a slow dependency ties up all your threads and you fail too |
| Retry with backoff and jitter | try again, waiting longer each time, with randomness | passing failures heal; clients do not all return together |
| Idempotency key | the client sends a unique id; the server does the work once per id | makes retries of "charge the card" safe |
| Circuit breaker | after many failures stop calling for a while and fail fast; then let one test call through | stops piling load on a dependency that is down |
| Bulkhead | a separate pool of threads or connections per dependency | one slow dependency cannot use up everything |
| Fallback | a cached or default answer | a worse answer beats an error page |
| Load shedding | reject extra requests early with a 503 | serving some well beats serving all badly |

A **cascading failure** is what these prevent: service C slows down → B's threads all wait on C → B stops answering → A fails. Retries without limits turn a small outage into a large one (a **retry storm**).

## Rate limiting
| Algorithm | How | Behaviour |
| --- | --- | --- |
| Fixed window | count per minute; reset on the minute | simple; allows a double burst across the boundary |
| Sliding window log | keep the timestamps; count those in the last minute | exact; uses memory |
| Sliding window counter | weighted mix of this window and the last | a good approximation |
| Token bucket | tokens are added at a steady rate up to a cap; each request takes one | allows bursts up to the cap; the common choice |
| Leaky bucket | requests queue and leave at a fixed rate | smooth output |

Limit per user, per IP or per API key; answer with 429 and a \`Retry-After\` header. With several servers the counters live in a shared store such as Redis.

## Deploying without an outage
- **Rolling**: replace servers a few at a time.
- **Blue–green**: run the new version beside the old; switch traffic; switch back if it is bad.
- **Canary**: send 1% of traffic to the new version, watch the numbers, then widen.
- **Feature flags**: ship the code switched off; turn it on separately.
- Database changes must be **backward compatible**: add a column first, deploy code that uses it, remove the old one later.

## Observability
- **Metrics**: numbers over time. The four to watch: latency, traffic, errors, saturation.
- **Logs**: what happened, with a request id on every line.
- **Traces**: one request followed across services, with the time spent in each.
- Use **percentiles**, not averages: p99 = the time 99% of requests are faster than. An average hides the slow tail, and a page that makes 50 calls will hit the slow tail of one of them most of the time.
- **SLI** (what you measure), **SLO** (your target, e.g. 99.9% under 300 ms), **SLA** (the promise to customers, with penalties). The **error budget** is what the SLO leaves over; spend it on releases.

\`\`\`py
class TokenBucket:
    def __init__(self, rate, capacity):
        self.rate, self.capacity, self.tokens, self.last = rate, capacity, capacity, 0.0
    def allow(self, now):
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

bucket = TokenBucket(rate=2, capacity=5)              # 2 a second, bursts of 5
print([bucket.allow(t) for t in [0, 0, 0, 0, 0, 0, 0.1, 0.5, 1.0, 1.0, 3.0]])

class CircuitBreaker:
    def __init__(self, threshold=3, cooldown=10):
        self.failures, self.opened_at, self.threshold, self.cooldown = 0, None, threshold, cooldown
    def call(self, fn, now):
        if self.opened_at is not None:
            if now - self.opened_at < self.cooldown:
                return "fail fast"                    # open: do not even try
            self.opened_at = None                     # half-open: let one call test the water
            self.failures = self.threshold - 1
        try:
            result = fn()
            self.failures = 0
            return result
        except Exception:
            self.failures += 1
            if self.failures >= self.threshold:
                self.opened_at = now
            return "error"

def down(): raise IOError
def up(): return "ok"
cb = CircuitBreaker()
print([cb.call(down, t) for t in (0, 1, 2, 3, 4)], cb.call(down, 13), cb.call(up, 14), cb.call(up, 30))

def percentile(values, p):
    values = sorted(values)
    return values[max(0, -(-len(values) * p // 100) - 1)]

latencies = [20] * 95 + [200] * 4 + [3000]
print("mean", sum(latencies) / 100, "p50", percentile(latencies, 50), "p99", percentile(latencies, 99), "max", max(latencies))
print("chance a page of 50 calls meets a slow one: %.0f%%" % (100 * (1 - 0.99 ** 50)))
\`\`\``);

T("System design", "sd-api-design", "API design: REST, pagination, idempotency, versioning, and alternatives", "reference", `
The API is the part of your design other people have to live with. Interviewers ask for it right after the requirements.

## REST in practice
Resources are nouns; the HTTP method is the verb.

| Request | Meaning | Success code |
| --- | --- | --- |
| \`GET /users/42\` | read one | 200 |
| \`GET /users?city=pune&limit=20\` | list with filters | 200 |
| \`POST /users\` | create | 201 with the new resource's location |
| \`PUT /users/42\` | replace | 200 |
| \`PATCH /users/42\` | change some fields | 200 |
| \`DELETE /users/42\` | remove | 204 |
| \`GET /users/42/orders\` | a sub-collection | 200 |

Rules: plural nouns; no verbs in paths (\`POST /orders\`, not \`/createOrder\`); the right status code; errors in one consistent shape with a code and a readable message; every request authenticated; inputs validated on the server.

## Pagination
| Kind | Request | Good | Bad |
| --- | --- | --- | --- |
| Offset | \`?offset=40&limit=20\` | simple; jump to any page | slow for deep pages (the database reads and discards the offset); items shift when rows are added |
| Cursor (keyset) | \`?after=<id of the last item>&limit=20\` | fast at any depth; stable while data changes | no jumping to page 7 |

Use cursors for feeds and anything large. Always cap \`limit\`.

## Idempotency for writes
A client that times out cannot know whether its \`POST /payments\` succeeded. It sends an \`Idempotency-Key\` header with a unique id; the server stores the key with the result and, on seeing the same key again, returns the stored result instead of charging twice.

## Versioning and change
Put a version in the path (\`/v1/…\`) or in a header. Adding fields is safe; removing or renaming breaks clients. Keep old versions running until clients have moved.

## Authentication on an API
- **API key**: identifies an application.
- **Session cookie**: for browsers.
- **Bearer token (JWT / OAuth 2 access token)**: sent in the \`Authorization\` header; short-lived, renewed with a refresh token.

## Alternatives to REST
| Style | How | Choose it when |
| --- | --- | --- |
| REST | resources over HTTP with JSON | public APIs; the default |
| GraphQL | the client sends a query saying exactly which fields it wants; one endpoint | many different clients; screens that need data from many resources |
| gRPC | typed remote calls over HTTP/2 with compact binary messages; streaming | service-to-service calls where speed and strict contracts matter |
| WebSocket | a two-way persistent connection | live updates, chat |
| Webhook | the server calls **your** URL when something happens | notifying other systems |

## In an interview
Write 3–5 endpoints with method, path, the main request fields, the response, and the error cases. Say how each is authenticated, which are idempotent, and how lists are paginated. Then check each endpoint against the functional requirements.

\`\`\`py
import json

def paginate_offset(rows, offset, limit):
    return rows[offset:offset + limit]

def paginate_cursor(rows, after, limit):
    page = [r for r in rows if after is None or r["id"] > after][:limit]
    return {"items": page, "next": page[-1]["id"] if len(page) == limit else None}

rows = [{"id": i} for i in range(1, 8)]
first = paginate_cursor(rows, None, 3)
rows.insert(0, {"id": 0})                       # a row is added while the user is reading
second_cursor = paginate_cursor(sorted(rows, key=lambda r: r["id"]), first["next"], 3)
second_offset = paginate_offset(sorted(rows, key=lambda r: r["id"]), 3, 3)
print([r["id"] for r in second_cursor["items"]], [r["id"] for r in second_offset])   # offset repeats id 3

class Payments:
    def __init__(self): self.done, self.charges = {}, 0
    def post(self, key, amount):
        if key in self.done:
            return self.done[key]                # same key: return the first result
        self.charges += 1
        self.done[key] = {"status": 201, "id": "pay_%d" % self.charges, "amount": amount}
        return self.done[key]

api = Payments()
print(api.post("k-1", 500), api.post("k-1", 500), api.charges)

def error(status, code, message):
    return status, json.dumps({"error": {"code": code, "message": message}})
print(error(404, "user_not_found", "No user has id 42."))
\`\`\``);

T("System design", "sd-more-examples", "More worked designs: rate limiter, key-value store, search autocomplete, notification system", "reference", `
Each follows the same order: requirements → numbers → API → data → design → the hard part.

## A distributed rate limiter
- **Requirements**: limit each user to N requests per window across all servers; add under a millisecond; keep working if the limiter's store fails (decide: let requests through or block them; most APIs let them through).
- **Design**: a middleware in the API gateway. Counters live in Redis, keyed by user and window. A token bucket per user is two fields (tokens, last refill time) updated by one atomic script, so two servers cannot both spend the last token.
- **Hard part**: the race between "read the count" and "write the count" (solved by atomic operations), and the extra network hop (solved by a small local allowance per server, synchronised in the background).

## A key–value store (Dynamo style)
- **Requirements**: \`put(key, value)\`, \`get(key)\`; always writable; scales by adding nodes; tunable consistency.
- **Partitioning**: consistent hashing with virtual nodes.
- **Replication**: each key is stored on the next \`N\` nodes on the ring.
- **Consistency**: quorum reads and writes with \`W + R > N\`.
- **Conflicts**: vector clocks detect concurrent writes; the client or last-write-wins resolves them.
- **Failures**: gossip to detect them; **hinted handoff** (a neighbour keeps the write for a node that is down and passes it on later); **read repair** and Merkle-tree comparison to fix replicas that have drifted.
- **Storage on each node**: an LSM tree: a write goes to a log and an in-memory table; full tables are flushed as sorted files; a Bloom filter per file avoids pointless reads; background compaction merges files.

## Search autocomplete
- **Requirements**: the top 5 completions for a prefix in under 100 ms; ranked by popularity; updated daily, not instantly.
- **Numbers**: 10 million searches a day, about 20 keystrokes each → about 2,000 requests a second on average.
- **Data structure**: a trie where **each node stores its top 5 completions**, computed in advance, so a lookup is a walk of the prefix's length with no subtree search.
- **Building**: a batch job counts queries from the logs each day and rebuilds the trie; the new one is swapped in.
- **Serving**: tries held in memory, sharded by first letters; the browser waits for a short pause in typing before asking and caches results; a CDN caches popular prefixes.
- **Hard part**: freshness against cost, and filtering unsafe suggestions.

## A notification system
- **Requirements**: send push, SMS and email; millions a day; no duplicates the user can notice; respect user settings and rate limits; retry failures.
- **Design**: services publish "notify user X about Y" to a queue. A notification service checks preferences and rate limits, renders the template, and puts a job on a **queue per channel**. Workers for each channel call the outside provider (push gateway, SMS vendor, email service).
- **Reliability**: at-least-once delivery with an idempotency key per notification so that retries do not send twice; exponential backoff; a dead-letter queue; a log table of status per notification.
- **Hard part**: outside providers are slow and fail often, so every channel is isolated behind its own queue and workers, and one provider's outage does not hold up the others.

\`\`\`py
class AutoComplete:
    def __init__(self, counts, k=3):
        self.root, self.k = {}, k
        for word, n in counts.items():
            node = self.root
            for ch in word:
                node = node.setdefault(ch, {})
                top = node.setdefault("#top", [])
                top.append((-n, word))
                top.sort()
                del top[k:]                    # every node remembers only its k best
    def suggest(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node:
                return []
            node = node[ch]
        return [w for _, w in node["#top"]]

ac = AutoComplete({"tree": 50, "trie": 30, "trip": 80, "trick": 10, "two pointers": 60, "twitter": 5})
print(ac.suggest("tr"), ac.suggest("tw"), ac.suggest("x"))

class BloomFilter:
    def __init__(self, bits=64, hashes=3):
        self.bits, self.hashes, self.field = bits, hashes, 0
    def _positions(self, key):
        return [sum(ord(c) * (i + 3) ** n for n, c in enumerate(key)) % self.bits for i in range(self.hashes)]
    def add(self, key):
        for p in self._positions(key):
            self.field |= 1 << p
    def might_contain(self, key):
        return all(self.field >> p & 1 for p in self._positions(key))

bf = BloomFilter()
for k in ("apple", "banana"):
    bf.add(k)
print(bf.might_contain("apple"), bf.might_contain("cherry"))     # never a false "no"

def fixed_window(times, limit, window):
    counts, out = {}, []
    for t in times:
        w = t // window
        counts[w] = counts.get(w, 0) + 1
        out.append(counts[w] <= limit)
    return out

print(fixed_window([58, 59, 59, 60, 60, 61], limit=3, window=60))   # 6 allowed in 4 seconds across the boundary
\`\`\``);
T("Advanced (CSES level)", "adv-lazy-segment-tree", "Lazy propagation: range updates with range queries", "Update and query O(log n)", `
A plain segment tree updates one position. To add a value to a whole **range**, updating every leaf would be O(n). Lazy propagation stops at the nodes that are fully covered and leaves a note there.

## The idea
- Each node stores the answer for its range (here: the sum) and a **pending** value: "everything below me still needs this added".
- **Update** \`[l, r]\`: if the node's range is fully inside, change its sum by \`value × length\`, add to its pending note, and stop. Otherwise push the note down to the children, recurse, and recompute the sum.
- **Query**: the same walk; push notes down before going deeper.

Only O(log n) nodes are fully covered at the boundary of any range, which gives the cost.

**Why it is correct:** a node's own sum is always right; only its descendants may be out of date, and nobody reads a descendant without passing through the node and pushing the note down first.

Variants: range assign (the note replaces instead of adds), range min/max with range add (the node's value changes by \`value\`, not \`value × length\`), and two kinds of note at once (apply "assign" before "add").

\`\`\`py
class LazySum:
    def __init__(self, a):
        self.n = len(a)
        self.sum, self.lazy = [0] * (4 * self.n), [0] * (4 * self.n)
        self._build(1, 0, self.n - 1, a)
    def _build(self, node, lo, hi, a):
        if lo == hi:
            self.sum[node] = a[lo]
            return
        mid = (lo + hi) // 2
        self._build(2 * node, lo, mid, a)
        self._build(2 * node + 1, mid + 1, hi, a)
        self.sum[node] = self.sum[2 * node] + self.sum[2 * node + 1]
    def _push(self, node, lo, hi):
        if self.lazy[node]:
            mid = (lo + hi) // 2
            for child, size in ((2 * node, mid - lo + 1), (2 * node + 1, hi - mid)):
                self.sum[child] += self.lazy[node] * size
                self.lazy[child] += self.lazy[node]
            self.lazy[node] = 0
    def add(self, l, r, v, node=1, lo=0, hi=None):
        hi = self.n - 1 if hi is None else hi
        if r < lo or hi < l:
            return
        if l <= lo and hi <= r:
            self.sum[node] += v * (hi - lo + 1)
            self.lazy[node] += v
            return
        self._push(node, lo, hi)
        mid = (lo + hi) // 2
        self.add(l, r, v, 2 * node, lo, mid)
        self.add(l, r, v, 2 * node + 1, mid + 1, hi)
        self.sum[node] = self.sum[2 * node] + self.sum[2 * node + 1]
    def query(self, l, r, node=1, lo=0, hi=None):
        hi = self.n - 1 if hi is None else hi
        if r < lo or hi < l:
            return 0
        if l <= lo and hi <= r:
            return self.sum[node]
        self._push(node, lo, hi)
        mid = (lo + hi) // 2
        return self.query(l, r, 2 * node, lo, mid) + self.query(l, r, 2 * node + 1, mid + 1, hi)

t = LazySum([1, 2, 3, 4, 5])
t.add(1, 3, 10)
print(t.query(0, 4), t.query(2, 2), t.query(3, 4))
\`\`\`

A simpler tool when updates and queries do not mix: a **difference array** (\`d[l] += v\`, \`d[r + 1] -= v\`, prefix-sum at the end) does any number of range adds in O(1) each.`);

T("Advanced (CSES level)", "adv-tree-techniques", "Tree techniques: Euler tour, binary lifting, rerooting, centroid", "Preprocess O(n log n)", `
## Euler tour: a subtree becomes a range
Number the nodes in DFS order: \`tin[v]\` when entering, \`tout[v]\` after the last descendant. The subtree of \`v\` is exactly the positions \`tin[v] .. tout[v]\`. So "add to a subtree" and "sum of a subtree" become range operations on an array, which a Fenwick or segment tree handles.

## Binary lifting: jump 2^k ancestors
\`up[k][v]\` is the \`2^k\`-th ancestor of \`v\`, built from \`up[k][v] = up[k − 1][up[k − 1][v]]\`. Any jump of \`d\` steps is the sum of powers of two in \`d\`: O(log n).

**LCA**: lift the deeper node to the other's depth; if they differ, lift both by the largest jumps that keep them different; the parent is the answer. **Distance** = \`depth[a] + depth[b] − 2 · depth[lca]\`. The same table answers "k-th ancestor" and, on graphs where each node has one outgoing edge, "where am I after k steps?" for k up to 10¹⁸.

## Diameter
The longest path in a tree: BFS from any node to the farthest node \`a\`; BFS from \`a\` to the farthest node \`b\`; the distance is the diameter. It works because the farthest node from anywhere is always an end of some diameter.

## Rerooting: an answer for every root
To compute, for every node, the sum of distances to all others: one DFS gives subtree sizes and the answer for the root. Moving the root from \`p\` to its child \`c\` brings \`size[c]\` nodes one step closer and takes the other \`n − size[c]\` one step further: \`ans[c] = ans[p] − size[c] + (n − size[c])\`.

## Centroid
A node whose removal leaves pieces of at most \`n / 2\` nodes. Every tree has one: walk from the root towards any child whose subtree is larger than \`n / 2\`. Splitting at centroids recursively gives a depth of O(log n), which is used to count paths with a given property in O(n log n).

**Heavy-light decomposition** (name to know): cut the tree into chains so that any root-to-node path crosses O(log n) chains; path queries become O(log n) range queries.

\`\`\`py
from collections import deque

def prepare(n, edges, root=0):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    LOG = max(1, n.bit_length())
    up = [[root] * n for _ in range(LOG)]
    depth, tin, tout, size, order = [0] * n, [0] * n, [0] * n, [1] * n, []
    stack, seen, timer = [(root, False)], [False] * n, 0
    seen[root] = True
    while stack:                                   # iterative DFS: no recursion limit
        v, leaving = stack.pop()
        if leaving:
            tout[v] = timer - 1
            if v != root:
                size[up[0][v]] += size[v]
            continue
        tin[v] = timer
        timer += 1
        order.append(v)
        stack.append((v, True))
        for w in adj[v]:
            if not seen[w]:
                seen[w] = True
                up[0][w], depth[w] = v, depth[v] + 1
                stack.append((w, False))
    for k in range(1, LOG):
        for v in range(n):
            up[k][v] = up[k - 1][up[k - 1][v]]
    return adj, up, depth, tin, tout, size, order

def lca(a, b, up, depth):
    if depth[a] < depth[b]:
        a, b = b, a
    diff = depth[a] - depth[b]
    for k in range(len(up)):
        if diff >> k & 1:
            a = up[k][a]
    if a == b:
        return a
    for k in range(len(up) - 1, -1, -1):
        if up[k][a] != up[k][b]:
            a, b = up[k][a], up[k][b]
    return up[0][a]

edges = [(0, 1), (0, 2), (1, 3), (1, 4), (4, 5)]
adj, up, depth, tin, tout, size, order = prepare(6, edges)
print(lca(3, 5, up, depth), lca(5, 2, up, depth), depth[3] + depth[5] - 2 * depth[lca(3, 5, up, depth)])
print([(v, tin[v], tout[v]) for v in (1, 4)])        # subtree of 1 = positions tin..tout

def sum_of_distances(n, order, up, depth, size):
    ans = [0] * n
    ans[order[0]] = sum(depth)
    for v in order[1:]:                              # parents come before children in DFS order
        ans[v] = ans[up[0][v]] - size[v] + (n - size[v])
    return ans
print(sum_of_distances(6, order, up, depth, size))

def diameter(adj):
    def far(src):
        dist = {src: 0}
        q = deque([src])
        while q:
            v = q.popleft()
            for w in adj[v]:
                if w not in dist:
                    dist[w] = dist[v] + 1
                    q.append(w)
        return max(dist.items(), key=lambda kv: kv[1])
    return far(far(0)[0])[1]
print(diameter(adj))
\`\`\``);

T("Advanced (CSES level)", "adv-graph-extras", "Graph extras: functional graphs, 2-SAT, and offline union-find", "reference", `
## Functional graphs (every node has exactly one outgoing edge)
Each component is one cycle with trees leading into it. Three standard tasks:

- **Where am I after k steps?** Binary lifting on the successor array: O(log k) per query.
- **Find the cycle from a start**: Floyd's tortoise and hare, O(1) memory.
- **Length of the path until a repeat, for every node**: walk with colours (unvisited, on the current path, finished); when you meet a node on the current path you have found a cycle and can label everything on the way back.

## 2-SAT
Each clause is "\`a\` or \`b\`", where \`a\` and \`b\` are variables or their negations. "a or b" means: if \`a\` is false then \`b\` is true, and if \`b\` is false then \`a\` is true. Build a graph with a node for each variable and each negation and those two edges per clause. The formula can be satisfied exactly when no variable is in the same **strongly connected component** as its negation. To get the values: set \`x\` true if \`x\`'s component comes later than \`not x\`'s in topological order. Cost O(n + m), while 3-SAT is NP-complete.

Uses: any problem where each item has two choices and pairs of choices conflict.

## Offline queries with union-find
Union-find can add edges but not remove them. For "are a and b connected after these edges are **removed**?", read all the queries first and process them **in reverse**, so every removal becomes an addition. The same idea answers "connected using only edges of weight ≤ x": sort the queries by \`x\` and add edges as the threshold grows.

\`\`\`py
def after_k_steps(succ, start, k):
    jump, node = succ[:], start
    while k:
        if k & 1:
            node = jump[node]
        jump = [jump[jump[v]] for v in range(len(jump))]
        k >>= 1
    return node

succ = [1, 2, 3, 1, 0]                       # 0 -> 1 -> 2 -> 3 -> 1 ...
print(after_k_steps(succ, 0, 10**18), after_k_steps(succ, 4, 5))

def two_sat(n, clauses):
    """Variables 0..n-1; a literal is (variable, wanted value). Returns an assignment or None."""
    node = lambda v, val: 2 * v + (0 if val else 1)
    g = [[] for _ in range(2 * n)]
    for (a, av), (b, bv) in clauses:
        g[node(a, not av)].append(node(b, bv))
        g[node(b, not bv)].append(node(a, av))
    index, low, comp, stack, on = [None] * (2 * n), [0] * (2 * n), [None] * (2 * n), [], [False] * (2 * n)
    counter, ncomp = [0], [0]
    def dfs(v):                               # Tarjan; components are numbered in reverse topological order
        index[v] = low[v] = counter[0]
        counter[0] += 1
        stack.append(v)
        on[v] = True
        for w in g[v]:
            if index[w] is None:
                dfs(w)
                low[v] = min(low[v], low[w])
            elif on[w]:
                low[v] = min(low[v], index[w])
        if low[v] == index[v]:
            while True:
                w = stack.pop()
                on[w] = False
                comp[w] = ncomp[0]
                if w == v:
                    break
            ncomp[0] += 1
    for v in range(2 * n):
        if index[v] is None:
            dfs(v)
    if any(comp[2 * v] == comp[2 * v + 1] for v in range(n)):
        return None
    return [comp[2 * v] < comp[2 * v + 1] for v in range(n)]

print(two_sat(2, [((0, True), (1, True)), ((0, False), (1, True)), ((0, False), (1, False))]))
print(two_sat(1, [((0, True), (0, True)), ((0, False), (0, False))]))

def connectivity_after_removals(n, edges, removed_order, a, b):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    gone = set(removed_order)
    for i, (u, v) in enumerate(edges):
        if i not in gone:
            parent[find(u)] = find(v)
    answers = []
    for i in reversed(removed_order):         # undo the removals, newest first
        answers.append(find(a) == find(b))
        u, v = edges[i]
        parent[find(u)] = find(v)
    return answers[::-1]

print(connectivity_after_removals(4, [(0, 1), (1, 2), (2, 3), (0, 3)], [3, 1], 0, 2))
\`\`\``);

T("Advanced (CSES level)", "adv-math-toolkit", "Math toolkit: matrix power, extended Euclid, CRT, linear sieve", "reference", `
## Matrix exponentiation
A recurrence that depends on a fixed number of earlier terms is a matrix multiplication: \`[F(n+1), F(n)] = [[1, 1], [1, 0]] · [F(n), F(n−1)]\`. Raising the matrix to the power \`n\` by repeated squaring gives the n-th term in O(k³ log n) for a \`k × k\` matrix, so \`n = 10¹⁸\` is fine. The same trick counts walks of length exactly \`n\` in a graph: the answer is an entry of the adjacency matrix to the power \`n\`.

## Extended Euclid and modular inverse
\`ext_gcd(a, b)\` returns \`g, x, y\` with \`a·x + b·y = g\`. If \`g = 1\`, then \`x\` is the inverse of \`a\` modulo \`b\`. This works for **any** modulus coprime to \`a\`; Fermat's \`a^(p−2)\` needs a prime modulus.

## Chinese remainder theorem
If \`x ≡ r1 (mod m1)\` and \`x ≡ r2 (mod m2)\` with \`m1\`, \`m2\` coprime, there is exactly one \`x\` modulo \`m1·m2\`: \`x = r1 + m1 · ((r2 − r1) · inverse(m1, m2) mod m2)\`.

## Linear sieve
Every composite is crossed out once, by its smallest prime factor. It gives \`spf[x]\` for all \`x ≤ n\` in O(n), and with it any number is factorised in O(log x). From the factorisation \`p1^a1 · p2^a2 …\`: number of divisors = \`∏(ai + 1)\`; Euler's totient = \`x · ∏(1 − 1/pi)\`.

## Counting with symmetry and with divisors
- **Inclusion–exclusion over divisors**: the number of pairs with gcd exactly \`g\` = pairs where both are multiples of \`g\`, minus those with gcd \`2g, 3g, …\`; fill from large \`g\` to small.
- **Burnside's lemma**: the number of different necklaces of \`n\` beads in \`k\` colours, up to rotation, is \`(1/n) · Σ k^gcd(i, n)\` over \`i = 0..n − 1\`.

\`\`\`py
def mat_mul(A, B, mod):
    return [[sum(A[i][k] * B[k][j] for k in range(len(B))) % mod for j in range(len(B[0]))] for i in range(len(A))]

def mat_pow(M, n, mod):
    result = [[int(i == j) for j in range(len(M))] for i in range(len(M))]
    while n:
        if n & 1:
            result = mat_mul(result, M, mod)
        M = mat_mul(M, M, mod)
        n >>= 1
    return result

MOD = 10**9 + 7
print(mat_pow([[1, 1], [1, 0]], 10, MOD)[0][1], mat_pow([[1, 1], [1, 0]], 10**18, MOD)[0][1])

def ext_gcd(a, b):
    if b == 0:
        return a, 1, 0
    g, x, y = ext_gcd(b, a % b)
    return g, y, x - (a // b) * y

def inverse(a, m):
    g, x, _ = ext_gcd(a % m, m)
    return x % m if g == 1 else None

def crt(r1, m1, r2, m2):
    return (r1 + m1 * ((r2 - r1) * inverse(m1, m2) % m2)) % (m1 * m2)

print(ext_gcd(30, 18), inverse(3, 10), inverse(4, 10), crt(2, 3, 3, 5))

def linear_sieve(n):
    spf, primes = [0] * (n + 1), []
    for x in range(2, n + 1):
        if spf[x] == 0:
            spf[x] = x
            primes.append(x)
        for p in primes:
            if p > spf[x] or p * x > n:
                break
            spf[p * x] = p
    return spf, primes

spf, primes = linear_sieve(100)
def factorise(x):
    out = {}
    while x > 1:
        out[spf[x]] = out.get(spf[x], 0) + 1
        x //= spf[x]
    return out

f = factorise(84)
divisors, phi = 1, 84
for p, a in f.items():
    divisors *= a + 1
    phi = phi // p * (p - 1)
print(f, divisors, phi, len(primes))

from math import gcd
def necklaces(n, k):
    return sum(k ** gcd(i, n) for i in range(n)) // n
print(necklaces(4, 2), necklaces(6, 3))
\`\`\``);

T("Advanced (CSES level)", "adv-dp-and-offline", "Advanced DP and offline techniques: SOS DP, convex hull trick, Mo's algorithm, sweep line, meet in the middle", "reference", `
## Sum over subsets (SOS DP)
For every mask, the sum of \`f[sub]\` over all submasks \`sub\`. Trying all pairs is O(4ⁿ), and enumerating submasks is O(3ⁿ). Instead handle one bit at a time: after processing bit \`i\`, \`dp[mask]\` covers the submasks that differ from \`mask\` only in bits \`0..i\`. Cost O(n · 2ⁿ).

## Convex hull trick
A DP of the form \`dp[i] = min over j of (m[j] · x[i] + c[j])\` asks, for a value \`x\`, for the lowest of a set of straight lines. If the lines are added in order of slope and the queries come in increasing \`x\`, keep the lines in a deque and drop any line that is never the lowest: amortised O(1) per step, turning an O(n²) DP into O(n). The sign that it applies: the cost has a product of something depending on \`j\` with something depending on \`i\`.

Related names: **divide and conquer optimisation** (when the best split point moves monotonically, solve the middle first and recurse on both halves: O(n log n) per layer) and **Knuth's optimisation** for interval DP (O(n²) instead of O(n³)).

## Mo's algorithm
Answering many range queries offline when a range can be extended or shrunk by one element in O(1). Sort the queries by (block of \`l\`, then \`r\`) with blocks of size about \`√n\`, and move two pointers from one query to the next. Total movement is O((n + q) · √n).

## Sweep line
Turn a 2-D problem into sorted **events** processed left to right while a structure holds what is currently "open". Examples: the most intervals overlapping at one time (+1 at each start, −1 at each end), the area of a union of rectangles, the closest pair of points.

## Meet in the middle
For \`n\` around 40, 2⁴⁰ subsets is too many and 2 × 2²⁰ is fine. Split the items in two halves, list every subset sum of each, sort one list, and for each sum in the other binary search for its partner.

\`\`\`py
def sos(f, n):
    dp = f[:]
    for i in range(n):
        for mask in range(1 << n):
            if mask >> i & 1:
                dp[mask] += dp[mask ^ (1 << i)]
    return dp

f = [1, 2, 3, 4, 5, 6, 7, 8]
print(sos(f, 3), sum(f[s] for s in range(8) if s & 0b101 == s))     # dp[5] = f[0] + f[1] + f[4] + f[5]

def min_cost_partition(a, C):
    """Split a sorted list into groups; a group from a[j] to a[i-1] costs C + (a[i-1] - a[j])**2."""
    n = len(a)
    slow = [0] + [float("inf")] * n
    for i in range(1, n + 1):
        slow[i] = min(slow[j] + C + (a[i - 1] - a[j]) ** 2 for j in range(i))
    # Convex hull trick: dp[i] = a[i-1]^2 + C + min over j of (-2 a[j]) * a[i-1] + (dp[j] + a[j]^2)
    dp, lines, head = [0] * (n + 1), [], 0
    def bad(l1, l2, l3):
        return (l3[1] - l1[1]) * (l1[0] - l2[0]) <= (l2[1] - l1[1]) * (l1[0] - l3[0])
    for i in range(1, n + 1):
        new = (-2 * a[i - 1], dp[i - 1] + a[i - 1] ** 2)
        if lines and lines[-1][0] == new[0]:
            if lines[-1][1] <= new[1]:
                new = None
            else:
                lines.pop()
        if new:
            while len(lines) - head >= 2 and bad(lines[-2], lines[-1], new):
                lines.pop()
            lines.append(new)
        head = min(head, len(lines) - 1)
        x = a[i - 1]
        while head + 1 < len(lines) and lines[head + 1][0] * x + lines[head + 1][1] <= lines[head][0] * x + lines[head][1]:
            head += 1
        dp[i] = x * x + C + lines[head][0] * x + lines[head][1]
    return slow[n], dp[n]

print(min_cost_partition([1, 2, 3, 10, 11, 20, 21, 22, 40], 5))

def mo_distinct(a, queries):
    block = max(1, int(len(a) ** 0.5))
    order = sorted(range(len(queries)), key=lambda i: (queries[i][0] // block, queries[i][1]))
    count, distinct, l, r, ans = {}, 0, 0, -1, [0] * len(queries)
    def add(x):
        nonlocal distinct
        count[x] = count.get(x, 0) + 1
        distinct += count[x] == 1
    def remove(x):
        nonlocal distinct
        count[x] -= 1
        distinct -= count[x] == 0
    for i in order:
        ql, qr = queries[i]
        while r < qr: r += 1; add(a[r])
        while l > ql: l -= 1; add(a[l])
        while r > qr: remove(a[r]); r -= 1
        while l < ql: remove(a[l]); l += 1
        ans[i] = distinct
    return ans

print(mo_distinct([1, 2, 1, 3, 2, 2, 4], [(0, 2), (1, 4), (0, 6), (4, 5)]))

def max_overlap(intervals):
    events = sorted([(s, 1) for s, e in intervals] + [(e, -1) for s, e in intervals])
    best = cur = 0
    for _, delta in events:               # at equal times, ends (-1) sort before starts (+1)
        cur += delta
        best = max(best, cur)
    return best
print(max_overlap([(1, 5), (2, 6), (5, 8), (7, 9)]))

import bisect
def count_subsets_with_sum(nums, target):
    def sums(part):
        out = [0]
        for x in part:
            out += [s + x for s in out]
        return out
    half = len(nums) // 2
    left, right = sums(nums[:half]), sorted(sums(nums[half:]))
    return sum(bisect.bisect_right(right, target - s) - bisect.bisect_left(right, target - s) for s in left)
print(count_subsets_with_sum([1, 2, 3, 4, 5, 6], 10))
\`\`\``);
