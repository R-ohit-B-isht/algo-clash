/* Animated lesson scenes. Renderer taken from dsa-study-desk js/guide.js. */
(function () {
  const AC = (window.AC = window.AC || {});
  const esc = AC.esc;
  const $$ = (q, el) => [...el.querySelectorAll(q)];
  /* ---------- drawing primitives ---------- */
  const has = (list, i) => !!list && list.includes(i);
  const stateOf = (p, i) => has(p.bad, i) ? "bad" : has(p.hi, i) ? "hi" : has(p.ok, i) ? "ok" : has(p.dim, i) ? "dim" : "";
  const tw = (s, fs = 12) => String(s).length * fs * .62;
  function cube(a, H, label, st, opt = {}) {
    const b = a / 2; const fs = Math.min(opt.fs || Math.min(a * .62, 18) * (String(label).length > 2 ? .78 : 1), a * .9 / (String(label).length * .62 || 1));
    return `<g class="g-cb ${st}"><polygon class="g-cl" points="${-a},${-H} 0,${-H + b} 0,${b} ${-a},0"/><polygon class="g-cr" points="0,${-H + b} ${a},${-H} ${a},0 0,${b}"/><polygon class="g-ch" points="0,${-H + b} ${a},${-H} ${a},0 0,${b}"/><polygon class="g-ct" points="0,${-H - b} ${a},${-H} 0,${-H + b} ${-a},${-H}"/>${label === "" || label == null ? "" : `<text class="g-cx" transform="translate(${-a / 2},${-H / 2 + b / 2}) skewY(26.565)" font-size="${fs}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>`}</g>`;
  }
  function chip(text, cls = "", fs = 12) { const w = tw(text, fs) + 16, hh = fs + 12; return `<g class="g-chip ${cls}"><rect x="${-w / 2}" y="${-hh / 2}" width="${w}" height="${hh}" rx="6"/><text font-size="${fs}" text-anchor="middle" dominant-baseline="central">${esc(text)}</text></g>`; }
  const item = (k, x, y, html) => ({ k, x, y, html });
  /* place pointer chips under anchors without overlap */
  function pointers(p, at, out, key, gap = 0) {
    const placed = [];
    Object.entries(p || {}).sort((x, y) => x[1] - y[1]).forEach(([name, i]) => {
      const an = at(i); if (!an) return; const w = tw(name) + 16; let lvl = 0;
      while (placed.some((q) => q.lvl === lvl && Math.abs(q.x - an[0]) < (q.w + w) / 2 + 4)) lvl++;
      placed.push({ x: an[0], w, lvl }); const dy = 20 + gap + lvl * 26;
      out.push(item(key + "p:" + name, an[0], an[1], `<line class="g-pl" x1="0" y1="${gap + 2}" x2="0" y2="${dy - 10}"/><circle class="g-pd" cy="${gap}" r="3"/><g transform="translate(0,${dy})">${chip(name, "ptr")}</g>`));
    });
    return placed.length ? 30 + gap + Math.max(...placed.map((q) => q.lvl)) * 26 : 0;
  }
  const head = (p, out, w) => { let y = 0; if (p.lab) { out.push(item("lab", tw(p.lab, 11) / 2 + 4, 10, `<text class="g-lab" font-size="11" text-anchor="middle" dominant-baseline="central">${esc(p.lab)}</text>`)); y = 26; } return y; };
  const sayAt = (p, out, x, y) => { if (p.say) out.push(item("say", x, y, chip(p.say, "say"))); if (p.tag) out.push(item("tag", tw(p.tag) / 2 + 12, y, chip(p.tag, "tag"))); };

  const R = {};
  R.arr = (p) => {
    const n = p.a.length, out = []; const a = Math.max(15, Math.min(30, 270 / Math.max(n, 1))); const b = a / 2, H = a * 1.05, sx = a * 1.3, sy = sx / 2;
    const top = head(p, out) + (p.say || p.tag ? 34 : 6); const x0 = a + 8, y0 = top + H + b + 4;
    const pos = (i) => [x0 + i * sx, y0 + i * sy];
    const strip = (l, r, pad, cls) => { const [lx, ly] = pos(l), [rx, ry] = pos(r); const q = a * pad, qb = q / 2; return `<polygon class="${cls}" points="${lx - q},${ly} ${lx},${ly - qb} ${rx + q},${ry} ${rx},${ry + qb}"/>`; };
    if (n) out.push(item("slab", 0, 0, `<g transform="translate(0,6)">${strip(0, n - 1, 1.5, "g-slab2")}</g>${strip(0, n - 1, 1.5, "g-slab")}`));
    if (p.win) out.push(item("win", 0, 0, strip(p.win[0], p.win[1], 1.28, "g-win")));
    p.a.forEach((v, i) => { const [x, y] = pos(i); out.push(item("c:" + (p.k ? p.k[i] : i), x, y, cube(a, H, v, stateOf(p, i)) + (p.idx === false ? "" : `<text class="g-ix" x="${-a * .62}" y="${b * .62 + 11}" font-size="10" text-anchor="middle">${i}</text>`))); });
    const ph = pointers(p.p, (i) => { if (i < 0 || i > n) return null; const [x, y] = pos(i); return [x - a * .62, y + b * .62 + 3]; }, out, "", p.idx === false ? 0 : 12);
    const f = (p.hi && p.hi.length ? p.hi[0] : Math.floor(n / 2)); sayAt(p, out, Math.max(pos(Math.min(f, n - 1) || 0)[0] + 30, tw(p.say || "") / 2 + 14 + (p.tag ? tw(p.tag) + 34 : 0)), top - 16);
    return { out, w: x0 + (n - 1) * sx + a * 1.6 + 8, h: y0 + (n - 1) * sy + b + 14 + Math.max(ph, 12) };
  };
  R.bars = (p) => {
    const n = p.a.length, out = []; const a = Math.max(14, Math.min(26, 240 / n)), b = a / 2, sx = a * 2.5; const mx = Math.max(...p.a, 1), unit = 150 / mx;
    const top = head(p, out) + (p.say ? 34 : 6); const base = top + 150 + b + 22;
    p.a.forEach((v, i) => { const x = a + 10 + i * sx; const H = Math.max(6, v * unit);
      out.push(item("b:" + (p.k ? p.k[i] : i), x, base, cube(a, H, "", stateOf(p, i)) + `<g transform="translate(0,${-H - b - 12})">${chip(String(v), "val", 11)}</g>` + (p.labs ? `<text class="g-ix" y="${b + 16}" font-size="11" text-anchor="middle">${esc(p.labs[i])}</text>` : ""))); });
    const ph = pointers(p.p, (i) => [a + 10 + i * sx, base + b + (p.labs ? 22 : 4)], out, "");
    const w = 20 + a * 2 + (n - 1) * sx; sayAt(p, out, w / 2, top - 16);
    return { out, w, h: base + b + (p.labs ? 24 : 8) + ph };
  };
  R.stack = (p) => {
    const a = Math.max(30, ...p.a.map((v) => String(v).length * 9.5)), b = a / 2, H = 24, cx = a + 20; const out = [], n = p.a.length; const top = head(p, out) + (p.say ? 34 : 6) + b; const base = top + Math.max(n, 3) * (H + 4) + b + 8;
    out.push(item("slab", cx, base, `<polygon class="g-slab" points="${-a * 1.3},0 0,${-a * .65} ${a * 1.3},0 0,${a * .65}"/>`));
    p.a.forEach((v, i) => out.push(item("s:" + i + ":" + v, cx, base - i * (H + 4), cube(a, H, v, stateOf(p, i)))));
    if (n) out.push(item("top", cx + a + 30, base - (n - 1) * (H + 4) - H / 2, chip("top", "ptr")));
    sayAt(p, out, cx, top - 16 - b); return { out, w: cx * 2 + 70, h: base + 30 };
  };
  R.list = (p) => {
    const n = p.a.length, out = [], a = 22, b = 11, H = 24; const gap = Math.max(58, Math.min(84, 640 / Math.max(n, 1))); const top = head(p, out) + (p.say ? 34 : 6) + 26; const y = top + H + b;
    const x = (i) => 30 + i * gap; const nx = p.next || p.a.map((_, i) => (i + 1 < n ? i + 1 : null));
    let arrows = "";
    nx.forEach((j, i) => { if (j == null) { if (!p.next || i === n - 1) arrows += `<g transform="translate(${x(i) + a + 22},${y - H / 2})">${chip("None", "nil", 10)}</g><line class="g-ed" x1="${x(i) + a + 2}" y1="${y - H / 2}" x2="${x(i) + a + 6}" y2="${y - H / 2}"/>`; return; }
      if (j === i + 1) arrows += `<line class="g-ed arrow" x1="${x(i) + a + 3}" y1="${y - H / 2}" x2="${x(j) - a - 5}" y2="${y - H / 2}"/>`;
      else { const up = j < i ? -1 : 1; const x1 = x(i), x2 = x(j) + (j < i ? 6 : -6), yy = j < i ? y - H - b - 4 : y + b + 4; const c = j < i ? yy - 26 - Math.abs(i - j) * 5 : yy + 26 + Math.abs(i - j) * 5; arrows += `<path class="g-ed arrow ${up < 0 ? "back" : ""}" d="M${x1},${yy} C${x1},${c} ${x2},${c} ${x2},${yy}"/>`; } });
    if (p.prev) p.a.forEach((_, i) => { if (i) arrows += `<line class="g-ed arrow thin" x1="${x(i) - a - 3}" y1="${y - H / 2 + 8}" x2="${x(i - 1) + a + 5}" y2="${y - H / 2 + 8}"/>`; });
    out.push(item("ar", 0, 0, arrows));
    p.a.forEach((v, i) => out.push(item("n:" + (p.k ? p.k[i] : i), x(i), y, cube(a, H, v, stateOf(p, i)))));
    const ph = pointers(p.p, (i) => (i >= 0 && i < n ? [x(i), y + b + 3] : i === n ? [x(n - 1) + a + 22, y + 2] : null), out, "");
    const w = x(n - 1) + a + 60; sayAt(p, out, w / 2, top - 42);
    return { out, w, h: y + b + 44 + ph };
  };
  function nodeLayout(p) {
    const pos = {}, edges = [], lab = {};
    if (p.a) { const depth = Math.floor(Math.log2(Math.max(p.a.length, 1))) + 1; const W = Math.max(300, Math.min(640, 70 * 2 ** (depth - 1)));
      p.a.forEach((v, i) => { if (v == null) return; const d = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** d; pos[i] = [W * (k + .5) / 2 ** d, d * 70]; lab[i] = v; if (i) edges.push([(i - 1) >> 1, i]); });
      return { pos, edges, lab, w: W, h: (depth - 1) * 70 }; }
    const kids = {}; let root = null; p.n.forEach(([id, l, par]) => { lab[id] = l; if (par == null) root = id; else (kids[par] = kids[par] || []).push(id), edges.push([par, id]); });
    let leaf = 0, maxD = 0; const place = (id, d) => { maxD = Math.max(maxD, d); const c = kids[id] || []; if (!c.length) { pos[id] = [leaf++, d]; return leaf - 1; } const xs = c.map((k) => place(k, d + 1)); const x = (xs[0] + xs[xs.length - 1]) / 2; pos[id] = [x, d]; return x; };
    place(root, 0); const gap = Math.max(46, Math.min(80, 620 / Math.max(leaf, 1))); Object.keys(pos).forEach((k) => (pos[k] = [pos[k][0] * gap + 30, pos[k][1] * 66]));
    return { pos, edges, lab, w: (leaf - 1) * gap + 60, h: maxD * 66 };
  }
  function nodes(p, L, directed, weights) {
    const out = [], a = 19, b = 9.5, H = 22; const top = head(p, out) + (p.say ? 34 : 6) + (p.badge ? 26 : 8) + H + b;
    const P = (id) => [L.pos[id][0] + 10, L.pos[id][1] + top];
    const ek = (x, y) => x + ">" + y; const hiE = new Set((p.eh || []).flatMap(([x, y]) => [ek(x, y), ek(y, x)])), dimE = new Set((p.ed || []).flatMap(([x, y]) => [ek(x, y), ek(y, x)]));
    let es = "";
    L.edges.forEach(([x, y, w]) => { if (!L.pos[x] || !L.pos[y]) return; const [x1, y1] = P(x), [x2, y2] = P(y); const cy1 = y1 - H / 2, cy2 = y2 - H / 2; const dx = x2 - x1, dy = cy2 - cy1, len = Math.hypot(dx, dy) || 1, r = 24; const c = hiE.has(ek(x, y)) ? "hi" : dimE.has(ek(x, y)) ? "dim" : "";
      es += `<line class="g-ed ${c} ${directed ? "arrow" : ""}" x1="${x1 + dx / len * r}" y1="${cy1 + dy / len * r}" x2="${x2 - dx / len * (r + (directed ? 4 : 0))}" y2="${cy2 - dy / len * (r + (directed ? 4 : 0))}"/>`;
      if (w != null) es += `<g transform="translate(${(x1 + x2) / 2},${(cy1 + cy2) / 2})">${chip(String(w), "wt " + c, 11)}</g>`; });
    out.push(item("edges", 0, 0, es));
    Object.keys(L.pos).forEach((id) => { const key = isNaN(id) ? id : +id; const [x, y] = P(id); out.push(item("n:" + id, x, y, cube(a, H, L.lab[id], stateOf(p, key)) + (p.badge && p.badge[id] != null ? `<g transform="translate(0,${-H - b - 14})">${chip(String(p.badge[id]), "badge " + stateOf(p, key), 11)}</g>` : ""))); });
    const ph = pointers(p.p, (i) => (L.pos[i] ? [P(i)[0], P(i)[1] + b + 3] : null), out, "");
    sayAt(p, out, (L.w + 20) / 2, top - H - b - (p.badge ? 44 : 26));
    return { out, w: L.w + 20, h: top + L.h + b + 16 + Math.max(ph, 8) };
  }
  R.tree = (p) => nodes(p, nodeLayout(p), false);
  R.graph = (p) => { const pos = {}, lab = {}; let mx = 0, my = 0; Object.entries(p.n).forEach(([id, [x, y]]) => { pos[id] = [30 + x * 96, y * 78]; lab[id] = id; mx = Math.max(mx, pos[id][0]); my = Math.max(my, pos[id][1]); }); return nodes(p, { pos, lab, edges: p.e || [], w: mx + 30, h: my }, p.dir); };
  R.grid = (p) => {
    const out = [], rows = p.g.length, cols = Math.max(...p.g.map((r) => r.length)); const cs = Math.max(26, Math.min(46, 620 / (cols + (p.rl ? 1 : 0)))); const top = head(p, out) + (p.say ? 34 : 6) + (p.cl ? cs * .7 : 0), left = p.rl ? Math.max(cs * 1.1, ...p.rl.map((t) => tw(t, Math.min(14, cs * .42) * .85) + 14)) : 4; let s = "";
    const fs = Math.min(14, cs * .42);
    const cw = Array.from({ length: cols }, (_, c) => Math.max(cs, ...p.g.map((r) => tw(r[c] == null ? "" : r[c], fs) + 16), p.cl ? tw(p.cl[c] || "", fs * .85) + 10 : 0)), cx = cw.map((_, c) => left + cw.slice(0, c).reduce((a, b) => a + b, 0));
    if (p.cl) p.cl.forEach((t, c) => (s += `<text class="g-ix" x="${cx[c] + cw[c] / 2}" y="${top - 8}" font-size="${fs * .85}" text-anchor="middle">${esc(t)}</text>`));
    p.g.forEach((row, r) => { if (p.rl) s += `<text class="g-ix" x="${left - 8}" y="${top + r * cs + cs / 2}" font-size="${fs * .85}" text-anchor="end" dominant-baseline="central">${esc(p.rl[r])}</text>`;
      row.forEach((v, c) => { const st = (p.c || {})[r + "," + c] || ""; s += `<g class="g-cell ${st}" transform="translate(${cx[c]},${top + r * cs})"><rect width="${cw[c] - 3}" height="${cs - 3}" rx="5"/><text x="${(cw[c] - 3) / 2}" y="${(cs - 3) / 2}" font-size="${fs}" text-anchor="middle" dominant-baseline="central">${v == null ? "" : esc(v)}</text></g>`; }); });
    out.push(item("grid", 0, 0, s)); const w = left + cw.reduce((a, b) => a + b, 0) + 4; sayAt(p, out, w / 2, top - (p.cl ? cs * .7 : 0) - 16);
    return { out, w, h: top + rows * cs + 8 };
  };
  R.hash = (p) => {
    const out = []; const top = head(p, out) + (p.say ? 34 : 6); let s = "", mw = 0;
    p.b.forEach((chain, i) => { const y = top + i * 34; s += `<g class="g-cell ${has(p.hi, i) ? "hi" : ""}" transform="translate(4,${y})"><rect width="34" height="28" rx="5"/><text x="17" y="14" font-size="12" text-anchor="middle" dominant-baseline="central">${i}</text></g>`; let x = 52;
      (chain || []).forEach((it) => { const w = tw(it) + 16; s += `<line class="g-ed arrow" x1="${x - 12}" y1="${y + 14}" x2="${x - 3}" y2="${y + 14}"/><g transform="translate(${x + w / 2},${y + 14})">${chip(String(it), "kv " + (p.hk === it ? "hi" : ""))}</g>`; x += w + 16; }); mw = Math.max(mw, x); });
    out.push(item("hash", 0, 0, s)); sayAt(p, out, Math.max(mw, 200) / 2, top - 16);
    return { out, w: Math.max(mw, 200), h: top + p.b.length * 34 + 6 };
  };
  /* system diagrams */
  const ICON = { server: "M-7,-6h14v5h-14z M-7,1h14v5h-14z", lb: "M-8,0h6 M-2,0l6,-6 M-2,0l6,6 M-2,0h8", cache: "M2,-8l-7,9h5l-2,7l7,-9h-5z", queue: "M-9,-4h5v8h-5z M-2,-4h5v8h-5z M5,-4h4v8h-4z", cdn: "M0,-8a8,8 0 1,0 0.1,0 M-8,0h16 M0,-8c-5,5 -5,11 0,16 M0,-8c5,5 5,11 0,16", svc: "M-6,-6h12v12h-12z M-2,-2h4v4h-4z", ext: "M-7,5a5,5 0 0,1 1,-9a6,6 0 0,1 11,2a4,4 0 0,1 0,7z", client: "M-5,-8h10v16h-10z M-2,5h4", id: "M-4,-7v14 M4,-7v14 M-8,-3h16 M-8,3h16", lock: "M-6,-1h12v8h-12z M-4,-1v-3a4,4 0 0,1 8,0v3", worker: "M0,-3a3,3 0 1,0 0.1,0 M0,-8v3 M0,5v3 M-8,0h3 M5,0h3" };
  const FLOW = { req: "request", res: "response", miss: "cache miss", write: "write", bad: "failed", ev: "event", hc: "health check", rep: "replication" };
  R.sys = (p) => {
    const out = [], P = {}, a = 56, b = 28, H = 40; const X = (c) => 70 + c * 97, Y = (r) => 64 + r * 78;
    p.n.forEach((n) => (P[n[0]] = [X(n[3]), Y(n[4])]));
    let es = "", fl = ""; const kinds = new Set();
    const seg = (x, y, r1, r2) => { const [x1, y1] = P[x], [x2, y2] = P[y]; const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1; return [x1 + dx / len * r1, y1 + dy / len * r1 * .8, x2 - dx / len * r2, y2 - dy / len * r2 * .8]; };
    (p.e || []).forEach(([x, y, o = {}]) => { if (!P[x] || !P[y]) return; const [x1, y1, x2, y2] = seg(x, y, 62, 68); es += `<line class="g-ed arrow ${o.dash ? "dash" : ""} ${o.bad ? "bad" : ""} ${o.hi ? "hi" : ""} ${o.bi ? "bi" : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; if (o.lab) es += `<g transform="translate(${(x1 + x2) / 2},${(y1 + y2) / 2 - 12})">${chip(o.lab, "elab", 10)}</g>`; });
    (p.f || []).forEach(([x, y, kind = "req"], i) => { if (!P[x] || !P[y]) return; kinds.add(kind); const [x1, y1, x2, y2] = seg(x, y, 62, 68); const off = kind === "res" ? 5 : -5; [0, .5].forEach((d, j) => (fl += `<circle class="g-pk ${kind}" r="4.5"><animateMotion dur="1.8s" begin="${-(d * 1.8 + (i % 3) * .3).toFixed(2)}s" repeatCount="indefinite" path="M${x1},${y1 + off} L${x2},${y2 + off}"/></circle>`)); });
    out.push(item("edges", 0, 0, es)); out.push(item("flows", 0, 0, `<g class="g-flows">${fl}</g>`));
    p.n.forEach(([id, kind, label, c, r, o = {}]) => { const [x, y] = P[id]; let s = ""; const cls = `g-sn k-${kind} ${o.down ? "down" : ""} ${o.hi ? "hi" : ""} ${o.dim ? "dim" : ""}`; const lines = String(label).split("\n");
      if (kind === "users") { s += `<polygon class="g-plat" points="${-a * 1.25},6 0,${-b * 1.25 + 6} ${a * 1.25},6 0,${b * 1.25 + 6}"/>`; for (let i = 0; i < 9; i++) { const px = -30 + (i % 3) * 22 + Math.floor(i / 3) * 8, py = -8 + Math.floor(i / 3) * 9 - (i % 3) * 5; s += `<g class="g-per p${i % 4}" transform="translate(${px * 1.25},${py * 1.25}) scale(1.25)"><rect x="-4" y="-6" width="8" height="13" rx="4"/><circle cy="-11" r="4"/></g>`; } s += `<g transform="translate(0,${b * 1.25 + 24})">${chip(lines.join(" "), "nlab", 11)}</g>`; }
      else if (kind === "db" || kind === "store") { const rx = a * .68, ry = b * .6, hh = 30; s += `<path class="g-cyl" d="M${-rx},${-hh / 2} v${hh} a${rx},${ry} 0 0,0 ${rx * 2},0 v${-hh} z"/><ellipse class="g-cyt" cy="${-hh / 2}" rx="${rx}" ry="${ry}"/><path class="g-ic" transform="translate(0,6)" d="M-8,-4a8,3 0 1,0 16,0a8,3 0 1,0 -16,0 M-8,-4v8a8,3 0 0,0 16,0v-8"/><g transform="translate(0,${hh / 2 + ry + 16})">${chip(lines.join(" "), "nlab", 11)}</g>`; }
      else { const yb = H / 2; s += `<g transform="translate(0,${yb})"><polygon class="g-cl" points="${-a},${-H} 0,${-H + b} 0,${b} ${-a},0"/><polygon class="g-cr" points="0,${-H + b} ${a},${-H} ${a},0 0,${b}"/><polygon class="g-ct" points="0,${-H - b} ${a},${-H} 0,${-H + b} ${-a},${-H}"/></g><path class="g-ic" transform="translate(0,${-H / 2}) scale(1.3)" d="${ICON[kind] || ICON.server}"/>` + lines.map((t, i) => `<text class="g-nl" y="${b + 2 + i * 13 - (lines.length - 1) * 6.5}" font-size="12" text-anchor="middle" dominant-baseline="central">${esc(t)}</text>`).join(""); }
      if (o.down) s += `<path class="g-x" d="M-10,-12l20,20 M10,-12l-20,20"/>`;
      if (o.load != null) { const v = Math.max(0, Math.min(100, o.load)); s += `<g class="g-load ${v >= 85 ? "bad" : v >= 65 ? "warn" : "ok"}" transform="translate(${a * .5},${-H - b - 4})"><rect class="bg" x="-30" y="-10" width="60" height="20" rx="10"/><rect class="tr" x="-24" y="-3" width="24" height="6" rx="3"/><rect class="fl" x="-24" y="-3" width="${24 * v / 100}" height="6" rx="3"/><text x="4" font-size="10" dominant-baseline="central">${v}%</text></g>`; }
      if (o.badge) s += `<g transform="translate(${a * .55},${o.load != null ? -H - b - 28 : -H - b - 2})">${chip(o.badge, "nbadge " + (o.down ? "bad" : ""), 10)}</g>`;
      out.push(item("n:" + id, x, y, `<g class="${cls}">${s}</g>`)); });
    if (p.card) { const c = p.card, x = X(c.at[0]), y = Y(c.at[1]); const w = Math.max(tw(c.title, 10) + 24, ...c.rows.map(([k, v]) => tw(k + "   " + v, 11) + 28)); const hh = 26 + c.rows.length * 18 + 6;
      out.push(item("card", x, y, `<g class="g-card"><rect x="${-w / 2}" y="${-hh / 2}" width="${w}" height="${hh}" rx="8"/><text class="tt" x="${-w / 2 + 12}" y="${-hh / 2 + 15}" font-size="10">${esc(c.title.toUpperCase())}</text>${c.rows.map(([k, v], i) => `<g transform="translate(0,${-hh / 2 + 36 + i * 18})">${c.hi === i ? `<rect class="hl" x="${-w / 2 + 6}" y="-9" width="${w - 12}" height="18" rx="4"/>` : ""}<text x="${-w / 2 + 12}" font-size="11" dominant-baseline="central">${esc(k)}</text><text class="v" x="${w / 2 - 12}" font-size="11" text-anchor="end" dominant-baseline="central">${esc(v)}</text></g>`).join("")}</g>`)); }
    const mr = Math.max(...p.n.map((n) => n[4]), p.card ? p.card.at[1] : 0), mc = Math.max(...p.n.map((n) => n[3]), p.card ? p.card.at[0] : 0);
    return { out, w: Math.max(720, X(mc) + 80), h: Math.max(380, Y(mr) + 84), legend: [...kinds], fixed: true };
  };

  /* ---------- stage: stack parts, keyed FLIP animation ---------- */
  function paint(svg, scene, prev) {
    const parts = (Array.isArray(scene) ? scene : [scene]).filter(Boolean); let y = 14, W = 0; const all = []; let legend = [];
    const laid = parts.map((p, pi) => { const r = (R[p.t] || R.arr)(p); return { r, pi }; });
    W = Math.max(...laid.map((l) => l.r.w), 0);
    const fixed = laid.some((l) => l.r.fixed); const H0 = laid.reduce((t, l) => t + l.r.h + 10, 20); const VW = fixed ? Math.max(720, W) : Math.max(440, W + 40, H0 * 1.3);
    laid.forEach(({ r, pi }) => { const ox = r.fixed ? 0 : (VW - r.w) / 2; r.out.forEach((it) => all.push({ k: pi + "/" + it.k, x: it.x + ox, y: it.y + y, html: it.html })); y += r.h + 10; if (r.legend) legend = r.legend; });
    const VH = fixed ? Math.max(380, y) : Math.max(VW / 1.9, y + 6); const oy = fixed ? 0 : (VH - y) / 2;
    svg.setAttribute("viewBox", `0 0 ${VW} ${VH}`); svg.classList.toggle("wide", fixed);
    const defs = `<defs><pattern id="g-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line class="g-hl" x1="0" y1="0" x2="0" y2="6"/></pattern><marker id="g-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="g-ah" d="M0,1 L9,5 L0,9 z"/></marker><marker id="g-arrow-hi" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="g-ah hi" d="M0,1 L9,5 L0,9 z"/></marker></defs>`;
    svg.innerHTML = defs + all.map((it) => `<g data-k="${esc(it.k)}" transform="translate(${it.x.toFixed(1)},${(it.y + oy).toFixed(1)})">${it.html}</g>`).join("");
    const now = {}; all.forEach((it) => (now[it.k] = [it.x, it.y + oy]));
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) $$("[data-k]", svg).forEach((g) => { const k = g.dataset.k, o = prev && prev[k], n = now[k]; if (/\/(edges|flows|ar|grid|hash|slab)$/.test(k)) return;
      if (o && (o[0] !== n[0] || o[1] !== n[1])) g.animate([{ transform: `translate(${o[0]}px,${o[1]}px)` }, { transform: `translate(${n[0]}px,${n[1]}px)` }], { duration: 420, easing: "cubic-bezier(.2,.7,.2,1)" });
      else if (!o && prev) g.animate([{ opacity: 0, transform: `translate(${n[0]}px,${n[1] - 10}px)` }, { opacity: 1, transform: `translate(${n[0]}px,${n[1]}px)` }], { duration: 300, easing: "cubic-bezier(.2,.7,.2,1)" }); });
    return { pos: now, legend };
  }
  AC.Scene = { paint, FLOW };
})();
