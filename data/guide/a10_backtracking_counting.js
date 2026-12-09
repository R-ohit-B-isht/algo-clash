G("algo", "Backtracking", "combinations", "Combinations", "Choose k of n when order does not matter: only ever look forward.", { mins: 6, level: "Intermediate",
  learn: ["Combination versus permutation", "The start index that prevents reordered repeats", "Pruning when too few items remain", "itertools.combinations"],
  q: [["Why pass `start` to the next call?", "So each combination is built in increasing order only; `[2, 1]` is never produced after `[1, 2]`."], ["How many combinations of 4 items taken 2 at a time?", "4! / (2! × 2!) = 6."]],
  pr: ["combinations", "subsets", "letter-combinations-of-a-phone-number"],
  code: `
from itertools import combinations

def combine(n, k):
    out, path = [], []
    def go(start):
        if len(path) == k:
            out.append(path[:])
            return
        need = k - len(path)
        for v in range(start, n - need + 2):   # stop when too few remain
            path.append(v)                     # choose
            go(v + 1)                          # explore: only larger values
            path.pop()                         # un-choose
    go(1)
    return out

print(combine(4, 2))                                # [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]
print(len(list(combinations(range(4), 2))))         # 6` }, [
  { t: "Order does not matter", k: "Problem", x: "Pick 2 of `{1, 2, 3, 4}`. `[1, 2]` and `[2, 1]` are the **same** choice, so there are 6 answers, not 12.", s: { t: "grid", g: [["1 2", "1 3", "1 4"], ["2 3", "2 4", "3 4"]], lab: "the 6 combinations" }, st: [["Permutations", "12"], ["Combinations", "6", "ok"]] },
  { t: "Only look forward", k: "Idea", x: "After choosing a value, the next choice must be **larger**. Pass `start = v + 1` down. Every combination then appears exactly once, in increasing order.", hl: [5, 11, 12, 13], n: ["key", "Permutations use a \"used\" set. Combinations use a start index."], s: { t: "tree", n: [["r", "·", null], ["1", "1", "r"], ["2", "2", "r"], ["3", "3", "r"], ["12", "2", "1"], ["13", "3", "1"], ["14", "4", "1"], ["23", "3", "2"], ["24", "4", "2"], ["34", "4", "3"]], ok: ["12", "13", "14", "23", "24", "34"] } },
  { t: "Choose, explore, un-choose", k: "Loop", x: "Append the value, recurse, pop it. The pop restores `path` so the next loop turn starts from the same state.", hl: [10, 11, 12, 13], s: { t: "tree", n: [["r", "·", null], ["1", "1", "r"], ["2", "2", "r"], ["3", "3", "r"], ["12", "2", "1"], ["13", "3", "1"], ["14", "4", "1"], ["23", "3", "2"], ["24", "4", "2"], ["34", "4", "3"]], hi: ["1", "13"], eh: [["r", "1"], ["1", "13"]], dim: ["2", "3", "23", "24", "34"], say: "path = [1, 3]" } },
  { t: "Prune", k: "Speed", x: "Starting a branch at 4 when two more values are needed is pointless: not enough numbers remain. The loop bound `n − need + 2` skips those branches.", hl: [9, 10], st: [["Answers", "C(n, k)"], ["Time", "O(k · C(n, k))"]], s: { t: "tree", n: [["r", "·", null], ["1", "1", "r"], ["2", "2", "r"], ["3", "3", "r"], ["4", "4", "r"]], bad: ["4"], say: "4 alone can never reach 2 items" } },
]);
G("algo", "Backtracking", "combination-sum", "Combination sum", "Reach a target by choosing numbers: with reuse, without reuse, and when order counts.", { mins: 7, level: "Intermediate",
  learn: ["Reuse allowed: recurse with the same index", "Use once: recurse with index + 1", "Sorting to stop early", "Order counts: that is a DP, not this"],
  q: [["One character decides reuse versus use-once. Which?", "The index passed down: `i` allows the same item again, `i + 1` does not."], ["`[2, 2, 3]` and `[3, 2, 2]` counted separately?", "Then it is counting ordered sequences: use DP over the target (combination sum IV), not a start index."]],
  pr: ["combination-sum", "combination-sum-ii", "combination-sum-iv", "target-sum"],
  code: `
def combination_sum(cands, target):
    cands.sort()
    out, path = [], []
    def go(start, left):
        if left == 0:
            out.append(path[:])
            return
        for i in range(start, len(cands)):
            if cands[i] > left:
                break                      # sorted: nothing later fits
            path.append(cands[i])
            go(i, left - cands[i])         # i, not i + 1: reuse allowed
            path.pop()
    go(0, target)
    return out

print(combination_sum([2, 3, 6, 7], 7))   # [[2, 2, 3], [7]]` }, [
  { t: "Hit the target", k: "Problem", x: "Which sets of numbers from `[2, 3, 6, 7]` add up to 7, if each may be used any number of times? Order does not matter.", s: { t: "arr", a: [2, 3, 6, 7], tag: "target 7", say: "2+2+3 and 7" } },
  { t: "Carry what is left", k: "State", x: "Pass down the **remaining amount** and the **start index**. Remaining 0 is a hit. A candidate larger than the remainder ends the loop, because the list is sorted.", hl: [4, 5, 6, 7, 8, 9, 10], s: { t: "tree", n: [["r", "7", null], ["a", "5", "r"], ["b", "4", "r"], ["c", "1", "r"], ["d", "0", "r"], ["aa", "3", "a"], ["ab", "2", "a"], ["aaa", "1", "aa"], ["aab", "0", "aa"]], ok: ["d", "aab"], bad: ["c", "aaa", "ab"], lab: "numbers show what is left", say: "−2, −3, −6, −7" } },
  { t: "Reuse or not", k: "Variant", x: "Recursing with `i` lets the same number be taken again. Recursing with `i + 1` uses each item once. If the input has duplicates and each may be used once, also skip equal neighbours on the same level.", hl: [12], n: ["key", "go(i, …) = unlimited use. go(i + 1, …) = use once."], s: { t: "grid", g: [["go(i, …)", "unlimited"], ["go(i + 1, …)", "once each"], ["skip a[i] == a[i−1]", "no repeated sets"]], cl: ["code", "meaning"], c: { "0,0": "hi" } } },
  { t: "Recap", k: "Recap", x: "Listing the combinations is backtracking, exponential in the worst case. Only **counting** them, or asking for the fewest items, is a DP (coin change). When order matters, loop over the target outside and the numbers inside.", s: { t: "arr", a: [2, 2, 3], ok: [0, 1, 2], lab: "one answer", say: "2 + 2 + 3 = 7" } },
]);
G("algo", "Backtracking", "backtracking-duplicates", "Duplicates in the input", "When the input repeats values, skip equal choices on the same level.", { mins: 6, level: "Intermediate",
  learn: ["Why duplicates produce repeated answers", "Sort, then skip a value equal to the previous one on the same level", "Subsets II and combination sum II", "Permutations II with counts"],
  q: [["Why `i > start` and not `i > 0`?", "`i > start` skips repeats among siblings only. Taking the second 2 right after the first, one level deeper, is still allowed."], ["How do you avoid duplicate permutations?", "Recurse over a Counter of values: at each position try each distinct value that still has copies left."]],
  pr: ["subsets-ii", "combination-sum-ii", "permutations-ii"],
  code: `
from collections import Counter

def subsets_with_dup(nums):
    nums.sort()
    out, path = [], []
    def go(start):
        out.append(path[:])
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue                   # same value, same level: skip
            path.append(nums[i])
            go(i + 1)
            path.pop()
    go(0)
    return out

def permute_unique(nums):
    out, path, left = [], [], Counter(nums)
    def go():
        if len(path) == len(nums):
            out.append(path[:])
            return
        for v in left:                     # each distinct value once per position
            if left[v]:
                left[v] -= 1; path.append(v)
                go()
                left[v] += 1; path.pop()
    go()
    return out

print(subsets_with_dup([1, 2, 2]))   # [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]
print(permute_unique([1, 1, 2]))     # [[1, 1, 2], [1, 2, 1], [2, 1, 1]]` }, [
  { t: "Repeated answers", k: "Problem", x: "Subsets of `[1, 2, 2]`: the plain algorithm treats the two 2s as different items and outputs `[1, 2]` twice and `[2]` twice. 8 results, only 6 distinct.", s: { t: "arr", a: [1, 2, 2], bad: [1, 2], say: "two 2s look different to the code" }, st: [["Produced", "8", "bad"], ["Distinct", "6", "ok"]] },
  { t: "Same level, same value: skip", k: "Rule", x: "Sort so equal values sit together. Inside one loop (one level of the tree), if this value equals the previous one tried, skip it: that branch would rebuild what the previous branch already built.", hl: [3, 8, 9, 10], n: ["key", "`i > start and nums[i] == nums[i−1]`: skip siblings, keep children."], s: { t: "tree", n: [["r", "[]", null], ["1", "1", "r"], ["2a", "2", "r"], ["2b", "2", "r"], ["12a", "2", "1"], ["12b", "2", "1"], ["22", "2", "2a"], ["122", "2", "12a"]], bad: ["2b", "12b"], ok: ["1", "2a", "12a", "22", "122"], say: "red branches skipped" } },
  { t: "Deeper is still allowed", k: "Detail", x: "`[2, 2]` is a valid subset: the second 2 is taken **below** the first, where it is the first choice of its own level (`i == start`). Only its use as a sibling is blocked.", hl: [11, 12], s: { t: "tree", n: [["r", "[]", null], ["2a", "2", "r"], ["22", "2", "2a"]], ok: ["2a", "22"], eh: [["r", "2a"], ["2a", "22"]], say: "[2, 2] kept" } },
  { t: "Permutations with repeats", k: "Variant", x: "For permutations, count the values and at each position try each **distinct** value that has copies left. `[1, 1, 2]` gives 3 arrangements instead of 6.", hl: [17, 18, 19, 20, 21, 22, 23, 24, 25, 26], st: [["With repeats", "n! / (c₁! · c₂! …)"]], s: { t: "grid", g: [["1 1 2"], ["1 2 1"], ["2 1 1"]], lab: "3! / 2! = 3" } },
]);
G("algo", "Backtracking", "generate-parentheses", "Generate parentheses", "Build only valid strings by never making an illegal move.", { mins: 5, level: "Intermediate",
  learn: ["Two rules that keep every prefix valid", "Pruning by construction instead of filtering", "The count is a Catalan number"],
  q: [["What are the two rules?", "Add `(` while fewer than n are open in total; add `)` only while closes < opens."], ["How many valid strings for n pairs?", "The nth Catalan number: 1, 2, 5, 14, 42 …"]],
  pr: ["generate-parentheses", "valid-parentheses", "valid-parenthesis-string"],
  code: `
def generate(n):
    out = []
    def go(s, opened, closed):
        if len(s) == 2 * n:
            out.append(s)
            return
        if opened < n:
            go(s + "(", opened + 1, closed)
        if closed < opened:
            go(s + ")", opened, closed + 1)
    go("", 0, 0)
    return out

print(generate(3))   # ['((()))', '(()())', '(())()', '()(())', '()()()']` }, [
  { t: "All valid bracket strings", k: "Problem", x: "List every well-formed string of 3 pairs. Generating all 64 strings of length 6 and filtering wastes almost all the work: only 5 are valid.", st: [["All strings", "2⁶ = 64", "bad"], ["Valid", "5", "ok"]], s: { t: "grid", g: [["((()))"], ["(()())"], ["(())()"], ["()(())"], ["()()()"]] } },
  { t: "Never step off the path", k: "Rules", x: "Track how many `(` and `)` have been placed. Open one if any remain. Close one only if something is open. Every string built this way is valid, so nothing is thrown away.", hl: [7, 8, 9, 10], n: ["key", "Constrain the choices so that invalid states are never created."], s: { t: "tree", n: [["r", "\"\"", null], ["a", "(", "r"], ["b", "((", "a"], ["c", "()", "a"], ["d", "(((", "b"], ["e", "(()", "b"], ["f", "()(", "c"]], hi: ["a", "c"], say: "\")\" first is never tried" } },
  { t: "Recap", k: "Recap", x: "The same \"count what is open\" state checks validity in O(n) and handles wildcard brackets by tracking a range of possible open counts. The number of results grows as the Catalan numbers.", s: { t: "bars", a: [1, 2, 5, 14, 42], lab: "valid strings for n = 1 … 5" } },
]);
G("algo", "Backtracking", "palindrome-partitioning", "Cutting a string", "Try every position for the next cut, keep the piece only if it is valid.", { mins: 6, level: "Intermediate",
  learn: ["Choices are cut positions, not items", "Palindrome partitioning", "The same loop for IP addresses and word break", "Memoising when only a count or minimum is needed"],
  q: [["What is the choice at each step?", "Where the current piece ends: every end index after `start`."], ["Only the minimum number of cuts is asked. Still backtracking?", "No: use DP over the start index, since the answer for a suffix does not depend on how you got there."]],
  pr: ["palindrome-partitioning", "restore-ip-addresses", "word-break-ii", "palindrome-partitioning-ii"],
  code: `
def partition(s):
    out, path = [], []
    def go(start):
        if start == len(s):
            out.append(path[:])
            return
        for end in range(start + 1, len(s) + 1):
            piece = s[start:end]
            if piece == piece[::-1]:       # only valid pieces go deeper
                path.append(piece)
                go(end)
                path.pop()
    go(0)
    return out

print(partition("aab"))   # [['a', 'a', 'b'], ['aa', 'b']]` }, [
  { t: "Split into valid pieces", k: "Problem", x: "Cut `aab` so that every piece is a palindrome. The decisions are not \"which item\" but \"**where does the next piece end**\".", s: { t: "arr", a: ["a", "a", "b"], say: "a | a | b   or   aa | b" } },
  { t: "Loop over the end of the piece", k: "Loop", x: "From `start`, try every `end`. If `s[start:end]` is a palindrome, take it and continue from `end`. Reaching the end of the string means a complete split.", hl: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], s: { t: "tree", n: [["r", "aab", null], ["a", "a", "r"], ["aa", "aa", "r"], ["aab", "aab", "r"], ["a2", "a", "a"], ["ab", "ab", "a"], ["b1", "b", "a2"], ["b2", "b", "aa"]], ok: ["b1", "b2"], bad: ["aab", "ab"], say: "red pieces are not palindromes" } },
  { t: "One skeleton, many problems", k: "Recap", x: "**IP addresses**: pieces are 1–3 digits, ≤ 255, no leading zero, exactly four pieces. **Word break II**: pieces must be dictionary words. **Decode ways**: pieces are 1–26. When the question asks for a count or a minimum, memoise on `start` and it becomes DP.", st: [["Worst case", "O(n · 2ⁿ)"]], s: { t: "grid", g: [["palindrome", "piece == reversed"], ["IP address", "0–255, 4 pieces"], ["word break", "piece in dictionary"]], cl: ["problem", "valid piece"] } },
]);
G("algo", "Backtracking", "word-search", "Word search on a grid", "Depth-first search that marks its own path and un-marks it on the way back.", { mins: 6, level: "Intermediate",
  learn: ["Starting from every cell", "Marking a cell as in-use for the current path only", "Restoring it when backing out", "Why this differs from flood fill"],
  q: [["Why must the mark be removed when returning?", "The cell is blocked only for the current path. Another path may need it."], ["Many words to find at once?", "Put the words in a trie and walk the grid and the trie together, so shared prefixes are searched once."]],
  pr: ["word-search", "word-search-ii"],
  code: `
def exist(board, word):
    R, C = len(board), len(board[0])
    def go(r, c, k):
        if k == len(word):
            return True
        if not (0 <= r < R and 0 <= c < C) or board[r][c] != word[k]:
            return False
        board[r][c] = "#"                  # in use on this path
        found = (go(r + 1, c, k + 1) or go(r - 1, c, k + 1) or
                 go(r, c + 1, k + 1) or go(r, c - 1, k + 1))
        board[r][c] = word[k]              # restore
        return found
    return any(go(r, c, 0) for r in range(R) for c in range(C))

b = [list("ABCE"), list("SFCS"), list("ADEE")]
print(exist(b, "ABCCED"), exist(b, "ABCB"))   # True False` }, [
  { t: "Trace a word", k: "Problem", x: "Does `ABCCED` appear as a path of adjacent cells, using each cell at most once?", s: { t: "grid", g: [["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], c: { "0,0": "ok", "0,1": "ok", "0,2": "ok", "1,2": "ok", "2,2": "ok", "2,1": "ok" }, say: "A B C C E D" } },
  { t: "Mark, explore, restore", k: "Path", x: "Match the current letter, mark the cell so the path cannot reuse it, try the four neighbours for the next letter, then **put the letter back** before returning.", hl: [8, 9, 10, 11, 12], n: ["key", "Flood fill marks for ever. Backtracking marks for the current path only."], s: { t: "grid", g: [["#", "#", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], c: { "0,0": "hi", "0,1": "hi", "0,2": "ok" }, say: "A, B in use · next C" } },
  { t: "Why restoring matters", k: "Detail", x: "`ABCB` fails correctly: the B is in use when the path would need it again. But once that attempt is over, B must be free for other starting points and paths.", st: [["Time", "O(R · C · 3^L)"], ["Extra space", "O(L)"]], s: { t: "grid", g: [["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], c: { "0,1": "bad", "0,2": "hi" }, say: "ABC → B already used" } },
]);
G("algo", "Backtracking", "sudoku", "Sudoku solver", "Constraint search: fill an empty cell, check the rules in O(1), undo on a dead end.", { mins: 7, level: "Advanced",
  learn: ["Sets for each row, column and box", "Place, recurse, remove", "Returning True to stop at the first solution", "Choosing the most constrained cell first"],
  q: [["Which box does cell (r, c) belong to?", "`(r // 3) * 3 + c // 3`."], ["What makes the search much faster?", "Always fill the empty cell with the fewest legal digits next."]],
  pr: ["valid-sudoku", "sudoku-solver"],
  code: `
def solve(board):
    rows = [set() for _ in range(9)]; cols = [set() for _ in range(9)]; boxes = [set() for _ in range(9)]
    empty = []
    for r in range(9):
        for c in range(9):
            d = board[r][c]
            if d == ".":
                empty.append((r, c))
            else:
                rows[r].add(d); cols[c].add(d); boxes[r // 3 * 3 + c // 3].add(d)
    def go(k):
        if k == len(empty):
            return True
        r, c = empty[k]
        b = r // 3 * 3 + c // 3
        for d in "123456789":
            if d not in rows[r] and d not in cols[c] and d not in boxes[b]:
                board[r][c] = d; rows[r].add(d); cols[c].add(d); boxes[b].add(d)
                if go(k + 1):
                    return True
                board[r][c] = "."; rows[r].remove(d); cols[c].remove(d); boxes[b].remove(d)
        return False
    return go(0)

grid = ["53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"]
board = [list(row) for row in grid]
print(solve(board), "".join(board[0]))   # True 534678912` }, [
  { t: "Rules as sets", k: "Setup", x: "A digit may appear once per row, column and 3 × 3 box. Keep a set of used digits for each of the 27 units, so \"is 5 legal here?\" is three O(1) lookups.", hl: [2, 3, 4, 5, 6, 7, 8, 9, 10], s: { t: "grid", g: [[5, 3, "·"], [6, "·", "·"], ["·", 9, 8]], c: { "0,2": "hi" }, lab: "top-left box", say: "box has 3 5 6 8 9" } },
  { t: "Try, go deeper, undo", k: "Search", x: "For the next empty cell try each legal digit: place it, update three sets, recurse. If the recursion fails, remove the digit from the cell and the sets and try the next.", hl: [16, 17, 18, 19, 20, 21], s: { t: "grid", g: [[5, 3, 1], [6, "·", "·"], ["·", 9, 8]], c: { "0,2": "ok" }, say: "try 1 · row and column allow it" } },
  { t: "Dead end", k: "Backtrack", x: "If a later cell has no legal digit, the function returns False up the chain until some earlier cell has another digit to try. Returning True stops everything at the first complete grid.", hl: [12, 13, 19, 20, 22], n: ["key", "Return a boolean from the recursion when one solution is enough."], s: { t: "grid", g: [[5, 3, 4], [6, 7, 2], [1, 9, 8]], c: { "0,2": "ok", "1,1": "ok", "1,2": "ok", "2,0": "ok" }, lab: "the solved box" } },
]);
G("algo", "Counting & Math", "counting-rules", "Counting: permutations and combinations", "How many ways, without listing them: multiply, divide by repeats, choose.", { mins: 8, level: "Beginner",
  learn: ["The product rule", "Factorial and arrangements of n items", "nPr: ordered choices of r from n", "nCr: unordered choices, and why you divide by r!", "Repeated items and Python's math module"],
  q: [["Five people, a president and a deputy: how many ways?", "Order matters: 5 × 4 = 20 (5P2)."], ["Five people, a committee of two?", "Order does not matter: 20 / 2 = 10 (5C2)."], ["Arrangements of the letters of LEVEL?", "5! / (2! × 2!) = 30: divide by the repeats of L and of E."]],
  pr: ["permutations", "combinations", "subsets", "permutation-sequence", "unique-paths"],
  code: `
from math import factorial, perm, comb

print(factorial(4))        # 24   arrangements of 4 items
print(perm(5, 2))          # 20   ordered picks of 2 from 5
print(comb(5, 2))          # 10   unordered picks of 2 from 5
print(2 ** 4)              # 16   subsets of 4 items
print(factorial(5) // (factorial(2) * factorial(2)))   # 30   LEVEL
print(comb(4, 2))          # 6    paths in a 3 x 3 grid: 2 downs among 4 moves` }, [
  { t: "Multiply independent choices", k: "Product rule", x: "3 shirts and 2 trousers make 3 × 2 = 6 outfits. Whenever a task is a sequence of choices, multiply the number of options at each step.", s: { t: "tree", n: [["r", "·", null], ["a", "A", "r"], ["b", "B", "r"], ["c", "C", "r"], ["a1", "1", "a"], ["a2", "2", "a"], ["b1", "1", "b"], ["b2", "2", "b"], ["c1", "1", "c"], ["c2", "2", "c"]], ok: ["a1", "a2", "b1", "b2", "c1", "c2"] }, st: [["3 × 2", "6", "ok"]] },
  { t: "Arranging everything: n!", k: "Factorial", x: "Line up 4 books: 4 choices for the first place, 3 for the next, then 2, then 1. `4! = 24`. This is the number of **permutations** of n distinct items.", hl: [3], s: { t: "grid", g: [[4, 3, 2, 1]], cl: ["1st", "2nd", "3rd", "4th"], rl: ["options"], say: "4 × 3 × 2 × 1 = 24" } },
  { t: "Ordered picks: nPr", k: "Permutations", x: "Fill only r places from n items: stop the product early. President and deputy from 5 people: 5 × 4 = 20. In general `n! / (n − r)!`.", hl: [4], s: { t: "grid", g: [[5, 4]], cl: ["president", "deputy"], rl: ["options"], say: "5P2 = 20" } },
  { t: "Unordered picks: nCr", k: "Combinations", x: "A committee of two has no order: Ann-Bo and Bo-Ann are the same committee. Each committee was counted `r!` times among the ordered picks, so divide: 20 / 2 = 10. `nCr = n! / (r! (n − r)!)`.", hl: [5], n: ["key", "Order matters → permutation. Order does not matter → combination = permutation ÷ r!."], s: { t: "grid", g: [["AB", "BA"], ["AC", "CA"], ["BC", "CB"]], c: { "0,1": "bad", "1,1": "bad", "2,1": "bad" }, lab: "each pair counted twice" }, st: [["5P2", "20"], ["5C2", "10", "ok"]] },
  { t: "Subsets and repeats", k: "More rules", x: "**Subsets**: each item is in or out, so 2ⁿ. **Repeated items**: divide by the factorial of each repeat count (LEVEL: 5! / 2! 2! = 30). **Grid paths**: R downs and C rights in any order is `comb(R + C, R)`.", hl: [6, 7, 8], s: { t: "grid", g: [["arrange n", "n!"], ["ordered r of n", "n! / (n−r)!"], ["choose r of n", "n! / (r! (n−r)!)"], ["subsets", "2ⁿ"], ["with repeats", "n! / (c₁! c₂! …)"]], cl: ["question", "count"] } },
  { t: "Count versus list", k: "Recap", x: "If the question says **how many**, use a formula or DP. If it says **list them all**, use backtracking, and the formula tells you the output size, which is a lower bound on the running time.", s: { t: "bars", a: [1, 2, 6, 24, 120], lab: "n! for n = 1 … 5", say: "10! is 3.6 million · 13! passes 6 billion" } },
]);
G("algo", "Counting & Math", "pascal-triangle", "Pascal's triangle and nCr mod p", "Every nCr from two above it, and how to compute huge ones under a modulus.", { mins: 7, level: "Intermediate",
  learn: ["C(n, r) = C(n−1, r−1) + C(n−1, r)", "Building the table row by row", "Why answers are asked modulo 1,000,000,007", "Factorial tables and modular inverse"],
  q: [["Why does the rule C(n, r) = C(n−1, r−1) + C(n−1, r) hold?", "Either the last item is chosen (pick r − 1 from the rest) or it is not (pick r from the rest)."], ["Why can't you divide under a modulus?", "Division is not defined on remainders. Multiply by the modular inverse instead: `pow(x, p − 2, p)` for a prime p."]],
  pr: ["pascals-triangle", "pascals-triangle-ii", "unique-paths"],
  code: `
def pascal(n):
    rows = [[1]]
    for _ in range(n - 1):
        prev = rows[-1]
        rows.append([1] + [prev[i] + prev[i + 1] for i in range(len(prev) - 1)] + [1])
    return rows

MOD = 1_000_000_007
N = 1000
fact = [1] * (N + 1)
for i in range(1, N + 1):
    fact[i] = fact[i - 1] * i % MOD
inv = [1] * (N + 1)
inv[N] = pow(fact[N], MOD - 2, MOD)              # Fermat: x^(p-2) is 1/x mod p
for i in range(N, 0, -1):
    inv[i - 1] = inv[i] * i % MOD

def ncr(n, r):
    if r < 0 or r > n:
        return 0
    return fact[n] * inv[r] % MOD * inv[n - r] % MOD

print(pascal(5)[4])          # [1, 4, 6, 4, 1]
print(ncr(5, 2), ncr(1000, 500))   # 10 159835829` }, [
  { t: "Each number is the sum of two above", k: "Rule", x: "Row n, position r holds C(n, r). To choose r of n items, the last item is either **in** (choose r − 1 of the others) or **out** (choose r of the others).", hl: [1, 2, 3, 4, 5, 6], n: ["key", "C(n, r) = C(n−1, r−1) + C(n−1, r)."], s: { t: "grid", g: [[1, "", "", "", ""], [1, 1, "", "", ""], [1, 2, 1, "", ""], [1, 3, 3, 1, ""], [1, 4, 6, 4, 1]], rl: ["n=0", "n=1", "n=2", "n=3", "n=4"], c: { "3,1": "hi", "3,2": "hi", "4,2": "ok" }, say: "3 + 3 = 6" } },
  { t: "It is a DP table", k: "DP", x: "Building rows costs O(n²) and uses only additions, so it never overflows early and works with any modulus. It is also the grid-paths table turned 45°.", st: [["Build", "O(n²)"], ["Lookup", "O(1)", "ok"]], s: { t: "bars", a: [1, 4, 6, 4, 1], lab: "row 4", ok: [2], say: "sum = 2⁴ = 16" } },
  { t: "Huge answers", k: "Modulo", x: "C(1000, 500) has 300 digits. Problems ask for the answer **mod 1,000,000,007**. Sums and products can be reduced as you go, but the formula has a division.", hl: [8, 9, 10, 11, 12], s: { t: "grid", g: [["(a + b) % m", "ok"], ["(a × b) % m", "ok"], ["(a / b) % m", "not allowed"]], c: { "2,1": "bad" } } },
  { t: "Divide by multiplying", k: "Inverse", x: "For a prime p, `pow(x, p − 2, p)` is the number that undoes multiplying by x. Precompute factorials and inverse factorials once; then every nCr is three multiplications.", hl: [13, 14, 15, 16, 18, 19, 20, 21], st: [["Precompute", "O(N)"], ["Each nCr", "O(1)", "ok"]], s: { t: "grid", g: [["fact[n]", "inv[r]", "inv[n−r]"]], lab: "nCr = product of these three, mod p", c: { "0,0": "ok", "0,1": "hi", "0,2": "hi" } } },
]);
G("algo", "Counting & Math", "stars-bars", "Stars and bars, inclusion-exclusion", "Two counting tools for \"share items between groups\" and \"at least one of these conditions\".", { mins: 7, level: "Advanced",
  learn: ["Sharing identical items: choose where the dividers go", "The formula C(n + k − 1, k − 1)", "Inclusion-exclusion for overlapping conditions", "Counting the complement"],
  q: [["Ways to share 5 identical sweets among 3 children?", "C(5 + 3 − 1, 3 − 1) = C(7, 2) = 21."], ["Numbers from 1 to 100 divisible by 2 or 3?", "50 + 33 − 16 = 67: subtract those divisible by 6, which were counted twice."]],
  pr: ["unique-paths", "ugly-number"],
  code: `
from math import comb

def share(n, k):                     # n identical items into k groups, empty allowed
    return comb(n + k - 1, k - 1)

def share_nonempty(n, k):            # every group gets at least one
    return comb(n - 1, k - 1)

def divisible_by_any(n, a, b):
    from math import lcm
    return n // a + n // b - n // lcm(a, b)

print(share(5, 3), share_nonempty(5, 3))   # 21 6
print(divisible_by_any(100, 2, 3))         # 67
print(sum(1 for x in range(6) for y in range(6) if 0 <= 5 - x - y))   # 21` }, [
  { t: "Sharing identical items", k: "Problem", x: "How many ways can 5 identical sweets go to 3 children? Equivalently: how many solutions has `x + y + z = 5` with non-negative whole numbers?", s: { t: "arr", a: ["★", "★", "|", "★", "|", "★", "★"], hi: [2, 4], say: "2 + 1 + 2" } },
  { t: "Stars and bars", k: "Idea", x: "Draw the sweets as 5 stars and separate the children with 2 bars. Every arrangement of those 7 symbols is one way to share. Choosing which 2 of the 7 places hold bars gives C(7, 2) = 21.", hl: [3, 4], n: ["key", "n items into k groups: C(n + k − 1, k − 1). Each group non-empty: C(n − 1, k − 1)."], s: { t: "arr", a: ["|", "★", "★", "★", "★", "★", "|"], hi: [0, 6], say: "0 + 5 + 0 is allowed" }, st: [["C(7, 2)", "21", "ok"]] },
  { t: "Overlapping conditions", k: "Inclusion-exclusion", x: "How many numbers up to 100 are divisible by 2 **or** 3? Adding 50 and 33 counts multiples of 6 twice. Subtract them once: 50 + 33 − 16 = 67.", hl: [9, 10, 11], n: ["key", "|A or B| = |A| + |B| − |A and B|. With three sets: add singles, subtract pairs, add the triple."], s: { t: "grid", g: [[50, 33, 16, 67]], cl: ["÷ 2", "÷ 3", "÷ 6", "either"], c: { "0,2": "bad", "0,3": "ok" } } },
  { t: "Count the opposite", k: "Recap", x: "\"At least one\" is often easier as **total − none**. Strings of length 3 over a, b, c with at least one a: 27 − 8 = 19. Check any formula against a brute-force loop on small numbers, as the last line of the code does.", hl: [15], s: { t: "grid", g: [[27, 8, 19]], cl: ["all", "no a", "at least one a"], c: { "0,2": "ok" } } },
]);
G("algo", "Counting & Math", "catalan", "Catalan numbers", "One sequence that counts bracket strings, tree shapes, and paths that never cross a line.", { mins: 6, level: "Advanced",
  learn: ["The sequence 1, 1, 2, 5, 14, 42", "The split recurrence", "What it counts", "The closed form with nCr"],
  q: [["Why does the recurrence multiply left and right counts?", "For each choice of root, any left shape can pair with any right shape: independent choices multiply."], ["Closed form?", "`comb(2n, n) // (n + 1)`."]],
  pr: ["unique-binary-search-trees", "unique-binary-search-trees-ii", "generate-parentheses"],
  code: `
from math import comb

def catalan_dp(n):
    c = [1] + [0] * n
    for size in range(1, n + 1):
        for left in range(size):               # nodes on the left of the root
            c[size] += c[left] * c[size - 1 - left]
    return c

print(catalan_dp(5))                               # [1, 1, 2, 5, 14, 42]
print([comb(2 * n, n) // (n + 1) for n in range(6)])   # [1, 1, 2, 5, 14, 42]` }, [
  { t: "How many tree shapes?", k: "Problem", x: "How many different binary search trees hold the keys 1, 2, 3? Five. For 4 keys, 14. The counts follow the **Catalan numbers**.", s: { t: "bars", a: [1, 1, 2, 5, 14, 42], lab: "C₀ … C₅", hi: [3] } },
  { t: "Split at the root", k: "Recurrence", x: "Pick the root. If `left` keys are smaller, the left subtree has C(left) shapes and the right has C(size − 1 − left). Multiply, and add over every root.", hl: [4, 5, 6, 7], n: ["key", "Cₙ = Σ Cᵢ · Cₙ₋₁₋ᵢ: split into two independent smaller problems."], s: [{ t: "tree", n: [["2", 2, null], ["1", 1, "2"], ["3", 3, "2"]], hi: ["2"], lab: "root 2: 1 × 1" }, { t: "grid", g: [[2, 1, 2]], cl: ["root 1", "root 2", "root 3"], rl: ["shapes"], say: "2 + 1 + 2 = 5" }] },
  { t: "The same count everywhere", k: "Uses", x: "Cₙ also counts: valid strings of n bracket pairs, ways to fully bracket n + 1 factors, ways to cut a polygon with n + 2 sides into triangles, and monotonic grid paths that stay below the diagonal.", hl: [10], s: { t: "grid", g: [["bracket strings, n pairs"], ["BST shapes, n keys"], ["triangulations, n + 2 sides"], ["paths under the diagonal"]], lab: "all equal Cₙ" } },
]);
G("algo", "Counting & Math", "gcd-lcm", "GCD and LCM", "Euclid's algorithm: the oldest algorithm still in daily use.", { mins: 5, level: "Beginner",
  learn: ["gcd(a, b) = gcd(b, a mod b)", "Why it finishes in O(log n) steps", "LCM from GCD", "Where it shows up in interview problems"],
  q: [["lcm(4, 6)?", "4 × 6 / gcd(4, 6) = 24 / 2 = 12."], ["Why is Euclid fast?", "After two steps the larger number has at least halved."]],
  pr: ["happy-number", "plus-one"],
  code: `
from math import gcd, lcm

def my_gcd(a, b):
    while b:
        a, b = b, a % b
    return a

print(my_gcd(48, 18), gcd(48, 18), lcm(4, 6))   # 6 6 12

from fractions import Fraction
print(Fraction(18, 48))                         # 3/8` }, [
  { t: "Largest common divisor", k: "Problem", x: "The greatest common divisor of 48 and 18 is the largest number that divides both. Listing all divisors is slow for big numbers.", s: { t: "bars", a: [48, 18], lab: "a, b" } },
  { t: "Replace the pair by a smaller one", k: "Euclid", x: "Anything that divides both a and b also divides `a mod b`. So `gcd(a, b) = gcd(b, a % b)`. Repeat until the remainder is 0.", hl: [3, 4, 5, 6], n: ["key", "gcd(48, 18) → gcd(18, 12) → gcd(12, 6) → gcd(6, 0) = 6."], s: { t: "grid", g: [[48, 18], [18, 12], [12, 6], [6, 0]], cl: ["a", "b"], c: { "3,0": "ok" } }, st: [["Steps", "O(log min(a, b))", "ok"]] },
  { t: "LCM and uses", k: "Recap", x: "`lcm(a, b) = a × b / gcd(a, b)`. Uses: reducing fractions, slopes of lines as (dy/g, dx/g) for \"max points on a line\", when two cycles line up again, and grouping numbers by common factors.", hl: [8, 10, 11], s: { t: "grid", g: [[4, 6, 2, 12]], cl: ["a", "b", "gcd", "lcm"], c: { "0,3": "ok" } } },
]);
G("algo", "Counting & Math", "sieve", "Primes and the sieve", "Test one number in O(√n); find all primes up to n by crossing out multiples.", { mins: 6, level: "Intermediate",
  learn: ["Trial division up to the square root", "Sieve of Eratosthenes", "Starting each crossing-out at p²", "Factorising with smallest prime factors"],
  q: [["Why test divisors only up to √n?", "If n = a × b, one of a and b is at most √n."], ["Why start crossing out at p × p?", "Smaller multiples of p have a smaller prime factor and were already crossed out."]],
  pr: ["count-primes", "ugly-number"],
  code: `
def is_prime(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True

def sieve(n):                        # primes below n
    ok = [True] * n
    ok[0:2] = [False, False]
    p = 2
    while p * p < n:
        if ok[p]:
            for m in range(p * p, n, p):
                ok[m] = False
        p += 1
    return [i for i, v in enumerate(ok) if v]

print(is_prime(97), sieve(30))   # True [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]` }, [
  { t: "One number", k: "Test", x: "To test whether n is prime, try dividing by 2, 3, 4 … but only up to √n. Divisors come in pairs, and the smaller of each pair is at most √n.", hl: [1, 2, 3, 4, 5, 6, 7, 8, 9], st: [["Time", "O(√n)"]], s: { t: "arr", a: [2, 3, 4, 5, 6, 7, 8, 9], ok: [0, 1, 2, 3, 4, 5, 6, 7], lab: "divisors to try for 97", say: "none divide · prime" } },
  { t: "All primes up to n", k: "Sieve", x: "Testing each number separately repeats work. Instead write down 2..n, and for each number still standing, **cross out its multiples**. What remains is prime.", hl: [11, 12, 13, 14, 15, 16, 17, 18, 19], s: { t: "grid", g: [[2, 3, 4, 5, 6, 7], [8, 9, 10, 11, 12, 13], [14, 15, 16, 17, 18, 19]], c: { "0,0": "ok", "0,2": "bad", "0,4": "bad", "1,0": "bad", "1,2": "bad", "1,4": "bad", "2,0": "bad", "2,2": "bad", "2,4": "bad" }, say: "multiples of 2 crossed out" } },
  { t: "Start at p²", k: "Detail", x: "For p = 3, the multiple 6 was already removed by 2. The first new one is 9 = 3 × 3. And once p² exceeds n nothing is left to remove.", hl: [15, 17], st: [["Time", "O(n log log n)", "ok"], ["Space", "O(n)"]], s: { t: "grid", g: [[2, 3, 4, 5, 6, 7], [8, 9, 10, 11, 12, 13], [14, 15, 16, 17, 18, 19]], c: { "0,0": "ok", "0,1": "ok", "0,3": "ok", "0,5": "ok", "1,3": "ok", "1,5": "ok", "2,3": "ok", "2,5": "ok", "1,1": "bad", "2,1": "bad" }, say: "3 removes 9 and 15" } },
  { t: "Recap", k: "Recap", x: "Store the **smallest prime factor** of each number in the sieve instead of True/False, and any number below n factorises in O(log n) by dividing repeatedly. That turns \"group numbers that share a factor\" into union-find on primes.", s: { t: "arr", a: [2, 3, 5, 7, 11, 13, 17, 19], ok: [0, 1, 2, 3, 4, 5, 6, 7], lab: "primes below 20" } },
]);
G("algo", "Counting & Math", "fast-power", "Fast power and modular arithmetic", "Raise to a huge power in O(log n) by squaring, and keep numbers small with a modulus.", { mins: 6, level: "Intermediate",
  learn: ["Squaring halves the exponent", "Reading the exponent bit by bit", "Reducing mod m after every step", "Python's three-argument pow and the inverse"],
  q: [["How many multiplications for x¹⁰⁰⁰?", "About 2 × log₂(1000) ≈ 20, not 999."], ["How do you compute a / b mod a prime p?", "`a * pow(b, p - 2, p) % p`, or `pow(b, -1, p)` in Python 3.8+."]],
  pr: ["powx-n", "sqrtx"],
  code: `
def power(x, n, m):
    result = 1
    x %= m
    while n:
        if n & 1:                    # this bit of the exponent is set
            result = result * x % m
        x = x * x % m                # square for the next bit
        n >>= 1
    return result

M = 1_000_000_007
print(power(3, 13, M), pow(3, 13, M))     # 1594323 1594323
print(pow(2, 10 ** 18, M))                # 719476260
print(6 * pow(3, -1, M) % M)              # 2` }, [
  { t: "Too many multiplications", k: "Problem", x: "x¹³ by repeated multiplication takes 12 steps; x to the power 10¹⁸ would never finish. Use `x¹³ = x⁸ · x⁴ · x¹` instead.", s: { t: "grid", g: [[1, 1, 0, 1]], cl: ["8", "4", "2", "1"], rl: ["13 in binary"], c: { "0,0": "ok", "0,1": "ok", "0,3": "ok" }, say: "13 = 8 + 4 + 1" } },
  { t: "Square and pick", k: "Loop", x: "Keep squaring x to get x¹, x², x⁴, x⁸. Whenever the current bit of the exponent is 1, multiply the result by the current power.", hl: [4, 5, 6, 7, 8], n: ["key", "One squaring per bit of the exponent: O(log n)."], s: { t: "grid", g: [["3", "9", "81", "6561"], ["yes", "no", "yes", "yes"]], cl: ["x¹", "x²", "x⁴", "x⁸"], rl: ["value", "use?"], c: { "1,0": "ok", "1,2": "ok", "1,3": "ok" }, say: "3 × 81 × 6561 = 1594323" }, st: [["Multiplications", "≈ 2 log₂ n", "ok"]] },
  { t: "Keep it small", k: "Modulo", x: "Reduce after every multiplication: `(a × b) % m = ((a % m) × (b % m)) % m`. Python's `pow(x, n, m)` does exactly this, and `pow(x, -1, m)` gives the modular inverse.", hl: [3, 6, 7, 12, 13, 14], s: { t: "grid", g: [["add", "(a + b) % m"], ["subtract", "(a − b) % m"], ["multiply", "(a × b) % m"], ["divide", "a × pow(b, −1, m) % m"]], c: { "3,1": "hi" } } },
]);
G("algo", "Counting & Math", "random-sampling", "Shuffling and sampling", "Fair randomness: a uniform shuffle, a sample from a stream, and weighted picks.", { mins: 6, level: "Intermediate",
  learn: ["Fisher-Yates shuffle", "The common biased shuffle", "Reservoir sampling for streams of unknown length", "Weighted choice with prefix sums and binary search"],
  q: [["Why is swapping with a random index from the whole list biased?", "It produces nⁿ equally likely outcomes, which cannot divide evenly among n! orders."], ["In reservoir sampling, with what chance does item number i replace the kept one?", "1 / i (for a sample of one)."]],
  pr: ["random-pick-with-weight", "insert-delete-getrandom-o1", "shuffle-the-array"],
  code: `
import random
from bisect import bisect_right
from itertools import accumulate

def shuffle(a):
    for i in range(len(a) - 1, 0, -1):
        j = random.randint(0, i)           # only from the unshuffled part
        a[i], a[j] = a[j], a[i]
    return a

def reservoir(stream):
    keep = None
    for i, item in enumerate(stream, 1):
        if random.randrange(i) == 0:       # chance 1 / i
            keep = item
    return keep

def weighted_pick(weights):
    pre = list(accumulate(weights))
    return bisect_right(pre, random.random() * pre[-1])

random.seed(1)
print(sorted(shuffle([1, 2, 3, 4])))       # [1, 2, 3, 4]
print(reservoir(iter("abcde")) in "abcde") # True
print(weighted_pick([1, 3, 6]) in (0, 1, 2))   # True` }, [
  { t: "A fair shuffle", k: "Fisher-Yates", x: "Walk from the end. Swap the current slot with a random slot **at or before it**. Each of the n! orders is equally likely.", hl: [5, 6, 7, 8, 9], n: ["warn", "Picking j from the whole list every time looks similar but is biased."], s: { t: "arr", a: [1, 4, 3, 2], ok: [3], hi: [1], p: { i: 3, j: 1 }, say: "swap slot 3 with a random slot 0..3" }, st: [["Time", "O(n)", "ok"]] },
  { t: "Sampling a stream", k: "Reservoir", x: "Pick one item uniformly from a stream whose length you do not know. Keep the first. Replace it with the i-th item with probability 1/i. Every item ends up kept with probability 1/n.", hl: [11, 12, 13, 14, 15, 16], s: { t: "grid", g: [["1", "1/2", "1/3", "1/4"]], cl: ["item 1", "item 2", "item 3", "item 4"], rl: ["replace chance"], say: "final chance for each: 1/4" }, st: [["Memory", "O(1)", "ok"]] },
  { t: "Weighted picks", k: "Weights", x: "Weights 1, 3, 6: build prefix sums 1, 4, 10. Draw a random number in [0, 10) and binary search for the first prefix above it. Index 2 owns 6 of the 10 units.", hl: [18, 19, 20], s: { t: "bars", a: [1, 3, 6], lab: "weights", ok: [2], say: "prefix: 1, 4, 10" }, st: [["Each pick", "O(log n)", "ok"]] },
]);
