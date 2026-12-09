/* Algo Clash: Complete Gamified Codex covering 100% of Unfreeze DSA Study Desk */
(function () {
  const AC = (window.AC = window.AC || {});
  const DSA = window.DSA || {};

  function mdToHtml(src) {
    if (!src) return "";
    let s = AC.esc(src);
    s = s.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => `<pre><code>${code.trim()}</code></pre>`);
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/^### (.+)$/gm, "<h3>$1</h3>");
    s = s.replace(/^## (.+)$/gm, "<h2>$1</h2>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
    s = s.replace(/^- (.+)$/gm, "• $1<br>");
    s = s.replace(/\n\n/g, "<br><br>");
    return s;
  }

  function rewardToast(res, label) {
    if (!res) return;
    AC.Audio.upgrade();
    const r = res.reward;
    AC.floatPop(`+${r.gold}🪙 +${r.elixir}💧${r.gems ? ` +${r.gems}💎` : ""}`, "#4ade80");
    AC.toast(`${label} mastered!${res.card ? ` +${r.shards} ${res.card.name} shards` : ""}`);
  }

  function renderCodex(host, subView, opts = {}) {
    if (subView) return renderSubView(host, subView, opts);
    const S = AC.State.get();
    const tiles = [
      { id: "problems", ico: "code", name: "Problems", cnt: `${Object.keys(S.doneProblems).length} / ${(DSA.PROBLEMS || []).length}` },
      { id: "lessons", ico: "battle", name: "Foundations", cnt: `${Object.keys(S.doneLessons).length} / ${(DSA.LESSONS || []).length} Lessons` },
      { id: "guide", ico: "codex", name: "Visual Course", cnt: `${Object.keys(S.doneGuide).length} / ${(DSA.GUIDE || []).length} Chapters` },
      { id: "topics", ico: "village", name: "Topic Library", cnt: `${Object.keys(S.doneTopics).length} / ${(DSA.TOPICS || []).length} Pages` },
      { id: "why", ico: "wizard", name: "Why Ladders", cnt: `${Object.keys(S.doneWhy).length} / ${(DSA.WHY || []).length} Ladders` },
      { id: "patterns", ico: "target", name: "Patterns & Ref", cnt: `${(DSA.PATTERN_MAP || []).length} Patterns · Picker` },
      { id: "sql", ico: "sql", name: "SQL Foundry", cnt: `${Object.keys(S.doneSql).length} / ${(DSA.SQL_EX || []).length} Queries` },
      { id: "cards", ico: "deck", name: "Flashcards", cnt: `${Object.keys(DSA.CARDS_X || {}).length} Decks · Review` },
      { id: "lab", ico: "shield", name: "System Design", cnt: `${(DSA.LAB || []).length} Labs · ${(DSA.SD_PROMPTS || []).length} Prompts` },
      { id: "interview", ico: "crown", name: "Interview & Stories", cnt: `UMPIRE · ${(DSA.BQ || []).length} Stories` },
      { id: "viz", ico: "bolt", name: "Visualizer", cnt: "Sorting · BFS Grid" },
      { id: "plan", ico: "trophy", name: "12-Week Plan", cnt: `${(DSA.WEEKS || []).length} Weeks Roadmap` }
    ];

    host.innerHTML = `<div class="screen-pad">
      <div class="clash-panel">
        <div class="section-hdr">
          <h3 class="section-title" style="display:flex;align-items:center;gap:6px">${AC.ico("codex", 16)} Grand DSA Codex</h3>
          <span class="pill-badge gold">100% Synced</span>
        </div>
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px">
          Every problem, lesson, topic, SQL query, flashcard & system lab from <b>Unfreeze Study Desk</b> — every completion earns Gold, Elixir, Gems & Card Shards!
        </div>
        <div class="codex-grid">
          ${tiles.map((t) => `<button class="codex-tile" data-sub="${t.id}">
            <span class="ct-ico">${AC.ico(t.ico, 24)}</span>
            <span class="ct-name">${t.name}</span>
            <span class="ct-cnt">${t.cnt}</span>
          </button>`).join("")}
        </div>
      </div>
    </div>`;

    host.querySelectorAll("[data-sub]").forEach((btn) => {
      btn.onclick = () => { AC.Audio.click(); renderSubView(host, btn.dataset.sub, {}); };
    });
  }

  function backHeader(title, badge = "") {
    return `<div style="display:flex;align-items:center;gap:8px">
      <button class="clash-btn blue sm" id="cx-back">← Codex</button>
      <div class="section-title" style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${title}</div>
      ${badge ? `<span class="pill-badge gold">${badge}</span>` : ""}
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
        ${backHeader("Problems Arena", list.length + " found")}
        <input class="search-input" id="p-q" placeholder="Search 935 problems…" value="${AC.esc(q)}">
        <div class="chip-row">
          ${["All", "Easy", "Medium", "Hard"].map((d) => `<button class="chip ${diff === d ? "active" : ""}" data-d="${d}">${d}</button>`).join("")}
          <button class="chip ${coreOnly ? "active" : ""}" id="p-core">Core 75</button>
        </div>
        <div class="chip-row">
          ${patterns.map((p) => `<button class="chip ${pat === p ? "active" : ""}" data-p="${AC.esc(p)}">${AC.esc(p)}</button>`).join("")}
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">
          ${list.slice(0, limit).map((p) => {
            const done = !!S.doneProblems[p.id];
            return `<button class="list-item" data-pid="${AC.esc(p.id)}">
              <div style="min-width:0;flex:1">
                <div class="li-title">${done ? "✅ " : ""}${AC.esc(p.title)}</div>
                <div class="li-sub">${AC.esc(p.pattern)} · <span class="diff-${p.diff}">${p.diff}</span>${p.core ? " · ⭐Core" : ""}</div>
              </div>
              <span class="pill-badge gold">+95🪙</span>
            </button>`;
          }).join("")}
          ${list.length > limit ? `<button class="clash-btn blue sm block" id="p-more">Load More (${list.length - limit} remaining)</button>` : ""}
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
    const starter = p.stub || `def solve():\n    # ${p.title}\n    pass\n\nprint("Ready!")`;
    AC.openModal(`<div style="display:flex;flex-direction:column;gap:10px">
      <div class="modal-hdr">
        <div style="min-width:0">
          <div style="font-family:var(--font-display);font-size:15px;font-weight:900">${AC.esc(p.title)}</div>
          <div style="font-size:11px;color:#93c5fd">${AC.esc(p.pattern)} · <span class="diff-${p.diff}">${p.diff}</span></div>
        </div>
        <button class="modal-close" id="m-x">✕</button>
      </div>
      <div class="study-body">${mdToHtml(p.text || "")}</div>
      ${p.hints && p.hints.length ? `<details class="clash-panel" style="padding:8px"><summary style="font-weight:800;font-size:12px;cursor:pointer;color:#fde68a">💡 Hints (${p.hints.length})</summary><div class="study-body" style="margin-top:6px">${p.hints.map((h) => `<p><b>${AC.esc(Array.isArray(h) ? h[0] : "Hint")}:</b> ${AC.esc(Array.isArray(h) ? h[1] : h)}</p>`).join("")}</div></details>` : ""}
      <textarea class="code-editor" id="py-code" spellcheck="false">${AC.esc(starter)}</textarea>
      <div class="action-grid-2">
        <button class="clash-btn blue sm block" id="py-run">▶ Run Python</button>
        <button class="clash-btn elixir sm block" id="py-sol">📖 Solution</button>
      </div>
      <div class="code-out" id="py-out" hidden></div>
      <div class="study-body" id="sol-box" hidden></div>
      <button class="clash-btn green block" id="py-claim">✅ Mark Solved & Claim Loot (+95🪙 +3 Shards)</button>
    </div>`, (m) => {
      m.querySelector("#m-x").onclick = AC.closeModal;
      const out = m.querySelector("#py-out");
      m.querySelector("#py-run").onclick = async () => {
        out.hidden = false;
        out.textContent = "Booting Pyodide Python runtime…";
        try {
          if (window.Py && typeof window.Py.run === "function") {
            const res = await window.Py.run(m.querySelector("#py-code").value);
            out.textContent = (res.out || "") + (res.err ? "\nERR: " + res.err : "") || "(No output)";
          } else {
            out.textContent = "Python worker unavailable in this context.";
          }
        } catch (e) {
          out.textContent = "Error: " + e.message;
        }
      };
      m.querySelector("#py-sol").onclick = async () => {
        const box = m.querySelector("#sol-box");
        box.hidden = false;
        box.innerHTML = "Loading solution walkthrough…";
        try {
          const r = await fetch(`data/sol/${encodeURIComponent(p.id)}.json`);
          if (!r.ok) throw new Error("Walkthrough not found");
          const data = await r.json();
          const approaches = Array.isArray(data) ? data : (data.approaches || [data]);
          box.innerHTML = approaches.map((a) => `<div class="clash-panel" style="margin-bottom:8px">
            <div style="font-weight:900;color:#fde68a">${AC.esc(a.name || a.title || "Optimal Approach")}</div>
            ${a.time || a.space ? `<div style="font-size:11px;color:#93c5fd">${AC.esc(a.time || "")} ${AC.esc(a.space || "")}</div>` : ""}
            <div>${mdToHtml(a.note || a.why || a.explain || "")}</div>
            ${a.code ? `<pre><code>${AC.esc(a.code)}</code></pre>` : ""}
          </div>`).join("");
        } catch (e) {
          box.innerHTML = `<div class="clash-panel">Pattern: <b>${AC.esc(p.pattern)}</b>. Try applying the template from Patterns & Ref!</div>`;
        }
      };
      m.querySelector("#py-claim").onclick = () => {
        const res = AC.State.markStudyDone("problem", p.id, p.pattern);
        rewardToast(res, p.title);
        AC.closeModal();
        if (onSolved) onSolved();
      };
    });
  }

  // 2. FOUNDATIONS (27 Lessons)
  function viewLessons(host) {
    const S = AC.State.get();
    host.innerHTML = `<div class="screen-pad">
      ${backHeader("Foundations", `${Object.keys(S.doneLessons).length}/${(DSA.LESSONS || []).length}`)}
      <div style="display:flex;flex-direction:column;gap:6px">
        ${(DSA.LESSONS || []).map((l, i) => `<button class="list-item" data-lid="${AC.esc(l.id)}">
          <div>
            <div class="li-title">${S.doneLessons[l.id] ? "✅ " : ""}${i + 1}. ${AC.esc(l.title)}</div>
            <div class="li-sub">${AC.esc(l.unit || "")} · ~${l.min || 10} min</div>
          </div>
          <span class="pill-badge gold">+55🪙</span>
        </button>`).join("")}
      </div>
    </div>`;
    wireBack(host);
    host.querySelectorAll("[data-lid]").forEach((b) => {
      b.onclick = () => {
        const l = DSA.LESSONS.find((x) => x.id === b.dataset.lid);
        AC.openModal(`<div style="display:flex;flex-direction:column;gap:10px">
          <div class="modal-hdr">
            <div style="font-family:var(--font-display);font-size:15px;font-weight:900">${AC.esc(l.title)}</div>
            <button class="modal-close" id="m-x">✕</button>
          </div>
          <div class="study-body">${mdToHtml(l.body)}</div>
          <button class="clash-btn green block" id="l-done">✅ Complete Lesson (+55🪙 +45💧)</button>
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
        ${backHeader("Visual Course", list.length + " chapters")}
        <input class="search-input" id="g-q" placeholder="Search 256 visual chapters…" value="${AC.esc(q)}">
        <div class="chip-row">
          ${[["all", "All (256)"], ["algo", "DSA"], ["sd", "System Design"], ["math", "Math"]].map(([k, lbl]) => `<button class="chip ${course === k ? "active" : ""}" data-c="${k}">${lbl}</button>`).join("")}
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">
          ${list.slice(0, 70).map((g) => `<button class="list-item" data-gid="${AC.esc(g.id)}">
            <div>
              <div class="li-title">${S.doneGuide[g.id] ? "✅ " : ""}${AC.esc(g.title)}</div>
              <div class="li-sub">${AC.esc(g.group || "")} · ${(g.steps || []).length} steps</div>
            </div>
            <span class="pill-badge elixir">+55🪙</span>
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
            AC.openModal(`<div style="display:flex;flex-direction:column;gap:10px">
              <div class="modal-hdr">
                <div>
                  <div style="font-family:var(--font-display);font-size:15px;font-weight:900">${AC.esc(g.title)}</div>
                  <div style="font-size:11px;color:#93c5fd">Step ${stepIdx + 1} / ${Math.max(1, steps.length)} · ${AC.esc(st.k || "Concept")}</div>
                </div>
                <button class="modal-close" id="m-x">✕</button>
              </div>
              <div class="clash-panel">
                <div style="font-weight:900;color:#fde68a;margin-bottom:6px">${AC.esc(st.t || "")}</div>
                <div class="study-body">${mdToHtml(st.x || "")}</div>
                ${st.n ? `<div style="margin-top:8px;padding:8px;border-radius:10px;background:rgba(56,189,248,0.12);font-size:12px;color:#bae6fd">💡 ${AC.esc(Array.isArray(st.n) ? st.n[1] : st.n)}</div>` : ""}
              </div>
              <div class="action-grid-2">
                <button class="clash-btn blue sm block" id="gs-prev" ${stepIdx === 0 ? "disabled" : ""}>← Prev</button>
                ${stepIdx < steps.length - 1
                  ? `<button class="clash-btn gold sm block" id="gs-next">Next Step →</button>`
                  : `<button class="clash-btn green sm block" id="gs-done">✅ Claim Loot</button>`}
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
        ${backHeader("Topic Library", list.length + " pages")}
        <input class="search-input" id="t-q" placeholder="Search 144 topics (OS, DBMS, Graphs, DP, Net…)" value="${AC.esc(q)}">
        <div class="chip-row">
          ${groups.map((g) => `<button class="chip ${grp === g ? "active" : ""}" data-g="${AC.esc(g)}">${AC.esc(g)}</button>`).join("")}
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">
          ${list.slice(0, 75).map((t) => `<button class="list-item" data-tid="${AC.esc(t.id)}">
            <div>
              <div class="li-title">${S.doneTopics[t.id] ? "✅ " : ""}${AC.esc(t.title)}</div>
              <div class="li-sub">${AC.esc(t.group)} ${t.cost ? "· " + AC.esc(t.cost) : ""}</div>
            </div>
            <span class="pill-badge gold">+55🪙</span>
          </button>`).join("")}
        </div>
      </div>`;
      wireBack(host);
      host.querySelector("#t-q").oninput = (e) => { q = e.target.value; draw(); };
      host.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { grp = b.dataset.g; draw(); }));
      host.querySelectorAll("[data-tid]").forEach((b) => {
        b.onclick = () => {
          const t = DSA.TOPICS.find((x) => x.id === b.dataset.tid);
          AC.openModal(`<div style="display:flex;flex-direction:column;gap:10px">
            <div class="modal-hdr">
              <div>
                <div style="font-family:var(--font-display);font-size:15px;font-weight:900">${AC.esc(t.title)}</div>
                <div style="font-size:11px;color:#93c5fd">${AC.esc(t.group)} · ${AC.esc(t.cost || "")}</div>
              </div>
              <button class="modal-close" id="m-x">✕</button>
            </div>
            <div class="study-body">${mdToHtml(t.body)}</div>
            <button class="clash-btn green block" id="t-done">✅ Master Topic (+55🪙 +45💧)</button>
          </div>`, (m) => {
            m.querySelector("#m-x").onclick = AC.closeModal;
            m.querySelector("#t-done").onclick = () => {
              rewardToast(AC.State.markStudyDone("topic", t.id), t.title);
              AC.closeModal();
              draw();
            };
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
        ${backHeader("Why Ladders", list.length + " ladders")}
        <div class="chip-row">${groups.map((g) => `<button class="chip ${grp === g ? "active" : ""}" data-g="${AC.esc(g)}">${AC.esc(g)}</button>`).join("")}</div>
        <div style="display:flex;flex-direction:column;gap:6px">
          ${list.map((w) => `<button class="list-item" data-wid="${AC.esc(w.id)}">
            <div>
              <div class="li-title">${S.doneWhy[w.id] ? "✅ " : ""}${AC.esc(w.title)}</div>
              <div class="li-sub">${AC.esc(w.group)} · ${w.rungs.length} rungs</div>
            </div>
            <span class="pill-badge elixir">+45💧</span>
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
            AC.openModal(`<div style="display:flex;flex-direction:column;gap:10px">
              <div class="modal-hdr">
                <div style="font-family:var(--font-display);font-size:15px;font-weight:900">${AC.esc(w.title)}</div>
                <button class="modal-close" id="m-x">✕</button>
              </div>
              ${w.rungs.slice(0, shown).map((r, i) => `<div class="clash-panel">
                <div style="font-weight:900;color:#fde68a;font-size:12px">Rung ${i + 1}: ${AC.esc(r.q)}</div>
                <div class="study-body" style="margin-top:5px">${mdToHtml(r.a)}</div>
              </div>`).join("")}
              ${shown < w.rungs.length
                ? `<button class="clash-btn blue block" id="w-more">Ask Why Again (Rung ${shown + 1}/${w.rungs.length}) ↓</button>`
                : `<button class="clash-btn green block" id="w-done">✅ Top of Ladder! Claim Loot</button>`}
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
        body = (DSA.PATTERN_MAP || []).map((p) => `<div class="clash-panel">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <b style="color:#fde68a">${AC.esc(p.short || p.id)}</b>
            <span class="pill-badge">${AC.esc(p.cost)}</span>
          </div>
          <div style="font-size:12px;color:#93c5fd;margin-top:4px">Clue: ${AC.esc(p.clue)}</div>
          <div style="font-size:12px;color:#cbd5e1;margin-top:4px">${AC.esc(p.idea)}</div>
        </div>`).join("");
      } else if (tab === "picker") {
        body = (DSA.PICKER || []).map((q, i) => `<div class="clash-panel">
          <div style="font-weight:900;color:#fde68a;font-size:13px">${i + 1}. ${AC.esc(q.q)}</div>
          <div style="display:flex;flex-direction:column;gap:5px;margin-top:6px">
            ${(q.a || []).map((opt) => `<div style="font-size:12px;background:rgba(6,14,32,.6);padding:6px 8px;border-radius:8px">
              <b style="color:#7dd3fc">${AC.esc(opt[0])}</b> → <b>${AC.esc(opt[1])}</b>: ${AC.esc(opt[2])}
            </div>`).join("")}
          </div>
        </div>`).join("");
      } else {
        body = `<div class="clash-panel">
          <div class="section-title" style="margin-bottom:6px">Big-O Growth Rates</div>
          ${(DSA.GROWTH || []).map((g) => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:12px">
            <b style="color:#fde68a">${AC.esc(g[0])}</b><span style="color:#cbd5e1">${AC.esc(g[1] || "")} · ${AC.esc(g[2] || "")}</span>
          </div>`).join("")}
        </div>
        <div class="clash-panel">
          <div class="section-title" style="margin-bottom:6px">Sorting Algorithms</div>
          ${(DSA.SORT_TABLE || []).map((s) => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:12px">
            <b>${AC.esc(s[0])}</b><span style="color:#93c5fd">Avg ${AC.esc(s[2])} · Space ${AC.esc(s[4])}</span>
          </div>`).join("")}
        </div>`;
      }
      host.innerHTML = `<div class="screen-pad">
        ${backHeader("Patterns & Ref", "18 Patterns")}
        <div class="chip-row">
          <button class="chip ${tab === "map" ? "active" : ""}" data-t="map">18 Pattern Map</button>
          <button class="chip ${tab === "picker" ? "active" : ""}" data-t="picker">13-Q Picker</button>
          <button class="chip ${tab === "ref" ? "active" : ""}" data-t="ref">Big-O & Sort Ref</button>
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
      ${backHeader("SQL Foundry", `${Object.keys(S.doneSql).length}/${(DSA.SQL_EX || []).length}`)}
      <div style="display:flex;flex-direction:column;gap:6px">
        ${(DSA.SQL_EX || []).map((s) => `<button class="list-item" data-sid="${AC.esc(s.id)}">
          <div>
            <div class="li-title">${S.doneSql[s.id] ? "✅ " : ""}${AC.esc(s.title)}</div>
            <div class="li-sub">${AC.esc(s.group)} · DB: ${AC.esc(s.db)}</div>
          </div>
          <span class="pill-badge elixir">+85💧</span>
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
    AC.openModal(`<div style="display:flex;flex-direction:column;gap:10px">
      <div class="modal-hdr">
        <div>
          <div style="font-family:var(--font-display);font-size:15px;font-weight:900">${AC.esc(s.title)}</div>
          <div style="font-size:11px;color:#93c5fd">${AC.esc(s.group)} · Table DB: ${AC.esc(s.db)}</div>
        </div>
        <button class="modal-close" id="m-x">✕</button>
      </div>
      <div class="study-body">${mdToHtml(s.task)}</div>
      <textarea class="code-editor" id="sql-in" placeholder="SELECT ... FROM ...;" style="min-height:95px"></textarea>
      <div class="action-grid-2">
        <button class="clash-btn blue sm block" id="sql-hint">💡 Hint</button>
        <button class="clash-btn elixir sm block" id="sql-sol">📖 Show SQL</button>
      </div>
      <div class="study-body" id="sql-reveal" hidden></div>
      <button class="clash-btn green block" id="sql-check">✅ Verify & Claim (+85💧)</button>
    </div>`, (m) => {
      m.querySelector("#m-x").onclick = AC.closeModal;
      const rev = m.querySelector("#sql-reveal");
      m.querySelector("#sql-hint").onclick = () => { rev.hidden = false; rev.innerHTML = `<div class="clash-panel">💡 ${AC.esc(s.hint)}</div>`; };
      m.querySelector("#sql-sol").onclick = () => { rev.hidden = false; rev.innerHTML = `<pre><code>${AC.esc(s.sol)}</code></pre><div>${mdToHtml(s.why || "")}</div>`; };
      m.querySelector("#sql-check").onclick = () => {
        const val = m.querySelector("#sql-in").value.trim().toLowerCase();
        if (val && !val.includes("select") && !val.includes("with")) {
          AC.toast("Write a SQL query (or inspect Show SQL)!");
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
        <div class="chip-row">${decks.map((d) => `<button class="chip ${curDeck === d ? "active" : ""}" data-dk="${AC.esc(d)}">${AC.esc(d)}</button>`).join("")}</div>
        <div class="clash-panel" id="fc-card" style="min-height:210px;display:flex;flex-direction:column;justify-content:center;gap:10px;cursor:pointer;text-align:center">
          <span class="pill-badge ${flipped ? "green" : "gold"}" style="align-self:center">${flipped ? "ANSWER" : "TAP TO FLIP"}</span>
          <div style="font-size:15px;font-weight:900;line-height:1.45">${AC.esc(flipped ? a : q)}</div>
        </div>
        <div class="action-grid-2">
          <button class="clash-btn blue block" id="fc-prev">← Prev</button>
          <button class="clash-btn green block" id="fc-know">✅ Got It (+55🪙)</button>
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
      ${backHeader("System Design", "6 Labs · 10 Prompts")}
      <div class="section-title">⚙️ Interactive Design Labs</div>
      ${(DSA.LAB || []).map((l) => `<button class="list-item" data-lab="${AC.esc(l.id)}">
        <div>
          <div class="li-title">${S.doneLab[l.id] ? "✅ " : ""}${AC.esc(l.title)}</div>
          <div class="li-sub">${AC.esc(l.diff)} · Palette: ${(l.palette || []).join(", ")}</div>
        </div>
        <span class="pill-badge gold">+110🪙</span>
      </button>`).join("")}
      <div class="section-title" style="margin-top:8px">📐 Design Practice Prompts</div>
      ${(DSA.SD_PROMPTS || []).map((p) => `<button class="list-item" data-sdp="${AC.esc(p.id)}">
        <div>
          <div class="li-title">${AC.esc(p.title)}</div>
          <div class="li-sub">${AC.esc(p.scale || p.ask || "").slice(0, 72)}…</div>
        </div>
        <span class="pill-badge elixir">View →</span>
      </button>`).join("")}
    </div>`;
    wireBack(host);
    host.querySelectorAll("[data-lab]").forEach((b) => {
      b.onclick = () => {
        const l = DSA.LAB.find((x) => x.id === b.dataset.lab);
        AC.openModal(`<div style="display:flex;flex-direction:column;gap:10px">
          <div class="modal-hdr">
            <div style="font-family:var(--font-display);font-size:15px;font-weight:900">⚙️ ${AC.esc(l.title)}</div>
            <button class="modal-close" id="m-x">✕</button>
          </div>
          <div class="study-body">${mdToHtml(l.brief || l.ask)}</div>
          <div class="clash-panel">
            <div style="font-size:11px;font-weight:900;color:#fde68a;margin-bottom:6px">ARCHITECTURE COMPONENTS</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">${(l.palette || []).map((n) => `<span class="pill-badge">${AC.esc(n.toUpperCase())}</span>`).join("")}</div>
          </div>
          <button class="clash-btn green block" id="lab-done">Complete Lab (+110 Gold)</button>
        </div>`, (m) => {
          m.querySelector("#m-x").onclick = AC.closeModal;
          m.querySelector("#lab-done").onclick = () => { rewardToast(AC.State.markStudyDone("lab", l.id), l.title); AC.closeModal(); viewLab(host); };
        });
      };
    });
    host.querySelectorAll("[data-sdp]").forEach((b) => {
      b.onclick = () => {
        const p = DSA.SD_PROMPTS.find((x) => x.id === b.dataset.sdp);
        AC.openModal(`<div style="display:flex;flex-direction:column;gap:10px">
          <div class="modal-hdr">
            <div style="font-family:var(--font-display);font-size:15px;font-weight:900">${AC.esc(p.title)}</div>
            <button class="modal-close" id="m-x">✕</button>
          </div>
          <div class="study-body"><p>${AC.esc(p.ask)}</p><p><b>Scale:</b> ${AC.esc(p.scale || "")}</p>
            <h3>Key Talking Points</h3>${(p.keys || []).map((k) => `<p>• ${AC.esc(k)}</p>`).join("")}
          </div>
          <button class="clash-btn green block" id="sdp-done">✅ Practiced (+110🪙)</button>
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
      ${backHeader("Interview Tavern", "UMPIRE & 32 BQ")}
      <div class="clash-panel" style="text-align:center">
        <div style="font-size:11px;color:#93c5fd;font-weight:800">TIMED MOCK INTERVIEW</div>
        <div id="iv-clock" style="font-family:var(--font-display);font-size:32px;font-weight:900;color:#fde047;margin:6px 0">${fmt(secs)}</div>
        <div class="action-grid-2">
          <button class="clash-btn gold sm block" id="iv-toggle">▶ Start 45m Raid</button>
          <button class="clash-btn elixir sm block" id="iv-pick">🎲 Random Problem</button>
        </div>
        <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;margin-top:8px">
          ${(DSA.UMPIRE || []).map((u) => `<span class="pill-badge">${AC.esc(u[0])}: ${AC.esc(u[1])}</span>`).join("")}
        </div>
      </div>
      <div class="section-title">🎙️ Behavioral Story Bank (${(DSA.BQ || []).length} Qs)</div>
      <div style="display:flex;flex-direction:column;gap:6px">
        ${(DSA.BQ || []).map((bq, i) => `<button class="list-item" data-bq="${i}">
          <div>
            <div class="li-title">${S.doneStories["bq" + i] ? "✅ " : ""}${AC.esc(bq[1])}</div>
            <div class="li-sub">Theme: ${AC.esc(bq[0])}</div>
          </div>
          <span class="pill-badge gold">+55🪙</span>
        </button>`).join("")}
      </div>
    </div>`;
    wireBack(host);
    host.querySelector("#iv-toggle").onclick = (e) => {
      running = !running;
      e.target.textContent = running ? "⏸ Pause" : "▶ Resume";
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
        AC.openModal(`<div style="display:flex;flex-direction:column;gap:10px">
          <div class="modal-hdr">
            <span class="pill-badge gold">STAR STORY · ${AC.esc(bq[0].toUpperCase())}</span>
            <button class="modal-close" id="m-x">✕</button>
          </div>
          <div style="font-size:14px;font-weight:900">${AC.esc(bq[1])}</div>
          <textarea class="code-editor" style="min-height:110px" placeholder="Situation → Task → Action → Result…"></textarea>
          <button class="clash-btn green block" id="bq-done">✅ Save Story (+55🪙)</button>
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
      wrap.innerHTML = arr.map((v, i) => `<div style="flex:1;height:${v}%;background:${i === hi ? "#fde047" : i === hi2 ? "#fb4cff" : "linear-gradient(180deg,#3ea0ff,#0f62d6)"};border-radius:4px 4px 0 0;transition:height 80ms"></div>`).join("");
    }
    host.innerHTML = `<div class="screen-pad">
      ${backHeader("Visualizer", "Live Animation")}
      <div class="clash-panel">
        <div id="vz-bars" style="height:190px;display:flex;align-items:flex-end;gap:3px;padding:8px;background:#060d1e;border-radius:12px"></div>
        <div class="action-grid-2" style="margin-top:10px">
          <button class="clash-btn gold sm block" id="vz-bubble">Bubble Sort</button>
          <button class="clash-btn elixir sm block" id="vz-quick">Quick Sort</button>
        </div>
        <button class="clash-btn blue sm block" id="vz-shuf" style="margin-top:8px">Shuffle Array</button>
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
    host.innerHTML = `<div class="screen-pad">
      ${backHeader("12-Week Campaign", "Study Plan")}
      ${(DSA.WEEKS || []).map((w, i) => `<div class="clash-panel">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <b style="color:#fde68a">Week ${i + 1}: ${AC.esc(w.title || w.t || w[0] || "Stage " + (i + 1))}</b>
          <span class="pill-badge">Campaign</span>
        </div>
        <div style="font-size:12px;color:#cbd5e1;margin-top:4px">${AC.esc(w.focus || w.d || w[1] || JSON.stringify(w).slice(0, 120))}</div>
      </div>`).join("")}
    </div>`;
    wireBack(host);
  }

  AC.Codex = { renderCodex, openProblemModal, openSqlModal };
})();
