/* Watch code run: a step player that draws the live variables (arrays, pointers, maps, grids, lists, trees) for every executed line. */
(function () {
  const AC = (window.AC = window.AC || {});
  const esc = (s) => AC.esc(s);
  const isObj = (v) => v && typeof v === "object";
  const show = (v) => v === null ? "None" : v === true ? "True" : v === false ? "False" : typeof v === "string" ? `"${v}"` : String(v);
  const cell = (v) => v === null ? "∅" : v === true ? "T" : v === false ? "F" : String(v);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* tests worth watching: not huge, not empty, closest to a short readable input first */
  const rankTests = (spec) => { const ts = (spec.tests || []).filter((t) => !t.big && t.args.length <= 160); const score = (t) => (/\[\]|""|\(\)|None/.test(t.args) ? 200 : 0) + Math.abs(t.args.length - 34); return (ts.length ? ts : spec.tests.slice(0, 1)).slice(0, 8).sort((a, b) => score(a) - score(b)); };
  const pickTest = (spec) => rankTests(spec)[0];

  /* which integer variables index which sequences, read off the source */
  function indexMap(code) {
    const idx = {}, pair = {}, add = (a, v) => { if (!/^\d+$/.test(v)) (idx[a] = idx[a] || new Set()).add(v); };
    let m; const re1 = /(\w+)\[([^\[\]]+)\]/g;
    while ((m = re1.exec(code))) (m[2].match(/[A-Za-z_]\w*/g) || []).forEach((v) => add(m[1], v));
    const re2 = /for\s+(\w+)\s*,\s*\w+\s+in\s+enumerate\((\w+)/g; while ((m = re2.exec(code))) add(m[2], m[1]);
    const re3 = /for\s+(\w+)\s+in\s+range\([^)]*len\((\w+)\)/g; while ((m = re3.exec(code))) add(m[2], m[1]);
    const re4 = /(\w+)\[(\w+)\]\[(\w+)\]/g; while ((m = re4.exec(code))) (pair[m[1]] = pair[m[1]] || []).push([m[2], m[3]]);
    return { idx, pair };
  }

  function scene(st, prev, IM) {
    const vars = Object.assign({}, st.o || {}, st.v), pv = prev ? Object.assign({}, prev.o || {}, prev.v) : {};
    const ints = {}; Object.entries(st.v).forEach(([k, v]) => { if (Number.isInteger(v)) ints[k] = v; });
    const parts = [], used = new Set(), names = Object.keys(vars);
    const changedIdx = (k, a) => { const o = pv[k]; if (!isObj(o) || !o.a) return []; return a.map((x, i) => (i >= o.a.length || !same(o.a[i], x) ? i : -1)).filter((i) => i >= 0); };
    /* trees: biggest first; a variable whose root sits inside a drawn tree becomes a pointer */
    const trees = names.filter((k) => isObj(vars[k]) && vars[k].t === "tree").sort((a, b) => vars[b].n.length - vars[a].n.length), drawnT = [];
    trees.forEach((k) => { const t = vars[k], root = t.n[0] && t.n[0][0]; const host = drawnT.find((d) => d.ids.has(root));
      if (host) { host.p[k] = root; return; } if (!t.n.length) return;
      const d = { ids: new Set(t.n.map((x) => x[0])), p: {}, part: { t: "tree", lab: k, n: t.n.map(([id, l, par]) => [id, cell(l), par]) } }; d.part.p = d.p; drawnT.push(d); });
    drawnT.forEach((d) => { d.part.hi = Object.keys(d.p).filter((k) => k in st.v).map((k) => d.p[k]); parts.push(d.part); });
    const lls = names.filter((k) => isObj(vars[k]) && vars[k].t === "ll").sort((a, b) => vars[b].ids.length - vars[a].ids.length), drawnL = [];
    lls.forEach((k) => { const l = vars[k], head = l.ids[0]; const host = drawnL.find((d) => d.ids.includes(head));
      if (host) { host.p[k] = host.ids.indexOf(head); return; } if (!l.ids.length) return;
      const d = { ids: l.ids, p: {}, part: { t: "list", lab: k, a: l.a.map(cell), k: l.ids } }; if (l.cyc != null) d.part.next = l.ids.map((_, i) => (i + 1 < l.ids.length ? i + 1 : l.cyc)); d.part.p = d.p; drawnL.push(d); });
    drawnL.forEach((d) => parts.push(d.part));
    names.forEach((k) => { const v = vars[k]; if (!isObj(v)) return;
      if (v.t === "grid") { const c = {}, o = pv[k]; if (isObj(o) && o.g) v.g.forEach((row, r) => row.forEach((x, cc) => { if (!o.g[r] || !same(o.g[r][cc], x)) c[r + "," + cc] = "ok"; }));
        (IM.pair[k] || []).forEach(([a, b]) => { if (a in ints && b in ints && v.g[ints[a]] && ints[b] >= 0 && ints[b] < v.g[ints[a]].length) { c[ints[a] + "," + ints[b]] = "hi"; used.add(a); used.add(b); } });
        parts.push({ t: "grid", lab: k, g: v.g.map((r) => r.map(cell)), c }); }
      else if (v.t === "dict") { const e = v.e.slice(-9), o = pv[k], c = {}; e.forEach(([kk, vv], i) => { const was = isObj(o) && o.e ? o.e.find((x) => same(x[0], kk)) : null; if (!was || !same(was[1], vv)) { c["0," + i] = "hi"; c["1," + i] = "hi"; } });
        parts.push(e.length ? { t: "grid", lab: `${k} · ${v.cls || "map"}${v.n > e.length ? ` (last ${e.length} of ${v.n})` : ""}`, g: [e.map((x) => cell(x[0])), e.map((x) => cell(x[1]))], rl: ["key", "value"], c } : { t: "grid", lab: `${k} · empty map`, g: [[" "]] }); }
      else if (v.t === "set") parts.push(v.a.length ? { t: "grid", lab: `${k} · set`, g: [v.a.slice(0, 12).map(cell)], c: Object.fromEntries(changedIdx(k, v.a).map((i) => ["0," + i, "hi"])) } : { t: "grid", lab: `${k} · empty set`, g: [[" "]] });
      else if (v.t === "list" || v.t === "tuple" || v.t === "deque") {
        const a = v.a.slice(0, 18), wide = a.some((x) => cell(x).length > 4), lab = k + (v.t === "deque" ? " · queue, front first" : "") + (v.n > a.length ? ` (first ${a.length} of ${v.n})` : "");
        const p = {}; (IM.idx[k] ? [...IM.idx[k]] : []).forEach((nm) => { if (nm in ints && ints[nm] >= 0 && ints[nm] <= a.length) { p[nm] = ints[nm]; used.add(nm); } });
        const ch = changedIdx(k, v.a).filter((i) => i < a.length);
        if (!a.length) parts.push({ t: "grid", lab: `${k} · empty`, g: [[" "]] });
        else if (/^(stack|stk|st)$/i.test(k) && a.length <= 7 && !wide) parts.push({ t: "stack", lab, a: a.map(cell), hi: ch });
        else if (wide) parts.push({ t: "grid", lab, g: [a.slice(0, 8).map(cell)], c: Object.fromEntries(ch.map((i) => ["0," + i, "hi"])) });
        else { const part = { t: "arr", lab, a: a.map(cell), p, hi: Object.values(p).filter((i) => i < a.length), ok: ch };
          const L = ["l", "left", "lo", "start", "i", "slow"].find((n) => n in p), Rr = ["r", "right", "hi", "end", "j", "fast"].find((n) => n in p);
          if (L && Rr && p[L] <= p[Rr] && p[Rr] < a.length && /^(l|left|start)$/.test(L)) part.win = [p[L], p[Rr]];
          parts.push(part); } }
    });
    /* strings that the code indexes are worth drawing as arrays */
    Object.entries(st.v).forEach(([k, v]) => { if (typeof v !== "string" || v.length < 2 || v.length > 22 || !IM.idx[k]) return; const p = {}; [...IM.idx[k]].forEach((nm) => { if (nm in ints && ints[nm] >= 0 && ints[nm] <= v.length) { p[nm] = ints[nm]; used.add(nm); } }); if (Object.keys(p).length) { parts.push({ t: "arr", lab: k, a: v.split(""), p, hi: Object.values(p).filter((i) => i < v.length) }); used.add(k); } });
    const scal = Object.entries(st.v).filter(([k, v]) => !isObj(v) && !(typeof v === "string" && used.has(k))).map(([k, v]) => ({ k, v, ptr: used.has(k), ch: !(k in (prev && prev.d === st.d ? prev.v : {})) || !same(prev.v[k], v) }));
    const nm = (p) => p.lab.split(" ")[0], rank = (p) => (IM.fixed.has(nm(p)) ? 2 : 0) + (nm(p) in st.v ? 0 : 1);
    const sorted = parts.map((p, i) => [p, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map((x) => x[0]);
    const tall = sorted[0] && ((sorted[0].t === "grid" && sorted[0].g.length > 3) || sorted[0].t === "tree");
    return { parts: sorted.slice(0, tall ? 2 : 3).filter((p, i) => !i || !IM.fixed.has(nm(p)) || sorted.length <= 2), scal };
  }

  function narrate(st, prev, lines, i, n) {
    const src = (lines[st.l - 1] || "").trim();
    if (st.e === "c" && st.f === "<module>") return `<b>Start</b> The file runs from the top.`;
    if (st.e === "c") return `<b>Call</b> <code>${esc(st.f)}(${Object.entries(st.v).filter(([k]) => k !== "self").slice(0, 4).map(([k, v]) => esc(k) + "=" + esc(AC.clip(isObj(v) ? (v.t === "tree" || v.t === "ll" ? "node " + cell((v.n && v.n[0] && v.n[0][1]) ?? (v.a && v.a[0])) : "…") : show(v), 14))).join(", ")})</code>${st.d > 1 ? ` · depth ${st.d}` : ""}`;
    if (st.e === "r") return `<b>Return</b> <code>${esc(AC.clip(isObj(st.rv) ? summary(st.rv) : show(st.rv === undefined ? null : st.rv), 60))}</code> from <code>${esc(st.f)}</code>`;
    let did = "";
    if (prev && prev.d === st.d && prev.e !== "r") { const ch = []; Object.entries(st.v).forEach(([k, v]) => { if (!(k in prev.v)) ch.push(`<code>${esc(k)}</code> = <code>${esc(AC.clip(isObj(v) ? summary(v) : show(v), 24))}</code>`); else if (!same(prev.v[k], v)) ch.push(isObj(v) ? `<code>${esc(k)}</code> changed` : `<code>${esc(k)}</code>: ${esc(show(prev.v[k]))} → <b>${esc(show(v))}</b>`); });
      if (ch.length) did = `<span class="tr-did">${ch.slice(0, 3).join(" · ")}</span>`; }
    return `${did}<span class="tr-next">Next: <code>${esc(AC.clip(src, 64))}</code></span>`;
  }
  const summary = (v) => v.t === "grid" ? "grid" : v.t === "dict" ? `{${v.e.slice(0, 4).map((x) => cell(x[0]) + ": " + cell(x[1])).join(", ")}${v.n > 4 ? ", …" : ""}}` : v.t === "tree" ? "tree " + (v.n[0] ? cell(v.n[0][1]) : "") : v.t === "ll" ? v.a.map(cell).join(" → ") : v.a ? `[${v.a.slice(0, 8).map(cell).join(", ")}${v.n > 8 ? ", …" : ""}]` : v.s || "";

  const cache = new Map();
  async function run(code, spec) {
    const key = code + "\u0000" + (spec ? spec.args : "");
    if (!cache.has(key)) cache.set(key, window.Py.vtrace(code, spec).catch((e) => { cache.delete(key); throw e; }));
    return cache.get(key);
  }

  /* Mount the player into el. opts: { code, spec (problem spec + args) | null, label } */
  async function mount(el, opts) {
    const code = opts.code.replace(/\s+$/, ""), lines = code.split("\n"), IM = indexMap(code);
    el.innerHTML = `<div class="tr"><div class="tr-load"><span class="spin"></span>${window.Py && window.Py.state === "ready" ? "Running the code…" : "Starting Python. The first run takes a few seconds…"}</div></div>`;
    let data; try { data = await run(code, opts.spec || null);
      /* a run that ends at once teaches nothing: try the next inputs */
      if (opts.spec && opts.spec.tests && (data.steps || []).length < 9) for (const t of rankTests(opts.spec).slice(1, 4)) { const d = await run(code, Object.assign({}, opts.spec, { args: t.args })); if ((d.steps || []).length > (data.steps || []).length && !d.error) { data = d; opts.label = `${opts.spec.fn}(${t.args})`; if (d.steps.length >= 9) break; } }
    } catch (e) { el.innerHTML = `<div class="note small">Could not run this here: ${esc(AC.clip(String(e.message || e), 120))}</div>`; return null; }
    if (!el.isConnected) return null;
    const steps = data.steps || [];
    if (steps.length < 2) { el.innerHTML = `<div class="note small">${data.error ? "This code stopped with an error: " + esc(AC.clip(data.error, 160)) : "Nothing to step through: this code only defines things."}</div>`; return null; }
    /* structures that never change and are never indexed by a live variable are background, not the story */
    const first = {}, moved = new Set(); steps.forEach((x) => Object.entries(Object.assign({}, x.o || {}, x.v)).forEach(([k, v]) => { if (!isObj(v)) return; const j = JSON.stringify(v); if (!(k in first)) first[k] = j; else if (first[k] !== j) moved.add(k); }));
    IM.fixed = new Set(Object.keys(first).filter((k) => !moved.has(k) && !IM.idx[k] && !IM.pair[k]));
    const N = steps.length + 1; let at = 0, timer = null, prevPos = null, speed = 900;
    const used = new Set(steps.map((s) => s.l)), lo = Math.max(0, Math.min(...used) - 2);
    el.innerHTML = `<div class="tr">
      ${opts.label ? `<div class="tr-input"><span class="faint">Input</span> <code>${esc(AC.clip(opts.label, 90))}</code></div>` : ""}
      <div class="g-stage tr-stage"><svg role="img" aria-label="Live variables"></svg></div>
      <div class="tr-bar"><button class="btn icon" data-a="prev" aria-label="Previous step">${AC.ico("back", 20)}</button><button class="btn primary" data-a="play">Play</button><button class="btn icon" data-a="next" aria-label="Next step"><span style="display:inline-flex;transform:scaleX(-1)">${AC.ico("back", 20)}</span></button><input type="range" min="0" max="${N - 1}" value="0" aria-label="Step"><button class="btn sm" data-a="speed">1×</button></div>
      <div class="tr-say" aria-live="polite"></div>
      <div class="tr-vars"></div>
      <div class="code-stage lines tr-code">${lines.slice(lo).map((l, i) => `<div class="ln" data-l="${lo + i + 1}"><i>${used.has(lo + i + 1) ? steps.filter((s) => s.l === lo + i + 1 && s.e === "l").length || "" : ""}</i>${esc(AC.noComment ? AC.noComment(l) : l) || " "}</div>`).join("")}</div>
      <div class="tr-foot small faint"><span class="num" data-n></span><span>${data.cut ? "Stopped after 500 steps · " : ""}The grey number beside a line is how many times it ran.</span></div>
    </div>`;
    const q = (s) => el.querySelector(s), svg = q("svg"), box = q(".tr-code");
    const paint = () => {
      const end = at >= steps.length, st = end ? steps[steps.length - 1] : steps[at], prev = at > 0 ? steps[Math.min(at, steps.length) - 1] : null;
      const sc = scene(st, end ? st : prev, IM);
      if (sc.parts.length) { q(".tr-stage").hidden = false; prevPos = AC.Scene.paint(svg, sc.parts, prevPos).pos; } else q(".tr-stage").hidden = true;
      q(".tr-say").innerHTML = end ? (data.error ? `<b class="diff-Hard">Error</b> ${esc(AC.clip(data.error, 140))}` : `<b>Finished.</b> ${data.result != null ? `Returns <code>${esc(AC.clip(data.result, 80))}</code>` : ""}${data.stdout ? ` Printed: <code>${esc(AC.clip(data.stdout.trim(), 120))}</code>` : ""} <span class="faint">${steps.filter((s) => s.e === "l").length} lines run${data.calls > 1 ? `, ${data.calls} calls` : ""}.</span>`) : narrate(st, prev, lines, at, N);
      q(".tr-vars").innerHTML = (st.d > 1 ? `<span class="tr-chip depth">depth ${st.d}</span>` : "") + sc.scal.map((s) => `<span class="tr-chip ${s.ch && at ? "ch" : ""} ${s.ptr ? "ptr" : ""}"><i>${esc(s.k)}</i>${esc(AC.clip(show(s.v), 22))}</span>`).join("");
      box.querySelectorAll(".ln.cur").forEach((n) => n.classList.remove("cur"));
      const ln = end ? null : box.querySelector(`.ln[data-l="${st.l}"]`); if (ln) { ln.classList.add("cur"); if (ln.offsetTop < box.scrollTop + 24 || ln.offsetTop > box.scrollTop + box.clientHeight - 48) box.scrollTop = Math.max(0, ln.offsetTop - box.clientHeight / 2); }
      q("input").value = at; q("[data-n]").textContent = `Step ${at + 1} of ${N} · `;
    };
    const stop = () => { clearInterval(timer); timer = null; const b = q('[data-a="play"]'); if (b) b.textContent = at >= N - 1 ? "Replay" : "Play"; };
    const play = () => { if (at >= N - 1) at = 0; q('[data-a="play"]').textContent = "Pause"; paint(); timer = setInterval(() => { if (!el.isConnected) return clearInterval(timer); if (at >= N - 1) return stop(); at++; paint(); if (at >= N - 1) { stop(); if (opts.onEnd) opts.onEnd(); } }, speed); };
    q(".tr-bar").onclick = (e) => { const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
      if (a === "play") return timer ? stop() : play();
      if (a === "speed") { speed = speed === 900 ? 450 : speed === 450 ? 180 : 900; b.textContent = speed === 900 ? "1×" : speed === 450 ? "2×" : "5×"; if (timer) { stop(); play(); } return; }
      stop(); at = Math.max(0, Math.min(N - 1, at + (a === "prev" ? -1 : 1))); paint(); if (at >= N - 1) { stop(); if (opts.onEnd) opts.onEnd(); } };
    q("input").oninput = (e) => { stop(); at = +e.target.value; paint(); if (at >= N - 1 && opts.onEnd) opts.onEnd(); };
    paint();
    return { stop, data, label: opts.label, lines: steps.filter((s) => s.e === "l").length };
  }

  /* Questions that can only be answered by tracing the run in your head. */
  function questions(data, code, id, title, label) {
    const steps = data.steps || [], lines = code.split("\n"), qs = [], seenVar = new Set();
    const input = label ? `<div class="small faint mb-8">Input: <code>${esc(AC.clip(label, 70))}</code></div>` : "";
    const cand = [];
    for (let i = 1; i < steps.length; i++) { const a = steps[i - 1], b = steps[i]; if (a.d !== b.d || a.e !== "l" || a.f !== b.f) continue;
      Object.keys(b.v).forEach((k) => { const o = a.v[k], n = b.v[k]; if (isObj(n) || isObj(o) || o === undefined || same(o, n) || typeof n === "string" && n.length > 12) return; cand.push({ i, k, o, n, line: a.l }); }); }
    AC.shuffle(cand.filter((c) => c.i > 3)).concat(cand).forEach((c) => {
      if (qs.length >= 2 || seenVar.has(c.k)) return;
      const others = [...new Set(steps.map((s) => s.v[c.k]).filter((v) => v !== undefined && !isObj(v) && !same(v, c.n)).map(show))];
      if (typeof c.n === "number") [c.n + 1, c.n - 1, c.n + 2].map(show).forEach((x) => { if (!others.includes(x)) others.push(x); });
      const opts = AC.shuffle([show(c.n), ...AC.shuffle(others).slice(0, 3)]); if (opts.length < 3) return;
      const ctx = Object.entries(steps[c.i - 1].v).filter(([k, v]) => !isObj(v) && k !== c.k).slice(0, 5).map(([k, v]) => `${k} = ${show(v)}`).join(", ");
      seenVar.add(c.k);
      qs.push({ id: `${id}:tr:${c.k}`, title, eyebrow: "Trace it", mono: true, promptHtml: `${input}This line is about to run. <code>${esc(c.k)}</code> is <b>${esc(show(c.o))}</b>${ctx ? ` and ${esc(ctx)}` : ""}. What is <code>${esc(c.k)}</code> afterwards?`, code: (lines[c.line - 1] || "").trim(), options: opts, ok: opts.indexOf(show(c.n)), why: `Running \`${(lines[c.line - 1] || "").trim()}\` changes \`${c.k}\` from ${show(c.o)} to ${show(c.n)}.` });
    });
    const count = {}; steps.forEach((s) => { if (s.e === "l") count[s.l] = (count[s.l] || 0) + 1; });
    const hot = Object.entries(count).filter(([l, c]) => c >= 2 && c <= 40 && !/^\s*(for|while|def|class)\b/.test(lines[l - 1] || "")).sort((a, b) => b[1] - a[1])[0];
    if (hot && !data.cut) { const c = hot[1], opts = AC.shuffle([...new Set([c, c + 1, Math.max(1, c - 1), c * 2, c + 2])].slice(0, 4).map(String));
      qs.push({ id: `${id}:tr:count`, title, eyebrow: "Count the work", mono: true, promptHtml: `${input}How many times does this line run for that input?`, code: (lines[hot[0] - 1] || "").trim(), options: opts, ok: opts.indexOf(String(c)), why: `It ran ${c} times. Counting how often the busiest line runs as the input grows is exactly what the Big-O cost measures.` }); }
    return qs;
  }

  /* ---------- growth: what a cost means at real sizes ---------- */
  const CLS = [["1", "O(1)", () => 1], ["log", "O(log n)", (n) => Math.log2(n)], ["sqrt", "O(√n)", (n) => Math.sqrt(n)], ["n", "O(n)", (n) => n], ["nlog", "O(n log n)", (n) => n * Math.log2(n)], ["n2", "O(n²)", (n) => n * n], ["n3", "O(n³)", (n) => n ** 3], ["exp", "O(2ⁿ)", (n) => (n > 1000 ? Infinity : 2 ** n)], ["fact", "O(n!)", (n) => { if (n > 170) return Infinity; let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; }]];
  function classify(o) {
    const s = String(o || "").toLowerCase().replace(/\s|\\|`|\*|·/g, "").replace(/[mkvewh]/g, "n").replace(/\(n\+n\)/g, "n").replace(/n\+n/g, "n");
    if (/n!/.test(s)) return "fact"; if (/[234]\^\(?n|2ⁿ|\^n/.test(s)) return "exp"; if (/n\^3|n³|nnn/.test(s)) return "n3"; if (/n\^2|n²|nn(?!l)/.test(s)) return "n2";
    if (/nlog/.test(s)) return "nlog"; if (/sqrt|√/.test(s)) return "sqrt"; if (/log/.test(s)) return "log"; if (/o\(1\)/.test(s)) return "1"; if (/n/.test(s)) return "n"; return null;
  }
  const human = (ops) => { if (!isFinite(ops) || ops > 1e30) return "longer than the age of the universe"; const s = ops / 1e8; if (s < 1e-3) return "instant"; if (s < 1) return Math.round(s * 1000) + " ms"; if (s < 120) return s.toFixed(s < 10 ? 1 : 0) + " s"; if (s < 7200) return Math.round(s / 60) + " min"; if (s < 172800) return Math.round(s / 3600) + " hours"; if (s < 6.3e7) return Math.round(s / 86400) + " days"; if (s < 3.15e13) return AC.num ? AC.num(Math.round(s / 3.15e7)) + " years" : Math.round(s / 3.15e7) + " years"; return "longer than the age of the universe"; };
  const sci = (x) => { if (!isFinite(x) || x > 1e30) return "∞"; if (x < 1000) return String(Math.round(x)); const e = Math.floor(Math.log10(x)); return `${(x / 10 ** e).toFixed(1)}×10^${e}`; };
  /* rows: [{ name, o }] */
  function growth(el, rows) {
    const R = rows.map((r) => ({ name: r.name, cls: CLS.find((c) => c[0] === classify(r.o)), o: r.o })).filter((r) => r.cls);
    if (!R.length) { el.innerHTML = ""; return false; }
    const NS = [10, 20, 100, 1000, 10000, 100000, 1000000]; let ni = 3;
    el.innerHTML = `<div class="gw"><div class="gw-head"><span>Input size n</span><b class="num" data-n></b></div><input type="range" min="0" max="${NS.length - 1}" value="${ni}" aria-label="Input size"><div class="gw-rows"></div><div class="small faint">Bars are on a log scale: each tick is 1,000× more work. Times assume about 100 million simple steps per second.</div></div>`;
    const draw = () => { const n = NS[ni]; el.querySelector("[data-n]").textContent = n.toLocaleString();
      el.querySelector(".gw-rows").innerHTML = R.map((r) => { const ops = Math.max(1, r.cls[2](n)), w = Math.min(100, (Math.log10(Math.min(ops, 1e18)) / 18) * 100), slow = ops / 1e8 > 2;
        return `<div class="gw-row"><div class="gw-name"><span>${esc(r.name)}</span><code>${esc(r.cls[1])}</code></div><div class="gw-track"><i class="${slow ? "bad" : ""}" style="width:${Math.max(2, w)}%"></i></div><div class="gw-val"><span class="num">${sci(ops)} steps</span><b class="${slow ? "diff-Hard" : "diff-Easy"}">${human(ops)}</b></div></div>`; }).join(""); };
    el.querySelector("input").oninput = (e) => { ni = +e.target.value; draw(); }; draw(); return true;
  }

  /* Put a "run it step by step" button under every code block that actually executes something. */
  const hash = (t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0; return h.toString(36); };
  function attach(root) {
    if (!root) return; const ok = AC.Trace.all ? null : new Set(window.DSA.RUNNABLE || []);
    root.querySelectorAll("pre").forEach((pre) => { const code = pre.textContent.replace(/\s+$/, ""); if (pre.dataset.tr || (ok && !ok.has(hash(code)))) return; pre.dataset.tr = "1";
      const wrap = document.createElement("div"); wrap.innerHTML = `<button class="btn sm block run-btn">${AC.ico("play", 16)} Run it step by step</button><div></div>`; pre.after(wrap);
      const btn = wrap.firstChild, box = wrap.lastChild; let pl = null;
      btn.onclick = async () => { if (box.innerHTML) { if (pl) pl.stop(); box.innerHTML = ""; btn.lastChild.textContent = " Run it step by step"; return; } btn.lastChild.textContent = " Hide the run"; pl = await mount(box, { code }); }; });
  }

  AC.Trace = { attach, hash, mount, run, questions, growth, classify, pickTest };
})();
