/* Algo Clash: Infinity Tower Endless Boss Mode (Infinity Blade Parry + DSA Strikes + Interview Raids) */
(function () {
  const AC = (window.AC = window.AC || {});
  const DSA = window.DSA || {};

  const BOSSES = [
    { name: "O(n²) Nested Slime", icon: "hydra", theme: "Arrays & Hashing", quote: "Your brute-force loop will time out!" },
    { name: "Null Pointer Lich", icon: "boss", theme: "Linked List", quote: "Dereference the void!" },
    { name: "Stack Overflow Titan", icon: "golem", theme: "Stack", quote: "Recursion depth exceeded!" },
    { name: "Cache Miss Dragon", icon: "dragon", theme: "System Design", quote: "99% latency spike incoming!" },
    { name: "Deadlock Warden", icon: "chain", theme: "Operating Systems", quote: "Circular wait traps all threads!" },
    { name: "B-Tree Colossus", icon: "tree", theme: "Databases", quote: "Full table scan crushes your query!" },
    { name: "CAP Theorem Hydra", icon: "hydra", theme: "Distributed Systems", quote: "Pick two, lose the third!" },
    { name: "NP-Complete Overlord", icon: "crown", theme: "Dynamic Programming", quote: "Exponential darkness consumes all!" }
  ];

  let fight = null;
  let parryRaf = null;

  function stopInfinity() {
    if (parryRaf) cancelAnimationFrame(parryRaf);
    parryRaf = null;
  }

  function ensureFight() {
    const S = AC.State.get();
    const floor = S.infinityFloor || 1;
    if (!fight || fight.floor !== floor) {
      const b = BOSSES[(floor - 1) % BOSSES.length];
      const maxHp = Math.round(280 + floor * 120);
      fight = {
        floor,
        boss: b,
        bossHp: maxHp,
        bossMaxHp: maxHp,
        playerHp: 100 + S.level * 15,
        playerMaxHp: 100 + S.level * 15,
        combo: 0,
        parryPos: 0,
        parryDir: 1,
        parryActive: false
      };
    }
    return fight;
  }

  function renderInfinity(host) {
    stopInfinity();
    const S = AC.State.get();
    const F = ensureFight();
    const bPct = Math.max(0, (F.bossHp / F.bossMaxHp) * 100);
    const pPct = Math.max(0, (F.playerHp / F.playerMaxHp) * 100);

    host.innerHTML = `<div class="screen-pad">
      <div class="boss-stage">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span class="pill-badge elixir">♾️ FLOOR ${F.floor}</span>
          <span class="pill-badge gold">Best: F${S.bestFloor} · Relics: ${S.relics}</span>
        </div>
        <div class="boss-avatar" id="inf-boss-ico">${AC.ico(F.boss.icon, 66)}</div>
        <div style="font-family:var(--font-display);font-size:19px;font-weight:900;margin-top:4px">${F.boss.name}</div>
        <div style="font-size:11px;color:#e9d5ff;margin-bottom:10px">"${F.boss.quote}"</div>

        <div style="text-align:left;margin-bottom:8px">
          <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;margin-bottom:3px">
            <span>Boss HP</span>
            <span>${Math.max(0, F.bossHp)} / ${F.bossMaxHp}</span>
          </div>
          <div class="prog-track"><div class="prog-fill red" style="width:${bPct}%"></div></div>
        </div>

        <div style="text-align:left">
          <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;margin-bottom:3px">
            <span style="display:inline-flex;align-items:center;gap:4px">${AC.ico("shield", 13)} Your Shield ${F.combo > 1 ? `· ${F.combo}x COMBO` : ""}</span>
            <span>${Math.max(0, F.playerHp)} / ${F.playerMaxHp}</span>
          </div>
          <div class="prog-track"><div class="prog-fill green" style="width:${pPct}%"></div></div>
        </div>
      </div>

      <div class="clash-panel">
        <div class="section-hdr">
          <h3 class="section-title" style="display:flex;align-items:center;gap:6px">${AC.ico("battle", 15)} Infinity Blade Combat</h3>
          <span class="pill-badge gold">Combo Bonus +${F.combo * 20}%</span>
        </div>
        <div class="action-grid-2">
          <button class="clash-btn gold block" id="inf-quick">${AC.ico("bolt", 15)} Quick Strike</button>
          <button class="clash-btn blue block" id="inf-parry">${AC.ico("shield", 15)} Reflex Parry</button>
          <button class="clash-btn elixir block" id="inf-code">${AC.ico("code", 15)} Code Strike</button>
          <button class="clash-btn green block" id="inf-sql">${AC.ico("sql", 15)} SQL Smite</button>
        </div>
      </div>

      <div class="clash-panel">
        <div class="section-hdr">
          <h3 class="section-title" style="display:flex;align-items:center;gap:6px">${AC.ico("crown", 15)} FAANG Boss Raids</h3>
          <span class="pill-badge">UMPIRE & Loop</span>
        </div>
        <div class="action-grid-2">
          <button class="clash-btn blue sm block" id="inf-mock">Timed Mock Raid</button>
          <button class="clash-btn elixir sm block" id="inf-lab">System Lab Raid</button>
        </div>
      </div>
    </div>`;

    host.querySelector("#inf-quick").onclick = () => launchQuickStrike(host);
    host.querySelector("#inf-parry").onclick = () => launchParry(host);
    host.querySelector("#inf-code").onclick = () => launchCodeStrike(host);
    host.querySelector("#inf-sql").onclick = () => launchSqlSmite(host);
    host.querySelector("#inf-mock").onclick = () => AC.goTab("codex", "interview");
    host.querySelector("#inf-lab").onclick = () => AC.goTab("codex", "lab");
  }

  function dealBossDamage(host, baseDmg, label) {
    const S = AC.State.get();
    const F = ensureFight();
    F.combo += 1;
    const dmg = Math.round(baseDmg * (1 + (F.combo - 1) * 0.2));
    F.bossHp -= dmg;
    AC.Audio.hit();
    AC.floatPop(`${label} -${dmg}!`, "#fde047");

    if (F.bossHp <= 0) {
      AC.Audio.victory();
      const gold = 130 + F.floor * 35;
      const elixir = 70 + F.floor * 20;
      const gems = 5 + Math.floor(F.floor / 2);
      S.infinityFloor += 1;
      if (S.infinityFloor > S.bestFloor) S.bestFloor = S.infinityFloor;
      S.relics += 1;
      const gotChest = AC.State.awardChest(F.floor % 5 === 0 ? "legendary" : F.floor % 3 === 0 ? "magical" : "gold");
      AC.State.addRewards({ gold, elixir, gems, xp: 60 + F.floor * 10 });
      fight = null;
      AC.openModal(`<div style="text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center">
        <div style="font-size:52px">🏆</div>
        <h2 style="margin:0;font-family:var(--font-display);color:#fde047">FLOOR ${F.floor} CLEARED!</h2>
        <div style="font-size:13px;color:#cbd5e1">${F.boss.name} defeated!</div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
          <span class="pill-badge gold">+${gold} 🪙</span>
          <span class="pill-badge elixir">+${elixir} 💧</span>
          <span class="pill-badge">+${gems} 💎</span>
          <span class="pill-badge green">+1 Relic</span>
          ${gotChest ? `<span class="pill-badge gold">+1 Chest!</span>` : ""}
        </div>
        <button class="clash-btn gold block" id="inf-next">Climb to Floor ${F.floor + 1} →</button>
      </div>`, (m) => {
        m.querySelector("#inf-next").onclick = () => { AC.closeModal(); renderInfinity(host); };
      });
    } else {
      renderInfinity(host);
    }
  }

  function bossCounter(host, dmg) {
    const F = ensureFight();
    F.combo = 0;
    F.playerHp -= dmg;
    AC.Audio.wrong();
    AC.floatPop(`Boss Hit -${dmg}!`, "#f87171");
    if (F.playerHp <= 0) {
      F.playerHp = F.playerMaxHp;
      F.bossHp = F.bossMaxHp;
      AC.toast("Shield shattered! Restored to full HP for retry.");
    }
    renderInfinity(host);
  }

  function launchQuickStrike(host) {
    AC.Audio.click();
    const ch = AC.State.randomChallenge();
    AC.openModal(`<div style="display:flex;flex-direction:column;gap:10px">
      <div class="modal-hdr">
        <span class="pill-badge gold">⚡ QUICK STRIKE · ${ch.tag}</span>
        <button class="modal-close" id="m-x">✕</button>
      </div>
      <div style="font-size:14px;font-weight:800;line-height:1.45;white-space:pre-line">${AC.esc(ch.q)}</div>
      <div style="display:flex;flex-direction:column;gap:7px">
        ${ch.opts.map((o, i) => `<button class="quiz-opt" data-opt="${i}">${AC.esc(o)}</button>`).join("")}
      </div>
    </div>`, (m) => {
      m.querySelector("#m-x").onclick = AC.closeModal;
      m.querySelectorAll("[data-opt]").forEach((btn) => {
        btn.onclick = () => {
          const ok = Number(btn.dataset.opt) === ch.answer;
          btn.classList.add(ok ? "correct" : "wrong");
          if (!ok) m.querySelectorAll("[data-opt]")[ch.answer]?.classList.add("correct");
          setTimeout(() => {
            AC.closeModal();
            if (ok) dealBossDamage(host, 95, "⚡ CRIT");
            else bossCounter(host, 28);
          }, ok ? 380 : 900);
        };
      });
    });
  }

  function launchParry(host) {
    AC.Audio.click();
    let pos = 0, dir = 1, done = false;
    AC.openModal(`<div style="text-align:center;display:flex;flex-direction:column;gap:12px">
      <div class="modal-hdr">
        <span class="pill-badge blue">🛡️ INFINITY REFLEX PARRY</span>
        <button class="modal-close" id="m-x">✕</button>
      </div>
      <div style="font-size:13px;color:#cbd5e1">Tap <b>PARRY!</b> when the gold blade enters the green sweet-spot!</div>
      <div class="parry-track">
        <div class="parry-zone"></div>
        <div class="parry-cursor" id="p-cur" style="left:0%"></div>
      </div>
      <button class="clash-btn gold block" id="p-tap">🛡️ PARRY NOW!</button>
    </div>`, (m) => {
      const cur = m.querySelector("#p-cur");
      let last = performance.now();
      function tick(ts) {
        if (done) return;
        const dt = Math.min(0.05, (ts - last) / 1000);
        last = ts;
        pos += dir * dt * 135;
        if (pos >= 94) { pos = 94; dir = -1; }
        if (pos <= 0) { pos = 0; dir = 1; }
        cur.style.left = pos + "%";
        parryRaf = requestAnimationFrame(tick);
      }
      parryRaf = requestAnimationFrame(tick);
      m.querySelector("#m-x").onclick = () => { done = true; stopInfinity(); AC.closeModal(); };
      m.querySelector("#p-tap").onclick = () => {
        done = true;
        stopInfinity();
        const hit = pos >= 36 && pos <= 62;
        AC.closeModal();
        if (hit) {
          AC.Audio.parry();
          const F = ensureFight();
          F.playerHp = Math.min(F.playerMaxHp, F.playerHp + 22);
          dealBossDamage(host, 125, "🛡️ PARRY COUNTER");
        } else {
          bossCounter(host, 24);
        }
      };
    });
  }

  function launchCodeStrike(host) {
    const probs = DSA.PROBLEMS || [];
    if (!probs.length) return launchQuickStrike(host);
    const p = probs[Math.floor(Math.random() * probs.length)];
    AC.Codex.openProblemModal(p, () => dealBossDamage(host, 260, "💻 CODE STRIKE"));
  }

  function launchSqlSmite(host) {
    const sqls = DSA.SQL_EX || [];
    if (!sqls.length) return launchQuickStrike(host);
    const s = sqls[Math.floor(Math.random() * sqls.length)];
    AC.Codex.openSqlModal(s, () => dealBossDamage(host, 180, "🛢️ SQL SMITE"));
  }

  AC.Infinity = { renderInfinity, stopInfinity };
})();
