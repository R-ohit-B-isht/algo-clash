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
      { id: "lab", ico: "design", name: "System design", cnt: `${(DSA.LAB || []).length} labs · ${(DSA.SD_PROMPTS || []).length} prompts` },
      { id: "interview", ico: "mic", name: "Interview", cnt: `Mock timer · ${(DSA.BQ || []).length} stories` },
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
          box.innerHTML = data.map((a, i) => `<h3>${i + 1}. ${AC.esc(a.name || "Approach")}</h3>${mdToHtml(a.intuition || "")}${a.algorithm && a.algorithm.trim() ? `<h4>Algorithm</h4>${mdToHtml(a.algorithm)}` : ""}${a.code ? `<pre><code>${AC.esc(a.code)}</code></pre>` : ""}${a.complexity ? `<div class="g-note key"><b>Cost</b>${mdToHtml(a.complexity)}</div>` : ""}`).join("") || "No walkthrough for this problem.";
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
      b.onclick = () => {
        const l = DSA.LESSONS.find((x) => x.id === b.dataset.lid);
        AC.openModal(`<div class="stack-lg">
          <div class="modal-hdr">
            <div class="title">${AC.esc(l.title)}</div>
            <button class="modal-close" id="m-x"></button>
          </div>
          <div class="study-body">${mdToHtml(l.body)}</div>
          <button class="btn primary block" id="l-done">Mark as done</button>
        </div>`, (m) => {
          m.querySelector("#m-x").onclick = AC.closeModal;
          m.querySelector("#l-done").onclick = () => {
            rewardToast(AC.State.markStudyDone("lesson", l.id), l.title);
            AC.closeModal();
            viewLessons(host);
          };
        });
      };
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
        b.onclick = () => {
          const g = DSA.GUIDE.find((x) => x.id === b.dataset.gid);
          let stepIdx = 0;
          const steps = g.steps || [];
          function renderStep() {
            const st = steps[stepIdx] || { t: g.title, x: g.sub || "" };
            AC.openModal(`<div class="stack-lg">
              <div class="modal-hdr">
                <div>
                  <div class="title">${AC.esc(g.title)}</div>
                  <div class="small faint">Step ${stepIdx + 1} / ${Math.max(1, steps.length)} · ${AC.esc(st.k || "Concept")}</div>
                </div>
                <button class="modal-close" id="m-x"></button>
              </div>
              <div class="card">
                <div class="strong mb-8">${AC.esc(st.t || "")}</div>
                <div class="study-body">${mdToHtml(st.x || "")}</div>
                ${st.n ? `<div class="note small mt-8">${AC.esc(Array.isArray(st.n) ? st.n[1] : st.n)}</div>` : ""}
              </div>
              <div class="action-grid-2">
                <button class="btn sm block" id="gs-prev" ${stepIdx === 0 ? "disabled" : ""}>Back</button>
                ${stepIdx < steps.length - 1
                  ? `<button class="btn primary sm block" id="gs-next">Next</button>`
                  : `<button class="btn primary sm block" id="gs-done">Finish</button>`}
              </div>
            </div>`, (m) => {
              m.querySelector("#m-x").onclick = AC.closeModal;
              const prev = m.querySelector("#gs-prev");
              if (prev) prev.onclick = () => { stepIdx--; renderStep(); };
              const next = m.querySelector("#gs-next");
              if (next) next.onclick = () => { stepIdx++; renderStep(); };
              const done = m.querySelector("#gs-done");
              if (done) done.onclick = () => {
                rewardToast(AC.State.markStudyDone("guide", g.id), g.title);
                AC.closeModal();
                draw();
              };
            });
          }
          renderStep();
        };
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
        body = (DSA.PATTERN_MAP || []).map((p) => `<div class="card">
          <div class="row between">
            <b class="strong">${AC.esc(p.short || p.id)}</b>
            <span class="pill-badge">${AC.esc(p.cost)}</span>
          </div>
          <div class="small faint">Clue: ${AC.esc(p.clue)}</div>
          <div class="small muted mt-8">${AC.esc(p.idea)}</div>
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
        const s = DSA.SQL_EX.find((x) => x.id === b.dataset.sid);
        openSqlModal(s, () => viewSql(host));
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
  function viewLab(host) {
    const S = AC.State.get();
    host.innerHTML = `<div class="screen-pad">
      ${backHeader("System design")}
      <div class="section-title">Design labs</div>
      ${(DSA.LAB || []).map((l) => `<button class="list-item" data-lab="${AC.esc(l.id)}">
        <div>
          <div class="li-title">${S.doneLabs[l.id] ? `<span class="diff-Easy">✓</span> ` : ""}${AC.esc(l.title)}</div>
          <div class="li-sub">${AC.esc(l.diff)} · ${(l.palette || []).length} components</div>
        </div>
        <span class="chev">${AC.ico("chev", 16)}</span>
      </button>`).join("")}
      <div class="mt-8 section-title">Practice prompts</div>
      ${(DSA.SD_PROMPTS || []).map((p) => `<button class="list-item" data-sdp="${AC.esc(p.id)}">
        <div>
          <div class="li-title">${AC.esc(p.title)}</div>
          <div class="li-sub">${AC.esc(p.scale || p.ask || "").slice(0, 72)}…</div>
        </div>
        <span class="chev">${AC.ico("chev", 16)}</span>
      </button>`).join("")}
    </div>`;
    wireBack(host);
    host.querySelectorAll("[data-lab]").forEach((b) => {
      b.onclick = () => {
        const l = DSA.LAB.find((x) => x.id === b.dataset.lab);
        AC.openModal(`<div class="stack-lg">
          <div class="modal-hdr">
            <div class="title">${AC.esc(l.title)}</div>
            <button class="modal-close" id="m-x"></button>
          </div>
          <div class="study-body">${mdToHtml(l.brief || l.ask)}</div>
          <div class="card">
            <div class="eyebrow mb-8">Components</div>
            <div class="row wrap">${(l.palette || []).map((n) => `<span class="pill-badge">${AC.esc(n.toUpperCase())}</span>`).join("")}</div>
          </div>
          <button class="btn primary block" id="lab-done">Mark as done</button>
        </div>`, (m) => {
          m.querySelector("#m-x").onclick = AC.closeModal;
          m.querySelector("#lab-done").onclick = () => { rewardToast(AC.State.markStudyDone("lab", l.id), l.title); AC.closeModal(); viewLab(host); };
        });
      };
    });
    host.querySelectorAll("[data-sdp]").forEach((b) => {
      b.onclick = () => {
        const p = DSA.SD_PROMPTS.find((x) => x.id === b.dataset.sdp);
        AC.openModal(`<div class="stack-lg">
          <div class="modal-hdr">
            <div class="title">${AC.esc(p.title)}</div>
            <button class="modal-close" id="m-x"></button>
          </div>
          <div class="study-body"><p>${AC.esc(p.ask)}</p><p><b>Scale:</b> ${AC.esc(p.scale || "")}</p>
            <h3>Key talking points</h3>${(p.keys || []).map((k) => `<p>• ${AC.esc(k)}</p>`).join("")}
          </div>
          <button class="btn primary block" id="sdp-done">Mark as practiced</button>
        </div>`, (m) => {
          m.querySelector("#m-x").onclick = AC.closeModal;
          m.querySelector("#sdp-done").onclick = () => { rewardToast(AC.State.markStudyDone("lab", "sdp:" + p.id), p.title); AC.closeModal(); };
        });
      };
    });
  }

  // 10. MOCK INTERVIEW (UMPIRE) & STORY BANK (32 Behavioral Qs)
  function viewInterview(host) {
    const S = AC.State.get();
    let secs = 45 * 60, timerId = null, running = false;
    function fmt(n) { return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0"); }
    host.innerHTML = `<div class="screen-pad">
      ${backHeader("Interview")}
      <div class="center stack card">
        <div class="eyebrow">Mock interview</div>
        <div class="timer" id="iv-clock">${fmt(secs)}</div>
        <div class="action-grid-2">
          <button class="btn primary sm block" id="iv-toggle">Start 45 min</button>
          <button class="btn sm block" id="iv-pick">Random problem</button>
        </div>
        <div class="row wrap mt-8">
          ${(DSA.UMPIRE || []).map((u) => `<span class="pill-badge">${AC.esc(u.key)} · ${AC.esc(u.title)}</span>`).join("")}
        </div>
      </div>
      <div class="section-title">Behavioral stories</div>
      <div class="list">
        ${(DSA.BQ || []).map((bq, i) => `<button class="list-item" data-bq="${i}">
          <div>
            <div class="li-title">${S.doneStories["bq" + i] ? `<span class="diff-Easy">✓</span> ` : ""}${AC.esc(bq[1])}</div>
            <div class="li-sub">${AC.esc(bq[0])}</div>
          </div>
          <span class="chev">${AC.ico("chev", 16)}</span>
        </button>`).join("")}
      </div>
    </div>`;
    wireBack(host);
    host.querySelector("#iv-toggle").onclick = (e) => {
      running = !running;
      e.target.textContent = running ? "Pause" : "Resume";
      if (running) {
        timerId = setInterval(() => {
          secs = Math.max(0, secs - 1);
          const el = host.querySelector("#iv-clock");
          if (el) el.textContent = fmt(secs);
          else clearInterval(timerId);
        }, 1000);
      } else clearInterval(timerId);
    };
    host.querySelector("#iv-pick").onclick = () => {
      const p = DSA.PROBLEMS[Math.floor(Math.random() * DSA.PROBLEMS.length)];
      openProblemModal(p);
    };
    host.querySelectorAll("[data-bq]").forEach((b) => {
      b.onclick = () => {
        const i = Number(b.dataset.bq);
        const bq = DSA.BQ[i];
        AC.openModal(`<div class="stack-lg">
          <div class="modal-hdr">
            <span class="pill-badge">${AC.esc(bq[0])}</span>
            <button class="modal-close" id="m-x"></button>
          </div>
          <div class="title">${AC.esc(bq[1])}</div>
          <textarea class="search-input story" placeholder="Situation → Task → Action → Result…"></textarea>
          <button class="btn primary block" id="bq-done">Save story</button>
        </div>`, (m) => {
          m.querySelector("#m-x").onclick = AC.closeModal;
          m.querySelector("#bq-done").onclick = () => { rewardToast(AC.State.markStudyDone("story", "bq" + i), "STAR Story"); AC.closeModal(); viewInterview(host); };
        });
      };
    });
  }

  // 11. ALGORITHM VISUALIZER (Live Sorting Arena)
  function viewViz(host) {
    let arr = Array.from({ length: 18 }, () => 15 + Math.floor(Math.random() * 85));
    let running = false;
    function renderBars(hi = -1, hi2 = -1) {
      const wrap = host.querySelector("#vz-bars");
      if (!wrap) return;
      wrap.innerHTML = arr.map((v, i) => `<i class="${i === hi ? "a" : i === hi2 ? "b" : ""}" style="height:${v}%"></i>`).join("");
    }
    host.innerHTML = `<div class="screen-pad">
      ${backHeader("Visualizer")}
      <div class="card">
        <div class="viz" id="vz-bars"></div>
        <div class="mt-8 action-grid-2">
          <button class="btn primary sm block" id="vz-bubble">Bubble sort</button>
          <button class="btn sm block" id="vz-quick">Quick sort</button>
        </div>
        <button class="mt-8 btn sm block" id="vz-shuf">Shuffle</button>
      </div>
    </div>`;
    wireBack(host);
    renderBars();
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    host.querySelector("#vz-shuf").onclick = () => { running = false; arr = Array.from({ length: 18 }, () => 15 + Math.floor(Math.random() * 85)); renderBars(); };
    host.querySelector("#vz-bubble").onclick = async () => {
      if (running) return;
      running = true;
      for (let i = 0; i < arr.length && running; i++) {
        for (let j = 0; j < arr.length - i - 1 && running; j++) {
          renderBars(j, j + 1);
          if (arr[j] > arr[j + 1]) { [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]; AC.Audio.click(); }
          await sleep(45);
        }
      }
      running = false; renderBars();
    };
    host.querySelector("#vz-quick").onclick = async () => {
      if (running) return;
      running = true;
      async function qs(lo, hi) {
        if (lo >= hi || !running) return;
        let piv = arr[hi], i = lo;
        for (let j = lo; j < hi && running; j++) {
          renderBars(j, hi);
          if (arr[j] < piv) { [arr[i], arr[j]] = [arr[j], arr[i]]; i++; AC.Audio.click(); }
          await sleep(45);
        }
        [arr[i], arr[hi]] = [arr[hi], arr[i]];
        await qs(lo, i - 1);
        await qs(i + 1, hi);
      }
      await qs(0, arr.length - 1);
      running = false; renderBars();
    };
  }

  // 12. 12-WEEK CAMPAIGN STUDY PLAN
  function viewPlan(host) {
    let phase = null;
    host.innerHTML = `<div class="screen-pad">
      ${backHeader("12-week plan")}
      ${(DSA.WEEKS || []).map((w, i) => {
        const hdr = w.phase !== phase ? `<div class="eyebrow mt-8">${AC.esc(w.phase || "")}</div>` : "";
        phase = w.phase;
        return `${hdr}<details class="card">
          <summary class="row"><span class="node">${w.n || i + 1}</span><span class="grow"><span class="item-title">${AC.esc(w.title || "")}</span><div class="small muted">${AC.esc(w.goal || "")}</div></span></summary>
          <div class="stack mt-16">${(w.items || []).map((it) => `<div class="small">• ${AC.esc(it)}</div>`).join("")}</div>
        </details>`;
      }).join("")}
    </div>`;
    wireBack(host);
  }

  AC.Codex = { renderCodex, openProblemModal, openSqlModal };
})();
