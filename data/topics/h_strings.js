T("Strings", "string-basics", "String techniques", "mostly O(n)", `
\`\`\`py
from collections import Counter

def is_palindrome(s):
    t = [c.lower() for c in s if c.isalnum()]
    return t == t[::-1]

def is_anagram(a, b):
    return Counter(a) == Counter(b)

def group_anagrams(words):
    groups = {}
    for w in words:
        groups.setdefault("".join(sorted(w)), []).append(w)
    return list(groups.values())

def longest_palindrome(s):             # expand around each of the 2n - 1 centres: O(n²)
    best = ""
    for i in range(len(s)):
        for l, r in ((i, i), (i, i + 1)):
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l -= 1; r += 1
            if r - l - 1 > len(best):
                best = s[l + 1:r]
    return best

def compress(s):                       # run-length encoding
    out, i = [], 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        out.append(s[i] + (str(j - i) if j - i > 1 else ""))
        i = j
    return "".join(out)

def atoi(s):
    s = s.strip()
    sign = -1 if s[:1] == "-" else 1
    num = 0
    for ch in s[1:] if s[:1] in "+-" else s:
        if not ch.isdigit():
            break
        num = num * 10 + int(ch)
    return max(-2**31, min(2**31 - 1, sign * num))

print(is_palindrome("A man, a plan, a canal: Panama"), is_anagram("listen", "silent"))
print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))
print(longest_palindrome("babad"), compress("aaabccdddd"), atoi("  -42abc"))
\`\`\`

- Strings are immutable. Build a list and \`"".join\` it; \`s += ch\` in a loop is O(n²).
- A count of 26 letters as a tuple is a hashable signature for anagrams without sorting.
- \`ord("a")\` is 97; \`chr(ord("a") + 1)\` is \`"b"\`.
- **Rotation check**: \`b\` is a rotation of \`a\` when the lengths match and \`b in a + a\`.
- **Stack decoding** (\`3[a2[c]]\`): push the current string and count at \`[\`, pop and repeat at \`]\`.`);

T("Strings", "kmp", "KMP string matching", "O(n + m)", `
The naive search restarts after a mismatch. KMP never moves backwards in the text: a table tells it how much of the pattern still matches.

\`lps[i]\` is the length of the longest proper prefix of \`pattern[:i + 1]\` that is also its suffix.

\`\`\`py
def build_lps(p):
    lps, k = [0] * len(p), 0
    for i in range(1, len(p)):
        while k and p[i] != p[k]:
            k = lps[k - 1]             # fall back to a shorter border
        if p[i] == p[k]:
            k += 1
        lps[i] = k
    return lps

def find_all(text, p):
    lps, k, out = build_lps(p), 0, []
    for i, ch in enumerate(text):
        while k and ch != p[k]:
            k = lps[k - 1]
        if ch == p[k]:
            k += 1
        if k == len(p):
            out.append(i - k + 1)
            k = lps[k - 1]
    return out

def repeated_pattern(s):               # is s made of a repeated block?
    k = build_lps(s)[-1]
    return k > 0 and len(s) % (len(s) - k) == 0

print(build_lps("aabaaab"), find_all("abababcabab", "abab"), repeated_pattern("abcabcabc"))
\`\`\`

The same table gives: the shortest palindrome by adding characters in front (\`lps\` of \`s + "#" + reversed s\`), and the longest prefix that is also a suffix.`);

T("Strings", "rabin-karp", "Rabin-Karp and rolling hash", "O(n + m) average", `
Hash the pattern, then slide a window over the text updating the hash in O(1). Compare the strings only when the hashes match.

\`\`\`py
def find(text, p, base=256, mod=1_000_000_007):
    n, m = len(text), len(p)
    if m > n:
        return -1
    high = pow(base, m - 1, mod)
    hp = ht = 0
    for i in range(m):
        hp = (hp * base + ord(p[i])) % mod
        ht = (ht * base + ord(text[i])) % mod
    for i in range(n - m + 1):
        if hp == ht and text[i:i + m] == p:
            return i
        if i + m < n:
            ht = ((ht - ord(text[i]) * high) * base + ord(text[i + m])) % mod
    return -1

def longest_repeated_substring(s):     # binary search the length, hash every window
    def has(length):
        seen = set()
        for i in range(len(s) - length + 1):
            w = s[i:i + length]        # Python hashes the slice; a rolling hash avoids the copy
            if w in seen:
                return w
            seen.add(w)
        return ""
    lo, hi, best = 1, len(s) - 1, ""
    while lo <= hi:
        mid = (lo + hi) // 2
        w = has(mid)
        if w:
            best, lo = w, mid + 1
        else:
            hi = mid - 1
    return best

print(find("the quick brown fox", "brown"), longest_repeated_substring("banana"))
\`\`\`

Use a rolling hash for: repeated DNA sequences, longest duplicate substring, comparing many substrings for equality in O(1) each (with prefix hashes).`);

T("Strings", "z-manacher", "Z algorithm and Manacher's algorithm", "O(n)", `
**Z array**: \`z[i]\` is the length of the longest substring starting at i that matches a prefix of the string. Search by building Z for \`pattern + "$" + text\`.

\`\`\`py
def z_array(s):
    n, l, r = len(s), 0, 0
    z = [0] * n
    for i in range(1, n):
        if i < r:
            z[i] = min(r - i, z[i - l])       # reuse what the current match box already knows
        while i + z[i] < n and s[z[i]] == s[i + z[i]]:
            z[i] += 1
        if i + z[i] > r:
            l, r = i, i + z[i]
    return z

def z_find(text, p):
    z = z_array(p + "$" + text)
    return [i - len(p) - 1 for i in range(len(p) + 1, len(z)) if z[i] == len(p)]

print(z_array("aabxaab"), z_find("abababcabab", "abab"))
\`\`\`

**Manacher**: the longest palindromic substring in O(n). Insert separators so every palindrome has odd length, then reuse the mirror of each centre inside the rightmost palindrome found so far.

\`\`\`py
def manacher(s):
    t = "#" + "#".join(s) + "#"
    p, centre, right = [0] * len(t), 0, 0
    for i in range(len(t)):
        if i < right:
            p[i] = min(right - i, p[2 * centre - i])
        while i - p[i] - 1 >= 0 and i + p[i] + 1 < len(t) and t[i - p[i] - 1] == t[i + p[i] + 1]:
            p[i] += 1
        if i + p[i] > right:
            centre, right = i, i + p[i]
    k = max(range(len(t)), key=p.__getitem__)
    return s[(k - p[k]) // 2:(k + p[k]) // 2]

print(manacher("forgeeksskeegfor"))
\`\`\``);

T("Strings", "suffix-aho", "Suffix array, Aho-Corasick, Boyer-Moore", "varies", `
- **Suffix array**: all suffixes of a string in sorted order, stored as their start positions. Any substring is a prefix of some suffix, so you can binary search for it. Neighbouring suffixes share long prefixes (the LCP array), which gives the longest repeated substring and the number of distinct substrings.
- **Aho-Corasick**: search for many patterns at once. Build a trie of the patterns and add "failure links" (KMP generalised to a trie). One pass over the text finds every match.
- **Boyer-Moore**: compare the pattern from its last character and skip ahead using the mismatched character; often sub-linear in practice.
- **Suffix tree / automaton**: a compressed trie of all suffixes; O(n) to build, but long to code. Know that it exists.

\`\`\`py
def suffix_array(s):                   # simple O(n² log n) version; fine for interviews
    return sorted(range(len(s)), key=lambda i: s[i:])

def lcp_array(s, sa):
    def common(a, b):
        k = 0
        while a + k < len(s) and b + k < len(s) and s[a + k] == s[b + k]:
            k += 1
        return k
    return [common(sa[i - 1], sa[i]) for i in range(1, len(sa))]

def distinct_substrings(s):
    sa = suffix_array(s)
    return len(s) * (len(s) + 1) // 2 - sum(lcp_array(s, sa))

from collections import deque
def aho_corasick(text, words):
    trie, fail, out = [{}], [0], [[]]
    for w in words:
        node = 0
        for ch in w:
            if ch not in trie[node]:
                trie[node][ch] = len(trie)
                trie.append({}); fail.append(0); out.append([])
            node = trie[node][ch]
        out[node].append(w)
    q = deque(trie[0].values())
    while q:
        u = q.popleft()
        for ch, v in trie[u].items():
            f = fail[u]
            while f and ch not in trie[f]:
                f = fail[f]
            fail[v] = trie[f].get(ch, 0)
            out[v] += out[fail[v]]
            q.append(v)
    found, node = [], 0
    for i, ch in enumerate(text):
        while node and ch not in trie[node]:
            node = fail[node]
        node = trie[node].get(ch, 0)
        found += [(i - len(w) + 1, w) for w in out[node]]
    return found

print(suffix_array("banana"), distinct_substrings("banana"))
print(aho_corasick("ushers", ["he", "she", "his", "hers"]))
\`\`\``);
