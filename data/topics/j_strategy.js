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
