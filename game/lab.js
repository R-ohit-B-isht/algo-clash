/* System design lab: read the brief, build a design from components, run it against the simulator,
   then predict what breaks when the reference design is changed. */
(function () {
  const AC = (window.AC = window.AC || {});
  const L = () => DSA.LabSim;
  const esc = (s) => AC.esc(s);
  const SHORT = { client: "Client", cdn: "CDN", lb: "LB", app: "App", cache: "Cache", db: "DB", queue: "Queue", worker: "Worker", blob: "Blobs", id: "IDs" };
  const WHAT = {
    client: "Where requests start. Connect it to the first thing a request should hit.",
    cdn: "Edge servers that answer repeated GETs without touching your servers. Cached answers can be stale for as long as the TTL.",
    lb: "Spreads requests over the application servers. A single one is a single point of failure.",
    app: "Stateless servers that run your code. Add instances for throughput and so that losing one does not matter.",
    cache: "In-memory key-value store in front of the database. Fast, but an entry can be out of date until it expires or is deleted.",
    db: "The durable store. Shards add capacity and storage, copies add durability, and the partition key decides which shard a request goes to.",
    queue: "Holds work so the request can return at once. Workers drain it later, which adds lag.",
    worker: "Background servers that take jobs from the queue.",
    blob: "Cheap storage for large files such as images. Slower than a database per request.",
    id: "Hands out unique ids. Used on the write path."
  };
  const COL = { client: 0, cdn: 1, lb: 2, app: 3, cache: 4, db: 4, id: 4, blob: 4, queue: 4, worker: 5 };
  const clone = (d) => JSON.parse(JSON.stringify(d));
  const key = (P) => "algoclash:lab:" + P.id;
  const load = (P) => { try { const d = JSON.parse(localStorage.getItem(key(P))); if (d && d.nodes) return d; } catch (e) {} return starter(P); };
  const save = (P, d) => { try { localStorage.setItem(key(P), JSON.stringify(d)); } catch (e) {} };
  function starter(P) {
    const d = { nodes: [], edges: [["c", "app"], ["app", "db"]] };
    [["c", "client"], ["app", "app"], ["db", "db"]].forEach(([id, k], i) => d.nodes.push(L().newNode(P, k, id, 40 + i * 200, 200)));
    return d;
  }
  const nm = (n) => n.name || L().CAT[n.kind].name;
  const num = (v) => L().num(v);

  /* ---------- diagram ---------- */
  function diagram(d, sel, bad) {
    const cols = {}; d.nodes.forEach((n) => (cols[COL[n.kind]] = cols[COL[n.kind]] || []).push(n));
    const used = Object.keys(cols).map(Number).sort((a, b) => a - b), W = 360, bw = Math.min(62, (W - 8) / used.length - 8), bh = 34;
    const rows = Math.max(...used.map((c) => cols[c].length)), H = Math.max(120, rows * 52 + 16), pos = {};
    used.forEach((c, ci) => cols[c].forEach((n, ri) => { pos[n.id] = [8 + ci * ((W - 16 - bw) / Math.max(1, used.length - 1)) + (used.length === 1 ? 0 : 0), H / 2 - (cols[c].length * 52) / 2 + ri * 52 + 9]; }));
    const edges = d.edges.filter((e) => pos[e[0]] && pos[e[1]]).map((e) => {
      const a = pos[e[0]], b = pos[e[1]], fwd = b[0] > a[0];
      const x1 = fwd ? a[0] + bw : a[0] + bw / 2, y1 = fwd ? a[1] + bh / 2 : (b[1] > a[1] ? a[1] + bh : a[1]);
      const x2 = fwd ? b[0] : b[0] + bw / 2, y2 = fwd ? b[1] + bh / 2 : (b[1] > a[1] ? b[1] : b[1] + bh);
      return `<line x1="${x1}" y1="${y1}" x2="${x2 - (fwd ? 4 : 0)}" y2="${y2}" class="lab-edge" marker-end="url(#lab-arr)"/>`;
    }).join("");
    const nodes = d.nodes.map((n) => { const p = pos[n.id], cat = L().CAT[n.kind], cnt = cat.unit ? ` ×${n.n}` : "";
      return `<g class="lab-node ${sel === n.id ? "sel" : ""} ${bad && bad[n.id] ? "bad" : ""}" data-node="${esc(n.id)}"><rect x="${p[0]}" y="${p[1]}" width="${bw}" height="${bh}" rx="8"/><text x="${p[0] + bw / 2}" y="${p[1] + (cnt || n.kind === "db" ? 14 : 21)}">${SHORT[n.kind]}</text>${cnt ? `<text class="sub" x="${p[0] + bw / 2}" y="${p[1] + 27}">${cnt.trim()}${n.kind === "db" ? " · rf" + n.opts.rf : ""}</text>` : ""}</g>`; }).join("");
    return `<svg class="lab-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Design diagram"><defs><marker id="lab-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8z" class="lab-arrow"/></marker></defs>${edges}${nodes}</svg>`;
  }

  /* ---------- describe a change between two designs, in words ---------- */
  function diff(P, a, b) {
    const out = [], A = Object.fromEntries(a.nodes.map((n) => [n.id, n])), B = Object.fromEntries(b.nodes.map((n) => [n.id, n]));
    const optLab = (n, k, v) => { const o = L().optsFor(P, n.kind).find((x) => x[0] === k); const c = o && o[2].find((x) => x[0] === v); return [o ? o[1] : k, c ? c[1] : String(v)]; };
    a.nodes.filter((n) => !B[n.id]).forEach((n) => out.push(`Remove the <b>${esc(nm(n).toLowerCase())}</b>`));
    b.nodes.filter((n) => !A[n.id]).forEach((n) => out.push(`Add a <b>${esc(nm(n).toLowerCase())}</b>` + (Object.keys(n.opts || {}).length ? " (" + Object.keys(n.opts).map((k) => optLab(n, k, n.opts[k]).join(": ")).map(esc).join(", ") + ")" : "")));
    b.nodes.filter((n) => A[n.id]).forEach((n) => { const o = A[n.id], unit = (L().CAT[n.kind].unit || "instances").toLowerCase();
      if (o.n !== n.n) out.push(`<b>${esc(nm(n))}</b>: ${o.n} ${unit} → <b>${n.n}</b>`);
      if (o.type !== n.type) out.push(`<b>${esc(nm(n))}</b>: size ${esc(o.type)} → <b>${esc(n.type)}</b>`);
      Object.keys(n.opts || {}).forEach((k) => { if (o.opts[k] !== n.opts[k]) { const [lab, v] = optLab(n, k, n.opts[k]), was = optLab(o, k, o.opts[k])[1]; out.push(`<b>${esc(nm(n))}</b>: ${esc(lab.toLowerCase())} ${esc(was)} → <b>${esc(v)}</b>`); } });
    });
    const ek = (e) => e[0] + ">" + e[1], EA = new Set(a.edges.map(ek)), EB = new Set(b.edges.map(ek));
    a.edges.filter((e) => !EB.has(ek(e)) && B[e[0]] && B[e[1]]).forEach((e) => out.push(`Disconnect <b>${esc(nm(B[e[0]]))}</b> from <b>${esc(nm(B[e[1]]))}</b>`));
    b.edges.filter((e) => !EA.has(ek(e)) && A[e[0]] && A[e[1]]).forEach((e) => out.push(`Connect <b>${esc(nm(B[e[0]]))}</b> to <b>${esc(nm(B[e[1]]))}</b>`));
    return out;
  }
  const checkLab = (c) => (c.group === "Invariants" || c.group === "Request paths" ? c.name : c.group + ": " + c.name.replace(/: p99.*/, ""));

  /* ---------- the lab ---------- */
  function play(host, P, back) {
    let d = load(P), tab = "brief", sel = null, G = null, stale = true;
    const S = AC.State.get(), CAT = L().CAT;
    const node = (id) => d.nodes.find((n) => n.id === id);
    const change = () => { stale = true; save(P, d); };
    const REL = { "url-shortener": ["url-shortener", "unique-ids", "caching", "sharding"], "kv-store": ["replication", "sharding", "consistent-hashing", "cap"], "rate-limiter": ["rate-limiting", "distributed-counter", "caching"], "image-hosting": ["files-media", "cdn", "caching"], "leaderboard": ["event-counting", "message-queues", "batch-stream"], "ticket-booking": ["flash-sale", "booking", "transactions", "message-queues"] };
    const guides = (REL[P.id] || []).map((id) => AC.World.findNode("chapter:" + id)).filter(Boolean);
    const TABS = [["brief", "Brief"], ["build", "Build"], ["run", "Test"], ["break", "What breaks"], ["ref", "Answer"]];

    function brief() {
      const gb = (P.data.records * P.data.bytes) / 1e9, peak = {}; P.suites.forEach((s) => Object.keys(s.rates).forEach((f) => (peak[f] = Math.max(peak[f] || 0, s.rates[f]))));
      const rd = P.flows.filter((f) => f.kind === "read").reduce((a, f) => a + (P.suites[0].rates[f.id] || 0), 0), wr = P.flows.filter((f) => f.kind !== "read").reduce((a, f) => a + (P.suites[0].rates[f.id] || 0), 0);
      return `<div class="study-body">${AC.md(P.brief || P.ask)}</div>
        ${guides.length ? `<div class="sec-label">Learn the parts first</div><div class="list">${guides.map((g) => `<button class="item" data-guide="${esc(g.id)}"><span class="ico-box">${AC.ico("play", 20)}</span><span class="grow"><span class="strong" style="display:block">${S.doneGuide[g.key] ? "✓ " : ""}${esc(g.title)}</span><span class="small faint" style="display:block">${g.ref.steps.length} animated steps with questions</span></span>${AC.ico("chev", 16)}</button>`).join("")}</div>` : ""}
        <div class="sec-label">Requests it must serve</div>
        ${P.flows.map((f) => `<div class="card mb-8"><div class="row between"><code>${esc(f.method)} ${esc(f.path)}</code><span class="pill-badge">${f.kind === "read" ? "read" : "write"}</span></div><div class="small muted mt-8">${esc(f.desc)}</div><div class="small faint mt-8">Target: 99% of requests under <b>${f.p99} ms</b> · peak ${num(peak[f.id] || 0)}/s</div></div>`).join("")}
        <div class="sec-label">The numbers</div>
        <div class="stat-grid four">
          <div class="stat"><b>${num(P.data.records)}</b><span>records to hold</span></div>
          <div class="stat"><b>${num(gb)} GB</b><span>raw (${P.data.bytes} B each)</span></div>
          <div class="stat"><b>${num(gb * (P.data.overhead || 1.4))} GB</b><span>with indexes</span></div>
          <div class="stat"><b>${wr ? Math.round(rd / wr) + " : 1" : "all reads"}</b><span>reads to writes</span></div>
        </div>
        <div class="note small mt-12">Work these out before you build. Storage decides the smallest number of shards (keep each under 80% full); the peak request rate decides how many servers; the read to write ratio tells you whether caching will pay off.</div>
        <div class="sec-label">Rules the design must keep</div>
        <ol class="lab-rules">${P.constraints.map((c) => `<li>${AC.inline(c)}</li>`).join("")}</ol>
        <div class="sec-label">Load tests it will face</div>
        ${P.suites.map((s) => `<div class="card mb-8"><div class="strong">${esc(s.name)}</div><div class="small muted">${esc(s.desc)}</div><div class="small faint mt-8">${Object.keys(s.rates).map((f) => { const fl = P.flows.find((x) => x.id === f); return `${esc(fl.method)} ${esc(fl.path)}: ${num(s.rates[f])}/s`; }).join(" · ")}</div></div>`).join("")}`;
    }

    function cfg(n) {
      const cat = CAT[n.kind], others = d.nodes.filter((x) => x.id !== n.id && x.kind !== "client");
      const typeRow = cat.types ? `<label class="lab-f"><span>Size</span><select data-type>${Object.keys(cat.types).map((t) => { const x = cat.types[t]; return `<option value="${t}" ${n.type === t ? "selected" : ""}>${t.split(".")[1]} · ${num(x.cap)}/s${x.gb ? " · " + num(x.gb) + " GB" : ""} · $${x.cost.toFixed(2)}/h</option>`; }).join("")}</select></label>` : "";
      const cntRow = cat.unit ? `<div class="lab-f"><span>${esc(cat.unit)}</span><div class="stepper"><button data-n="-1" aria-label="Fewer">−</button><b>${n.n}</b><button data-n="1" aria-label="More">+</button></div></div>` : "";
      const opts = L().optsFor(P, n.kind).filter((o) => o[2].length > 1).map((o) => `<label class="lab-f"><span>${esc(o[1])}</span><select data-opt="${esc(o[0])}">${o[2].map((c, i) => `<option value="${i}" ${n.opts[o[0]] === c[0] ? "selected" : ""}>${esc(c[1])}</option>`).join("")}</select></label>`).join("");
      return `<div class="card lab-cfg">
        <div class="row between"><b class="strong">${esc(nm(n))}</b>${n.kind !== "client" ? `<button class="btn sm" id="lab-del">Remove</button>` : ""}</div>
        <div class="small muted mt-8">${WHAT[n.kind]}</div>
        ${cntRow}${typeRow}${opts}
        ${n.kind === "db" && n.type ? `<div class="small faint mt-8">Holds ${num(n.n * cat.types[n.type].gb)} GB per copy across ${n.n} shard${n.n > 1 ? "s" : ""}.</div>` : ""}
        <div class="eyebrow mt-12 mb-8">Sends requests to</div>
        <div class="chip-row wrap">${others.map((o) => `<button class="${d.edges.some((e) => e[0] === n.id && e[1] === o.id) ? "active" : ""}" data-link="${esc(o.id)}">${esc(nm(o))}</button>`).join("") || `<span class="small faint">Add another component first.</span>`}</div>
      </div>`;
    }
    function build() {
      const have = new Set(d.nodes.map((n) => n.kind)), c = L().cost(P, d), bad = {}; if (G && !stale) G.checks.forEach((x) => { if (!x.ok && x.node) bad[x.node] = 1; });
      return `<div class="row between"><div class="small muted">Tap a box to configure it.</div><div class="small num ${P.limits.budget && c > P.limits.budget ? "lab-over" : "faint"}">$${c.toFixed(2)}/h${P.limits.budget ? " of $" + P.limits.budget.toFixed(2) : ""}</div></div>
        <div class="lab-stage">${diagram(d, sel, bad)}</div>
        ${sel && node(sel) ? cfg(node(sel)) : `<div class="note small">You start with the simplest thing that could work: one server and one database. It fails most of the tests. Add components, connect them, then run the tests and fix what they report.</div>`}
        <div class="eyebrow mt-16 mb-8">Add a component</div>
        <div class="chip-row wrap">${P.palette.filter((k) => k !== "client").map((k) => `<button data-add="${k}">+ ${esc(CAT[k].name)}${have.has(k) ? "" : ""}</button>`).join("")}</div>
        <div class="row mt-16" style="gap:8px"><button class="btn sm grow" id="lab-reset">Start over</button><button class="btn primary sm grow" id="lab-run">Run the tests</button></div>`;
    }

    function run() {
      if (!G || stale) return `<div class="center-msg"><div class="muted">Simulating an hour of traffic for each test…</div></div>`;
      const groups = []; G.checks.forEach((c) => { let g = groups.find((x) => x.name === c.group); if (!g) groups.push((g = { name: c.group, list: [] })); g.list.push(c); });
      const first = G.checks.find((c) => !c.ok);
      return `<div class="stat-grid four">
          <div class="stat"><b>${G.score}%</b><span>${G.pass} of ${G.total} checks pass</span></div>
          <div class="stat"><b class="${P.limits.budget && G.cost > P.limits.budget ? "lab-over" : ""}">$${G.cost.toFixed(2)}</b><span>per hour${P.limits.budget ? " · budget $" + P.limits.budget.toFixed(2) : ""}</span></div>
        </div>
        ${first ? `<div class="lab-fix"><div class="eyebrow">Fix this next</div><div class="strong">${esc(checkLab(first))}</div><div class="small mt-8">${esc(first.why)}</div><button class="btn sm mt-12" id="lab-goto" data-n="${esc(first.node || "")}">Open the builder</button></div>` : `<div class="lab-pass"><div class="strong">Every check passes.</div><div class="small mt-8">Now see if you can explain each choice: open "What breaks" and predict the failure for each change.</div></div>`}
        ${groups.map((g) => { const su = G.suites.find((s) => { const sp = P.suites.find((x) => x.id === s.id); return sp && sp.name === g.name; }), sp = su && P.suites.find((x) => x.id === su.id);
          return `<div class="sec-label">${esc(g.name)}</div>${sp ? `<div class="small faint mb-8">${esc(sp.desc)}</div>` : ""}
          ${g.list.map((c) => `<div class="lab-check ${c.ok ? "ok" : "no"}"><span class="mark">${c.ok ? "✓" : "✕"}</span><div><div>${esc(c.name)}</div>${c.ok ? "" : `<div class="small why">${esc(c.why)}</div>`}</div></div>`).join("")}
          ${su ? `<div class="tbl mt-8"><table><thead><tr><th>Request</th><th>Median</th><th>p99</th><th>Target</th><th>Errors</th></tr></thead><tbody>${P.flows.map((f) => { const r = su.flows[f.id]; return `<tr><td><code>${esc(f.method)}</code></td><td>${r.routed ? L().fmtMs(r.p50) : "-"}</td><td class="${r.routed && r.p99 > f.p99 ? "lab-over" : ""}">${r.routed ? L().fmtMs(r.p99) : "-"}</td><td>${f.p99} ms</td><td class="${r.err > 0.001 ? "lab-over" : ""}">${r.routed ? (r.err * 100).toFixed(r.err && r.err < 0.01 ? 2 : 1) + "%" : "-"}</td></tr>`; }).join("")}</tbody></table></div>
          <div class="lab-load">${Object.keys(su.peak).filter((id) => node(id) && su.peak[id].cap).map((id) => { const pk = su.peak[id], r = Math.min(1, pk.rho); return `<div class="lab-loadrow"><span>${esc(nm(node(id)))}</span><div class="bar ${pk.rho >= 0.9 ? "bad" : ""}"><i style="width:${Math.max(2, Math.round(r * 100))}%"></i></div><span class="num">${Math.round(pk.rho * 100)}%</span></div>`; }).join("")}</div><div class="small faint">Busiest minute, share of capacity in use. Above about 80% the queue grows and p99 climbs fast.</div>` : ""}`; }).join("")}`;
    }

    function ref() {
      const R = P.ref;
      return `<div class="note small">Try the builder first. Reading the answer is worth more after you have seen your own design fail.</div>
        <div class="sec-label">Reference design</div><div class="lab-stage">${diagram(R)}</div>
        <div class="tbl"><table><thead><tr><th>Component</th><th>Count</th><th>Settings</th></tr></thead><tbody>${R.nodes.filter((n) => n.kind !== "client").map((n) => `<tr><td>${esc(CAT[n.kind].name)}</td><td>${CAT[n.kind].unit ? n.n + " × " + esc((n.type || "").split(".")[1] || "") : "-"}</td><td>${L().optsFor(P, n.kind).filter((o) => o[2].length > 1).map((o) => { const c = o[2].find((x) => x[0] === n.opts[o[0]]); return esc(o[1]) + ": <b>" + esc(c ? c[1] : n.opts[o[0]]) + "</b>"; }).join("<br>") || "-"}</td></tr>`).join("")}</tbody></table></div>
        <div class="sec-label">Why each choice</div><div class="study-body">${AC.md(P.solution)}</div>
        <button class="btn block mt-16" id="lab-loadref">Load this into the builder</button>
        <button class="btn primary block mt-12 nx-offer" id="lab-next">${AC.ico("mic", 18)} The interviewer pushes back${AC.Next.depthOf("lab:" + P.id) ? ` <span class="num">${AC.Next.depthOf("lab:" + P.id).best}/${AC.Next.depthOf("lab:" + P.id).of} held</span>` : ""}</button>`;
    }

    function brk() {
      const done = P.mutations.filter((m, i) => S.doneMisc && S.doneMisc[`lab:${P.id}:m${i}`]).length;
      return `<div class="study-body"><p>Each round takes the reference design, changes <b>one thing</b>, and runs the simulator. You say what goes wrong before you see the result. This is the question interviewers ask most: "what happens if you remove that?"</p></div>
        <div class="row between mt-12"><span class="small faint">${done} of ${P.mutations.length} predicted correctly</span></div>
        <button class="btn primary block mt-12" id="lab-brk">Start ${P.mutations.length} rounds</button>`;
    }
    function breakRun() {
      const qs = []; let i = 0;
      const prep = () => {
        AC.UI.frame(host, { progress: i / P.mutations.length, count: `${i}/${P.mutations.length}`, onExit: draw, body: `<div class="center-msg"><div class="muted">Running the simulator on each changed design…</div></div>` });
        if (i >= P.mutations.length) return AC.World.quizRun(host, P.title + ": what breaks", qs, draw, 6);
        setTimeout(() => {
          const m = P.mutations[i], dd = clone(P.ref); m[1](dd, (id) => dd.nodes.find((n) => n.id === id));
          dd.nodes.forEach((n) => { if (!n.name) n.name = CAT[n.kind].name; });
          const g = L().grade(P, dd), fails = g.checks.filter((c) => !c.ok), hit = fails.find((c) => (c.group + " " + c.name + " " + c.why).includes(m[2])) || fails[0];
          const changes = diff(P, P.ref, dd);
          if (hit && changes.length) {
            const right = checkLab(hit), wrong = AC.shuffle(g.checks.filter((c) => c.ok).map(checkLab).filter((x, k, a) => x !== right && a.indexOf(x) === k)).slice(0, 3);
            const opts = AC.shuffle([right].concat(wrong));
            qs.push({ id: `lab:${P.id}:m${i}`, title: P.title, eyebrow: "What breaks", promptHtml: `Take the reference design and change one thing:<div class="note mt-12">${changes.join("<br>")}</div><div class="mt-12">Which check fails?</div>`, options: opts, ok: opts.indexOf(right), why: hit.why + (fails.length > 1 ? `\n\nAlso failing: ${fails.filter((c) => c !== hit).slice(0, 2).map(checkLab).join("; ")}.` : ""), onRight: ((k) => () => { S.doneMisc = S.doneMisc || {}; S.doneMisc[`lab:${P.id}:m${k}`] = true; AC.State.save(); })(i) });
          }
          i++; prep();
        }, 30);
      };
      prep();
    }

    function draw() {
      AC.UI.frame(host, { onExit: back, body: `<div class="eyebrow">Design lab · ${esc(P.diff)}</div><h1 class="title mt-8">${esc(P.title)}</h1>
        <div class="chip-row mt-12 lab-tabs">${TABS.map(([k, t]) => `<button class="${tab === k ? "active" : ""}" data-tab="${k}">${t}</button>`).join("")}</div>
        <div class="mt-16" id="lab-body">${tab === "brief" ? brief() : tab === "build" ? build() : tab === "run" ? run() : tab === "break" ? brk() : ref()}</div>` });
      const q = (s) => host.querySelector(s), qa = (s) => host.querySelectorAll(s);
      qa("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; draw(); }));
      if (tab === "run" && (!G || stale)) setTimeout(() => { G = L().grade(P, d); stale = false; if (G.score === 100 && !S.doneLabs[P.id]) { const r = AC.State.markStudyDone("lab", P.id); AC.toast(`Lab passed · +${r.xp || 0} XP`); AC.updateHud(); } if (tab === "run") draw(); }, 40);
      qa("[data-guide]").forEach((b) => (b.onclick = () => AC.World.open(host, b.dataset.guide, draw)));
      qa("[data-node]").forEach((el) => (el.onclick = () => { if (tab !== "build") return; sel = el.dataset.node; draw(); }));
      qa("[data-add]").forEach((b) => (b.onclick = () => { const k = b.dataset.add; let id = k, i = 1; while (node(id)) id = k + ++i; const n = L().newNode(P, k, id, 0, 0); if (i > 1) n.name = CAT[k].name + " " + i; d.nodes.push(n); sel = id; change(); draw(); }));
      const n = sel && node(sel);
      if (n && tab === "build") {
        qa("[data-n]").forEach((b) => (b.onclick = () => { n.n = Math.max(1, Math.min(64, n.n + Number(b.dataset.n))); change(); draw(); }));
        const t = q("[data-type]"); if (t) t.onchange = () => { n.type = t.value; change(); draw(); };
        qa("[data-opt]").forEach((s) => (s.onchange = () => { const o = L().optsFor(P, n.kind).find((x) => x[0] === s.dataset.opt); n.opts[o[0]] = o[2][Number(s.value)][0]; change(); draw(); }));
        qa("[data-link]").forEach((b) => (b.onclick = () => { const to = b.dataset.link, i = d.edges.findIndex((e) => e[0] === n.id && e[1] === to); if (i >= 0) d.edges.splice(i, 1); else d.edges.push([n.id, to]); change(); draw(); }));
        const del = q("#lab-del"); if (del) del.onclick = () => { d.nodes = d.nodes.filter((x) => x.id !== n.id); d.edges = d.edges.filter((e) => e[0] !== n.id && e[1] !== n.id); sel = null; change(); draw(); };
      }
      const rs = q("#lab-reset"); if (rs) rs.onclick = () => { d = starter(P); sel = null; change(); draw(); };
      const rn = q("#lab-run"); if (rn) rn.onclick = () => { tab = "run"; draw(); };
      const gt = q("#lab-goto"); if (gt) gt.onclick = () => { tab = "build"; sel = gt.dataset.n && node(gt.dataset.n) ? gt.dataset.n : null; draw(); };
      const lr = q("#lab-loadref"); if (lr) lr.onclick = () => { d = clone(P.ref); d.nodes.forEach((x) => { if (!x.name) x.name = CAT[x.kind].name; }); sel = null; change(); tab = "build"; draw(); };
      const bk = q("#lab-brk"); if (bk) bk.onclick = breakRun;
      const nq = q("#lab-next"); if (nq) nq.onclick = () => AC.Next.run(host, { items: AC.Next.forLab(P), key: "lab:" + P.id, title: P.title, back: () => { AC.UI.leave(); draw(); } });
    }
    draw();
  }

  AC.Lab = { play, diagram };
})();
