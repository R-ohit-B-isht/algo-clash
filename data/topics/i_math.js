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
