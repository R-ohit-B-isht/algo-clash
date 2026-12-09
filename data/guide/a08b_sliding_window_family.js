/* Sliding window family: six shapes and one trap, each worked by hand and then in code. */
G("algo", "Arrays & Strings", "window-shapes", "Sliding window: six shapes, one trap", "One idea, a stretch that slides, in the six forms interviews use, and the case where it gives a wrong answer.", { mins: 10, level: "Core",
  learn: ["The clues that say \"window\"", "Why sliding is O(n) and re-scanning is O(n·k)", "Fixed size, longest, shortest: three ways to move the left edge", "What the window has to remember in each shape", "The trap: negative numbers"],
  q: [["A string has 10,000 letters and you need the best stretch of 100. How many letter visits does re-scanning every stretch cost, and how many does sliding cost?", "About 9,901 × 100 ≈ 990,000 against about 10,000: each letter enters once and leaves once."], ["\"Longest stretch that satisfies a rule\": when do you move the left edge?", "Only when the window breaks the rule. Shrink until it is legal again, then measure."], ["\"Shortest stretch that satisfies a rule\": when do you move the left edge?", "While the window still satisfies the rule. Each legal window is a candidate, so record it and then try a shorter one."], ["Why does the inner `while` not make it O(n²)?", "`left` only moves forward and never past `right`, so across the whole run it moves at most n times."], ["The numbers can be negative and you need a sum. Can you shrink a window?", "No. Shrinking assumes that removing an item lowers the sum. Use prefix sums with a dictionary."]],
  pr: ["maximum-average-subarray-i", "longest-substring-without-repeating-characters", "minimum-size-subarray-sum", "longest-repeating-character-replacement", "minimum-window-substring", "best-time-to-buy-and-sell-stock"],
  code: `
def longest_window(items, legal):
    """Shape for 'longest stretch that satisfies a rule'."""
    state = {}                               # what the window remembers
    left = best = 0
    for right, x in enumerate(items):
        state[x] = state.get(x, 0) + 1       # 1. the new item enters
        while not legal(state):              # 2. broken? shrink from the left
            state[items[left]] -= 1
            if state[items[left]] == 0:
                del state[items[left]]
            left += 1
        best = max(best, right - left + 1)   # 3. legal again: measure
    return best

# longest stretch with at most 2 different letters
print(longest_window("eceba", lambda st: len(st) <= 2))     # 3  ("ece")
print(longest_window("aabbcc", lambda st: len(st) <= 2))    # 4  ("aabb")` }, [
  { t: "The clue", k: "Recognise", x: "The question asks about a **contiguous stretch** of a list or string: the longest, the shortest, the best of size `k`, or how many. \"Substring\" and \"subarray\" are the words to look for. If the items may be skipped (\"subsequence\"), it is not a window problem.", n: ["key", "Contiguous + best/longest/shortest = try a window first."], s: { t: "arr", a: ["e", "c", "e", "b", "a"], win: [0, 2], p: { left: 0, right: 2 }, say: "a window is a stretch between two indexes" } },
  { t: "Why slide", k: "Idea", x: "Checking every stretch from scratch repeats work: two neighbouring stretches share almost all their items. Sliding keeps a small **summary** of the window (a sum, a set, some counts). When the window moves, one item enters and one leaves, and only the summary is updated.", s: { t: "arr", a: [2, 1, 5, 1, 3, 2], win: [1, 3], ok: [3], bad: [0], say: "5 stays · 2 leaves · 1 enters" }, st: [["Re-scan", "O(n·k)", "bad"], ["Slide", "O(n)", "ok"]] },
  { t: "Shape 1: fixed size", k: "Shapes", x: "The size `k` is given. Both edges move together: add the item that enters on the right, subtract the one that leaves on the left. Nothing to decide. Example: largest sum of any 3 neighbours.", s: { t: "arr", a: [2, 1, 5, 1, 3, 2], win: [2, 4], ok: [2, 3, 4], say: "5 + 1 + 3 = 9 · best of size 3" } },
  { t: "Shapes 2 and 4: longest legal", k: "Shapes", x: "The size is not given; a **rule** is. Grow on the right every step. When the rule breaks, move the left edge until it holds again, then measure. *Longest without a repeated letter* (the rule: no letter twice) and *longest with at most k changes* (the rule: letters that are not the most common one ≤ k) both have this shape.", hl: [5, 6, 7, 11], s: { t: "arr", a: ["p", "w", "w", "k", "e", "w"], win: [2, 4], ok: [2, 3, 4], dim: [0, 1], say: "\"wke\" · no repeats · length 3" } },
  { t: "Shapes 3 and 5: shortest legal", k: "Shapes", x: "Now the rule is something the window must **reach** (a sum of at least 7, or containing all required letters). Grow until it is reached. Then shrink **while it still holds**, recording each window, because every one of them is a candidate for shortest.", n: ["warn", "Longest: shrink while the rule is broken, measure after. Shortest: measure inside the loop, shrink while the rule holds. Mixing them up is the most common bug."], s: { t: "arr", a: [2, 3, 1, 2, 4, 3], win: [4, 5], ok: [4, 5], say: "4 + 3 = 7 ≥ 7 · length 2" } },
  { t: "Shape 6: only the left end matters", k: "Shapes", x: "*Best day to buy and sell* looks different but is the same idea worn down to one number. The window is \"buy day … today\". All it needs to remember about its left part is the **lowest price so far**, so there is no left pointer at all.", s: { t: "bars", a: [7, 1, 5, 3, 6, 4], ok: [1, 4], lab: "prices", say: "buy at 1 · sell at 6 · profit 5" } },
  { t: "Why it is O(n)", k: "Cost", x: "There is a loop inside a loop, but count the moves, not the nesting. `right` moves forward n times. `left` only moves forward and never passes `right`, so it also moves at most n times in total. Each item enters once and leaves at most once.", hl: [5, 7, 11], s: { t: "grid", g: [["right", "n moves"], ["left", "≤ n moves"], ["total", "≤ 2n"]], c: { "2,1": "ok" }, say: "two pointers, both only move forward" }, st: [["Time", "O(n)", "ok"], ["Space", "O(distinct items)", "ok"]] },
  { t: "The trap", k: "Trap", x: "Shrinking is only safe when the window behaves **predictably**: adding an item never makes it \"less\" and removing one never makes it \"more\". Sums of non-negative numbers behave that way. With a negative number in the list, removing an item can raise the sum, and a window that stopped shrinking may have stopped too early.", n: ["warn", "Sum question + numbers may be negative → prefix sums with a dictionary, not a window."], s: { t: "arr", a: [5, -4, 3, 2, 4], win: [2, 4], ok: [2, 3, 4], bad: [1], say: "the window answers 5 · the true shortest is 3" } },
  { t: "Six shapes in one table", k: "Recap", x: "For each new problem, fill in three blanks: what the window remembers, when the left edge moves, and when you measure.", n: ["say", "\"It asks for a contiguous stretch, so I will slide a window. The window keeps …, I shrink when …, and each index enters and leaves once, so it is O(n).\""], s: { t: "grid", g: [["fixed k", "a sum", "every step", "every step"], ["no repeats", "last seen index", "on a repeat", "after shrinking"], ["sum ≥ target", "a sum", "while sum ≥ target", "inside the loop"], ["k changes", "counts + top count", "size − top > k", "after shrinking"], ["min window", "letters still needed", "while nothing is needed", "inside the loop"], ["stock", "lowest price so far", "new low", "every step"]], cl: ["shape", "remembers", "left moves", "measure"], rl: ["1", "2", "3", "4", "5", "6"], say: "three blanks per problem" } },
]);

G("algo", "Arrays & Strings", "window-fixed-k", "Worked: best window of size k", "Largest sum of k neighbours: add the one that enters, subtract the one that leaves.", { mins: 6, level: "Core",
  learn: ["Building the first window", "The one-line slide", "Which index leaves when index r enters", "Tracing every window by hand", "Other questions with the same shape"],
  q: [["Index `r` enters a window of size `k`. Which index leaves?", "`r - k`. The window after the step is `r-k+1 .. r`, which is k items."], ["How many windows of size 3 does a list of 6 have?", "`n - k + 1 = 4`."], ["Trace `[2, 1, 5, 1, 3, 2]` with k = 3.", "8, then 8 + 1 − 2 = 7, then 7 + 3 − 1 = 9, then 9 + 2 − 5 = 6. Best is 9."], ["Why start `best` at the first window and not at 0?", "All the numbers may be negative, and then every window sum is below 0."], ["What changes for \"largest average of k\"?", "Nothing in the loop. Divide the best sum by k at the end."]],
  pr: ["maximum-average-subarray-i", "maximum-number-of-vowels-in-a-substring-of-given-length", "permutation-in-string", "find-all-anagrams-in-a-string"],
  code: `
def max_sum_k(nums, k):
    window = sum(nums[:k])               # the first window
    best = window
    for r in range(k, len(nums)):
        window += nums[r] - nums[r - k]  # one enters, one leaves
        best = max(best, window)
    return best

print(max_sum_k([2, 1, 5, 1, 3, 2], 3))  # 9
print(max_sum_k([-4, -2, -7], 2))        # -6` }, [
  { t: "The question", k: "Problem", x: "Given a list and a size `k`, find the largest sum of `k` items that sit next to each other. Here `[2, 1, 5, 1, 3, 2]` with `k = 3`.", s: { t: "arr", a: [2, 1, 5, 1, 3, 2], say: "best 3 neighbours?" } },
  { t: "By hand, the slow way", k: "Brute force", x: "Add up each group of three: 2+1+5 = 8, 1+5+1 = 7, 5+1+3 = 9, 1+3+2 = 6. That is 4 groups × 3 additions. Notice that each group shares two numbers with the one before it.", s: { t: "grid", g: [["2 + 1 + 5", 8], ["1 + 5 + 1", 7], ["5 + 1 + 3", 9], ["1 + 3 + 2", 6]], cl: ["window", "sum"], rl: ["0..2", "1..3", "2..4", "3..5"], c: { "2,1": "ok" }, say: "the 5 is added three times" }, st: [["Cost", "O(n·k)", "bad"]] },
  { t: "First window", k: "Start", x: "Add the first `k` items once. This is the only time a full window is summed.", hl: [2, 3], s: { t: "arr", a: [2, 1, 5, 1, 3, 2], win: [0, 2], say: "window = 8 · best = 8" }, st: [["window", "8"], ["best", "8"]] },
  { t: "Slide one step", k: "Slide", x: "Index 3 enters, index 0 leaves: `8 + 1 − 2 = 7`. The item that leaves is always at `r − k`.", n: ["key", "`window += nums[r] - nums[r - k]` is the whole pattern."], hl: [4, 5], s: { t: "arr", a: [2, 1, 5, 1, 3, 2], win: [1, 3], ok: [3], bad: [0], p: { "r-k": 0, r: 3 }, say: "8 + 1 − 2 = 7" }, st: [["window", "7"], ["best", "8"]] },
  { t: "Finish the trace", k: "Trace", x: "Index 4 enters, 1 leaves: 7 + 3 − 1 = 9, a new best. Index 5 enters, 2 leaves: 9 + 2 − 5 = 6. The loop ends and the answer is 9.", hl: [4, 5, 6, 7], s: { t: "grid", g: [[3, 1, 2, 7, 8], [4, 3, 1, 9, 9], [5, 2, 5, 6, 9]], cl: ["r", "enters", "leaves", "window", "best"], rl: ["1", "2", "3"], c: { "1,3": "ok", "1,4": "ok" }, say: "each step is one add and one subtract" }, st: [["Answer", "9", "ok"]] },
  { t: "Recap", k: "Recap", x: "Sum the first window, then slide: add the entering item, subtract the leaving one, compare. The same loop answers \"largest average of k\", \"most vowels in k letters\", and, with letter counts in place of a sum, \"does any stretch of this string use exactly these letters\".", n: ["say", "\"The size is fixed, so I keep a running sum and update it in O(1) per step: O(n) time, O(1) space.\""], s: { t: "arr", a: [2, 1, 5, 1, 3, 2], win: [2, 4], ok: [2, 3, 4], say: "5 + 1 + 3 = 9" }, st: [["Time", "O(n)", "ok"], ["Space", "O(1)", "ok"]] },
]);

G("algo", "Arrays & Strings", "window-no-repeats", "Worked: longest substring without repeats", "Grow right; when a letter repeats, jump the left edge past its earlier copy.", { mins: 8, level: "Core",
  learn: ["The rule the window keeps: no letter twice", "Remembering where each letter was last seen", "Jumping the left edge in one move", "Why the `>= left` check is needed", "Tracing two examples by hand"],
  q: [["Trace `\"pwwkew\"`.", "p (1), pw (2), second w: left jumps to 2, w (1), wk (2), wke (3), third w: left jumps to 3, kew (3). Answer 3."], ["In `\"abba\"`, the last `a` was seen at index 0 but `left` is 2. What happens?", "Nothing: that `a` is outside the window. Without the `last[ch] >= left` check, `left` would jump back to 1 and the window would wrongly include both b's."], ["Why `left = last[ch] + 1` and not `left += 1`?", "Everything up to and including the earlier copy has to go. Jumping does it in one step; stepping one at a time with a set also works and is still O(n)."], ["What is the space cost?", "One entry per different character: O(min(n, alphabet size))."], ["What does it return for an empty string?", "0. The loop never runs."]],
  pr: ["longest-substring-without-repeating-characters", "contains-duplicate-ii", "fruit-into-baskets", "max-consecutive-ones-iii"],
  code: `
def longest_no_repeat(s):
    last = {}                            # letter -> index where it was last seen
    left = best = 0
    for r, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1          # jump past the earlier copy
        last[ch] = r
        best = max(best, r - left + 1)
    return best

print(longest_no_repeat("pwwkew"))    # 3
print(longest_no_repeat("abba"))      # 2
print(longest_no_repeat("abcabcbb"))  # 3` }, [
  { t: "The question", k: "Problem", x: "Find the length of the longest stretch of a string in which no letter appears twice. In `\"pwwkew\"` the answer is 3 (`\"wke\"` or `\"kew\"`). `\"pwke\"` does not count: its letters are not next to each other.", s: { t: "arr", a: ["p", "w", "w", "k", "e", "w"], win: [2, 4], ok: [2, 3, 4], say: "\"wke\" · length 3" } },
  { t: "The rule and the memory", k: "Idea", x: "The window must stay free of repeats. To know at once whether the entering letter is already inside, remember **the index where each letter was last seen**.", n: ["key", "Longest-legal shape: grow every step, fix the window when it breaks, then measure."], hl: [2, 3], s: [{ t: "arr", a: ["p", "w", "w", "k", "e", "w"], win: [0, 1], p: { left: 0, r: 1 }, say: "\"pw\" · length 2" }, { t: "grid", g: [["p", "w"], [0, 1]], rl: ["letter", "last seen"] }] },
  { t: "A repeat arrives", k: "Shrink", x: "At index 2 the letter is `w`, last seen at index 1, which is inside the window. Every window that contains both is illegal, so the left edge jumps to just past the earlier copy: `left = 1 + 1 = 2`.", hl: [5, 6], s: [{ t: "arr", a: ["p", "w", "w", "k", "e", "w"], win: [2, 2], bad: [1], dim: [0], p: { left: 2, r: 2 }, say: "w repeats · left jumps to 2" }, { t: "grid", g: [["p", "w"], [0, 2]], rl: ["letter", "last seen"], c: { "1,1": "hi" } }] },
  { t: "Finish the trace", k: "Trace", x: "`k` and `e` are new: the window grows to `\"wke\"`, length 3. At index 5 `w` was last seen at 2, inside the window, so `left` jumps to 3 and the window is `\"kew\"`, still length 3.", hl: [4, 5, 6, 7, 8], s: { t: "grid", g: [["p", 0, "p", 1], ["w", 0, "pw", 2], ["w", 2, "w", 2], ["k", 2, "wk", 2], ["e", 2, "wke", 3], ["w", 3, "kew", 3]], cl: ["letter", "left", "window", "best"], rl: ["0", "1", "2", "3", "4", "5"], c: { "2,1": "bad", "5,1": "bad", "4,3": "ok" }, say: "left only ever moves forward" }, st: [["Answer", "3", "ok"]] },
  { t: "The stale entry", k: "Edge case", x: "In `\"abba\"`, at the last `a` the dictionary says `a` was at index 0. But `left` is already 2, so that copy is **outside** the window and is not a repeat. Without `last[ch] >= left`, `left` would move backwards to 1 and the window `\"bba\"` would be counted.", n: ["warn", "The dictionary remembers letters that have left the window. Always check the remembered index against `left`."], hl: [5], s: { t: "arr", a: ["a", "b", "b", "a"], win: [2, 3], ok: [2, 3], dim: [0, 1], p: { left: 2, r: 3 }, say: "a at index 0 is outside · ignore it" }, st: [["Answer", "2", "ok"]] },
  { t: "Recap", k: "Recap", x: "Remember the last index of each letter. For each new letter: if its earlier copy is inside the window, jump `left` past it; record the letter; measure. One pass, and `left` never moves back.", n: ["say", "\"I keep a window with no repeats and a dictionary of last positions. On a repeat I move the left edge past the previous copy. O(n) time, O(alphabet) space.\""], s: { t: "arr", a: ["p", "w", "w", "k", "e", "w"], win: [3, 5], ok: [3, 4, 5], say: "\"kew\" · length 3" }, st: [["Time", "O(n)", "ok"], ["Space", "O(alphabet)", "ok"]] },
]);

G("algo", "Arrays & Strings", "window-shortest-sum", "Worked: shortest subarray with sum ≥ target", "Grow until the sum is reached, then shrink while it still holds.", { mins: 8, level: "Core",
  learn: ["The shortest-legal shape", "Why you measure inside the shrinking loop", "Tracing the sum and both edges", "Why it only works for positive numbers", "Returning 0 when nothing reaches the target"],
  q: [["Trace `target = 7`, `[2, 3, 1, 2, 4, 3]`.", "Sum reaches 8 at index 3 (length 4); drop 2 → 6. Add 4 → 10 (length 4); drop 3 → 7 (length 3); drop 1 → 6. Add 3 → 9 (length 3); drop 2 → 7 (length 2); drop 4 → 3. Answer 2."], ["Why `while` and not `if`?", "After one item leaves, the sum may still reach the target, and that shorter window is a better candidate. `if` would miss it."], ["Why is the measurement inside the loop?", "Inside the loop the window is known to reach the target. After the loop it no longer does."], ["The list is `[1, 1, 1]` and the target is 10. What is returned?", "0. `best` is never updated, so the function reports that no stretch qualifies."], ["Would it work with negative numbers?", "No. Dropping a negative item raises the sum, so stopping the shrink is no longer safe."]],
  pr: ["minimum-size-subarray-sum", "minimum-window-substring", "shortest-subarray-with-sum-at-least-k"],
  code: `
def min_sub_len(target, nums):
    left = total = 0
    best = float("inf")
    for r, x in enumerate(nums):
        total += x                       # grow
        while total >= target:           # reached: record, then try shorter
            best = min(best, r - left + 1)
            total -= nums[left]
            left += 1
    return 0 if best == float("inf") else best

print(min_sub_len(7, [2, 3, 1, 2, 4, 3]))   # 2
print(min_sub_len(10, [1, 1, 1]))           # 0` }, [
  { t: "The question", k: "Problem", x: "Given positive numbers and a target, find the length of the shortest stretch whose sum is **at least** the target, or 0 if there is none. Here the target is 7 and the list is `[2, 3, 1, 2, 4, 3]`; `[4, 3]` does it in 2.", s: { t: "arr", a: [2, 3, 1, 2, 4, 3], win: [4, 5], ok: [4, 5], say: "4 + 3 = 7 · length 2" } },
  { t: "Grow until reached", k: "Grow", x: "Add items on the right: 2, 5, 6, 8. At index 3 the sum is 8, which reaches 7. The window `0..3` has length 4: the first candidate.", hl: [4, 5], s: { t: "arr", a: [2, 3, 1, 2, 4, 3], win: [0, 3], p: { left: 0, r: 3 }, say: "sum 8 ≥ 7 · length 4" }, st: [["total", "8"], ["best", "4"]] },
  { t: "Shrink while it holds", k: "Shrink", x: "Now try to do better from the left. Record the length, drop `nums[left]`, move `left`. Dropping 2 leaves 6, which no longer reaches 7, so the loop stops and the window grows again.", n: ["key", "Shortest shape: the measurement goes **inside** the `while`, where the window is known to be legal."], hl: [6, 7, 8, 9], s: { t: "arr", a: [2, 3, 1, 2, 4, 3], win: [1, 3], bad: [0], p: { left: 1, r: 3 }, say: "sum 6 < 7 · stop shrinking" }, st: [["total", "6"], ["best", "4"]] },
  { t: "Finish the trace", k: "Trace", x: "Add 4: sum 10. Record 4, drop 3 → 7. Still reaches: record 3, drop 1 → 6. Add 3: sum 9. Record 3, drop 2 → 7. Still reaches: record **2**, drop 4 → 3.", hl: [4, 5, 6, 7, 8, 9], s: { t: "grid", g: [[3, 8, "0..3", 4, "drop 2 → 6"], [4, 10, "1..4", 4, "drop 3 → 7"], [4, 7, "2..4", 3, "drop 1 → 6"], [5, 9, "3..5", 3, "drop 2 → 7"], [5, 7, "4..5", 2, "drop 4 → 3"]], cl: ["r", "total", "window", "best", "then"], rl: ["1", "2", "3", "4", "5"], c: { "4,3": "ok" }, say: "5 legal windows · shortest is 2" }, st: [["Answer", "2", "ok"]] },
  { t: "Why positive numbers matter", k: "Why it works", x: "When every number is positive, dropping an item always lowers the sum and adding one always raises it. So once the sum falls below the target, no shorter window ending at this `r` can reach it, and it is safe to stop shrinking. One negative number breaks that promise.", n: ["warn", "If the numbers may be negative, this code can return a wrong answer. See the lesson on the trap."], s: { t: "bars", a: [2, 3, 1, 2, 4, 3], ok: [4, 5], lab: "all positive", say: "remove → smaller · add → larger" } },
  { t: "Recap", k: "Recap", x: "Grow on the right. While the sum reaches the target: record the length, drop the left item, move `left`. If nothing was recorded, return 0. The same shape finds the shortest stretch that contains a set of letters.", n: ["say", "\"All numbers are positive, so the sum only grows when I extend and only falls when I shrink. Each index enters and leaves once: O(n) time, O(1) space.\""], s: { t: "arr", a: [2, 3, 1, 2, 4, 3], win: [4, 5], ok: [4, 5], say: "length 2" }, st: [["Time", "O(n)", "ok"], ["Space", "O(1)", "ok"]] },
]);

G("algo", "Arrays & Strings", "window-k-changes", "Worked: longest repeat after k changes", "You may change k letters. The window is legal while the letters that are not the most common one number at most k.", { mins: 9, level: "Intermediate",
  learn: ["Turning \"k changes\" into a rule about counts", "window size − most common count = changes needed", "Tracing counts, the top count and both edges", "Why the top count is never lowered", "Why `if` is enough here"],
  q: [["A window is `\"AABAB\"`. How many changes make it one repeated letter?", "Keep the most common letter (A, 3 of them) and change the rest: 5 − 3 = 2."], ["Trace `\"AABABBA\"` with k = 1.", "Windows grow to `AABA` (length 4, 1 change). Adding the next B needs 2 changes, so the left edge moves one step each time from then on. The size never drops below 4: answer 4."], ["`top` is not lowered when a letter leaves. Why is the answer still right?", "The answer only improves when some letter's count beats the old `top`. A stale `top` can only keep the window at its current size; it cannot make it longer than a real legal window that was seen before."], ["Why `if` and not `while`?", "The window grew by one and is at most one too big, so one step from the left restores the size. The window never needs to get smaller than the best seen so far."], ["What does it cost?", "O(n) time. The counts hold at most 26 letters: O(1) space."]],
  pr: ["longest-repeating-character-replacement", "max-consecutive-ones-iii", "fruit-into-baskets"],
  code: `
def character_replacement(s, k):
    count = {}
    left = best = top = 0                # top: highest count of one letter seen in a window
    for r, ch in enumerate(s):
        count[ch] = count.get(ch, 0) + 1
        top = max(top, count[ch])
        if (r - left + 1) - top > k:     # more than k letters would need changing
            count[s[left]] -= 1
            left += 1
        best = max(best, r - left + 1)
    return best

print(character_replacement("AABABBA", 1))   # 4
print(character_replacement("ABAB", 2))      # 4` }, [
  { t: "The question", k: "Problem", x: "You may change at most `k` letters of a string to any other letter. What is the longest stretch of one repeated letter you can produce? With `\"AABABBA\"` and `k = 1`: change the B at index 2 to get `\"AAAA\"`, length 4.", s: { t: "arr", a: ["A", "A", "B", "A", "B", "B", "A"], win: [0, 3], ok: [0, 1, 3], hi: [2], say: "change one B → AAAA · length 4" } },
  { t: "Turn it into a rule", k: "Idea", x: "Inside any window, the cheapest way to make all letters equal is to keep the **most common** letter and change the others. So the changes needed are `window size − top count`. The window is legal while that number is at most `k`.", n: ["key", "\"At most k changes\" becomes: size − count of the most common letter ≤ k."], hl: [7], s: { t: "grid", g: [["AABA", 4, 3, 1, "legal"], ["AABAB", 5, 3, 2, "too many"]], cl: ["window", "size", "top", "changes", "k = 1"], rl: ["", ""], c: { "0,4": "ok", "1,4": "bad" }, say: "changes = size − top" } },
  { t: "Grow while legal", k: "Grow", x: "Add letters and keep counts. After `A A B A` the counts are A: 3, B: 1, so `top = 3` and the window needs 4 − 3 = 1 change. Legal, length 4.", hl: [4, 5, 6, 10], s: [{ t: "arr", a: ["A", "A", "B", "A", "B", "B", "A"], win: [0, 3], p: { left: 0, r: 3 }, say: "4 − 3 = 1 ≤ 1 · legal" }, { t: "grid", g: [["A", "B"], [3, 1]], rl: ["letter", "count"], c: { "1,0": "ok" } }], st: [["top", "3"], ["best", "4"]] },
  { t: "One too many", k: "Shrink", x: "The B at index 4 makes the window `AABAB`: size 5, top 3, so 2 changes. That is more than `k`. Remove the leftmost letter (lower its count, move `left`). The size is back to 4.", hl: [7, 8, 9], s: [{ t: "arr", a: ["A", "A", "B", "A", "B", "B", "A"], win: [1, 4], bad: [0], p: { left: 1, r: 4 }, say: "5 − 3 = 2 > 1 · drop the left letter" }, { t: "grid", g: [["A", "B"], [2, 2]], rl: ["letter", "count"] }], st: [["top", "3"], ["best", "4"]] },
  { t: "Finish the trace", k: "Trace", x: "From here every new letter pushes the size to 5 and one letter leaves on the left. No letter's count ever beats 3, so the window slides along at size 4 and the answer stays 4.", hl: [4, 5, 6, 7, 8, 9, 10], s: { t: "grid", g: [["B", "A2 B2", 3, "1..4", 4], ["B", "A1 B3", 3, "2..5", 4], ["A", "A2 B2", 3, "3..6", 4]], cl: ["letter", "counts after", "top", "window", "best"], rl: ["4", "5", "6"], say: "the window never gets smaller" }, st: [["Answer", "4", "ok"]] },
  { t: "The stale top", k: "Why it works", x: "After the A at index 0 leaves, the true highest count is 2, but `top` still says 3. That is deliberate. A longer answer needs a window where some letter appears **more than 3 times**, and when that happens `top` is raised by line 6. Until then the stale value only stops the window from growing, which is correct: nothing better has been found.", n: ["warn", "Recomputing the true maximum each step is also correct (26 letters at most) and is easier to defend if you are unsure."], hl: [6], s: { t: "grid", g: [["A", "B"], [2, 2]], rl: ["letter", "count"], say: "true top is 2 · stored top is 3 · still correct" } },
  { t: "Recap", k: "Recap", x: "Count letters in the window and track the highest count. If `size − top > k`, move the left edge one step. The window's size at the end is the answer, because it only ever grows when a better window exists.", n: ["say", "\"The changes needed are the window size minus the most common letter's count. I keep that at most k while sliding. O(n) time, O(1) space for 26 counts.\""], s: { t: "arr", a: ["A", "A", "B", "A", "B", "B", "A"], win: [0, 3], ok: [0, 1, 2, 3], say: "AAAA · length 4" }, st: [["Time", "O(n)", "ok"], ["Space", "O(1)", "ok"]] },
]);

G("algo", "Arrays & Strings", "window-min-cover", "Worked: minimum window substring", "Shortest stretch of s that contains every letter of t, counting repeats.", { mins: 10, level: "Advanced",
  learn: ["One counter that says what is still needed", "A single number, `missing`, that says whether the window covers t", "Why counts go negative and what that means", "Shrinking while the window still covers", "Tracing ADOBECODEBANC by hand"],
  q: [["What does `need[ch] = -2` mean?", "The window holds two more copies of `ch` than `t` requires. They can leave without breaking the cover."], ["When does `missing` go down?", "Only when the entering letter was still needed (`need[ch] > 0`). Extra copies and letters not in `t` do not change it."], ["When does `missing` go back up while shrinking?", "When the letter that leaves makes its count positive again: the window now lacks a required copy."], ["For `s = \"ADOBECODEBANC\"`, `t = \"ABC\"`, list the covering windows recorded.", "`ADOBEC` (6), then `CODEBA` (6, not shorter), then `BANC` (4). Answer `BANC`."], ["`t = \"AA\"`, `s = \"A\"`. What is returned?", "The empty string: `missing` starts at 2 and only reaches 1."]],
  pr: ["minimum-window-substring", "permutation-in-string", "find-all-anagrams-in-a-string", "minimum-size-subarray-sum"],
  code: `
from collections import Counter

def min_window(s, t):
    need = Counter(t)                    # copies of each letter still needed
    missing = len(t)                     # total letters still needed
    left = 0
    best = (float("inf"), 0, 0)          # (length, start, end)
    for r, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1                 # this copy was needed
        need[ch] -= 1
        while missing == 0:              # covered: record, then try shorter
            if r - left + 1 < best[0]:
                best = (r - left + 1, left, r)
            need[s[left]] += 1
            if need[s[left]] > 0:
                missing += 1             # a required copy just left
            left += 1
    return "" if best[0] == float("inf") else s[best[1]:best[2] + 1]

print(min_window("ADOBECODEBANC", "ABC"))   # BANC
print(repr(min_window("A", "AA")))          # ''` }, [
  { t: "The question", k: "Problem", x: "Find the shortest stretch of `s` that contains every letter of `t`, including repeats (if `t` has two A's, the stretch needs two). For `s = \"ADOBECODEBANC\"` and `t = \"ABC\"` the answer is `\"BANC\"`.", s: { t: "arr", a: ["A", "D", "O", "B", "E", "C", "O", "D", "E", "B", "A", "N", "C"], win: [9, 12], ok: [9, 10, 12], say: "\"BANC\" has A, B and C" } },
  { t: "What the window remembers", k: "Idea", x: "`need[ch]` is how many more copies of `ch` the window still requires. It starts as the letter counts of `t` and goes **down by one for every letter that enters**, needed or not. So it can go negative: −1 means one spare copy. `missing` is the total still required; the window covers `t` exactly when `missing == 0`.", n: ["key", "One integer answers \"is the window legal?\" in O(1). No comparing of two dictionaries each step."], hl: [4, 5], s: { t: "grid", g: [["A", "B", "C"], [1, 1, 1]], rl: ["letter", "need"], say: "missing = 3" } },
  { t: "Grow until covered", k: "Grow", x: "A is needed: `missing` 2. D and O are not in `t`: their counts become −1 and `missing` does not move. B: 1. E: no change. C at index 5: `missing` is 0. The window `ADOBEC` covers `t`.", hl: [8, 9, 10, 11], s: { t: "arr", a: ["A", "D", "O", "B", "E", "C", "O", "D", "E", "B", "A", "N", "C"], win: [0, 5], ok: [0, 3, 5], p: { left: 0, r: 5 }, say: "ADOBEC · missing = 0" }, st: [["missing", "0", "ok"], ["best", "6"]] },
  { t: "Shrink while covered", k: "Shrink", x: "Record length 6. Give the left letter back: `need[A]` goes from 0 to 1, which is positive, so a required copy has left: `missing = 1` and the loop stops with `left = 1`.", hl: [12, 13, 14, 15, 16, 17, 18], s: { t: "arr", a: ["A", "D", "O", "B", "E", "C", "O", "D", "E", "B", "A", "N", "C"], win: [1, 5], bad: [0], p: { left: 1, r: 5 }, say: "A left · missing = 1 · grow again" }, st: [["missing", "1", "bad"], ["best", "6"]] },
  { t: "Spare copies leave for free", k: "Trace", x: "The window grows to the A at index 10 and covers again (`1..10`). Now D, O, B, E leave without breaking anything: D, O and E were never needed, and the B at index 3 is spare because another B sits at index 9 (`need[B]` goes from −1 to 0, not positive). The C at index 5 is required: the window `5..10`, `CODEBA`, length 6, is recorded, then C leaves.", hl: [12, 15, 16, 17, 18], s: { t: "arr", a: ["A", "D", "O", "B", "E", "C", "O", "D", "E", "B", "A", "N", "C"], win: [5, 10], ok: [5, 9, 10], dim: [0, 1, 2, 3, 4], p: { left: 5, r: 10 }, say: "CODEBA · length 6 · not shorter" }, st: [["best", "6"]] },
  { t: "The tight window", k: "Trace", x: "N changes nothing. The C at index 12 covers again (`6..12`). O, D, E leave for free, and at `left = 9` the window is `BANC`, length 4: a new best. Removing B breaks the cover and the string ends.", hl: [12, 13, 14], s: { t: "grid", g: [[5, "0..5", "ADOBEC", 6], [10, "5..10", "CODEBA", 6], [12, "9..12", "BANC", 4]], cl: ["r", "window", "text", "length"], rl: ["1", "2", "3"], c: { "2,2": "ok", "2,3": "ok" }, say: "tightest window per cover" }, st: [["Answer", "BANC", "ok"]] },
  { t: "Recap", k: "Recap", x: "Count what `t` needs. Each entering letter lowers its count, and lowers `missing` only if it was needed. While `missing == 0`: record, return the left letter, raise `missing` if its count turns positive, move `left`. Store the best window as indexes and slice once at the end.", n: ["say", "\"I keep how many copies of each letter are still needed and one total. When the total is zero the window covers t, so I shrink it while that stays true. O(|s| + |t|) time, O(alphabet) space.\""], s: { t: "arr", a: ["A", "D", "O", "B", "E", "C", "O", "D", "E", "B", "A", "N", "C"], win: [9, 12], ok: [9, 10, 11, 12], say: "BANC" }, st: [["Time", "O(|s| + |t|)", "ok"], ["Space", "O(alphabet)", "ok"]] },
]);

G("algo", "Arrays & Strings", "window-stock", "Worked: best time to buy and sell", "One pass: remember the lowest price so far and ask what selling today would earn.", { mins: 6, level: "Core",
  learn: ["Why this is a window with a remembered left end", "Tracking the lowest price so far", "Profit if sold today", "Why the order of the two updates does not create a same-day trade", "Prices that only fall"],
  q: [["Trace `[7, 1, 5, 3, 6, 4]`.", "low 7. Price 1: profit −6, best 0, low 1. Price 5: profit 4. Price 3: 2. Price 6: profit 5, best 5. Price 4: 3. Answer 5."], ["Why not take the smallest and the largest price?", "The buy must come before the sale. In `[7, 1, 5, 3, 6, 4]` the largest price, 7, is before the smallest."], ["What is returned for `[7, 6, 4, 3, 1]`?", "0. Every possible trade loses money, so the best choice is not to trade."], ["Why is one remembered number enough?", "For a sale today, the best purchase is the cheapest earlier day. Nothing else about the past matters."], ["Cost?", "O(n) time, O(1) space."]],
  pr: ["best-time-to-buy-and-sell-stock", "maximum-subarray", "best-time-to-buy-and-sell-stock-ii"],
  code: `
def max_profit(prices):
    low = prices[0]                      # cheapest day so far
    best = 0
    for p in prices[1:]:
        best = max(best, p - low)        # sell today, having bought at the low
        low = min(low, p)
    return best

print(max_profit([7, 1, 5, 3, 6, 4]))    # 5
print(max_profit([7, 6, 4, 3, 1]))       # 0` }, [
  { t: "The question", k: "Problem", x: "`prices[i]` is the price on day `i`. Buy on one day and sell on a **later** day for the largest profit, or return 0 if no trade makes money. For `[7, 1, 5, 3, 6, 4]`: buy at 1, sell at 6, profit 5.", s: { t: "bars", a: [7, 1, 5, 3, 6, 4], ok: [1, 4], lab: "price per day", say: "buy day 1 · sell day 4 · profit 5" } },
  { t: "The slow way", k: "Brute force", x: "Try every buy day with every later sell day: 15 pairs for 6 days, about n²/2 in general. Most of that work is wasted, because for a fixed sell day only one buy day matters: the cheapest one before it.", s: { t: "bars", a: [7, 1, 5, 3, 6, 4], hi: [4], dim: [5], ok: [1], lab: "selling on day 4", say: "the best purchase before day 4 is the lowest: 1" }, st: [["Cost", "O(n²)", "bad"]] },
  { t: "A window with a remembered left", k: "Idea", x: "Think of a window from the buy day to today. As today moves right, the only fact needed about the left part is its **lowest price**. So keep one number, `low`, and for each day ask: what would selling today earn?", n: ["key", "When all you need from the past is one summary number, the left pointer disappears."], hl: [2, 3], s: { t: "bars", a: [7, 1, 5, 3, 6, 4], win: [1, 2], hi: [2], ok: [1], p: { low: 1, today: 2 }, say: "5 − 1 = 4" } },
  { t: "Trace", k: "Trace", x: "Day 1 (price 1): selling would lose 6, best stays 0; 1 becomes the new low. Day 2: 5 − 1 = 4. Day 3: 3 − 1 = 2. Day 4: 6 − 1 = **5**. Day 5: 4 − 1 = 3.", hl: [4, 5, 6], s: { t: "grid", g: [[1, 7, -6, 0, 1], [5, 1, 4, 4, 1], [3, 1, 2, 4, 1], [6, 1, 5, 5, 1], [4, 1, 3, 5, 1]], cl: ["price", "low before", "sell today", "best", "low after"], rl: ["d1", "d2", "d3", "d4", "d5"], c: { "3,2": "ok", "3,3": "ok", "0,4": "hi" }, say: "one subtraction and two comparisons per day" }, st: [["Answer", "5", "ok"]] },
  { t: "Falling prices", k: "Edge case", x: "With `[7, 6, 4, 3, 1]` every day is a new low and selling never earns anything, so `best` stays at its starting value 0. Starting `best` at 0 is what encodes \"you may choose not to trade\".", hl: [3], s: { t: "bars", a: [7, 6, 4, 3, 1], bad: [0, 1, 2, 3, 4], lab: "only falling", say: "no trade · profit 0" }, st: [["Answer", "0", "ok"]] },
  { t: "Recap", k: "Recap", x: "Keep the lowest price seen. Each day: compare today's price minus the low with the best so far, then update the low. The same thinking, \"best stretch ending today from one remembered number\", is how the largest-sum subarray is found.", n: ["say", "\"For each sell day the best buy is the minimum before it, so one pass with a running minimum is enough: O(n) time, O(1) space.\""], s: { t: "bars", a: [7, 1, 5, 3, 6, 4], ok: [1, 4], lab: "price per day", say: "profit 5" }, st: [["Time", "O(n)", "ok"], ["Space", "O(1)", "ok"]] },
]);

G("algo", "Arrays & Strings", "window-trap", "The sliding window trap: negative numbers", "A shrinking window quietly gives wrong answers when sums can go down as the window grows.", { mins: 8, level: "Intermediate",
  learn: ["The promise a shrinking window relies on", "A five-number example where it returns the wrong answer", "Finding the exact step where it goes wrong", "Which tool to use instead", "Three smaller traps: if vs while, when to measure, stale memory"],
  q: [["What promise does shrinking rely on?", "Growing the window never lowers the measured value and shrinking never raises it. Then one comparison tells you which edge to move."], ["For `[5, -4, 3, 2, 4]` and \"shortest with sum ≥ 9\", what does the window code return and what is right?", "It returns 5. The right answer is 3: `3 + 2 + 4 = 9`."], ["Where exactly does it go wrong?", "After dropping the 5 the sum is 5, below 9, so it stops. The next item to drop is −4, which would have raised the sum back to 9."], ["Count subarrays with sum exactly k, numbers may be negative. Which tool?", "Prefix sums with a dictionary of how often each running total was seen: O(n)."], ["Shortest subarray with sum at least k, numbers may be negative. Which tool?", "Prefix sums with a double-ended queue kept in increasing order; it is a harder problem than the positive-only version."]],
  pr: ["subarray-sum-equals-k", "shortest-subarray-with-sum-at-least-k", "minimum-size-subarray-sum", "maximum-subarray"],
  code: `
def shortest_window(nums, k):
    """Shrinking window. Only correct when every number is >= 0."""
    left = total = 0
    best = float("inf")
    for r, x in enumerate(nums):
        total += x
        while total >= k:
            best = min(best, r - left + 1)
            total -= nums[left]
            left += 1
    return best

def shortest_brute(nums, k):
    """Every stretch, checked directly. Slow but always right."""
    best = float("inf")
    for i in range(len(nums)):
        total = 0
        for j in range(i, len(nums)):
            total += nums[j]
            if total >= k:
                best = min(best, j - i + 1)
    return best

def count_sum_k(nums, k):
    """Prefix sums + dictionary: correct with negative numbers."""
    seen = {0: 1}                        # running total -> times seen
    total = count = 0
    for x in nums:
        total += x
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count

print(shortest_window([5, -4, 3, 2, 4], 9))   # 5  (wrong)
print(shortest_brute([5, -4, 3, 2, 4], 9))    # 3  (right)
print(shortest_window([2, 3, 1, 2, 4, 3], 7), shortest_brute([2, 3, 1, 2, 4, 3], 7))  # 2 2
print(count_sum_k([1, -1, 1], 1))             # 3` }, [
  { t: "The promise", k: "Why windows work", x: "Every shrinking window makes one silent assumption: **a bigger window is never \"less\"**. Add an item and the sum cannot fall; remove one and it cannot rise. That is why a single test (`total >= k`) is enough to decide which edge moves.", s: { t: "bars", a: [2, 3, 1, 2, 4, 3], ok: [0, 1, 2, 3, 4, 5], lab: "all positive", say: "longer stretch → larger sum, always" } },
  { t: "Break the promise", k: "Trap", x: "Put one negative number in the list. Now removing an item can make the sum **larger**. Question: shortest stretch of `[5, -4, 3, 2, 4]` with sum at least 9. The answer is 3, because `3 + 2 + 4 = 9`.", s: { t: "arr", a: [5, -4, 3, 2, 4], win: [2, 4], ok: [2, 3, 4], bad: [1], say: "3 + 2 + 4 = 9 · length 3" } },
  { t: "Run the window by hand", k: "Trace", x: "Running totals: 5, 1, 4, 6, 10. At the last index the total reaches 9 with the whole list in the window: record length 5. Drop the 5: total is 5, below 9, so the loop **stops**. The list has ended. The code returns 5.", hl: [5, 6, 7, 8, 9, 10], s: { t: "grid", g: [[0, 5, "0..0", "–"], [1, 1, "0..1", "–"], [2, 4, "0..2", "–"], [3, 6, "0..3", "–"], [4, 10, "0..4", 5], [4, 5, "1..4", "stop"]], cl: ["r", "total", "window", "best"], rl: ["1", "2", "3", "4", "5", "6"], c: { "5,1": "bad", "5,3": "bad" }, say: "returns 5 · the right answer is 3" }, st: [["Window", "5", "bad"], ["Correct", "3", "ok"]] },
  { t: "The step that went wrong", k: "Diagnosis", x: "The loop stopped because the total fell to 5. With positive numbers that would prove no shorter window can work. Here the next item on the left is −4: dropping it would **raise** the total to 9 and reveal the window of length 3. The code had no way to know that looking further was worthwhile.", n: ["warn", "No error, no crash, and it passes every test made of positive numbers. Read the constraints: if values can be negative, do not shrink on a sum."], hl: [7], s: { t: "arr", a: [5, -4, 3, 2, 4], win: [1, 4], bad: [1], dim: [0], p: { left: 1 }, say: "total 5 · dropping −4 would give 9" } },
  { t: "What to use instead", k: "Fix", x: "Use **prefix sums**. Let `total` be the sum of everything up to the current index. A stretch ending here sums to `k` exactly when some earlier running total was `total − k`. A dictionary of how often each total has occurred answers that in O(1), and negative numbers do not matter. For `[1, -1, 1]` and `k = 1` the totals are 0, 1, 0, 1 and three stretches qualify.", n: ["key", "Sum + possible negatives → prefix sums and a dictionary. Look up first, then store."], hl: [24, 25, 26, 27, 28, 29, 30, 31, 32], s: { t: "grid", g: [[1, -1, 1], [1, 0, 1], [0, -1, 0], [1, 0, 2], [1, 1, 3]], rl: ["x", "total", "total − k", "times seen", "count"], c: { "4,2": "ok" }, say: "[1] · [1, −1, 1] · [1]" }, st: [["Answer", "3", "ok"]] },
  { t: "Three smaller traps", k: "Checklist", x: "**`if` where `while` is needed.** For \"shortest\", one removal may not be enough; keep shrinking while the rule holds. **Measuring in the wrong place.** Longest: measure after the window is legal again. Shortest: measure inside the loop, before removing. **Stale memory.** A dictionary of last positions still holds letters that have left the window; compare with `left` before trusting it.", s: { t: "grid", g: [["sum, negatives possible", "prefix sums + dict"], ["shortest, used if", "use while"], ["measured after shrinking", "measure inside the loop"], ["last-seen index < left", "ignore it"]], cl: ["symptom", "fix"], rl: ["1", "2", "3", "4"], say: "check these four before you submit" } },
  { t: "Recap", k: "Recap", x: "Before sliding a window over sums, ask one question: can a number be negative? If not, shrink freely. If so, the window's promise is broken and prefix sums are the tool. Saying this out loud in an interview shows you know why the technique works and where it stops.", n: ["say", "\"The values can be negative, so a longer stretch is not guaranteed a larger sum and a shrinking window is unsafe. I will use running totals with a dictionary instead.\""], s: { t: "arr", a: [5, -4, 3, 2, 4], win: [2, 4], ok: [2, 3, 4], say: "the answer the window missed" }, st: [["Window", "non-negative only", "bad"], ["Prefix sums", "any numbers", "ok"]] },
]);
