/* Algo Clash v2: Guided Learning Campaign & Interactive Multi-Step Quest Engine
   Built on Habgood's Intrinsic Integration + Duolingo/Brilliant/AlgoMind mobile teaching */
(function () {
  const AC = (window.AC = window.AC || {});
  const DSA = window.DSA || {};

  let activeChapter = "foundations";

  function mdShort(src) {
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

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* =========================================================
     MAIN LEARN SCREEN (GUIDED CAMPAIGN PATH FIRST!)
     ========================================================= */
  function renderLearn(host) {
    const S = AC.State.get();
    const sum = AC.State.masterySummary();
    const next = AC.State.getNextQuest();

    const chapters = [
      { id: "foundations", label: `1. Foundations (${sum.counts.lessons.done}/${sum.counts.lessons.total})` },
      { id: "patterns", label: `2. 18 Patterns (${sum.counts.patterns.done}/${sum.counts.patterns.total})` },
      { id: "sql", label: `3. SQL (${sum.counts.sql.done}/${sum.counts.sql.total})` },
      { id: "design", label: `4. System Design (${sum.counts.labs.done}/${sum.counts.labs.total})` }
    ];

    host.innerHTML = `<div class="screen-pad">
      <div class="arena-hero" style="text-align:left;padding:16px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <span class="pill-badge gold">UP NEXT · ${AC.esc(next.chapter.toUpperCase())}</span>
          <span class="pill-badge green">${sum.done} Mastered</span>
        </div>
        <div style="font-family:var(--font-display);font-size:19px;font-weight:900;line-height:1.2;margin-bottom:4px">
          ${AC.esc(next.item ? (next.item.title || next.item.id) : "Start Learning")}
        </div>
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:12px">${AC.esc(next.subtitle)}</div>
        <button class="clash-btn gold block" id="btn-continue-quest">
          ${AC.ico("bolt", 16)} Start Interactive Quest (+80–120 XP)
        </button>
      </div>

      <div class="chapter-tabs" id="chapter-tabs">
        ${chapters.map((c) => `<button class="chapter-pill ${activeChapter === c.id ? "active" : ""}" data-ch="${c.id}">${c.label}</button>`).join("")}
      </div>

      <div class="campaign-path" id="campaign-list"></div>
    </div>`;

    host.querySelector("#btn-continue-quest").onclick = () => {
      AC.Audio.click();
      if (next.kind === "lesson") launchLessonQuest(host, next.item);
      else if (next.kind === "pattern") launchPatternQuest(host, next.item);
      else if (next.kind === "sql") launchSqlQuest(host, next.item);
    };

    host.querySelectorAll("[data-ch]").forEach((btn) => {
      btn.onclick = () => {
        AC.Audio.click();
        activeChapter = btn.dataset.ch;
        renderLearn(host);
      };
    });

    renderChapterNodes(host, host.querySelector("#campaign-list"));
  }

  function renderChapterNodes(host, listEl) {
    const S = AC.State.get();

    if (activeChapter === "foundations") {
      const lessons = DSA.LESSONS || [];
      let foundCurrent = false;
      listEl.innerHTML = lessons.map((l, idx) => {
        const done = !!S.doneLessons[l.id];
        const isCurrent = !done && !foundCurrent;
        if (isCurrent) foundCurrent = true;
        return `<button class="path-node ${done ? "done" : isCurrent ? "current" : ""}" data-lesson="${l.id}">
          <div class="node-badge">${done ? "✓" : idx + 1}</div>
          <div class="node-meta">
            <div class="node-kicker">${AC.esc(l.unit)} · ${(l.quiz || []).length} Checks</div>
            <div class="node-title">${AC.esc(l.title)}</div>
            <div class="node-sub">${done ? "Mastered · Tap to replay" : isCurrent ? "Current Quest · Interactive cards + quiz" : `${l.min || 8} min guided quest`}</div>
          </div>
          <span class="pill-badge ${done ? "green" : "gold"}">${done ? "Done" : "+80 XP"}</span>
        </button>`;
      }).join("");
      listEl.querySelectorAll("[data-lesson]").forEach((b) => {
        b.onclick = () => {
          const l = lessons.find((x) => x.id === b.dataset.lesson);
          if (l) { AC.Audio.click(); launchLessonQuest(host, l); }
        };
      });
      return;
    }

    if (activeChapter === "patterns") {
      const pats = DSA.PATTERN_MAP || [];
      let foundCurrent = false;
      listEl.innerHTML = pats.map((p, idx) => {
        const done = !!S.donePatterns[p.id];
        const isCurrent = !done && !foundCurrent;
        if (isCurrent) foundCurrent = true;
        const probCnt = (DSA.PROBLEMS || []).filter((x) => x.pattern === p.id).length;
        return `<button class="path-node ${done ? "done" : isCurrent ? "current" : ""}" data-pat="${AC.esc(p.id)}">
          <div class="node-badge">${done ? "✓" : idx + 1}</div>
          <div class="node-meta">
            <div class="node-kicker">${AC.esc(p.cost)} · ${probCnt} Problems</div>
            <div class="node-title">${AC.esc(p.id)}</div>
            <div class="node-sub">${AC.esc((p.clue || "").slice(0, 68))}</div>
          </div>
          <span class="pill-badge ${done ? "green" : "gold"}">${done ? "Done" : "+120 XP"}</span>
        </button>`;
      }).join("");
      listEl.querySelectorAll("[data-pat]").forEach((b) => {
        b.onclick = () => {
          const p = pats.find((x) => x.id === b.dataset.pat);
          if (p) { AC.Audio.click(); launchPatternQuest(host, p); }
        };
      });
      return;
    }

    if (activeChapter === "sql") {
      const list = DSA.SQL_EX || [];
      let foundCurrent = false;
      listEl.innerHTML = list.map((q, idx) => {
        const done = !!S.doneSql[q.id];
        const isCurrent = !done && !foundCurrent;
        if (isCurrent) foundCurrent = true;
        return `<button class="path-node ${done ? "done" : isCurrent ? "current" : ""}" data-sql="${q.id}">
          <div class="node-badge">${done ? "✓" : idx + 1}</div>
          <div class="node-meta">
            <div class="node-kicker">${AC.esc(q.group)} · DB: ${AC.esc(q.db)}</div>
            <div class="node-title">${AC.esc(q.title)}</div>
            <div class="node-sub">${AC.esc((q.task || "").slice(0, 68))}</div>
          </div>
          <span class="pill-badge ${done ? "green" : "gold"}">${done ? "Done" : "+70 XP"}</span>
        </button>`;
      }).join("");
      listEl.querySelectorAll("[data-sql]").forEach((b) => {
        b.onclick = () => {
          const q = list.find((x) => x.id === b.dataset.sql);
          if (q) { AC.Audio.click(); launchSqlQuest(host, q); }
        };
      });
      return;
    }

    if (activeChapter === "design") {
      const labs = DSA.LAB || [];
      const prompts = DSA.SD_PROMPTS || [];
      listEl.innerHTML =
        labs.map((l, idx) => {
          const done = !!S.doneLabs[l.id];
          return `<button class="path-node ${done ? "done" : idx === 0 ? "current" : ""}" data-lab="${l.id}">
            <div class="node-badge">${done ? "✓" : "L" + (idx + 1)}</div>
            <div class="node-meta">
              <div class="node-kicker">Architecture Lab · ${(l.palette || []).length} Components</div>
              <div class="node-title">${AC.esc(l.title)}</div>
              <div class="node-sub">${AC.esc((l.ask || "").slice(0, 68))}</div>
            </div>
            <span class="pill-badge ${done ? "green" : "gold"}">${done ? "Done" : "+110 XP"}</span>
          </button>`;
        }).join("") +
        prompts.map((p, idx) => {
          const done = !!S.doneLabs["sdp:" + p.id];
          return `<button class="path-node ${done ? "done" : ""}" data-sdp="${p.id}">
            <div class="node-badge">${done ? "✓" : "P" + (idx + 1)}</div>
            <div class="node-meta">
              <div class="node-kicker">System Prompt · ${AC.esc(p.scale || "Scale")}</div>
              <div class="node-title">${AC.esc(p.title)}</div>
              <div class="node-sub">${AC.esc((p.ask || "").slice(0, 68))}</div>
            </div>
            <span class="pill-badge ${done ? "green" : "blue"}">${done ? "Done" : "+110 XP"}</span>
          </button>`;
        }).join("");

      listEl.querySelectorAll("[data-lab]").forEach((b) => {
        b.onclick = () => {
          const l = labs.find((x) => x.id === b.dataset.lab);
          if (l) { AC.Audio.click(); launchDesignQuest(host, l, false); }
        };
      });
      listEl.querySelectorAll("[data-sdp]").forEach((b) => {
        b.onclick = () => {
          const p = prompts.find((x) => x.id === b.dataset.sdp);
          if (p) { AC.Audio.click(); launchDesignQuest(host, p, true); }
        };
      });
    }
  }

  /* =========================================================
     INTERACTIVE QUEST 1: FOUNDATIONS LESSON (Bite-Sized Cards + Real Quiz)
     ========================================================= */
  function splitLessonIntoChunks(body) {
    const raw = (body || "").trim().split(/\n(?=## )/);
    const chunks = [];
    raw.forEach((sec) => {
      if (sec.length <= 750) chunks.push(sec.trim());
      else {
        const parts = sec.split(/\n\n+/);
        let cur = "";
        parts.forEach((p) => {
          if ((cur + "\n\n" + p).length > 680 && cur) { chunks.push(cur.trim()); cur = p; }
          else cur = cur ? cur + "\n\n" + p : p;
        });
        if (cur) chunks.push(cur.trim());
      }
    });
    return chunks.filter(Boolean).slice(0, 5);
  }

  function launchLessonQuest(host, lesson) {
    const chunks = splitLessonIntoChunks(lesson.body);
    const quizzes = lesson.quiz || [];
    const steps = [
      ...chunks.map((c, i) => ({ type: "teach", title: `${lesson.title} (${i + 1}/${chunks.length})`, body: c })),
      ...quizzes.map((q, i) => ({ type: "quiz", id: `lesson:${lesson.id}:q${i}`, title: lesson.title, q }))
    ];
    runStepQuest(host, {
      title: lesson.title,
      steps,
      onComplete: () => {
        const res = AC.State.markStudyDone("lesson", lesson.id);
        showQuestVictory(host, lesson.title, res, () => renderLearn(host));
      },
      onExit: () => renderLearn(host)
    });
  }

  /* =========================================================
     INTERACTIVE QUEST 2: 18 PATTERN REALMS
     Step 1: Intuition -> Step 2: Pattern Spotter -> Step 3: Code-Block Assembly -> Step 4: Complexity -> Step 5: Real Problem
     ========================================================= */
  function buildCodeAssemblyStep(pattern) {
    const tpl = AC.State.getTemplate(pattern.tpl);
    if (!tpl) return null;
    const lines = tpl.split("\n").filter((l) => l.trim().length > 0 && !l.trim().startsWith("#"));
    if (lines.length < 4) return null;
    // Pick up to 3 core algorithmic lines (skip def signature)
    const candidates = [];
    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim().length >= 8) candidates.push(i);
    }
    const chosen = candidates.slice(0, Math.min(3, candidates.length));
    if (!chosen.length) return null;
    return {
      type: "code-build",
      title: `Assemble ${pattern.id}`,
      instruction: "Tap the shuffled Python lines in order to complete the real algorithm:",
      lines,
      blankIdx: chosen,
      why: `This is the core ${pattern.id} template (${pattern.cost}). ${pattern.idea}`
    };
  }

  function launchPatternQuest(host, pattern) {
    const allPats = DSA.PATTERN_MAP || [];
    const probs = (DSA.PROBLEMS || []).filter((p) => p.pattern === pattern.id);
    const sampleProb = probs.find((p) => p.core) || probs[0];
    const wrongPats = shuffle(allPats.filter((x) => x.id !== pattern.id)).slice(0, 3);
    const patOpts = shuffle([pattern.id, ...wrongPats.map((x) => x.id)]);
    const costOpts = shuffle([
      pattern.cost,
      ...shuffle(allPats.filter((x) => x.cost !== pattern.cost).map((x) => x.cost)).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3)
    ]);

    const steps = [
      {
        type: "teach",
        title: `Pattern Intuition · ${pattern.id}`,
        body: `### When to spot it\n${pattern.clue}\n\n### Core Idea\n${pattern.idea}\n\n### Target Complexity\n**${pattern.cost}**`
      }
    ];

    if (sampleProb) {
      steps.push({
        type: "quiz",
        id: `pat-spot:${pattern.id}`,
        title: "Spot the Pattern",
        q: {
          q: `Interview Prompt (${sampleProb.title}): "${(sampleProb.text || "").slice(0, 170)}" — Which pattern solves this cleanly?`,
          a: patOpts,
          ok: patOpts.indexOf(pattern.id),
          why: `${pattern.id} fits because: ${pattern.clue} ${pattern.idea}`
        }
      });
    }

    const codeStep = buildCodeAssemblyStep(pattern);
    if (codeStep) steps.push(codeStep);

    steps.push({
      type: "quiz",
      id: `pat-cost:${pattern.id}`,
      title: "Complexity Check",
      q: {
        q: `What is the optimal time & space complexity of ${pattern.id}?`,
        a: costOpts,
        ok: costOpts.indexOf(pattern.cost),
        why: `${pattern.id} achieves ${pattern.cost}. ${pattern.idea}`
      }
    });

    if (sampleProb) {
      steps.push({
        type: "problem-apply",
        title: `Apply It: ${sampleProb.title}`,
        problem: sampleProb
      });
    }

    runStepQuest(host, {
      title: pattern.id,
      steps,
      onComplete: () => {
        const res = AC.State.markStudyDone("pattern", pattern.id);
        showQuestVictory(host, `${pattern.id} Conquered`, res, () => renderLearn(host));
      },
      onExit: () => renderLearn(host)
    });
  }

  /* =========================================================
     INTERACTIVE QUEST 3: SQL TAP-TO-BUILD QUERY
     ========================================================= */
  function launchSqlQuest(host, sqlEx) {
    const cleanSol = (sqlEx.sol || "").replace(/;\s*$/, "").trim();
    const tokens = cleanSol.split(/\s+/);
    const steps = [
      {
        type: "sql-build",
        title: sqlEx.title,
        task: sqlEx.task,
        hint: sqlEx.hint,
        tokens,
        why: sqlEx.why || `Correct SQL: ${sqlEx.sol}`
      }
    ];
    runStepQuest(host, {
      title: sqlEx.title,
      steps,
      onComplete: () => {
        const res = AC.State.markStudyDone("sql", sqlEx.id);
        showQuestVictory(host, `SQL: ${sqlEx.title}`, res, () => renderLearn(host));
      },
      onExit: () => renderLearn(host)
    });
  }

  /* =========================================================
     INTERACTIVE QUEST 4: SYSTEM DESIGN LAB / PROMPT
     ========================================================= */
  function launchDesignQuest(host, item, isPrompt) {
    const steps = [
      {
        type: "teach",
        title: item.title,
        body: isPrompt
          ? `### Problem Statement\n${item.ask}\n\n### Target Scale\n${item.scale || ""}\n\n### Key Architecture Decisions\n${(item.keys || []).map((k) => "- " + k).join("\n")}`
          : `${item.brief || item.ask}\n\n### Core Building Blocks\n${(item.palette || []).map((c) => "- **" + c.toUpperCase() + "**").join("\n")}`
      }
    ];
    runStepQuest(host, {
      title: item.title,
      steps,
      onComplete: () => {
        const res = AC.State.markStudyDone("lab", isPrompt ? "sdp:" + item.id : item.id);
        showQuestVictory(host, item.title, res, () => renderLearn(host));
      },
      onExit: () => renderLearn(host)
    });
  }

  /* =========================================================
     UNIVERSAL INTERACTIVE STEP RUNNER
     ========================================================= */
  function runStepQuest(host, cfg) {
    let idx = 0;

    function renderStep() {
      const step = cfg.steps[idx];
      if (!step) return cfg.onComplete();
      const dots = cfg.steps.map((_, i) => `<div class="quest-dot ${i < idx ? "done" : i === idx ? "active" : ""}"></div>`).join("");

      if (step.type === "teach") {
        host.innerHTML = `<div class="screen-pad">
          <div class="quest-topbar">
            <button class="modal-close" id="q-exit">✕</button>
            <div class="quest-dots">${dots}</div>
            <span class="pill-badge">${idx + 1}/${cfg.steps.length}</span>
          </div>
          <div class="clash-panel">
            <div style="font-family:var(--font-display);font-size:16px;font-weight:900;color:#fde68a;margin-bottom:8px">${AC.esc(step.title)}</div>
            <div class="study-body">${mdShort(step.body)}</div>
          </div>
          <button class="clash-btn gold block" id="q-next">${idx === cfg.steps.length - 1 ? "Complete Quest" : "Got It · Next →"}</button>
        </div>`;
        host.querySelector("#q-exit").onclick = cfg.onExit;
        host.querySelector("#q-next").onclick = () => { AC.Audio.click(); idx++; renderStep(); };
        return;
      }

      if (step.type === "quiz") {
        const q = step.q;
        host.innerHTML = `<div class="screen-pad">
          <div class="quest-topbar">
            <button class="modal-close" id="q-exit">✕</button>
            <div class="quest-dots">${dots}</div>
            <span class="pill-badge gold">CHECK</span>
          </div>
          <div class="clash-panel">
            <div style="font-size:11px;font-weight:900;color:#93c5fd;margin-bottom:6px">${AC.esc(step.title.toUpperCase())}</div>
            <div style="font-size:14.5px;font-weight:800;line-height:1.4;margin-bottom:12px">${mdShort(q.q)}</div>
            <div style="display:flex;flex-direction:column;gap:8px" id="q-opts">
              ${q.a.map((opt, i) => `<button class="choice-btn" data-i="${i}">${mdShort(opt)}</button>`).join("")}
            </div>
            <div id="q-fb" style="margin-top:10px"></div>
          </div>
          <button class="clash-btn gold block" id="q-next" style="display:none">Continue →</button>
        </div>`;
        host.querySelector("#q-exit").onclick = cfg.onExit;
        const btns = host.querySelectorAll("[data-i]");
        btns.forEach((b) => {
          b.onclick = () => {
            const pick = Number(b.dataset.i);
            const right = pick === q.ok;
            btns.forEach((x) => { x.disabled = true; });
            b.classList.add(right ? "correct" : "wrong");
            if (!right) btns[q.ok].classList.add("correct");

            if (right) {
              AC.Audio.elixir();
              AC.floatPop("+25 XP", "#4ade80");
            } else {
              AC.Audio.wrong();
              AC.State.recordMistake({
                id: step.id,
                kind: "quiz",
                title: step.title,
                prompt: q.q,
                options: q.a,
                ok: q.ok,
                why: q.why
              });
            }
            host.querySelector("#q-fb").innerHTML = `<div class="explain-box ${right ? "" : "wrong"}">
              <b>${right ? "Correct!" : "Not quite — added to Review Weak Spots:"}</b><br>${mdShort(q.why || "")}
            </div>`;
            const nextBtn = host.querySelector("#q-next");
            nextBtn.style.display = "flex";
            nextBtn.onclick = () => { AC.Audio.click(); idx++; renderStep(); };
          };
        });
        return;
      }

      if (step.type === "code-build") {
        const expected = step.blankIdx.map((li) => step.lines[li]);
        const filled = step.blankIdx.map(() => null);
        const chips = shuffle(expected.map((txt, i) => ({ id: i, txt })));

        function paintCode() {
          const stageHtml = step.lines.map((line, li) => {
            const slotPos = step.blankIdx.indexOf(li);
            if (slotPos === -1) return AC.esc(line);
            const val = filled[slotPos];
            return `<span class="code-slot-line ${val ? "filled" : ""}" data-slot="${slotPos}">${val ? AC.esc(val.txt) : `[ Tap line ${slotPos + 1} from below ]`}</span>`;
          }).join("\n");

          host.innerHTML = `<div class="screen-pad">
            <div class="quest-topbar">
              <button class="modal-close" id="q-exit">✕</button>
              <div class="quest-dots">${dots}</div>
              <span class="pill-badge elixir">CODE BUILDER</span>
            </div>
            <div class="clash-panel">
              <div style="font-family:var(--font-display);font-size:15px;font-weight:900;color:#fde68a;margin-bottom:4px">${AC.esc(step.title)}</div>
              <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px">${AC.esc(step.instruction)}</div>
              <div class="code-stage">${stageHtml}</div>
              <div style="font-size:11px;font-weight:800;color:#93c5fd;margin:10px 0 6px">TAP LINES IN ORDER:</div>
              <div class="token-tray">
                ${chips.map((c) => {
                  const used = filled.some((f) => f && f.id === c.id);
                  return `<button class="code-chip ${used ? "used" : ""}" data-chip="${c.id}">${AC.esc(c.txt.trim())}</button>`;
                }).join("")}
              </div>
              <div id="cb-fb" style="margin-top:10px"></div>
            </div>
            <div class="action-grid-2">
              <button class="clash-btn blue sm block" id="cb-clear">Reset</button>
              <button class="clash-btn green sm block" id="cb-check">Check Code</button>
            </div>
            <button class="clash-btn gold block" id="q-next" style="display:none">Continue →</button>
          </div>`;

          host.querySelector("#q-exit").onclick = cfg.onExit;
          host.querySelectorAll("[data-chip]").forEach((btn) => {
            btn.onclick = () => {
              const cid = Number(btn.dataset.chip);
              const emptyIdx = filled.indexOf(null);
              if (emptyIdx === -1) return;
              AC.Audio.click();
              filled[emptyIdx] = chips.find((x) => x.id === cid);
              paintCode();
            };
          });
          host.querySelectorAll("[data-slot]").forEach((sl) => {
            sl.onclick = () => {
              const sp = Number(sl.dataset.slot);
              if (filled[sp]) { AC.Audio.click(); filled[sp] = null; paintCode(); }
            };
          });
          host.querySelector("#cb-clear").onclick = () => { AC.Audio.click(); filled.fill(null); paintCode(); };
          host.querySelector("#cb-check").onclick = () => {
            if (filled.some((x) => !x)) { AC.toast("Fill all blanks first!"); return; }
            const ok = filled.every((f, i) => f.txt.trim() === expected[i].trim());
            if (ok) {
              AC.Audio.upgrade();
              AC.floatPop("CODE VERIFIED!", "#4ade80");
              host.querySelector("#cb-fb").innerHTML = `<div class="explain-box"><b>Algorithm Assembled!</b><br>${AC.esc(step.why)}</div>`;
              const nb = host.querySelector("#q-next");
              nb.style.display = "flex";
              nb.onclick = () => { AC.Audio.click(); idx++; renderStep(); };
            } else {
              AC.Audio.wrong();
              host.querySelector("#cb-fb").innerHTML = `<div class="explain-box wrong"><b>Line order mismatch.</b> Tap a filled slot to clear it and try again, or check the exact order:<br><pre style="margin-top:6px"><code>${AC.esc(expected.map((x) => x.trim()).join("\n"))}</code></pre></div>`;
            }
          };
        }
        paintCode();
        return;
      }

      if (step.type === "sql-build") {
        const picked = [];
        const chips = shuffle(step.tokens.map((t, i) => ({ id: i, txt: t })));

        function paintSql() {
          host.innerHTML = `<div class="screen-pad">
            <div class="quest-topbar">
              <button class="modal-close" id="q-exit">✕</button>
              <div class="quest-dots">${dots}</div>
              <span class="pill-badge elixir">SQL BUILDER</span>
            </div>
            <div class="clash-panel">
              <div style="font-family:var(--font-display);font-size:15px;font-weight:900;color:#fde68a;margin-bottom:4px">${AC.esc(step.title)}</div>
              <div style="font-size:13px;color:#e2e8f0;margin-bottom:8px">${mdShort(step.task)}</div>
              ${step.hint ? `<div style="font-size:11.5px;color:#93c5fd;margin-bottom:8px">Hint: ${AC.esc(step.hint)}</div>` : ""}
              <div class="code-stage" style="min-height:54px;white-space:pre-wrap">${picked.length ? AC.esc(picked.map((p) => p.txt).join(" ")) : "[ Tap SQL tokens below to build query ]"}</div>
              <div class="token-tray inline" style="margin-top:10px">
                ${chips.map((c) => {
                  const used = picked.some((p) => p.id === c.id);
                  return `<button class="code-chip ${used ? "used" : ""}" data-tok="${c.id}">${AC.esc(c.txt)}</button>`;
                }).join("")}
              </div>
              <div id="sq-fb" style="margin-top:10px"></div>
            </div>
            <div class="action-grid-2">
              <button class="clash-btn blue sm block" id="sq-undo">Undo</button>
              <button class="clash-btn green sm block" id="sq-check">Run Query</button>
            </div>
            <button class="clash-btn gold block" id="q-next" style="display:none">Complete SQL Quest →</button>
          </div>`;

          host.querySelector("#q-exit").onclick = cfg.onExit;
          host.querySelectorAll("[data-tok]").forEach((btn) => {
            btn.onclick = () => {
              AC.Audio.click();
              picked.push(chips.find((x) => x.id === Number(btn.dataset.tok)));
              paintSql();
            };
          });
          host.querySelector("#sq-undo").onclick = () => { AC.Audio.click(); picked.pop(); paintSql(); };
          host.querySelector("#sq-check").onclick = () => {
            const built = picked.map((p) => p.txt).join(" ").trim().toLowerCase();
            const target = step.tokens.join(" ").trim().toLowerCase();
            if (built === target) {
              AC.Audio.upgrade();
              host.querySelector("#sq-fb").innerHTML = `<div class="explain-box"><b>Query Passed!</b><br>${mdShort(step.why)}</div>`;
              const nb = host.querySelector("#q-next");
              nb.style.display = "flex";
              nb.onclick = () => { AC.Audio.click(); idx++; renderStep(); };
            } else {
              AC.Audio.wrong();
              host.querySelector("#sq-fb").innerHTML = `<div class="explain-box wrong"><b>Not exact yet.</b> Expected structure:<br><code>${AC.esc(step.tokens.join(" "))}</code></div>`;
            }
          };
        }
        paintSql();
        return;
      }

      if (step.type === "problem-apply") {
        const p = step.problem;
        host.innerHTML = `<div class="screen-pad">
          <div class="quest-topbar">
            <button class="modal-close" id="q-exit">✕</button>
            <div class="quest-dots">${dots}</div>
            <span class="pill-badge gold">REAL PROBLEM</span>
          </div>
          <div class="clash-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <span class="pill-badge">${AC.esc(p.pattern)}</span>
              <span class="pill-badge ${p.diff === "Easy" ? "green" : p.diff === "Medium" ? "gold" : ""}">${AC.esc(p.diff)}</span>
            </div>
            <div style="font-family:var(--font-display);font-size:16px;font-weight:900;margin-bottom:6px">${AC.esc(p.title)}</div>
            <div class="study-body">${AC.esc(p.text || "")}</div>
            ${p.hints && p.hints.length ? `<div class="explain-box" style="margin-top:8px"><b>Approach Hint:</b> ${AC.esc(p.hints[0][1] || p.hints[0])}</div>` : ""}
          </div>
          <button class="clash-btn blue block" id="pa-open-ide">${AC.ico("code", 15)} Open Code Editor & Walkthrough</button>
          <button class="clash-btn green block" id="pa-done">Mark Understood & Finish Quest →</button>
        </div>`;
        host.querySelector("#q-exit").onclick = cfg.onExit;
        host.querySelector("#pa-open-ide").onclick = () => {
          AC.Audio.click();
          if (AC.Codex && AC.Codex.openProblemModal) AC.Codex.openProblemModal(p, () => {});
        };
        host.querySelector("#pa-done").onclick = () => {
          AC.State.markStudyDone("problem", p.id);
          idx++;
          renderStep();
        };
      }
    }

    renderStep();
  }

  function showQuestVictory(host, title, res, onDone) {
    AC.Audio.victory();
    AC.openModal(`<div style="text-align:center;display:flex;flex-direction:column;gap:12px">
      <div style="display:grid;place-items:center">${AC.ico("trophy", 54)}</div>
      <div style="font-family:var(--font-display);font-size:20px;font-weight:900;color:#fde047">QUEST MASTERED!</div>
      <div style="font-size:13px;color:#cbd5e1">${AC.esc(title)}</div>
      <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">
        <span class="pill-badge elixir">+${res.xp} XP</span>
        ${res.gems ? `<span class="pill-badge">+${res.gems} Gems</span>` : ""}
        ${res.leveledUp ? `<span class="pill-badge gold">LEVEL UP!</span>` : ""}
      </div>
      <button class="clash-btn gold block" id="qv-ok">Continue Campaign</button>
    </div>`, (m) => {
      m.querySelector("#qv-ok").onclick = () => { AC.closeModal(); onDone(); };
    });
  }

  AC.Campaign = { renderLearn, launchLessonQuest, launchPatternQuest, launchSqlQuest };
})();
