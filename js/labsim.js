/* Design lab simulator. Pure functions, no DOM, so it also runs under node (tools/lab_test.js).
   Model: each request walks the drawn graph. Every node is an M/M/c queue (Erlang C) with a lognormal service time.
   Read-through caches use a Zipf popularity curve with TTL expiry. Databases are sharded and replicated.
   An hour is simulated minute by minute; latency percentiles come from seeded Monte Carlo samples. */
(function (root) {
  "use strict";
  const T = (cap, cost, extra) => Object.assign({ cap, cost }, extra);
  const CAT = {
    client: { name: "Client", tone: "ink" },
    cdn: { name: "CDN", tone: "red", lat: [1, 4], cost: 0.3, opts: [["ttl", "Edge cache TTL", [[0, "Do not cache"], [10, "10 s"], [60, "60 s"], [300, "5 min"], [3600, "1 h"]], 60]] },
    lb: { name: "Load balancer", tone: "blue", unit: "Instances", lat: [0.2, 1], types: { "lb.small": T(20000, 0.03, { cores: 4 }), "lb.large": T(100000, 0.11, { cores: 16 }), "lb.xlarge": T(500000, 0.45, { cores: 64 }) } },
    app: { name: "Application service", tone: "violet", unit: "Instances", types: { "app.small": T(500, 0.04, { cores: 2 }), "app.large": T(2000, 0.15, { cores: 8 }), "app.xlarge": T(8000, 0.56, { cores: 32 }) }, opts: [["serves", "Handles", [["all", "Every request type"]], "all"]] },
    cache: { name: "Cache", tone: "orange", unit: "Nodes", lat: [0.4, 2], types: { "cache.small": T(25000, 0.05, { gb: 4 }), "cache.large": T(100000, 0.36, { gb: 32 }), "cache.xlarge": T(250000, 1.35, { gb: 128 }) },
      opts: [["ttl", "Entry TTL", [[10, "10 s"], [60, "60 s"], [600, "10 min"], [86400, "24 h"]], 60], ["inval", "On write", [["ttl", "Wait for TTL to expire"], ["write", "Delete the key on write"]], "ttl"]] },
    db: { name: "Database", tone: "green", unit: "Shards", rlat: [2, 12], wlat: [4, 20], types: { "db.small": T(1000, 0.2, { w: 300, gb: 1000 }), "db.large": T(4000, 0.7, { w: 1200, gb: 4000 }), "db.xlarge": T(12000, 2.2, { w: 4000, gb: 12000 }) },
      opts: [["key", "Partition key", [], null], ["rf", "Replication factor", [[1, "1 copy"], [2, "2 copies"], [3, "3 copies"]], 1], ["ack", "Write acknowledgement", [["async", "Async replication"], ["quorum", "Quorum"]], "async"]] },
    queue: { name: "Queue", tone: "pink", lat: [1, 5], types: { "q.small": T(5000, 0.06), "q.large": T(50000, 0.42) } },
    worker: { name: "Worker", tone: "violet", unit: "Instances", types: { "w.small": T(300, 0.04, { cores: 2 }), "w.large": T(1200, 0.15, { cores: 8 }) } },
    blob: { name: "Object store", tone: "teal", rlat: [15, 60], wlat: [30, 120], cost: 0.25 },
    id: { name: "ID allocator", tone: "yellow", unit: "Instances", lat: [1, 4], types: { "id.small": T(5000, 0.03, { cores: 2 }) } },
  };
  const NET = 0.25, TIMEOUT = 1000, TICKS = 60, FAIL_FROM = 20, FAIL_TO = 40;

  /* ---------- small maths ---------- */
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gauss(r) { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307179586 * r()); }
  const logn = (r, l) => l[0] * Math.exp((Math.log(l[1] / l[0]) / 2.326) * gauss(r));
  function erlangC(c, rho) { if (rho >= 1) return 1; if (rho <= 0) return 0; const a = rho * c; let b = 1; for (let k = 1; k <= c; k++) b = (a * b) / (k + a * b); return b / (1 - rho * (1 - b)); }
  function pct(arr, n, p) { if (!n) return 0; return arr[Math.min(n - 1, Math.floor(n * p))]; }

  /* Read-through chain CDN -> cache -> database over a Zipf(s) catalogue of N keys.
     A key requested at rate r is still cached with probability 1 - exp(-r * ttl). The cache keeps only the K most popular keys. */
  function chain(N, s, rate, hot, cdnTtl, K, ttl, cold) {
    let W = 0; const B = [];
    const add = (rank, count) => { const w = Math.pow(rank, -s); W += w * count; B.push([rank, count, w]); };
    const head = Math.min(64, N); for (let i = 1; i <= head; i++) add(i, 1);
    if (N > head) { const steps = 200, q = Math.pow(N / head, 1 / steps); let lo = head; for (let j = 0; j < steps; j++) { const hi = j === steps - 1 ? N : lo * q; add(Math.sqrt(lo * hi), hi - lo); lo = hi; } }
    let in1 = 0, in2 = 0, out2 = 0, hotDb = 0, seen = 0;
    const one = (r, count, inK, isHot) => {
      const r1 = cdnTtl > 0 ? r * Math.exp(-r * cdnTtl) : r;
      const h2 = K > 0 ? inK * (1 - cold) * (ttl === Infinity ? 1 : 1 - Math.exp(-r1 * ttl)) : 0;
      const r2 = r1 * (1 - h2);
      in1 += r * count; in2 += r1 * count; out2 += r2 * count; if (isHot) hotDb = r2;
    };
    if (hot > 0) one(rate * hot, 1, 1, true);
    for (const [rank, count, w] of B) { const inK = K <= seen ? 0 : Math.min(1, (K - seen) / count); seen += count; one((rate * (1 - hot) * w) / W, count, inK, false); }
    return { cdnHit: in1 ? 1 - in2 / in1 : 0, cacheHit: in2 ? 1 - out2 / in2 : 0, db: out2, hotDb };
  }

  /* ---------- design helpers ---------- */
  const byId = (d, id) => d.nodes.find((n) => n.id === id);
  const outs = (d, id, kind) => d.edges.filter((e) => e[0] === id).map((e) => byId(d, e[1])).filter((n) => n && (!kind || n.kind === kind));
  const typ = (n) => (CAT[n.kind].types || {})[n.type] || {};
  function optsFor(P, kind) {
    const base = (CAT[kind].opts || []).map((o) => o.slice());
    if (kind === "db") base[0][2] = P.db.keys.map((k) => [k.id, k.name]), base[0][3] = P.db.keys[0].id;
    if (kind === "app") base[0][2] = [["all", "Every request type"]].concat(P.flows.map((f) => [f.id, f.method + " " + f.path + " only"]));
    return base.concat((P.opts || {})[kind] || []);
  }
  function newNode(P, kind, id, x, y) {
    const c = CAT[kind], n = { id, kind, x, y, name: c.name, n: 1, opts: {} };
    if (c.types) n.type = Object.keys(c.types)[0];
    optsFor(P, kind).forEach((o) => (n.opts[o[0]] = o[3]));
    return n;
  }
  function sub(n) {
    const o = n.opts || {};
    if (n.kind === "client") return "traffic source";
    if (n.kind === "cdn") return o.ttl ? "ttl " + dur(o.ttl) : "no caching";
    if (n.kind === "blob") return "managed · 11 nines";
    if (n.kind === "db") return `${n.type} · ${n.n} shard${n.n > 1 ? "s" : ""} · RF${o.rf}`;
    if (n.kind === "cache") return `${n.type} ×${n.n} · ttl ${dur(o.ttl)}`;
    return n.type + (CAT[n.kind].unit ? " ×" + n.n : "");
  }
  const dur = (s) => (s >= 3600 ? s / 3600 + " h" : s >= 60 ? s / 60 + " min" : s + " s");
  const num = (v) => (v >= 1e9 ? +(v / 1e9).toFixed(1) + "B" : v >= 1e6 ? +(v / 1e6).toFixed(1) + "M" : v >= 1e4 ? Math.round(v / 1e3) + "k" : v >= 1e3 ? +(v / 1e3).toFixed(1) + "k" : String(Math.round(v)));
  function cost(P, d) { return d.nodes.reduce((a, n) => { const c = CAT[n.kind]; return a + (c.types ? typ(n).cost * n.n * (n.kind === "db" ? n.opts.rf : 1) : c.cost || 0); }, 0); }

  /* ---------- routing: which nodes does a request type touch? ---------- */
  function plan(P, d, f) {
    const clients = d.nodes.filter((n) => n.kind === "client"), label = f.method + " " + f.path;
    if (!clients.length) return { ok: false, why: "Add a Client. It is where traffic enters the design." };
    const serves = (a) => a.kind === "app" && (!a.opts.serves || a.opts.serves === "all" || a.opts.serves === f.id);
    let best = null;
    const dfs = (cur, front, seen) => {
      const o = outs(d, cur.id), apps = o.filter(serves);
      if (apps.length) { best = { front, apps }; return; }
      for (const k of f.cdn ? ["cdn", "lb"] : ["lb", "cdn"]) for (const n of o) if (n.kind === k && !seen.has(n.id)) { dfs(n, front.concat(n), new Set(seen).add(n.id)); if (best) return; }
    };
    for (const c of clients) { dfs(c, [], new Set([c.id])); if (best) { best.client = c; break; } }
    if (!best) return { ok: false, why: `${label} cannot reach an application service. Connect Client → Load balancer → Application service (a CDN may sit in front).` };
    const subs = [];
    for (const a of best.apps) {
      const ops = [], need = (kind, from) => outs(d, (from || a).id, kind)[0];
      const miss = (what, n) => ({ ok: false, node: (n || a).id, why: `${(n || a).name} is not connected to ${what}, which ${label} needs.` });
      for (const st of f.steps) {
        if (st.when && !st.when(a, d)) continue;
        if (st.op === "id") { const n = need("id"); if (!n) return miss("an ID allocator"); ops.push({ t: "id", node: n, st }); }
        else if (st.store === "db" && st.op === "read") { const db = need("db"); if (!db) return miss("a database"); ops.push({ t: "read", db, cache: st.cached ? need("cache") : null, st }); }
        else if (st.store === "db") {
          const q = st.async ? need("queue") : null;
          if (q) { const w = need("worker", q), db = w && need("db", w); if (!w) return miss("a worker", q); if (!db) return miss("a database", w); ops.push({ t: "qwrite", q, w, db, st }); }
          else { const db = need("db"); if (!db) return miss("a database"); ops.push({ t: "write", db, st }); }
        }
        else if (st.store === "blob") { const n = need("blob"); if (!n) return miss("an object store"); ops.push({ t: "blob", node: n, st }); }
        else if (st.store === "cache") { const n = need("cache"); if (!n) return miss("a cache"); ops.push({ t: "kv", node: n, st }); }
      }
      subs.push({ app: a, ops });
    }
    const tot = subs.reduce((s, x) => s + typ(x.app).cap * x.app.n, 0);
    subs.forEach((x) => (x.share = (typ(x.app).cap * x.app.n) / tot));
    return { ok: true, client: best.client, front: best.front, subs };
  }

  /* ---------- one simulated minute ---------- */
  const shape = (s, t) => (s.shape === "spike" ? (t < 10 ? 1 / 3 : t < 15 ? 1 / 3 + ((t - 9) / 6) * (2 / 3) : t < 45 ? 1 : 1 - ((t - 44) / 16) * (2 / 3)) : 1);
  function tick(P, d, plans, suite, t, backlog, rand, sink) {
    const mult = shape(suite, t), failing = suite.fail && t >= FAIL_FROM && t < FAIL_TO ? suite.fail.kind : null;
    const lost = (n) => (failing === n.kind && (!suite.fail.node || true) ? 1 : 0);
    const ks = (db) => P.db.keys.find((k) => k.id === db.opts.key) || P.db.keys[0];
    let alive = {}, st, edges, info;
    const sigma = (id) => (alive[id] === undefined ? 1 : alive[id]);
    for (let pass = 0; pass < 4; pass++) {
      st = {}; edges = {}; info = {};
      const S = (n) => st[n.id] || (st[n.id] = { rho: 0, avg: 0, load: 0, parts: [], kind: n.kind });
      const E = (a, b, r) => { const k = a.id + ">" + b.id; edges[k] = (edges[k] || 0) + r; };
      for (const f of P.flows) {
        const pl = plans[f.id]; if (!pl || !pl.ok) continue;
        const rate = (suite.rates[f.id] || 0) * mult, hot = f.kind === "read" && mult > 0.5 ? suite.hot || 0 : 0;
        const fi = (info[f.id] = { subs: [] });
        const cdn = f.cdn ? pl.front.find((n) => n.kind === "cdn" && n.opts.ttl > 0) : null;
        // the CDN and cache hit ratios depend on each other, so solve the whole read chain once per flow
        const rd = pl.subs[0].ops.find((o) => o.t === "read"), cache = rd && rd.cache;
        let ch = { cdnHit: 0, cacheHit: 0, db: rate, hotDb: rate * hot };
        if (rd && (cdn || cache)) {
          const K = cache ? (typ(cache).gb * 1e9 * cache.n) / (P.data.bytes + 90) : 0;
          const ttl = cache ? (cache.opts.inval === "write" && rd.st.immutable ? Infinity : cache.opts.ttl) : 0;
          const cold = cache && suite.fail && suite.fail.kind === "cache" && t >= FAIL_FROM ? Math.max(0, 1 - (t - FAIL_FROM) / 15) / cache.n : 0;
          ch = chain(P.data.records, P.data.zipf, rate, hot, cdn ? cdn.opts.ttl : 0, K, ttl, cold);
        } else if (cdn) ch = chain(P.data.records, P.data.zipf, rate, hot, cdn.opts.ttl, 0, 0, 0);
        fi.cdnHit = ch.cdnHit; fi.cacheHit = ch.cacheHit;
        let reach = rate, prev = pl.client;
        for (const n of pl.front) {
          E(prev, n, reach); const s = S(n);
          if (n.kind === "cdn") { s.load += reach; reach *= 1 - (f.cdn ? ch.cdnHit : 0); }
          else { const cap = typ(n).cap * Math.max(0, n.n - lost(n)); s.load += reach; s.cap = cap; s.rho += cap ? reach / cap : Infinity; s.c = typ(n).cores * Math.max(1, n.n - lost(n)); reach *= sigma(n.id); }
          prev = n;
        }
        for (const sb of pl.subs) {
          const a = sb.app, s = S(a), cap = typ(a).cap * Math.max(0, a.n - lost(a)); let r = reach * sb.share;
          E(prev, a, r); s.load += r * (f.weight || 1); s.cap = cap; s.rho += cap ? (r * (f.weight || 1)) / cap : Infinity; s.c = typ(a).cores * Math.max(1, a.n - lost(a)); r *= sigma(a.id);
          const si = { app: a, ops: [] }; fi.subs.push(si);
          for (const op of sb.ops) {
            const o = { op }; si.ops.push(o);
            if (op.t === "id") { const n = op.node, x = S(n), c2 = typ(n).cap * Math.max(0, n.n - lost(n)), q = r * (op.st.per || 1); E(a, n, q); x.load += q; x.cap = c2; x.rho += c2 ? q / c2 : Infinity; x.c = 2 * Math.max(1, n.n); r *= op.st.lease ? Math.max(sigma(n.id), 0.999) : sigma(n.id); }
            else if (op.t === "read") {
              let dbRate = r, hotR = r * hot;
              if (op.cache) { const n = op.cache, x = S(n), per = typ(n).cap, ops = r * (2 - ch.cacheHit); E(a, n, r); x.load += ops; x.cap = per * n.n; const h = (ops * (1 - hot)) / n.n + ops * hot; x.rho += h / per; x.avg += ops / n.n / per; x.c = 8; r *= sigma(n.id); }
              if (cdn || op.cache) { const base = rate * (1 - ch.cdnHit) * sb.share, sc = base ? Math.min(1, r / base) : 0; dbRate = ch.db * sb.share * sc; hotR = ch.hotDb * sb.share * sc; }
              o.dbP = r ? Math.min(1, dbRate / r) : 0;
              dbLoad(op.db, f, "r", dbRate, hotR, a, o);
              r = r; // reads do not thin the stream further for later steps
            }
            else if (op.t === "write") { dbLoad(op.db, f, "w", r * (op.st.per || 1), 0, a, o); if (op.st.serial) { const x = S(op.db); o.serialRho = (r * CAT.db.wlat[0] * 1.6) / 1000; x.serial = Math.max(x.serial || 0, o.serialRho); } r *= o.sig === undefined ? 1 : 1; }
            else if (op.t === "qwrite") {
              const q = op.q, w = op.w, xq = S(q), xw = S(w), qc = typ(q).cap, wc = (typ(w).cap * Math.max(0, w.n - lost(w))) / (op.st.job || 1);
              E(a, q, r); xq.load += r; xq.cap = qc; xq.rho += r / qc; xq.c = 16;
              const inq = r * sigma(q.id), bl = backlog[q.id] || 0, done = Math.min(inq + bl / 60, wc);
              o.nextBacklog = Math.max(0, bl + (inq - done) * 60); o.lag = wc ? o.nextBacklog / wc : Infinity; xq.backlog = o.nextBacklog; xq.lag = o.lag;
              E(q, w, done); xw.load += done; xw.cap = wc; xw.rho += wc ? (inq + bl / 60) / wc : Infinity; xw.c = 4;
              dbLoad(op.db, f, "w", done, 0, w, o);
            }
            else if (op.t === "blob") { E(a, op.node, r); S(op.node).load += r; }
            else if (op.t === "kv") { const n = op.node, x = S(n), per = typ(n).cap, ops = r * (op.st.per || 1); E(a, n, ops); x.load += ops; x.cap = per * n.n; x.rho += ops / n.n / per; x.avg += ops / n.n / per; x.c = 8; r *= sigma(n.id); }
          }
        }
        function dbLoad(db, f2, rw, q, hotQ, from, o) {
          const x = S(db), k = ks(db), ty = typ(db), n = db.n, rf = db.opts.rf, dead = lost(db), point = k.point[f2.id] !== false;
          const liveR = rf - dead, rc = ty.cap * (P.limits.strongReads ? Math.min(1, liveR) : liveR), wc = ty.w;
          E(from, db, q); x.load += q; x.shards = n;
          const down = rw === "r" ? liveR <= 0 : liveR <= 0 || (db.opts.ack === "quorum" && liveR < Math.floor(rf / 2) + 1);
          const capOne = rw === "r" ? rc : wc; let share, hotLoad;
          if (!point) { share = 1; hotLoad = q; x.parts.push(["scatter", f2.id, q, n]); o.scatter = n; }
          else { const sk = rw === "w" && k.writeHot ? n : k.skew || 1; share = Math.min(1, sk / n); hotLoad = (q - hotQ) * share + hotQ; if (rw === "w" && k.writeHot && n > 1) x.parts.push(["whot", f2.id, q, n]); else if (hotQ > q * 0.2) x.parts.push(["hot", f2.id, hotQ, n]); else if (sk > 1 && n > 1) x.parts.push(["skew", f2.id, hotLoad, n]); }
          x.rho += capOne ? hotLoad / capOne : Infinity; x.avg += capOne ? (point ? q / n : q) / capOne : Infinity; x.c = 16 * Math.max(1, liveR); x.capR = rc; x.capW = wc;
          o.hotFrac = q ? hotLoad / (point ? q : hotLoad) : 0; if (!point) o.hotFrac = 1;
          o.down = down ? (point ? o.hotFrac : 1) : 0; if (down) { x.down = true; x.downWhy = liveR <= 0 ? "norep" : "quorum"; }
          o.db = db; o.rw = rw; o.rfLive = Math.max(1, liveR);
        }
      }
      const next = {}; for (const id in st) { const x = st[id]; next[id] = x.kind === "cdn" || x.kind === "blob" ? 1 : Math.min(1, 1 / Math.max(x.rho, 1e-9)); }
      alive = next;
    }
    // commit queue backlogs
    for (const fid in info) for (const si of info[fid].subs) for (const o of si.ops) if (o.op.t === "qwrite") backlog[o.op.q.id] = o.nextBacklog;
    for (const id in st) { const x = st[id]; const r = Math.min(x.rho, 0.999); x.pw = x.c ? erlangC(Math.min(x.c, 2000), r) : 0; x.drain = x.cap ? (x.cap * (1 - r)) / 1000 : x.capR ? (x.capR * (1 - r)) / 1000 : 0; x.sig = x.kind === "cdn" || x.kind === "blob" ? 1 : Math.min(1, 1 / Math.max(x.rho, 1e-9)); x.sigAvg = Math.min(1, 1 / Math.max(x.avg || 0, 1e-9)); }

    /* Monte Carlo: walk sampled requests through the plan */
    const out = { t, mult, failing, nodes: st, edges, flows: {} };
    for (const f of P.flows) {
      const pl = plans[f.id], fi = info[f.id], rate = (suite.rates[f.id] || 0) * mult; if (!pl || !pl.ok || !fi) continue;
      const N = Math.max(60, Math.round(900 * mult)), lat = new Float32Array(N); let n = 0, err = 0; const snk = sink[f.id];
      const hop = (x, l, ctx) => {
        if (x.rho >= 1) { if (rand() > x.sig) return -1; const w = 200 + rand() * 800 + logn(rand, l); ctx.add(x, w); return w; }
        let w = NET + logn(rand, l); if (rand() < x.pw && x.drain > 0) w += -Math.log(1 - rand()) / x.drain; ctx.add(x, w); return w;
      };
      for (let i = 0; i < N; i++) {
        let tt = 0, bad = false, top = 0, topId = null; const ctx = { add: (x, w, id) => { if (w > top) { top = w; topId = x; } } };
        const go = (x, l) => { if (bad) return; const w = hop(x, l, ctx); if (w < 0) { bad = true; topId = x; } else tt += w; };
        let served = false;
        for (const fr of pl.front) { const x = st[fr.id]; if (fr.kind === "cdn") { tt += logn(rand, CAT.cdn.lat); if (f.cdn && rand() < fi.cdnHit) { served = true; break; } } else go(x, CAT.lb.lat); }
        if (!served && !bad) {
          let pick = rand(), si = fi.subs[0], k = 0; for (const sb of pl.subs) { if ((pick -= sb.share) <= 0) { si = fi.subs[k]; break; } k++; }
          go(st[si.app.id], f.appMs);
          for (const o of si.ops) {
            if (bad) break; const op = o.op;
            if (op.t === "id") { if (!op.st.lease || rand() < (op.st.per || 1)) { if (op.st.lease) { tt += 0; } else go(st[op.node.id], CAT.id.lat); } }
            else if (op.t === "read") {
              if (op.cache) { go(st[op.cache.id], CAT.cache.lat); if (bad) break; if (rand() < fi.cacheHit) continue; }
              dbHop(o, CAT.db.rlat);
            }
            else if (op.t === "write") { if (op.st.serial) { const rho = Math.min(0.999, o.serialRho); if (o.serialRho >= 1 && rand() > 1 / o.serialRho) { bad = true; topId = st[op.db.id]; topId.serialHit = true; break; } const mu = 1000 / (CAT.db.wlat[0] * 1.6); if (rand() < rho) { const w = -Math.log(1 - rand()) / ((mu * (1 - rho)) / 1000); tt += w; if (w > top) { top = w; topId = st[op.db.id]; st[op.db.id].serialHit = true; } } } dbHop(o, CAT.db.wlat); }
            else if (op.t === "qwrite") go(st[op.q.id], CAT.queue.lat);
            else if (op.t === "blob") { const w = logn(rand, op.st.op === "read" ? CAT.blob.rlat : CAT.blob.wlat); tt += w; if (w > top) { top = w; topId = st[op.node.id]; } }
            else if (op.t === "kv") go(st[op.node.id], CAT.cache.lat);
          }
        }
        function dbHop(o, l) {
          const x = st[o.db.id], onHot = rand() < o.hotFrac;
          if (o.down && (o.scatter || onHot) && rand() < (o.scatter ? 1 : 1)) { if (o.scatter || onHot) { bad = true; topId = x; return; } }
          const rho = onHot ? x.rho : x.avg, sig = onHot ? x.sig : x.sigAvg;
          if (rho >= 1) { if (rand() > sig) { bad = true; topId = x; return; } const w = 200 + rand() * 800; tt += w; if (w > top) { top = w; topId = x; } return; }
          const cap = o.rw === "r" ? x.capR : x.capW, drain = (cap * (1 - rho)) / 1000, pw = onHot ? x.pw : erlangC(Math.min(x.c, 2000), Math.min(rho, 0.999));
          let w = NET;
          if (o.scatter) { let m = 0; for (let j = 0; j < Math.min(o.scatter, 64); j++) m = Math.max(m, logn(rand, l)); w += m; x.scatterHit = true; }
          else if (o.rw === "w" && o.db.opts.ack === "quorum" && o.rfLive > 1) { const a = []; for (let j = 0; j < o.rfLive; j++) a.push(logn(rand, l) + (j ? 0.5 : 0)); a.sort((p, q) => p - q); w += a[Math.floor(o.db.opts.rf / 2)] === undefined ? a[a.length - 1] : a[Math.floor(o.db.opts.rf / 2)]; }
          else w += logn(rand, l);
          if (rand() < pw && drain > 0) w += -Math.log(1 - rand()) / drain;
          tt += w; if (w > top) { top = w; topId = x; }
        }
        if (bad || tt > TIMEOUT) { err++; snk.err++; if (topId) snk.cause.set(topId, (snk.cause.get(topId) || 0) + 1); }
        else { lat[n++] = tt; snk.push(tt); if (tt > f.p99 && topId) snk.slow.set(topId, (snk.slow.get(topId) || 0) + 1); }
        snk.total++;
      }
      const sorted = lat.subarray(0, n).sort();
      out.flows[f.id] = { rate, p50: pct(sorted, n, 0.5), p99: pct(sorted, n, 0.99), err: err / N, cdnHit: fi.cdnHit, cacheHit: fi.cacheHit };
    }
    return out;
  }

  /* ---------- run one suite for the whole hour ---------- */
  function runSuite(P, d, plans, suite, seed) {
    const rand = rng(seed), backlog = {}, sink = {}, ticks = [];
    for (const f of P.flows) { const a = []; sink[f.id] = { push: (v) => a.push(v), a, err: 0, total: 0, cause: new Map(), slow: new Map() }; }
    for (let t = 0; t < TICKS; t++) ticks.push(tick(P, d, plans, suite, t, backlog, rand, sink));
    const peak = {}; ticks.forEach((tk) => { for (const id in tk.nodes) { const x = tk.nodes[id]; if (!peak[id] || x.rho > peak[id].rho) peak[id] = Object.assign({ t: tk.t }, x); } });
    const flows = {};
    for (const f of P.flows) {
      const s = sink[f.id], pl = plans[f.id]; if (!pl || !pl.ok) { flows[f.id] = { ok: false, routed: false }; continue; }
      const a = Float32Array.from(s.a).sort(), n = a.length, p99 = pct(a, n, 0.99), err = s.total ? s.err / s.total : 0, lim = (P.limits.err || 0.001);
      const r = (flows[f.id] = { routed: true, p50: pct(a, n, 0.5), p99, err, ok: err <= lim && p99 <= f.p99 && n > 0 });
      let lagMax = 0; ticks.forEach((tk) => { for (const id in tk.nodes) if (tk.nodes[id].lag > lagMax) lagMax = tk.nodes[id].lag; });
      const as = f.steps.find((x) => x.async && x.lag); if (as && pl.subs.some((sb) => sb.ops.some((o) => o.t === "qwrite"))) { r.lag = lagMax; if (lagMax > as.lag) { r.ok = false; r.lagOver = as.lag; } }
      if (!r.ok) { const m = err > lim ? s.cause : s.slow; let best = null, bn = 0; m.forEach((v, k) => { if (v > bn) { bn = v; best = k; } }); r.culprit = best; r.why = explain(P, d, f, r, best, ticks, suite, peak); }
    }
    return { id: suite.id, ticks, peak, flows, ok: P.flows.every((f) => flows[f.id].ok) };
  }
  function explain(P, d, f, r, x, ticks, suite, peak) {
    const lim = P.limits.err || 0.001, head = r.err > lim ? `${(r.err * 100).toFixed(r.err < 0.01 ? 2 : 1)}% of requests failed` : r.lagOver ? `the queue fell ${Math.round(r.lag)} s behind (limit ${r.lagOver} s)` : `p99 was ${fmtMs(r.p99)} against a ${f.p99} ms target`;
    if (!x) return head + ".";
    const id = Object.keys(peak).find((k) => ticks.some((tk) => tk.nodes[k] === x)) || null, n = id && byId(d, id), pk = id ? peak[id] : x, name = n ? n.name : "a component";
    let why = "";
    if (n && n.kind === "db") {
      const k = P.db.keys.find((q) => q.id === n.opts.key) || {}, parts = pk.parts || [], sc = parts.find((p) => p[0] === "scatter"), hot = parts.find((p) => p[0] === "hot"), wh = parts.find((p) => p[0] === "whot"), sk = parts.find((p) => p[0] === "skew");
      if (pk.down || x.down) why = (x.downWhy || pk.downWhy) === "quorum" ? `a replica of ${name} was lost and a quorum of ${n.opts.rf} copies cannot be reached with ${n.opts.rf - 1}, so writes to that shard were refused` : `${name} keeps a single copy, so when that node was lost its shard was unreachable`;
      else if (x.serialHit && pk.rho < 0.9) why = `every ${f.method} ${f.path} takes the same lock in ${name}, so they run one at a time and queue behind each other`;
      else if (pk.rho >= 0.9) why = `the hottest shard of ${name} reached ${Math.round(pk.rho * 100)}% of its capacity` + (sc ? `: partitioned by ${k.name}, a lookup cannot be sent to one shard, so each request is sent to all ${n.n}` : hot ? `: one hot key sends ${num(hot[2])} reads/s to a single shard, and adding shards does not spread a single key` : wh ? `: partitioned by ${k.name}, every new write lands on the newest shard` : sk ? `: partitioned by ${k.name}, load is uneven across shards` : "");
      else if (sc || x.scatterHit) why = `each lookup in ${name} waits for the slowest of ${n.n} shards because the partition key is ${k.name}`;
      else why = `most of the slow requests spent their time in ${name}` + (n.opts.ack === "quorum" && f.kind === "write" ? " waiting for a quorum of replicas" : "");
    } else if (n && pk.rho >= 0.9) why = `${name} reached ${Math.round(pk.rho * 100)}% of its capacity (${num(pk.load)}/s offered, ${num(pk.cap || 0)}/s available${pk.t >= FAIL_FROM && pk.t < FAIL_TO && suite.fail && suite.fail.kind === n.kind ? " after losing one instance" : ""})`;
    else if (n && n.kind === "worker") why = `${name} could not keep up with the queue`;
    else if (n) why = `most of the slow requests spent their time in ${name}`;
    return head + (why ? ": " + why + "." : ".");
  }
  const fmtMs = (v) => (v >= 100 ? Math.round(v) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + " ms";

  /* ---------- grade: invariants + every suite ---------- */
  function grade(P, d) {
    const checks = [], plans = {}, add = (group, name, ok, why, node) => checks.push({ group, name, ok: !!ok, why: ok ? "" : why, node: node || null });
    for (const f of P.flows) { const pl = (plans[f.id] = plan(P, d, f)); add("Request paths", `${f.method} ${f.path} reaches everything it needs`, pl.ok, pl.why, pl.node); }
    const routed = P.flows.every((f) => plans[f.id].ok), used = new Map();
    for (const f of P.flows) { const pl = plans[f.id]; if (!pl.ok) continue; pl.front.forEach((n) => used.set(n.id, n)); pl.subs.forEach((sb) => { used.set(sb.app.id, sb.app); sb.ops.forEach((o) => ["node", "db", "cache", "q", "w"].forEach((k) => o[k] && used.set(o[k].id, o[k]))); }); }
    const U = [...used.values()], dbs = U.filter((n) => n.kind === "db"), L = P.limits, c = cost(P, d);
    if (routed) {
      const sp = U.filter((n) => (["lb", "app", "worker"].includes(n.kind) && n.n < 2) || (n.kind === "db" && n.opts.rf < 2) || (n.kind === "id" && n.n < 2 && !(P.spofOk && P.spofOk(n, d))));
      add("Invariants", "No single point of failure on a request path", !sp.length, sp.length ? `${sp.map((n) => n.name).join(", ")} ${sp.length > 1 ? "each run" : "runs"} as a single ${sp[0].kind === "db" ? "copy" : "instance"}. Losing that machine takes the request path down.` : "", sp[0] && sp[0].id);
      if (L.rf) { const bad = dbs.find((n) => n.opts.rf < L.rf || (L.rpo0 && n.opts.ack !== "quorum")); add("Invariants", `Durability: ${L.rf} copies${L.rpo0 ? ", no acknowledged write lost (RPO 0)" : ""}`, !bad, bad ? (bad.opts.rf < L.rf ? `${bad.name} keeps ${bad.opts.rf} cop${bad.opts.rf > 1 ? "ies" : "y"}; the constraint asks for ${L.rf}.` : `${bad.name} acknowledges a write before the replicas have it. If the leader dies in that window the write is gone, so RPO is not 0. Use quorum acknowledgement.`) : "", bad && bad.id); }
      if (L.stale !== undefined) {
        let worst = 0, who = null, what = ""; const see = (v, n, w) => { if (v > worst) { worst = v; who = n; what = w; } };
        U.forEach((n) => { if (n.kind === "cdn" && n.opts.ttl && P.flows.some((f) => f.cdn)) see(n.opts.ttl, n, "its edge TTL"); if (n.kind === "cache") see(n.opts.inval === "write" ? 1 : n.opts.ttl, n, "its entry TTL with no delete on write"); if (n.kind === "db" && n.opts.rf > 1 && !L.strongReads) see(n.opts.ack === "async" ? 1 : 0.2, n, "replica lag"); });
        add("Invariants", `Staleness: a change is visible within ${dur(L.stale)}`, worst <= L.stale, who ? `${who.name} can serve an old answer for up to ${dur(worst)} (${what}); the limit is ${dur(L.stale)}.` : "", who && who.id);
      }
      if (P.data.records && dbs.length) { const need = (P.data.records * P.data.bytes * (P.data.overhead || 1.4)) / 1e9, bad = dbs.find((n) => need > n.n * typ(n).gb * 0.8), have = bad && bad.n * typ(bad).gb; add("Invariants", `Storage: hold ${num(P.data.records)} records (${num(need)} GB per copy with indexes)`, !bad, bad ? `${bad.name} has ${num(have)} GB per copy (${bad.n} × ${num(typ(bad).gb)} GB). ${num(need)} GB of data should fill at most 80% of it, so it needs ${num(need / 0.8)} GB.` : "", bad && bad.id); }
      (P.checks || []).forEach((fn) => { [].concat(fn({ P, d, plans, used: U, dbs, key: (n) => P.db.keys.find((k) => k.id === n.opts.key) }) || []).forEach((r) => add("Invariants", r.name, r.ok, r.why, r.node)); });
      if (L.budget) add("Invariants", `Cost: at most $${L.budget.toFixed(2)} per hour`, c <= L.budget + 1e-9, `This design costs $${c.toFixed(2)} per hour. Look for capacity that sits idle under every suite.`);
    }
    const suites = [];
    if (routed) P.suites.forEach((s, i) => { const r = runSuite(P, d, plans, s, 1234 + i * 77); suites.push(r); P.flows.forEach((f) => { const fr = r.flows[f.id]; add(s.name, `${f.method} ${f.path}: p99 ≤ ${f.p99} ms, errors ≤ ${(L.err || 0.001) * 100}%`, fr.ok, fr.why, fr.culprit && Object.keys(r.peak).find((k) => r.ticks.some((tk) => tk.nodes[k] === fr.culprit))); }); });
    else P.suites.forEach((s) => P.flows.forEach((f) => add(s.name, `${f.method} ${f.path}: p99 ≤ ${f.p99} ms`, false, "Not run: the request paths above are incomplete.")));
    const pass = checks.filter((x) => x.ok).length;
    return { checks, plans, suites, cost: c, routed, score: Math.round((pass / checks.length) * 100), pass, total: checks.length };
  }

  const api = { CAT, grade, plan, cost, newNode, optsFor, sub, num, dur, fmtMs, shape, chain, erlangC, TICKS, FAIL_FROM, FAIL_TO };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root && root.DSA) root.DSA.LabSim = api; else if (root) (root.DSA = root.DSA || {}).LabSim = api;
})(typeof window !== "undefined" ? window : null);
