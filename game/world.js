/* Learn tab: tracks -> worlds -> nodes. Every node teaches from the study desk's real material:
   animated chapters with checkpoint questions, problems that run against real tests, why ladders, and a boss exam per world. */
(function () {
  const AC = (window.AC = window.AC || {});
  const DSA = window.DSA || {};
  const G = DSA.GUIDE || [], PB = {};
  (DSA.PROBLEMS || []).forEach((p) => (PB[p.id] = p));
  const S = () => AC.State.get();
  const strip = (s) => String(s || "").replace(/[*`]/g, "");
  const uniq = (a) => [...new Set(a)];

  /* ---------- world model ---------- */
  const PY_WORLDS = [
    ["Python basics", ["Python basics"]], ["Core containers", ["Core containers"]], ["Thinking in cost", ["Thinking in cost"]],
    ["Problem solving and recursion", ["Problem solving", "Recursion"]], ["Sorting, searching and pointers", ["Sorting and searching", "Pointers and trees"]]
  ];
  const WHY_HOME = { "Cost and complexity": "algo/Foundations", "Data structures": "algo/Hashing", "Algorithms": "algo/Sorting & Searching", "Operating systems": "sd/Internals", "Databases": "sd/Data & Storage", "Networks": "sd/Communication", "System design": "sd/Design Method", "Object-oriented design": "sd/Architecture" };
  const PAT_HOME = { "Arrays & Hashing": "Arrays & Strings", "Two Pointers": "Arrays & Strings", "Sliding Window": "Arrays & Strings", "Stack": "Stacks & Queues", "Binary Search": "Sorting & Searching", "Linked List": "Linked Lists", "Trees": "Trees", "Tries": "Trees", "Heap / Priority Queue": "Heaps", "Backtracking": "Backtracking", "Graphs": "Graphs", "Advanced Graphs": "Graphs", "1-D Dynamic Programming": "Dynamic Programming", "2-D Dynamic Programming": "Dynamic Programming", "Greedy": "Greedy Algorithms", "Intervals": "Greedy Algorithms", "Math & Geometry": "Counting & Math", "Bit Manipulation": "Bit Manipulation" };
  const DIFF = { Easy: 0, Medium: 1, Hard: 2 };

  const node = (type, id, title, sub, ref) => ({ type, id: type + ":" + id, key: id, title, sub, ref });
  const whyNode = (w) => node("why", w.id, strip(w.title), `Why ladder · ${w.rungs.length} questions`, w);
  const solveNode = (p) => node("solve", p.id, p.title, `Solve · ${p.diff} · real tests`, p);

  function build() {
    const tracks = [];
    const py = { id: "py", name: "Python", worlds: [] };
    PY_WORLDS.forEach(([title, units]) => py.worlds.push({ id: "py/" + title, title, nodes: (DSA.LESSONS || []).filter((l) => units.includes(l.unit)).map((l) => node("lesson", l.id, l.title, `Lesson · ${l.min || 8} min`, l)) }));
    py.worlds.push({ id: "py/Under the hood", title: "Under the hood", nodes: (DSA.WHY || []).filter((w) => w.group === "Python").map(whyNode) });
    tracks.push(py);

    [["algo", "Algorithms"], ["sd", "Systems"], ["ml", "Maths"]].forEach(([ck, name]) => {
      const t = { id: ck, name, worlds: [] };
      uniq(G.filter((g) => g.course === ck).map((g) => g.group)).forEach((group) => {
        const w = { id: ck + "/" + group, title: group, nodes: [] };
        const used = new Set();
        G.filter((g) => g.course === ck && g.group === group).forEach((g) => {
          w.nodes.push(node("chapter", g.id, g.title, `${g.steps.length} steps · ${g.mins || 5} min`, g));
          const pr = (g.pr || []).map((id) => PB[id]).filter((p) => p && !used.has(p.id)).sort((a, b) => DIFF[a.diff] - DIFF[b.diff])[0];
          if (pr) { used.add(pr.id); w.nodes.push(solveNode(pr)); }
        });
        if (ck === "algo") {
          (DSA.PATTERN_MAP || []).filter((p) => PAT_HOME[p.id] === group).forEach((p) => {
            w.nodes.push(node("pattern", p.id, "Pattern: " + p.id, "Spot it, build it, cost it", p));
            if (!used.size) (DSA.PROBLEMS || []).filter((x) => x.pattern === p.id && x.diff === "Easy").sort((a, b) => (b.core - a.core) || (b.freq - a.freq)).slice(0, 2).forEach((x) => w.nodes.push(solveNode(x)));
          });
        }
        (DSA.WHY || []).filter((x) => WHY_HOME[x.group] === w.id).forEach((x) => w.nodes.push(whyNode(x)));
        t.worlds.push(w);
      });
      tracks.push(t);
    });

    const sql = { id: "sql", name: "SQL", worlds: [] };
    uniq((DSA.SQL_EX || []).map((x) => x.group)).forEach((group) => sql.worlds.push({ id: "sql/" + group, title: group.replace(/^\d+\.\s*/, ""), nodes: DSA.SQL_EX.filter((x) => x.group === group).map((x) => node("sql", x.id, x.title, "Build the query", x)) }));
    tracks.splice(3, 0, sql);

    tracks.forEach((t) => t.worlds.forEach((w, i) => { w.track = t; w.idx = i; w.boss = Object.assign(node("boss", w.id, "Boss: " + w.title, "Exam on this world · unlocks the next"), { world: w }); w.nodes.forEach((n) => (n.world = w)); }));
    return tracks;
  }
  const TRACKS = build();
  const DONE_KEY = { chapter: "doneGuide", lesson: "doneLessons", solve: "doneProblems", pattern: "donePatterns", sql: "doneSql", why: "doneWhy", boss: "bosses" };
  const isDone = (n) => !!(S()[DONE_KEY[n.type]] || {})[n.key];
  const stars = (n) => (S().stars || {})[n.id] || (isDone(n) ? 1 : 0);
  const worldOpen = (w) => w.idx === 0 || isDone(w.track.worlds[w.idx - 1].boss) || w.track.worlds[w.idx - 1].nodes.every(isDone);
  const nodeOpen = (n, i) => worldOpen(n.world) && (i === 0 || isDone(n) || isDone(n.world.nodes[i - 1]));
  const worldDone = (w) => w.nodes.filter(isDone).length;

  function nextNode(track) {
    for (const w of track.worlds) {
      if (!worldOpen(w)) break;
      const n = w.nodes.find((x) => !isDone(x));
      if (n) return n;
      if (!isDone(w.boss)) return w.boss;
    }
    return null;
  }

  /* ---------- question generators (all built from the chapter's own text, code and numbers) ---------- */
  const mcq = (id, title, promptHtml, right, wrong, why, extra) => {
    const opts = AC.shuffle(uniq([right, ...wrong]).slice(0, 4));
    return Object.assign({ id, title, promptHtml, options: opts, ok: opts.indexOf(right), why }, extra || {});
  };
  const shape = (x) => (/^O\(/.test(x) ? "o" : /^[\d.,%$ ]+\w{0,3}$/.test(x) ? "n" : /[=()\[\]_]/.test(x) ? "c" : x.split(" ").length > 2 ? "p" : "w");
  const near = (target, pool0, n) => { const same = uniq(pool0).filter((x) => x && shape(x) === shape(target)); const pool = same.length > n ? same : pool0; return near0(target, pool, n); };
  const near0 = (target, pool, n) => AC.shuffle(uniq(pool).filter((x) => x && x.toLowerCase() !== target.toLowerCase()).sort((a, b) => Math.abs(a.length - target.length) - Math.abs(b.length - target.length)).slice(0, n + 3)).slice(0, n);
  const bolds = (txt) => ((txt || "").match(/\*\*([^*]+)\*\*/g) || []).map((b) => b.slice(2, -2)).filter((b) => b.length >= 3 && b.length <= 34);
  const groupBolds = {};
  const poolFor = (ch) => groupBolds[ch.group] || (groupBolds[ch.group] = uniq(G.filter((g) => g.group === ch.group && g.course === ch.course).flatMap((g) => g.steps.flatMap((s) => bolds(s.x)))));

  function clozeQ(ch, si, used) {
    const st = ch.steps[si];
    const own = uniq(ch.steps.flatMap((s) => bolds(s.x)));
    for (const sent of (st.x || "").split(/\n+|(?<=[.!?])\s+(?=[A-Z`*"])/)) {
      const term = bolds(sent).find((b) => !used.has(b.toLowerCase()));
      if (!term || sent.length < 30 || sent.length > 260 || /^[-|]/.test(sent.trim())) continue;
      const wrong = (() => { const o = near(term, own, 3); return o.length === 3 && o.every((x) => shape(x) === shape(term)) ? o : near(term, own.concat(poolFor(ch)), 3); })();
      if (wrong.length < 3) continue;
      used.add(term.toLowerCase());
      return mcq(`g:${ch.id}:c${si}:${term}`, ch.title, AC.inline(sent.trim().replace("**" + term + "**", "\u2581\u2581\u2581\u2581\u2581")), term, wrong, st.x, { eyebrow: "Fill the gap" });
    }
    return null;
  }
  function predictQ(ch, si) {
    const a = ch.steps[si], b = ch.steps[si + 1];
    if (!a || !b || !a.st || !b.st) return null;
    for (const [lab, val] of b.st) {
      const prev = a.st.find((x) => x[0] === lab);
      if (!prev || prev[1] === val || lab === "n") continue;
      const others = uniq(ch.steps.flatMap((s) => (s.st || []).filter((x) => x[0] === lab).map((x) => x[1]))).filter((v) => v !== val);
      if (others.length < 2) continue;
      const wrong = AC.shuffle(others.filter((v) => v !== prev[1])).slice(0, 2).concat(prev[1]);
      return mcq(`g:${ch.id}:p${si}:${lab}`, ch.title, `Next step: <b>${AC.esc(b.t)}</b>. ${AC.esc(lab)} is <b>${AC.esc(prev[1])}</b> now. What will it be?`, val, wrong, b.x, { eyebrow: "Predict", scene: a.s });
    }
    return null;
  }
  const codeLines = (ch) => (ch.code || "").replace(/^\n|\n\s*$/g, "").split("\n");
  function lineQ(ch, used) {
    const lines = codeLines(ch);
    const ok = (l) => l && l.trim().length >= 8 && !/^\s*(#|def |class |print\(|else:|try:)/.test(l);
    const cands = ch.steps.map((s, i) => ({ s, i })).filter(({ s }) => s.hl && s.hl.length <= 2 && ok(lines[s.hl[0] - 1]) && !used.has(s.hl[0]) && s.k !== "Recap");
    if (!cands.length) return null;
    const { s, i } = cands[Math.floor(Math.random() * cands.length)];
    const right = AC.noComment(lines[s.hl[0] - 1]).trim();
    const wrong = AC.shuffle(uniq(lines.filter((l, n) => ok(l) && !s.hl.includes(n + 1)).map((l) => AC.noComment(l).trim()))).filter((l) => l !== right).slice(0, 3);
    if (wrong.length < 3) return null;
    used.add(s.hl[0]);
    return mcq(`g:${ch.id}:l${i}`, ch.title, `Which line of the code does this? <b>${AC.esc(s.t)}</b>`, right, wrong, s.x, { eyebrow: "Read the code", mono: true });
  }
  const groupAnswers = {};
  function recallQs(ch) {
    const pool = groupAnswers[ch.course] || (groupAnswers[ch.course] = G.filter((g) => g.course === ch.course).flatMap((g) => (g.q || []).map((x) => x[1])));
    return (ch.q || []).map(([q, a], i) => { const wrong = near(a, pool, 3); return wrong.length < 3 ? null : mcq(`g:${ch.id}:q${i}`, ch.title, AC.inline(q), a, wrong, a, { eyebrow: "Recall" }); }).filter(Boolean);
  }
  function orderQ(ch) {
    const t = ch.steps.filter((s) => s.k !== "Recap").map((s) => s.t);
    if (uniq(t).length !== t.length || t.length < 4) return null;
    const start = Math.floor(Math.random() * (t.length - 3));
    return { id: `g:${ch.id}:order`, kind: "order", title: ch.title, eyebrow: "Put in order", promptHtml: `Put the steps of <b>${AC.esc(ch.title)}</b> in the order they happen.`, items: t.slice(start, start + 4) };
  }
  function titleQ(ch, si) {
    const st = ch.steps[si], titles = uniq(ch.steps.map((s) => s.t));
    if (titles.length < 4 || !st.x || st.x.length < 60) return null;
    const body = AC.clip(st.x.split(/\n\n/)[0], 240);
    return mcq(`g:${ch.id}:t${si}`, ch.title, `Which step is this?<div class="note small mt-12">${AC.inline(body)}</div>`, st.t, AC.shuffle(titles.filter((t) => t !== st.t)).slice(0, 3), st.x, { eyebrow: "Name the step" });
  }
  function chapterPlan(ch) {
    const plan = [], used = new Set(); let preds = 0, clozes = 0;
    ch.steps.forEach((st, i) => {
      plan.push({ step: i });
      const p = preds < 2 ? predictQ(ch, i) : null;
      if (p) { preds++; plan.push({ q: p }); return; }
      if (i % 2 === 1 && clozes < 3) { const c = clozeQ(ch, i, used) || clozeQ(ch, i - 1, used); if (c) { clozes++; plan.push({ q: c }); } }
    });
    const lu = new Set();
    const tail = [...AC.shuffle(recallQs(ch)).slice(0, 3), lineQ(ch, lu), orderQ(ch)].filter(Boolean);
    for (let i = 0; plan.filter((x) => x.q).length + tail.length < 4 && i < ch.steps.length; i++) { const c = clozeQ(ch, i, used); if (c) tail.unshift(c); }
    for (let i = ch.steps.length - 2; plan.filter((x) => x.q).length + tail.length < 4 && i > 0; i -= 2) { const c = titleQ(ch, i); if (c) tail.push(c); }
    tail.forEach((q) => plan.push({ q }));
    return plan;
  }
  function chapterPool(ch) {
    const used = new Set(), lu = new Set(), out = [];
    ch.steps.forEach((s, i) => { const c = clozeQ(ch, i, used); if (c) out.push(c); const p = predictQ(ch, i); if (p) out.push(p); });
    return out.concat(recallQs(ch), [lineQ(ch, lu), lineQ(ch, lu)].filter(Boolean));
  }
  function whyQs(w) {
    const pool = (DSA.WHY || []).filter((x) => x.group === w.group).flatMap((x) => x.rungs.map((r) => AC.clip(r.a, 150)));
    return w.rungs.map((r, i) => mcq(`why:${w.id}:${i}`, strip(w.title), AC.inline(r.q), AC.clip(r.a, 150), near(AC.clip(r.a, 150), pool, 3), r.a, { eyebrow: `Why · ${i + 1} of ${w.rungs.length}` }));
  }
  function worldPool(w) {
    let out = [];
    w.nodes.forEach((n) => {
      if (n.type === "chapter") out = out.concat(chapterPool(n.ref));
      else if (n.type === "why") out = out.concat(whyQs(n.ref));
      else if (n.type === "lesson") (n.ref.quiz || []).forEach((q, i) => out.push({ id: `lesson:${n.key}:q${i}`, title: n.title, eyebrow: n.title, promptHtml: AC.inline(q.q), code: q.code, options: q.a, ok: q.ok, why: q.why }));
      else if (n.type === "sql") { const wrong = AC.shuffle(DSA.SQL_EX.filter((x) => x.db === n.ref.db && x.sol !== n.ref.sol).map((x) => x.sol)).slice(0, 3); if (wrong.length === 3) out.push(mcq(`sql:${n.key}:pick`, n.title, AC.inline(n.ref.task), n.ref.sol, wrong, n.ref.why, { eyebrow: "Pick the query", mono: true })); }
      else if (n.type === "pattern") { const p = n.ref; out.push(mcq(`pat:${p.id}:clue`, p.id, `Which pattern fits? ${AC.esc(p.clue)}`, p.id, AC.shuffle(DSA.PATTERN_MAP.filter((x) => x.id !== p.id).map((x) => x.id)).slice(0, 3), p.idea, { eyebrow: "Spot the pattern" })); }
    });
    return out;
  }

  /* ---------- shared question screens ---------- */
  function ask(host, q, chrome, done) {
    const miss = () => { if (q.kind !== "order") AC.State.recordMistake({ id: q.id, kind: "quiz", title: q.title, prompt: strip(q.promptHtml.replace(/<[^>]+>/g, "")), options: q.options, ok: q.ok, why: q.why, mono: q.mono }); };
    if (q.kind === "order") return askOrder(host, q, chrome, done);
    AC.UI.quiz(host, Object.assign({}, chrome, {
      eyebrow: q.eyebrow, promptHtml: q.promptHtml + (q.scene ? `<div class="g-stage mt-16"><svg id="q-svg"></svg></div>` : ""), code: q.code, options: q.options, mono: q.mono, ok: q.ok, why: AC.clip(q.why, 420),
      onAnswer: (right) => { if (!right) miss(); }, onNext: done
    }));
    if (q.scene) AC.Scene.paint(host.querySelector("#q-svg"), q.scene, null);
  }
  function askOrder(host, q, chrome, done) {
    const shown = AC.shuffle(q.items); let picked = [];
    const paint = () => {
      AC.UI.frame(host, Object.assign({}, chrome, {
        body: `<div class="eyebrow">${q.eyebrow}</div><div class="title">${q.promptHtml}</div>
          <div class="choices">${shown.map((t, i) => `<button class="choice order ${picked.includes(i) ? "sel" : ""}" data-i="${i}"><span class="node">${picked.includes(i) ? picked.indexOf(i) + 1 : ""}</span><span>${AC.esc(t)}</span></button>`).join("")}</div>`,
        foot: `<button class="btn primary block" id="s-check" ${picked.length === shown.length ? "" : "disabled"}>Check</button>`
      }));
      host.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { const i = +b.dataset.i; AC.Audio.click(); picked = picked.includes(i) ? picked.filter((x) => x !== i) : picked.concat(i); paint(); }));
      host.querySelector("#s-check").onclick = () => {
        const right = picked.every((i, n) => shown[i] === q.items[n]);
        if (right) AC.Audio.elixir(); else AC.Audio.wrong();
        AC.UI.feedback(host, { right, title: right ? "Correct" : "Not quite", html: `<ol class="plain">${q.items.map((t) => `<li>${AC.esc(t)}</li>`).join("")}</ol>`, onNext: () => done(right) });
      };
    };
    paint();
  }

  function finish(host, n, mistakes, kind, back) {
    const st = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    const state = S(); state.stars = state.stars || {};
    const best = Math.max(state.stars[n.id] || 0, st); state.stars[n.id] = best;
    const res = AC.State.markStudyDone(kind, n.key);
    const bonus = st === 3 ? 20 : 0; if (bonus) AC.State.addRewards({ xp: bonus });
    AC.Audio.victory();
    const rewards = [{ label: "Stars", value: "★".repeat(st) + "☆".repeat(3 - st) }, { label: "XP earned", value: "+" + (res.xp + bonus) }];
    if (res.gems) rewards.push({ label: "Gems", value: "+" + res.gems });
    if (res.leveledUp) rewards.push({ label: "New level", value: String(state.level) });
    AC.UI.celebrate(host, { img: st === 3 ? "game/img/guide.svg" : "game/img/guide-think.svg", title: st === 3 ? "Perfect" : "Complete", sub: st === 3 ? n.title : `${n.title} · replay with no mistakes for 3 stars`, rewards, onDone: back });
  }

  /* ---------- chapter player ---------- */
  const NOTE = { notice: "Notice", watch: "Watch out", key: "Key idea", good: "Good to know", say: "Say it aloud" };
  function playChapter(host, n, back) {
    const ch = n.ref, plan = chapterPlan(ch), code = codeLines(ch); let at = 0, mistakes = 0, prev = null;
    const chrome = () => ({ progress: at / plan.length, count: `${at + 1}/${plan.length}`, onExit: back });
    const go = () => {
      if (at >= plan.length) return finish(host, n, mistakes, "guide", back);
      const cur = plan[at];
      if (cur.q) return ask(host, cur.q, chrome(), (right) => { if (!right) mistakes++; at++; go(); });
      const st = ch.steps[cur.step], hl = st.hl || [];
      const lo = hl.length ? Math.max(0, Math.min(...hl) - 3) : 0, hi = hl.length ? Math.min(code.length, Math.max(...hl) + 2) : 0;
      AC.UI.frame(host, Object.assign(chrome(), {
        body: `<div class="eyebrow">${AC.esc(ch.title)} · ${AC.esc(st.k || "Step")}</div>
          <div class="title">${AC.esc(st.t)}</div>
          ${st.s ? `<div class="g-stage"><svg id="g-svg" role="img" aria-label="Diagram"></svg><div class="g-legend" id="g-lg"></div></div><div class="small faint g-swipe">Swipe the diagram sideways to see all of it.</div>` : ""}
          ${(st.st || []).length ? `<div class="g-stats">${st.st.map(([a, b, tone]) => `<div class="g-stat ${tone || ""}"><span>${AC.esc(a)}</span><b>${AC.esc(b)}</b></div>`).join("")}</div>` : ""}
          <div class="study-body">${AC.md(st.x || "")}</div>
          ${st.n ? `<div class="g-note ${st.n[0]}"><b>${NOTE[st.n[0]] || "Note"}</b>${AC.inline(st.n[1])}</div>` : ""}
          ${st.ch ? `<div class="g-chg"><div class="eyebrow">What changed</div>${st.ch.map((c) => `<div><i class="${c[0] === "+" ? "add" : c[0] === "-" ? "rem" : "mod"}">${AC.esc(c[0])}</i>${AC.inline(c.slice(1).trim())}</div>`).join("")}</div>` : ""}
          ${hl.length ? `<div class="code-stage lines"><span class="code-tag">PY</span>${code.slice(lo, hi).map((l, i) => `<div class="ln ${hl.includes(lo + i + 1) ? "cur" : ""}">${AC.esc(l) || " "}</div>`).join("")}</div>` : ""}`,
        foot: `<div class="foot-row"><button class="btn" id="c-back" ${cur.step ? "" : "disabled"} aria-label="Previous step">${AC.ico("back", 20)}</button><button class="btn primary grow" id="c-next">Continue</button></div>`
      }));
      const svg = host.querySelector("#g-svg");
      if (svg) { const r = AC.Scene.paint(svg, st.s, prev); prev = r.pos; host.querySelector("#g-lg").innerHTML = r.legend.map((k) => `<span><i class="g-pk ${k}"></i>${AC.Scene.FLOW[k] || k}</span>`).join(""); }
      host.querySelector("#c-next").onclick = () => { AC.Audio.click(); at++; go(); };
      host.querySelector("#c-back").onclick = () => { AC.Audio.click(); do { at--; } while (at > 0 && !("step" in plan[at])); go(); };
    };
    go();
  }

  /* ---------- why ladder ---------- */
  function playWhy(host, n, back) {
    const qs = whyQs(n.ref); let at = 0, mistakes = 0;
    const go = () => at >= qs.length ? finish(host, n, mistakes, "why", back) : ask(host, qs[at], { progress: at / qs.length, count: `${at + 1}/${qs.length}`, onExit: back }, (r) => { if (!r) mistakes++; at++; go(); });
    go();
  }

  /* ---------- solve a real problem: read, learn the approach, assemble it, run the real tests ---------- */
  const solCache = {};
  const loadSol = (id) => solCache[id] || (solCache[id] = fetch(`data/sol/${encodeURIComponent(id)}.json`).then((r) => r.json()).catch(() => []));
  const bigO = (c, which) => { const m = new RegExp(which + " complexity:\\s*`([^`]+)`", "i").exec(c || ""); return m ? m[1].replace(/\s*\^\s*/g, "^") : null; };
  const COSTS = ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n^2)", "O(2^n)", "O(n * m)", "O(n^3)"];

  async function playSolve(host, n, back) {
    const p = n.ref; let mistakes = 0;
    AC.UI.frame(host, { onExit: back, body: `<div class="muted">Loading…</div>` });
    const sols = await loadSol(p.id);
    const fits = sols.filter((s) => s.code.includes("def " + p.spec.fn));
    const body = (s) => s.code.split("\n").filter((l) => l.trim() && !/^\s*(#|class |def |import |from )/.test(l)).length;
    const cands = (fits.length ? fits : sols).slice().reverse();
    const sol = cands.find((s) => body(s) >= 5 && body(s) <= 30 && !/built-?in|library/i.test(s.name)) || cands.find((s) => body(s) >= 3 && body(s) <= 40) || cands[0];
    const costLine = (c) => [["Time", bigO(c, "Time")], ["Space", bigO(c, "Space")]].filter((x) => x[1]).map((x) => `${x[0]} <code>${AC.esc(x[1])}</code>`).join(" · ");
    const brute = sols.length > 1 && sols[0] !== sol ? sols[0] : null;
    const steps = ["read"].concat(brute ? ["brute"] : [], sol ? ["idea", "build", "cost"] : []);
    let at = 0;
    const chrome = () => ({ progress: at / steps.length, count: `${at + 1}/${steps.length}`, onExit: back });
    const next = () => { at++; go(); };
    const teach = (eyebrow, title, html) => {
      AC.UI.frame(host, Object.assign(chrome(), { body: `<div class="eyebrow">${AC.esc(eyebrow)}</div><div class="title">${AC.esc(title)}</div><div class="study-body">${html}</div>`, foot: `<button class="btn primary block" id="t-next">Continue</button>` }));
      host.querySelector("#t-next").onclick = () => { AC.Audio.click(); next(); };
    };
    const go = () => {
      if (at >= steps.length) return finish(host, n, mistakes, "problem", back);
      const k = steps[at];
      if (k === "read") return teach(`${p.pattern} · ${p.diff}`, p.title, AC.md(p.text) + `<h3>Examples</h3>` + p.spec.tests.slice(0, 2).map((t) => `<div class="kv mono small"><span>${AC.esc(p.spec.fn)}(${AC.esc(AC.clip(t.args, 60))})</span><b>${AC.esc(AC.clip(t.expect, 40))}</b></div>`).join(""));
      if (k === "brute") return teach("First idea", brute.name, AC.md(brute.intuition) + `<div class="g-note watch"><b>Cost</b>${costLine(brute.complexity)}</div><p>Next: a better way.</p>`);
      if (k === "idea") return teach("Better idea", sol.name, AC.md(sol.intuition) + (sol.algorithm && sol.algorithm.trim() ? `<h3>Algorithm</h3>` + AC.md(sol.algorithm) : "") + `<div class="g-note key"><b>Cost</b>${costLine(sol.complexity)}</div>`);
      if (k === "build") return build();
      const t = bigO(sol.complexity, "Time");
      if (!t) return next();
      const opts = AC.shuffle(uniq([t, ...AC.shuffle(COSTS.filter((c) => c !== t)).slice(0, 3)]));
      return ask(host, { id: `solve:${p.id}:cost`, title: p.title, eyebrow: "Cost", promptHtml: `What is the time cost of <b>${AC.esc(sol.name)}</b>?`, options: opts, ok: opts.indexOf(t), why: sol.complexity }, chrome(), (r) => { if (!r) mistakes++; next(); });
    };
    const build = () => {
      const lines = sol.code.replace(/\s+$/, "").split("\n");
      const cand = lines.map((l, i) => i).filter((i) => lines[i].trim().length >= 6 && !/^\s*(#|class |def |else:|"""|import |from )/.test(lines[i]));
      const want = Math.max(3, Math.min(6, Math.round(cand.length / 2)));
      const blanks = AC.shuffle(cand).slice(0, want).sort((a, b) => a - b);
      const expected = blanks.map((i) => AC.noComment(lines[i]).trim());
      const chips = AC.shuffle(expected.map((txt, id) => ({ id, txt }))); const filled = blanks.map(() => null); let busy = false, out = "";
      const src = () => lines.map((l, i) => { const b = blanks.indexOf(i); return b === -1 ? l : l.match(/^\s*/)[0] + filled[b].txt; }).join("\n");
      const paint = () => {
        const nextSlot = filled.indexOf(null);
        AC.UI.frame(host, Object.assign(chrome(), {
          body: `<div class="eyebrow">Build it · ${AC.esc(sol.name)}</div><div class="title">Fill the missing lines, then run the tests.</div>
            <div class="code-stage"><span class="code-tag">PY</span>${lines.map((l, i) => { const b = blanks.indexOf(i); if (b === -1) return AC.esc(AC.noComment(l)); const v = filled[b]; return `${l.match(/^\s*/)[0]}<span class="slot ${v ? "filled" : b === nextSlot ? "next" : ""}" data-slot="${b}">${v ? AC.esc(v.txt) : "line " + (b + 1)}</span>`; }).join("\n")}</div>
            <div id="b-out">${out}</div>`,
          footClass: "tray-foot",
          foot: `<div class="tray col">${chips.map((c) => `<button class="tok ${filled.some((f) => f && f.id === c.id) ? "used" : ""}" data-chip="${c.id}">${AC.esc(c.txt)}</button>`).join("")}</div>
            <div class="foot-row"><button class="btn" id="b-hint" ${nextSlot === -1 ? "disabled" : ""}>Hint · 5 ${AC.ico("gem", 16)}</button><button class="btn primary grow" id="b-run" ${nextSlot === -1 && !busy ? "" : "disabled"}>${busy ? "Running…" : "Run tests"}</button></div>`
        }));
        host.querySelectorAll("[data-chip]").forEach((b) => (b.onclick = () => { const i = filled.indexOf(null); if (i === -1) return; AC.Audio.click(); filled[i] = chips.find((c) => c.id === +b.dataset.chip); out = ""; paint(); }));
        host.querySelectorAll("[data-slot]").forEach((b) => (b.onclick = () => { if (filled[+b.dataset.slot]) { AC.Audio.click(); filled[+b.dataset.slot] = null; out = ""; paint(); } }));
        host.querySelector("#b-hint").onclick = () => {
          const i = filled.indexOf(null); if (i === -1) return;
          if (S().gems < 5) return AC.toast("Not enough gems");
          S().gems -= 5; AC.State.save(); mistakes++;
          filled.forEach((f, j) => { if (f && f.txt === expected[i]) filled[j] = null; });
          filled[i] = chips.find((c) => c.txt === expected[i] && !filled.includes(c)); paint();
        };
        host.querySelector("#b-run").onclick = run;
      };
      const pass = (html) => { AC.Audio.upgrade(); AC.UI.feedback(host, { right: true, title: "All tests pass", html, onNext: next }); };
      const fail = (html) => { mistakes++; AC.Audio.wrong(); AC.UI.feedback(host, { right: false, title: "Tests failed", html, cta: "Fix it", onNext: () => { expected.forEach((e, i) => { if (filled[i] && filled[i].txt !== e) filled[i] = null; }); out = ""; paint(); } }); };
      const run = async () => {
        const exact = filled.every((f, i) => f.txt === expected[i]);
        busy = true; out = `<div class="note small">${window.Py && window.Py.state === "ready" ? "Running the tests…" : "Starting Python (first run takes a few seconds)…"}</div>`; paint();
        let res = null, err = "";
        try { res = await window.Py.tests(src(), p.spec, 20000); } catch (e) { err = String(e && e.message || e); }
        busy = false; out = ""; paint();
        if (!res) return exact ? pass(`<div class="small">Python could not start here, so the lines were checked against the reference solution instead.</div>`) : fail(`<div class="small">Python could not start (${AC.esc(AC.clip(err, 90))}). Compared with the reference instead: at least one line is in the wrong slot.</div>`);
        const rs = res.results || [];
        if (res.error) return fail(`<pre>${AC.esc(AC.clip(res.error, 300))}</pre>`);
        const bad = rs.find((r) => !r.ok);
        if (bad) return fail(`<div class="small">${rs.filter((r) => r.ok).length} of ${rs.length} tests passed. First failure:</div><pre>${AC.esc(p.spec.fn)}(${AC.esc(AC.clip(bad.args, 80))})\nexpected ${AC.esc(AC.clip(bad.expect || "", 60))}\ngot      ${AC.esc(AC.clip(bad.error || bad.got || "", 120))}</pre>`);
        pass(`<div class="small">${rs.length} of ${rs.length} real tests passed.</div><pre>${rs.slice(0, 3).map((r) => `${AC.clip(r.args, 40)} → ${AC.clip(r.got, 30)}`).map(AC.esc).join("\n")}</pre>`);
      };
      paint();
    };
    go();
  }

  /* ---------- boss exam ---------- */
  function playBoss(host, n, back) {
    const w = n.world, pool = AC.shuffle(worldPool(w).filter((q) => q.options && q.options.length >= 3)).slice(0, 10);
    const need = Math.min(7, Math.max(3, Math.ceil(pool.length * 0.7))); let at = 0, hits = 0, hearts = 3;
    const img = `game/img/boss${(w.idx % 5) + 1}.svg`;
    const end = (won) => {
      if (won) {
        const state = S(); state.bosses = state.bosses || {}; const first = !state.bosses[w.id]; state.bosses[w.id] = true;
        state.stars = state.stars || {}; state.stars[n.id] = Math.max(state.stars[n.id] || 0, hearts);
        state.daily.duels += 1; const lv = AC.State.addRewards({ xp: first ? 150 : 50, gems: first ? 10 : 0 }); AC.Audio.victory();
        const nx = w.track.worlds[w.idx + 1];
        return AC.UI.celebrate(host, { title: "Boss beaten", sub: nx ? `${nx.title} is unlocked` : `${w.track.name} track complete`, rewards: [{ label: "Hearts left", value: "♥".repeat(hearts) }, { label: "XP earned", value: first ? "+150" : "+50" }].concat(first ? [{ label: "Gems", value: "+10" }] : [], lv ? [{ label: "New level", value: String(state.level) }] : []), onDone: back });
      }
      AC.UI.celebrate(host, { img, title: "Not yet", sub: `You got ${hits} of the ${need} needed. Missed questions are in Review.`, cta: "Back to the world", onDone: back });
    };
    const go = () => {
      if (hits >= need) return end(true);
      if (hearts <= 0 || at >= pool.length) return end(false);
      const q = pool[at];
      ask(host, Object.assign({}, q, { eyebrow: `Boss · ${"♥".repeat(hearts)}${"♡".repeat(3 - hearts)} · ${hits}/${need}` }), { progress: hits / need, onExit: back }, (r) => { if (r) hits++; else hearts--; at++; go(); });
    };
    AC.UI.frame(host, { onExit: back, body: `<div class="celebrate"><img src="${img}" alt=""><div class="display">${AC.esc(w.title)}</div><div class="muted">Answer ${need} questions from this world correctly. You have 3 hearts.</div></div>`, foot: `<button class="btn primary block" id="b-go">Start exam</button>` });
    host.querySelector("#b-go").onclick = () => { AC.Audio.click(); go(); };
  }

  /* ---------- daily mix: questions from everything already finished, weak spots first ---------- */
  function dailyMix(host, back) {
    const doneNodes = TRACKS.flatMap((t) => t.worlds.flatMap((w) => w.nodes.filter(isDone)));
    let pool = [];
    AC.shuffle(doneNodes).slice(0, 6).forEach((n) => { pool = pool.concat(AC.shuffle(worldPool({ nodes: [n] })).slice(0, 2)); });
    const weak = (S().weakSpots || []).filter((w) => w.options).slice(0, 4).map((w) => ({ id: w.id, title: w.title, eyebrow: "You missed this", promptHtml: AC.inline(w.prompt), options: w.options, ok: w.ok, why: w.why, weak: true }));
    const qs = weak.concat(AC.shuffle(pool.filter((q) => q.options))).slice(0, 8);
    if (qs.length < 3) { AC.toast("Finish a lesson first"); return back(); }
    let at = 0, hits = 0;
    const go = () => {
      if (at >= qs.length) {
        const st = S(), first = st.daily.claimed.mix !== true; st.daily.claimed.mix = true; st.daily.reviews += 3;
        AC.State.addRewards({ xp: first ? 40 + hits * 5 : 10 }); AC.Audio.victory();
        return AC.UI.celebrate(host, { title: "Daily mix done", sub: `${hits} of ${qs.length} correct`, rewards: [{ label: "XP earned", value: "+" + (first ? 40 + hits * 5 : 10) }], onDone: back });
      }
      const q = qs[at];
      ask(host, q, { progress: at / qs.length, count: `${at + 1}/${qs.length}`, onExit: back }, (r) => { if (r) { hits++; if (q.weak) AC.State.clearWeakSpot(q.id); } at++; go(); });
    };
    go();
  }

  /* ---------- launch + map ---------- */
  function launch(host, n) {
    const back = () => { AC.UI.leave(); renderLearn(host); };
    AC.Audio.click();
    if (n.type === "chapter") return playChapter(host, n, back);
    if (n.type === "why") return playWhy(host, n, back);
    if (n.type === "solve") return playSolve(host, n, back);
    if (n.type === "boss") return playBoss(host, n, back);
    if (n.type === "lesson") return AC.Campaign.launchLessonQuest(host, n.ref);
    if (n.type === "pattern") return AC.Campaign.launchPatternQuest(host, n.ref);
    if (n.type === "sql") return AC.Campaign.launchSqlQuest(host, n.ref);
  }

  const ICON = { chapter: "play", lesson: "learn", solve: "code", pattern: "target", sql: "sql", why: "why", boss: "shield" };
  let trackId = null, openWorld = null;
  const starStr = (k) => `<span class="stars">${"★".repeat(k)}<i>${"★".repeat(3 - k)}</i></span>`;

  function renderLearn(host) {
    const st = S();
    trackId = trackId || st.track || "py";
    const track = TRACKS.find((t) => t.id === trackId) || TRACKS[0];
    const nx = nextNode(track);
    if (!openWorld || openWorld.track !== track) openWorld = nx ? nx.world : track.worlds[0];
    const total = track.worlds.reduce((a, w) => a + w.nodes.length + 1, 0), done = track.worlds.reduce((a, w) => a + worldDone(w) + (isDone(w.boss) ? 1 : 0), 0);
    host.innerHTML = `<div class="screen-pad">
      ${nx ? `<div class="next-card">
        <img src="game/img/guide.svg" alt="" width="56" height="56">
        <div class="grow">
          <div class="eyebrow">Up next · ${AC.esc(nx.world.title)}</div>
          <div class="item-title mt-4">${AC.esc(nx.title)}</div>
          <div class="small muted">${AC.esc(nx.sub)}</div>
          <button class="btn primary block mt-12" id="next-go">${done ? "Continue" : "Start"}</button>
        </div>
      </div>` : `<div class="next-card"><img src="game/img/guide.svg" alt="" width="56" height="56"><div class="grow"><div class="item-title">${AC.esc(track.name)} track complete</div><div class="small muted">Replay any node for 3 stars, or pick another track.</div></div></div>`}
      ${Object.keys(st.stars || {}).length ? `<button class="item" id="mix-go"><span class="node">${AC.ico("review", 16)}</span><span class="grow"><span class="item-title">Daily mix</span><span class="item-sub">${st.daily.claimed.mix ? "Done today · play again" : "8 questions from what you have finished · +40 XP"}</span></span>${st.daily.claimed.mix ? AC.ico("check", 16) : ""}</button>` : ""}
      <div class="seg">${TRACKS.map((t) => `<button class="${t === track ? "active" : ""}" data-track="${t.id}">${AC.esc(t.name)}</button>`).join("")}</div>
      <div class="row between small muted"><span>${track.worlds.length} worlds</span><span class="num">${done}/${total} done</span></div>
      ${track.worlds.map((w) => {
        const open = worldOpen(w), d = worldDone(w), beaten = isDone(w.boss), exp = w === openWorld;
        return `<section class="world ${open ? "" : "locked"} ${exp ? "open" : ""}">
          <button class="world-head" data-world="${AC.esc(w.id)}">
            <span class="node ${beaten ? "ok" : ""}">${beaten ? AC.ico("check", 16) : open ? w.idx + 1 : AC.ico("lock", 16)}</span>
            <span class="grow"><span class="item-title">${AC.esc(w.title)}</span><span class="item-sub">${open ? `${d}/${w.nodes.length} lessons${beaten ? " · boss beaten" : ""}` : `Beat the ${AC.esc(w.track.worlds[w.idx - 1].title)} boss to unlock`}</span></span>
            <span class="bar mini"><i style="width:${Math.round(d / Math.max(1, w.nodes.length) * 100)}%"></i></span>
          </button>
          ${exp ? `<div class="stack">${w.nodes.concat(w.boss).map((n, i) => {
            const isBoss = n.type === "boss", ok = isBoss ? open : nodeOpen(n, i), dn = isDone(n);
            return `<button class="item ${dn ? "done" : ""} ${nx === n ? "current" : ""} ${isBoss ? "boss-item" : ""}" data-node="${AC.esc(n.id)}" ${ok ? "" : "disabled"}>
              <span class="node">${ok ? AC.ico(ICON[n.type], 16) : AC.ico("lock", 16)}</span>
              <span class="grow"><span class="item-title">${AC.esc(n.title)}</span><span class="item-sub">${AC.esc(isBoss && !dn && d < w.nodes.length ? "Take it now to skip ahead" : n.sub)}</span></span>
              ${dn ? starStr(stars(n)) : ""}
            </button>`; }).join("")}</div>` : ""}
        </section>`; }).join("")}
    </div>`;
    const mix = host.querySelector("#mix-go"); if (mix) mix.onclick = () => { AC.Audio.click(); dailyMix(host, () => { AC.UI.leave(); renderLearn(host); }); };
    const go = host.querySelector("#next-go"); if (go) go.onclick = () => launch(host, nx);
    host.querySelectorAll("[data-track]").forEach((b) => (b.onclick = () => { AC.Audio.click(); trackId = b.dataset.track; st.track = trackId; AC.State.save(); openWorld = null; renderLearn(host); }));
    host.querySelectorAll("[data-world]").forEach((b) => (b.onclick = () => { const w = track.worlds.find((x) => x.id === b.dataset.world); if (!worldOpen(w)) return AC.toast(`Beat the ${w.track.worlds[w.idx - 1].title} boss first`); AC.Audio.click(); openWorld = openWorld === w ? { track } : w; renderLearn(host); }));
    host.querySelectorAll("[data-node]").forEach((b) => (b.onclick = () => { const n = openWorld.nodes.concat(openWorld.boss).find((x) => x.id === b.dataset.node); launch(host, n); }));
    const cur = host.querySelector(".world.open"); if (cur && openWorld.idx > 0) cur.scrollIntoView({ block: "start" });
  }

  AC.World = { TRACKS, dailyMix, renderLearn, launch, nextNode, isDone, worldPool, chapterPlan, playSolve, stats: () => ({ worlds: TRACKS.reduce((a, t) => a + t.worlds.length, 0), nodes: TRACKS.reduce((a, t) => a + t.worlds.reduce((b, w) => b + w.nodes.length + 1, 0), 0) }) };
  AC.Campaign.renderLearn = renderLearn;
})();
