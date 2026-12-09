G("algo", "Foundations", "logarithms", "Logarithms", "How many times can you halve? The small number behind every O(log n).", { mins: 6, level: "Beginner",
  learn: ["A logarithm counts halvings", "Powers of two worth memorising", "Why binary search and balanced trees are O(log n)", "Where n log n comes from"],
  q: [["Roughly what is log₂ of one million?", "20, because 2²⁰ ≈ 1,000,000."], ["A loop multiplies `i` by 2 until it reaches n. How many turns?", "About log₂(n)."], ["Why is merge sort O(n log n)?", "There are log n levels of halving, and each level does O(n) work in total."]],
  pr: ["binary-search", "search-insert-position", "sqrtx"],
  code: `
def halvings(n):
    steps = 0
    while n > 1:
        n //= 2
        steps += 1
    return steps

print(halvings(16))          # 4
print(halvings(1_000_000))   # 19
print(halvings(10 ** 9))     # 29

i, turns = 1, 0
while i < 1000:              # doubling is the same count in reverse
    i *= 2
    turns += 1
print(turns)                 # 10` }, [
  { t: "Keep cutting in half", k: "Idea", x: "Take 16 items and throw half away, again and again: 16, 8, 4, 2, 1. That took **4** cuts. The logarithm (base 2) of 16 is 4.", hl: [1, 2, 3, 4, 5, 6], n: ["key", "log₂(n) = how many times n can be halved before reaching 1."], s: { t: "bars", a: [16, 8, 4, 2, 1], hi: [0], ok: [4], say: "4 halvings" } },
  { t: "The reverse of doubling", k: "Powers", x: "Doubling 4 times from 1 reaches 16. So `2⁴ = 16` and `log₂(16) = 4` say the same thing in two directions.", hl: [12, 13, 14, 15, 16], s: { t: "grid", g: [[1, 2, 4, 8, 16, 32, 64, 128]], cl: ["2⁰", "2¹", "2²", "2³", "2⁴", "2⁵", "2⁶", "2⁷"], c: { "0,4": "ok" } } },
  { t: "It grows very slowly", k: "Scale", x: "A thousand items: 10 halvings. A million: 20. A billion: 30. Multiplying the input by 1,000 adds only 10 steps.", hl: [8, 9, 10], st: [["n = 10³", "10"], ["n = 10⁶", "20"], ["n = 10⁹", "30", "ok"]], s: { t: "bars", a: [10, 20, 30], labs: ["thousand", "million", "billion"], ok: [2], lab: "log₂ n" } },
  { t: "Where it shows up", k: "Uses", x: "**Binary search** halves the range each step. A **balanced tree** with n nodes has about log n levels, so a walk from root to leaf is O(log n). A **heap** push or pop climbs one such path.", s: { t: "tree", n: [["a", 8, null], ["b", 4, "a"], ["c", 12, "a"], ["d", 2, "b"], ["e", 6, "b"], ["f", 10, "c"], ["g", 14, "c"]], hi: ["a", "c", "f"], eh: [["a", "c"], ["c", "f"]], say: "7 nodes · 3 levels" } },
  { t: "n log n", k: "Recap", x: "Do O(log n) work for each of n items (n heap pushes), or O(n) work on each of log n levels (merge sort), and you get **O(n log n)**: the cost of sorting, and the usual target when n is 100,000.", st: [["n = 10⁵", "n log n ≈ 1.7 million", "ok"], ["", "n² = 10 billion", "bad"]], s: { t: "grid", g: [[8], [4, 4], [2, 2, 2, 2], [1, 1, 1, 1, 1, 1, 1, 1]].map((r) => r.concat(Array(8 - r.length).fill(""))), rl: ["level 0", "level 1", "level 2", "level 3"], lab: "each level adds up to n" } },
]);
G("algo", "Foundations", "space-complexity", "Space complexity", "The other half of every answer: how much extra memory the code needs.", { mins: 6, level: "Beginner",
  learn: ["Extra space means memory beyond the input", "O(1), O(n) and O(n²) space in code", "Recursion depth counts as space", "Trading memory for speed"],
  q: [["What is the extra space of reversing a list with two pointers and swaps?", "O(1): only two indexes."], ["A recursive function goes n levels deep and stores nothing else. Space?", "O(n), for the n frames on the call stack."], ["What does \"in place\" mean?", "O(1) extra space: the input itself is rearranged."]],
  pr: ["reverse-string", "contains-duplicate", "move-zeroes"],
  code: `
def reverse_in_place(a):      # O(1) extra space
    l, r = 0, len(a) - 1
    while l < r:
        a[l], a[r] = a[r], a[l]
        l, r = l + 1, r - 1
    return a

def reverse_copy(a):          # O(n) extra space
    return a[::-1]

def count_down(n):            # O(n) space on the call stack
    return 0 if n == 0 else 1 + count_down(n - 1)

def has_dup(a):               # O(n) space buys O(n) time
    seen = set()
    for v in a:
        if v in seen:
            return True
        seen.add(v)
    return False

print(reverse_in_place([1, 2, 3, 4]), reverse_copy([1, 2, 3]), count_down(50), has_dup([1, 2, 1]))   # [4, 3, 2, 1] [3, 2, 1] 50 True` }, [
  { t: "Count what you create", k: "Idea", x: "Extra space is the memory your code allocates **beyond the input**. A handful of variables is O(1), however large the input is.", hl: [1, 2, 3, 4, 5, 6], s: { t: "arr", a: [4, 2, 3, 1], p: { l: 1, r: 2 }, ok: [0, 3], say: "two indexes · O(1)" }, st: [["Extra space", "O(1)", "ok"]] },
  { t: "A second container", k: "O(n)", x: "Building a new list, set or dict that can hold every item costs O(n). A slice such as `a[::-1]` or `a[1:]` is a full copy.", hl: [8, 9], s: [{ t: "arr", a: [1, 2, 3, 4], lab: "input" }, { t: "arr", a: [4, 3, 2, 1], lab: "copy", hi: [0, 1, 2, 3] }], st: [["Extra space", "O(n)"]] },
  { t: "The call stack is memory", k: "Recursion", x: "Each call that has not returned holds a frame. The cost is the **deepest chain** of calls: n for a recursion along a list, the height for a tree.", hl: [11, 12], n: ["watch", "Python stops at about 1,000 nested calls. Deep recursion on long input needs a loop."], s: { t: "stack", a: ["count_down(3)", "count_down(2)", "count_down(1)", "count_down(0)"], hi: [3], say: "4 frames alive" } },
  { t: "Buying time with memory", k: "Trade", x: "Checking for duplicates by comparing every pair is O(n²) time and O(1) space. Remembering what you have seen in a set is O(n) time and O(n) space. This trade is the most common optimisation there is.", hl: [14, 15, 16, 17, 18, 19, 20], s: { t: "hash", b: [[], ["1"], ["2"], []], hi: [1], say: "1 seen before" }, st: [["Pairs", "O(n²) time · O(1) space", "bad"], ["Set", "O(n) time · O(n) space", "ok"]] },
  { t: "Say both", k: "Recap", x: "Always give time **and** space, and mention the trade you chose.", n: ["say", "\"O(n) time and O(n) extra space for the set. Sorting first would make it O(1) space but O(n log n) time.\""], s: { t: "grid", g: [["a few variables", "O(1)"], ["list / set / dict of the items", "O(n)"], ["recursion n deep", "O(n)"], ["recursion on a balanced tree", "O(log n)"], ["n × n table", "O(n²)"]], cl: ["what you create", "space"] } },
]);
G("algo", "Foundations", "binary-numbers", "Binary numbers", "How integers are stored as bits, and the handful of operations built on that.", { mins: 7, level: "Beginner",
  learn: ["Place values are powers of two", "Converting to and from binary", "AND, OR, XOR and shifts", "Why n items have 2ⁿ subsets"],
  q: [["What is 1011 in decimal?", "8 + 0 + 2 + 1 = 11."], ["How do you test whether x is odd with a bit operation?", "`x & 1` is 1 for odd numbers."], ["What does `1 << k` equal?", "2 to the power k."]],
  pr: ["number-of-1-bits", "counting-bits", "reverse-bits", "single-number"],
  code: `
print(bin(13))               # 0b1101
print(int("1101", 2))        # 13

x = 13
bits = []
while x:
    bits.append(x & 1)       # last bit
    x >>= 1                  # drop it
print(bits[::-1])            # [1, 1, 0, 1]

print(12 & 10, 12 | 10, 12 ^ 10)   # 8 14 6
print(1 << 4, 13 >> 1)             # 16 6
print(bin(13).count("1"))          # 3` }, [
  { t: "Columns worth 8, 4, 2, 1", k: "Idea", x: "In decimal each column is worth ten times the one to its right. In binary it is worth **twice** as much, and each digit is 0 or 1. `1101` is 8 + 4 + 0 + 1 = 13.", hl: [1, 2], s: { t: "grid", g: [[1, 1, 0, 1]], cl: ["8", "4", "2", "1"], rl: ["13"], c: { "0,0": "ok", "0,1": "ok", "0,3": "ok" }, say: "8 + 4 + 1" } },
  { t: "Reading the bits off", k: "Convert", x: "`x & 1` is the last bit. `x >> 1` throws it away (halves x). Repeat until x is 0. A number n has about log₂(n) bits, so this loop is O(log n).", hl: [4, 5, 6, 7, 8, 9], s: { t: "grid", g: [[13, 6, 3, 1], [1, 0, 1, 1]], rl: ["x", "x & 1"], c: { "1,0": "hi", "1,1": "hi", "1,2": "hi", "1,3": "hi" }, say: "read right to left: 1101" } },
  { t: "AND, OR, XOR", k: "Operators", x: "Each works column by column. **AND**: 1 only if both are 1. **OR**: 1 if either is. **XOR**: 1 if they differ.", hl: [11], s: { t: "grid", g: [[1, 1, 0, 0], [1, 0, 1, 0], [1, 0, 0, 0], [1, 1, 1, 0], [0, 1, 1, 0]], rl: ["12", "10", "AND = 8", "OR = 14", "XOR = 6"], c: { "2,0": "ok", "3,0": "ok", "3,1": "ok", "3,2": "ok", "4,1": "ok", "4,2": "ok" } } },
  { t: "Shifts", k: "Shifts", x: "`x << 1` slides the bits left: doubles. `x >> 1` slides right: halves, dropping the remainder. `1 << k` is 2ᵏ, a single 1 in column k, used to test or set that bit.", hl: [12], s: { t: "grid", g: [[0, 0, 0, 0, 1], [1, 0, 0, 0, 0]], cl: ["16", "8", "4", "2", "1"], rl: ["1", "1 << 4"], c: { "1,0": "ok" } } },
  { t: "Bits as yes/no choices", k: "Recap", x: "n bits can show 2ⁿ different patterns. Read each bit as \"is item i included?\" and the numbers 0 to 2ⁿ − 1 list **every subset** of n items. That is why subset problems cost 2ⁿ.", st: [["3 items", "8 subsets"], ["20 items", "≈ 1 million"]], s: { t: "grid", g: [["000", "{}"], ["001", "{a}"], ["010", "{b}"], ["011", "{a, b}"], ["100", "{c}"], ["111", "{a, b, c}"]], cl: ["mask", "subset"], c: { "3,0": "hi", "3,1": "hi" } } },
]);
G("algo", "Foundations", "constraints", "From constraints to complexity", "The size limit in a problem tells you which approach will pass before you write any code.", { mins: 6, level: "Beginner",
  learn: ["About 10⁷–10⁸ simple steps fit in the time limit", "Mapping n to the slowest acceptable Big-O", "Other clue words in the constraints", "What to ask when no limits are given"],
  q: [["n ≤ 10⁵. Is O(n²) acceptable?", "No: 10¹⁰ steps. Aim for O(n log n) or O(n)."], ["n ≤ 20. What does that suggest?", "An exponential search over subsets (2²⁰ ≈ 1 million) is intended."], ["The values are in the range 1..n. What does that allow?", "Using values as indexes: cyclic sort or marking in place."]],
  pr: ["two-sum", "subsets", "permutations"],
  code: `
import math

def steps(n):
    return {
        "log n": round(math.log2(n)),
        "n": n,
        "n log n": round(n * math.log2(n)),
        "n^2": n * n,
    }

print(steps(1000))      # {'log n': 10, 'n': 1000, 'n log n': 9966, 'n^2': 1000000}
print(steps(10 ** 5)["n^2"])   # 10000000000
print(2 ** 20, math.factorial(10))   # 1048576 3628800` }, [
  { t: "A budget of steps", k: "Idea", x: "A solution has to finish within a second or two. That is roughly **10⁷ to 10⁸ simple steps**. Put the largest allowed n into your Big-O; if the number is far above that, the approach is too slow.", hl: [3, 4, 5, 6, 7, 8, 9], s: { t: "bars", a: [17, 100, 1700, 10000], labs: ["log n", "n", "n log n", "n²"], bad: [3], ok: [0, 1, 2], lab: "n = 100,000 (not to scale)", say: "n² = 10 billion" } },
  { t: "The table", k: "Map", x: "Read the limit, find the row, and you know the slowest complexity that still passes.", n: ["key", "Small n invites brute force. Large n demands a single pass or a sort."], s: { t: "grid", g: [["≤ 10", "O(n!)", "all orderings"], ["≤ 20", "O(2ⁿ)", "all subsets, bitmask"], ["≤ 100", "O(n³)", "three loops, interval DP"], ["≤ 5,000", "O(n²)", "two loops, 2D DP"], ["≤ 10⁶", "O(n log n), O(n)", "sort, hash, pointers"], ["≤ 10⁹+", "O(log n), O(1)", "binary search, formula"]], cl: ["n", "allowed", "typical technique"], c: { "4,0": "hi", "4,1": "hi", "4,2": "hi" } } },
  { t: "Worked example", k: "Example", x: "\"Up to 100,000 numbers: do two of them add up to the target?\" Every pair is 5 billion checks: no. Sort plus two pointers is about 1.7 million: yes. One pass with a set is 100,000: yes.", hl: [11, 12], st: [["All pairs", "5 × 10⁹", "bad"], ["Sort + pointers", "1.7 × 10⁶", "ok"], ["Hash set", "10⁵", "ok"]], s: { t: "arr", a: [2, 7, 11, 15], ok: [0, 1], tag: "target 9", say: "set lookup: 9 − 7 = 2 seen" } },
  { t: "Other clues in the fine print", k: "Clues", x: "The constraints say more than the size.", s: { t: "grid", g: [["sorted", "binary search, two pointers"], ["negative values", "no sum window: prefix + map"], ["values in 1..n", "use values as indexes"], ["lowercase letters", "26 counters, O(1) space"], ["modulo 10⁹ + 7", "counting: DP"], ["O(1) extra space", "pointers and swaps"]], cl: ["it says", "it means"] } },
  { t: "Ask when it is not written", k: "Recap", x: "In a live interview the limits are often missing on purpose. Ask.", n: ["say", "\"How large can the input be? Can it be empty? Are there negatives or duplicates?\""], s: { t: "grid", g: [["size?"], ["empty?"], ["negatives?"], ["duplicates?"], ["sorted?"]], lab: "five questions before coding" } },
]);
G("algo", "Foundations", "loop-invariants", "Loop invariants", "One fact that stays true on every turn is how you know a loop is correct.", { mins: 6, level: "Beginner",
  learn: ["What an invariant is", "Start, keep, end: the three checks", "Regions of an array as invariants", "How the invariant fixes < versus <="],
  q: [["What three things do you check about an invariant?", "It is true before the loop, each turn keeps it true, and at the end it implies the answer."], ["In move-zeroes, what does `write` mark?", "Everything before `write` is non-zero and already in its final place."], ["How do you know a `while` loop ends?", "Name a quantity that strictly shrinks every turn."]],
  pr: ["move-zeroes", "remove-duplicates-from-sorted-array", "binary-search"],
  code: `
def move_zeroes(a):
    write = 0
    # invariant: a[0..write-1] are the non-zero values seen so far, in order
    for read in range(len(a)):
        if a[read] != 0:
            a[write], a[read] = a[read], a[write]
            write += 1
    return a

print(move_zeroes([0, 1, 0, 3, 12]))   # [1, 3, 12, 0, 0]` }, [
  { t: "A promise the loop keeps", k: "Idea", x: "An **invariant** is a statement that is true every time the loop returns to its top. Here: everything left of `write` is non-zero and final.", hl: [3], n: ["key", "If you can state the invariant, you can write the loop. If you cannot, you are guessing."], s: { t: "arr", a: [0, 1, 0, 3, 12], p: { write: 0, read: 0 }, say: "nothing is final yet · true" } },
  { t: "Start", k: "Check 1", x: "Before the first turn `write` is 0, so the region left of it is empty. An empty region trivially contains only non-zero values. The promise holds.", hl: [2], s: { t: "arr", a: [0, 1, 0, 3, 12], p: { write: 0, read: 1 }, hi: [1], say: "read finds 1" } },
  { t: "Keep", k: "Check 2", x: "When `read` finds a non-zero value, swap it to `write` and move `write` on. The region grows by one non-zero value, in order. A zero changes nothing. Either way the promise still holds.", hl: [5, 6, 7], s: { t: "arr", a: [1, 0, 0, 3, 12], ok: [0], p: { write: 1, read: 3 }, hi: [3], say: "a[0..0] final · next: 3" } },
  { t: "End", k: "Check 3", x: "When `read` has passed the last index, every non-zero value has been moved into the region. What is left to the right can only be zeroes. The promise plus \"the loop is over\" gives the answer.", hl: [4, 8], s: { t: "arr", a: [1, 3, 12, 0, 0], ok: [0, 1, 2], dim: [3, 4], p: { write: 3 }, say: "done" } },
  { t: "Invariants settle boundaries", k: "Recap", x: "Binary search with the range `[lo, hi]`, both ends included: the invariant is \"the target, if present, is inside\". The range is empty only when `lo > hi`, so the loop is `while lo <= hi`, and a rejected `mid` is excluded with `mid + 1` or `mid − 1`. No memorising.", s: { t: "arr", a: [1, 3, 5, 7, 9], win: [3, 4], dim: [0, 1, 2], p: { lo: 3, hi: 4 }, tag: "find 7", say: "target still inside [lo, hi]" } },
]);
G("algo", "Foundations", "brute-force-first", "Brute force to optimal", "Start with the obvious slow solution, find the repeated work, remove it.", { mins: 7, level: "Beginner",
  learn: ["Why the slow solution is the right first step", "Spotting repeated work in nested loops", "The standard moves: hash, sort, prefix, window, memo", "Checking fast against slow"],
  q: [["What do you look for in a brute-force solution?", "Work that is repeated: an inner loop that searches, re-adds or rebuilds something."], ["An inner loop looks for `target − x`. Which move removes it?", "A set or dict of the values seen so far."], ["Why say the brute force out loud in an interview?", "It shows you understand the problem, gives a baseline complexity, and buys time to think."]],
  pr: ["two-sum", "contains-duplicate", "longest-substring-without-repeating-characters", "maximum-subarray"],
  code: `
def pair_slow(nums, target):          # O(n²): every pair
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]

def pair_fast(nums, target):          # O(n): remember what was seen
    seen = {}
    for j, v in enumerate(nums):
        if target - v in seen:
            return [seen[target - v], j]
        seen[v] = j

nums = [8, 3, 11, 5, 7]
print(pair_slow(nums, 12), pair_fast(nums, 12))   # [3, 4] [3, 4]` }, [
  { t: "The obvious answer", k: "Brute force", x: "Which two numbers add up to 12? Try every pair. It is correct, easy to write, and O(n²).", hl: [1, 2, 3, 4, 5], s: { t: "arr", a: [8, 3, 11, 5, 7], p: { i: 0, j: 1 }, hi: [0, 1], say: "8 + 3 = 11 · no" }, st: [["Pairs", "n(n − 1)/2 = 10"], ["Time", "O(n²)", "bad"]] },
  { t: "Find the repeated work", k: "Diagnose", x: "For each `i`, the inner loop scans the rest of the list asking one question: **is `12 − nums[i]` here?** The same list is searched again and again.", hl: [3, 4], n: ["key", "Optimising means finding what the slow version does more than once."], s: { t: "arr", a: [8, 3, 11, 5, 7], p: { i: 3 }, hi: [3], bad: [4], say: "looking for 7 by scanning" } },
  { t: "Remove it", k: "Improve", x: "A dict answers \"have I seen this value, and where?\" in O(1). Walk once; for each value look up its partner, then store the value.", hl: [7, 8, 9, 10, 11, 12], s: [{ t: "arr", a: [8, 3, 11, 5, 7], p: { j: 4 }, ok: [3, 4], say: "12 − 7 = 5 · seen at index 3" }, { t: "hash", b: [["8→0"], ["3→1", "11→2"], ["5→3"], []], hi: [2] }], st: [["Time", "O(n)", "ok"], ["Space", "O(n)"]] },
  { t: "The standard moves", k: "Toolkit", x: "Ask these of any slow solution, in order.", s: { t: "grid", g: [["searching a list repeatedly", "set / dict"], ["order would help", "sort, then pointers"], ["re-adding a range", "prefix sums"], ["neighbouring ranges overlap", "sliding window"], ["same sub-problem again", "memoise (DP)"], ["only the best so far matters", "one variable or a heap"]], cl: ["repeated work", "move"] } },
  { t: "Keep the slow one", k: "Recap", x: "The brute force is simple enough to trust. Run both versions on many small random inputs: any disagreement points at a bug in the fast one.", n: ["say", "\"Brute force is O(n²). The inner loop is a search, so a hash map should bring it to O(n).\""], s: { t: "bars", a: [10, 5], labs: ["every pair", "one pass"], ok: [1], bad: [0], lab: "steps for 5 items" } },
]);
G("algo", "Foundations", "strings-immutable", "Strings and immutability", "A string is a read-only array of characters: what that makes cheap, and what it makes expensive.", { mins: 6, level: "Beginner",
  learn: ["Indexing and slicing", "Why a string cannot be changed in place", "The O(n²) trap of += in a loop", "Characters as numbers with ord and chr"],
  q: [["Why is `s += ch` in a loop potentially O(n²)?", "Each `+=` builds a new string by copying the old one."], ["How do you edit characters in place?", "Convert to a list with `list(s)`, edit, then `\"\".join(...)`."], ["How do you map 'a'..'z' to 0..25?", "`ord(ch) - ord('a')`."]],
  pr: ["valid-anagram", "reverse-string", "valid-palindrome", "is-subsequence"],
  code: `
s = "planet"
print(s[0], s[-1], s[1:4], s[::-1])   # p t lan tenalp

chars = list(s)                       # strings cannot change: use a list
chars[0] = "P"
print("".join(chars))                 # Planet

parts = []
for word in ["a", "b", "c"]:
    parts.append(word.upper())        # collect ...
print("-".join(parts))                # A-B-C

counts = [0] * 26
for ch in "banana":
    counts[ord(ch) - ord("a")] += 1
print(counts[:3], chr(ord("a") + 1))  # [3, 1, 0] b` }, [
  { t: "An array of characters", k: "Idea", x: "A string is stored like a list: characters side by side, numbered from 0. Indexing is O(1). Negative indexes count from the end.", hl: [1, 2], s: { t: "arr", a: ["p", "l", "a", "n", "e", "t"], hi: [0, 5], p: { "0": 0, "-1": 5 } } },
  { t: "Slices copy", k: "Slicing", x: "`s[1:4]` starts at 1 and stops before 4. It builds a **new** string, so it costs O(length). Slicing inside a loop can quietly turn O(n) into O(n²).", hl: [2], s: { t: "arr", a: ["p", "l", "a", "n", "e", "t"], win: [1, 3], say: "s[1:4] = lan" } },
  { t: "Read-only", k: "Immutable", x: "`s[0] = \"P\"` is an error. To change characters, turn the string into a list, edit the list, and join it back.", hl: [4, 5, 6], n: ["watch", "Every \"modification\" of a string really creates a new one."], s: [{ t: "arr", a: ["p", "l", "a", "n", "e", "t"], bad: [0], lab: "string · cannot change" }, { t: "arr", a: ["P", "l", "a", "n", "e", "t"], ok: [0], lab: "list · can change" }] },
  { t: "The += trap", k: "Cost", x: "Appending one character at a time with `+=` copies everything built so far: 1 + 2 + 3 + … + n copies, which is O(n²). Collect pieces in a list and call `join` once: O(n).", hl: [8, 9, 10, 11], s: { t: "bars", a: [1, 2, 3, 4, 5, 6], bad: [5], lab: "characters copied by each +=", say: "total 21 for 6 characters" }, st: [["+= in a loop", "O(n²)", "bad"], ["list + join", "O(n)", "ok"]] },
  { t: "Characters are numbers", k: "Recap", x: "`ord(\"a\")` is 97 and the letters follow in order, so `ord(ch) − ord(\"a\")` is 0 for a, 1 for b … 25 for z. A list of 26 counters replaces a dict for lowercase text, and is O(1) space.", hl: [13, 14, 15, 16], s: { t: "grid", g: [["a", "b", "c", "…", "n"], [3, 1, 0, "…", 2]], rl: ["letter", "count"], lab: "banana", c: { "1,0": "ok", "1,4": "ok" } } },
]);
