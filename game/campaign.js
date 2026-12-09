/* Algo Clash: Learn tab (path) and the step-by-step lesson engine. */
(function () {
  const AC = (window.AC = window.AC || {});
  const DSA = window.DSA || {};

  let activeChapter = "foundations";

  function launch(host, next) {
    if (next.kind === "lesson") launchLessonQuest(host, next.item);
    else if (next.kind === "pattern") launchPatternQuest(host, next.item);
    else if (next.kind === "sql") launchSqlQuest(host, next.item);
  }

  function chapterItems(S) {
    if (activeChapter === "foundations") {
      return (DSA.LESSONS || []).map((l) => ({
        key: l.id, unit: l.unit, title: l.title, sub: `${(l.quiz || []).length} question${(l.quiz || []).length === 1 ? "" : "s"} · ${l.min || 8} min`,
        done: !!S.doneLessons[l.id], go: (host) => launchLessonQuest(host, l)
      }));
    }
    if (activeChapter === "patterns") {
      return (DSA.PATTERN_MAP || []).map((p) => ({
        key: p.id, unit: "18 patterns", title: p.id, sub: p.clue || p.cost,
        done: !!S.donePatterns[p.id], go: (host) => launchPatternQuest(host, p)
      }));
    }
    if (activeChapter === "sql") {
      return (DSA.SQL_EX || []).map((q) => ({
        key: q.id, unit: q.group, title: q.title, sub: q.task || "",
        done: !!S.doneSql[q.id], go: (host) => launchSqlQuest(host, q)
      }));
    }
    return [
      ...(DSA.LAB || []).map((l) => ({
        key: l.id, unit: "Architecture labs", title: l.title, sub: l.ask || l.brief || "",
        done: !!S.doneLabs[l.id], go: (host) => launchDesignQuest(host, l, false)
      })),
      ...(DSA.SD_PROMPTS || []).map((p) => ({
        key: "sdp:" + p.id, unit: "Design prompts", title: p.title, sub: p.ask || "",
        done: !!S.doneLabs["sdp:" + p.id], go: (host) => launchDesignQuest(host, p, true)
      }))
    ];
  }

  function renderLearn(host) {
    AC.UI.leave();
    const S = AC.State.get();
    const sum = AC.State.masterySummary();
    const next = AC.State.getNextQuest();
    const c = sum.counts;
    const chapters = [
      { id: "foundations", label: "Foundations", n: c.lessons },
      { id: "patterns", label: "Patterns", n: c.patterns },
      { id: "sql", label: "SQL", n: c.sql },
      { id: "design", label: "System design", n: c.labs }
    ];
    const items = chapterItems(S);
    const cur = items.findIndex((it) => !it.done);
    let lastUnit = null;
    const rows = items.map((it, i) => {
      const hdr = it.unit !== lastUnit ? `<div class="unit-hdr eyebrow">${AC.esc(it.unit)}</div>` : "";
      lastUnit = it.unit;
      return `${hdr}<button class="item ${it.done ? "done" : i === cur ? "current" : ""}" data-i="${i}">
        <span class="node">${it.done ? AC.ico("check", 16) : i + 1}</span>
        <span class="grow"><span class="item-title">${AC.esc(it.title)}</span><div class="item-sub">${AC.esc(it.sub)}</div></span>
        <span class="chev">${AC.ico("chev", 16)}</span>
      </button>`;
    }).join("");

    host.innerHTML = `<div class="screen-pad">
      <div class="next-card">
        <img class="mascot" src="game/img/guide-think.svg" alt="">
        <div class="grow stack">
          <div class="eyebrow">Up next · ${AC.esc(next.chapter)}</div>
          <div class="title">${AC.esc(next.item ? (next.item.title || next.item.id) : "Start learning")}</div>
          <div class="small muted">${AC.esc(next.subtitle)}</div>
          <button class="btn primary block mt-8" id="btn-continue-quest">${sum.done ? "Continue" : "Start"}</button>
        </div>
      </div>
      <div class="seg" id="chapter-tabs">
        ${chapters.map((ch) => `<button class="${activeChapter === ch.id ? "active" : ""}" data-ch="${ch.id}">${ch.label} <span class="num">${ch.n.done}/${ch.n.total}</span></button>`).join("")}
      </div>
      <div class="list" id="campaign-list">${rows}</div>
    </div>`;

    host.querySelector("#btn-continue-quest").onclick = () => { AC.Audio.click(); launch(host, next); };
    host.querySelectorAll("[data-ch]").forEach((btn) => {
      btn.onclick = () => { AC.Audio.click(); activeChapter = btn.dataset.ch; renderLearn(host); };
    });
    host.querySelectorAll("#campaign-list [data-i]").forEach((b) => {
      b.onclick = () => { AC.Audio.click(); items[Number(b.dataset.i)].go(host); };
    });
  }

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
    return chunks.filter(Boolean);
  }

  function launchLessonQuest(host, lesson) {
    const chunks = splitLessonIntoChunks(lesson.body);
    const quizzes = lesson.quiz || [];
    const steps = [
      ...chunks.map((c, i) => ({ type: "teach", eyebrow: lesson.unit, title: lesson.title, body: c })),
      ...quizzes.map((q, i) => ({ type: "quiz", id: `lesson:${lesson.id}:q${i}`, title: lesson.title, q }))
    ];
    runStepQuest(host, {
      title: lesson.title,
      steps,
      onComplete: () => {
        const res = AC.State.markStudyDone("lesson", lesson.id);
        showQuestVictory(host, lesson.title, res, () => AC.Campaign.renderLearn(host));
      },
      onExit: () => AC.Campaign.renderLearn(host)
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
      title: `Build ${pattern.id}`,
      instruction: "Tap the lines in the order they belong.",
      lines,
      blankIdx: chosen,
      why: `This is the core ${pattern.id} template (${pattern.cost}). ${pattern.idea}`
    };
  }

  function launchPatternQuest(host, pattern) {
    const allPats = DSA.PATTERN_MAP || [];
    const probs = (DSA.PROBLEMS || []).filter((p) => p.pattern === pattern.id);
    const sampleProb = probs.find((p) => p.core) || probs[0];
    const wrongPats = AC.shuffle(allPats.filter((x) => x.id !== pattern.id)).slice(0, 3);
    const patOpts = AC.shuffle([pattern.id, ...wrongPats.map((x) => x.id)]);
    const costOpts = AC.shuffle([
      pattern.cost,
      ...AC.shuffle(allPats.filter((x) => x.cost !== pattern.cost).map((x) => x.cost)).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3)
    ]);

    const steps = [
      {
        type: "teach",
        eyebrow: "Pattern", title: pattern.id,
        body: `### When to spot it\n${pattern.clue}\n\n### Core idea\n${pattern.idea}\n\n### Target complexity\n**${pattern.cost}**`
      }
    ];

    if (sampleProb) {
      steps.push({
        type: "quiz",
        id: `pat-spot:${pattern.id}`,
        title: "Spot the pattern",
        q: {
          q: `Which pattern solves "${sampleProb.title}"?`,
          context: (sampleProb.text || "").slice(0, 320),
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
      title: "Complexity check",
      q: {
        q: `What is the time and space cost of ${pattern.id}?`,
        a: costOpts,
        ok: costOpts.indexOf(pattern.cost),
        why: `${pattern.id} achieves ${pattern.cost}. ${pattern.idea}`
      }
    });

    if (sampleProb) {
      steps.push({
        type: "problem-apply",
        title: sampleProb.title,
        problem: sampleProb
      });
    }

    runStepQuest(host, {
      title: pattern.id,
      steps,
      onComplete: () => {
        const res = AC.State.markStudyDone("pattern", pattern.id);
        showQuestVictory(host, pattern.id, res, () => AC.Campaign.renderLearn(host));
      },
      onExit: () => AC.Campaign.renderLearn(host)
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
        showQuestVictory(host, sqlEx.title, res, () => AC.Campaign.renderLearn(host));
      },
      onExit: () => AC.Campaign.renderLearn(host)
    });
  }

  /* =========================================================
     INTERACTIVE QUEST 4: SYSTEM DESIGN LAB / PROMPT
     ========================================================= */
  function launchDesignQuest(host, item, isPrompt) {
    const steps = [
      {
        type: "teach",
        eyebrow: isPrompt ? "Design prompt" : "Design lab",
        title: item.title,
        body: isPrompt
          ? `### Problem\n${item.ask}\n\n### Target scale\n${item.scale || ""}\n\n### Key decisions\n${(item.keys || []).map((k) => "- " + k).join("\n")}`
          : `${item.brief || item.ask}\n\n### Building blocks\n${(item.palette || []).map((c) => "- **" + c.toUpperCase() + "**").join("\n")}`
      }
    ];
    runStepQuest(host, {
      title: item.title,
      steps,
      onComplete: () => {
        const res = AC.State.markStudyDone("lab", isPrompt ? "sdp:" + item.id : item.id);
        showQuestVictory(host, item.title, res, () => AC.Campaign.renderLearn(host));
      },
      onExit: () => AC.Campaign.renderLearn(host)
    });
  }

  /* Step runner: teach | quiz | code-build | sql-build | problem-apply */
  function runStepQuest(host, cfg) {
    let idx = 0;
    const total = cfg.steps.length;
    const exit = () => cfg.onExit();
    const advance = () => { idx++; renderStep(); };

    function renderStep() {
      const step = cfg.steps[idx];
      if (!step) return cfg.onComplete();
      const chrome = { progress: idx / total, count: `${idx + 1}/${total}`, onExit: exit };

      if (step.type === "teach") {
        AC.UI.frame(host, Object.assign({}, chrome, {
          body: `${step.eyebrow ? `<div class="eyebrow">${AC.esc(step.eyebrow)}</div>` : ""}
            <div class="display">${AC.esc(step.title)}</div>
            <div class="study-body">${AC.md(step.body)}</div>`,
          foot: `<button class="btn primary block" id="q-next">${idx === total - 1 ? "Finish" : "Continue"}</button>`
        }));
        host.querySelector("#q-next").onclick = () => { AC.Audio.click(); advance(); };
        return;
      }

      if (step.type === "quiz") {
        const q = step.q;
        AC.UI.quiz(host, Object.assign({}, chrome, {
          eyebrow: step.title,
          promptHtml: AC.md(q.q) + (q.context ? `<div class="note muted small mt-8">${AC.esc(q.context)}</div>` : ""),
          options: q.a, ok: q.ok, why: q.why,
          onAnswer: (right) => {
            if (!right) AC.State.recordMistake({ id: step.id, kind: "quiz", title: step.title, prompt: q.q, options: q.a, ok: q.ok, why: q.why });
          },
          onNext: advance
        }));
        return;
      }

      if (step.type === "code-build") {
        const expected = step.blankIdx.map((li) => AC.noComment(step.lines[li]));
        const filled = step.blankIdx.map(() => null);
        const chips = AC.shuffle(expected.map((txt, i) => ({ id: i, txt })));

        const paint = () => {
          const nextSlot = filled.indexOf(null);
          const stage = step.lines.map((line, li) => {
            const pos = step.blankIdx.indexOf(li);
            if (pos === -1) return AC.esc(AC.noComment(line));
            const val = filled[pos];
            const indent = line.match(/^\s*/)[0];
            return `${indent}<span class="slot ${val ? "filled" : pos === nextSlot ? "next" : ""}" data-slot="${pos}">${val ? AC.esc(val.txt.trim()) : "line " + (pos + 1)}</span>`;
          }).join("\n");
          AC.UI.frame(host, Object.assign({}, chrome, {
            body: `<div class="eyebrow">Code builder</div>
              <div class="title">${AC.esc(step.title)}</div>
              <div class="muted">${AC.esc(step.instruction)}</div>
              <div class="code-stage"><span class="code-tag">PY</span>${stage}</div>`,
            footClass: "tray-foot",
            foot: `<div class="tray col">${chips.map((c) => `<button class="tok ${filled.some((f) => f && f.id === c.id) ? "used" : ""}" data-chip="${c.id}">${AC.esc(c.txt.trim())}</button>`).join("")}</div>
              <button class="btn primary block" id="cb-check" ${nextSlot === -1 ? "" : "disabled"}>Check</button>`
          }));
          host.querySelectorAll("[data-chip]").forEach((btn) => {
            btn.onclick = () => {
              const at = filled.indexOf(null);
              if (at === -1) return;
              AC.Audio.click();
              filled[at] = chips.find((x) => x.id === Number(btn.dataset.chip));
              paint();
            };
          });
          host.querySelectorAll("[data-slot]").forEach((sl) => {
            sl.onclick = () => {
              const sp = Number(sl.dataset.slot);
              if (filled[sp]) { AC.Audio.click(); filled[sp] = null; paint(); }
            };
          });
          host.querySelector("#cb-check").onclick = () => {
            const right = filled.every((f, i) => f.txt.trim() === expected[i].trim());
            if (right) AC.Audio.upgrade(); else AC.Audio.wrong();
            AC.UI.feedback(host, right
              ? { right, title: "That runs", html: AC.esc(step.why), onNext: advance }
              : { right, title: "Wrong order", html: `<pre>${AC.esc(expected.map((x) => x.trim()).join("\n"))}</pre>`, cta: "Try again", onNext: () => { filled.fill(null); paint(); } });
          };
        };
        paint();
        return;
      }

      if (step.type === "sql-build") {
        const picked = [];
        const chips = AC.shuffle(step.tokens.map((t, i) => ({ id: i, txt: t })));

        const paint = () => {
          AC.UI.frame(host, Object.assign({}, chrome, {
            body: `<div class="eyebrow">SQL builder</div>
              <div class="title">${AC.inline(step.task)}</div>
              <div class="code-stage wrap"><span class="code-tag">SQL</span>${picked.length ? AC.esc(picked.map((p) => p.txt).join(" ")) : `<span class="faint">Tap the tokens below in order</span>`}</div>
              ${step.hint ? `<details class="note small"><summary>Show hint</summary><div class="mt-8">${AC.esc(step.hint)}</div></details>` : ""}`,
            footClass: "tray-foot",
            foot: `<div class="tray">${chips.map((c) => `<button class="tok ${picked.some((p) => p.id === c.id) ? "used" : ""}" data-tok="${c.id}">${AC.esc(c.txt)}</button>`).join("")}</div>
              <div class="foot-row">
                <button class="btn" id="sq-undo" aria-label="Undo" ${picked.length ? "" : "disabled"}>${AC.ico("undo", 20)}</button>
                <button class="btn primary block" id="sq-check" ${picked.length === chips.length ? "" : "disabled"}>Check</button>
              </div>`
          }));
          host.querySelectorAll("[data-tok]").forEach((btn) => {
            btn.onclick = () => { AC.Audio.click(); picked.push(chips.find((x) => x.id === Number(btn.dataset.tok))); paint(); };
          });
          host.querySelector("#sq-undo").onclick = () => { AC.Audio.click(); picked.pop(); paint(); };
          host.querySelector("#sq-check").onclick = () => {
            const right = picked.map((p) => p.txt).join(" ").toLowerCase() === step.tokens.join(" ").toLowerCase();
            if (right) AC.Audio.upgrade(); else AC.Audio.wrong();
            AC.UI.feedback(host, right
              ? { right, title: "Query passed", html: AC.md(step.why), onNext: advance }
              : { right, title: "Not this order", html: `<pre class="code-stage wrap">${AC.esc(step.tokens.join(" "))}</pre>`, cta: "Try again", onNext: () => { picked.length = 0; paint(); } });
          };
        };
        paint();
        return;
      }

      if (step.type === "problem-apply") {
        const p = step.problem;
        const hint = p.hints && p.hints.length ? (p.hints[0][1] || p.hints[0]) : "";
        AC.UI.frame(host, Object.assign({}, chrome, {
          body: `<div class="eyebrow">Real problem · <span class="diff-${AC.esc(p.diff)}">${AC.esc(p.diff)}</span></div>
            <div class="display">${AC.esc(p.title)}</div>
            <div class="study-body">${AC.md(p.text || "")}</div>
            ${hint ? `<details class="note"><summary>Show a hint</summary><div class="mt-8">${AC.esc(hint)}</div></details>` : ""}`,
          foot: `<button class="btn block" id="pa-open-ide">${AC.ico("code", 20)} Solve in editor</button>
            <button class="btn primary block" id="pa-done">Finish</button>`
        }));
        host.querySelector("#pa-open-ide").onclick = () => { AC.Codex.openProblemModal(p, () => {}); };
        host.querySelector("#pa-done").onclick = () => { AC.Audio.click(); advance(); };
      }
    }

    renderStep();
  }

  function showQuestVictory(host, title, res, onDone) {
    AC.Audio.victory();
    const rewards = [{ label: "XP earned", value: "+" + res.xp }];
    if (res.gems) rewards.push({ label: "Gems", value: "+" + res.gems });
    if (res.leveledUp) rewards.push({ label: "New level", value: String(AC.State.get().level) });
    AC.UI.celebrate(host, { title: "Lesson complete", sub: title, rewards, onDone });
  }

  AC.Campaign = { renderLearn, launchLessonQuest, launchPatternQuest, launchSqlQuest };
})();
