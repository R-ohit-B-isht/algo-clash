/* Algo Clash v2: Mastery Citadel (Clash of Clans Progression Driven 100% by Real Learning) */
(function () {
  const AC = (window.AC = window.AC || {});

  function renderBase(host) {
    const S = AC.State.get();
    const sum = AC.State.masterySummary();
    const c = sum.counts;

    const wings = [
      { id: "lessons", name: "Foundations Hall", ico: "battle", done: c.lessons.done, total: c.lessons.total, tab: "learn", desc: "27 Python & DSA lessons" },
      { id: "patterns", name: "Pattern Forge", ico: "target", done: c.patterns.done, total: c.patterns.total, tab: "learn", desc: "18 interview patterns + code" },
      { id: "problems", name: "Problem Arena", ico: "code", done: c.problems.done, total: c.problems.total, tab: "codex", sub: "problems", desc: "935 real DSA problems" },
      { id: "sql", name: "SQL Foundry", ico: "sql", done: c.sql.done, total: c.sql.total, tab: "learn", desc: "51 interactive SQL queries" },
      { id: "why", name: "Oracle Spire", ico: "wizard", done: c.why.done, total: c.why.total, tab: "codex", sub: "why", desc: "62 CS Why Ladders" },
      { id: "labs", name: "System Fortress", ico: "shield", done: c.labs.done, total: c.labs.total, tab: "codex", sub: "lab", desc: "6 Labs + 10 Architecture prompts" }
    ];

    const citadelLvl = Math.max(1, Math.floor(sum.done / 3) + 1);
    const quests = [
      { label: "Complete 1 Lesson or Pattern Quest", cur: S.daily.lessons, goal: 1, reward: "+80 XP" },
      { label: "Solve 1 Problem, SQL, or Design Lab", cur: S.daily.problems, goal: 1, reward: "+100 XP" },
      { label: "Win 1 Knowledge Boss Duel", cur: S.daily.duels, goal: 1, reward: "+120 XP" },
      { label: "Review 3 Flashcards / Weak Spots", cur: S.daily.reviews, goal: 3, reward: "+60 XP" }
    ];

    host.innerHTML = `<div class="screen-pad">
      <div class="clash-panel">
        <div class="section-hdr" style="margin-bottom:4px">
          <div>
            <div class="section-title" style="display:flex;align-items:center;gap:6px">${AC.ico("village", 16)} Mastery Citadel · Lv.${citadelLvl}</div>
            <div style="font-size:11.5px;color:#cbd5e1;margin-top:2px">Your Citadel grows ONLY from real mastery — no fake timers.</div>
          </div>
          <span class="pill-badge gold">${sum.done} / ${sum.total}</span>
        </div>
      </div>

      <div class="clash-panel">
        <div class="section-hdr">
          <h3 class="section-title" style="display:flex;align-items:center;gap:6px">${AC.ico("chest", 15)} Mastery Chests</h3>
          <span class="pill-badge">1 Chest / 3 Completions</span>
        </div>
        ${S.chests.length === 0
          ? `<div style="font-size:12px;color:#cbd5e1">Finish 3 quests, problems, or SQL queries to unlock your next Mastery Chest!</div>`
          : `<div class="chest-row">
              ${S.chests.map((ch, idx) => `<button class="chest-slot ready" data-ch="${idx}">
                <div class="ch-ico">${AC.ico(ch.type === "epic" ? "crown" : "chest", 26)}</div>
                <div class="ch-name">${AC.esc(ch.label)}</div>
                <div class="ch-sub">OPEN!</div>
              </button>`).join("")}
            </div>`}
      </div>

      <div class="village-map" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px">
        ${wings.map((w) => {
          const pct = Math.min(100, Math.round((w.done / Math.max(1, w.total)) * 100));
          const lv = Math.max(1, Math.floor(pct / 10) + 1);
          return `<button class="bldg-tile" style="width:100%;color:#fff" data-wtab="${w.tab}" data-wsub="${w.sub || ""}">
            <div class="bldg-top">
              <span class="bldg-ico">${AC.ico(w.ico, 22)}</span>
              <div class="bldg-name">${w.name}</div>
              <span class="bldg-lvl">Lv.${lv}</span>
            </div>
            <div class="bldg-desc" style="color:#cbd5e1">${w.desc}</div>
            <div class="prog-track"><div class="prog-fill green" style="width:${pct}%"></div></div>
            <div class="bldg-foot">
              <span style="color:#4ade80">${w.done} / ${w.total}</span>
              <span style="color:#93c5fd">Train →</span>
            </div>
          </button>`;
        }).join("")}
      </div>

      <div class="clash-panel">
        <div class="section-hdr">
          <h3 class="section-title">Daily Learning Quests</h3>
          <span class="pill-badge green">Streak: ${S.streak}d</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:7px">
          ${quests.map((q) => {
            const done = q.cur >= q.goal;
            return `<div class="list-item" style="cursor:default">
              <div>
                <div class="li-title">${done ? "✓ " : ""}${q.label}</div>
                <div class="li-sub">${q.reward}</div>
              </div>
              <span class="pill-badge ${done ? "green" : ""}">${Math.min(q.cur, q.goal)}/${q.goal}</span>
            </div>`;
          }).join("")}
        </div>
      </div>
    </div>`;

    host.querySelectorAll("[data-ch]").forEach((b) => {
      b.onclick = () => {
        const res = AC.State.openChest(Number(b.dataset.ch));
        if (res) {
          AC.Audio.chest();
          AC.toast(`${res.label}: +${res.xp} XP, +${res.gems} Gems!`);
          renderBase(host);
        }
      };
    });

    host.querySelectorAll("[data-wtab]").forEach((b) => {
      b.onclick = () => {
        AC.Audio.click();
        AC.goTab(b.dataset.wtab, b.dataset.wsub || null);
      };
    });
  }

  AC.Base = { renderBase };
})();
