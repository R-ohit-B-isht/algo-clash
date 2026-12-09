# Test harness shared by the build script and the in-browser Python runtime.
import json, sys, io, time, math, heapq, bisect, functools, itertools, collections, random, string, re
from typing import *
from collections import *
from functools import lru_cache, cache, reduce
from heapq import *
from math import inf, log, log2, sqrt, ceil, floor, gcd, comb, factorial, isqrt
from bisect import bisect_left, bisect_right, insort

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

class Interval:
    def __init__(self, start, end):
        self.start = start
        self.end = end

def ll(values):
    head = cur = ListNode()
    for v in values:
        cur.next = ListNode(v)
        cur = cur.next
    return head.next

def cyc(values, pos):
    head = ll(values)
    if pos >= 0 and head:
        tail = head
        target = None
        i = 0
        while tail.next:
            if i == pos: target = tail
            tail = tail.next; i += 1
        if i == pos: target = tail
        tail.next = target
    return head

def tree(values):
    if not values: return None
    it = iter(values)
    root = TreeNode(next(it))
    q = deque([root])
    for v in it:
        node = q[0]
        if not hasattr(node, '_l'):
            node._l = True
            if v is not None:
                node.left = TreeNode(v); q.append(node.left)
        else:
            q.popleft()
            if v is not None:
                node.right = TreeNode(v); q.append(node.right)
    return root

def find(root, val):
    while root:
        if root.val == val: return root
        stack = [root]
        while stack:
            n = stack.pop()
            if n.val == val: return n
            if n.left: stack.append(n.left)
            if n.right: stack.append(n.right)
        return None

def iv(pairs):
    return [Interval(a, b) for a, b in pairs]

def show(x):
    if isinstance(x, ListNode):
        out, seen = [], set()
        while x and id(x) not in seen and len(out) < 10000:
            seen.add(id(x)); out.append(x.val); x = x.next
        return out
    if isinstance(x, TreeNode):
        out, q = [], deque([x])
        while q:
            n = q.popleft()
            if n is None: out.append(None); continue
            out.append(n.val); q.append(n.left); q.append(n.right)
        while out and out[-1] is None: out.pop()
        return out
    if isinstance(x, float): return round(x, 5)
    if isinstance(x, tuple): return [show(i) for i in x]
    if isinstance(x, list): return [show(i) for i in x]
    if isinstance(x, (set, frozenset)): return sorted(show(i) for i in x)
    return x

def _canon(x, norm):
    x = show(x)
    try:
        if norm == 'round5' and isinstance(x, (int, float)): return round(float(x), 5)
        if norm == 'sorted' and isinstance(x, list): return sorted(x, key=repr)
        if norm == 'sorted2' and isinstance(x, list): return sorted((sorted(i, key=repr) if isinstance(i, list) else i for i in x), key=repr)
    except Exception:
        pass
    return x

# ---- judges: problems whose answer is not a single fixed value (many valid answers, hidden APIs, node identity) ----
# Each judge receives the learner's namespace and the test arguments and returns the value to compare.
# Validators return True when the answer is acceptable, otherwise a sentence saying what is wrong.
class _RNode:
    def __init__(self, x=0, next=None, random=None):
        self.val = int(x); self.next = next; self.random = random
class _GNode:
    def __init__(self, val=0, neighbors=None):
        self.val = val; self.neighbors = neighbors if neighbors is not None else []
class _QNode:
    def __init__(self, val=False, isLeaf=False, topLeft=None, topRight=None, bottomLeft=None, bottomRight=None):
        self.val = val; self.isLeaf = isLeaf; self.topLeft = topLeft; self.topRight = topRight; self.bottomLeft = bottomLeft; self.bottomRight = bottomRight
class _PNode:
    def __init__(self, val=0, left=None, right=None, next=None):
        self.val = val; self.left = left; self.right = right; self.next = next

def _sol(ns, spec): return getattr(ns['Solution'](), spec['fn'])
def _inorder(r):
    out, st = [], []
    while st or r:
        while r: st.append(r); r = r.left
        r = st.pop(); out.append(r.val); r = r.right
    return out
def _height(r): return 0 if not r else 1 + max(_height(r.left), _height(r.right))
def _balanced(r):
    def h(n):
        if not n: return 0
        a, b = h(n.left), h(n.right)
        return -1 if a < 0 or b < 0 or abs(a - b) > 1 else 1 + max(a, b)
    return h(r) >= 0

def _j_random_list(ns, spec, pairs):
    Node = ns.setdefault('Node', _RNode)
    nodes = [Node(v) for v, _ in pairs]
    for i, (_, r) in enumerate(pairs):
        if i + 1 < len(nodes): nodes[i].next = nodes[i + 1]
        if r is not None: nodes[i].random = nodes[r]
    res = _sol(ns, spec)(nodes[0] if nodes else None)
    orig = {id(n) for n in nodes}; copy = []; cur = res
    while cur is not None and len(copy) <= len(nodes):
        if id(cur) in orig: return 'The returned list reuses a node from the original list; every node must be new.'
        copy.append(cur); cur = cur.next
    pos = {id(n): i for i, n in enumerate(copy)}; out = []
    for n in copy:
        if n.random is not None and id(n.random) not in pos: return 'A random pointer in the copy points outside the copied list.'
        out.append([n.val, None if n.random is None else pos[id(n.random)]])
    for i, (_, r) in enumerate(pairs):
        if nodes[i].random is not (nodes[r] if r is not None else None) or nodes[i].next is not (nodes[i + 1] if i + 1 < len(nodes) else None): return 'The original list was left modified.'
    return out

def _j_clone_graph(ns, spec, adj):
    Node = ns.setdefault('Node', _GNode)
    nodes = [Node(i + 1) for i in range(len(adj))]
    for i, ns_ in enumerate(adj): nodes[i].neighbors = [nodes[j - 1] for j in ns_]
    res = _sol(ns, spec)(nodes[0] if nodes else None)
    if res is None: return []
    orig = {id(n) for n in nodes}; seen = {}; q = deque([res])
    while q:
        n = q.popleft()
        if id(n) in orig: return 'The clone reuses a node from the original graph; every node must be new.'
        if n.val in seen:
            if seen[n.val] is not n: return 'Two different cloned nodes have the value %r.' % (n.val,)
            continue
        seen[n.val] = n; q.extend(n.neighbors)
    return [[m.val for m in seen[v].neighbors] if v in seen else None for v in range(1, len(adj) + 1)]

def _j_quad(ns, spec, grid):
    ns.setdefault('Node', _QNode)
    def ser(n):
        if n is None: return None
        if n.isLeaf: return int(bool(n.val))
        return [ser(n.topLeft), ser(n.topRight), ser(n.bottomLeft), ser(n.bottomRight)]
    return ser(_sol(ns, spec)(grid))

def _j_connect(ns, spec, values):
    Node = ns.setdefault('Node', _PNode)
    nodes = [Node(v) for v in values]
    for i, n in enumerate(nodes):
        if 2 * i + 1 < len(nodes): n.left = nodes[2 * i + 1]
        if 2 * i + 2 < len(nodes): n.right = nodes[2 * i + 2]
    res = _sol(ns, spec)(nodes[0] if nodes else None)
    out = []; left = res
    while left is not None:
        cur, row = left, []
        while cur is not None and len(row) <= len(nodes): row.append(cur.val); cur = cur.next
        out.append(row); left = left.left
    return out

def _j_avg(ns, spec, nums):
    res = _sol(ns, spec)(list(nums))
    if not isinstance(res, list) or sorted(res) != sorted(nums): return 'The result must be a rearrangement of the input.'
    for i in range(1, len(res) - 1):
        if 2 * res[i] == res[i - 1] + res[i + 1]: return 'res[%d] = %d is the average of its neighbours %d and %d.' % (i, res[i], res[i - 1], res[i + 1])
    return True

def _j_sorted_bst(ns, spec, nums):
    res = _sol(ns, spec)(list(nums))
    if _inorder(res) != list(nums): return 'Reading the tree in order gives %r, not the input.' % (_inorder(res)[:30],)
    return True if _balanced(res) else 'The tree is a search tree but it is not height-balanced.'

def _j_delete_bst(ns, spec, root, key):
    want = [v for v in _inorder(root) if v != key]; limit = _height(root)
    res = _sol(ns, spec)(root, key); got = _inorder(res) if res else []
    if got != want: return 'Reading the tree in order gives %r; expected %r.' % (got[:30], want[:30])
    return True

def _j_mountain(ns, spec, target, arr):
    calls = [0]
    class MountainArray:
        def get(self, index): calls[0] += 1; return arr[index]
        def length(self): return len(arr)
    res = _sol(ns, spec)(target, MountainArray())
    if calls[0] > 100: return 'get() was called %d times; the limit is 100.' % calls[0]
    return res

def _j_missing(ns, spec, rolls, mean, n):
    res = _sol(ns, spec)(list(rolls), mean, n); need = mean * (len(rolls) + n) - sum(rolls)
    if not (n <= need <= 6 * n): return True if res == [] else 'No valid answer exists, so the result must be [].'
    if not isinstance(res, list) or len(res) != n: return 'Expected %d missing rolls.' % n
    if any(not (1 <= x <= 6) for x in res): return 'Every roll must be between 1 and 6.'
    return True if sum(res) == need else 'The missing rolls sum to %d; they must sum to %d.' % (sum(res), need)

def _j_celebrity(ns, spec, graph):
    n = len(graph); calls = [0]
    def knows(a, b): calls[0] += 1; return bool(graph[a][b])
    ns['knows'] = knows
    res = _sol(ns, spec)(n)
    if calls[0] > 3 * n + 3 and n > 4: return 'knows() was called %d times; aim for at most 3n = %d.' % (calls[0], 3 * n)
    return res

def _j_unique_bin(ns, spec, nums):
    res = _sol(ns, spec)(list(nums))
    if not isinstance(res, str) or len(res) != len(nums) or set(res) - {'0', '1'}: return 'The result must be a binary string of length %d.' % len(nums)
    return True if res not in nums else '%r is already in the list.' % res

def _j_bad_version(ns, spec, n, bad):
    calls = [0]
    def isBadVersion(v): calls[0] += 1; return v >= bad
    ns['isBadVersion'] = isBadVersion
    res = _sol(ns, spec)(n)
    if calls[0] > 2 * max(1, n.bit_length()) + 2: return 'isBadVersion() was called %d times; a binary search needs about %d.' % (calls[0], n.bit_length())
    return res

def _j_guess(ns, spec, n, pick):
    calls = [0]
    def guess(num): calls[0] += 1; return 0 if num == pick else (-1 if num > pick else 1)
    ns['guess'] = guess
    res = _sol(ns, spec)(n)
    if calls[0] > 6 * max(1, n.bit_length()) + 6: return 'guess() was called %d times; a binary search needs about %d.' % (calls[0], n.bit_length())
    return res

def _j_intersect(ns, spec, a, b, common):
    tail = ll(common)
    def build(vals):
        if not vals: return tail
        h = ll(vals); c = h
        while c.next: c = c.next
        c.next = tail; return h
    ha, hb = build(a), build(b)
    res = _sol(ns, spec)(ha, hb)
    if show(ha) != list(a) + list(common) or show(hb) != list(b) + list(common): return 'The lists were modified; they must keep their structure.'
    if res is None: return None
    if res is tail: return 'node %r' % (tail.val,)
    return 'A node that is not the first shared node.'

def _j_cycle(ns, spec, values, pos):
    head = cyc(values, pos); nodes = []; cur = head
    for _ in values: nodes.append(cur); cur = cur.next
    res = _sol(ns, spec)(head)
    if res is None: return -1
    for i, n in enumerate(nodes):
        if n is res: return i
    return 'A node that is not part of the list.'

def _happy_len(a, b, c):
    cnt = [[a, 'a'], [b, 'b'], [c, 'c']]; out = []
    while True:
        cnt.sort(reverse=True); done = True
        for x in cnt:
            if x[0] and not (len(out) > 1 and out[-1] == out[-2] == x[1]): out.append(x[1]); x[0] -= 1; done = False; break
        if done: return len(out)

def _j_happy(ns, spec, a, b, c):
    res = _sol(ns, spec)(a, b, c)
    if not isinstance(res, str) or set(res) - set('abc'): return 'The result must be a string of a, b and c.'
    for ch, k in (('a', a), ('b', b), ('c', c)):
        if res.count(ch) > k: return "Too many '%s': %d used, at most %d allowed." % (ch, res.count(ch), k)
        if ch * 3 in res: return "The result contains '%s'." % (ch * 3)
    best = _happy_len(a, b, c)
    return True if len(res) == best else 'Length %d; a valid string of length %d exists.' % (len(res), best)

def _apart(s, k):
    if k <= 1: return True
    cnt = Counter(s); m = max(cnt.values()) if cnt else 0
    return (m - 1) * k + sum(1 for v in cnt.values() if v == m) <= len(s)

def _j_kdist(ns, spec, s, k=2):
    res = _sol(ns, spec)(s, k) if spec.get('judge') == 'kdist' else _sol(ns, spec)(s)
    if not _apart(s, k): return True if res == '' else 'No valid arrangement exists, so the result must be the empty string.'
    if not isinstance(res, str) or sorted(res) != sorted(s): return 'The result must use exactly the letters of the input.'
    last = {}
    for i, ch in enumerate(res):
        if ch in last and i - last[ch] < k: return "'%s' appears at positions %d and %d, closer than %d apart." % (ch, last[ch], i, k)
        last[ch] = i
    return True

def _is_subseq(a, b):
    it = iter(b); return all(ch in it for ch in a)

def _j_scs(ns, spec, s1, s2):
    res = _sol(ns, spec)(s1, s2)
    if not isinstance(res, str): return 'The result must be a string.'
    if not _is_subseq(s1, res) or not _is_subseq(s2, res): return 'Both inputs must be subsequences of the result.'
    prev = [0] * (len(s2) + 1)
    for x in s1:
        cur = [0]
        for j, y in enumerate(s2): cur.append(prev[j] + 1 if x == y else max(prev[j + 1], cur[j]))
        prev = cur
    best = len(s1) + len(s2) - prev[-1]
    return True if len(res) == best else 'Length %d; the shortest possible is %d.' % (len(res), best)

def _j_wiggle(ns, spec, nums):
    a = list(nums); _sol(ns, spec)(a)
    if sorted(a) != sorted(nums): return 'The list must keep exactly the same numbers.'
    for i in range(len(a) - 1):
        if (i % 2 == 0 and a[i] > a[i + 1]) or (i % 2 == 1 and a[i] < a[i + 1]): return 'nums[%d] = %d and nums[%d] = %d break the pattern.' % (i, a[i], i + 1, a[i + 1])
    return True

def _j_weighted(ns, spec, w):
    random.seed(12345); obj = ns['Solution'](list(w)); n = 4000 + 400 * len(w); cnt = [0] * len(w)
    for _ in range(n):
        i = obj.pickIndex()
        if not isinstance(i, int) or not (0 <= i < len(w)): return 'pickIndex() returned %r, which is not a valid index.' % (i,)
        cnt[i] += 1
    tot = sum(w)
    for i, x in enumerate(w):
        p = x / tot; sd = (n * p * (1 - p)) ** .5
        if abs(cnt[i] - n * p) > 6 * sd + 2: return 'Index %d was picked %d times in %d calls; about %d expected.' % (i, cnt[i], n, round(n * p))
    return True

# ---- validators for the second problem set: _v(name) registers a function (result, *args) -> True or a sentence ----
_VAL = {}
def _v(name, copy=True):
    def deco(f):
        def judge(ns, spec, *args):
            import copy as _c
            return f(_sol(ns, spec)(*(_c.deepcopy(args) if copy else args)), *args)
        _VAL[name] = judge
        return f
    return deco

@_v('advantage')
def _c_advantage(res, a, b):
    if not isinstance(res, list) or sorted(res) != sorted(a): return 'The result must be a reordering of nums1.'
    sa, lo, hi, best = sorted(a), 0, len(a) - 1, 0
    for x in sorted(b, reverse=True):
        if sa[hi] > x: hi -= 1; best += 1
        else: lo += 1
    got = sum(x > y for x, y in zip(res, b))
    return True if got == best else 'Your order wins at %d positions; %d is possible.' % (got, best)

@_v('balancebst')
def _c_balancebst(res, root):
    want, got = _inorder(root), _inorder(res)
    if got != want: return 'The in-order values must stay the same sorted list (got %s).' % got[:12]
    return True if _balanced(res) else 'The tree is not balanced: some node has subtrees whose depths differ by more than 1.'

def _walk(r, kind):
    out, st = [], [(r, False)]
    while st:
        n, done = st.pop()
        if not n: continue
        if kind == 'pre': out.append(n.val); st.append((n.right, False)); st.append((n.left, False))
        elif done: out.append(n.val)
        else: st.append((n, True)); st.append((n.right, False)); st.append((n.left, False))
    return out

@_v('prepost')
def _c_prepost(res, pre, post):
    if _walk(res, 'pre') != pre: return 'The preorder traversal of your tree is %s.' % _walk(res, 'pre')[:12]
    return True if _walk(res, 'post') == post else 'The postorder traversal of your tree is %s.' % _walk(res, 'post')[:12]

@_v('listbst')
def _c_listbst(res, head):
    want = show(head) if head else []
    got = _inorder(res)
    if got != want: return 'The in-order values of the tree must equal the list (got %s).' % got[:12]
    return True if _balanced(res) else 'The tree is not height-balanced.'

def _j_delnode(ns, spec, values, val):
    head = ll(values); node = head
    while node.val != val: node = node.next
    _sol(ns, spec)(node)
    return show(head)
_VAL['delnode'] = _j_delnode

@_v('maxsubseq')
def _c_maxsubseq(res, nums, k):
    if not isinstance(res, list) or len(res) != k: return 'Return exactly k values.'
    j = 0
    for x in res:
        while j < len(nums) and nums[j] != x: j += 1
        if j == len(nums): return 'The result is not a subsequence of nums.'
        j += 1
    best = sum(sorted(nums)[-k:])
    return True if sum(res) == best else 'The sum is %d, but %d is possible.' % (sum(res), best)

@_v('no3')
def _c_no3(res, a, b):
    if not isinstance(res, str) or res.count('a') != a or res.count('b') != b or len(res) != a + b: return 'The string must have exactly %d "a" and %d "b".' % (a, b)
    return True if 'aaa' not in res and 'bbb' not in res else 'The string contains "aaa" or "bbb".'

@_v('team')
def _c_team(res, skills, people):
    if not isinstance(res, list) or len(set(res)) != len(res) or any(not isinstance(i, int) or not 0 <= i < len(people) for i in res): return 'Return a list of distinct person indexes.'
    if set(skills) - {s for i in res for s in people[i]}: return 'The team does not cover every required skill.'
    bit = {s: 1 << i for i, s in enumerate(skills)}; dp = {0: 0}
    for sk in people:
        pm = 0
        for x in sk: pm |= bit.get(x, 0)
        for m, c in list(dp.items()):
            if dp.get(m | pm, 99) > c + 1: dp[m | pm] = c + 1
    best = dp[(1 << len(skills)) - 1]
    return True if len(res) == best else 'Your team has %d people; %d is possible.' % (len(res), best)

@_v('chain')
def _c_chain(res, pairs):
    if not isinstance(res, list) or sorted(map(list, res)) != sorted(pairs): return 'The result must contain exactly the given pairs.'
    for a, b in zip(res, res[1:]):
        if a[1] != b[0]: return 'Pair %s is followed by %s, whose start does not match.' % (a, b)
    return True

@_v('groupsize')
def _c_groupsize(res, sizes):
    seen = sorted(i for g in res for i in g)
    if seen != list(range(len(sizes))): return 'Every person must appear exactly once.'
    for g in res:
        for i in g:
            if sizes[i] != len(g): return 'Person %d needs a group of %d but is in a group of %d.' % (i, sizes[i], len(g))
    return True

JUDGES = {'randomlist': _j_random_list, 'clonegraph': _j_clone_graph, 'quad': _j_quad, 'connect': _j_connect, 'avg': _j_avg, 'sortedbst': _j_sorted_bst,
          'deletebst': _j_delete_bst, 'mountain': _j_mountain, 'missing': _j_missing, 'celebrity': _j_celebrity, 'uniquebin': _j_unique_bin,
          'badversion': _j_bad_version, 'guess': _j_guess, 'intersect': _j_intersect, 'cycle': _j_cycle, 'happy': _j_happy, 'kdist': _j_kdist,
          'adjacent': _j_kdist, 'scs': _j_scs, 'wiggle': _j_wiggle, 'weighted': _j_weighted}

JUDGES.update(_VAL)

def _run_one(ns, spec, args):
    kind = spec.get('kind')
    if spec.get('judge'):
        return JUDGES[spec['judge']](ns, spec, *eval('(' + args + ',)', ns))
    if kind == 'ops':
        names, params = eval('(' + args + ')', ns)
        obj = ns[spec['cls']](*params[0])
        out = [None]
        for n, p in zip(names[1:], params[1:]):
            out.append(show(getattr(obj, n)(*p)))
        return out
    if kind == 'urlcodec':
        c = ns[spec.get('cls', 'Codec')]()
        return c.decode(c.encode(eval(args, ns)))
    if kind == 'codec':
        s = ns['Solution']()
        return s.decode(s.encode(eval(args, ns)))
    if kind == 'treecodec':
        c = ns[spec['cls']]()
        return show(c.deserialize(c.serialize(eval(args, ns))))
    argv = eval('(' + args + ',)', ns)
    res = getattr(ns['Solution'](), spec['fn'])(*argv)
    if spec.get('inplace') is not None: res = argv[spec['inplace']]
    if spec.get('out') == 'val': res = res.val if res is not None else None
    return res

def run_tests(src, spec_json):
    spec = json.loads(spec_json)
    ns = dict(globals())
    results = []
    old = sys.stdout
    try:
        buf = io.StringIO(); sys.stdout = buf
        try:
            exec(compile(src, '<solution>', 'exec'), ns)
        except BaseException as e:
            sys.stdout = old
            return json.dumps({'error': _fmt(e), 'results': [], 'stdout': buf.getvalue()})
        for t in spec['tests']:
            buf = io.StringIO(); sys.stdout = buf
            r = {'args': t['args']}
            t0 = time.perf_counter()
            try:
                got = _canon(_run_one(ns, spec, t['args']), spec.get('norm'))
                r['got'] = repr(got)
                if 'expect' in t:
                    r['expect'] = t['expect']
                    r['ok'] = got == _canon(eval(t['expect'], ns), spec.get('norm'))
            except BaseException as e:
                r['error'] = _fmt(e); r['ok'] = False
                if 'expect' in t: r['expect'] = t['expect']
            r['ms'] = round((time.perf_counter() - t0) * 1000, 1)
            r['stdout'] = buf.getvalue()[-2000:]
            if t.get('big'):
                r['big'] = True
                if str(r.get('error', '')).startswith('RecursionError'):
                    r['error'] += '\nThis is a large test. Python here allows about 1000 nested calls, so a recursion that goes one level per element cannot finish it. Rewrite it as a loop (bottom-up).'
                if r.get('ok') and spec.get('limit') and r['ms'] > spec['limit']:
                    r['ok'] = False; r['tle'] = True
                for k in ('args', 'got', 'expect'):
                    if k in r and len(r[k]) > 400: r[k] = r[k][:400] + ' … (%d characters)' % len(r[k])
            results.append(r)
            if spec.get('stop') and r.get('ok') is False: break
    finally:
        sys.stdout = old
    return json.dumps({'results': results})

def _fmt(e):
    import traceback
    tb = traceback.extract_tb(e.__traceback__)
    line = next((f.lineno for f in reversed(tb) if f.filename == '<solution>'), None)
    if isinstance(e, SyntaxError) and e.filename == '<solution>': line = e.lineno
    return type(e).__name__ + ': ' + str(e) + (f' (line {line})' if line else '')
