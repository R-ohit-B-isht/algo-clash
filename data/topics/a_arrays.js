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
