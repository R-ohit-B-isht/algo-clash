G("algo", "Foundations", "big-o", "Big-O notation", "How the work grows when the input grows.", { mins: 8, level: "Beginner",
  learn: ["Why we count steps, not seconds", "What O(1), O(log n), O(n) and O(n²) look like", "How to read the cost off a piece of code"],
  code: `
def first(a):                 # O(1)
    return a[0]

def search(a, x):             # O(log n), a is sorted
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x: return mid
        if a[mid] < x: lo = mid + 1
        else: hi = mid - 1

def total(a):                 # O(n)
    s = 0
    for v in a:
        s += v
    return s

def any_pair(a):              # O(n²)
    for x in a:
        for y in a:
            if x + y == 0: return True` }, [
  { t: "Count steps, not seconds", k: "Concept", x: "How fast is a piece of code? Seconds depend on the laptop. So we count **steps** instead, and ask how that count changes with the input size, `n`.\n\nHere are four functions working on 2 items. Each column is how many steps one of them takes. They look almost the same.", n: ["notice", "On tiny inputs everything is fast. The difference only shows when n grows."], s: { t: "bars", a: [1, 1, 2, 4], labs: ["O(1)", "O(log n)", "O(n)", "O(n²)"], tag: "n = 2" }, st: [["n", "2"], ["O(1)", "1"], ["O(log n)", "1"], ["O(n)", "2"], ["O(n²)", "4"]] },
  { t: "Double the input", k: "Grow", x: "Now give each function 4 items.\n\nThe first column did not move. The last one went from 4 steps to 16.", s: { t: "bars", a: [1, 2, 4, 16], labs: ["O(1)", "O(log n)", "O(n)", "O(n²)"], hi: [3], say: "n = 4" }, st: [["n", "4"], ["O(1)", "1"], ["O(log n)", "2"], ["O(n)", "4"], ["O(n²)", "16", "bad"]] },
  { t: "Double it again", k: "Grow", x: "With 8 items the quadratic function needs 64 steps while the logarithmic one needs 3.\n\nThis **shape of growth** is what Big-O describes. It ignores small details and keeps only the term that wins when n is large.", n: ["key", "Big-O answers one question: if the input doubles, what happens to the work?"], s: { t: "bars", a: [1, 3, 8, 64], labs: ["O(1)", "O(log n)", "O(n)", "O(n²)"], hi: [3], say: "n = 8" }, st: [["n", "8"], ["O(1)", "1"], ["O(log n)", "3"], ["O(n)", "8"], ["O(n²)", "64", "bad"]] },
  { t: "O(1): constant", k: "Class", x: "`first` reads one slot. A list knows where slot 0 lives, so it takes one step whether the list holds 8 items or 8 million.\n\nIn Python, indexing a list, and looking up a key in a `dict` or `set`, are O(1).", hl: [1, 2], s: { t: "arr", a: [7, 2, 9, 4, 1, 8, 3, 6], hi: [0], say: "1 step" } },
  { t: "O(log n): halving", k: "Class", x: "`search` looks at the middle of a **sorted** list and throws half away. 8 items become 4, then 2, then 1.\n\nDoubling the input adds just one more step. A million items need about 20.", hl: [5, 6, 7, 8, 9, 10, 11], n: ["notice", "Whenever the remaining work is cut in half each time, think log n."], s: { t: "arr", a: [1, 2, 3, 4, 6, 7, 8, 9], hi: [3], dim: [0, 1, 2], p: { lo: 4, mid: 3, hi: 7 }, say: "4 < 7 · drop the left half", tag: "find 7" } },
  { t: "O(n): one pass", k: "Class", x: "`total` touches every item once. Twice the items, twice the steps.\n\nA single `for` loop over the input is O(n). So are `sum(a)`, `max(a)`, `x in a_list` and `a.count(x)`.", hl: [14, 15, 16], s: { t: "arr", a: [7, 2, 9, 4, 1, 8, 3, 6], ok: [0, 1, 2, 3], hi: [4], p: { v: 4 }, say: "s = 22 + 1" } },
  { t: "O(n²): every pair", k: "Class", x: "`any_pair` has a loop inside a loop. For each item it walks the whole list again: 8 × 8 = 64 checks.\n\nAt n = 100,000 that is 10 billion steps, far too slow. Most interview problems are about replacing this with O(n) or O(n log n).", hl: [19, 20, 21], n: ["watch", "A loop inside a loop over the same input is the first thing an interviewer will ask you to improve."], s: { t: "grid", g: Array.from({ length: 8 }, () => Array(8).fill("")), c: Object.fromEntries(Array.from({ length: 27 }, (_, i) => [Math.floor(i / 8) + "," + (i % 8), i === 26 ? "hi" : "ok"])), rl: [7, 2, 9, 4, 1, 8, 3, 6], cl: [7, 2, 9, 4, 1, 8, 3, 6], say: "27 of 64 pairs checked" } },
  { t: "Reading it off code", k: "Recap", x: "- No loop over the input: **O(1)**.\n- Input halves each round: **O(log n)**.\n- One loop: **O(n)**.\n- Sort, or a halving step inside a loop: **O(n log n)**.\n- Loop inside a loop: **O(n²)**.\n\nKeep the biggest term and drop constants: `3n² + 5n + 2` is O(n²).", n: ["say", "\"This is one pass over the list with constant work per item, so it is O(n) time and O(1) extra space.\""], s: { t: "bars", a: [1, 3, 8, 24, 64], labs: ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)"], ok: [0, 1, 2], hi: [3], bad: [4], say: "n = 8" } },
]);
G("algo", "Foundations", "memory", "Memory and references", "A variable is a name pointing at an object, not a box holding it.", { mins: 6, level: "Beginner",
  learn: ["How a list is laid out in memory", "Why two names can change the same list", "Copy versus alias"],
  code: `
a = [3, 1, 4]
b = a            # same list, second name
b.append(9)
print(a)         # [3, 1, 4, 9]

c = a[:]         # a real copy
c.append(7)
print(a)         # still [3, 1, 4, 9]

grid = [[0] * 3] * 2             # one row, listed twice
good = [[0] * 3 for _ in range(2)]` }, [
  { t: "Slots in a row", k: "Concept", x: "Memory is a long row of numbered slots. A Python list keeps its items in **neighbouring** slots, so item `i` is found by simple arithmetic: start + i.\n\nThat is why `a[i]` is O(1).", hl: [1], s: { t: "arr", a: [3, 1, 4], lab: "a", say: "a[2] → start + 2", hi: [2] } },
  { t: "A name is a pointer", k: "Concept", x: "`b = a` does **not** copy the list. It makes a second name for the same object.", hl: [2], n: ["key", "Assignment never copies in Python. It only attaches another name."], s: { t: "arr", a: [3, 1, 4], p: { a: 0, b: 0 }, lab: "one list, two names" } },
  { t: "Change through one name", k: "Surprise", x: "Appending through `b` changes the only list there is, so `a` sees the 9 too.\n\nThe same happens when you pass a list into a function: the function can change the caller's list.", hl: [3, 4], n: ["watch", "A function that appends to or sorts its argument changes it for the caller."], s: { t: "arr", a: [3, 1, 4, 9], p: { a: 0, b: 0 }, hi: [3], say: "a and b both see 9" } },
  { t: "Make a real copy", k: "Fix", x: "`a[:]`, `list(a)` or `a.copy()` build a new list with the same items. Now `c` can change without touching `a`. Copying costs O(n).", hl: [6, 7, 8], s: [{ t: "arr", a: [3, 1, 4, 9], lab: "a", p: { a: 0 } }, { t: "arr", a: [3, 1, 4, 9, 7], lab: "c", p: { c: 0 }, hi: [4] }] },
  { t: "The grid trap", k: "Bug", x: "`[[0] * 3] * 2` puts the **same** row in the outer list twice. Writing `grid[0][0] = 1` changes both rows.\n\nBuild each row separately with a comprehension.", hl: [10, 11], n: ["watch", "This is the most common Python bug in grid and DP problems."], s: { t: "grid", g: [[1, 0, 0], [1, 0, 0]], c: { "0,0": "hi", "1,0": "bad" }, rl: ["row 0", "row 1"], say: "one write, two rows changed" } },
  { t: "Recap", k: "Recap", x: "- Lists are contiguous, so indexing is O(1).\n- Names point at objects; `=` never copies.\n- Copy with `a[:]` when you need independence.\n- Build 2D lists with a comprehension.", s: { t: "grid", g: [[1, 0, 0], [0, 0, 0]], c: { "0,0": "ok" }, rl: ["row 0", "row 1"], say: "separate rows" } },
]);
G("algo", "Foundations", "recursion", "Recursion", "A function that solves a smaller copy of its own problem.", { mins: 8, level: "Beginner",
  learn: ["Base case and recursive case", "How the call stack grows and unwinds", "Why recursion depth costs memory"],
  code: `
def fact(n):
    if n <= 1:              # base case
        return 1
    return n * fact(n - 1)  # smaller problem

print(fact(4))  # 24` }, [
  { t: "Ask a smaller question", k: "Concept", x: "`fact(4)` is 4 × 3 × 2 × 1. Notice that 3 × 2 × 1 is just `fact(3)`.\n\nSo `fact(4) = 4 × fact(3)`. The function calls **itself** on a smaller input.", hl: [4], s: { t: "stack", a: ["fact(4)"], hi: [0], say: "needs fact(3)" } },
  { t: "Calls pile up", k: "Going down", x: "Each call pauses and waits for the next one. Python keeps the paused calls on the **call stack**, newest on top.", hl: [4], s: { t: "stack", a: ["fact(4)", "fact(3)", "fact(2)"], hi: [2], say: "needs fact(1)" } },
  { t: "The base case", k: "Stop", x: "`fact(1)` does not call anything. It returns 1 straight away. This is the **base case**, and without it the calls would never end.", hl: [2, 3], n: ["watch", "No base case, or one you never reach, gives RecursionError. Python stops at about 1,000 nested calls."], s: { t: "stack", a: ["fact(4)", "fact(3)", "fact(2)", "fact(1)"], ok: [3], say: "returns 1" } },
  { t: "Unwinding", k: "Coming back", x: "Now the stack empties from the top. `fact(2)` receives 1 and returns 2. `fact(3)` receives 2 and returns 6.", hl: [4], s: { t: "stack", a: ["fact(4)", "fact(3)"], ok: [1], say: "3 × 2 = 6" } },
  { t: "The answer", k: "Done", x: "`fact(4)` receives 6 and returns 24.\n\nFour calls were alive at once, so this used **O(n) stack space** on top of O(n) time.", hl: [6], s: { t: "stack", a: ["fact(4)"], ok: [0], say: "4 × 6 = 24" }, st: [["Calls", "4"], ["Deepest stack", "4"], ["Result", "24", "ok"]] },
  { t: "How to write one", k: "Recap", x: "1. **Base case**: the input so small the answer is obvious.\n2. **Recursive case**: shrink the input and trust the call to return the right thing.\n3. **Combine**: use that result to build your answer.\n\nTrees, backtracking, divide and conquer and DP are all built on this.", n: ["say", "\"My base case is an empty node. Otherwise I solve left and right and combine them.\""], s: { t: "tree", a: [4, 3, null, 2, null, null, null, 1], ok: [7], lab: "fact(n): one chain of calls" } },
]);
G("algo", "Foundations", "divide-conquer", "Divide and conquer", "Split the problem, solve the halves, combine the answers.", { mins: 7, level: "Beginner",
  learn: ["The three stages: divide, conquer, combine", "Why halving gives log n levels", "Where the n log n comes from"],
  code: `
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left = merge_sort(a[:mid])     # divide + conquer
    right = merge_sort(a[mid:])
    out, i, j = [], 0, 0           # combine
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]` }, [
  { t: "A problem too big", k: "Problem", x: "Sorting 8 numbers directly means comparing lots of pairs. Sorting 1 number is free.\n\nDivide and conquer turns the big problem into many tiny ones.", s: { t: "arr", a: [5, 2, 8, 1, 9, 3, 7, 4] } },
  { t: "Divide", k: "Split", x: "Cut the list in half, and each half in half again, until every piece has one item. 8 → 4 → 2 → 1 takes **3 levels**, which is log₂ 8.", hl: [4, 5, 6], s: [{ t: "arr", a: [5, 2, 8, 1], hi: [0, 1, 2, 3], lab: "left" }, { t: "arr", a: [9, 3, 7, 4], lab: "right" }] },
  { t: "Conquer", k: "Base", x: "A piece with one item is already sorted. That is the base case.", hl: [2, 3], s: { t: "arr", a: [5, 2, 8, 1, 9, 3, 7, 4], ok: [0, 1, 2, 3, 4, 5, 6, 7], say: "8 sorted pieces of size 1", idx: false } },
  { t: "Combine", k: "Merge", x: "Merge two sorted pieces by repeatedly taking the smaller front item. Merging touches each item once, so every level costs O(n) in total.", hl: [7, 8, 9, 10, 11, 12, 13], s: [{ t: "arr", a: [1, 2, 5, 8], p: { i: 2 }, dim: [0, 1], lab: "left" }, { t: "arr", a: [3, 4, 7, 9], p: { j: 0 }, lab: "right" }, { t: "arr", a: [1, 2, "", "", "", "", "", ""], ok: [0, 1], lab: "out", say: "3 < 5 · take 3" }] },
  { t: "Count the work", k: "Cost", x: "log n levels, each doing n work: **O(n log n)**.\n\nFor a million items that is about 20 million steps instead of a trillion.", n: ["key", "Levels × work per level. This is how to cost any divide and conquer algorithm."], s: { t: "arr", a: [1, 2, 3, 4, 5, 7, 8, 9], ok: [0, 1, 2, 3, 4, 5, 6, 7] }, st: [["Levels", "3"], ["Work per level", "8"], ["Total", "24", "ok"], ["Nested loops", "64", "bad"]] },
  { t: "Where else", k: "Recap", x: "The same shape appears in binary search (keep one half), quick sort (partition then recurse), quickselect, and most tree problems (solve left, solve right, combine).", s: { t: "tree", a: [8, 4, 4, 2, 2, 2, 2], lab: "sizes at each level", say: "each level adds up to 8" } },
]);
