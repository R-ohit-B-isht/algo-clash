/* Main-thread client for Python (Pyodide).
   Normal mode: a worker, restarted on timeout (infinite loops).
   Fallback: if the worker cannot start (blocked, failed download, no answer), Python loads on the page itself. */
(function () {
  const BOOT_MS = 30000, LOCAL_MS = 60000;
  let worker = null, seq = 0, state = "idle", mode = "worker", local = null, bootTimer = null, lastError = "";
  const pending = new Map(), listeners = new Set();
  const setState = (s) => { state = s; listeners.forEach((f) => f(s)); };
  const script = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error("Could not load " + src)); document.head.append(s); });
  const failAll = (msg) => { pending.forEach((p) => { clearTimeout(p.timer); p.reject(new Error(msg)); }); pending.clear(); };
  function dropWorker() { clearTimeout(bootTimer); if (worker) worker.terminate(); worker = null; }

  function bootLocal(why) {
    dropWorker(); mode = "local"; lastError = why || ""; setState("loading");
    const jobs = [...pending.entries()]; pending.clear();
    local = (async () => {
      if (!window.loadPyodide) await script("vendor/pyodide/pyodide.js");
      if (!window.pySetup) await script("js/py-setup.js");
      return Promise.race([window.pySetup(""), new Promise((_, no) => setTimeout(() => no(new Error("the Python files did not finish downloading")), LOCAL_MS))]);
    })();
    local.then(() => { setState("ready"); jobs.forEach(([, p]) => runLocal(p)); },
      (e) => { local = null; mode = "worker"; setState("failed");
        const msg = "Python could not start: " + (e && e.message || e) + ". Check your connection and press Run again.";
        jobs.forEach(([, p]) => p.reject(new Error(msg))); });
  }
  async function runLocal(p) {
    try { const py = await local; await new Promise((r) => setTimeout(r, 30)); p.resolve(await window.pyCall(py, p.type, p.payload.src, p.payload.spec)); }
    catch (e) { p.reject(new Error(String(e && e.message || e))); }
  }
  function boot() {
    if (worker || local) return;
    setState("loading");
    try { worker = new Worker("js/py-worker.js"); } catch (e) { return bootLocal(String(e)); }
    bootTimer = setTimeout(() => { if (state !== "ready") bootLocal("worker did not answer"); }, BOOT_MS);
    worker.onerror = (e) => { e.preventDefault && e.preventDefault(); if (state !== "ready") bootLocal(e.message || "worker failed to load"); };
    worker.onmessage = (ev) => {
      const m = ev.data;
      if (m.type === "ready") { clearTimeout(bootTimer); return setState("ready"); }
      if (m.type === "fail") return bootLocal(m.error);
      const p = pending.get(m.id);
      if (!p) return;
      pending.delete(m.id); clearTimeout(p.timer);
      m.ok ? p.resolve(m.data) : p.reject(new Error(m.error));
    };
  }
  function kill(reason) { dropWorker(); failAll(reason); setState("idle"); }
  function call(type, payload, timeout = 15000) {
    boot();
    return new Promise((resolve, reject) => {
      const p = { resolve, reject, timer: null, type, payload };
      if (mode === "local") { if (state === "ready") runLocal(p); else local.then(() => runLocal(p), (e) => reject(new Error("Python could not start: " + (e && e.message || e)))); return; }
      const id = ++seq;
      const arm = () => setTimeout(() => kill("Stopped after " + timeout / 1000 + " seconds. Check for a loop that never ends."), timeout);
      pending.set(id, p);
      if (state === "ready") p.timer = arm();
      else { const on = (s) => { if (s === "ready") { listeners.delete(on); if (pending.has(id) && mode === "worker") p.timer = arm(); } }; listeners.add(on); }
      worker.postMessage({ id, type, ...payload });
    });
  }
  window.Py = {
    boot, get state() { return state; }, get mode() { return mode; }, get lastError() { return lastError; },
    onState: (f) => { listeners.add(f); return () => listeners.delete(f); },
    tests: (src, spec, timeout) => call("tests", { src, spec }, timeout),
    run: (src) => call("run", { src }),
    trace: (src) => call("trace", { src }),
    vtrace: (src, spec) => call("vtrace", { src, spec: spec || null }, 20000),
    sql: (src, spec) => call("sql", { src, spec }, 20000),
  };
})();
