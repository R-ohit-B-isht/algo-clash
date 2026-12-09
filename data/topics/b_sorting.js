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
