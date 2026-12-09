/* Shared Pyodide setup, used by the worker and by the main-thread fallback. */
self.pySetup = async function (base) {
  const get = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error("Could not load " + url + " (HTTP " + r.status + ")"); return r.text(); };
  const py = await loadPyodide({ indexURL: base + "vendor/pyodide/" });
  const put = async (url, name) => py.FS.writeFile("/home/pyodide/" + name, await get(url));
  await Promise.all([
    put(base + "py/harness.py", "harness.py"),
    put(base + "vendor/pytutor/pg_logger.py", "pg_logger.py"),
    put(base + "vendor/pytutor/pg_encoder.py", "pg_encoder.py"),
    put(base + "py/vtrace.py", "vtrace.py"),
  ]);
  py.runPython(`
import sys, types, json, io
_imp = types.ModuleType('imp'); _imp.new_module = types.ModuleType; sys.modules['imp'] = _imp
import harness, pg_logger, vtrace
pg_logger.MAX_EXECUTED_LINES = 1500
def _trace(src):
    out = []
    pg_logger.exec_script_str_local(src, None, False, False, lambda c, t: out.append(t), allow_all_modules=True)
    return json.dumps(out[0])
def _run(src):
    buf = io.StringIO(); old = sys.stdout; sys.stdout = buf; err = None
    try:
        exec(compile(src, '<solution>', 'exec'), dict(harness.__dict__))
    except BaseException as e:
        err = harness._fmt(e)
    finally:
        sys.stdout = old
    return json.dumps({'stdout': buf.getvalue()[-20000:], 'error': err})
`);
  return py;
};
const SQL_PY = `
import sqlite3
def _sql_stmts(sql):
    out = []; buf = ''
    for line in sql.splitlines(True):
        buf += line
        if sqlite3.complete_statement(buf):
            out.append(buf); buf = ''
    if buf.strip(): out.append(buf)
    return out
def _sql_one(setup, sql, check):
    con = sqlite3.connect(':memory:'); con.executescript(setup); cur = con.cursor()
    cols, rows, changed, shown = [], [], 0, False
    for st in _sql_stmts(sql):
        cur.execute(st)
        if cur.description:
            cols = [d[0] for d in cur.description]; rows = cur.fetchmany(501); shown = True
        elif cur.rowcount and cur.rowcount > 0: changed += cur.rowcount
    if check:
        cur.execute(check); cols = [d[0] for d in cur.description]; rows = cur.fetchmany(501); shown = True
    con.close()
    return {'cols': cols, 'rows': [list(r) for r in rows[:500]], 'more': len(rows) > 500, 'changed': changed, 'shown': shown}
def _norm(v):
    return round(v, 6) if isinstance(v, float) else v
def _sql(setup, sql, ref, check, ordered):
    res = {}
    try: res['got'] = _sql_one(setup, sql, check)
    except Exception as e: return json.dumps({'error': str(e)})
    if ref:
        want = _sql_one(setup, ref, check); res['want'] = want
        a = [tuple(_norm(v) for v in r) for r in res['got']['rows']]; b = [tuple(_norm(v) for v in r) for r in want['rows']]
        if not ordered:
            k = lambda r: tuple((x is None, str(type(x)), x if x is not None else 0) for x in r)
            a = sorted(a, key=k); b = sorted(b, key=k)
        res['ok'] = a == b and len(res['got']['cols']) == len(want['cols'])
        res['names'] = [c.lower() for c in res['got']['cols']] == [c.lower() for c in want['cols']]
    return json.dumps(res)
`;
self.pyCall = function (py, type, src, spec) {
  if (type === "sql") return py.loadPackage("sqlite3").then(() => { if (!py.globals.has("_sql")) py.runPython(SQL_PY); const f = py.globals.get("_sql"); return JSON.parse(f(spec.setup, src, spec.ref || "", spec.check || "", !!spec.ordered)); });

  if (type === "vtrace") return JSON.parse(py.globals.get("vtrace").vtrace(src, spec ? JSON.stringify(spec) : ""));
  const fn = py.globals.get(type === "tests" ? "harness" : type === "trace" ? "_trace" : "_run");
  return JSON.parse(type === "tests" ? fn.run_tests(src, JSON.stringify(spec)) : fn(src));
};
