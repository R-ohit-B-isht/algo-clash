/* The interviewer's next question: after anything is finished, the requirement changes. */
(function () {
  const AC = (window.AC = window.AC || {});
  const esc = (s) => AC.esc(s), N = () => window.DSA.NEXT || {}, D = () => window.DSA;
  const S = () => { const s = AC.State.get(); s.depth = s.depth || {}; return s; };
  const hashN = (t) => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };
  const open = (q, a, extra) => Object.assign({ kind: "open", q, a }, extra || {});
  const mc = (r, id, title) => { const opts = AC.shuffle(r[1].slice()); return { kind: "mcq", id, title, q: r[0], options: opts, ok: opts.indexOf(r[1][r[2]]), why: r[3] }; };
  const LAB_SDP = { "url-shortener": "url", "rate-limiter": "rate" };

  /* ---- match a why ladder to a title ---- */
  const STOP = new Set("the a an of and or to in is are for with why how what when vs your you it its on at by from one two every any all not than that this does do into as be can".split(" "));
  const toks = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/(ing|es|s)$/, ""));
  function whyFor(title, skipId) {
    const tt = new Set(toks(title)); let best = null, bs = 0;
    (D().WHY || []).forEach((w) => { if (w.id === skipId) return; const wt = toks(w.title); const sc = wt.filter((x) => tt.has(x)).length / Math.sqrt(wt.length || 1); if (sc > bs) { bs = sc; best = w; } });
    return bs >= 0.55 ? best : null;
  }
  const rungs = (w, n) => w.rungs.slice(0, n).map((r) => open(r.q, r.a, { from: "Why: " + w.title }));

  /* ---- chains ---- */
  const famOf = (p) => p.title.replace(/\s+(II|III|IV|V|VI)$/, "").replace(/\s*\(.*\)$/, "");
  const DIFF = { Easy: 0, Medium: 1, Hard: 2 };
  function harder(p) {
    const P = D().PROBLEMS, done = AC.State.get().doneProblems || {}, fam = P.filter((x) => x.id !== p.id && famOf(x) === famOf(p));
    const sib = fam.find((x) => !done[x.id] && x.title.length > p.title.length) || fam.find((x) => !done[x.id]);
    if (sib) return [sib, "Same problem, one requirement changed"];
    const same = P.filter((x) => x.pattern === p.pattern && x.id !== p.id && !done[x.id]);
    const up = same.find((x) => DIFF[x.diff] === DIFF[p.diff] + 1 && x.core) || same.find((x) => DIFF[x.diff] === DIFF[p.diff] + 1) || same.find((x) => x.diff === p.diff && x.core) || same.find((x) => x.diff === p.diff);
    return up ? [up, DIFF[up.diff] > DIFF[p.diff] ? "Same pattern, harder" : "Same pattern, different disguise"] : null;
  }
  const bigO = (c, which) => { const m = new RegExp(which + " complexity:\\s*`([^`]+)`", "i").exec(c || ""); return m ? m[1].replace(/\s*\^\s*/g, "^") : null; };
  function forProblem(p, sols) {
    const items = [], spec = N().prob && N().prob[p.id], pat = (N().pattern || {})[p.pattern], T = (p.spec && p.spec.tests) || [];
    sols = sols || [];
    const fits = sols.filter((s) => s.code && (p.spec.kind === "ops" || s.code.includes("def " + p.spec.fn + "("))), best = fits[fits.length - 1] || sols[sols.length - 1];
    /* 1. a different input: computed from the real tests */
    const exps = [...new Set(T.map((t) => t.expect))].filter((e) => e && e.length <= 40);
    if (exps.length >= 3 && p.spec.kind !== "ops") { const t = T.slice().reverse().find((x) => x.args.length <= 90 && x.expect.length <= 40 && x !== AC.Trace.pickTest(p.spec)) || T[T.length - 1];
      const opts = AC.shuffle([t.expect].concat(AC.shuffle(exps.filter((e) => e !== t.expect)).slice(0, 3)));
      items.push({ kind: "mcq", id: `next:${p.id}:in`, title: p.title, q: `Before you run it: what should <code>${esc(p.spec.fn)}(${esc(t.args)})</code> return?`, options: opts, ok: opts.indexOf(t.expect), mono: true, why: `It returns \`${t.expect}\`. Interviewers ask this to see whether you can trace your own code on an input you did not choose.` }); }
    /* 2. why not the other approach: from the stored approaches */
    if (best && sols.length > 1) { const other = sols.find((s) => s !== best && bigO(s.complexity, "Space") && bigO(s.complexity, "Space") !== bigO(best.complexity, "Space")) || sols.find((s) => s !== best);
      const c = (s) => [bigO(s.complexity, "Time"), bigO(s.complexity, "Space")];
      const [bt, bs] = c(best), [ot, os] = c(other);
      if (bt && ot) items.push(open(`Why "${best.name}" and not "${other.name}"? Give the costs of both.`, `**${best.name}**: time \`${bt}\`${bs ? `, extra space \`${bs}\`` : ""}.\n\n**${other.name}**: time \`${ot}\`${os ? `, extra space \`${os}\`` : ""}.\n\n${AC.clip(String(other.intuition || "").replace(/\s+/g, " "), 420)}\n\n${bs && os && bs !== os ? "The two differ in memory, so the right choice depends on what the interviewer says is scarce. Ask." : bt !== ot ? "The difference is time. Say at what input size it starts to matter." : "The costs match, so argue from simplicity and from which is easier to get right under pressure."}`)); }
    /* 3. the requirement changes */
    if (spec) spec.forEach((x) => items.push(open(x.q, x.a, { code: x.code, target: x.open, change: true })));
    else if (pat) { const h = hashN(p.id), ch = pat.ch; [0, 1].forEach((k) => { const r = ch[(h + k * (1 + (h >> 3) % (ch.length - 1))) % ch.length]; if (!items.some((i) => i.q === r[0])) items.push(open(r[0], r[1], { change: true })); }); }
    /* 4. the next problem */
    const nx = harder(p); if (nx && !items.some((i) => i.target === "solve:" + nx[0].id)) items.push({ kind: "link", q: `Good. Next: ${nx[0].title}.`, sub: `${nx[1]} · ${nx[0].diff}`, target: "solve:" + nx[0].id, text: AC.clip(String(nx[0].text || "").replace(/\s+/g, " "), 260) });
    /* 5. it becomes a system */
    if (pat && !(spec && spec.some((x) => /^(lab|sdp|chapter):/.test(x.open || "")))) items.push(open(pat.sd[1], pat.sd[2], { target: pat.sd[0].includes(":") ? pat.sd[0] : "chapter:" + pat.sd[0], sys: true }));
    return items;
  }
  function forSql(ex) {
    const items = ((N().sql || {})[ex.group] || []).map((r) => ({ kind: "open", q: r[0], a: r[2], sql: r[1], change: true }));
    const all = D().SQL_EX, nx = all[all.indexOf(ex) + 1]; if (nx) items.push({ kind: "link", q: `Next query: ${nx.title}.`, sub: (nx.group || "").replace(/^\d+\.\s*/, ""), target: "sql:" + nx.id, text: String(nx.task || "") });
    return items;
  }
  function forPrompt(p) { return ((N().sdp || {})[p.id] || []).map((r, i) => mc(r, `next:sdp:${p.id}:${i}`, p.title)).concat((N().sdGeneric || []).slice(1, 3).map((r) => open(r[0], r[1], { self: true }))); }
  function forLab(l) { const sd = LAB_SDP[l.id]; return (sd ? (N().sdp[sd] || []).map((r, i) => mc(r, `next:sdp:${sd}:${i}`, l.title)) : ((N().lab || {})[l.id] || []).map((r, i) => mc(r, `next:lab:${l.id}:${i}`, l.title))).concat((N().sdGeneric || []).slice(3, 4).map((r) => open(r[0], r[1], { self: true }))); }
  function forStory(theme) { const st = N().story || {}; return (st[theme] || []).concat(st.any || []).map((r) => open(r[0], r[1], { self: true, say: true })); }
  function forNode(n) {
    const items = forNode0(n), title = (n.ref || {}).title || n.title || "this";
    if (items.length < 4 && n.type !== "sql") { const g = (N().any || []).map((r) => open(r[0].replace(/\bthis\b/, `"${String(title).replace(/^Template: /, "")}"`), r[1], { self: true })); const at = items.findIndex((i) => i.kind === "link" || i.sys); items.splice(at < 0 ? items.length : at, 0, ...g.slice(0, 4 - items.length)); }
    return items;
  }
  function forNode0(n) {
    const W = AC.World, ref = n.ref || {};
    if (n.type === "sql") return forSql(ref);
    if (n.type === "chapter") {
      const items = [], w = whyFor(ref.title);
      if (ref.course === "sd") { (N().sdGeneric || []).forEach((r) => items.push(open(r[0].replace("this", `"${ref.title}"`), r[1], { self: true }))); if (w) rungs(w, 2).forEach((x) => items.push(x)); }
      else { if (w) rungs(w, 4).forEach((x) => items.push(x)); const p = problemFor(ref.title); if (p) items.push({ kind: "link", q: `Now code it: ${p.title}.`, sub: `${p.pattern} · ${p.diff}`, target: "solve:" + p.id, text: AC.clip(String(p.text || "").replace(/\s+/g, " "), 260) });
        const pat = patternFor(ref.title + " " + (ref.group || "")); if (pat) { const c = N().pattern[pat]; items.push(open(c.ch[hashN(ref.id) % c.ch.length][0], c.ch[hashN(ref.id) % c.ch.length][1], { change: true })); items.push(open(c.sd[1], c.sd[2], { target: c.sd[0].includes(":") ? c.sd[0] : "chapter:" + c.sd[0], sys: true })); } }
      return items;
    }
    if (n.type === "topic" || n.type === "lesson" || n.type === "drill" || n.type === "pattern") {
      const title = ref.title || n.title, items = [], w = whyFor(title);
      if (w) rungs(w, 4).forEach((x) => items.push(x));
      const pat = patternFor(title + " " + (ref.group || "")); if (pat) { const c = N().pattern[pat], h = hashN(n.id); items.push(open(c.ch[h % c.ch.length][0], c.ch[h % c.ch.length][1], { change: true })); items.push(open(c.ch[(h + 1) % c.ch.length][0], c.ch[(h + 1) % c.ch.length][1], { change: true })); items.push(open(c.sd[1], c.sd[2], { target: c.sd[0].includes(":") ? c.sd[0] : "chapter:" + c.sd[0], sys: true })); }
      else if (ref.group === "System design") (N().sdGeneric || []).forEach((r) => items.push(open(r[0].replace("this", `"${title}"`), r[1], { self: true })));
      const p = problemFor(title); if (p) items.push({ kind: "link", q: `Now code it: ${p.title}.`, sub: `${p.pattern} · ${p.diff}`, target: "solve:" + p.id, text: AC.clip(String(p.text || "").replace(/\s+/g, " "), 260) });
      return items;
    }
    if (n.type === "why") {
      const items = [], all = D().WHY, same = all.filter((x) => x.group === ref.group), nx = same[same.indexOf(ref) + 1] || whyFor(ref.title, ref.id);
      const pat = patternFor(ref.title); if (pat) { const c = N().pattern[pat]; items.push(open(c.ch[hashN(ref.id) % c.ch.length][0], c.ch[hashN(ref.id) % c.ch.length][1], { change: true })); items.push(open(c.sd[1], c.sd[2], { target: c.sd[0].includes(":") ? c.sd[0] : "chapter:" + c.sd[0], sys: true })); }
      else if (/^(sd|db|net|os)-/.test(ref.id)) (N().sdGeneric || []).slice(0, 3).forEach((r) => items.push(open(r[0].replace("this", `"${ref.title}"`), r[1], { self: true })));
      const p = problemFor(ref.title); if (p) items.push({ kind: "link", q: `Now code it: ${p.title}.`, sub: `${p.pattern} · ${p.diff}`, target: "solve:" + p.id, text: AC.clip(String(p.text || "").replace(/\s+/g, " "), 260) });
      if (nx && W.findNode("why:" + nx.id)) items.push({ kind: "link", q: `And then: ${nx.title}`, sub: "Why ladder · " + nx.rungs.length + " questions", target: "why:" + nx.id, text: nx.rungs[0].q });
      return items;
    }
    return [];
  }
  const PAT_KEYS = [["Sliding Window", /sliding window|window/], ["Two Pointers", /two pointer|fast.?slow|palindrome/], ["Binary Search", /binary search|bisect|search(ing)? a sorted/], ["Linked List", /linked list|lru/], ["Tries", /\btries?\b|prefix tree/], ["Heap / Priority Queue", /heap|priority queue|top.?k|median/], ["Backtracking", /backtrack|permutation|subset|combination/], ["Advanced Graphs", /dijkstra|bellman|floyd|spanning tree|kruskal|prim\b|shortest path/], ["Graphs", /graph|bfs|dfs|breadth|depth.first|topolog|union.find|connected|island|cycle detection/], ["Intervals", /interval|sweep|meeting/], ["2-D Dynamic Programming", /2.?d dp|grid dp|edit distance|lcs|knapsack|longest common/], ["1-D Dynamic Programming", /dynamic programming|\bdp\b|memo|tabulation|fibonacci|climbing/], ["Greedy", /greedy/], ["Bit Manipulation", /\bbits?\b|bitwise|xor|bitmask/], ["Stack", /stack|monotonic|bracket|parenthes/], ["Trees", /tree|bst|traversal|lca/], ["Math & Geometry", /math|geometry|prime|gcd|matrix|modular/], ["Arrays & Hashing", /hash|array|prefix sum|dictionar|\bsets?\b|\bdicts?\b|string|sort/]];
  const patternFor = (t) => { const s = String(t).toLowerCase(); const hit = PAT_KEYS.find((k) => k[1].test(s)); return hit && (N().pattern || {})[hit[0]] ? hit[0] : null; };
  function problemFor(title) {
    const tt = new Set(toks(title)), done = AC.State.get().doneProblems || {}; let best = null, bs = 0;
    (D().PROBLEMS || []).forEach((p) => { if (done[p.id]) return; const pt = toks(p.title); const sc = pt.filter((x) => tt.has(x)).length / Math.sqrt(pt.length || 1) + (p.core ? 0.2 : 0); if (sc > bs) { bs = sc; best = p; } });
    if (bs >= 0.9) return best;
    const pat = patternFor(title); if (!pat) return null;
    const pool = D().PROBLEMS.filter((p) => p.pattern === pat && !done[p.id]); return pool.find((p) => p.core && p.diff === "Easy") || pool.find((p) => p.core) || pool[0] || null;
  }

  /* ---- open the thing a follow-up points at ---- */
  function go(host, target, resume) {
    const [k, v] = target.split(":"), W = AC.World, back = () => { AC.UI.leave(); resume(); };
    if (k === "lab") { const l = (D().LAB || []).find((x) => x.id === v); return l ? (AC.Lab.play(host, l, back), true) : false; }
    if (k === "sdp") { const p = (D().SD_PROMPTS || []).find((x) => x.id === v); return p && AC.Codex.sdPrompt ? (AC.Codex.sdPrompt(host, p, back), true) : false; }
    if (k === "solve") { const p = D().PROBLEMS.find((x) => x.id === v); return p ? (W.playSolve(host, W.solveNode(p), back), true) : false; }
    if (k === "sql") { const ex = D().SQL_EX.find((x) => x.id === v); return ex ? (AC.Sql.play(host, ex, back), true) : false; }
    return W.open(host, target, resume);
  }
  const targetLabel = (t) => { const [k, v] = t.split(":"); if (k === "lab") { const l = (D().LAB || []).find((x) => x.id === v); return l ? ["Build it in the design lab", l.title, "design"] : null; } if (k === "sdp") { const p = (D().SD_PROMPTS || []).find((x) => x.id === v); return p ? ["Take the design interview", p.title, "mic"] : null; }
    if (k === "solve") { const p = D().PROBLEMS.find((x) => x.id === v); return p ? ["Solve the variant", p.title + " · " + p.diff, "code"] : null; } if (k === "sql") return ["Open the exercise", "", "play"]; const n = AC.World.findNode(t); return n ? [k === "why" ? "Climb the why ladder" : "Watch the chapter", n.title, "play"] : null; };

  /* ---- the chain player ---- */
  function run(host, cfg) {
    const items = cfg.items, key = cfg.key, total = items.length; let at = cfg.from || 0, held = 0;
    const st = S(); st.depth[key] = st.depth[key] || { best: 0, of: total };
    const chrome = () => ({ progress: at / total, count: `${at + 1}/${total}`, onExit: () => finish(true) });
    const bubble = (q, tag) => `<div class="nx-who"><span class="nx-av">${AC.ico("mic", 18)}</span><span class="small faint">Interviewer · follow-up ${at + 1} of ${total}${tag ? " · " + tag : ""}</span></div><div class="nx-q">${AC.inline(q)}</div>`;
    const step = (ok) => { if (ok) { held++; AC.State.addRewards({ xp: 6 }); } at++; show(); };
    function finish(early) {
      st.depth[key] = { best: Math.max(st.depth[key].best || 0, held), of: total }; AC.State.save(); AC.updateHud();
      if (early) return cfg.back();
      AC.Audio.victory();
      const lvl = held === total ? "You held every follow-up" : held >= total * 0.6 ? "You held most of them" : "The chain got ahead of you";
      AC.UI.celebrate(host, { img: held === total ? "game/img/guide.svg" : "game/img/guide-think.svg", title: `${held} of ${total}`, sub: `${lvl}. ${held === total ? "That is what a strong hire looks like." : "Come back to this chain: the ones you missed will be asked again."}`, rewards: [{ label: "Follow-ups held", value: `${held}/${total}` }, { label: "XP earned", value: "+" + held * 6 }], onDone: cfg.back });
    }
    function show() {
      if (at >= total) return finish(false);
      const it = items[at];
      if (it.kind === "mcq") return AC.World.ask(host, { id: it.id, title: it.title || cfg.title, eyebrow: `Interviewer · follow-up ${at + 1} of ${total}`, promptHtml: it.q, options: it.options, ok: it.ok, why: it.why, mono: it.mono }, chrome(), step);
      if (it.kind === "link") { const tl = targetLabel(it.target);
        AC.UI.frame(host, Object.assign(chrome(), { body: `${bubble(it.q, "new problem")}${it.sub ? `<div class="small faint mt-8">${esc(it.sub)}</div>` : ""}${it.text ? `<div class="study-body mt-12"><p>${AC.inline(it.text)}</p></div>` : ""}<div class="note small mt-12">A real interview rarely ends on the first answer. Taking the next one now is the fastest way to make the pattern stick.</div>`,
          foot: `<div class="foot-row"><button class="btn" id="nx-skip">Not now</button><button class="btn primary grow" id="nx-go">${esc(tl ? tl[0] : "Open it")}</button></div>` }));
        host.querySelector("#nx-skip").onclick = () => { AC.Audio.click(); step(false); };
        host.querySelector("#nx-go").onclick = () => { AC.Audio.click(); held++; AC.State.addRewards({ xp: 6 }); at++; st.depth[key] = { best: Math.max(st.depth[key].best || 0, held), of: total }; AC.State.save(); if (!go(host, it.target, show)) show(); };
        return; }
      let revealed = false;
      const paint = () => {
        const tl = it.target && targetLabel(it.target);
        AC.UI.frame(host, Object.assign(chrome(), { body: `${bubble(it.q, it.sys ? "now it is a system" : it.change ? "the requirement changes" : it.from ? esc(AC.clip(it.from, 40)) : "")}
          ${!revealed ? `<div class="nx-think"><div class="strong">${it.say ? "Answer out loud first." : "Answer it before you look."}</div><div class="small muted mt-8">${it.say ? "Thirty seconds, as you would in the room. Then compare with what a strong answer contains." : it.change ? "Say what in your solution has to change, and what it costs. Then compare." : "Say your answer in one or two sentences. Then compare."}</div></div>`
          : `<div class="sec-label">${it.self ? "A strong answer covers" : "A strong answer"}</div><div class="study-body nx-a">${AC.md(it.a)}</div>
             ${it.code ? `<div class="sec-label">The changed code</div><div class="study-body" id="nx-code"><pre><code>${esc(it.code)}</code></pre></div>` : ""}
             ${it.sql ? `<div class="sec-label">Run on the company database</div><div class="code-stage wrap"><span class="code-tag">SQL</span>${esc(it.sql)}</div><div id="nx-sql"><div class="tr-load"><span class="spin"></span>Running…</div></div>` : ""}
             ${tl ? `<button class="card track row mt-12 nx-open" id="nx-open"><span class="ico-tile">${AC.ico(tl[2], 18)}</span><span class="grow"><span class="item-title">${esc(tl[0])}</span><span class="small faint" style="display:block">${esc(tl[1])}</span></span>${AC.ico("chev", 16)}</button>` : ""}`}`,
          foot: revealed ? `<div class="small faint nx-rate">Be honest: did your answer contain the main point?</div><div class="foot-row"><button class="btn grow" id="nx-no">I missed it</button><button class="btn primary grow" id="nx-yes">I had it</button></div>` : `<button class="btn primary block" id="nx-show">Show a strong answer</button>` }));
        if (!revealed) { host.querySelector("#nx-show").onclick = () => { AC.Audio.click(); revealed = true; paint(); }; return; }
        host.querySelector("#nx-no").onclick = () => { AC.Audio.click(); AC.State.recordMistake({ id: `next:${key}:${at}`, kind: "quiz", title: cfg.title, prompt: it.q.replace(/[`*]/g, ""), options: ["I can answer this now", "I still cannot answer this"], ok: 0, why: it.a }); step(false); };
        host.querySelector("#nx-yes").onclick = () => { AC.Audio.elixir(); step(true); };
        const op = host.querySelector("#nx-open"); if (op) op.onclick = () => { AC.Audio.click(); go(host, it.target, paint); };
        const cd = host.querySelector("#nx-code"); if (cd) { const was = AC.Trace.all; AC.Trace.all = true; AC.Trace.attach(cd); AC.Trace.all = was; }
        const sq = host.querySelector("#nx-sql"); if (sq) window.Py.sql(it.sql, { setup: D().SQL_DB.company.sql }).then((r) => { if (sq.isConnected) sq.innerHTML = r.error ? `<pre>${esc(r.error)}</pre>` : AC.Sql.table(r.got, 13); }).catch(() => { if (sq.isConnected) sq.innerHTML = `<div class="note small">The database could not start here.</div>`; });
      };
      paint();
    }
    show();
  }

  /* ---- offer a chain on any finish screen ---- */
  async function itemsFor(n) {
    if (n.type === "solve") { let sols = []; try { sols = await (await fetch(`data/sol/${encodeURIComponent(n.ref.id)}.json`)).json(); } catch (e) { sols = []; } return forProblem(n.ref, sols); }
    return forNode(n);
  }
  const keyOf = (n) => n.id || `${n.type}:${(n.ref || {}).id}`;
  async function offer(host, n, back) {
    const foot = host.querySelector("#s-foot") || host.querySelector(".session-foot"); if (!foot) return;
    const items = await itemsFor(n); if (!items.length || !foot.isConnected) return;
    const d = S().depth[keyOf(n)], b = document.createElement("button"); b.className = "btn primary block nx-offer";
    b.innerHTML = `${AC.ico("mic", 18)} ${d ? "Follow-ups again" : "The interviewer's next question"} <span class="num">${d ? `${d.best}/${d.of} held` : items.length}</span>`;
    const done = foot.querySelector("#s-done"); if (done) { done.classList.remove("primary"); done.textContent = "Done for now"; }
    foot.prepend(b);
    b.onclick = () => { AC.Audio.click(); run(host, { items, key: keyOf(n), title: n.title || (n.ref || {}).title || "", back: () => { AC.UI.leave(); back(); } }); };
  }
  const depthOf = (key) => S().depth[key] || null;
  const stats = () => { const d = S().depth, ks = Object.keys(d); return { chains: ks.length, held: ks.reduce((a, k) => a + (d[k].best || 0), 0), full: ks.filter((k) => d[k].best >= d[k].of).length }; };

  AC.Next = { run, offer, itemsFor, forProblem, forNode, forSql, forPrompt, forLab, forStory, whyFor, problemFor, patternFor, depthOf, stats, keyOf };
})();
