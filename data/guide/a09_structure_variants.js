G("algo", "Linked Lists", "cycle-start", "Where a cycle starts", "After fast and slow meet, one more walk finds the node where the loop begins.", { mins: 6, level: "Intermediate",
  learn: ["Phase 1: meet inside the loop", "Phase 2: restart one pointer at the head", "Why the distances match", "The same trick on an array of 1..n"],
  q: [["Why do the two pointers meet at the cycle start in phase 2?", "With a steps before the loop and the meeting point b steps into it, slow walked a + b and fast 2(a + b). The difference a + b is a whole number of laps, so walking a more steps from the meeting point lands on the loop start, exactly as walking a from the head does."], ["How does this find a duplicate number?", "Treat `i → nums[i]` as a linked list. Two indexes pointing to the same value form the entry of a cycle."]],
  pr: ["linked-list-cycle", "linked-list-cycle-ii", "find-the-duplicate-number"],
  code: `
class Node:
    def __init__(self, val):
        self.val, self.next = val, None

def cycle_start(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
        if slow is fast:                    # phase 1: they met
            slow = head
            while slow is not fast:         # phase 2: one step each
                slow, fast = slow.next, fast.next
            return slow
    return None

nodes = [Node(v) for v in [1, 2, 3, 4, 5]]
for a, b in zip(nodes, nodes[1:]):
    a.next = b
nodes[-1].next = nodes[2]                   # 5 points back to 3
print(cycle_start(nodes[0]).val)   # 3` }, [
  { t: "Is there a loop, and where?", k: "Problem", x: "Fast and slow pointers tell you a loop exists when they meet. The follow-up question is harder: **which node** does the loop start at, using O(1) memory?", s: { t: "list", a: [1, 2, 3, 4, 5], next: [1, 2, 3, 4, 2], hi: [2], say: "5 points back to 3" } },
  { t: "Phase 1: meet", k: "Meet", x: "Slow moves one step, fast two. They meet somewhere inside the loop: here at node 4, after 3 moves.", hl: [5, 6, 7, 8], s: { t: "list", a: [1, 2, 3, 4, 5], next: [1, 2, 3, 4, 2], p: { slow: 3, fast: 3 }, ok: [3], say: "met at 4" } },
  { t: "Phase 2: restart one", k: "Find", x: "Move `slow` back to the head. Now advance **both one step at a time**. The node where they meet again is the start of the loop.", hl: [9, 10, 11, 12], n: ["key", "Distance from head to the loop start = distance from the meeting point onward to the loop start (plus whole laps)."], s: { t: "list", a: [1, 2, 3, 4, 5], next: [1, 2, 3, 4, 2], p: { slow: 2, fast: 2 }, ok: [2], say: "both reach 3 after 2 steps" } },
  { t: "Arrays as linked lists", k: "Variant", x: "An array of n + 1 values in 1..n defines `i → a[i]`. A repeated value means two arrows into one index: a loop entry. Run the same two phases on indexes to find the duplicate without changing the array.", st: [["Time", "O(n)", "ok"], ["Extra space", "O(1)", "ok"]], s: { t: "arr", a: [1, 3, 4, 2, 2], bad: [3, 4], say: "0 → 1 → 3 → 2 → 4 → 2 …" } },
]);
G("algo", "Linked Lists", "reverse-k-group", "Reverse part of a list", "Reverse a sub-list or every group of k nodes, using a dummy node to keep the edges simple.", { mins: 7, level: "Advanced",
  learn: ["Why a dummy head removes special cases", "Reversing between two positions by moving one node at a time", "Repeating it for every group of k", "Leaving a short last group untouched"],
  q: [["What does the dummy node buy you?", "The node before the reversed part always exists, even when the reversal starts at the head."], ["How do you know a full group of k remains?", "Walk k steps from the group's predecessor first; stop if you fall off the list."]],
  pr: ["reverse-linked-list", "reverse-linked-list-ii", "swap-nodes-in-pairs", "reverse-nodes-in-k-group"],
  code: `
class Node:
    def __init__(self, val, next=None):
        self.val, self.next = val, next

def reverse_k_group(head, k):
    dummy = Node(0, head)
    before = dummy
    while True:
        end = before
        for _ in range(k):                 # is there a full group?
            end = end.next
            if not end:
                return dummy.next
        first = before.next
        for _ in range(k - 1):             # move the node after first to the front
            moved = first.next
            first.next = moved.next
            moved.next = before.next
            before.next = moved
        before = first                     # first is now the group's tail

head = None
for v in [5, 4, 3, 2, 1]:
    head = Node(v, head)
head = reverse_k_group(head, 2)
out = []
while head:
    out.append(head.val); head = head.next
print(out)   # [2, 1, 4, 3, 5]` }, [
  { t: "Reverse only a piece", k: "Problem", x: "Reverse every pair (or every group of k) and reconnect the pieces. The hard part is not reversing: it is **re-attaching** each reversed group to what comes before and after.", s: { t: "list", a: [1, 2, 3, 4, 5], hi: [0, 1], ok: [2, 3], say: "groups of 2 · 5 is left over" } },
  { t: "A dummy in front", k: "Setup", x: "Put a throwaway node before the head. `before` always points to the node just ahead of the current group, so the first group needs no special case.", hl: [5, 6, 7], s: { t: "list", a: ["•", 1, 2, 3, 4, 5], dim: [0], p: { before: 0, first: 1 } } },
  { t: "Move one node to the front", k: "Step", x: "`first` stays the same node throughout. Each step unhooks the node right after `first` and inserts it just after `before`. After k − 1 such moves the group is reversed.", hl: [14, 15, 16, 17, 18, 19], n: ["key", "Four pointer writes per move. Draw them once and the order is forced."], s: { t: "list", a: ["•", 2, 1, 3, 4, 5], dim: [0], ok: [1, 2], p: { before: 0, first: 2 }, say: "2 moved in front of 1" } },
  { t: "Next group", k: "Repeat", x: "`first` is now the tail of its group, so it becomes the new `before`. Check that k more nodes exist; if not, stop and leave the rest as it is.", hl: [8, 9, 10, 11, 12, 13, 20], st: [["Time", "O(n)", "ok"], ["Extra space", "O(1)", "ok"]], s: { t: "list", a: ["•", 2, 1, 4, 3, 5], dim: [0], ok: [1, 2, 3, 4], hi: [5], say: "5 alone · unchanged" } },
]);
G("algo", "Stacks & Queues", "min-stack", "Min stack", "A stack that also answers \"what is the smallest item?\" in O(1).", { mins: 5, level: "Beginner",
  learn: ["Why one variable for the minimum is not enough", "Storing the minimum-so-far beside each item", "The same idea for a max stack and a queue from two stacks"],
  q: [["Why not keep just one `min` variable?", "After popping the minimum you would have to search for the next smallest: O(n)."], ["How do you build a queue from two stacks?", "Push onto an `in` stack; pop from an `out` stack, refilling it by pouring `in` over only when `out` is empty. Amortised O(1)."]],
  pr: ["min-stack"],
  code: `
class MinStack:
    def __init__(self):
        self.items = []                    # (value, min so far)

    def push(self, v):
        low = min(v, self.items[-1][1]) if self.items else v
        self.items.append((v, low))

    def pop(self):
        return self.items.pop()[0]

    def get_min(self):
        return self.items[-1][1]

s = MinStack()
for v in [5, 2, 7, 1]:
    s.push(v)
print(s.get_min())   # 1
s.pop()
print(s.get_min())   # 2` }, [
  { t: "The minimum can leave", k: "Problem", x: "push, pop and `get_min` must all be O(1). Tracking one minimum fails the moment that item is popped: what was the smallest before it?", s: { t: "stack", a: [5, 2, 7, 1], bad: [3], say: "pop 1 · now what is the min?" } },
  { t: "Remember the min at every level", k: "Idea", x: "Store with each item **the smallest value at or below it**. A stack only changes at the top, so that number never needs updating.", hl: [5, 6, 7], n: ["key", "Each level carries its own answer. Popping restores the old one for free."], s: { t: "stack", a: ["5 · min 5", "2 · min 2", "7 · min 2", "1 · min 1"], hi: [3] } },
  { t: "Pop restores it", k: "Result", x: "Pop the 1 and the new top says the minimum is 2. No search.", hl: [9, 10, 12, 13], st: [["push / pop / min", "O(1)", "ok"], ["Space", "O(n)"]], s: { t: "stack", a: ["5 · min 5", "2 · min 2", "7 · min 2"], ok: [2], say: "min = 2" } },
]);
G("algo", "Stacks & Queues", "histogram", "Largest rectangle in a histogram", "A monotonic stack finds, for every bar, how far it can stretch left and right.", { mins: 8, level: "Advanced",
  learn: ["Each bar as the height of a candidate rectangle", "Keeping a stack of rising bars", "Computing the width when a bar is popped", "The sentinel 0 that empties the stack"],
  q: [["When a bar is popped, what are its left and right limits?", "Right limit: the current index (first shorter bar to the right). Left limit: the new top of the stack (first shorter bar to the left)."], ["How does this solve \"maximal rectangle\" in a 0/1 grid?", "Build a histogram of consecutive 1s for each row and run this on every row."]],
  pr: ["largest-rectangle-in-histogram", "trapping-rain-water", "daily-temperatures"],
  code: `
def largest_rectangle(h):
    stack, best = [], 0              # indexes of rising bars
    for i, x in enumerate(h + [0]):  # the 0 flushes the stack
        while stack and h[stack[-1]] >= x:
            height = h[stack.pop()]
            left = stack[-1] if stack else -1
            best = max(best, height * (i - left - 1))
        stack.append(i)
    return best

print(largest_rectangle([2, 1, 5, 6, 2, 3]))   # 10` }, [
  { t: "The biggest rectangle", k: "Problem", x: "Find the largest rectangle that fits under the bars. Every rectangle has some bar as its **lowest**; for that bar the rectangle stretches left and right until a shorter bar stops it.", s: { t: "bars", a: [2, 1, 5, 6, 2, 3], ok: [2, 3], say: "5 × 2 = 10" }, st: [["Try every pair", "O(n²)", "bad"]] },
  { t: "Keep rising bars", k: "Stack", x: "Keep a stack of indexes whose heights rise. While bars keep rising nothing is decided: each could still stretch further right.", hl: [2, 3, 8], s: [{ t: "bars", a: [2, 1, 5, 6, 2, 3], hi: [1, 2, 3], p: { i: 3 } }, { t: "stack", a: ["1 (h=1)", "2 (h=5)", "3 (h=6)"], lab: "stack of indexes" }] },
  { t: "A shorter bar settles the taller ones", k: "Pop", x: "Bar 4 has height 2. It ends the reach of bar 3 (height 6): width from the bar below it in the stack to here, 6 × 1. Then bar 2 (height 5): width 2, area **10**.", hl: [4, 5, 6, 7], n: ["key", "width = i − left − 1, where left is the new top of the stack after popping."], s: [{ t: "bars", a: [2, 1, 5, 6, 2, 3], ok: [2, 3], bad: [4], p: { i: 4 } }, { t: "stack", a: ["1 (h=1)"], lab: "after popping 3 and 2", say: "6 × 1, then 5 × 2" }], st: [["best", "10", "ok"]] },
  { t: "Flush with a zero", k: "Finish", x: "Appending a bar of height 0 pops everything still waiting. Each index is pushed once and popped once.", hl: [3], st: [["Time", "O(n)", "ok"], ["Space", "O(n)"]], s: { t: "bars", a: [2, 1, 5, 6, 2, 3, 0], bad: [6], ok: [2, 3], lab: "sentinel at the end" } },
]);
G("algo", "Stacks & Queues", "expression-eval", "Evaluating expressions", "Stacks turn a formula into an answer: postfix first, then + − × ÷ with brackets.", { mins: 7, level: "Intermediate",
  learn: ["Postfix: push numbers, apply operators to the top two", "Infix: delay + and −, apply × and ÷ at once", "Brackets as recursion or a saved context", "Nested strings like 3[a2[c]]"],
  q: [["In postfix, which popped value is the left operand?", "The second one popped. `a b −` means a − b, and b comes off first."], ["How does the one-stack calculator respect precedence?", "+ and − push a signed number to add later; × and ÷ combine with the top of the stack immediately."]],
  pr: ["evaluate-reverse-polish-notation", "decode-string", "valid-parentheses"],
  code: `
def postfix(tokens):
    st = []
    for t in tokens:
        if t in "+-*/":
            b, a = st.pop(), st.pop()
            st.append({"+": a + b, "-": a - b, "*": a * b, "/": int(a / b) if b else 0}[t])
        else:
            st.append(int(t))
    return st[0]

def calc(s):                         # + - * / and spaces, no brackets
    st, num, op = [], 0, "+"
    for ch in s + "+":
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch != " ":
            if op == "+": st.append(num)
            elif op == "-": st.append(-num)
            elif op == "*": st.append(st.pop() * num)
            else: st.append(int(st.pop() / num))
            num, op = 0, ch
    return sum(st)

print(postfix(["2", "1", "+", "3", "*"]))   # 9
print(calc("3 + 2 * 2 - 4 / 2"))            # 5` }, [
  { t: "Postfix needs no brackets", k: "Postfix", x: "`2 1 + 3 *` means (2 + 1) × 3. Read left to right: push numbers; on an operator pop two, apply, push the result.", hl: [2, 3, 4, 5, 6, 7, 8, 9], s: { t: "stack", a: [3, 3], hi: [0], say: "2 1 + → 3, then push 3" } },
  { t: "Operand order", k: "Detail", x: "The first value popped is the **right** operand. It does not matter for + and ×, but `5 3 −` must give 2, not −2.", hl: [5], n: ["warn", "b = pop(), a = pop(), then a − b. Also truncate division toward zero: int(a / b)."], s: { t: "stack", a: [9], ok: [0], say: "3 × 3 = 9" } },
  { t: "Infix with precedence", k: "Infix", x: "For `3 + 2 * 2 − 4 / 2` remember the **previous operator**. If it was + or −, push the number (signed). If × or ÷, combine with the top right away. The answer is the sum of the stack.", hl: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22], s: { t: "stack", a: [3, 4, -2], lab: "3, 2×2, −(4÷2)", say: "sum = 5" } },
  { t: "Brackets and nesting", k: "Recap", x: "On `(` save the current state on a stack (or recurse) and start fresh; on `)` finish the inner value and resume. `3[a2[c]]` works the same way: push the current string and repeat count at `[`, pop and multiply at `]`.", s: { t: "stack", a: ["\"\" × 3", "\"a\" × 2"], hi: [1], lab: "decoding 3[a2[c]]", say: "at ] : a + cc" } },
]);
G("algo", "Sorting & Searching", "search-bounds", "First and last position", "Binary search that finds a boundary, not just any match.", { mins: 6, level: "Intermediate",
  learn: ["Lower bound: first index with value ≥ target", "Upper bound: first index with value > target", "Counting and range questions from two bounds", "bisect_left and bisect_right"],
  q: [["How many times does x occur in a sorted list?", "`bisect_right(a, x) − bisect_left(a, x)`."], ["Why `hi = len(a)` and not `len(a) − 1`?", "The answer can be \"past the end\" when every item is smaller than the target."]],
  pr: ["find-first-and-last-position-of-element-in-sorted-array", "search-insert-position", "binary-search"],
  code: `
from bisect import bisect_left, bisect_right

def lower_bound(a, x):               # first i with a[i] >= x
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid                 # mid may be the answer: keep it
    return lo

a = [1, 2, 2, 2, 3, 5]
print(lower_bound(a, 2), bisect_left(a, 2), bisect_right(a, 2))   # 1 1 4
print(bisect_right(a, 2) - bisect_left(a, 2))                     # 3` }, [
  { t: "Any match is not enough", k: "Problem", x: "With duplicates, plain binary search stops at whichever 2 it lands on. \"First position\", \"last position\", \"how many\" and \"where would it be inserted\" all need the **boundary**.", s: { t: "arr", a: [1, 2, 2, 2, 3, 5], hi: [1, 2, 3], say: "which 2?" } },
  { t: "Search for the border", k: "Idea", x: "Split the list into items **less than x** and items **at least x**. The first index of the second part is the lower bound. Do not stop on a match: keep `mid` as a candidate and continue left.", hl: [3, 4, 5, 6, 7, 8, 9, 10, 11], n: ["key", "Half-open range [lo, hi): loop while lo < hi, move with lo = mid + 1 or hi = mid. It ends with lo == hi on the border."], s: { t: "arr", a: [1, 2, 2, 2, 3, 5], bad: [0], ok: [1, 2, 3, 4, 5], p: { lo: 1 }, say: "< 2 | ≥ 2" } },
  { t: "Upper bound", k: "Variant", x: "Change `<` to `<=` and the border moves to the first item **greater** than x. Last position of x is that minus one.", s: { t: "arr", a: [1, 2, 2, 2, 3, 5], bad: [0, 1, 2, 3], ok: [4, 5], p: { hi: 4 }, say: "≤ 2 | > 2" } },
  { t: "Recap", k: "Recap", x: "Python's `bisect_left` and `bisect_right` are these two functions. Count of x = right − left. Items in `[lo, hi]` = `bisect_right(a, hi) − bisect_left(a, lo)`.", hl: [1, 14, 15], st: [["Each bound", "O(log n)", "ok"]], s: { t: "arr", a: [1, 2, 2, 2, 3, 5], hi: [1, 2, 3], p: { left: 1, right: 4 }, say: "4 − 1 = 3 copies" } },
]);
G("algo", "Sorting & Searching", "rotated-search", "Rotated sorted arrays", "A sorted list cut and swapped: one half is always still sorted.", { mins: 7, level: "Intermediate",
  learn: ["One half around mid is always sorted", "Deciding which half holds the target", "Finding the minimum (the cut point)", "What duplicates do to the guarantee"],
  q: [["How do you know the left half is sorted?", "`a[lo] <= a[mid]`."], ["Why do duplicates break O(log n)?", "When `a[lo] == a[mid] == a[hi]` you cannot tell which half is sorted and can only shrink by one."]],
  pr: ["find-minimum-in-rotated-sorted-array", "search-in-rotated-sorted-array", "search-in-rotated-sorted-array-ii"],
  code: `
def search(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        if a[lo] <= a[mid]:                    # left half is sorted
            if a[lo] <= target < a[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:                                  # right half is sorted
            if a[mid] < target <= a[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1

def find_min(a):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] > a[hi]:
            lo = mid + 1                       # the cut is to the right
        else:
            hi = mid
    return a[lo]

print(search([4, 5, 6, 7, 0, 1, 2], 0), find_min([4, 5, 6, 7, 0, 1, 2]))   # 4 0` }, [
  { t: "Sorted, then rotated", k: "Problem", x: "`[0, 1, 2, 4, 5, 6, 7]` was cut and its halves swapped. It is no longer sorted, but it is two sorted runs. Search it in O(log n).", s: { t: "bars", a: [4, 5, 6, 7, 0, 1, 2], hi: [0, 1, 2, 3], ok: [4, 5, 6], say: "two rising runs" } },
  { t: "One half is always sorted", k: "Idea", x: "Pick `mid`. The cut can be on only one side, so the **other side is fully sorted**. If `a[lo] <= a[mid]`, the left half is the sorted one.", hl: [7], n: ["key", "In a sorted half, checking whether the target lies inside is a simple range test."], s: { t: "arr", a: [4, 5, 6, 7, 0, 1, 2], ok: [0, 1, 2, 3], p: { lo: 0, mid: 3, hi: 6 }, say: "left half sorted" } },
  { t: "Choose the side", k: "Step", x: "Target 0 is not between 4 and 7, so it cannot be in the sorted left half: go right. Now `mid` is 1; the left part `0..1` is sorted and 0 lies inside it, so go left and find it.", hl: [8, 9, 10, 11, 13, 14, 15, 16], s: { t: "arr", a: [4, 5, 6, 7, 0, 1, 2], dim: [0, 1, 2, 3], ok: [4], p: { lo: 4, mid: 5, hi: 6 }, say: "then hi = 4 · found" } },
  { t: "Finding the cut", k: "Minimum", x: "Compare `a[mid]` with `a[hi]`. If mid is larger, the drop is to the right of mid. Otherwise mid may be the minimum: keep it.", hl: [19, 20, 21, 22, 23, 24, 25, 26, 27], st: [["Time", "O(log n)", "ok"]], s: { t: "bars", a: [4, 5, 6, 7, 0, 1, 2], bad: [3], ok: [4], say: "7 > 2 → minimum is right of mid" } },
]);
G("algo", "Sorting & Searching", "peak-finding", "Peak finding", "Binary search works without sorted data when the slope tells you which way to go.", { mins: 5, level: "Intermediate",
  learn: ["Following the uphill side", "Why a peak must exist there", "Mountain arrays", "The general rule: a yes/no test that flips once"],
  q: [["Why is a peak guaranteed on the uphill side?", "Walking uphill either keeps rising to the end (the end is a peak, since outside counts as −∞) or it turns down at a peak."], ["What does binary search actually need?", "A condition that is false for a prefix and true for the rest, not sorted values."]],
  pr: ["find-peak-element", "find-in-mountain-array"],
  code: `
def find_peak(a):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < a[mid + 1]:
            lo = mid + 1             # rising: a peak is to the right
        else:
            hi = mid                 # falling: mid or something left of it
    return lo

print(find_peak([1, 3, 7, 8, 6, 2]))   # 3` }, [
  { t: "Unsorted, yet O(log n)", k: "Problem", x: "Find any index that is larger than both neighbours. The list is not sorted, but neighbours are never equal and the outside counts as −∞.", s: { t: "bars", a: [1, 3, 7, 8, 6, 2], ok: [3], say: "8 is a peak" } },
  { t: "Go uphill", k: "Idea", x: "Look at `mid` and its right neighbour. If the list is **rising** there, some peak lies to the right. If it is **falling**, a peak is at mid or to its left.", hl: [4, 5, 6, 7, 8], s: { t: "bars", a: [1, 3, 7, 8, 6, 2], hi: [2, 3], p: { mid: 2 }, say: "7 < 8 → go right" } },
  { t: "Why it works", k: "Recap", x: "The test \"is the slope falling here?\" is false, false, …, then true at the peak of a mountain. Binary search needs only that single flip, not sorted data. The same idea finds the top of a mountain array, after which each side is searched normally.", st: [["Time", "O(log n)", "ok"]], s: { t: "grid", g: [["↑", "↑", "↑", "↓", "↓"]], cl: ["0", "1", "2", "3", "4"], c: { "0,3": "ok" }, lab: "slope after each index", say: "first ↓ is the peak" } },
]);
G("algo", "Sorting & Searching", "matrix-search", "Searching a sorted matrix", "Two kinds of sorted grids, two different searches.", { mins: 5, level: "Intermediate",
  learn: ["Fully sorted grid: treat it as one long list", "Rows and columns sorted: the staircase walk", "Why the top-right corner is the right start"],
  q: [["How do you map index `i` to a cell in an R × C grid?", "`row = i // C`, `col = i % C`."], ["Why start the staircase at the top-right?", "From there one direction (left) gets smaller and the other (down) gets larger, so every comparison rules out a whole row or column."]],
  pr: ["search-a-2d-matrix"],
  code: `
def search_flat(g, target):          # each row continues the previous
    R, C = len(g), len(g[0])
    lo, hi = 0, R * C - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        v = g[mid // C][mid % C]
        if v == target:
            return True
        if v < target: lo = mid + 1
        else: hi = mid - 1
    return False

def search_stairs(g, target):        # rows sorted, columns sorted
    r, c = 0, len(g[0]) - 1
    while r < len(g) and c >= 0:
        if g[r][c] == target:
            return True
        if g[r][c] > target: c -= 1  # too big: drop this column
        else: r += 1                 # too small: drop this row
    return False

print(search_flat([[1, 3, 5], [7, 9, 11]], 9))               # True
print(search_stairs([[1, 4, 7], [2, 5, 8], [3, 6, 9]], 6))   # True` }, [
  { t: "One long sorted list", k: "Flat", x: "If each row starts above where the previous one ended, the grid is a sorted list folded into rows. Binary search over `0 .. R×C − 1` and convert the index with `// C` and `% C`.", hl: [1, 2, 3, 4, 5, 6], st: [["Time", "O(log(R·C))", "ok"]], s: { t: "grid", g: [[1, 3, 5], [7, 9, 11]], c: { "1,1": "ok" }, say: "index 4 → row 1, col 1" } },
  { t: "Sorted both ways", k: "Stairs", x: "Here rows and columns are each sorted, but rows overlap. Start at the **top-right**. Larger than the target: everything below in this column is larger too, move left. Smaller: move down.", hl: [13, 14, 15, 16, 17, 18, 19], n: ["key", "Each step discards a full row or column: at most R + C steps."], s: { t: "grid", g: [[1, 4, 7], [2, 5, 8], [3, 6, 9]], c: { "0,2": "hi", "1,2": "hi", "2,2": "bad", "2,1": "ok" }, say: "7 ↓ 8 ↓ 9 ← 6" }, st: [["Time", "O(R + C)", "ok"]] },
]);
G("algo", "Trees", "serialize-tree", "Serialize a tree", "Turn a tree into text and back again without losing its shape.", { mins: 6, level: "Intermediate",
  learn: ["Why values alone are not enough", "Preorder with markers for missing children", "Rebuilding by reading tokens in the same order"],
  q: [["Why are the `#` markers needed?", "Without them, different shapes give the same value sequence; the markers record where each branch ends."], ["Could you use level order instead?", "Yes: write nodes row by row with markers and rebuild with a queue."]],
  pr: ["serialize-and-deserialize-binary-tree"],
  code: `
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def serialize(node):
    if not node:
        return "#"
    return f"{node.val},{serialize(node.left)},{serialize(node.right)}"

def deserialize(text):
    tokens = iter(text.split(","))
    def build():
        t = next(tokens)
        if t == "#":
            return None
        node = Node(int(t))
        node.left = build()
        node.right = build()
        return node
    return build()

root = Node(1, Node(2), Node(3, Node(4), Node(5)))
text = serialize(root)
print(text)                             # 1,2,#,#,3,4,#,#,5,#,#
print(serialize(deserialize(text)) == text)   # True` }, [
  { t: "Save a tree as text", k: "Problem", x: "To store a tree in a file or send it over a network it must become a string, and that string must rebuild **exactly** the same tree.", s: { t: "tree", n: [["1", 1, null], ["2", 2, "1"], ["3", 3, "1"], ["4", 4, "3"], ["5", 5, "3"]] } },
  { t: "Write the gaps too", k: "Write", x: "Walk in preorder: node, left, right. Whenever a child is missing, write `#`. The markers make the shape unambiguous.", hl: [5, 6, 7, 8], n: ["key", "Preorder + markers for missing children is enough to rebuild any binary tree."], s: [{ t: "tree", n: [["1", 1, null], ["2", 2, "1"], ["3", 3, "1"], ["4", 4, "3"], ["5", 5, "3"]], hi: ["1", "2"] }, { t: "arr", a: [1, 2, "#", "#", 3, 4, "#", "#", 5, "#", "#"], hi: [0, 1], bad: [2, 3] }] },
  { t: "Read it back the same way", k: "Read", x: "Consume tokens in order. A number makes a node, then builds its left subtree, then its right. A `#` returns nothing. The recursion mirrors the writer exactly.", hl: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], st: [["Time", "O(n)", "ok"], ["Space", "O(n)"]], s: { t: "tree", n: [["1", 1, null], ["2", 2, "1"], ["3", 3, "1"], ["4", 4, "3"], ["5", 5, "3"]], ok: ["1", "2", "3", "4", "5"] } },
]);
G("algo", "Trees", "fenwick-tree", "Fenwick tree", "Prefix sums that survive updates: both in O(log n) with one small array.", { mins: 8, level: "Advanced",
  learn: ["Why plain prefix sums fail when values change", "Each slot covers a block whose size is its lowest set bit", "Update: climb by adding the lowest bit", "Query: descend by removing it"],
  q: [["What does `i & -i` give?", "The lowest set bit of i, which is the size of the block slot i is responsible for."], ["How do you get the sum of `a[l..r]`?", "`prefix(r) − prefix(l − 1)`."], ["Fenwick or segment tree?", "Fenwick for sums and counts: shorter and faster. Segment tree for min/max or range updates with lazy tags."]],
  pr: ["range-sum-query-immutable"],
  code: `
class Fenwick:
    def __init__(self, n):
        self.t = [0] * (n + 1)             # 1-indexed

    def add(self, i, delta):               # a[i] += delta
        while i < len(self.t):
            self.t[i] += delta
            i += i & -i                    # next block that covers i

    def prefix(self, i):                   # a[1] + ... + a[i]
        total = 0
        while i > 0:
            total += self.t[i]
            i -= i & -i                    # jump to the block before
        return total

f = Fenwick(8)
for i, v in enumerate([3, 2, 5, 1, 4, 6, 2, 7], 1):
    f.add(i, v)
print(f.prefix(6), f.prefix(6) - f.prefix(2))   # 21 16
f.add(3, 10)
print(f.prefix(6))                              # 31` }, [
  { t: "Sums and updates together", k: "Problem", x: "A prefix array answers range sums in O(1) but one changed value forces an O(n) rebuild. A plain list updates in O(1) but sums in O(n). We want both fast.", s: { t: "grid", g: [["O(1)", "O(n)"], ["O(n)", "O(1)"], ["O(log n)", "O(log n)"]], rl: ["plain list", "prefix array", "Fenwick"], cl: ["update", "range sum"], c: { "2,0": "ok", "2,1": "ok", "0,1": "bad", "1,0": "bad" } } },
  { t: "Blocks sized by the lowest bit", k: "Layout", x: "Slot `i` stores the sum of a block **ending at i** whose length is the lowest set bit of `i`. Slot 6 (110) covers 2 items: 5..6. Slot 8 (1000) covers all 8.", n: ["key", "i & −i isolates the lowest set bit."], s: { t: "grid", g: [[1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 1, 4, 1, 2, 1, 8], ["1", "1-2", "3", "1-4", "5", "5-6", "7", "1-8"]], rl: ["slot", "block size", "covers"], c: { "2,5": "hi", "2,3": "hi" } } },
  { t: "Query: peel off blocks", k: "Query", x: "Prefix sum up to 6: take slot 6 (items 5..6), remove the lowest bit to reach slot 4 (items 1..4), remove again to reach 0. Two blocks cover 1..6.", hl: [10, 11, 12, 13, 14, 15], s: { t: "grid", g: [[1, 2, 3, 4, 5, 6, 7, 8], [3, 5, 5, 11, 4, 10, 2, 30]], rl: ["slot", "stored"], c: { "1,5": "ok", "1,3": "ok" }, say: "10 + 11 = 21" } },
  { t: "Update: climb to covering blocks", k: "Update", x: "Adding to item 3 must change every slot whose block contains 3: slot 3, then 4, then 8. Add the lowest bit each time to reach the next one.", hl: [5, 6, 7, 8], st: [["Update", "O(log n)", "ok"], ["Query", "O(log n)", "ok"], ["Space", "O(n)"]], s: { t: "grid", g: [[1, 2, 3, 4, 5, 6, 7, 8], [3, 5, 15, 21, 4, 10, 2, 40]], rl: ["slot", "stored"], c: { "1,2": "hi", "1,3": "hi", "1,7": "hi" }, say: "3 → 4 → 8" } },
]);
G("algo", "Heaps", "k-way-merge", "K-way merge", "Merge many sorted lists by keeping one candidate from each in a heap.", { mins: 6, level: "Intermediate",
  learn: ["Only the fronts can be the next smallest", "A heap of (value, list, index)", "Replacing a popped item with its successor", "Problems that are secretly a k-way merge"],
  q: [["How large does the heap get?", "At most k: one entry per list."], ["Why store the list index in the tuple?", "To know which list to take the next item from, and to break ties without comparing unorderable items."]],
  pr: ["merge-k-sorted-lists", "merge-two-sorted-lists", "kth-smallest-element-in-a-bst"],
  code: `
import heapq

def merge_k(lists):
    heap = [(lst[0], i, 0) for i, lst in enumerate(lists) if lst]
    heapq.heapify(heap)
    out = []
    while heap:
        val, i, j = heapq.heappop(heap)        # smallest front
        out.append(val)
        if j + 1 < len(lists[i]):              # same list, next item
            heapq.heappush(heap, (lists[i][j + 1], i, j + 1))
    return out

print(merge_k([[1, 4, 7], [2, 5], [3, 6, 9]]))   # [1, 2, 3, 4, 5, 6, 7, 9]` }, [
  { t: "Many sorted lists", k: "Problem", x: "Merge k sorted lists with N items in total. Concatenate and sort is O(N log N) and ignores that each list is already sorted.", s: [{ t: "arr", a: [1, 4, 7], lab: "list 0", hi: [0] }, { t: "arr", a: [2, 5], lab: "list 1", hi: [0] }, { t: "arr", a: [3, 6, 9], lab: "list 2", hi: [0] }] },
  { t: "Only the fronts compete", k: "Idea", x: "The next smallest item overall must be the **front** of some list. Keep those k fronts in a min-heap.", hl: [3, 4], s: { t: "tree", n: [["a", "1", null], ["b", "2", "a"], ["c", "3", "a"]], hi: ["a"], lab: "heap of the three fronts" } },
  { t: "Pop one, push its successor", k: "Loop", x: "Pop the smallest (1, from list 0), output it, and push the next item of the **same list** (4). The heap never holds more than k items.", hl: [6, 7, 8, 9, 10], s: { t: "tree", n: [["a", "2", null], ["b", "3", "a"], ["c", "4", "a"]], hi: ["c"], lab: "after popping 1 and pushing 4", say: "out = [1]" }, st: [["Time", "O(N log k)", "ok"], ["Heap size", "k"]] },
  { t: "Hidden k-way merges", k: "Recap", x: "The same loop solves: kth smallest in a row-and-column sorted matrix (each row is a list), smallest range covering k lists, k pairs with the smallest sums, and merging sorted files that do not fit in memory.", s: { t: "arr", a: [1, 2, 3, 4, 5, 6, 7, 9], ok: [0, 1, 2, 3, 4, 5, 6, 7], lab: "merged" } },
]);
G("algo", "Graphs", "grid-graphs", "Grids as graphs", "A grid is a graph without an edge list: cells are nodes, neighbours are edges.", { mins: 7, level: "Intermediate",
  learn: ["The four-direction loop and the bounds check", "Flood fill with DFS or BFS", "Counting islands as connected components", "Marking visited in place"],
  q: [["DFS or BFS for flood fill?", "Either visits the same cells. BFS avoids deep recursion on large grids; BFS is required when you need the shortest number of steps."], ["How do you find regions that touch the border?", "Start the fill from every border cell first; whatever is left unvisited is enclosed."]],
  pr: ["flood-fill", "number-of-islands", "max-area-of-island", "surrounded-regions", "number-of-closed-islands", "pacific-atlantic-water-flow"],
  code: `
def count_islands(grid):
    R, C = len(grid), len(grid[0])
    def sink(r, c):
        stack = [(r, c)]
        grid[r][c] = 0                          # mark when pushed
        while stack:
            r, c = stack.pop()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == 1:
                    grid[nr][nc] = 0
                    stack.append((nr, nc))
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == 1:
                count += 1
                sink(r, c)
    return count

print(count_islands([[1, 1, 0, 0], [1, 0, 0, 1], [0, 0, 1, 1]]))   # 2` }, [
  { t: "No edge list needed", k: "Model", x: "Each cell is a node. Its neighbours are the cells up, down, left and right that are inside the grid. That is the whole graph.", hl: [8, 9, 10], n: ["key", "Loop over four (dr, dc) pairs and check bounds before touching the cell."], s: { t: "grid", g: [[1, 1, 0, 0], [1, 0, 0, 1], [0, 0, 1, 1]], c: { "0,0": "hi", "0,1": "ok", "1,0": "ok" }, say: "(0,0) has two land neighbours" } },
  { t: "Flood fill", k: "Fill", x: "From one land cell, visit everything reachable through land. Mark each cell **when you add it**, not when you take it out, or the same cell is queued many times.", hl: [3, 4, 5, 6, 7, 11, 12], s: { t: "grid", g: [[0, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 1]], c: { "0,0": "bad", "0,1": "bad", "1,0": "bad" }, say: "first island sunk" } },
  { t: "Count the fills", k: "Islands", x: "Scan every cell. Each time you meet unvisited land you have found a new island: count it and fill it so it is not counted again.", hl: [13, 14, 15, 16, 17, 18, 19], st: [["Islands", "2", "ok"], ["Time", "O(R · C)", "ok"]], s: { t: "grid", g: [[1, 1, 0, 0], [1, 0, 0, 1], [0, 0, 1, 1]], c: { "0,0": "hi", "0,1": "hi", "1,0": "hi", "1,3": "ok", "2,2": "ok", "2,3": "ok" } } },
  { t: "Recap", k: "Recap", x: "Variants change only what the fill records: **area** (count cells), **perimeter** (count edges to water), **enclosed regions** (fill from the border first), **reach both oceans** (fill inward from each coast and intersect).", s: { t: "grid", g: [["X", "X", "X", "X"], ["X", "O", "O", "X"], ["X", "X", "X", "X"], ["X", "O", "X", "X"]], c: { "1,1": "ok", "1,2": "ok", "3,1": "bad" }, lab: "border O is safe, inner Os are enclosed" } },
]);
G("algo", "Graphs", "multi-source-bfs", "Multi-source BFS", "Start the search from many cells at once to get the distance to the nearest one.", { mins: 6, level: "Intermediate",
  learn: ["Seeding the queue with every source", "Processing the queue level by level as time", "Why it equals one BFS from a virtual super-source", "0-1 BFS with a deque"],
  q: [["Why not run a BFS from each source?", "That is O(sources × cells). Seeding them all gives every cell its nearest source in one O(cells) pass."], ["How do you detect an unreachable fresh orange?", "Count the fresh ones at the start and decrement as they rot; anything left over is unreachable."]],
  pr: ["rotting-oranges", "walls-and-gates"],
  code: `
from collections import deque

def minutes_to_rot(grid):
    R, C = len(grid), len(grid[0])
    q = deque((r, c) for r in range(R) for c in range(C) if grid[r][c] == 2)
    fresh = sum(row.count(1) for row in grid)
    minutes = 0
    while q and fresh:
        minutes += 1
        for _ in range(len(q)):                 # one whole level = one minute
            r, c = q.popleft()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    q.append((nr, nc))
    return minutes if fresh == 0 else -1

print(minutes_to_rot([[2, 1, 1], [1, 1, 0], [0, 1, 2]]))   # 2` }, [
  { t: "Spreading from several places", k: "Problem", x: "Rot spreads from every rotten orange (2) to adjacent fresh ones (1) each minute. How long until none are fresh? Every source spreads **at the same time**.", s: { t: "grid", g: [[2, 1, 1], [1, 1, 0], [0, 1, 2]], c: { "0,0": "bad", "2,2": "bad" }, say: "two sources" } },
  { t: "Put every source in the queue", k: "Seed", x: "Start BFS with **all** sources already in the queue at distance 0. It behaves like one BFS from an invisible node connected to all of them.", hl: [5, 6], n: ["key", "The first time BFS reaches a cell is by its nearest source."], s: { t: "grid", g: [[0, 1, 2], [1, 2, "·"], ["·", 1, 0]], c: { "0,0": "bad", "2,2": "bad", "0,1": "hi", "1,0": "hi", "2,1": "hi" }, lab: "minutes until each cell rots", say: "level 1" } },
  { t: "One level per minute", k: "Levels", x: "Take the queue length at the start of a round and process exactly that many cells. Everything added during the round belongs to the next minute.", hl: [8, 9, 10, 11], st: [["Minutes", "2", "ok"], ["Time", "O(R · C)", "ok"]], s: { t: "grid", g: [[0, 1, 2], [1, 2, "·"], ["·", 1, 0]], c: { "0,2": "ok", "1,1": "ok" }, say: "level 2 · all rotten" } },
  { t: "Recap", k: "Recap", x: "Use it for \"distance to the nearest gate / zero / exit\". If moves cost 0 or 1 (free moves and paid moves), use a **deque**: push 0-cost moves to the front and 1-cost moves to the back. That is 0-1 BFS, still O(V + E).", s: { t: "grid", g: [[0, 1, 2], [1, 2, 3], [2, 3, 4]], c: { "0,0": "bad" }, lab: "distances from one source, for comparison" } },
]);
G("algo", "Graphs", "bipartite", "Bipartite check", "Can the nodes be split into two teams so every edge crosses between them? Colour and see.", { mins: 5, level: "Intermediate",
  learn: ["Two-colouring with BFS or DFS", "A conflict means an odd cycle", "Handling disconnected graphs"],
  q: [["What structure makes a graph not bipartite?", "A cycle with an odd number of edges."], ["Why loop over every node as a possible start?", "The graph may have several components; each must be coloured."]],
  pr: ["is-graph-bipartite"],
  code: `
from collections import deque

def is_bipartite(adj):
    color = {}
    for start in range(len(adj)):
        if start in color:
            continue
        color[start] = 0
        q = deque([start])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if v not in color:
                    color[v] = 1 - color[u]       # opposite team
                    q.append(v)
                elif color[v] == color[u]:
                    return False                  # same team on one edge
    return True

print(is_bipartite([[1, 3], [0, 2], [1, 3], [0, 2]]))   # True
print(is_bipartite([[1, 2], [0, 2], [0, 1]]))           # False` }, [
  { t: "Two teams", k: "Problem", x: "Split people into two groups so that no two people who dislike each other share a group. In graph terms: colour nodes with two colours so every edge joins different colours.", s: { t: "graph", n: { A: [0, 0], B: [2, 0], C: [2, 1.6], D: [0, 1.6] }, e: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"]] } },
  { t: "Colour as you search", k: "Colour", x: "Give the start colour 0. Every neighbour gets the opposite colour. If you ever meet a neighbour that already has **your** colour, it is impossible.", hl: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17], s: { t: "graph", n: { A: [0, 0], B: [2, 0], C: [2, 1.6], D: [0, 1.6] }, e: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"]], hi: ["A", "C"], ok: ["B", "D"], say: "A, C vs B, D" } },
  { t: "Odd cycles fail", k: "Conflict", x: "In a triangle the third node needs a colour different from both others. Any cycle of odd length causes this, and nothing else does.", n: ["key", "Bipartite ⇔ no odd cycle."], st: [["Time", "O(V + E)", "ok"]], s: { t: "graph", n: { A: [1, 0], B: [0, 1.6], C: [2, 1.6] }, e: [["A", "B"], ["B", "C"], ["C", "A"]], hi: ["A"], ok: ["B"], bad: ["C"], eh: [["B", "C"]], say: "C clashes" } },
]);
