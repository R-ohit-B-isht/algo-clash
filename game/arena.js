/* Algo Clash: Clash Royale Real-Time 2-Lane Canvas Battle Arena + Chests + Quests */
(function () {
  const AC = (window.AC = window.AC || {});

  let activeBattle = null;

  function stopBattle() {
    if (activeBattle && activeBattle.raf) cancelAnimationFrame(activeBattle.raf);
    activeBattle = null;
  }

  function renderBattleHome(host) {
    stopBattle();
    const S = AC.State.get();
    const arena = AC.State.getArena();
    const nextArena = AC.ARENAS.find((a) => a.min > S.trophies);
    const crownPct = Math.min(100, (S.crowns / 10) * 100);

    const chestsHtml = S.chests.map((c, idx) => {
      if (!c) {
        return `<div class="chest-slot empty"><div class="chest-ico" style="opacity:.35">${AC.ico("chest", 28)}</div><div class="chest-lbl">Empty</div><div class="chest-sub">Win battle</div></div>`;
      }
      const spec = AC.CHEST_TYPES[c.type] || AC.CHEST_TYPES.silver;
      return `<button class="chest-slot ready" data-chest="${idx}">
        <div class="chest-ico">${AC.ico(spec.icon, 30)}</div>
        <div class="chest-lbl">${spec.name.replace(" Chest", "")}</div>
        <div class="chest-sub">TAP TO OPEN!</div>
      </button>`;
    }).join("");

    const quests = [
      { id: "q-battle", title: "Win 1 Arena Battle", cur: S.quests.battles, max: 1, gold: 120, gems: 5 },
      { id: "q-prob", title: "Solve 1 DSA Problem", cur: S.quests.problems, max: 1, gold: 150, gems: 8 },
      { id: "q-study", title: "Complete 2 Study Items", cur: S.quests.study, max: 2, gold: 100, gems: 5 }
    ];

    host.innerHTML = `<div class="screen-pad">
      <div class="arena-hero">
        <div class="arena-emblem">${AC.ico(arena.icon, 48)}</div>
        <div class="arena-name">Arena ${arena.id}: ${arena.name}</div>
        <div class="trophy-row">${AC.ico("trophy", 15)} ${S.trophies} Trophies ${nextArena ? `<span style="opacity:.65;font-size:11px">/ ${nextArena.min}</span>` : "· MAX"}</div>

        <div class="crown-bar-wrap">
          <div class="crown-bar-top">
            <span>${AC.ico("crown", 14)} Crown Chest</span>
            <span>${S.crowns} / 10 Crowns</span>
          </div>
          <div class="prog-track"><div class="prog-fill" style="width:${crownPct}%"></div></div>
          ${S.crowns >= 10 ? `<button class="clash-btn gold sm block" id="btn-claim-crown" style="margin-top:8px">${AC.ico("chest", 15)} Open Crown Chest!</button>` : ""}
        </div>

        <div class="action-grid-2">
          <button class="clash-btn gold block" id="btn-start-battle">${AC.ico("battle", 16)} Battle!</button>
          <button class="clash-btn elixir block" id="btn-start-blitz">${AC.ico("bolt", 16)} 2x Blitz</button>
        </div>
        <div style="margin-top:8px;font-size:11px;color:#cbd5e1">
          Wins: <b>${S.wins}</b> · Streak: <b>${S.streak}d</b> · Deck Avg: <b>${avgElixir()}</b> ${AC.ico("elixir", 12)}
        </div>
      </div>

      <div class="clash-panel">
        <div class="section-hdr">
          <h3 class="section-title">Loot Chests</h3>
          <span class="pill-badge gold">Win Battles for Drops</span>
        </div>
        <div class="chest-grid">${chestsHtml}</div>
      </div>

      <div class="clash-panel">
        <div class="section-hdr">
          <h3 class="section-title">Daily Quests</h3>
          <span class="pill-badge green">Resets Daily</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${quests.map((q) => {
            const done = q.cur >= q.max;
            const claimed = !!S.quests.claimed[q.id];
            return `<div class="list-item" style="cursor:default">
              <div style="flex:1">
                <div class="li-title">${q.title}</div>
                <div class="li-sub">${Math.min(q.cur, q.max)}/${q.max} · Reward: ${AC.ico("gold", 12)} ${q.gold} ${AC.ico("gem", 12)} ${q.gems}</div>
              </div>
              ${claimed ? `<span class="pill-badge green">Claimed ✓</span>` :
                done ? `<button class="clash-btn green sm" data-claim-q="${q.id}" data-g="${q.gold}" data-m="${q.gems}">Claim</button>` :
                `<span class="pill-badge">${Math.min(q.cur, q.max)}/${q.max}</span>`}
            </div>`;
          }).join("")}
        </div>
      </div>
    </div>`;

    host.querySelector("#btn-start-battle").onclick = () => { AC.Audio.click(); startLiveBattle(host, false); };
    host.querySelector("#btn-start-blitz").onclick = () => { AC.Audio.click(); startLiveBattle(host, true); };

    const crownBtn = host.querySelector("#btn-claim-crown");
    if (crownBtn) {
      crownBtn.onclick = () => {
        const res = AC.State.claimCrownChest();
        if (!res) return;
        AC.Audio.chest();
        AC.openModal(`<div style="text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center">
          <div style="font-size:52px">👑</div>
          <h2 style="margin:0;font-family:var(--font-display);color:#fde047">CROWN CHEST OPENED!</h2>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <span class="pill-badge gold">+${res.gold} 🪙</span>
            <span class="pill-badge elixir">+${res.elixir} 💧</span>
            <span class="pill-badge">+${res.gems} 💎</span>
          </div>
          <div class="clash-panel" style="width:100%">
            <div style="font-size:32px">${res.card.icon}</div>
            <div style="font-weight:900">${res.card.name} (+${res.shards} Shards)</div>
            <div style="font-size:11px;color:#93c5fd">${res.card.pattern}</div>
          </div>
          <button class="clash-btn gold block" id="m-ok">Awesome!</button>
        </div>`, (m) => { m.querySelector("#m-ok").onclick = () => { AC.closeModal(); renderBattleHome(host); }; });
      };
    }

    host.querySelectorAll("[data-chest]").forEach((btn) => {
      btn.onclick = () => {
        const res = AC.State.openChest(Number(btn.dataset.chest));
        if (!res) return;
        AC.Audio.chest();
        AC.openModal(`<div style="text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center">
          <div>${AC.ico(res.spec.icon, 52)}</div>
          <h2 style="margin:0;font-family:var(--font-display);color:#fde047">${res.spec.name}!</h2>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
            <span class="pill-badge gold">+${res.gold} ${AC.ico("gold", 13)}</span>
            <span class="pill-badge elixir">+${res.elixir} ${AC.ico("elixir", 13)}</span>
            <span class="pill-badge">+${res.gems} ${AC.ico("gem", 13)}</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(${res.drops.length},1fr);gap:8px;width:100%">
            ${res.drops.map((d) => `<div class="clash-panel" style="padding:8px">
              <div>${AC.ico(d.card.icon, 28)}</div>
              <div style="font-size:11px;font-weight:900;margin-top:4px">${d.card.name}</div>
              <div style="font-size:11px;color:#4ade80;font-weight:800">+${d.qty} Shards</div>
            </div>`).join("")}
          </div>
          <button class="clash-btn gold block" id="m-ok">Collect Loot</button>
        </div>`, (m) => { m.querySelector("#m-ok").onclick = () => { AC.closeModal(); renderBattleHome(host); }; });
      };
    });

    host.querySelectorAll("[data-claim-q]").forEach((btn) => {
      btn.onclick = () => {
        S.quests.claimed[btn.dataset.claimQ] = true;
        AC.State.addRewards({ gold: Number(btn.dataset.g), gems: Number(btn.dataset.m), xp: 30 });
        AC.Audio.upgrade();
        AC.toast(`Quest claimed! +${btn.dataset.g}🪙 +${btn.dataset.m}💎`);
        renderBattleHome(host);
      };
    });
  }

  function avgElixir() {
    const S = AC.State.get();
    const total = S.deck.reduce((sum, id) => sum + AC.State.cardById(id).cost, 0);
    return (total / Math.max(1, S.deck.length)).toFixed(1);
  }

  function startLiveBattle(host, blitzMode) {
    stopBattle();
    const S = AC.State.get();
    const arena = AC.State.getArena();
    const thLv = (S.buildings.townhall && S.buildings.townhall.level) || 1;
    const pTowerHp = 1150 + thLv * 140;
    const kTowerHp = 1850 + thLv * 220;
    const eScale = 0.88 + arena.enemyLv * 0.11;

    host.innerHTML = `<div class="battle-stage">
      <div class="battle-top-bar">
        <span style="color:#f87171;display:inline-flex;align-items:center;gap:4px">AI Lv.${arena.enemyLv} · ${AC.ico("crown", 14)} <b id="b-ecrowns">0</b></span>
        <span class="battle-timer" id="b-timer">${blitzMode ? "2x 1:30" : "2:00"}</span>
        <span style="color:#60a5fa;display:inline-flex;align-items:center;gap:4px">${AC.ico("crown", 14)} <b id="b-pcrowns">0</b> · <button class="hud-icon-btn" id="b-exit" style="display:inline-grid;width:24px;height:24px;font-size:11px">✕</button></span>
      </div>
      <div class="arena-canvas-wrap" id="arena-wrap">
        <canvas id="arena-canvas"></canvas>
      </div>
      <div class="battle-controls">
        <div class="elixir-row">
          <div class="elixir-orb" id="b-elixir-num">5</div>
          <div class="elixir-bar">
            <div class="elixir-fill" id="b-elixir-fill" style="width:50%"></div>
            <div class="elixir-ticks">${"<span></span>".repeat(10)}</div>
          </div>
          <button class="clash-btn elixir sm" id="b-overdrive">${AC.ico("bolt", 13)} +3</button>
        </div>
        <div class="hand-row" id="b-hand"></div>
      </div>
    </div>`;

    const wrap = host.querySelector("#arena-wrap");
    const canvas = host.querySelector("#arena-canvas");
    const ctx = canvas.getContext("2d");

    // Logical coordinate space: 360 x 520 (classic portrait Clash Royale ratio)
    const W = 360, H = 520;
    const RIVER_Y = H / 2;
    const BRIDGES = [92, 268];

    function resize() {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
    }
    resize();

    // Shuffle 8-card deck into 4-card hand + 4-card queue
    const shuffled = [...S.deck].sort(() => Math.random() - 0.5);
    const hand = shuffled.slice(0, 4);
    const queue = shuffled.slice(4);
    const aiDeck = AC.CARDS.filter((c) => c.role !== "spell").sort(() => Math.random() - 0.5).slice(0, 8);

    const towers = [
      { id: "epL", team: "enemy", kind: "princess", x: 92, y: 92, r: 22, hp: Math.round(pTowerHp * eScale), maxHp: Math.round(pTowerHp * eScale), dps: Math.round(52 * eScale), range: 132, cd: 0 },
      { id: "epR", team: "enemy", kind: "princess", x: 268, y: 92, r: 22, hp: Math.round(pTowerHp * eScale), maxHp: Math.round(pTowerHp * eScale), dps: Math.round(52 * eScale), range: 132, cd: 0 },
      { id: "eK", team: "enemy", kind: "king", x: 180, y: 46, r: 28, hp: Math.round(kTowerHp * eScale), maxHp: Math.round(kTowerHp * eScale), dps: Math.round(64 * eScale), range: 145, cd: 0 },
      { id: "ppL", team: "player", kind: "princess", x: 92, y: H - 92, r: 22, hp: pTowerHp, maxHp: pTowerHp, dps: 56 + thLv * 4, range: 132, cd: 0 },
      { id: "ppR", team: "player", kind: "princess", x: 268, y: H - 92, r: 22, hp: pTowerHp, maxHp: pTowerHp, dps: 56 + thLv * 4, range: 132, cd: 0 },
      { id: "pK", team: "player", kind: "king", x: 180, y: H - 46, r: 28, hp: kTowerHp, maxHp: kTowerHp, dps: 68 + thLv * 5, range: 145, cd: 0 }
    ];

    const B = {
      timeLeft: blitzMode ? 90 : 120,
      blitz: blitzMode,
      elixir: 5.5,
      aiElixir: 4.5,
      aiTimer: 2.2,
      selectedSlot: 0,
      rageTimer: 0,
      paused: false,
      ended: false,
      shake: 0,
      units: [],
      projectiles: [],
      particles: [],
      popups: [],
      towers,
      hand,
      queue,
      overdriveCd: 0,
      lastTs: performance.now(),
      raf: null
    };
    activeBattle = B;

    function spawnParticles(x, y, color, n = 10) {
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 25 + Math.random() * 80;
        B.particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0.45 + Math.random() * 0.3, maxLife: 0.75, r: 2.5 + Math.random() * 3, color });
      }
    }

    function addPopup(x, y, text, color = "#fde047") {
      B.popups.push({ x, y, text, color, life: 0.85 });
    }

    function deployCard(cardId, team, x, y) {
      const st = team === "player" ? AC.State.cardStats(cardId) : { ...AC.State.cardById(cardId), level: arena.enemyLv, hp: Math.round(AC.State.cardById(cardId).hp * eScale), dps: Math.round(AC.State.cardById(cardId).dps * eScale) };
      if (st.role === "spell") {
        AC.Audio.spell();
        spawnParticles(x, y, st.color, 22);
        B.shake = 6;
        addPopup(x, y - 14, st.name + "!", st.color);
        const rad = st.splash || 70;
        const targets = [...B.units, ...B.towers].filter((t) => t.team !== team && t.hp > 0);
        targets.forEach((t) => {
          const d = Math.hypot(t.x - x, t.y - y);
          if (d <= rad + (t.r || 14)) {
            const dmg = t.kind ? Math.round(st.dps * 0.55) : st.dps;
            t.hp -= dmg;
            t.hitFlash = 0.18;
            if (st.id === "interval-frost") t.slowTimer = 3.2;
            addPopup(t.x, t.y - 12, "-" + dmg, "#f87171");
          }
        });
        return;
      }

      if (team === "player") AC.Audio.deploy();
      spawnParticles(x, y, team === "player" ? "#60a5fa" : "#f87171", 10);
      const count = st.count || 1;
      for (let i = 0; i < count; i++) {
        const ox = count > 1 ? (i - (count - 1) / 2) * 16 : 0;
        const oy = count > 1 ? (i % 2) * 10 - 5 : 0;
        B.units.push({
          id: "u-" + Math.random(),
          team,
          card: st,
          x: Math.max(24, Math.min(W - 24, x + ox)),
          y: Math.max(36, Math.min(H - 36, y + oy)),
          r: st.role === "tank" ? 16 : st.role === "swarm" ? 9 : 13,
          hp: st.hp,
          maxHp: st.hp,
          dps: st.dps,
          range: st.range,
          speed: st.speed,
          cd: 0,
          hitFlash: 0,
          slowTimer: 0
        });
      }
    }

    function renderHand() {
      const handEl = host.querySelector("#b-hand");
      if (!handEl) return;
      const nextCard = AC.State.cardById(B.queue[0]);
      handEl.innerHTML = `<div class="next-slot">
        <span>NEXT</span>
        <span>${AC.ico(nextCard.icon, 20)}</span>
        <span>${nextCard.cost}</span>
      </div>` + B.hand.map((cid, idx) => {
        const c = AC.State.cardById(cid);
        const can = B.elixir >= c.cost;
        const sel = B.selectedSlot === idx;
        return `<button class="battle-card-btn ${sel ? "selected" : ""} ${can ? "" : "locked"}" data-slot="${idx}">
          <span class="bc-cost">${c.cost}</span>
          <span class="bc-ico">${AC.ico(c.icon, 24)}</span>
          <span class="bc-name">${c.name}</span>
        </button>`;
      }).join("");
      handEl.querySelectorAll("[data-slot]").forEach((btn) => {
        btn.onclick = () => {
          B.selectedSlot = Number(btn.dataset.slot);
          AC.Audio.click();
          renderHand();
        };
      });
    }
    renderHand();

    // Tap/click on Canvas to deploy selected card
    canvas.addEventListener("pointerdown", (e) => {
      if (B.paused || B.ended) return;
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * W;
      const y = ((e.clientY - rect.top) / rect.height) * H;
      const cid = B.hand[B.selectedSlot];
      if (!cid) return;
      const spec = AC.State.cardById(cid);
      if (B.elixir < spec.cost) {
        AC.toast("Need " + spec.cost + " Elixir — tap ⚡ +3💧!");
        return;
      }
      if (spec.role !== "spell" && y < RIVER_Y + 12) {
        AC.toast("Deploy troops on your side (below river)!");
        return;
      }
      B.elixir -= spec.cost;
      deployCard(cid, "player", x, y);
      // Cycle card
      B.queue.push(cid);
      B.hand[B.selectedSlot] = B.queue.shift();
      renderHand();
    });

    // ⚡ Knowledge Overdrive (+3.5 Elixir + 6s Rage!)
    host.querySelector("#b-overdrive").onclick = () => {
      if (B.paused || B.ended) return;
      if (B.overdriveCd > 0) {
        AC.toast(`Overdrive ready in ${Math.ceil(B.overdriveCd)}s`);
        return;
      }
      B.paused = true;
      AC.Audio.click();
      const ch = AC.State.randomChallenge();
      const ov = document.createElement("div");
      ov.className = "overdrive-overlay";
      ov.innerHTML = `
        <div class="section-hdr" style="margin:0">
          <span class="pill-badge elixir">⚡ ELIXIR OVERDRIVE</span>
          <span class="pill-badge gold">+3.5💧 & RAGE</span>
        </div>
        <div style="font-size:11px;color:#93c5fd;font-weight:800">${ch.tag}</div>
        <div style="font-size:14px;font-weight:800;line-height:1.4;white-space:pre-line">${AC.esc(ch.q)}</div>
        <div style="display:flex;flex-direction:column;gap:7px">
          ${ch.opts.map((o, i) => `<button class="quiz-opt" data-opt="${i}">${AC.esc(o)}</button>`).join("")}
        </div>
        <button class="clash-btn blue sm" id="ov-skip" style="margin-top:auto">Resume Battle</button>
      `;
      wrap.appendChild(ov);
      ov.querySelector("#ov-skip").onclick = () => { ov.remove(); B.paused = false; B.lastTs = performance.now(); };
      ov.querySelectorAll("[data-opt]").forEach((btn) => {
        btn.onclick = () => {
          const picked = Number(btn.dataset.opt);
          const ok = picked === ch.answer;
          btn.classList.add(ok ? "correct" : "wrong");
          if (ok) {
            AC.Audio.elixir();
            B.elixir = Math.min(10, B.elixir + 3.5);
            B.rageTimer = 6.5;
            B.overdriveCd = 6;
            addPopup(W / 2, H * 0.65, "+3.5 ELIXIR · RAGE!", "#fb4cff");
            spawnParticles(W / 2, H * 0.65, "#fb4cff", 20);
          } else {
            AC.Audio.wrong();
            B.overdriveCd = 4;
            ov.querySelectorAll("[data-opt]")[ch.answer]?.classList.add("correct");
          }
          setTimeout(() => { ov.remove(); B.paused = false; B.lastTs = performance.now(); renderHand(); }, ok ? 480 : 1050);
        };
      });
    };

    host.querySelector("#b-exit").onclick = () => {
      stopBattle();
      renderBattleHome(host);
    };

    function countCrowns(team) {
      // Crowns scored by `team` = destroyed enemy towers (if enemy King down -> 3)
      const opp = team === "player" ? "enemy" : "player";
      const king = B.towers.find((t) => t.team === opp && t.kind === "king");
      if (king && king.hp <= 0) return 3;
      return B.towers.filter((t) => t.team === opp && t.hp <= 0).length;
    }

    function finishBattle(playerWon, draw) {
      if (B.ended) return;
      B.ended = true;
      stopBattle();
      const pCrowns = countCrowns("player");
      const eCrowns = countCrowns("enemy");
      const trophiesDelta = playerWon ? 30 : (draw ? 5 : -10);
      S.trophies = Math.max(0, S.trophies + trophiesDelta);
      if (S.trophies > S.bestTrophies) S.bestTrophies = S.trophies;
      if (playerWon) {
        S.wins += 1;
        S.quests.battles += 1;
        AC.Audio.victory();
      } else {
        S.losses += 1;
        AC.Audio.defeat();
      }
      const gold = playerWon ? 90 + pCrowns * 25 : 35 + pCrowns * 15;
      const elixir = playerWon ? 55 + pCrowns * 15 : 20;
      const chestType = playerWon ? (pCrowns === 3 && Math.random() < 0.35 ? "magical" : Math.random() < 0.4 ? "gold" : "silver") : null;
      const gotChest = chestType ? AC.State.awardChest(chestType) : false;
      AC.State.addRewards({ gold, elixir, xp: playerWon ? 45 : 18, crowns: pCrowns });

      AC.openModal(`<div style="text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center">
        <div style="font-size:42px;letter-spacing:6px">${"👑".repeat(Math.max(1, pCrowns))}</div>
        <h2 style="margin:0;font-family:var(--font-display);font-size:24px;color:${playerWon ? "#fde047" : "#f87171"}">${playerWon ? "VICTORY!" : draw ? "DRAW!" : "DEFEAT"}</h2>
        <div style="font-size:13px;color:#cbd5e1">You ${pCrowns} — ${eCrowns} Opponent</div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
          <span class="pill-badge gold">${trophiesDelta >= 0 ? "+" : ""}${trophiesDelta} 🏆</span>
          <span class="pill-badge gold">+${gold} 🪙</span>
          <span class="pill-badge elixir">+${elixir} 💧</span>
          ${gotChest ? `<span class="pill-badge green">+1 ${AC.CHEST_TYPES[chestType].icon} Chest</span>` : ""}
        </div>
        <div class="action-grid-2" style="width:100%;margin-top:4px">
          <button class="clash-btn blue block" id="end-home">Lobby</button>
          <button class="clash-btn gold block" id="end-again">Rematch</button>
        </div>
      </div>`, (m) => {
        m.querySelector("#end-home").onclick = () => { AC.closeModal(); renderBattleHome(host); };
        m.querySelector("#end-again").onclick = () => { AC.closeModal(); startLiveBattle(host, blitzMode); };
      });
    }

    function step(dt) {
      if (B.paused || B.ended) return;
      B.timeLeft = Math.max(0, B.timeLeft - dt);
      if (B.overdriveCd > 0) B.overdriveCd = Math.max(0, B.overdriveCd - dt);
      if (B.rageTimer > 0) B.rageTimer = Math.max(0, B.rageTimer - dt);
      if (B.shake > 0) B.shake = Math.max(0, B.shake - dt * 18);

      const doubleElixir = B.blitz || B.timeLeft <= 45;
      const rate = doubleElixir ? 1.15 : 0.62;
      const prevInt = Math.floor(B.elixir);
      B.elixir = Math.min(10, B.elixir + dt * rate);
      B.aiElixir = Math.min(10, B.aiElixir + dt * rate * 0.92);
      if (Math.floor(B.elixir) !== prevInt) renderHand();

      // Strategic AI deployment
      B.aiTimer -= dt;
      if (B.aiTimer <= 0) {
        const pick = aiDeck[Math.floor(Math.random() * aiDeck.length)];
        if (B.aiElixir >= pick.cost) {
          B.aiElixir -= pick.cost;
          const laneX = Math.random() < 0.5 ? BRIDGES[0] : BRIDGES[1];
          deployCard(pick.id, "enemy", laneX + (Math.random() * 34 - 17), 130 + Math.random() * 55);
          B.aiTimer = doubleElixir ? 1.7 : 2.8;
        } else {
          B.aiTimer = 0.6;
        }
      }

      // Towers attack nearest enemy unit
      B.towers.forEach((t) => {
        if (t.hp <= 0) return;
        if (t.hitFlash > 0) t.hitFlash -= dt;
        t.cd -= dt;
        if (t.cd <= 0) {
          let best = null, bestD = t.range;
          for (const u of B.units) {
            if (u.team === t.team || u.hp <= 0) continue;
            const d = Math.hypot(u.x - t.x, u.y - t.y);
            if (d < bestD) { bestD = d; best = u; }
          }
          if (best) {
            t.cd = 0.85;
            B.projectiles.push({ x: t.x, y: t.y, tx: best.x, ty: best.y, target: best, dmg: Math.round(t.dps * 0.85), splash: 0, color: t.team === "player" ? "#60a5fa" : "#f87171", speed: 290 });
          }
        }
      });

      // Units move & fight
      for (const u of B.units) {
        if (u.hp <= 0) continue;
        if (u.hitFlash > 0) u.hitFlash -= dt;
        if (u.slowTimer > 0) u.slowTimer -= dt;
        const speedMult = (u.slowTimer > 0 ? 0.5 : 1) * (u.team === "player" && B.rageTimer > 0 ? 1.35 : 1);
        const dpsMult = (u.team === "player" && B.rageTimer > 0 ? 1.35 : 1);

        // Find target
        let target = null, bestD = Infinity;
        const candidates = u.card.buildingsOnly
          ? B.towers.filter((t) => t.team !== u.team && t.hp > 0)
          : [...B.units.filter((o) => o.team !== u.team && o.hp > 0), ...B.towers.filter((t) => t.team !== u.team && t.hp > 0)];

        for (const c of candidates) {
          const d = Math.hypot(c.x - u.x, c.y - u.y) - (c.r || 12);
          if (d < bestD && (c.kind || d < 125)) { bestD = d; target = c; }
        }
        if (!target) {
          const oppTowers = B.towers.filter((t) => t.team !== u.team && t.hp > 0);
          for (const c of oppTowers) {
            const d = Math.hypot(c.x - u.x, c.y - u.y) - c.r;
            if (d < bestD) { bestD = d; target = c; }
          }
        }
        if (!target) continue;

        if (bestD <= u.range) {
          u.cd -= dt * speedMult;
          if (u.cd <= 0) {
            u.cd = 0.95;
            const dmg = Math.round(u.dps * 0.95 * dpsMult);
            if (u.range > 45) {
              B.projectiles.push({ x: u.x, y: u.y, tx: target.x, ty: target.y, target, dmg, splash: u.card.splash || 0, color: u.card.color, speed: 260, team: u.team });
            } else {
              applyHit(target, dmg, u.card.splash || 0, u.team, u.card.color);
            }
          }
        } else {
          // Route via nearest bridge if crossing river on ground
          let gx = target.x, gy = target.y;
          const needCross = u.card.role !== "flying" && ((u.y > RIVER_Y + 14 && target.y < RIVER_Y - 14) || (u.y < RIVER_Y - 14 && target.y > RIVER_Y + 14));
          if (needCross) {
            const bx = Math.abs(u.x - BRIDGES[0]) < Math.abs(u.x - BRIDGES[1]) ? BRIDGES[0] : BRIDGES[1];
            if (Math.abs(u.x - bx) > 16) { gx = bx; gy = RIVER_Y; }
          }
          const ang = Math.atan2(gy - u.y, gx - u.x);
          u.x += Math.cos(ang) * u.speed * speedMult * dt;
          u.y += Math.sin(ang) * u.speed * speedMult * dt;
        }
      }

      // Projectiles
      for (let i = B.projectiles.length - 1; i >= 0; i--) {
        const p = B.projectiles[i];
        const tx = p.target && p.target.hp > 0 ? p.target.x : p.tx;
        const ty = p.target && p.target.hp > 0 ? p.target.y : p.ty;
        const dx = tx - p.x, dy = ty - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          if (p.target && p.target.hp > 0) applyHit(p.target, p.dmg, p.splash, p.team, p.color);
          B.projectiles.splice(i, 1);
        } else {
          p.x += (dx / dist) * p.speed * dt;
          p.y += (dy / dist) * p.speed * dt;
        }
      }

      // Cleanup dead units & check tower collapses
      B.units = B.units.filter((u) => {
        if (u.hp <= 0) { spawnParticles(u.x, u.y, u.card.color, 8); return false; }
        return true;
      });
      B.towers.forEach((t) => {
        if (t.hp <= 0 && !t.collapsed) {
          t.collapsed = true;
          B.shake = 12;
          AC.Audio.towerDown();
          spawnParticles(t.x, t.y, "#fbbf24", 26);
          addPopup(t.x, t.y, "CROWN! 👑", "#fde047");
        }
      });

      // Particles & popups
      B.particles = B.particles.filter((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; return p.life > 0; });
      B.popups = B.popups.filter((p) => { p.y -= 26 * dt; p.life -= dt; return p.life > 0; });

      // HUD updates
      const pC = countCrowns("player"), eC = countCrowns("enemy");
      const elP = host.querySelector("#b-pcrowns"), elE = host.querySelector("#b-ecrowns");
      if (elP) elP.textContent = pC;
      if (elE) elE.textContent = eC;
      const elFill = host.querySelector("#b-elixir-fill"), elNum = host.querySelector("#b-elixir-num");
      if (elFill) elFill.style.width = (B.elixir / 10) * 100 + "%";
      if (elNum) elNum.textContent = Math.floor(B.elixir);
      const tEl = host.querySelector("#b-timer");
      if (tEl) {
        const m = Math.floor(B.timeLeft / 60), s = Math.floor(B.timeLeft % 60);
        tEl.textContent = (doubleElixir ? "⚡2x " : "") + m + ":" + String(s).padStart(2, "0");
        tEl.classList.toggle("overtime", doubleElixir);
      }

      // End conditions
      if (pC >= 3) return finishBattle(true, false);
      if (eC >= 3) return finishBattle(false, false);
      if (B.timeLeft <= 0) {
        if (pC > eC) finishBattle(true, false);
        else if (eC > pC) finishBattle(false, false);
        else {
          const pSum = B.towers.filter((t) => t.team === "player").reduce((a, t) => a + Math.max(0, t.hp), 0);
          const eSum = B.towers.filter((t) => t.team === "enemy").reduce((a, t) => a + Math.max(0, t.hp), 0);
          finishBattle(pSum > eSum, pSum === eSum);
        }
      }
    }

    function applyHit(target, dmg, splash, team, color) {
      target.hp -= dmg;
      target.hitFlash = 0.12;
      if (splash > 0) {
        spawnParticles(target.x, target.y, color, 8);
        [...B.units, ...B.towers].forEach((o) => {
          if (o !== target && o.team !== team && o.hp > 0 && Math.hypot(o.x - target.x, o.y - target.y) <= splash) {
            o.hp -= Math.round(dmg * 0.6);
            o.hitFlash = 0.1;
          }
        });
      }
    }

    function draw() {
      const cw = canvas.width, ch = canvas.height;
      ctx.save();
      ctx.scale(cw / W, ch / H);
      if (B.shake > 0) ctx.translate((Math.random() - 0.5) * B.shake, (Math.random() - 0.5) * B.shake);

      // Checkerboard Clash grass
      const tile = 30;
      for (let gx = 0; gx < W; gx += tile) {
        for (let gy = 0; gy < H; gy += tile) {
          ctx.fillStyle = ((gx / tile + gy / tile) % 2 === 0) ? "#2d6a36" : "#265c2e";
          ctx.fillRect(gx, gy, tile, tile);
        }
      }

      // Stone lanes
      ctx.fillStyle = "rgba(214, 198, 165, 0.25)";
      BRIDGES.forEach((bx) => { ctx.fillRect(bx - 16, 75, 32, H - 150); });
      ctx.fillRect(92, 92 - 12, 176, 24);
      ctx.fillRect(92, H - 92 - 12, 176, 24);

      // River
      const rGrad = ctx.createLinearGradient(0, RIVER_Y - 18, 0, RIVER_Y + 18);
      rGrad.addColorStop(0, "#1d6fa5");
      rGrad.addColorStop(0.5, "#38bdf8");
      rGrad.addColorStop(1, "#1d6fa5");
      ctx.fillStyle = rGrad;
      ctx.fillRect(0, RIVER_Y - 16, W, 32);

      // Wooden Bridges
      BRIDGES.forEach((bx) => {
        ctx.fillStyle = "#92400e";
        ctx.fillRect(bx - 22, RIVER_Y - 20, 44, 40);
        ctx.fillStyle = "#b45309";
        for (let py = -16; py <= 14; py += 8) ctx.fillRect(bx - 20, RIVER_Y + py, 40, 5);
        ctx.strokeStyle = "#451a03";
        ctx.lineWidth = 2;
        ctx.strokeRect(bx - 22, RIVER_Y - 20, 44, 40);
      });

      // Valid deployment highlight
      const selCard = B.hand[B.selectedSlot] ? AC.State.cardById(B.hand[B.selectedSlot]) : null;
      if (selCard && B.elixir >= selCard.cost) {
        ctx.fillStyle = selCard.role === "spell" ? "rgba(251, 76, 255, 0.08)" : "rgba(59, 130, 246, 0.12)";
        ctx.fillRect(0, selCard.role === "spell" ? 0 : RIVER_Y + 16, W, selCard.role === "spell" ? H : H - RIVER_Y - 16);
      }

      // Rage tint
      if (B.rageTimer > 0) {
        ctx.fillStyle = "rgba(251, 76, 255, 0.10)";
        ctx.fillRect(0, 0, W, H);
      }

      // Draw Towers
      B.towers.forEach((t) => {
        if (t.hp <= 0) {
          ctx.fillStyle = "rgba(30, 41, 59, 0.65)";
          ctx.beginPath(); ctx.arc(t.x, t.y, t.r * 0.85, 0, Math.PI * 2); ctx.fill();
          return;
        }
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.beginPath(); ctx.ellipse(t.x, t.y + t.r * 0.75, t.r, t.r * 0.45, 0, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = t.hitFlash > 0 ? "#fff" : (t.team === "player" ? "#1d4ed8" : "#b91c1c");
        ctx.strokeStyle = t.team === "player" ? "#93c5fd" : "#fca5a5";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(t.x - t.r, t.y - t.r, t.r * 2, t.r * 2, 7);
        ctx.fill();
        ctx.stroke();

        // Crisp castle battlements + King Crown vector art
        ctx.fillStyle = t.team === "player" ? "#60a5fa" : "#f87171";
        for (let bx = -t.r + 3; bx <= t.r - 9; bx += 11) {
          ctx.fillRect(t.x + bx, t.y - t.r - 4, 7, 6);
        }
        if (t.kind === "king") {
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.moveTo(t.x - 11, t.y + 8);
          ctx.lineTo(t.x - 13, t.y - 6);
          ctx.lineTo(t.x - 4, t.y + 1);
          ctx.lineTo(t.x, t.y - 10);
          ctx.lineTo(t.x + 4, t.y + 1);
          ctx.lineTo(t.x + 13, t.y - 6);
          ctx.lineTo(t.x + 11, t.y + 8);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = "#e2e8f0";
          ctx.beginPath();
          ctx.arc(t.x, t.y, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#0f172a";
          ctx.beginPath();
          ctx.arc(t.x, t.y, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // HP Bar
        const bw = t.r * 2.2, bh = 6, bx = t.x - bw / 2, by = t.y - t.r - 12;
        ctx.fillStyle = "#090f1d";
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = t.team === "player" ? "#38bdf8" : "#f87171";
        ctx.fillRect(bx, by, bw * Math.max(0, t.hp / t.maxHp), bh);
      });

      // Draw Units
      B.units.forEach((u) => {
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.beginPath(); ctx.ellipse(u.x, u.y + u.r * 0.85, u.r * 0.9, u.r * 0.42, 0, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = u.hitFlash > 0 ? "#ffffff" : (u.team === "player" ? "#1e40af" : "#991b1b");
        ctx.strokeStyle = u.card.color || (u.team === "player" ? "#60a5fa" : "#fca5a5");
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(u.x, u.y, u.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "900 " + Math.max(8, Math.round(u.r * 0.85)) + "px Trebuchet MS, sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(u.card.tag || "U", u.x, u.y + 0.5);

        const bw = Math.max(22, u.r * 2), bx = u.x - bw / 2, by = u.y - u.r - 8;
        ctx.fillStyle = "#090f1d"; ctx.fillRect(bx, by, bw, 4);
        ctx.fillStyle = u.team === "player" ? "#4ade80" : "#ef4444";
        ctx.fillRect(bx, by, bw * Math.max(0, u.hp / u.maxHp), 4);
      });

      // Projectiles
      B.projectiles.forEach((p) => {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2); ctx.fill();
      });

      // Particles
      B.particles.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Popups
      ctx.font = "bold 13px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      B.popups.forEach((p) => {
        ctx.globalAlpha = Math.min(1, p.life * 1.5);
        ctx.fillStyle = "#000"; ctx.fillText(p.text, p.x + 1, p.y + 1);
        ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y);
      });
      ctx.globalAlpha = 1;

      ctx.restore();
    }

    function loop(ts) {
      const dt = Math.min(0.05, (ts - B.lastTs) / 1000);
      B.lastTs = ts;
      step(dt);
      draw();
      if (!B.ended) B.raf = requestAnimationFrame(loop);
    }
    B.raf = requestAnimationFrame(loop);
  }

  AC.Arena = { renderBattleHome, stopBattle };
})();
