window.DSA = window.DSA || {};
/* Foundations course. Text is mini-markdown: ## heading, - list, `code`, **bold**, ```py blocks (runnable). */
window.DSA.LESSONS = [
{ id: "variables", unit: "Python basics", title: "Values, variables and types", min: 10, body: `
A program is a list of instructions that move **values** around. A variable is just a name stuck onto a value.

\`\`\`py
age = 21            # int
price = 9.99        # float
name = "Asha"       # str
ready = True        # bool
nothing = None      # "no value yet"

age = age + 1       # read the old value, store a new one
print(name, age)
\`\`\`

## The four things you will use constantly
- **int** whole numbers. \`7 // 2\` is \`3\` (floor division), \`7 % 2\` is \`1\` (remainder), \`2 ** 10\` is \`1024\`.
- **float** decimals. \`7 / 2\` is \`3.5\`. Division with \`/\` always gives a float.
- **str** text. \`"abc"[0]\` is \`"a"\`, \`len("abc")\` is \`3\`. Strings cannot be changed in place.
- **bool** \`True\` or \`False\`. Comparisons like \`a < b\`, \`a == b\`, \`a != b\` produce bools.

## Names point at values
Two names can point at the same list. Changing the list through one name changes what the other sees. This single fact explains most beginner bugs.

\`\`\`py
a = [1, 2, 3]
b = a          # same list, two names
b.append(4)
print(a)       # [1, 2, 3, 4]

c = a[:]       # a copy
c.append(5)
print(a, c)
\`\`\`

Press **Step through** on the block above and watch the arrows: \`a\` and \`b\` point at one box, \`c\` gets its own.`,
  quiz: [
    { q: "What does `17 // 5` evaluate to?", a: ["3.4", "3", "2", "4"], ok: 1, why: "`//` is floor division: 5 fits into 17 three whole times. The remainder, `17 % 5`, is 2." },
    { q: "After `a = [1]; b = a; b.append(2)`, what is `a`?", a: ["[1]", "[1, 2]", "[2]", "An error"], ok: 1, why: "`b = a` does not copy. Both names point at the same list." },
  ] },

{ id: "conditions", unit: "Python basics", title: "Decisions: if, elif, else", min: 8, body: `
An \`if\` runs a block only when its condition is true. Indentation (4 spaces) is what marks the block.

\`\`\`py
def grade(score):
    if score >= 90:
        return "A"
    elif score >= 75:
        return "B"
    else:
        return "C"

print(grade(95), grade(80), grade(10))
\`\`\`

## Combining conditions
- \`and\` both must be true. \`or\` at least one. \`not\` flips.
- Python stops early: in \`i < len(a) and a[i] == x\` the second half never runs if the first is false. Always put the bounds check **first**.

## Truthiness
Empty things count as false: \`0\`, \`""\`, \`[]\`, \`{}\`, \`None\`. So \`if not stack:\` means "if the stack is empty". You will write that line hundreds of times.

\`\`\`py
stack = []
if not stack:
    print("empty")
stack.append(1)
if stack:
    print("has items")
\`\`\``,
  quiz: [
    { q: "Which check is safe when `i` might be past the end of list `a`?", a: ["`a[i] == x and i < len(a)`", "`i < len(a) and a[i] == x`", "Both are safe", "Neither is safe"], ok: 1, why: "`and` evaluates left to right and stops at the first false, so the bounds check must come first." },
  ] },

{ id: "loops", unit: "Python basics", title: "Loops: for, while, range", min: 15, body: `
Loops repeat work. Almost every algorithm is "a loop with a clever rule inside".

## for: walk over things
\`\`\`py
nums = [4, 8, 15]

for x in nums:                 # values
    print(x)

for i in range(len(nums)):     # indexes 0, 1, 2
    print(i, nums[i])

for i, x in enumerate(nums):   # both at once
    print(i, x)
\`\`\`

## range
- \`range(5)\` gives 0, 1, 2, 3, 4. The end is **not** included.
- \`range(2, 6)\` gives 2, 3, 4, 5.
- \`range(10, 0, -2)\` gives 10, 8, 6, 4, 2.
- \`range(len(a) - 1, -1, -1)\` walks a list backwards.

## while: repeat until a condition breaks
Use \`while\` when you do not know the number of steps in advance, for example two pointers closing in on each other.

\`\`\`py
def is_palindrome(s):
    left, right = 0, len(s) - 1
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True

print(is_palindrome("racecar"), is_palindrome("abca"))
\`\`\`

## The accumulator shape
Start a variable before the loop, update it inside, read it after. Sum, max, count, and "best so far" all look like this.

\`\`\`py
def largest(nums):
    best = nums[0]
    for x in nums:
        if x > best:
            best = x
    return best

print(largest([3, 9, 2, 7]))
\`\`\`

## Nested loops
A loop inside a loop visits every pair. With n items that is about n × n steps, which is why nested loops are the first thing to question when a solution is too slow.

\`\`\`py
def has_pair_sum(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return True
    return False

print(has_pair_sum([1, 4, 6, 9], 10))
\`\`\`

\`break\` leaves the loop now. \`continue\` skips to the next round.`,
  quiz: [
    { q: "How many times does the body of `for i in range(3, 8):` run?", a: ["8", "6", "5", "4"], ok: 2, why: "It runs for 3, 4, 5, 6, 7. The end value is excluded, so 8 − 3 = 5 times." },
    { q: "Two nested loops over a list of 1,000 items do roughly how many steps?", a: ["2,000", "10,000", "1,000,000", "1,000"], ok: 2, why: "Every item is paired with every other item: about n × n = 1,000,000." },
  ] },

{ id: "functions", unit: "Python basics", title: "Functions and return", min: 8, body: `
A function is a named piece of work: values go in as **arguments**, one value comes out through \`return\`.

\`\`\`py
def count_vowels(text):
    count = 0
    for ch in text:
        if ch in "aeiou":
            count += 1
    return count

print(count_vowels("interview"))
\`\`\`

- \`return\` ends the function immediately. A function without \`return\` gives back \`None\`.
- \`print\` shows a value to a human. \`return\` hands a value to the code that called the function. Interview answers are **returned**, not printed.
- Variables made inside a function vanish when it returns.

## Returning several values
\`\`\`py
def min_max(nums):
    return min(nums), max(nums)

low, high = min_max([5, 1, 9])
print(low, high)
\`\`\`

## The interview format
Problems here use this wrapper. \`self\` is just the first parameter of a method; ignore it and write the body.

\`\`\`py
class Solution:
    def twoSum(self, nums, target):
        seen = {}
        for i, n in enumerate(nums):
            if target - n in seen:
                return [seen[target - n], i]
            seen[n] = i

print(Solution().twoSum([3, 4, 5, 6], 7))
\`\`\``,
  quiz: [
    { q: "What does a function return if it reaches the end without a `return` statement?", a: ["0", "An empty string", "None", "It crashes"], ok: 2, why: "Python returns `None` by default. A forgotten `return` is one of the most common bugs." },
  ] },

{ id: "strings-deep", unit: "Python basics", title: "Strings in depth", min: 12, body: `
Half of all interview problems hand you a string. A string is a **read-only sequence of characters**: you can index and slice it like a list, but you cannot change it in place.

\`\`\`py
s = "interview"
print(s[0], s[-1])        # first and last character
print(s[0:5])             # characters 0..4
print(s[5:])              # from index 5 to the end
print(s[::-1])            # reversed
print(len(s), "view" in s)
\`\`\`

## Slicing rules
- \`s[a:b]\` starts at \`a\` and stops **before** \`b\`. Its length is \`b - a\`.
- Leaving a side empty means "from the start" or "to the end".
- \`s[::-1]\` walks backwards. A slice never raises an error for going out of range.
- A slice makes a **copy**, so it costs O(length of the slice).

## Methods you will use every week
\`\`\`py
t = "  Hello, World  "
print(t.strip())                  # remove spaces at both ends
print(t.lower().strip())
print("a,b,c".split(","))         # text -> list
print("-".join(["a", "b", "c"]))  # list -> text
print("banana".count("an"), "banana".find("nan"))
print("abc".isalpha(), "42".isdigit(), "a1".isalnum())
print("hello".replace("l", "L"))
\`\`\`

## Characters are numbers
Every character has a code. \`ord\` gives the code, \`chr\` goes back. This is how you turn a letter into an index 0..25.

\`\`\`py
print(ord("a"), ord("z"), chr(100))
counts = [0] * 26
for ch in "banana":
    counts[ord(ch) - ord("a")] += 1
print(counts[:3])        # a, b, c
\`\`\`

## Building a string: collect, then join
Strings cannot change, so \`s += ch\` builds a brand-new string each time. In a loop that is O(n²) in the worst case. Collect pieces in a list and join once.

\`\`\`py
parts = []
for word in ["data", "structures"]:
    parts.append(word.capitalize())
print(" ".join(parts))
\`\`\`

## Formatting output
\`\`\`py
name, score = "Asha", 91.456
print(f"{name} scored {score:.1f}")
print(f"{5:03d} {255:b} {255:x}")   # padding, binary, hex
\`\`\`

## Comparing strings
\`==\` compares the characters. \`<\` compares like a dictionary does, character by character, so \`"apple" < "banana"\` and \`"Z" < "a"\` (capital letters come first).`,
  quiz: [
    {"q": "What is `\"python\"[1:4]`?", "a": ["`pyt`", "`yth`", "`ytho`", "`pyth`"], "ok": 1, "why": "Start at index 1, stop before index 4: `y`, `t`, `h`."},
    {"q": "Why collect pieces in a list and `join` them instead of using `s += piece` in a loop?", "a": ["`join` sorts the pieces", "Strings cannot change, so each `+=` copies the whole string", "`+=` does not work on strings", "Lists use less memory"], "ok": 1, "why": "Every `+=` creates a new string. Joining once is O(total length)."},
  ] },

{ id: "tuples-comprehensions", unit: "Python basics", title: "Tuples, unpacking and comprehensions", min: 10, body: `
These three pieces of syntax are what make Python solutions short. You will read them in every walkthrough in this app.

## Tuples: fixed groups of values
A tuple is a list that cannot change. Because it cannot change it can be a **dict key or a set member**, which a list cannot.

\`\`\`py
point = (3, 4)
x, y = point                 # unpacking
print(x, y)

seen = set()
seen.add((0, 1))             # a grid cell as (row, col)
print((0, 1) in seen)

best = {}
best[("a", 2)] = 10          # a tuple as a dict key
print(best)
\`\`\`

## Unpacking and swapping
\`\`\`py
a, b = 1, 2
a, b = b, a                  # swap without a temp variable
print(a, b)

first, *rest = [10, 20, 30]
print(first, rest)

for i, ch in enumerate("abc"):       # index and value together
    print(i, ch)

for name, age in zip(["Ann", "Bo"], [31, 25]):   # two lists side by side
    print(name, age)
\`\`\`

## List comprehensions
A comprehension builds a list in one line: **what to keep**, **the loop**, and optionally **a filter**.

\`\`\`py
nums = [3, 8, 1, 6]
squares = [n * n for n in nums]
evens = [n for n in nums if n % 2 == 0]
labels = ["even" if n % 2 == 0 else "odd" for n in nums]
print(squares, evens, labels)
\`\`\`

It is exactly this loop, written shorter:

\`\`\`py
nums = [3, 8, 1, 6]
squares = []
for n in nums:
    squares.append(n * n)
print(squares)
\`\`\`

## Dict and set comprehensions, generators
\`\`\`py
words = ["tree", "graph", "heap"]
lengths = {w: len(w) for w in words}
letters = {w[0] for w in words}
print(lengths, sorted(letters))

total = sum(len(w) for w in words)       # no brackets: nothing is stored
print(total, any(len(w) > 4 for w in words), all(w.islower() for w in words))
\`\`\`

## The grid trap
\`\`\`py
bad = [[0] * 3] * 2          # the SAME row twice
bad[0][0] = 9
print(bad)

good = [[0] * 3 for _ in range(2)]   # two separate rows
good[0][0] = 9
print(good)
\`\`\`

Always build 2D lists with a comprehension.`,
  quiz: [
    {"q": "Which of these can be put in a set?", "a": ["`[1, 2]`", "`(1, 2)`", "`{1: 2}`", "`[[1], [2]]`"], "ok": 1, "why": "Only values that cannot change (hashable) can go in a set or be dict keys. A tuple qualifies; lists and dicts do not."},
    {"q": "What does `[n for n in range(6) if n % 2]` produce?", "a": ["`[0, 2, 4]`", "`[1, 3, 5]`", "`[0, 1, 2, 3, 4, 5]`", "`[]`"], "ok": 1, "why": "`n % 2` is 1 (truthy) for odd numbers, so only they are kept."},
  ] },

{ id: "classes", unit: "Python basics", title: "Classes and objects", min: 10, body: `
Linked lists, trees, tries and "design a cache" problems all need you to make **your own kind of value**. A class is the recipe; an object is one thing made from it.

\`\`\`py
class Node:
    def __init__(self, val):
        self.val = val        # data stored on this object
        self.next = None      # a reference to another Node

a = Node(1)
b = Node(2)
a.next = b                    # link them
print(a.val, a.next.val, b.next)
\`\`\`

- \`__init__\` runs when you write \`Node(1)\`. It sets up the new object.
- \`self\` is the object being worked on. \`self.val = val\` stores \`val\` **on that object**.
- \`a.next = b\` does not copy \`b\`. It stores an arrow to it.

## Methods: functions that belong to the object
\`\`\`py
class Counter:
    def __init__(self):
        self.count = 0

    def tick(self):
        self.count += 1
        return self.count

c = Counter()
c.tick(); c.tick()
print(c.count)
\`\`\`

## The three shapes you will meet
\`\`\`py
class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

head = ListNode(1, ListNode(2, ListNode(3)))
node, out = head, []
while node:                       # walk until None
    out.append(node.val)
    node = node.next
print(out)

root = TreeNode(2, TreeNode(1), TreeNode(3))
print(root.left.val, root.val, root.right.val)
\`\`\`

## Designing a class in an interview
"Design" problems give you method names and ask you to choose the data inside. Decide what each method must cost, then pick containers that make it possible.

\`\`\`py
class RecentCounter:
    def __init__(self):
        self.times = []

    def ping(self, t):                      # count pings in the last 3000 ms
        self.times.append(t)
        while self.times[0] < t - 3000:
            self.times.pop(0)
        return len(self.times)

r = RecentCounter()
print(r.ping(1), r.ping(100), r.ping(3001), r.ping(3002))
\`\`\`

## None is the end of every chain
\`node.next\` on a node whose \`next\` is \`None\` is fine. \`None.next\` is an error: \`AttributeError: 'NoneType' object has no attribute 'next'\`. When you see that message, some pointer was \`None\` and you used it without checking.`,
  quiz: [
    {"q": "After `a = Node(1); b = a; b.val = 5`, what is `a.val`?", "a": ["1", "5", "None", "An error"], "ok": 1, "why": "`b = a` makes a second name for the same object."},
    {"q": "What does `AttributeError: 'NoneType' object has no attribute 'next'` mean?", "a": ["The class has no `next` field", "You used `.next` on something that was `None`", "The list is too long", "`next` is a reserved word"], "ok": 1, "why": "A pointer ran off the end of the chain. Check for `None` before following it."},
  ] },

{ id: "debugging", unit: "Python basics", title: "Errors and debugging", min: 10, body: `
Your code will be wrong often. That is normal. What separates people is how fast they find out **why**. This lesson is the method.

## Read the error from the bottom
Python prints the chain of calls and puts the actual problem on the **last line**.

\`\`\`py
def average(nums):
    return sum(nums) / len(nums)

try:
    average([])
except ZeroDivisionError as e:
    print("caught:", e)
\`\`\`

## The errors you will see most
- **IndexError: list index out of range**. You used \`a[i]\` with \`i\` equal to \`len(a)\` or more. Check loop bounds and \`i + 1\`.
- **KeyError**. The key is not in the dict. Use \`d.get(key, default)\` or check \`key in d\`.
- **TypeError: 'NoneType' ...**. A function returned \`None\` (a forgotten \`return\`), or \`list.sort()\` was assigned: \`a = a.sort()\` makes \`a\` None.
- **AttributeError: 'NoneType' has no attribute**. A pointer was \`None\`.
- **RecursionError**. The recursion has no base case, or never gets closer to it.
- **UnboundLocalError**. You assigned to an outer variable inside a function. Use \`nonlocal\`.
- **IndentationError**. Tabs and spaces mixed, or a block not indented.

\`\`\`py
d = {"a": 1}
print(d.get("b", 0))          # safe lookup

a = [3, 1, 2]
b = sorted(a)                 # returns a new list
a.sort()                      # sorts in place, returns None
print(a, b)
\`\`\`

## Print debugging that works
Print the **state at the top of each loop turn**, with labels. Then compare each line with what you expected, and find the first line that differs.

\`\`\`py
def longest_run(s):
    best = run = 1
    for i in range(1, len(s)):
        run = run + 1 if s[i] == s[i - 1] else 1
        best = max(best, run)
        print(f"i={i} ch={s[i]} run={run} best={best}")
    return best

print(longest_run("aabbbc"))
\`\`\`

## Make the input tiny
A failing test with 1,000 items teaches you nothing. Shrink it until it has 3 or 4 items and still fails. Then trace it by hand.

## assert: write down what must be true
\`\`\`py
def midpoint(lo, hi):
    assert lo <= hi, "range is empty"
    return (lo + hi) // 2

print(midpoint(2, 9))
\`\`\`

## A fixed routine when the answer is wrong
- Run the smallest example and write down the expected answer first.
- Print the variables each loop turn. Find the **first** wrong value.
- Look only at the line that produced it.
- Check the usual suspects: off-by-one in \`range\`, \`<\` versus \`<=\`, updating in the wrong order, a variable not reset, changing a list while looping over it.

In this app, **Step through** on any code block does the printing for you: it shows every variable after every line.`,
  quiz: [
    {"q": "`a = [3, 1, 2]; a = a.sort(); print(a[0])` fails. Why?", "a": ["`sort` needs an argument", "`a.sort()` returns `None`, so `a` is now `None`", "Lists cannot be sorted", "Index 0 does not exist"], "ok": 1, "why": "`sort()` works in place and returns `None`. Use `a.sort()` alone or `a = sorted(a)`."},
    {"q": "Your function gives a wrong answer on a big test. What is the best first move?", "a": ["Rewrite it", "Add more variables", "Shrink the input to a few items that still fail and trace it", "Try a different language"], "ok": 2, "why": "A tiny failing case can be traced by hand, line by line."},
  ] },

{ id: "lists", unit: "Core containers", title: "Lists and strings", min: 15, body: `
A **list** is an ordered row of boxes numbered from 0. It is Python's array.

\`\`\`py
a = [10, 20, 30, 40, 50]
print(a[0], a[-1])      # first, last
print(a[1:4])           # [20, 30, 40]  slice: start included, end excluded
print(a[::-1])          # reversed copy
a.append(60)            # add to the end      O(1)
last = a.pop()          # remove from the end O(1)
a.insert(0, 5)          # add at the front    O(n) everything shifts
print(a, last, len(a))
\`\`\`

## What is cheap and what is not
- Cheap, O(1): \`a[i]\`, \`a[i] = x\`, \`a.append(x)\`, \`a.pop()\`, \`len(a)\`.
- Expensive, O(n): \`x in a\`, \`a.insert(0, x)\`, \`a.pop(0)\`, \`a.index(x)\`, slicing, \`min\`, \`max\`, \`sum\`.

If you need "is x in here?" many times, a list is the wrong tool. Use a set.

## Building lists
\`\`\`py
squares = [x * x for x in range(5)]            # [0, 1, 4, 9, 16]
evens = [x for x in range(10) if x % 2 == 0]
grid = [[0] * 3 for _ in range(2)]              # 2 rows, 3 columns
grid[0][1] = 7
print(squares, evens, grid)
\`\`\`

Never write \`[[0] * 3] * 2\`. That makes two names for the **same** row.

## Strings are read-only lists of characters
Indexing and slicing work the same. To build a string, collect pieces in a list and join once.

\`\`\`py
s = "hello world"
words = s.split(" ")
print(words, "-".join(words), s[::-1], s.upper())

parts = []
for ch in s:
    if ch != "o":
        parts.append(ch)
print("".join(parts))
\`\`\`

Useful: \`ch.isalnum()\`, \`ch.isdigit()\`, \`ch.lower()\`, \`ord("a")\` → 97, \`chr(97)\` → \`"a"\`. The trick \`ord(ch) - ord("a")\` turns a letter into a number 0 to 25.`,
  quiz: [
    { q: "Which operation is O(n) on a Python list?", a: ["`a.append(x)`", "`a[i]`", "`a.pop()`", "`a.pop(0)`"], ok: 3, why: "Removing the first item shifts every other item one step left." },
    { q: "What is `[1, 2, 3, 4, 5][1:3]`?", a: ["[1, 2, 3]", "[2, 3]", "[2, 3, 4]", "[1, 2]"], ok: 1, why: "Slices include the start index and stop before the end index: indexes 1 and 2." },
  ] },

{ id: "dicts", unit: "Core containers", title: "Dictionaries and sets", min: 15, body: `
These two are the most important tools in interview Python. Both answer "have I seen this?" in O(1), where a list needs O(n).

## Set: a bag of unique values
\`\`\`py
seen = set()
seen.add(3)
seen.add(3)            # no effect, already there
print(3 in seen, 4 in seen, len(seen))

def has_duplicate(nums):
    seen = set()
    for n in nums:
        if n in seen:
            return True
        seen.add(n)
    return False

print(has_duplicate([1, 2, 3, 1]))
\`\`\`

## Dict: look up a value by its key
\`\`\`py
count = {}
for ch in "banana":
    count[ch] = count.get(ch, 0) + 1     # .get avoids a KeyError
print(count)

for key, value in count.items():
    print(key, value)
\`\`\`

## Shortcuts worth memorising
\`\`\`py
from collections import Counter, defaultdict

print(Counter("banana").most_common(1))   # [('a', 3)]

groups = defaultdict(list)                # missing keys start as []
for word in ["eat", "tea", "tan", "ate"]:
    groups["".join(sorted(word))].append(word)
print(dict(groups))
\`\`\`

## Rules
- Keys must be unchangeable: numbers, strings, tuples. A list cannot be a key; convert it with \`tuple(a)\`.
- \`d[key]\` on a missing key raises \`KeyError\`. Use \`d.get(key, default)\` or \`key in d\`.
- When a brute force has a nested loop that **searches** for something, a dict or set usually removes the inner loop. That one move turns O(n²) into O(n).`,
  quiz: [
    { q: "Why is `x in my_set` faster than `x in my_list`?", a: ["Sets are sorted", "Sets jump straight to where x would live using its hash", "Sets are smaller", "It is not faster"], ok: 1, why: "A set hashes the value to find its slot directly: O(1) on average. A list checks items one by one: O(n)." },
    { q: "Which of these can be a dictionary key?", a: ["`[1, 2]`", "`{1, 2}`", "`(1, 2)`", "`{'a': 1}`"], ok: 2, why: "Keys must be immutable. A tuple is; lists, sets and dicts are not." },
  ] },

{ id: "stackqueue", unit: "Core containers", title: "Stacks, queues and heaps", min: 12, body: `
Three ways to answer "which item comes out next?".

## Stack: last in, first out
A plain list. Push with \`append\`, pop with \`pop\`. Think of a pile of plates. Used for matching brackets, undo, and depth-first search.

\`\`\`py
def valid_brackets(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack

print(valid_brackets("{[()]}"), valid_brackets("(]"))
\`\`\`

## Queue: first in, first out
Use \`deque\`. A list's \`pop(0)\` is O(n); \`deque.popleft()\` is O(1). Used for breadth-first search.

\`\`\`py
from collections import deque
q = deque([1, 2])
q.append(3)
print(q.popleft(), q)
\`\`\`

## Heap: always hands you the smallest
\`heapq\` turns a list into a min-heap. Push and pop cost O(log n); peeking at \`h[0]\` is O(1). For a max-heap, push negated numbers.

\`\`\`py
import heapq
h = []
for x in [5, 1, 8, 3]:
    heapq.heappush(h, x)
print(heapq.heappop(h), heapq.heappop(h), h[0])

big = [-x for x in [5, 1, 8, 3]]
heapq.heapify(big)                 # O(n)
print(-heapq.heappop(big))         # 8
\`\`\`

Reach for a heap when a problem says "k largest", "k closest", or "repeatedly take the smallest".`,
  quiz: [
    { q: "You need to remove items from the front of a collection many times. Which should you use?", a: ["list with `pop(0)`", "`collections.deque` with `popleft()`", "set", "tuple"], ok: 1, why: "`deque.popleft()` is O(1). `list.pop(0)` shifts everything and is O(n)." },
  ] },

{ id: "grids", unit: "Core containers", title: "2D lists and grids", min: 10, body: `
A grid is a list of rows, and each row is a list. Boards, mazes, images and DP tables are all grids.

\`\`\`py
grid = [
    [1, 2, 3],
    [4, 5, 6],
]
R, C = len(grid), len(grid[0])
print(R, C, grid[1][2])        # row 1, column 2
\`\`\`

Always **row first, then column**: \`grid[r][c]\`. Mixing them up is the most common grid bug.

## Visiting every cell
\`\`\`py
grid = [[1, 2, 3], [4, 5, 6]]
total = 0
for r in range(len(grid)):
    for c in range(len(grid[0])):
        total += grid[r][c]
print(total)
print([row[1] for row in grid])          # one column
print([list(col) for col in zip(*grid)]) # swap rows and columns
\`\`\`

## Neighbours
Most grid problems move up, down, left and right. Write the four moves once and check bounds **before** reading the cell.

\`\`\`py
grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
R, C = len(grid), len(grid[0])
r, c = 0, 1
around = []
for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
    nr, nc = r + dr, c + dc
    if 0 <= nr < R and 0 <= nc < C:
        around.append(grid[nr][nc])
print(around)
\`\`\`

For eight directions add the four diagonals: \`(1, 1), (1, -1), (-1, 1), (-1, -1)\`.

## Building a grid
\`\`\`py
R, C = 2, 3
table = [[0] * C for _ in range(R)]      # correct
seen = [[False] * C for _ in range(R)]
table[1][2] = 7
print(table)
\`\`\`

Never write \`[[0] * C] * R\`: that repeats one row object R times, so changing one row changes them all.

## Rows, columns, diagonals and boxes
\`\`\`py
n = 3
g = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
print([g[i][i] for i in range(n)])            # main diagonal: r == c
print([g[i][n - 1 - i] for i in range(n)])    # other diagonal: r + c == n - 1
r, c = 4, 7
print((r // 3) * 3 + c // 3)                  # which 3x3 box of a 9x9 board
\`\`\`

Cells on the same "down-right" diagonal share \`r - c\`. Cells on the same "down-left" diagonal share \`r + c\`. That is how N-Queens checks diagonals in O(1).

## One number per cell
A cell \`(r, c)\` can be stored as \`r * C + c\`, and turned back with \`divmod\`.

\`\`\`py
C = 4
idx = 2 * C + 3
print(idx, divmod(idx, C))
\`\`\`

## Cost
Visiting every cell is O(R × C). That **is** the input size for a grid, so it counts as linear.`,
  quiz: [
    {"q": "In a grid with `R` rows and `C` columns, which check is correct before reading `grid[nr][nc]`?", "a": ["`0 <= nr <= R and 0 <= nc <= C`", "`0 <= nr < R and 0 <= nc < C`", "`nr < R and nc < C`", "`0 < nr < R and 0 < nc < C`"], "ok": 1, "why": "Valid indexes are 0 to R − 1 and 0 to C − 1. Negative indexes must be rejected too, because Python would silently wrap them."},
    {"q": "What is wrong with `[[0] * 3] * 2`?", "a": ["It makes 6 rows", "Both rows are the same list object", "It raises an error", "Nothing"], "ok": 1, "why": "The outer `* 2` repeats a reference to one row. Use a comprehension."},
  ] },

{ id: "sort-keys", unit: "Core containers", title: "Sorting with keys", min: 9, body: `
You rarely write a sort yourself. You call Python's, and tell it **what to sort by**. Sorting first is the opening move of many solutions.

\`\`\`py
nums = [5, 2, 9, 1]
print(sorted(nums))                   # new list
print(sorted(nums, reverse=True))
nums.sort()                           # in place, returns None
print(nums)
\`\`\`

## key: sort by something computed
\`key\` is a function applied to each item; items are ordered by its result.

\`\`\`py
words = ["pear", "fig", "banana"]
print(sorted(words, key=len))
print(sorted(words, key=lambda w: w[-1]))      # by last letter

people = [("Ann", 31), ("Bo", 25), ("Cy", 31)]
print(sorted(people, key=lambda p: p[1]))
\`\`\`

\`lambda p: p[1]\` is a tiny unnamed function: "given \`p\`, return \`p[1]\`".

## Several keys at once
Return a tuple. Tuples compare left to right, so the first element decides and later ones break ties. Negate a number to reverse just that part.

\`\`\`py
people = [("Ann", 31), ("Bo", 25), ("Cy", 31)]
print(sorted(people, key=lambda p: (-p[1], p[0])))   # oldest first, then name
\`\`\`

## The sort is stable
Items that compare equal keep their original order. So you can sort by the minor key first and the major key second.

## Sorting intervals, the classic
\`\`\`py
meetings = [[5, 8], [1, 3], [2, 4]]
meetings.sort()                         # by start, then end
print(meetings)
meetings.sort(key=lambda m: m[1])       # by end time
print(meetings)
\`\`\`

## min, max and friends take a key too
\`\`\`py
words = ["pear", "fig", "banana"]
print(max(words, key=len), min(words, key=len))

from collections import Counter
count = Counter("mississippi")
print(max(count, key=count.get))        # most common letter
print(sorted(count, key=lambda ch: (-count[ch], ch))[:2])
\`\`\`

## Sorting indexes instead of values
When you must remember where each value came from, sort the positions.

\`\`\`py
nums = [30, 10, 20]
order = sorted(range(len(nums)), key=lambda i: nums[i])
print(order)
\`\`\`

## Custom comparisons
When the rule is "a goes before b if ...", and no key captures it, use \`cmp_to_key\`.

\`\`\`py
from functools import cmp_to_key
nums = ["3", "30", "34", "5", "9"]
nums.sort(key=cmp_to_key(lambda a, b: -1 if a + b > b + a else 1))
print("".join(nums))                    # largest number you can form
\`\`\`

## Cost
Sorting n items is **O(n log n)** time and O(n) extra space. If your whole solution is "sort, then one pass", it is O(n log n).`,
  quiz: [
    {"q": "How do you sort `people = [(name, age), ...]` by age, oldest first, and by name for equal ages?", "a": ["`sorted(people, key=lambda p: (p[1], p[0]), reverse=True)`", "`sorted(people, key=lambda p: (-p[1], p[0]))`", "`sorted(people, key=lambda p: p[1])`", "`sorted(people, reverse=True)`"], "ok": 1, "why": "Negating the age reverses only that part; names stay ascending. Using `reverse=True` would reverse the names too."},
    {"q": "What does `nums.sort()` return?", "a": ["The sorted list", "A copy of the list", "`None`", "The smallest item"], "ok": 2, "why": "It sorts in place and returns `None`. `sorted(nums)` returns a new list."},
  ] },

{ id: "toolkit", unit: "Core containers", title: "The standard-library toolkit", min: 14, body: `
Python ships with containers and helpers that turn ten lines into one. Interviewers expect you to know these. All of them are available in this app's runner.

## Counter: count things
\`\`\`py
from collections import Counter
c = Counter("mississippi")
print(c["s"], c["z"])               # a missing key counts as 0
print(c.most_common(2))
print(Counter("listen") == Counter("silent"))   # anagram test
\`\`\`

## defaultdict: a dict that creates missing values
\`\`\`py
from collections import defaultdict
groups = defaultdict(list)
for word in ["eat", "tea", "tan", "ate", "nat"]:
    groups["".join(sorted(word))].append(word)
print(list(groups.values()))

graph = defaultdict(list)
for a, b in [(1, 2), (1, 3), (2, 3)]:
    graph[a].append(b)
    graph[b].append(a)
print(dict(graph))
\`\`\`

## deque: fast at both ends
\`list.pop(0)\` is O(n). A deque does it in O(1), which is why every BFS uses one.

\`\`\`py
from collections import deque
q = deque([1, 2, 3])
q.append(4); q.appendleft(0)
print(q.popleft(), q.pop(), list(q))
\`\`\`

## heapq: always get the smallest
\`\`\`py
import heapq
h = [5, 1, 8, 3]
heapq.heapify(h)                    # O(n)
heapq.heappush(h, 2)
print(heapq.heappop(h), heapq.heappop(h))
print(heapq.nlargest(2, [5, 1, 8, 3]), heapq.nsmallest(2, [5, 1, 8, 3]))

big = []                            # max-heap: push negatives
for v in [5, 1, 8]:
    heapq.heappush(big, -v)
print(-heapq.heappop(big))
\`\`\`

## bisect: binary search on a sorted list
\`\`\`py
from bisect import bisect_left, bisect_right, insort
a = [1, 3, 3, 7]
print(bisect_left(a, 3), bisect_right(a, 3))   # first 3, just past the last 3
insort(a, 5)                                   # insert, keeping it sorted
print(a)
\`\`\`

## itertools: loops you do not have to write
\`\`\`py
from itertools import permutations, combinations, product, accumulate
print(list(permutations([1, 2, 3], 2))[:3])
print(list(combinations("abc", 2)))
print(list(product([0, 1], repeat=2)))
print(list(accumulate([1, 2, 3, 4])))          # running totals
\`\`\`

## functools: remember answers
\`cache\` stores the result for each set of arguments. It turns slow recursion into dynamic programming in one line.

\`\`\`py
from functools import cache

@cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(80))
\`\`\`

## math and friends
\`\`\`py
import math
print(math.gcd(12, 18), math.lcm(4, 6), math.isqrt(17), math.comb(5, 2))
print(math.inf > 10 ** 100, float("-inf") < 0)
print(divmod(17, 5), abs(-3), round(2.675, 1))
\`\`\`

## Built-ins worth knowing by heart
\`\`\`py
a = [4, 9, 2]
print(sum(a), min(a), max(a), len(a))
print(list(reversed(a)), sorted(a))
print(list(enumerate(a, 1)))
print(list(zip(a, a[1:])))                     # neighbours as pairs
print(any(x > 8 for x in a), all(x > 1 for x in a))
\`\`\`

## Which one when
- Counting, anagrams, "most frequent": **Counter**
- Grouping, adjacency lists: **defaultdict(list)**
- BFS, sliding window maximum: **deque**
- "k largest", "next smallest", scheduling: **heapq**
- Sorted list lookups: **bisect**
- Brute force over all orders or subsets: **itertools**
- Recursive function that repeats work: **@cache**`,
  quiz: [
    {"q": "Why does BFS use `deque` instead of a list?", "a": ["A deque sorts itself", "`popleft()` is O(1), while `list.pop(0)` is O(n)", "Lists cannot hold tuples", "A deque uses no memory"], "ok": 1, "why": "Removing from the front of a list shifts every other item."},
    {"q": "`heapq` is a min-heap. How do you get the largest item first?", "a": ["Call `heapq.reverse()`", "Push the negated values and negate again when popping", "Sort after every push", "It is not possible"], "ok": 1, "why": "Negating flips the order, so the smallest negated value is the largest original."},
  ] },

{ id: "bigo", unit: "Thinking in cost", title: "Big-O: counting steps", min: 12, body: `
Big-O answers one question: **when the input gets 10 times bigger, how much more work is it?** You count steps, drop constants, and keep the fastest-growing term.

## The ladder, fastest to slowest
- **O(1)** constant. A dict lookup. Size does not matter.
- **O(log n)** halving. Binary search. A million items needs about 20 steps.
- **O(n)** one pass. A single loop.
- **O(n log n)** sorting.
- **O(n²)** every pair. Two nested loops.
- **O(2ⁿ)** every subset. Recursion that branches twice per item.
- **O(n!)** every ordering.

## How to read code for its cost
\`\`\`py
def example(nums):
    total = 0
    for x in nums:           # n steps
        total += x
    for a in nums:           # n times ...
        for b in nums:       # ... n steps each = n * n
            if a + b == 0:
                total += 1
    return total             # n + n*n  ->  O(n^2)

print(example([1, -1, 2]))
\`\`\`

- Loops **one after another** add: O(n) + O(n) = O(n).
- Loops **inside each other** multiply: O(n) × O(n) = O(n²).
- A loop that halves (\`n //= 2\`) is O(log n).
- Hidden loops count: \`x in list\`, slicing, \`sorted\`, \`max\` are all loops.

## Space
Extra memory you allocate. A few variables is O(1). A dict or list that can grow with the input is O(n). The recursion call stack counts too.

## The trick that makes interviews easier
The size limit tells you which cost is acceptable, and therefore which technique is expected.

- n ≤ 20 → O(2ⁿ) is fine → backtracking, try everything.
- n ≤ 5,000 → O(n²) is fine → nested loops or 2-D dynamic programming.
- n ≤ 100,000 → you need O(n) or O(n log n) → hash map, two pointers, sliding window, sorting, heap, binary search.
- n ≥ 10⁹ → O(log n) or O(1) → binary search or math.`,
  quiz: [
    { q: "A loop over n items that contains `if x in other_list` (also n items) costs:", a: ["O(n)", "O(n log n)", "O(n²)", "O(1)"], ok: 2, why: "`in` on a list is itself a loop, so this is a loop inside a loop." },
    { q: "The input size is up to 100,000. Which approach will be too slow?", a: ["One pass with a dict", "Sort then scan", "Check every pair", "Binary search"], ok: 2, why: "Every pair is 10¹⁰ steps. Roughly 10⁸ simple steps is the limit for a few seconds of Python." },
  ] },

{ id: "math", unit: "Thinking in cost", title: "Math you actually need", min: 12, body: `
Very little math shows up in interviews. This is nearly all of it.

## Digits of a number
\`% 10\` reads the last digit, \`// 10\` removes it.

\`\`\`py
def digit_sum(n):
    total = 0
    while n > 0:
        total += n % 10
        n //= 10
    return total

def reverse_number(n):
    out = 0
    while n > 0:
        out = out * 10 + n % 10
        n //= 10
    return out

print(digit_sum(1234), reverse_number(1234))
\`\`\`

## Divisors and primes
Divisors come in pairs (a, n / a), and one of each pair is at most √n. So you only need to test up to √n.

\`\`\`py
def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True

print([x for x in range(20) if is_prime(x)])
\`\`\`

## Greatest common divisor
Euclid's rule: gcd(a, b) = gcd(b, a % b), until b is 0.

\`\`\`py
def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

print(gcd(48, 18))
\`\`\`

## Handy facts
- Sum of 1 to n is \`n * (n + 1) // 2\`.
- Even/odd: \`n % 2 == 0\`.
- Midpoint of two indexes: \`(lo + hi) // 2\`.
- \`float("inf")\` and \`float("-inf")\` are good starting values for "smallest so far" and "largest so far".
- Wrap around a circle of size n with \`(i + 1) % n\`.

## Bits, in one minute
\`a & b\` and, \`a | b\` or, \`a ^ b\` xor, \`n >> 1\` halve, \`n << 1\` double. Xor of a number with itself is 0, so xor-ing a whole list cancels every pair and leaves the single odd one out.

\`\`\`py
def single(nums):
    out = 0
    for n in nums:
        out ^= n
    return out

print(single([4, 1, 2, 1, 2]), bin(10), 10 & 1, 10 >> 1)
\`\`\``,
  quiz: [
    { q: "To check if n is prime you only need to test divisors up to:", a: ["n", "n / 2", "√n", "log n"], ok: 2, why: "If n = a × b then one of a, b is at most √n, so a divisor would have shown up by then." },
  ] },

{ id: "space-amortised", unit: "Thinking in cost", title: "Space and amortised cost", min: 9, body: `
Time is half of every complexity answer. Interviewers always ask for the other half: **how much extra memory**?

## Space: count what you create
Extra space is the memory your code allocates **beyond the input**.

\`\`\`py
def total(nums):              # O(1) space: two numbers
    s = 0
    for v in nums:
        s += v
    return s

def doubled(nums):            # O(n) space: a new list
    return [v * 2 for v in nums]

def pairs(nums):              # O(n²) space
    return [(a, b) for a in nums for b in nums]

print(total([1, 2, 3]), doubled([1, 2, 3]), len(pairs([1, 2, 3])))
\`\`\`

- A few variables: **O(1)**.
- A list, set or dict that can hold every item: **O(n)**.
- A grid of n × n: **O(n²)**.
- A slice \`a[1:]\` is a copy: O(n) each time you make one.

## Recursion uses memory too
Every call that has not returned yet sits on the call stack. The space cost is the **deepest chain of calls**, not the number of calls.

\`\`\`py
def depth(n):
    return 0 if n == 0 else 1 + depth(n - 1)

print(depth(500))             # 500 frames stacked at the deepest point
\`\`\`

- Recursion down a list of n items: O(n) stack.
- Recursion on a balanced tree: O(log n) stack. On a lopsided tree: O(n).
- Python stops at about 1,000 nested calls by default. Deep recursion on a long list needs a loop instead.

## Trading space for time
The most common improvement in interviews is spending O(n) memory to remove a loop.

\`\`\`py
def has_duplicate_slow(nums):         # O(n²) time, O(1) space
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False

def has_duplicate_fast(nums):         # O(n) time, O(n) space
    seen = set()
    for v in nums:
        if v in seen:
            return True
        seen.add(v)
    return False

print(has_duplicate_slow([1, 2, 1]), has_duplicate_fast([1, 2, 1]))
\`\`\`

"In place" means O(1) extra space: you rearrange the input itself, usually with pointers and swaps.

## Amortised cost: expensive now and then
\`list.append\` is usually one step, but occasionally the list is full and Python copies everything into a bigger block. Because the block doubles each time, those copies are rare.

\`\`\`py
import sys
a, last = [], 0
for i in range(40):
    a.append(i)
    size = sys.getsizeof(a)
    if size != last:
        print(f"len {len(a):2d}: grew")
        last = size
\`\`\`

Add up all the copying across n appends and it comes to about 2n steps in total: **O(1) per append on average**. That average over a whole sequence of operations is called **amortised** cost.

## Other amortised O(1) operations
- \`dict\` and \`set\` insert (they resize the same way).
- Each item in a monotonic stack or sliding window: pushed once, popped once. A \`while\` inside a \`for\` is still O(n) in total when each item can be removed only once.

## Worst case, average case
- **Worst case** is the default meaning of Big-O.
- **Average case** matters for hash tables (O(1) average, O(n) if everything collides) and quicksort (O(n log n) average, O(n²) worst).
- Say which one you mean: "O(1) on average for the dict lookups".

## What to say
"Time is O(n) because each item is looked at once. Extra space is O(n) for the set; I could get O(1) space by sorting first, at the cost of O(n log n) time."`,
  quiz: [
    {"q": "A recursive function on a balanced binary tree with n nodes visits every node once. What is its extra space?", "a": ["O(1)", "O(log n)", "O(n)", "O(n²)"], "ok": 1, "why": "Space is the deepest chain of unfinished calls: the height of the tree, which is log n when balanced."},
    {"q": "Why is `list.append` called amortised O(1)?", "a": ["It is always exactly one step", "Occasional O(n) copies are rare enough that the average per append is constant", "It never copies", "Python guesses the final size"], "ok": 1, "why": "Capacity doubles, so total copying over n appends is about 2n."},
  ] },

{ id: "constraints", unit: "Thinking in cost", title: "Reading constraints", min: 8, body: `
Every problem states how big the input can be. That line tells you **which complexity will pass** before you write anything, and often which technique is expected.

## The rule of thumb
A judge allows roughly **10⁸ simple steps**. Python is slower, so aim for about 10⁷. Plug the largest n into your Big-O and see whether the number is below that.

\`\`\`py
import math
for n in (20, 500, 5000, 10 ** 5, 10 ** 6):
    print(f"n={n:>8}  n log n={n * math.log2(n):>12.0f}  n^2={n * n:>14}  2^n={'huge' if n > 30 else 2 ** n}")
\`\`\`

## From n to the intended solution
- **n ≤ 10**: O(n!) is fine. Try every ordering (permutations).
- **n ≤ 20**: O(2ⁿ) is fine. Try every subset; backtracking or bitmask DP.
- **n ≤ 100**: O(n³). Three nested loops, interval DP, all-pairs shortest paths.
- **n ≤ 2,000 – 5,000**: O(n²). Two nested loops, 2D DP on two strings.
- **n ≤ 10⁵ – 10⁶**: O(n log n) or O(n). Sorting, heap, binary search, hash map, two pointers, sliding window, prefix sums.
- **n ≤ 10⁹ or more**: O(log n) or O(1). Binary search on the answer, or a formula.

## Reading the other lines
- **"sorted"**: binary search or two pointers.
- **"values can be negative"**: a sliding window on sums will not work; think prefix sums with a hash map.
- **"values are between 1 and n"**: the values can be used as indexes (cyclic sort, marking).
- **"only lowercase letters"**: an array of 26 counts instead of a dict; the alphabet is a constant.
- **"answer may be large, return it modulo 1,000,000,007"**: it is a counting problem, usually DP.
- **"at most k"**: k is small; it may appear in the complexity, such as O(n log k).
- **A grid of at most 300 × 300**: 90,000 cells. One pass per cell is fine, a pass per pair of cells is not.
- **"in place" or "O(1) extra space"**: pointers and swaps, no extra containers.

## A worked example
"Given up to 100,000 numbers, find two that add up to a target."

- All pairs: 10¹⁰ / 2 checks. Far too slow.
- Sort, then two pointers: about 1.7 million steps. Passes.
- One pass with a set: 100,000 steps. Passes.

\`\`\`py
def two_sum_exists(nums, target):
    seen = set()
    for v in nums:
        if target - v in seen:
            return True
        seen.add(v)
    return False

print(two_sum_exists(list(range(100000)), 199997))
\`\`\`

## When no constraints are given
In a live interview, **ask**: "How large can the input get? Can values be negative? Can it be empty? Are there duplicates?" Asking is expected, and the answers pick your approach.

## What to say
"n goes up to 10⁵, so O(n²) is about 10¹⁰ and too slow. I need O(n log n) or better, which suggests sorting or a hash map."`,
  quiz: [
    {"q": "n can be 100,000. Which approach is too slow?", "a": ["One pass with a dict", "Sorting then one pass", "Checking every pair", "Binary search for each item"], "ok": 2, "why": "Every pair is about 5 × 10⁹ checks. The others are at most a few million steps."},
    {"q": "The constraints say n ≤ 18. What does that hint at?", "a": ["A greedy one-pass solution", "Trying all subsets (2ⁿ) is acceptable", "Binary search", "Nothing"], "ok": 1, "why": "2¹⁸ is about 260,000. Tiny limits usually mean exponential search is intended."},
  ] },

{ id: "numbers", unit: "Thinking in cost", title: "Logs, powers, binary and number limits", min: 10, body: `
A little arithmetic sits under every complexity claim. This lesson is that arithmetic, nothing more.

## Powers of two
Doubling gets large very quickly. Memorise three anchors: **2¹⁰ ≈ 1 thousand, 2²⁰ ≈ 1 million, 2³⁰ ≈ 1 billion**.

\`\`\`py
for k in (1, 2, 3, 4, 8, 10, 16, 20, 30, 32):
    print(k, 2 ** k)
\`\`\`

## Logarithm: how many times can I halve?
\`log₂(n)\` is the number of times you can cut n in half before reaching 1. It is the reverse of a power: \`2¹⁰ = 1024\`, so \`log₂(1024) = 10\`.

\`\`\`py
def halvings(n):
    steps = 0
    while n > 1:
        n //= 2
        steps += 1
    return steps

print(halvings(8), halvings(1024), halvings(1_000_000), halvings(10 ** 9))
\`\`\`

That is why binary search on a billion items needs about 30 steps, and why a balanced tree with a million nodes is only 20 levels deep. Whenever the remaining work is cut by a constant fraction each round, the count of rounds is O(log n).

## Sums you will meet
\`\`\`py
n = 100
print(sum(range(1, n + 1)), n * (n + 1) // 2)     # 1 + 2 + ... + n
print(sum(2 ** i for i in range(10)), 2 ** 10 - 1)   # 1 + 2 + 4 + ...
\`\`\`

- \`1 + 2 + … + n = n(n + 1)/2\`, which is O(n²). A loop whose inner loop runs 1, 2, 3 … n times is quadratic.
- \`1 + 2 + 4 + … + n\` is less than \`2n\`, which is O(n). Doubling work adds up to linear.
- \`n + n/2 + n/4 + …\` is also less than \`2n\`.

## Binary: how numbers are stored
A number is a row of bits; each position is worth twice the one to its right.

\`\`\`py
print(bin(13), int("1101", 2))      # 8 + 4 + 0 + 1
print(13 & 1, 13 >> 1, 1 << 4)      # last bit, halve, 2 to the power 4
print(13 & 7, 13 | 2, 13 ^ 13)      # and, or, xor
print(bin(13).count("1"))           # how many bits are set
\`\`\`

- \`x & 1\` is 1 when x is odd.
- \`x >> 1\` halves, \`x << 1\` doubles.
- A number n has about \`log₂(n)\` bits. That is why "loop over the bits" is O(log n).
- n items have 2ⁿ subsets, because each item is one bit: in or out.

## Integers in Python never overflow
\`\`\`py
print(2 ** 100)
print(10 ** 9 + 7)                  # the usual modulus in counting problems
print((10 ** 18) % (10 ** 9 + 7))
\`\`\`

Other languages wrap around at about 2 billion (32-bit) or 9 × 10¹⁸ (64-bit). Python does not, but very large numbers get slow, which is why problems ask for the answer **modulo 1,000,000,007**. Take the remainder after every addition and multiplication.

## Floats are approximate
\`\`\`py
print(0.1 + 0.2, 0.1 + 0.2 == 0.3)
print(abs((0.1 + 0.2) - 0.3) < 1e-9)
print(7 // 2, -7 // 2, int(-7 / 2), 7 % 3, -7 % 3)
\`\`\`

- Never compare floats with \`==\`. Compare the difference with a small tolerance, or stay in integers.
- \`//\` rounds **down**, so \`-7 // 2\` is \`-4\`. \`int(a / b)\` rounds toward zero.
- Use \`mid = (lo + hi) // 2\` and integer maths wherever you can.

## Infinity as a starting value
\`\`\`py
best = float("inf")
for v in [7, 3, 9]:
    best = min(best, v)
print(best, float("-inf") < -10 ** 100)
\`\`\``,
  quiz: [
    {"q": "About how many steps does binary search need on one billion sorted items?", "a": ["10", "30", "1,000", "31,623"], "ok": 1, "why": "2³⁰ is about a billion, so 30 halvings reach a single item."},
    {"q": "What is `-7 // 2` in Python?", "a": ["-3", "-4", "-3.5", "3"], "ok": 1, "why": "`//` rounds down toward negative infinity. `int(-7 / 2)` gives -3."},
  ] },

{ id: "brute-force", unit: "Problem solving", title: "Brute force first, then improve", min: 12, body: `
The freeze in interviews usually comes from hunting for the clever answer straight away. Do not. Start with the **obvious, slow solution**, say its cost, and then improve it with a short list of standard moves.

## Why brute force is the right first step
- It proves you understood the problem.
- It gives you something correct to compare against.
- Its nested loops show you exactly **which work is repeated**, and removing repeated work is what optimisation is.

## Example: the longest stretch without a repeated character
Brute force: try every start, extend while the characters are new.

\`\`\`py
def longest_slow(s):
    best = 0
    for i in range(len(s)):
        seen = set()
        for j in range(i, len(s)):
            if s[j] in seen:
                break
            seen.add(s[j])
            best = max(best, j - i + 1)
    return best

print(longest_slow("abcabcbb"))
\`\`\`

That is O(n²). What is repeated? After the stretch starting at \`i\` ends, the next start throws \`seen\` away and rebuilds almost the same set. Keep it instead, and move the left edge forward only as far as needed.

\`\`\`py
def longest_fast(s):
    last = {}                 # character -> last index seen
    best = left = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best

print(longest_fast("abcabcbb"))
\`\`\`

Now O(n). The idea did not come from inspiration. It came from asking what the slow version recomputes.

## The standard moves
Ask these in order when you have a slow solution:

- **Am I searching a list repeatedly?** Put it in a set or dict: O(n) lookup becomes O(1).
- **Would it be easier if the input were sorted?** Sorting costs O(n log n) and unlocks two pointers and binary search.
- **Am I recomputing a sum or count over a range?** Precompute prefix sums, or slide a window and adjust by one item.
- **Am I solving the same sub-problem again?** Store the answer (memoisation, DP).
- **Do I only ever need the smallest or largest so far?** Keep one variable, or a heap.
- **Is the answer a number in a range, and can I test a guess quickly?** Binary search on the answer.
- **Can a choice made now never hurt later?** Greedy.

## Check the fast version against the slow one
Because the brute force is simple, it is almost certainly right. Use it to test the clever one on many small random inputs.

\`\`\`py
import random

def longest_slow(s):
    best = 0
    for i in range(len(s)):
        seen = set()
        for j in range(i, len(s)):
            if s[j] in seen:
                break
            seen.add(s[j])
            best = max(best, j - i + 1)
    return best

def longest_fast(s):
    last, best, left = {}, 0, 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best

random.seed(7)
for _ in range(500):
    s = "".join(random.choice("abc") for _ in range(random.randint(0, 8)))
    assert longest_slow(s) == longest_fast(s), s
print("500 random tests agree")
\`\`\`

## What to say out loud
"The straightforward way is to check every pair, which is O(n²). The repeated work is the inner search, so let me see if a hash map removes it."

Saying this buys you thinking time, shows a method, and earns credit even if the optimal answer does not arrive.

## If nothing better appears
Write the brute force anyway. A correct slow solution with a clear complexity statement scores far above a blank page.`,
  quiz: [
    {"q": "Your brute force has an inner loop that searches for a matching value. What is the first thing to try?", "a": ["Recursion", "A set or dict so the search is O(1)", "Sorting twice", "A bigger computer"], "ok": 1, "why": "Replacing a linear search with a hash lookup is the most common optimisation of all."},
    {"q": "Why keep the slow solution after finding a fast one?", "a": ["To submit both", "To test the fast one against it on small random inputs", "It is faster on big inputs", "No reason"], "ok": 1, "why": "A simple, obviously correct version is the best checker for a clever one."},
  ] },

{ id: "invariants", unit: "Problem solving", title: "Loop invariants and tracing by hand", min: 10, body: `
How do you **know** a loop is right without running it? You state one fact that is true every time the loop comes back to the top. That fact is called an **invariant**. Every pointer technique in this app is built on one.

## A first invariant
\`\`\`py
def largest(nums):
    best = nums[0]
    for i in range(1, len(nums)):
        # invariant: best is the largest of nums[0..i-1]
        if nums[i] > best:
            best = nums[i]
    return best

print(largest([4, 9, 2, 7]))
\`\`\`

Check three things:
- **Start**: before the first turn, \`best = nums[0]\` is the largest of the first one item. True.
- **Keep**: if it was true for the first \`i\` items, the \`if\` makes it true for \`i + 1\` items.
- **End**: when the loop stops, \`i\` has passed the last index, so \`best\` is the largest of everything.

## Invariants decide < versus <=
Binary search goes wrong on its boundaries. Pick the invariant first and the boundaries follow.

\`\`\`py
def search(a, target):
    lo, hi = 0, len(a) - 1
    # invariant: if target is in a, its index is in [lo, hi]
    while lo <= hi:                 # the range still has at least one item
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid + 1            # mid is ruled out, keep the invariant
        else:
            hi = mid - 1
    return -1

print(search([1, 3, 5, 7, 9], 7), search([1, 3, 5, 7, 9], 4))
\`\`\`

Because the range is \`[lo, hi]\` with both ends included, it is empty exactly when \`lo > hi\`, so the loop is \`while lo <= hi\`. Nothing to memorise.

## Regions as invariants
In-place array code keeps the array split into regions with a meaning each.

\`\`\`py
def move_zeroes(a):
    write = 0
    # invariant: a[0..write-1] holds the non-zero values seen so far, in order
    for read in range(len(a)):
        if a[read] != 0:
            a[write], a[read] = a[read], a[write]
            write += 1
    return a

print(move_zeroes([0, 1, 0, 3, 12]))
\`\`\`

## Tracing by hand
Before you say "done", run your code on paper. Make a table: one row per loop turn, one column per variable.

For \`move_zeroes([0, 1, 0, 3])\`:

- read 0: value 0, nothing. write = 0. \`[0, 1, 0, 3]\`
- read 1: value 1, swap with index 0. write = 1. \`[1, 0, 0, 3]\`
- read 2: value 0, nothing. write = 1.
- read 3: value 3, swap with index 1. write = 2. \`[1, 3, 0, 0]\`

Trace with a **small** input that still has the awkward parts: a zero at the start, two zeroes together.

## Will the loop end?
For every \`while\`, name the quantity that gets smaller each turn: \`hi - lo\` shrinks, \`n\` halves, the pointer moves forward. If you cannot name one, you may have an infinite loop.

\`\`\`py
def digits(n):
    count = 0
    while n > 0:        # n shrinks every turn, so this ends
        n //= 10
        count += 1
    return count

print(digits(90210))
\`\`\`

## What to say
"I will keep \`write\` as the boundary: everything before it is final. Let me trace \`[0, 1, 0, 3]\` to check."

Interviewers score this highly: it shows you verify your own code.`,
  quiz: [
    {"q": "What is a loop invariant?", "a": ["A variable that never changes", "A statement that is true at the start of every loop turn", "The loop's exit condition", "A constant"], "ok": 1, "why": "It holds before the loop, is preserved by each turn, and at the end it gives you the answer."},
    {"q": "With the range `[lo, hi]` (both ends included), when is it empty?", "a": ["`lo == hi`", "`lo > hi`", "`lo >= hi`", "`lo == 0`"], "ok": 1, "why": "`lo == hi` still contains one item. So the loop condition is `lo <= hi`."},
  ] },

{ id: "edge-cases", unit: "Problem solving", title: "Edge cases and testing your own code", min: 9, body: `
Most wrong answers pass the example in the problem and fail on an input the author did not think about. Have a fixed list of inputs you **always** try.

## The checklist
- **Empty**: \`[]\`, \`""\`, \`None\`, zero.
- **One item**: \`[5]\`, \`"a"\`, a single node.
- **Two items**: the smallest case where order matters.
- **All the same**: \`[2, 2, 2]\`.
- **Already sorted, and sorted backwards**.
- **Duplicates** where the examples had none.
- **Negative numbers and zero** where the examples were positive.
- **The answer at the very start or the very end**.
- **No answer exists**: what should be returned?
- **Largest size**: will it finish in time?

## Watching one function fail
\`\`\`py
def average_bad(nums):
    return sum(nums) / len(nums)

def average(nums):
    if not nums:
        return 0
    return sum(nums) / len(nums)

for case in ([4, 6], [5], []):
    print(case, average(case))
\`\`\`

## Off-by-one: the commonest bug
\`\`\`py
a = [10, 20, 30, 40]
print(list(range(len(a))))            # 0..3: every index
print(list(range(len(a) - 1)))        # 0..2: every index that has a right neighbour
print(a[1:3], len(a[1:3]))            # stop is excluded: length is 3 - 1
pairs = [(a[i], a[i + 1]) for i in range(len(a) - 1)]
print(pairs)
\`\`\`

Whenever you write \`i + 1\` or \`i - 1\`, ask what happens at the last and first index.

## By structure
- **Strings**: empty, one character, all the same character, spaces, upper and lower case.
- **Linked lists**: empty, one node, two nodes, the target at the head, the target at the tail.
- **Trees**: empty, a single node, a tree that is one long chain to the left.
- **Graphs**: no edges, a node pointing to itself, a cycle, pieces that are not connected.
- **Grids**: one row, one column, one cell.
- **Numbers**: 0, 1, negatives, the largest allowed value.

## Small tests you can run
Write the expected answers down **before** you run the code.

\`\`\`py
def is_palindrome(s):
    kept = [ch.lower() for ch in s if ch.isalnum()]
    return kept == kept[::-1]

tests = [("", True), ("a", True), ("ab", False), ("Aa", True),
         ("A man, a plan, a canal: Panama", True), ("race a car", False)]
for text, want in tests:
    got = is_palindrome(text)
    print("ok  " if got == want else "FAIL", repr(text), got)
\`\`\`

## Changing something while looping over it
\`\`\`py
nums = [1, 2, 2, 3]
for v in nums[:]:             # loop over a copy
    if v == 2:
        nums.remove(v)
print(nums)
print([v for v in [1, 2, 2, 3] if v != 2])    # or build a new list
\`\`\`

Removing from the list you are looping over skips items. Loop over a copy, or build a new list.

## Before you say "done" in an interview
- Trace the given example by hand.
- Try the empty case and the one-item case.
- State the time and space complexity.
- Mention anything you assumed: "I assumed the input always has at least one number."

In the Problems section of this app, add \`print(...)\` lines with these cases under your solution and press **Run** before you look at the walkthrough.`,
  quiz: [
    {"q": "Which input should you test first after the given example?", "a": ["The largest possible input", "The empty input and a single item", "A random input", "The same example again"], "ok": 1, "why": "Empty and single-item inputs break more solutions than anything else, and they take seconds to check."},
    {"q": "How many items does `range(len(a) - 1)` produce for a list of 4 items?", "a": ["4", "3", "5", "2"], "ok": 1, "why": "0, 1, 2: every index that has a neighbour to its right."},
  ] },

{ id: "recursion", unit: "Recursion", title: "Recursion: functions that call themselves", min: 18, body: `
A recursive function solves a problem by handing a **smaller copy** of it to itself. Every recursive function has exactly two parts:

- **Base case**: the input is so small you can answer directly. Without it, the function never stops.
- **Recursive case**: do one small piece of work and trust the function to handle the rest.

\`\`\`py
def countdown(n):
    if n == 0:              # base case
        print("go")
        return
    print(n)
    countdown(n - 1)        # smaller problem

countdown(3)
\`\`\`

## The call stack
Each call waits for the call it made. They pile up, then finish in reverse order. Step through this one and watch the frames stack up and unwind.

\`\`\`py
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(4))
\`\`\`

\`factorial(4)\` waits on \`factorial(3)\`, which waits on \`factorial(2)\`, which waits on \`factorial(1)\`. That returns 1, then 2 × 1, then 3 × 2, then 4 × 6.

## The leap of faith
Do not trace every call in your head. Ask three questions:

- What is the smallest input, and what is its answer?
- If the function already worked for a smaller input, how would I use that result?
- Does every call move toward the base case?

\`\`\`py
def total(nums):
    if not nums:
        return 0
    return nums[0] + total(nums[1:])

def reverse(s):
    if len(s) <= 1:
        return s
    return reverse(s[1:]) + s[0]

print(total([4, 5, 6]), reverse("abc"))
\`\`\`

## Branching recursion and why it explodes
When a function calls itself twice, the calls form a tree. Fibonacci recomputes the same values again and again: O(2ⁿ).

\`\`\`py
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(6))
\`\`\`

## Memoisation: remember answers
Store each result the first time. Every distinct input is now computed once: O(n). This idea **is** dynamic programming.

\`\`\`py
def fib(n, memo={}):
    if n < 2:
        return n
    if n not in memo:
        memo[n] = fib(n - 1, memo) + fib(n - 2, memo)
    return memo[n]

print(fib(50))
\`\`\`

## Choose / explore / un-choose
To generate every combination, make a choice, recurse, then undo it. This is backtracking.

\`\`\`py
def subsets(nums):
    result, path = [], []
    def go(i):
        if i == len(nums):
            result.append(path[:])     # copy!
            return
        path.append(nums[i])           # choose
        go(i + 1)                      # explore
        path.pop()                     # un-choose
        go(i + 1)
    go(0)
    return result

print(subsets([1, 2, 3]))
\`\`\``,
  quiz: [
    { q: "What happens if a recursive function has no base case?", a: ["It returns None", "It runs forever until Python raises RecursionError", "It returns 0", "Nothing"], ok: 1, why: "Calls keep piling onto the call stack until Python's depth limit (about 1,000) is hit." },
    { q: "Plain recursive Fibonacci is slow because:", a: ["Recursion is always slow", "It recomputes the same sub-answers many times", "Addition is slow", "It uses too much memory"], ok: 1, why: "`fib(n-2)` is computed inside both `fib(n)` and `fib(n-1)`, and so on down. Memoisation fixes it." },
  ] },

{ id: "sorting", unit: "Sorting and searching", title: "Sorting from scratch", min: 20, body: `
In real code you call \`sorted(a)\` or \`a.sort()\`, both O(n log n). But writing the classic sorts once teaches loops, swaps, recursion and merging. Open **Visualize → Sorting** to watch each of these move.

## Bubble sort: O(n²)
Walk the list and swap neighbours that are out of order. After each pass the largest remaining value has "bubbled" to the end.

\`\`\`py
def bubble_sort(a):
    n = len(a)
    for end in range(n - 1, 0, -1):
        swapped = False
        for i in range(end):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swapped = True
        if not swapped:
            break
    return a

print(bubble_sort([5, 2, 9, 1, 6]))
\`\`\`

## Selection sort: O(n²)
Find the smallest remaining value and put it next in line.

\`\`\`py
def selection_sort(a):
    for i in range(len(a)):
        smallest = i
        for j in range(i + 1, len(a)):
            if a[j] < a[smallest]:
                smallest = j
        a[i], a[smallest] = a[smallest], a[i]
    return a

print(selection_sort([5, 2, 9, 1, 6]))
\`\`\`

## Insertion sort: O(n²), fast on nearly sorted input
Like sorting cards in your hand: take the next card and slide it left until it fits.

\`\`\`py
def insertion_sort(a):
    for i in range(1, len(a)):
        card = a[i]
        j = i - 1
        while j >= 0 and a[j] > card:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = card
    return a

print(insertion_sort([5, 2, 9, 1, 6]))
\`\`\`

## Merge sort: O(n log n)
Split in half, sort each half (recursion), merge the two sorted halves with two pointers. Halving gives log n levels; each level does n work.

\`\`\`py
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]

print(merge_sort([5, 2, 9, 1, 6]))
\`\`\`

## Quick sort: O(n log n) on average
Pick a pivot, move smaller values to its left and larger to its right, then sort each side.

\`\`\`py
def quick_sort(a, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo >= hi:
        return a
    pivot, p = a[hi], lo
    for i in range(lo, hi):
        if a[i] < pivot:
            a[i], a[p] = a[p], a[i]
            p += 1
    a[p], a[hi] = a[hi], a[p]
    quick_sort(a, lo, p - 1)
    quick_sort(a, p + 1, hi)
    return a

print(quick_sort([5, 2, 9, 1, 6]))
\`\`\`

## Sorting in practice
\`\`\`py
people = [("Ravi", 31), ("Asha", 25), ("Meera", 31)]
print(sorted(people, key=lambda p: p[1]))               # by age
print(sorted(people, key=lambda p: (-p[1], p[0])))      # age descending, then name
nums = [3, 1, 2]
nums.sort(reverse=True)                                 # in place
print(nums)
\`\`\`

Sorting first is often the unlock: once data is ordered you can use two pointers, binary search, or merge neighbours.`,
  quiz: [
    { q: "Why is merge sort O(n log n)?", a: ["It has two nested loops", "It halves the list log n times and does n work to merge at each level", "It uses a hash map", "It only looks at half the items"], ok: 1, why: "log n levels of splitting, n items merged per level." },
    { q: "What does `sorted(words, key=len)` do?", a: ["Sorts alphabetically", "Sorts by word length", "Returns the lengths", "Sorts in place"], ok: 1, why: "`key` is a function applied to each item to decide the order. `sorted` returns a new list." },
  ] },

{ id: "binarysearch", unit: "Sorting and searching", title: "Binary search", min: 12, body: `
If the data is **sorted**, you never need to look at everything. Check the middle, throw away the half that cannot contain the answer, repeat. Each step halves the search space: O(log n).

\`\`\`py
def binary_search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1          # answer is to the right
        else:
            hi = mid - 1          # answer is to the left
    return -1

print(binary_search([1, 3, 5, 7, 9, 11], 7))
\`\`\`

## The three lines people get wrong
- \`while lo <= hi\` — with \`<\` you skip the last candidate.
- \`lo = mid + 1\` and \`hi = mid - 1\` — without the ±1 the loop can run forever.
- The list must be sorted. If it is not, sort it first (O(n log n)) or use a set.

## Finding a boundary
Often you want "the first position where something becomes true", not an exact match.

\`\`\`py
def first_at_least(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo

print(first_at_least([1, 3, 3, 3, 8], 3), first_at_least([1, 3, 8], 5))
\`\`\`

## Binary search on the answer
When a problem asks for "the minimum speed / capacity / size such that it works", and bigger values always work once a value works, binary search over the **answer** and test each guess with a simple loop.`,
  quiz: [
    { q: "Binary search on 1,000,000 sorted items needs about how many checks?", a: ["20", "1,000", "500,000", "1,000,000"], ok: 0, why: "Each check halves the range, and 2²⁰ is about a million." },
  ] },

{ id: "linked", unit: "Pointers and trees", title: "Linked lists and pointers", min: 12, body: `
A linked list is a chain of nodes. Each node holds a value and a pointer to the next node. There are no indexes: to reach the 5th node you walk from the head.

\`\`\`py
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

head = ListNode(1, ListNode(2, ListNode(3)))

cur = head
while cur:               # walk until None
    print(cur.val)
    cur = cur.next
\`\`\`

## Reversing: the essential pointer exercise
Step through this and watch three arrows move. Save the next node, flip the pointer, advance.

\`\`\`py
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def reverse(head):
    prev = None
    cur = head
    while cur:
        nxt = cur.next      # save
        cur.next = prev     # flip
        prev = cur          # advance
        cur = nxt
    return prev

head = reverse(ListNode(1, ListNode(2, ListNode(3))))
print(head.val, head.next.val, head.next.next.val)
\`\`\`

## Two tools that solve most list problems
- **Dummy node**: create a fake head so you never special-case an empty list. Return \`dummy.next\`.
- **Fast and slow pointers**: slow moves 1 step, fast moves 2. When fast reaches the end, slow is in the middle. If they ever meet, there is a cycle.`,
  quiz: [
    { q: "Fast pointer moves 2 steps, slow moves 1. When fast reaches the end, slow is:", a: ["At the head", "At the middle", "At the end", "One before the end"], ok: 1, why: "Slow has covered half the distance fast has." },
  ] },

{ id: "trees", unit: "Pointers and trees", title: "Trees and graphs: DFS and BFS", min: 18, body: `
A **binary tree** node has a value and up to two children. Trees are recursive by nature: each child is itself the root of a smaller tree. So tree code is short recursion.

\`\`\`py
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

root = TreeNode(1, TreeNode(2, TreeNode(4)), TreeNode(3))

def depth(node):
    if not node:                 # base case: empty tree
        return 0
    return 1 + max(depth(node.left), depth(node.right))

print(depth(root))
\`\`\`

## Depth-first search (DFS)
Go as deep as possible, then back up. Uses recursion (or a stack). The order you "visit" the node gives three traversals: before the children (preorder), between them (inorder), after them (postorder). Inorder on a binary **search** tree gives sorted values.

\`\`\`py
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val; self.left = left; self.right = right

def inorder(node, out):
    if not node:
        return
    inorder(node.left, out)
    out.append(node.val)
    inorder(node.right, out)

root = TreeNode(4, TreeNode(2, TreeNode(1), TreeNode(3)), TreeNode(6))
out = []
inorder(root, out)
print(out)
\`\`\`

## Breadth-first search (BFS)
Visit level by level with a queue. BFS finds the **shortest path** when every step costs the same.

\`\`\`py
from collections import deque

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val; self.left = left; self.right = right

def levels(root):
    out, q = [], deque([root] if root else [])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        out.append(level)
    return out

print(levels(TreeNode(1, TreeNode(2, TreeNode(4)), TreeNode(3))))
\`\`\`

## Graphs
A graph is nodes joined by edges, with no root and possibly cycles. Store it as a dict of neighbours. The only new rule compared with trees: keep a **visited** set so you never loop forever.

\`\`\`py
from collections import deque

graph = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}

def bfs(start):
    seen, order, q = {start}, [], deque([start])
    while q:
        node = q.popleft()
        order.append(node)
        for nxt in graph[node]:
            if nxt not in seen:
                seen.add(nxt)
                q.append(nxt)
    return order

print(bfs("A"))
\`\`\`

A grid is a graph too: each cell is a node, and its neighbours are up, down, left and right.

Open **Visualize → Trees** and **Visualize → Graphs** to watch these traversals animate.`,
  quiz: [
    { q: "Which traversal finds the shortest path in an unweighted graph?", a: ["DFS", "BFS", "Inorder", "Postorder"], ok: 1, why: "BFS explores in rings of increasing distance, so the first time it reaches a node is by a shortest route." },
    { q: "What must graph traversal track that tree traversal does not?", a: ["The depth", "A visited set", "The root", "The node values"], ok: 1, why: "Graphs can have cycles. Without a visited set you would revisit nodes forever." },
  ] },
];
