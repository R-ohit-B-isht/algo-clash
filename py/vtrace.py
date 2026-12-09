# Compact step tracer for the visual "watch it run" player.
import sys, json, io, collections
import harness

MAX_STEPS = 500

def _prim(v):
    if v is None or isinstance(v, bool): return v
    if isinstance(v, int): return v if abs(v) < 10 ** 15 else str(v)
    if isinstance(v, float):
        if v != v: return 'nan'
        if v in (float('inf'), float('-inf')): return 'inf' if v > 0 else '-inf'
        return round(v, 4)
    if isinstance(v, str): return v if len(v) <= 40 else v[:37] + '...'
    return None

def _short(v, depth=0):
    p = _prim(v)
    if p is not None or v is None: return p
    if isinstance(v, harness.ListNode): return 'node(%s)' % (v.val,)
    if isinstance(v, harness.TreeNode): return 'node(%s)' % (v.val,)
    if depth < 1 and isinstance(v, (list, tuple, set, frozenset, collections.deque)):
        items = sorted(v, key=repr) if isinstance(v, (set, frozenset)) else list(v)
        s = ', '.join(str(_short(x, 1)) for x in items[:6]) + (', ...' if len(items) > 6 else '')
        return ('(%s)' if isinstance(v, tuple) else '{%s}' if isinstance(v, (set, frozenset)) else '[%s]') % s
    r = repr(v)
    return r if len(r) <= 28 else r[:25] + '...'

def _is_simple(x):
    return x is None or isinstance(x, (bool, int, float, str))

def _enc(v):
    if _is_simple(v):
        return _prim(v)
    if isinstance(v, harness.ListNode):
        ids, vals, seen, cur, cyc = [], [], {}, v, None
        while cur is not None and len(ids) < 30:
            if id(cur) in seen: cyc = seen[id(cur)]; break
            seen[id(cur)] = len(ids); ids.append(id(cur)); vals.append(_short(getattr(cur, 'val', '?'))); cur = getattr(cur, 'next', None)
        return {'t': 'll', 'ids': ids, 'a': vals, 'cyc': cyc}
    if isinstance(v, harness.TreeNode):
        out, q, seen = [], [(v, None, '')], set()
        while q and len(out) < 63:
            n, par, side = q.pop(0)
            if n is None or id(n) in seen: continue
            seen.add(id(n)); out.append([id(n), _short(getattr(n, 'val', '?')), par, side])
            q.append((getattr(n, 'left', None), id(n), 'L')); q.append((getattr(n, 'right', None), id(n), 'R'))
        return {'t': 'tree', 'n': out}
    if isinstance(v, (list, tuple, collections.deque)):
        items = list(v)
        if items and len(items) <= 14 and all(isinstance(r, list) and len(r) <= 14 for r in items) and all(_is_simple(x) for r in items for x in r) and any(len(r) for r in items):
            return {'t': 'grid', 'g': [[_prim(x) for x in r] for r in items]}
        return {'t': 'deque' if isinstance(v, collections.deque) else 'tuple' if isinstance(v, tuple) else 'list', 'a': [_short(x) for x in items[:40]], 'n': len(items)}
    if isinstance(v, (set, frozenset)):
        try: items = sorted(v)
        except Exception: items = sorted(v, key=repr)
        return {'t': 'set', 'a': [_short(x) for x in items[:40]], 'n': len(items)}
    if isinstance(v, dict):
        items = list(v.items())
        return {'t': 'dict', 'e': [[_short(k), _short(x)] for k, x in items[:24]], 'n': len(items)}
    if isinstance(v, (type, type(sys), type(_enc), type(len))) or callable(v):
        return None
    if hasattr(v, '__dict__') and type(v).__module__ in ('__main__', 'builtins', None) or type(v).__name__ in ('Solution', 'Interval'):
        d = {k: x for k, x in vars(v).items() if not callable(x)}
        if d and len(d) <= 8: return {'t': 'dict', 'e': [[k, _short(x)] for k, x in d.items()], 'n': len(d), 'cls': type(v).__name__}
    return {'t': 'obj', 's': _short(v)}

def _frame_vars(fr, top):
    out = {}
    for k, v in fr.f_locals.items():
        if k.startswith('__') or (k == 'self' and type(v).__name__ == 'Solution'): continue
        if top and (k in harness.__dict__ and harness.__dict__[k] is v): continue
        if isinstance(v, (type, type(sys))) or (callable(v) and not _is_simple(v) and not isinstance(v, (harness.ListNode, harness.TreeNode))): continue
        e = _enc(v)
        if e is None and v is not None: continue
        out[k] = e
    return out

def vtrace(src, spec_json):
    spec = json.loads(spec_json) if spec_json else None
    steps, state = [], {'depth': 0, 'stop': False, 'calls': 0, 'top': None}
    FILE = '<vtrace>'
    def tracer(fr, ev, arg):
        if fr.f_code.co_filename != FILE: return None
        if state['stop']: return None
        name = fr.f_code.co_name
        if name in ('<listcomp>', '<genexpr>', '<dictcomp>', '<setcomp>', '<lambda>') or (ev == 'call' and name in ('__init__',)): return None
        top = name == '<module>'
        if ev == 'call':
            state['depth'] += 1; state['calls'] += 1
        if ev in ('line', 'call', 'return', 'exception'):
            if ev == 'exception' and not (fr.f_back is None or fr.f_back.f_code.co_filename != FILE): return tracer
            if ev == 'exception': return tracer
            if state['top'] is None and not top: state['top'] = fr
            st = {'l': fr.f_lineno, 'e': ev[0], 'f': name, 'd': state['depth'], 'v': _frame_vars(fr, top)}
            if state['top'] is not None and state['top'] is not fr:
                st['o'] = {k: x for k, x in _frame_vars(state['top'], False).items() if isinstance(x, dict) and x['t'] != 'obj'}
            if ev == 'return': st['rv'] = _enc(arg) if not _is_simple(arg) else _prim(arg)
            steps.append(st)
            if len(steps) >= MAX_STEPS: state['stop'] = True
        if ev == 'return': state['depth'] -= 1
        return tracer
    ns = dict(harness.__dict__); ns['__name__'] = '__main__'
    buf = io.StringIO(); old = sys.stdout; sys.stdout = buf
    res, err = None, None
    try:
        code = compile(src, FILE, 'exec')
        if spec:
            exec(code, ns)
            sys.settrace(tracer)
            try: res = harness._run_one(ns, spec, spec['args'])
            finally: sys.settrace(None)
            if spec.get('norm') or True:
                try: res = harness.show(res)
                except Exception: pass
        else:
            sys.settrace(tracer)
            try: exec(code, ns)
            finally: sys.settrace(None)
    except BaseException as e:
        sys.settrace(None)
        err = harness._fmt(e)
    finally:
        sys.settrace(None); sys.stdout = old
    return json.dumps({'steps': steps, 'result': repr(res) if spec and err is None else None, 'error': err, 'cut': state['stop'], 'stdout': buf.getvalue()[-2000:], 'calls': state['calls']})
