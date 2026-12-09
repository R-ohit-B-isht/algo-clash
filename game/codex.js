/* Algo Clash: Complete Gamified Codex covering 100% of Unfreeze DSA Study Desk */
(function () {
  const AC = (window.AC = window.AC || {});
  const DSA = window.DSA || {};

  const mdToHtml = AC.md;

  function rewardToast(res, label) {
    if (!res) return;
    AC.Audio.upgrade();
    AC.toast(`${label} done · +${res.xp || 40} XP`);
    AC.updateHud();
  }

  function renderCodex(host, subView, opts = {}) {
    if (subView) return renderSubView(host, subView, opts);
    const S = AC.State.get();
    const tiles = [
      { id: "problems", ico: "code", name: "Problems", cnt: `${Object.keys(S.doneProblems).length} / ${(DSA.PROBLEMS || []).length}` },
      { id: "lessons", ico: "learn", name: "Foundations", cnt: `${Object.keys(S.doneLessons).length} / ${(DSA.LESSONS || []).length} lessons` },
      { id: "guide", ico: "course", name: "Visual course", cnt: `${Object.keys(S.doneGuide).length} / ${(DSA.GUIDE || []).length} chapters` },
      { id: "topics", ico: "topics", name: "Topics", cnt: `${Object.keys(S.doneTopics).length} / ${(DSA.TOPICS || []).length} pages` },
      { id: "why", ico: "why", name: "Why ladders", cnt: `${Object.keys(S.doneWhy).length} / ${(DSA.WHY || []).length} ladders` },
      { id: "patterns", ico: "target", name: "Patterns", cnt: `${(DSA.PATTERN_MAP || []).length} patterns` },
      { id: "sql", ico: "sql", name: "SQL", cnt: `${Object.keys(S.doneSql).length} / ${(DSA.SQL_EX || []).length} queries` },
      { id: "cards", ico: "cards", name: "Flashcards", cnt: `${Object.keys(DSA.CARDS_X || {}).length} decks` },
      { id: "lab", ico: "design", name: "System design", cnt: `6 labs · 80 chapters · 10 prompts` },
      { id: "interview", ico: "mic", name: "Interview", cnt: `Mock interview · ${(DSA.BQ || []).length} stories` },
      { id: "viz", ico: "viz", name: "Visualizer", cnt: "Sorting" },
      { id: "plan", ico: "plan", name: "12-week plan", cnt: `${(DSA.WEEKS || []).length} weeks` }
    ];

    host.innerHTML = `<div class="screen-pad">
      <div class="stack">
        <h1 class="display">Library</h1>
        <div class="muted">Everything from the study desk, searchable.</div>
      </div>
      <div class="codex-grid">
        ${tiles.map((t) => `<button class="codex-tile" data-sub="${t.id}">
          <span class="ct-ico">${AC.ico(t.ico, 24)}</span>
          <span class="ct-name">${t.name}</span>
          <span class="ct-cnt">${t.cnt}</span>
        </button>`).join("")}
      </div>
    </div>`;

    host.querySelectorAll("[data-sub]").forEach((btn) => {
      btn.onclick = () => { AC.Audio.click(); renderSubView(host, btn.dataset.sub, {}); };
    });
  }

  function backHeader(title, badge = "") {
    return `<div class="row">
      <button class="icon-btn" id="cx-back" aria-label="Back to library">${AC.ico("back", 24)}</button>
      <h1 class="title grow ellipsis">${title}</h1>
      ${badge ? `<span class="small faint num">${badge}</span>` : ""}
    </div>`;
  }

  function wireBack(host) {
    const b = host.querySelector("#cx-back");
    if (b) b.onclick = () => { AC.Audio.click(); renderCodex(host); };
  }

  function renderSubView(host, view, opts) {
    if (view === "problems") return viewProblems(host, opts);
    if (view === "lessons") return viewLessons(host);
    if (view === "guide") return viewGuide(host);
    if (view === "topics") return viewTopics(host);
    if (view === "why") return viewWhy(host);
    if (view === "patterns") return viewPatterns(host);
    if (view === "sql") return viewSql(host);
    if (view === "cards") return viewCards(host);
    if (view === "lab") return viewLab(host);
    if (view === "interview") return viewInterview(host);
    if (view === "viz") return viewViz(host);
    if (view === "plan") return viewPlan(host);
    renderCodex(host);
  }

  // 1. PROBLEMS (all 935 + live Pyodide runner + data/sol walkthroughs)
  function viewProblems(host, opts = {}) {
    const S = AC.State.get();
    let q = "", diff = "All", pat = opts.pattern || "All", coreOnly = false, limit = 60;
    const patterns = ["All", ...new Set((DSA.PROBLEMS || []).map((p) => p.pattern))];

    function draw() {
      const list = (DSA.PROBLEMS || []).filter((p) => {
        if (diff !== "All" && p.diff !== diff) return false;
        if (pat !== "All" && p.pattern !== pat) return false;
        if (coreOnly && !p.core) return false;
        if (q && !(p.title + " " + p.pattern + " " + (p.id || "")).toLowerCase().includes(q.toLowerCase())) return false;
        return true;
      });
      host.innerHTML = `<div class="screen-pad">
        ${backHeader("Problems", list.length + " found")}
        <input class="search-input" id="p-q" placeholder="Search 935 problems…" value="${AC.esc(q)}">
        <div class="chip-row">
          ${["All", "Easy", "Medium", "Hard"].map((d) => `<button class="${diff === d ? "active" : ""}" data-d="${d}">${d}</button>`).join("")}
          <button class="${coreOnly ? "active" : ""}" id="p-core">Core</button>
        </div>
        <div class="chip-row">
          ${patterns.map((p) => `<button class="${pat === p ? "active" : ""}" data-p="${AC.esc(p)}">${AC.esc(p)}</button>`).join("")}
        </div>
        <div class="list">
          ${list.slice(0, limit).map((p) => {
            const done = !!S.doneProblems[p.id];
            return `<button class="list-item" data-pid="${AC.esc(p.id)}">
              <div class="grow">
                <div class="li-title">${done ? `<span class="diff-Easy">✓</span> ` : ""}${AC.esc(p.title)}</div>
                <div class="li-sub">${AC.esc(p.pattern)} · <span class="diff-${p.diff}">${p.diff}</span>${p.core ? " · Core" : ""}</div>
              </div>
              <span class="chev">${AC.ico("chev", 16)}</span>
            </button>`;
          }).join("")}
          ${list.length > limit ? `<button class="btn sm block" id="p-more">Show more (${list.length - limit} left)</button>` : ""}
        </div>
      </div>`;
      wireBack(host);
      host.querySelector("#p-q").oninput = (e) => { q = e.target.value; draw(); };
      host.querySelector("#p-core").onclick = () => { coreOnly = !coreOnly; draw(); };
      host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { diff = b.dataset.d; draw(); }));
      host.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { pat = b.dataset.p; draw(); }));
      const more = host.querySelector("#p-more");
      if (more) more.onclick = () => { limit += 80; draw(); };
      host.querySelectorAll("[data-pid]").forEach((b) => {
        b.onclick = () => {
          const p = DSA.PROBLEMS.find((x) => x.id === b.dataset.pid);
          if (p) openProblemModal(p, () => draw());
        };
      });
    }
    draw();
  }

  function openProblemModal(p, onSolved) {
    AC.Audio.click();
    const host = document.getElementById("screen-host");
    const tests = (p.spec && p.spec.tests) || [];
    const related = (DSA.PROBLEMS || []).filter((x) => x.pattern === p.pattern && x.id !== p.id && x.diff === p.diff).slice(0, 4);
    AC.openModal(`<div class="stack-lg">
      <div class="modal-hdr">
        <div class="grow">
          <div class="title">${AC.esc(p.title)}</div>
          <div class="small faint">${AC.esc(p.pattern)} · <span class="diff-${p.diff}">${p.diff}</span>${p.core ? " · Core" : ""}${(p.co || []).length ? " · " + p.co.slice(0, 4).map(AC.esc).join(", ") : ""}</div>
        </div>
        <button class="modal-close" id="m-x"></button>
      </div>
      <button class="btn primary block" id="py-guided">${AC.State.get().doneProblems[p.id] ? "Solve again, guided" : "Solve it, guided"}</button>
      <button class="btn block nx-offer" id="py-next">${AC.ico("mic", 18)} What the interviewer asks next${AC.Next.depthOf("solve:" + p.id) ? ` <span class="num">${AC.Next.depthOf("solve:" + p.id).best}/${AC.Next.depthOf("solve:" + p.id).of} held</span>` : ""}</button>
      <div class="study-body">${mdToHtml(p.text || "")}</div>
      ${tests.length ? `<div class="stack"><div class="sec-label">Tests it must pass</div>${tests.slice(0, 4).map((t) => `<div class="kv mono small"><span>${AC.esc(p.spec.fn)}(${AC.esc(AC.clip(t.args, 60))})</span><b>${AC.esc(AC.clip(t.expect, 40))}</b></div>`).join("")}</div>` : ""}
      ${p.judge_note ? `<div class="note small">${AC.inline(p.judge_note)}</div>` : ""}
      ${p.hints && p.hints.length ? `<details class="card track"><summary><span class="item-title grow">Hints</span><span class="small faint">${p.hints.length}</span></summary><div class="mt-12 study-body"><ol>${p.hints.map((h) => `<li>${AC.inline(Array.isArray(h) ? h.join(": ") : h)}</li>`).join("")}</ol></div></details>` : ""}
      <details class="card track" id="sol-d"><summary><span class="item-title grow">Approaches, from slow to fast</span><span class="chev">${AC.ico("chev", 16)}</span></summary><div class="study-body mt-12" id="sol-box">Loading…</div></details>
      <details class="card track"><summary><span class="item-title grow">Write it yourself</span><span class="small faint">runs the real tests</span></summary>
        <div class="stack mt-12">
          <textarea class="code-editor" id="py-code" spellcheck="false" autocapitalize="off" autocomplete="off">${AC.esc(p.starter || "")}</textarea>
          <button class="btn block" id="py-run">Run the tests</button>
          <div class="code-out" id="py-out" hidden></div>
        </div>
      </details>
      ${related.length ? `<div class="stack"><div class="sec-label">Similar problems</div>${related.map((x) => `<button class="kv" data-rel="${AC.esc(x.id)}"><span>${AC.esc(x.title)}</span><span class="diff-${x.diff}">${x.diff}</span></button>`).join("")}</div>` : ""}
    </div>`, (m) => {
      m.querySelector("#m-x").onclick = AC.closeModal;
      m.querySelector("#py-next").onclick = () => { AC.closeModal(); const n = AC.World.solveNode(p); AC.Next.itemsFor(n).then((items) => AC.Next.run(host, { items, key: n.id, title: p.title, back: () => { AC.UI.leave(); AC.updateHud(); if (onSolved) onSolved(); } })); };
      m.querySelector("#py-guided").onclick = () => { AC.closeModal(); AC.World.playSolve(host, AC.World.solveNode(p), () => { AC.UI.leave(); AC.updateHud(); if (onSolved) onSolved(); }); };
      m.querySelectorAll("[data-rel]").forEach((b) => (b.onclick = () => { AC.closeModal(); openProblemModal(DSA.PROBLEMS.find((x) => x.id === b.dataset.rel), onSolved); }));
      const out = m.querySelector("#py-out");
      m.querySelector("#py-run").onclick = async () => {
        out.hidden = false; out.textContent = "Starting Python (first run takes a few seconds)…";
        try {
          const res = await window.Py.tests(m.querySelector("#py-code").value, p.spec, 20000), rs = res.results || [];
          if (res.error) { out.textContent = res.error; return; }
          const okN = rs.filter((r) => r.ok).length;
          out.textContent = `${okN} of ${rs.length} tests passed\n` + rs.map((r) => `${r.ok ? "PASS" : "FAIL"}  ${p.spec.fn}(${AC.clip(r.args, 50)})${r.ok ? "" : `\n      expected ${AC.clip(r.expect || "", 50)}\n      got      ${AC.clip(r.error || r.got || "", 90)}`}`).join("\n");
          if (rs.length && okN === rs.length && !AC.State.get().doneProblems[p.id]) { rewardToast(AC.State.markStudyDone("problem", p.id), p.title); AC.updateHud(); if (onSolved) onSolved(); }
        } catch (e) { out.textContent = "Python could not start: " + (e && e.message || e); }
      };
      let loaded = false;
      m.querySelector("#sol-d").ontoggle = async () => {
        if (loaded) return; loaded = true;
        const box = m.querySelector("#sol-box");
        try {
          const data = await (await fetch(`data/sol/${encodeURIComponent(p.id)}.json`)).json();
          box.innerHTML = data.map((a, i) => `<h3>${i + 1}. ${AC.esc(a.name || "Approach")}</h3>${mdToHtml(a.intuition || "")}${a.algorithm && a.algorithm.trim() ? `<h4>Algorithm</h4>${mdToHtml(a.algorithm)}` : ""}${a.code ? `<pre data-tr="1"><code>${AC.esc(a.code)}</code></pre>${a.code.includes("def " + p.spec.fn + "(") && p.spec.kind !== "ops" ? `<button class="btn sm block run-btn" data-watch="${i}">${AC.ico("play", 16)} Watch it run</button><div data-wbox="${i}"></div>` : ""}` : ""}${a.complexity ? `<div class="g-note key"><b>Cost</b>${mdToHtml(a.complexity)}</div>` : ""}`).join("") + `<h3>Compare the costs</h3><div id="sol-gw"></div>` || "No walkthrough for this problem.";
          const t = AC.Trace.pickTest(p.spec);
          box.querySelectorAll("[data-watch]").forEach((b) => (b.onclick = () => { const w = box.querySelector(`[data-wbox="${b.dataset.watch}"]`); if (w.innerHTML) { w.innerHTML = ""; return; } AC.Trace.mount(w, { code: data[+b.dataset.watch].code, spec: Object.assign({}, p.spec, { args: t.args }), label: `${p.spec.fn}(${t.args})` }); }));
          AC.Trace.growth(box.querySelector("#sol-gw"), data.map((a) => ({ name: a.name, o: (/Time complexity:\s*`([^`]+)`/i.exec(a.complexity || "") || [])[1] })).filter((r) => r.o));
        } catch (e) { box.textContent = "No walkthrough for this problem."; }
      };
    });
  }

  // 2. FOUNDATIONS (27 Lessons)
  function viewLessons(host) {
    const S = AC.State.get();
    host.innerHTML = `<div class="screen-pad">
      ${backHeader("Foundations", `${Object.keys(S.doneLessons).length}/${(DSA.LESSONS || []).length}`)}
      <div class="list">
        ${(DSA.LESSONS || []).map((l, i) => `<button class="list-item" data-lid="${AC.esc(l.id)}">
          <div>
            <div class="li-title">${S.doneLessons[l.id] ? `<span class="diff-Easy">✓</span> ` : ""}${i + 1}. ${AC.esc(l.title)}</div>
            <div class="li-sub">${AC.esc(l.unit || "")} · ~${l.min || 10} min</div>
          </div>
          <span class="chev">${AC.ico("chev", 16)}</span>
        </button>`).join("")}
      </div>
    </div>`;
    wireBack(host);
    host.querySelectorAll("[data-lid]").forEach((b) => {
      b.onclick = () => AC.World.open(host, "lesson:" + b.dataset.lid, () => viewLessons(host));
    });
  }

  // 3. VISUAL COURSE (256 Guide Chapters)
  function viewGuide(host) {
    const S = AC.State.get();
    let course = "all", q = "";
    function draw() {
      const list = (DSA.GUIDE || []).filter((g) => {
        if (course !== "all" && g.course !== course) return false;
        if (q && !(g.title + " " + g.group).toLowerCase().includes(q.toLowerCase())) return false;
        return true;
      });
      host.innerHTML = `<div class="screen-pad">
        ${backHeader("Visual course", list.length + " chapters")}
        <input class="search-input" id="g-q" placeholder="Search 256 visual chapters…" value="${AC.esc(q)}">
        <div class="chip-row">
          ${[["all", "All (256)"], ["algo", "DSA"], ["sd", "System Design"], ["math", "Math"]].map(([k, lbl]) => `<button class="${course === k ? "active" : ""}" data-c="${k}">${lbl}</button>`).join("")}
        </div>
        <div class="list">
          ${list.map((g) => `<button class="list-item" data-gid="${AC.esc(g.id)}">
            <div>
              <div class="li-title">${S.doneGuide[g.id] ? `<span class="diff-Easy">✓</span> ` : ""}${AC.esc(g.title)}</div>
              <div class="li-sub">${AC.esc(g.group || "")} · ${(g.steps || []).length} steps</div>
            </div>
            <span class="chev">${AC.ico("chev", 16)}</span>
          </button>`).join("")}
        </div>
      </div>`;
      wireBack(host);
      host.querySelector("#g-q").oninput = (e) => { q = e.target.value; draw(); };
      host.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => { course = b.dataset.c; draw(); }));
      host.querySelectorAll("[data-gid]").forEach((b) => {
        b.onclick = () => AC.World.open(host, "chapter:" + b.dataset.gid, draw);
      });
    }
    draw();
  }

  // 4. TOPIC LIBRARY (144 Pages / 21 Groups)
  function viewTopics(host) {
    const S = AC.State.get();
    let grp = "All", q = "";
    const groups = ["All", ...new Set((DSA.TOPICS || []).map((t) => t.group))];
    function draw() {
      const list = (DSA.TOPICS || []).filter((t) => {
        if (grp !== "All" && t.group !== grp) return false;
        if (q && !(t.title + " " + t.group).toLowerCase().includes(q.toLowerCase())) return false;
        return true;
      });
      host.innerHTML = `<div class="screen-pad">
        ${backHeader("Topics", list.length + " pages")}
        <input class="search-input" id="t-q" placeholder="Search 144 topics (OS, DBMS, Graphs, DP, Net…)" value="${AC.esc(q)}">
        <div class="chip-row">
          ${groups.map((g) => `<button class="${grp === g ? "active" : ""}" data-g="${AC.esc(g)}">${AC.esc(g)}</button>`).join("")}
        </div>
        <div class="list">
          ${list.map((t) => `<button class="list-item" data-tid="${AC.esc(t.id)}">
            <div>
              <div class="li-title">${S.doneTopics[t.id] ? `<span class="diff-Easy">✓</span> ` : ""}${AC.esc(t.title)}</div>
              <div class="li-sub">${AC.esc(t.group)} ${t.cost ? "· " + AC.esc(t.cost) : ""}</div>
            </div>
            <span class="chev">${AC.ico("chev", 16)}</span>
          </button>`).join("")}
        </div>
      </div>`;
      wireBack(host);
      host.querySelector("#t-q").oninput = (e) => { q = e.target.value; draw(); };
      host.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { grp = b.dataset.g; draw(); }));
      host.querySelectorAll("[data-tid]").forEach((b) => {
        b.onclick = () => {
          const t = DSA.TOPICS.find((x) => x.id === b.dataset.tid);
          AC.openModal(`<div class="stack-lg">
            <div class="modal-hdr">
              <div>
                <div class="title">${AC.esc(t.title)}</div>
                <div class="small faint">${AC.esc(t.group)} · ${AC.esc(t.cost || "")}</div>
              </div>
              <button class="modal-close" id="m-x"></button>
            </div>
            <button class="btn primary block" id="t-done">Study it with questions</button>
            <div class="study-body">${mdToHtml(t.body)}</div>
          </div>`, (m) => {
            m.querySelector("#m-x").onclick = AC.closeModal;
            m.querySelector("#t-done").onclick = () => { AC.closeModal(); AC.World.playReader(host, AC.World.topicNode(t), () => { AC.UI.leave(); AC.updateHud(); draw(); }); };
          });
        };
      });
    }
    draw();
  }

  // 5. WHY LADDERS (62 Ladders / 9 Groups)
  function viewWhy(host) {
    const S = AC.State.get();
    let grp = "All";
    const groups = ["All", ...new Set((DSA.WHY || []).map((w) => w.group))];
    function draw() {
      const list = (DSA.WHY || []).filter((w) => grp === "All" || w.group === grp);
      host.innerHTML = `<div class="screen-pad">
        ${backHeader("Why ladders", list.length + " ladders")}
        <div class="chip-row">${groups.map((g) => `<button class="${grp === g ? "active" : ""}" data-g="${AC.esc(g)}">${AC.esc(g)}</button>`).join("")}</div>
        <div class="list">
          ${list.map((w) => `<button class="list-item" data-wid="${AC.esc(w.id)}">
            <div>
              <div class="li-title">${S.doneWhy[w.id] ? `<span class="diff-Easy">✓</span> ` : ""}${AC.inline(w.title)}</div>
              <div class="li-sub">${AC.esc(w.group)} · ${w.rungs.length} rungs</div>
            </div>
            <span class="chev">${AC.ico("chev", 16)}</span>
          </button>`).join("")}
        </div>
      </div>`;
      wireBack(host);
      host.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { grp = b.dataset.g; draw(); }));
      host.querySelectorAll("[data-wid]").forEach((b) => {
        b.onclick = () => {
          const w = DSA.WHY.find((x) => x.id === b.dataset.wid);
          let shown = 1;
          function drawLadder() {
            AC.openModal(`<div class="stack-lg">
              <div class="modal-hdr">
                <div class="title">${AC.esc(w.title)}</div>
                <button class="modal-close" id="m-x"></button>
              </div>
              ${w.rungs.slice(0, shown).map((r, i) => `<div class="card">
                <div class="strong">${AC.inline(r.q)}</div>
                <div class="mt-8 study-body">${mdToHtml(r.a)}</div>
              </div>`).join("")}
              ${shown < w.rungs.length
                ? `<button class="btn block" id="w-more">Ask why again (${shown + 1}/${w.rungs.length})</button>`
                : `<button class="btn primary block" id="w-done">Finish</button>`}
            </div>`, (m) => {
              m.querySelector("#m-x").onclick = AC.closeModal;
              const more = m.querySelector("#w-more");
              if (more) more.onclick = () => { AC.Audio.click(); shown++; drawLadder(); };
              const done = m.querySelector("#w-done");
              if (done) done.onclick = () => { rewardToast(AC.State.markStudyDone("why", w.id), w.title); AC.closeModal(); draw(); };
            });
          }
          drawLadder();
        };
      });
    }
    draw();
  }

  // 6. PATTERNS, PICKER & BIG-O REFERENCE
  function viewPatterns(host) {
    let tab = "map";
    function draw() {
      let body = "";
      if (tab === "map") {
        body = (DSA.PATTERN_MAP || []).map((p) => `<div class="card" data-pat="${AC.esc(p.id)}">
          <div class="row between">
            <b class="strong">${AC.esc(p.short || p.id)}</b>
            <span class="pill-badge">${AC.esc(p.cost)}</span>
          </div>
          <div class="small faint">Clue: ${AC.esc(p.clue)}</div>
          <div class="small muted mt-8">${AC.esc(p.idea)}</div>
          <button class="btn sm block mt-12" data-go="${AC.esc(p.id)}">Learn it: spot, build, cost</button>
        </div>`).join("");
      } else if (tab === "picker") {
        body = (DSA.PICKER || []).map((q, i) => `<div class="card">
          <div class="strong">${i + 1}. ${AC.esc(q.q)}</div>
          <div class="stack mt-8">
            ${(q.a || []).map((opt) => `<div class="note small">
              <b class="faint">${AC.esc(opt[0])}</b> → <b>${AC.esc(opt[1])}</b>: ${AC.esc(opt[2])}
            </div>`).join("")}
          </div>
        </div>`).join("");
      } else {
        body = `<div class="card">
          <div class="mb-8 section-title">Big-O Growth Rates</div>
          ${(DSA.GROWTH || []).map((g) => `<div class="kv">
            <b class="strong">${AC.esc(g[0])}</b><span class="muted">${AC.esc(g[1] || "")} · ${AC.esc(g[2] || "")}</span>
          </div>`).join("")}
        </div>
        <div class="card">
          <div class="mb-8 section-title">Sorting Algorithms</div>
          ${(DSA.SORT_TABLE || []).map((s) => `<div class="kv">
            <b>${AC.esc(s[0])}</b><span class="faint">Avg ${AC.esc(s[2])} · Space ${AC.esc(s[4])}</span>
          </div>`).join("")}
        </div>`;
      }
      host.innerHTML = `<div class="screen-pad">
        ${backHeader("Patterns", "18 Patterns")}
        <div class="chip-row">
          <button class="${tab === "map" ? "active" : ""}" data-t="map">Patterns</button>
          <button class="${tab === "picker" ? "active" : ""}" data-t="picker">Picker</button>
          <button class="${tab === "ref" ? "active" : ""}" data-t="ref">Big-O</button>
        </div>
        ${body}
      </div>`;
      wireBack(host);
      host.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { tab = b.dataset.t; draw(); }));
      host.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => AC.World.open(host, "pattern:" + b.dataset.go, draw)));
    }
    draw();
  }

  // 7. SQL FOUNDRY (51 Challenges)
  function viewSql(host) {
    const S = AC.State.get();
    host.innerHTML = `<div class="screen-pad">
      ${backHeader("SQL", `${Object.keys(S.doneSql).length}/${(DSA.SQL_EX || []).length}`)}
      <div class="list">
        ${(DSA.SQL_EX || []).map((s) => `<button class="list-item" data-sid="${AC.esc(s.id)}">
          <div>
            <div class="li-title">${S.doneSql[s.id] ? `<span class="diff-Easy">✓</span> ` : ""}${AC.esc(s.title)}</div>
            <div class="li-sub">${AC.esc(s.group)} · ${AC.esc(s.db)}</div>
          </div>
          <span class="chev">${AC.ico("chev", 16)}</span>
        </button>`).join("")}
      </div>
    </div>`;
    wireBack(host);
    host.querySelectorAll("[data-sid]").forEach((b) => {
      b.onclick = () => {
        if (!AC.World.open(host, "sql:" + b.dataset.sid, () => viewSql(host))) openSqlModal(DSA.SQL_EX.find((x) => x.id === b.dataset.sid), () => viewSql(host));
      };
    });
  }

  function openSqlModal(s, onSolved) {
    AC.Audio.click();
    AC.openModal(`<div class="stack-lg">
      <div class="modal-hdr">
        <div>
          <div class="title">${AC.esc(s.title)}</div>
          <div class="small faint">${AC.esc(s.group)} · ${AC.esc(s.db)}</div>
        </div>
        <button class="modal-close" id="m-x"></button>
      </div>
      <div class="study-body">${mdToHtml(s.task)}</div>
      <textarea class="code-editor" id="sql-in" placeholder="SELECT ... FROM ...;"></textarea>
      <div class="action-grid-2">
        <button class="btn sm block" id="sql-hint">Hint</button>
        <button class="btn sm block" id="sql-sol">Solution</button>
      </div>
      <div class="study-body" id="sql-reveal" hidden></div>
      <button class="btn primary block" id="sql-check">Mark as solved</button>
    </div>`, (m) => {
      m.querySelector("#m-x").onclick = AC.closeModal;
      const rev = m.querySelector("#sql-reveal");
      m.querySelector("#sql-hint").onclick = () => { rev.hidden = false; rev.innerHTML = `<div class="card">${AC.esc(s.hint)}</div>`; };
      m.querySelector("#sql-sol").onclick = () => { rev.hidden = false; rev.innerHTML = `<pre><code>${AC.esc(s.sol)}</code></pre><div>${mdToHtml(s.why || "")}</div>`; };
      m.querySelector("#sql-check").onclick = () => {
        const val = m.querySelector("#sql-in").value.trim().toLowerCase();
        if (val && !val.includes("select") && !val.includes("with")) {
          AC.toast("Write a SQL query (or inspect Solution)!");
          return;
        }
        rewardToast(AC.State.markStudyDone("sql", s.id), s.title);
        AC.closeModal();
        if (onSolved) onSolved();
      };
    });
  }

  // 8. FLASHCARDS (7 Decks)
  function viewCards(host) {
    const decks = Object.keys(DSA.CARDS_X || {});
    let curDeck = decks[0], idx = 0, flipped = false;
    function draw() {
      const list = (DSA.CARDS_X && DSA.CARDS_X[curDeck]) || [];
      const [q, a] = list[idx] || ["Done!", ""];
      host.innerHTML = `<div class="screen-pad">
        ${backHeader("Flashcards", `${idx + 1}/${list.length}`)}
        <div class="chip-row">${decks.map((d) => `<button class="${curDeck === d ? "active" : ""}" data-dk="${AC.esc(d)}">${AC.esc(d)}</button>`).join("")}</div>
        <div class="flashcard" id="fc-card">
          <span class="pill-badge ${flipped ? "ok" : ""}">${flipped ? "Answer" : "Tap to flip"}</span>
          <div>${AC.esc(flipped ? a : q)}</div>
        </div>
        <div class="action-grid-2">
          <button class="btn block" id="fc-prev">Previous</button>
          <button class="btn primary block" id="fc-know">Got it</button>
        </div>
      </div>`;
      wireBack(host);
      host.querySelectorAll("[data-dk]").forEach((b) => (b.onclick = () => { curDeck = b.dataset.dk; idx = 0; flipped = false; draw(); }));
      host.querySelector("#fc-card").onclick = () => { AC.Audio.click(); flipped = !flipped; draw(); };
      host.querySelector("#fc-prev").onclick = () => { idx = (idx - 1 + list.length) % list.length; flipped = false; draw(); };
      host.querySelector("#fc-know").onclick = () => {
        rewardToast(AC.State.markStudyDone("card", curDeck + ":" + idx), "Flashcard");
        idx = (idx + 1) % list.length;
        flipped = false;
        draw();
      };
    }
    draw();
  }

  // 9. SYSTEM DESIGN LABS (6) & PROMPTS (10)
  const SD_REL = {
    url: ["url-shortener", "unique-ids", "caching"], feed: ["news-feed", "social-graph", "caching"], chat: ["chat-system", "realtime", "presence"],
    rate: ["rate-limiting", "distributed-counter"], typeahead: ["autocomplete", "inverted-index"], storage: ["file-sync", "files-media"],
    notify: ["notifications", "message-queues", "timeouts-retries"], video: ["video-platform", "cdn", "files-media"], ride: ["proximity-rides", "realtime"], crawler: ["web-crawler", "bloom-filter", "message-queues"]
  };
  const SD_LAB = { url: "url-shortener", rate: "rate-limiter" };
  function viewLab(host) {
    const S = AC.State.get(), W = AC.World, me = () => viewLab(host);
    const sd = (DSA.GUIDE || []).filter((g) => g.course === "sd"), groups = [...new Set(sd.map((g) => g.group))];
    const topics = (DSA.TOPICS || []).filter((t) => t.group === "System design");
    const row = (attr, title, sub, done, ico) => `<button class="item" ${attr}><span class="ico-box">${AC.ico(ico, 20)}</span><span class="grow"><span class="strong" style="display:block">${done ? `<span class="diff-Easy">✓</span> ` : ""}${AC.esc(title)}</span><span class="small faint" style="display:block">${sub}</span></span>${AC.ico("chev", 16)}</button>`;
    const chDone = sd.filter((g) => S.doneGuide[g.id]).length;
    host.innerHTML = `<div class="screen-pad">
      ${backHeader("System design")}
      <div class="stat-grid">
        <div class="stat"><b>${(DSA.LAB || []).filter((l) => S.doneLabs[l.id]).length}<small>/${(DSA.LAB || []).length}</small></b><span>labs passed</span></div>
        <div class="stat"><b>${chDone}<small>/${sd.length}</small></b><span>chapters</span></div>
        <div class="stat"><b>${(DSA.SD_PROMPTS || []).filter((p) => S.doneLabs["sdp:" + p.id]).length}<small>/${(DSA.SD_PROMPTS || []).length}</small></b><span>prompts</span></div>
      </div>
      <div class="sec-label">Start here</div>
      <div class="list">
        ${row(`data-open="custom:sd-steps"`, "The seven steps of a design interview", "What to cover, in order, with a checklist per step", (S.doneMisc || {})["custom:sd-steps"], "learn")}
        ${topics.slice(0, 2).map((t) => row(`data-open="topic:${AC.esc(t.id)}"`, t.title, `Deep dive · ${Math.max(3, Math.round(t.body.length / 450))} min read with questions`, S.doneTopics[t.id], "topics")).join("")}
      </div>
      <div class="sec-label">Design labs · build it and load-test it</div>
      <div class="small muted mb-8">You place the components, size them, and a simulator runs an hour of traffic through your design and tells you what broke and why.</div>
      <div class="list">
        ${(DSA.LAB || []).map((l) => row(`data-lab="${AC.esc(l.id)}"`, l.title, `${AC.esc(l.diff)} · ${l.flows.length} request types · ${l.suites.length} load tests · ${l.mutations.length} failure rounds`, S.doneLabs[l.id], "design")).join("")}
      </div>
      <div class="sec-label">Interview prompts · talk it through</div>
      <div class="list">
        ${(DSA.SD_PROMPTS || []).map((p) => row(`data-sdp="${AC.esc(p.id)}"`, p.title, `${p.keys.length} points to hit · ${(SD_REL[p.id] || []).length} worked chapters`, S.doneLabs["sdp:" + p.id], "mic")).join("")}
      </div>
      <div class="sec-label">Chapters · ${sd.length} animated walkthroughs</div>
      ${groups.map((g) => { const list = sd.filter((x) => x.group === g), dn = list.filter((x) => S.doneGuide[x.id]).length;
        return `<details class="card lab-group"><summary><span class="strong">${AC.esc(g)}</span><span class="small faint num">${dn}/${list.length}</span></summary><div class="list mt-12">${list.map((c) => row(`data-open="chapter:${AC.esc(c.id)}"`, c.title, `${c.steps.length} steps · ${c.mins || 5} min · ${AC.esc((c.sub || "").slice(0, 60))}`, S.doneGuide[c.id], "play")).join("")}</div></details>`; }).join("")}
      <div class="sec-label">Deep dives · ${topics.length} long reads</div>
      <div class="list">${topics.slice(2).map((t) => row(`data-open="topic:${AC.esc(t.id)}"`, t.title, `${Math.max(3, Math.round(t.body.length / 450))} min read with questions`, S.doneTopics[t.id], "topics")).join("")}</div>
    </div>`;
    wireBack(host);
    host.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => { if (!W.open(host, b.dataset.open, me)) AC.toast("Not available"); }));
    host.querySelectorAll("[data-lab]").forEach((b) => (b.onclick = () => { AC.Audio.click(); AC.Lab.play(host, DSA.LAB.find((x) => x.id === b.dataset.lab), me); }));
    host.querySelectorAll("[data-sdp]").forEach((b) => (b.onclick = () => { AC.Audio.click(); sdPrompt(host, DSA.SD_PROMPTS.find((x) => x.id === b.dataset.sdp), me); }));
  }

  /* One prompt as a seven-step worksheet: think first, then compare with what an interviewer listens for. */
  function sdPrompt(host, p, back) {
    const S = AC.State.get(), steps = DSA.SD_STEPS || [], rel = (SD_REL[p.id] || []).map((id) => AC.World.findNode("chapter:" + id)).filter(Boolean), lab = (DSA.LAB || []).find((l) => l.id === SD_LAB[p.id]);
    const ticks = {}; let shown = false;
    const draw = () => {
      const total = steps.reduce((a, s) => a + s[3].length, 0), got = Object.keys(ticks).filter((k) => ticks[k]).length;
      AC.UI.frame(host, { onExit: back, progress: got / total, count: `${got}/${total}`, body: `<div class="eyebrow">Design prompt</div><h1 class="title mt-8">${AC.esc(p.title)}</h1>
        <div class="study-body mt-12"><p>${AC.esc(p.ask)}</p></div>
        <div class="note small mt-12"><b>Scale:</b> ${AC.esc(p.scale || "")}</div>
        <div class="small muted mt-12">Answer out loud or on paper, one step at a time, as you would in the room. Tick a line only when you have actually said it.</div>
        ${steps.map((s, i) => `<div class="card mt-12"><div class="strong">${AC.esc(s[1])}</div><div class="small muted mt-8">${AC.esc(s[2])}</div>
          ${s[3].map((c, j) => `<label class="tick"><input type="checkbox" data-tick="${i}:${j}" ${ticks[i + ":" + j] ? "checked" : ""}><span>${AC.esc(c)}</span></label>`).join("")}</div>`).join("")}
        <div class="sec-label">What an interviewer listens for</div>
        ${shown ? `<ol class="lab-rules">${p.keys.map((k) => `<li>${AC.inline(k)}</li>`).join("")}</ol><div class="small faint">Count how many of these you raised without being prompted. Anything you missed is worth a chapter below.</div>` : `<button class="btn block" id="sdp-show">Show the ${p.keys.length} points (after you have tried)</button>`}
        ${rel.length || lab ? `<div class="sec-label">Learn the parts</div><div class="list">
          ${rel.map((n) => `<button class="item" data-ch="${AC.esc(n.id)}"><span class="ico-box">${AC.ico("play", 20)}</span><span class="grow"><span class="strong" style="display:block">${AC.esc(n.title)}</span><span class="small faint">${AC.esc(n.sub)}</span></span>${AC.ico("chev", 16)}</button>`).join("")}
          ${lab ? `<button class="item" id="sdp-lab"><span class="ico-box">${AC.ico("design", 20)}</span><span class="grow"><span class="strong" style="display:block">Build it in the lab</span><span class="small faint">Size it and run it against simulated traffic</span></span>${AC.ico("chev", 16)}</button>` : ""}</div>` : ""}`,
        foot: `<button class="btn primary block nx-offer" id="sdp-next">${AC.ico("mic", 18)} The interviewer pushes back${AC.Next.depthOf("sdp:" + p.id) ? ` <span class="num">${AC.Next.depthOf("sdp:" + p.id).best}/${AC.Next.depthOf("sdp:" + p.id).of} held</span>` : ""}</button><button class="btn block" id="sdp-quiz">Quiz me on this design</button>` });
      host.querySelector("#sdp-next").onclick = () => AC.Next.run(host, { items: AC.Next.forPrompt(p), key: "sdp:" + p.id, title: p.title, back: () => { AC.UI.leave(); if (!S.doneLabs["sdp:" + p.id]) AC.State.markStudyDone("lab", "sdp:" + p.id); draw(); } });
      host.querySelectorAll("[data-tick]").forEach((c) => (c.onchange = () => { ticks[c.dataset.tick] = c.checked; const n = Object.keys(ticks).filter((k) => ticks[k]).length; host.querySelector(".session-top .bar i").style.width = Math.max(4, Math.round((n / total) * 100)) + "%"; host.querySelector(".session-top .count").textContent = `${n}/${total}`; if (n === total && !S.doneLabs["sdp:" + p.id]) rewardToast(AC.State.markStudyDone("lab", "sdp:" + p.id), p.title); }));
      const sh = host.querySelector("#sdp-show"); if (sh) sh.onclick = () => { const y = host.querySelector(".session-body").scrollTop; shown = true; draw(); host.querySelector(".session-body").scrollTop = y; };
      host.querySelectorAll("[data-ch]").forEach((b) => (b.onclick = () => AC.World.open(host, b.dataset.ch, draw)));
      const lb = host.querySelector("#sdp-lab"); if (lb) lb.onclick = () => AC.Lab.play(host, lab, draw);
      host.querySelector("#sdp-quiz").onclick = () => AC.World.open(host, "custom:sd-" + p.id, draw);
    };
    draw();
  }

  // 10. MOCK INTERVIEW (UMPIRE) & STORY BANK (32 Behavioral Qs)
  function viewInterview(host) {
    const S = AC.State.get(), me = () => viewInterview(host), W = AC.World;
    S.stories = S.stories || {}; S.mocks = S.mocks || [];
    const themes = DSA.THEMES || [], filled = (i) => { const st = S.stories[i]; return st && ["s", "t", "a", "r"].every((k) => (st[k] || "").trim().length > 10); };
    const row = (attr, title, sub, done, ico) => `<button class="item" ${attr}><span class="ico-box">${AC.ico(ico, 20)}</span><span class="grow"><span class="strong" style="display:block">${done ? `<span class="diff-Easy">✓</span> ` : ""}${AC.esc(title)}</span><span class="small faint" style="display:block">${sub}</span></span>${AC.ico("chev", 16)}</button>`;
    const avg = S.mocks.length ? (S.mocks.reduce((a, m) => a + m.score, 0) / S.mocks.length).toFixed(1) : "-";
    host.innerHTML = `<div class="screen-pad">
      ${backHeader("Interview")}
      <div class="stat-grid">
        <div class="stat"><b>${S.mocks.length}</b><span>mock interviews</span></div>
        <div class="stat"><b>${avg}<small>/5</small></b><span>average self-score</span></div>
        <div class="stat"><b>${(DSA.BQ || []).filter((q, i) => filled(i)).length}<small>/${(DSA.BQ || []).length}</small></b><span>stories written</span></div>
      </div>
      <div class="sec-label">Mock coding interview · 45 minutes</div>
      <div class="card">
        <div class="small muted">One problem, six timed phases. Each phase shows what the interviewer says and what you should be saying. You write and run the code, then score yourself on the rubric.</div>
        <div class="chip-row mt-12" id="iv-diff">${["Easy", "Medium", "Hard"].map((d, i) => `<button class="${i === 0 ? "active" : ""}" data-d="${d}">${d}</button>`).join("")}</div>
        <button class="btn primary block mt-12" id="iv-start">Start a mock interview</button>
        ${S.mocks.length ? `<div class="small faint mt-12">Last: ${AC.esc(S.mocks[S.mocks.length - 1].title)} · ${S.mocks[S.mocks.length - 1].score}/5 · ${S.mocks[S.mocks.length - 1].mins} min</div>` : ""}
      </div>
      <div class="sec-label">Learn the method</div>
      <div class="list">
        ${[["custom:umpire", "UMPIRE: six steps for any problem"], ["custom:phases", "A 45-minute interview, minute by minute"], ["custom:unfreeze", "When you freeze"], ["custom:themes", "Behavioural themes"]].map(([id, t]) => { const n = W.findNode(id); return n ? row(`data-open="${id}"`, n.title, AC.esc(n.sub), (S.doneMisc || {})[id], "learn") : ""; }).join("")}
      </div>
      <div class="sec-label">Behavioural stories · write them before the interview</div>
      <div class="small muted mb-8">Each answer is a two-minute story: Situation, Task, Action, Result. Write it once here and rehearse it; one good story usually answers several questions.</div>
      ${themes.map((t) => { const qs = (DSA.BQ || []).map((q, i) => [q, i]).filter(([q]) => q[0] === t[0]); if (!qs.length) return "";
        return `<details class="card lab-group"><summary><span><span class="strong">${AC.esc(t[1])}</span><span class="small faint" style="display:block">${AC.esc(t[2])}</span></span><span class="small faint num">${qs.filter(([q, i]) => filled(i)).length}/${qs.length}</span></summary><div class="list mt-12">${qs.map(([q, i]) => row(`data-bq="${i}"`, q[1], filled(i) ? "Written · tap to rehearse" : "Not written yet", filled(i), "mic")).join("")}</div></details>`; }).join("")}
    </div>`;
    wireBack(host);
    let diff = "Easy";
    host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { diff = b.dataset.d; host.querySelectorAll("[data-d]").forEach((x) => x.classList.toggle("active", x === b)); }));
    host.querySelector("#iv-start").onclick = () => { AC.Audio.click(); const pool = DSA.PROBLEMS.filter((p) => p.diff === diff && p.core); mock(host, pool[Math.floor(Math.random() * pool.length)] || DSA.PROBLEMS[0], me); };
    host.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => W.open(host, b.dataset.open, me)));
    host.querySelectorAll("[data-bq]").forEach((b) => (b.onclick = () => { AC.Audio.click(); story(host, Number(b.dataset.bq), me); }));
  }

  /* Timed mock interview: six phases, the interviewer's lines, the candidate's script, then the rubric. */
  function mock(host, p, back) {
    const S = AC.State.get(), PH = DSA.INTERVIEW_PHASES || [], t0 = Date.now();
    let at = 0, phaseStart = Date.now(), timer = null, stuck = false, solved = false;
    const fmt = (n) => (n < 0 ? "-" : "") + Math.floor(Math.abs(n) / 60) + ":" + String(Math.abs(n) % 60).padStart(2, "0");
    const stop = () => clearInterval(timer);
    const leave = () => { stop(); back(); };
    const tick = () => { const c = host.querySelector("#mk-clock"), t = host.querySelector("#mk-total"); if (!c) return stop(); const left = PH[at].min * 60 - Math.round((Date.now() - phaseStart) / 1000); c.textContent = fmt(left); c.classList.toggle("lab-over", left < 0); t.textContent = fmt(Math.round((Date.now() - t0) / 1000)) + " of 45:00"; };
    function phase() {
      const ph = PH[at];
      AC.UI.frame(host, { onExit: leave, progress: at / PH.length, count: `${at + 1}/${PH.length}`, body: `<div class="row between"><div class="eyebrow">Phase ${at + 1} · ${AC.esc(ph.key)} · ${ph.min} min</div><div class="small faint num" id="mk-total"></div></div>
        <div class="row between mt-8"><h1 class="title">${AC.esc(ph.title)}</h1><div class="timer" id="mk-clock"></div></div>
        <details class="card mt-12" ${at < 2 ? "open" : ""}><summary class="strong">${AC.esc(p.title)} <span class="small diff-${p.diff}">${p.diff}</span></summary><div class="study-body mt-12">${mdToHtml(p.text || "")}</div>${at < 2 && p.spec && p.spec.tests ? "" : ""}</details>
        <div class="sec-label">The interviewer says</div>
        ${ph.interviewer.map((q) => `<div class="note mb-8">"${AC.esc(q)}"</div>`).join("")}
        <div class="sec-label">What you should be doing</div>
        <div class="study-body"><p>${AC.esc(ph.say)}</p></div>
        ${/implement/i.test(ph.title) || ph.key === "I" ? `<button class="btn block mt-12" id="mk-code">${solved ? "✓ Tests passed · open the editor again" : "Open the editor and run the tests"}</button>` : ""}
        <button class="btn sm block mt-12" id="mk-stuck">I am stuck</button>
        ${stuck ? `<div class="card mt-12">${(DSA.UNFREEZE || []).map((u, i) => `<div class="mt-8"><b>${i + 1}. ${AC.esc(u[0])}</b><div class="small muted">${AC.esc(u[1])}</div></div>`).join("")}</div>` : ""}`,
        foot: `<button class="btn primary block" id="mk-next">${at < PH.length - 1 ? "Next phase: " + AC.esc(PH[at + 1].title) : "Finish: the follow-up questions"}</button>` });
      stop(); timer = setInterval(tick, 1000); tick();
      const c = host.querySelector("#mk-code"); if (c) c.onclick = () => openProblemModal(p, () => { solved = true; });
      host.querySelector("#mk-stuck").onclick = () => { stuck = !stuck; const keep = phaseStart; phase(); phaseStart = keep; tick(); };
      host.querySelector("#mk-next").onclick = () => { AC.Audio.click(); if (at < PH.length - 1) { at++; phaseStart = Date.now(); stuck = false; phase(); } else { stop(); AC.Next.itemsFor(AC.World.solveNode(p)).then((items) => { items = items.filter((x) => x.kind !== "link"); items.length ? AC.Next.run(host, { items, key: "mock:" + p.id, title: p.title, back: rubric }) : rubric(); }); } };
    }
    function rubric() {
      stop(); const mins = Math.max(1, Math.round((Date.now() - t0) / 60000)), R = DSA.RUBRIC || [];
      AC.UI.frame(host, { onExit: back, body: `<div class="eyebrow">Score yourself</div><h1 class="title mt-8">${AC.esc(p.title)}</h1>
        <div class="small muted mt-8">${mins} min used${solved ? " · tests passed" : " · tests not passed"}. Tick only what was true. This is the sheet a real interviewer fills in.</div>
        ${R.map((r, i) => `<label class="tick card"><input type="checkbox" data-r="${i}"><span><b>${AC.esc(r[1])}</b><span class="small muted" style="display:block">${AC.esc(r[2])}</span></span></label>`).join("")}`,
        foot: `<button class="btn primary block" id="mk-save">Save the result</button>` });
      host.querySelector("#mk-save").onclick = () => {
        const got = [...host.querySelectorAll("[data-r]")].filter((c) => c.checked).map((c) => Number(c.dataset.r)), miss = R.filter((r, i) => !got.includes(i));
        S.mocks.push({ title: p.title, id: p.id, score: got.length, mins, solved, at: Date.now() }); if (S.mocks.length > 50) S.mocks.shift();
        AC.State.addRewards({ xp: 20 + got.length * 6 }); AC.State.save(); AC.updateHud();
        AC.UI.celebrate(host, { title: `${got.length} of ${R.length}`, sub: miss.length ? "Work on next time: " + miss.map((r) => r[1].toLowerCase()).join(", ") : "A clean interview. Try a harder problem.", rewards: [{ label: "XP", value: "+" + (20 + got.length * 6) }, { label: "Time", value: mins + " min" }], onDone: () => { AC.UI.leave(); back(); } });
      };
    }
    phase();
  }

  /* STAR story builder: four parts, a speaking-time estimate and the delivery checklist. */
  function story(host, i, back) {
    const S = AC.State.get(), q = DSA.BQ[i], th = (DSA.THEMES || []).find((t) => t[0] === q[0]) || [], st = (S.stories[i] = S.stories[i] || { s: "", t: "", a: "", r: "", ok: {} });
    st.ok = st.ok || {};
    const PARTS = [["s", "Situation", "Where and when, in one or two sentences. Under 30 seconds.", 2], ["t", "Task", "What you were responsible for. One sentence.", 2], ["a", "Action", "What you did, step by step. Say \"I\", not \"we\". This is most of the story.", 5], ["r", "Result", "What changed, with a number if you have one, and what you learned.", 3]];
    const same = (DSA.BQ || []).map((x, k) => [x, k]).filter(([x, k]) => x[0] === q[0] && k !== i);
    const words = () => PARTS.reduce((a, p) => a + (st[p[0]] || "").trim().split(/\s+/).filter(Boolean).length, 0);
    const meter = () => { const w = words(), sec = Math.round((w / 140) * 60); return `${w} words · about ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")} spoken · aim for 2:00`; };
    AC.UI.frame(host, { onExit: () => { AC.State.save(); back(); }, body: `<div class="eyebrow">${AC.esc(th[1] || "Story")}</div><h1 class="title mt-8">${AC.esc(q[1])}</h1>
      ${th[2] ? `<div class="note small mt-12">They want: ${AC.esc(th[2])}</div>` : ""}
      ${PARTS.map((p) => `<div class="mt-16"><div class="strong">${p[1]}</div><div class="small muted">${p[2]}</div><textarea class="search-input story mt-8" rows="${p[3]}" data-part="${p[0]}">${AC.esc(st[p[0]] || "")}</textarea></div>`).join("")}
      <div class="small faint mt-12 num" id="st-meter">${meter()}</div>
      <div class="sec-label">Say it out loud once, then check</div>
      ${(DSA.STORY_CHECK || []).map((c, k) => `<label class="tick"><input type="checkbox" data-ok="${k}" ${st.ok[k] ? "checked" : ""}><span>${AC.esc(c)}</span></label>`).join("")}
      ${same.length ? `<div class="sec-label">The same story can answer</div><ul class="lab-rules">${same.map(([x]) => `<li>${AC.esc(x[1])}</li>`).join("")}</ul>` : ""}`,
      foot: `<button class="btn primary block" id="st-save">Save, then take the follow-up questions</button>` });
    host.querySelectorAll("[data-part]").forEach((t) => (t.oninput = () => { st[t.dataset.part] = t.value; host.querySelector("#st-meter").textContent = meter(); }));
    host.querySelectorAll("[data-ok]").forEach((c) => (c.onchange = () => { st.ok[c.dataset.ok] = c.checked; }));
    host.querySelector("#st-save").onclick = () => {
      AC.State.save();
      if (PARTS.every((p) => (st[p[0]] || "").trim().length > 10)) { if (!S.doneStories["bq" + i]) rewardToast(AC.State.markStudyDone("story", "bq" + i), "Story"); else AC.toast("Saved");
        AC.Next.run(host, { items: AC.Next.forStory(q[0]), key: "story:" + i, title: q[1], back: () => { AC.UI.leave(); back(); } }); }
      else AC.toast("Saved. Fill in all four parts to finish it.");
    };
  }

  // 11. ALGORITHM VISUALIZER (Live Sorting Arena)
  const VIZ = [
    ["Binary search", "def search(nums, target):\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1\n\nsearch([1, 3, 5, 7, 9, 11, 13, 15], 11)"],
    ["Bubble sort", "def bubble(a):\n    n = len(a)\n    for i in range(n):\n        for j in range(n - i - 1):\n            if a[j] > a[j + 1]:\n                a[j], a[j + 1] = a[j + 1], a[j]\n    return a\n\nbubble([5, 2, 8, 1, 4])"],
    ["Two pointers", "def two_sum_sorted(nums, target):\n    l, r = 0, len(nums) - 1\n    while l < r:\n        total = nums[l] + nums[r]\n        if total == target:\n            return [l, r]\n        if total < target:\n            l += 1\n        else:\n            r -= 1\n\ntwo_sum_sorted([1, 2, 4, 6, 9, 12], 13)"],
    ["Sliding window", "def longest_unique(s):\n    seen = set()\n    l = best = 0\n    for r in range(len(s)):\n        while s[r] in seen:\n            seen.remove(s[l])\n            l += 1\n        seen.add(s[r])\n        best = max(best, r - l + 1)\n    return best\n\nlongest_unique('abcabcbb')"],
    ["Hash map count", "def top_letter(word):\n    count = {}\n    for ch in word:\n        count[ch] = count.get(ch, 0) + 1\n    best = max(count, key=count.get)\n    return best\n\ntop_letter('banana')"],
    ["Stack", "def valid(s):\n    stack = []\n    pair = {')': '(', ']': '[', '}': '{'}\n    for ch in s:\n        if ch in pair:\n            if not stack or stack.pop() != pair[ch]:\n                return False\n        else:\n            stack.append(ch)\n    return not stack\n\nvalid('{[()]}')"],
    ["Recursion", "def fib(n):\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nfib(4)"],
    ["Grid BFS", "from collections import deque\n\ndef flood(grid, r, c):\n    q = deque([(r, c)])\n    grid[r][c] = 2\n    while q:\n        r, c = q.popleft()\n        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < len(grid) and 0 <= nc < len(grid[0]) and grid[nr][nc] == 1:\n                grid[nr][nc] = 2\n                q.append((nr, nc))\n    return grid\n\nflood([[1, 1, 0], [0, 1, 0], [1, 1, 1]], 0, 0)"],
    ["DP table", "def climb(n):\n    dp = [0] * (n + 1)\n    dp[0] = dp[1] = 1\n    for i in range(2, n + 1):\n        dp[i] = dp[i - 1] + dp[i - 2]\n    return dp[n]\n\nclimb(6)"]
  ];
  function viewViz(host) {
    let pl = null;
    host.innerHTML = `<div class="screen-pad">
      ${backHeader("Visualizer", "runs real Python")}
      <div class="small muted">Pick an algorithm or paste your own code, then step through it. Change the input on the last line and run again.</div>
      <div class="chip-row mt-12" id="vz-pre">${VIZ.map((v, i) => `<button data-v="${i}" class="${i ? "" : "active"}">${v[0]}</button>`).join("")}</div>
      <textarea class="code-editor mt-12" id="vz-code" spellcheck="false" autocapitalize="off" autocomplete="off" rows="12">${AC.esc(VIZ[0][1])}</textarea>
      <button class="btn primary block mt-12" id="vz-run">Run it step by step</button>
      <div id="vz-box"></div>
      <div class="sec-label mt-12">How the cost grows</div><div id="vz-gw"></div>
    </div>`;
    wireBack(host);
    const ta = host.querySelector("#vz-code"), box = host.querySelector("#vz-box");
    const run = async () => { if (pl) pl.stop(); pl = await AC.Trace.mount(box, { code: ta.value }); };
    host.querySelector("#vz-run").onclick = () => { AC.Audio.click(); run(); };
    host.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => { host.querySelectorAll("[data-v]").forEach((x) => x.classList.toggle("active", x === b)); ta.value = VIZ[+b.dataset.v][1]; run(); }));
    AC.Trace.growth(host.querySelector("#vz-gw"), [["Binary search", "O(log n)"], ["One pass", "O(n)"], ["Sort", "O(n log n)"], ["Nested loops", "O(n^2)"], ["All subsets", "O(2^n)"]].map(([name, o]) => ({ name, o })));
    run();
  }

  // 12. 12-WEEK CAMPAIGN STUDY PLAN
  function viewPlan(host) {
    const S = AC.State.get(); S.planTicks = S.planTicks || {};
    const byTitle = {}; (DSA.PROBLEMS || []).forEach((p) => (byTitle[p.title.toLowerCase()] = p));
    const prob = (it) => /^Solve: /.test(it) ? byTitle[it.slice(7).trim().toLowerCase()] : null;
    const isDone = (w, k) => { const p = prob(w.items[k]); return p ? !!S.doneProblems[p.id] : !!S.planTicks[w.n + ":" + k]; };
    const weeks = DSA.WEEKS || [], cur = weeks.find((w) => !w.items.every((it, k) => isDone(w, k))) || weeks[weeks.length - 1];
    let phase = null;
    const all = weeks.reduce((a, w) => a + w.items.length, 0), got = weeks.reduce((a, w) => a + w.items.filter((it, k) => isDone(w, k)).length, 0);
    host.innerHTML = `<div class="screen-pad">
      ${backHeader("12-week plan", `${got}/${all}`)}
      <div class="bar thick"><i style="width:${Math.max(2, Math.round((got / all) * 100))}%"></i></div>
      <div class="small muted mt-8">You are on week ${cur.n}. Problems tick themselves when you pass their tests; tick the practice tasks yourself.</div>
      ${weeks.map((w) => {
        const hdr = w.phase !== phase ? `<div class="sec-label">${AC.esc(w.phase || "")}</div>` : ""; phase = w.phase;
        const dn = w.items.filter((it, k) => isDone(w, k)).length;
        return `${hdr}<details class="card lab-group mb-8" ${w === cur ? "open" : ""}>
          <summary><span class="row"><span class="node ${dn === w.items.length ? "done" : ""}">${w.n}</span><span><span class="strong" style="display:block">${AC.esc(w.title || "")}</span><span class="small muted">${AC.esc(w.goal || "")}</span></span></span><span class="small faint num">${dn}/${w.items.length}</span></summary>
          ${(w.tools || []).length ? `<div class="row wrap mt-12" style="gap:6px">${w.tools.map((t) => `<span class="pill-badge"><code>${AC.esc(t)}</code></span>`).join("")}</div>` : ""}
          ${w.items.map((it, k) => { const p = prob(it); return p
            ? `<button class="item mt-8" data-pp="${AC.esc(p.id)}"><span class="ico-box">${AC.ico("code", 20)}</span><span class="grow"><span class="strong" style="display:block">${isDone(w, k) ? `<span class="diff-Easy">✓</span> ` : ""}${AC.esc(p.title)}</span><span class="small faint">${AC.esc(p.pattern)} · <span class="diff-${p.diff}">${p.diff}</span> · real tests</span></span>${AC.ico("chev", 16)}</button>`
            : `<label class="tick"><input type="checkbox" data-pt="${w.n}:${k}" ${isDone(w, k) ? "checked" : ""}><span>${AC.esc(it)}</span></label>`; }).join("")}
        </details>`;
      }).join("")}
    </div>`;
    wireBack(host);
    host.querySelectorAll("[data-pt]").forEach((c) => (c.onchange = () => { S.planTicks[c.dataset.pt] = c.checked; AC.State.save(); }));
    host.querySelectorAll("[data-pp]").forEach((b) => (b.onclick = () => openProblemModal(DSA.PROBLEMS.find((p) => p.id === b.dataset.pp), () => viewPlan(host))));
  }

  AC.Codex = { renderCodex, openProblemModal, openSqlModal, sdPrompt };
})();
