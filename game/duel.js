/* Algo Clash v2: Intrinsic Knowledge Boss Duels
   Every single attack & defense move teaches real DSA, Python, SQL, or CS fundamentals */
(function () {
  const AC = (window.AC = window.AC || {});
  const DSA = window.DSA || {};

  const BOSSES = [
    { name: "O(n²) Nested Slime", icon: "hydra", lore: "Defeat brute-force loops with optimal patterns" },
    { name: "Off-by-One Sentinel", icon: "golem", lore: "Precision pointer & binary search mastery" },
    { name: "Stack Overflow Wyrm", icon: "dragon", lore: "Master recursion, trees, and monotonic stacks" },
    { name: "N+1 Query Leviathan", icon: "sql", lore: "Crush slow queries with SQL & indexing" },
    { name: "Cache Stampede Titan", icon: "phoenix", lore: "DP, graphs, and distributed systems mastery" }
  ];

  let fight = null;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function ensureFight() {
    const S = AC.State.get();
    const floor = S.bossFloor || 1;
    if (!fight || fight.floor !== floor) {
      const b = BOSSES[(floor - 1) % BOSSES.length];
      const maxHp = 300 + floor * 120;
      fight = { floor, boss: b, bossHp: maxHp, bossMaxHp: maxHp, hp: 100, maxHp: 100, combo: 0 };
    }
    return fight;
  }

  function renderDuel(host) {
    const S = AC.State.get();
    const F = ensureFight();
    const bPct = Math.max(0, Math.round((F.bossHp / F.bossMaxHp) * 100));
    const pPct = Math.max(0, Math.round((F.hp / F.maxHp) * 100));

    host.innerHTML = `<div class="screen-pad">
      <div class="boss-stage">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <span class="pill-badge elixir">FLOOR ${F.floor}</span>
          <span class="pill-badge gold">Best: F${S.bestBossFloor || 1} · Combo ${F.combo}x</span>
        </div>
        <div class="boss-avatar" id="duel-boss-ico">${AC.ico(F.boss.icon, 60)}</div>
        <div class="boss-name">${AC.esc(F.boss.name)}</div>
        <div style="font-size:11.5px;color:#cbd5e1;margin-bottom:12px">${AC.esc(F.boss.lore)}</div>

        <div style="text-align:left;margin-bottom:8px">
          <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;margin-bottom:3px">
            <span>Boss HP</span><span>${Math.max(0, F.bossHp)} / ${F.bossMaxHp}</span>
          </div>
          <div class="prog-track"><div class="prog-fill red" style="width:${bPct}%"></div></div>
        </div>
        <div style="text-align:left">
          <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;margin-bottom:3px">
            <span>Your Focus</span><span>${Math.max(0, F.hp)} / ${F.maxHp}</span>
          </div>
          <div class="prog-track"><div class="prog-fill green" style="width:${pPct}%"></div></div>
        </div>
      </div>

      <div class="clash-panel">
        <div class="section-hdr">
          <h3 class="section-title" style="display:flex;align-items:center;gap:6px">${AC.ico("battle", 15)} Choose Your Knowledge Attack</h3>
          <span class="pill-badge green">Every move teaches</span>
        </div>
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px">
          Answer real interview prompts, complete real Python lines, or explain why data structures work to deal damage. Misses explain the answer and save to Review.
        </div>
        <div class="action-grid-2">
          <button class="clash-btn gold block" id="d-pattern">${AC.ico("target", 15)} Pattern Strike</button>
          <button class="clash-btn elixir block" id="d-code">${AC.ico("code", 15)} Code Fill</button>
          <button class="clash-btn green block" id="d-sql">${AC.ico("sql", 15)} SQL Smite</button>
          <button class="clash-btn blue block" id="d-why">${AC.ico("shield", 15)} Why Parry</button>
        </div>
      </div>
    </div>`;

    host.querySelector("#d-pattern").onclick = () => { AC.Audio.click(); launchPatternStrike(host); };
    host.querySelector("#d-code").onclick = () => { AC.Audio.click(); launchCodeFillStrike(host); };
    host.querySelector("#d-sql").onclick = () => { AC.Audio.click(); launchSqlSmite(host); };
    host.querySelector("#d-why").onclick = () => { AC.Audio.click(); launchWhyParry(host); };
  }

  function applyOutcome(host, won, baseDmg, healAmt, explainHtml) {
    const F = ensureFight();
    const S = AC.State.get();
    if (won) {
      F.combo += 1;
      if (F.combo > (S.comboBest || 0)) S.comboBest = F.combo;
      const dmg = Math.round(baseDmg * (1 + (F.combo - 1) * 0.15));
      F.bossHp -= dmg;
      if (healAmt) F.hp = Math.min(F.maxHp, F.hp + healAmt);
      AC.Audio.hit();
      AC.floatPop(`-${dmg} BOSS HP!`, "#fde047");
    } else {
      F.combo = 0;
      const taken = 22 + F.floor * 3;
      F.hp -= taken;
      AC.Audio.wrong();
      AC.floatPop(`-${taken} Focus`, "#f87171");
    }

    if (F.bossHp <= 0) {
      AC.Audio.victory();
      S.bossFloor = F.floor + 1;
      S.bestBossFloor = Math.max(S.bestBossFloor || 1, S.bossFloor);
      S.duelWins = (S.duelWins || 0) + 1;
      S.daily.duels = (S.daily.duels || 0) + 1;
      const xp = 120 + F.floor * 25;
      const gems = 4 + Math.floor(F.floor / 2);
      AC.State.addRewards({ xp, gems });
      fight = null;
      AC.openModal(`<div style="text-align:center;display:flex;flex-direction:column;gap:12px">
        <div style="display:grid;place-items:center">${AC.ico("trophy", 54)}</div>
        <div style="font-family:var(--font-display);font-size:20px;font-weight:900;color:#fde047">FLOOR ${F.floor} CLEARED!</div>
        <div class="explain-box" style="text-align:left">${explainHtml}</div>
        <div style="display:flex;justify-content:center;gap:8px">
          <span class="pill-badge elixir">+${xp} XP</span>
          <span class="pill-badge">+${gems} Gems</span>
        </div>
        <button class="clash-btn gold block" id="dm-ok">Advance to Floor ${S.bossFloor}</button>
      </div>`, (m) => { m.querySelector("#dm-ok").onclick = () => { AC.closeModal(); renderDuel(host); }; });
      return;
    }

    if (F.hp <= 0) {
      F.hp = F.maxHp;
      F.bossHp = F.bossMaxHp;
      AC.toast("Focus depleted — review your Weak Spots & try again!");
    }
    renderDuel(host);
  }

  function runQuizAttack(host, { badge, title, prompt, isCode = false, options, ok, why, id, dmg, heal = 0 }) {
    AC.openModal(`<div style="display:flex;flex-direction:column;gap:10px">
      <div class="modal-hdr">
        <span class="pill-badge gold">${AC.esc(badge)}</span>
        <button class="modal-close" id="m-x">✕</button>
      </div>
      <div style="font-family:var(--font-display);font-size:15px;font-weight:900">${AC.esc(title)}</div>
      ${isCode ? `<div class="code-stage">${AC.esc(prompt)}</div>` : `<div style="font-size:13px;line-height:1.45;color:#e2e8f0">${AC.esc(prompt)}</div>`}
      <div style="display:flex;flex-direction:column;gap:7px">
        ${options.map((o, i) => `<button class="choice-btn" data-o="${i}">${AC.esc(o)}</button>`).join("")}
      </div>
      <div id="duel-fb"></div>
      <button class="clash-btn gold block" id="duel-go" style="display:none">Apply Result →</button>
    </div>`, (m) => {
      m.querySelector("#m-x").onclick = AC.closeModal;
      const btns = m.querySelectorAll("[data-o]");
      btns.forEach((b) => {
        b.onclick = () => {
          const pick = Number(b.dataset.o);
          const won = pick === ok;
          btns.forEach((x) => { x.disabled = true; });
          b.classList.add(won ? "correct" : "wrong");
          if (!won) {
            btns[ok].classList.add("correct");
            AC.State.recordMistake({ id, kind: "quiz", title, prompt, options, ok, why });
          }
          const expHtml = `<b>${won ? "Direct Hit!" : "Missed — saved to Review Weak Spots:"}</b><br>${AC.esc(why)}`;
          m.querySelector("#duel-fb").innerHTML = `<div class="explain-box ${won ? "" : "wrong"}">${expHtml}</div>`;
          const go = m.querySelector("#duel-go");
          go.style.display = "flex";
          go.onclick = () => { AC.closeModal(); applyOutcome(host, won, dmg, heal, expHtml); };
        };
      });
    });
  }

  function launchPatternStrike(host) {
    const pats = DSA.PATTERN_MAP || [];
    const probs = (DSA.PROBLEMS || []).filter((p) => p.text && p.pattern && pats.some((x) => x.id === p.pattern));
    const p = probs[Math.floor(Math.random() * probs.length)];
    const pm = pats.find((x) => x.id === p.pattern);
    const wrongs = shuffle(pats.filter((x) => x.id !== p.pattern)).slice(0, 3).map((x) => x.id);
    const options = shuffle([p.pattern, ...wrongs]);
    runQuizAttack(host, {
      badge: "PATTERN STRIKE · 130 DMG",
      title: p.title,
      prompt: `${(p.text || "").slice(0, 210)} — Which DSA pattern solves this optimally?`,
      options,
      ok: options.indexOf(p.pattern),
      why: `${p.pattern} (${pm.cost}): ${pm.clue} ${pm.idea}`,
      id: "duel-pat:" + p.id,
      dmg: 130
    });
  }

  function launchCodeFillStrike(host) {
    const pats = (DSA.PATTERN_MAP || []).filter((p) => AC.State.getTemplate(p.tpl));
    const pat = pats[Math.floor(Math.random() * pats.length)];
    const tpl = AC.State.getTemplate(pat.tpl);
    const lines = tpl.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#"));
    const idx = Math.min(lines.length - 2, Math.max(1, Math.floor(lines.length / 2)));
    const target = lines[idx].trim();
    const distractorLines = shuffle(
      pats.filter((x) => x.id !== pat.id)
        .map((x) => {
          const ls = (AC.State.getTemplate(x.tpl) || "").split("\n").filter((l) => l.trim().length > 10 && !l.trim().startsWith("def ") && !l.trim().startsWith("#"));
          return ls[Math.floor(Math.random() * ls.length)];
        })
        .filter((l) => l && l.trim() !== target)
    ).slice(0, 3).map((l) => l.trim());
    const options = shuffle([target, ...distractorLines]);
    const snippet = lines.map((l, i) => (i === idx ? "    >>> [ MISSING LINE ] <<<" : l)).slice(0, 9).join("\n");

    runQuizAttack(host, {
      badge: "CODE FILL · 160 DMG",
      title: `Complete ${pat.id} (${pat.cost})`,
      prompt: snippet,
      isCode: true,
      options,
      ok: options.indexOf(target),
      why: `The missing line is \`${target}\`. ${pat.idea}`,
      id: "duel-code:" + pat.id,
      dmg: 160
    });
  }

  function launchSqlSmite(host) {
    const list = DSA.SQL_EX || [];
    const q = list[Math.floor(Math.random() * list.length)];
    const wrongs = shuffle(list.filter((x) => x.id !== q.id)).slice(0, 3).map((x) => x.sol);
    const options = shuffle([q.sol, ...wrongs]);
    runQuizAttack(host, {
      badge: "SQL SMITE · 140 DMG",
      title: q.title,
      prompt: `Task: ${q.task} — Which SQL query is right?`,
      options,
      ok: options.indexOf(q.sol),
      why: q.why || `Correct SQL: ${q.sol}`,
      id: "duel-sql:" + q.id,
      dmg: 140
    });
  }

  function launchWhyParry(host) {
    const list = (DSA.WHY || []).filter((w) => w.rungs && w.rungs.length);
    const w = list[Math.floor(Math.random() * list.length)];
    const rung = w.rungs[0];
    const wrongs = shuffle(list.filter((x) => x.id !== w.id)).slice(0, 3).map((x) => x.rungs[0].a.slice(0, 120));
    const correctTxt = rung.a.slice(0, 120);
    const options = shuffle([correctTxt, ...wrongs]);
    runQuizAttack(host, {
      badge: "WHY PARRY · 90 DMG + 25 HEAL",
      title: w.title,
      prompt: rung.q,
      options,
      ok: options.indexOf(correctTxt),
      why: rung.a,
      id: "duel-why:" + w.id,
      dmg: 90,
      heal: 25
    });
  }

  AC.Duel = { renderDuel };
})();
