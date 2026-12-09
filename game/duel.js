/* Algo Clash: knowledge duels. Every move is a real question. */
(function () {
  const AC = (window.AC = window.AC || {});
  const DSA = window.DSA || {};

  const BOSSES = [
    { name: "Nested Loop", img: "boss1", lore: "Beat brute force with the right pattern." },
    { name: "Off-by-One", img: "boss2", lore: "Pointers and binary search, done precisely." },
    { name: "Stack Overflow", img: "boss3", lore: "Recursion, trees and monotonic stacks." },
    { name: "N+1 Query", img: "boss4", lore: "Slow queries, joins and indexing." },
    { name: "Cache Stampede", img: "boss5", lore: "DP, graphs and distributed systems." }
  ];
  const MOVES = [
    { id: "pattern", ico: "target", name: "Pattern", sub: "Name the pattern", dmg: 130 },
    { id: "code", ico: "code", name: "Code fill", sub: "Find the missing line", dmg: 160 },
    { id: "sql", ico: "sql", name: "SQL", sub: "Pick the right query", dmg: 140 },
    { id: "why", ico: "shield", name: "Why", sub: "Explain it · heals 25", dmg: 90 }
  ];

  const DEEP = [
    { id: "concept", ico: "topics", name: "Concept", sub: "Definitions and key terms", dmg: 120, pick: (q) => /Name it|Fill the gap|Recall|table|step|theme|Key point|system/i.test(q.eyebrow || "") },
    { id: "trace", ico: "play", name: "Trace", sub: "Read code, predict the value", dmg: 170, pick: (q) => /code|line|Predict|template|query/i.test(q.eyebrow || "") },
    { id: "cost", ico: "bolt", name: "Cost", sub: "Time and space · heals 15", dmg: 110, heal: 15, pick: (q) => /Cost|Space|Estimate|Stab|budget/i.test(q.eyebrow || "") },
    { id: "any", ico: "duel", name: "Wildcard", sub: "Anything from the bank", dmg: 150, pick: () => true }
  ];
  let subject = "all";
  let fight = null;
  let lastHit = false;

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
    AC.UI.leave();
    const F = ensureFight();
    const bPct = Math.max(0, Math.round((F.bossHp / F.bossMaxHp) * 100));
    const pPct = Math.max(0, Math.round((F.hp / F.maxHp) * 100));

    host.innerHTML = `<div class="screen-pad">
      <div class="boss ${lastHit ? "hit" : ""}">
        <div class="eyebrow">Floor ${F.floor}${F.combo > 1 ? ` · ${F.combo}x streak` : ""}</div>
        <img src="game/img/${F.boss.img}.svg" alt="">
        <div class="title">${AC.esc(F.boss.name)}</div>
        <div class="small muted">${AC.esc(F.boss.lore)}</div>
      </div>
      <div class="stack">
        <div class="meter"><span>Boss</span><div class="bar thick bad"><i style="width:${bPct}%"></i></div><span class="num">${Math.max(0, F.bossHp)}/${F.bossMaxHp}</span></div>
        <div class="meter"><span>You</span><div class="bar thick"><i style="width:${pPct}%"></i></div><span class="num">${Math.max(0, F.hp)}/${F.maxHp}</span></div>
      </div>
      <div class="stack">
        <div class="eyebrow">Subject</div>
        <div class="seg">${[["all", "Everything"]].concat(AC.World.TRACKS.map((t) => [t.id, t.name])).map(([id, nm]) => `<button class="${subject === id ? "active" : ""}" data-subj="${id}">${nm}</button>`).join("")}</div>
        <div class="small faint num">${AC.World.poolOf(subject).length} questions in this bank · best streak ${AC.State.get().comboBest || 0} · highest floor ${AC.State.get().bestBossFloor || 1}</div>
      </div>
      <div class="stack">
        <div class="eyebrow">Answer to attack</div>
        <div class="action-grid-2">
          ${DEEP.map((m) => `<button class="move" data-deep="${m.id}">
            ${AC.ico(m.ico, 24)}
            <span class="strong mt-8">${m.name}</span>
            <span class="small faint">${m.sub}</span>
            <span class="small strong num">${m.dmg} dmg</span>
          </button>`).join("")}
        </div>
        <div class="eyebrow mt-8">Classic moves</div>
        <div class="action-grid-2">
          ${MOVES.map((m) => `<button class="move" data-move="${m.id}">
            ${AC.ico(m.ico, 24)}
            <span class="strong mt-8">${m.name}</span>
            <span class="small faint">${m.sub}</span>
            <span class="small strong num">${m.dmg} dmg</span>
          </button>`).join("")}
        </div>
      </div>
    </div>`;
    lastHit = false;

    host.querySelectorAll("[data-subj]").forEach((b) => (b.onclick = () => { AC.Audio.click(); subject = b.dataset.subj; renderDuel(host); }));
    host.querySelectorAll("[data-deep]").forEach((b) => (b.onclick = () => { AC.Audio.click(); launchDeep(host, DEEP.find((m) => m.id === b.dataset.deep)); }));
    const run = { pattern: launchPatternStrike, code: launchCodeFillStrike, sql: launchSqlSmite, why: launchWhyParry };
    host.querySelectorAll("[data-move]").forEach((b) => {
      b.onclick = () => { AC.Audio.click(); run[b.dataset.move](host); };
    });
  }

  function applyOutcome(host, won, baseDmg, healAmt) {
    const F = ensureFight();
    const S = AC.State.get();
    AC.UI.leave();
    if (won) {
      F.combo += 1;
      if (F.combo > (S.comboBest || 0)) S.comboBest = F.combo;
      const dmg = Math.round(baseDmg * (1 + (F.combo - 1) * 0.15));
      F.bossHp -= dmg;
      if (healAmt) F.hp = Math.min(F.maxHp, F.hp + healAmt);
      AC.Audio.hit();
      lastHit = true;
      AC.floatPop(`-${dmg}`);
    } else {
      F.combo = 0;
      F.hp -= 22 + F.floor * 3;
    }

    if (F.bossHp <= 0) {
      AC.Audio.victory();
      S.bossFloor = F.floor + 1;
      S.bestBossFloor = Math.max(S.bestBossFloor || 1, S.bossFloor);
      S.duelWins = (S.duelWins || 0) + 1;
      S.daily.duels = (S.daily.duels || 0) + 1;
      const xp = 120 + F.floor * 25;
      const gems = 4 + Math.floor(F.floor / 2);
      const img = F.boss.img;
      AC.State.addRewards({ xp, gems });
      fight = null;
      lastHit = false;
      AC.updateHud();
      AC.UI.celebrate(host, {
        title: `Floor ${F.floor} cleared`,
        sub: `${F.boss.name} is down.`,
        rewards: [{ label: "XP earned", value: "+" + xp }, { label: "Gems", value: "+" + gems }],
        cta: `Go to floor ${F.floor + 1}`,
        onDone: () => renderDuel(host)
      });
      return;
    }

    if (F.hp <= 0) {
      F.hp = F.maxHp;
      F.bossHp = F.bossMaxHp;
      F.combo = 0;
      AC.UI.celebrate(host, {
        img: `game/img/${F.boss.img}.svg`,
        title: "Out of focus",
        sub: "The boss recovered. Clear your Review queue, then try again.",
        cta: "Review mistakes",
        onDone: () => AC.goTab("review")
      });
      return;
    }
    AC.State.save();
    renderDuel(host);
  }

  function runQuizAttack(host, { badge, title, prompt, isCode = false, mono = false, options, ok, why, id, dmg, heal = 0 }) {
    AC.UI.quiz(host, {
      eyebrow: `${badge} · ${dmg} dmg`,
      progress: 1 - Math.max(0, fight.bossHp) / fight.bossMaxHp,
      promptHtml: AC.inline(title) + (!isCode && prompt ? `<div class="note muted small mt-8">${AC.esc(prompt)}</div>` : ""),
      code: isCode ? prompt : "",
      options, mono, ok, why,
      okTitle: "Hit",
      badTitle: "Missed",
      onExit: () => renderDuel(host),
      onAnswer: (won) => {
        if (!won) AC.State.recordMistake({ id, kind: "quiz", title, prompt, options, ok, why, mono, isCode });
      },
      onNext: (won) => applyOutcome(host, won, dmg, heal)
    });
  }

  /* Moves that draw on the full question bank of the chosen subject. */
  function launchDeep(host, m) {
    const pool = AC.World.poolOf(subject).filter(m.pick);
    if (!pool.length) return AC.toast("No questions of this kind in this subject");
    const q = pool[Math.floor(Math.random() * pool.length)];
    AC.World.ask(host, Object.assign({}, q, { eyebrow: `${m.name} · ${m.dmg} dmg · ${q.world || q.title}` }), { progress: 1 - Math.max(0, fight.bossHp) / fight.bossMaxHp, onExit: () => renderDuel(host), okTitle: "Hit", badTitle: "Missed" }, (won) => applyOutcome(host, won, m.dmg, m.heal || 0));
  }

  function launchPatternStrike(host) {
    const pats = DSA.PATTERN_MAP || [];
    const probs = (DSA.PROBLEMS || []).filter((p) => p.text && p.pattern && pats.some((x) => x.id === p.pattern));
    const p = probs[Math.floor(Math.random() * probs.length)];
    const pm = pats.find((x) => x.id === p.pattern);
    const wrongs = AC.shuffle(pats.filter((x) => x.id !== p.pattern)).slice(0, 3).map((x) => x.id);
    const options = AC.shuffle([p.pattern, ...wrongs]);
    runQuizAttack(host, {
      badge: "Pattern strike",
      title: `Which pattern solves "${p.title}"?`,
      prompt: (p.text || "").slice(0, 320),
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
    const all = tpl.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#")).map(AC.noComment);
    const second = all.findIndex((l, i) => i > 0 && /^def |^class /.test(l));
    const lines = second > 3 ? all.slice(0, second) : all;
    const idx = Math.min(lines.length - 2, Math.max(1, Math.floor(lines.length / 2)));
    const target = lines[idx].trim();
    const distractorLines = AC.shuffle(
      pats.filter((x) => x.id !== pat.id)
        .map((x) => {
          const ls = (AC.State.getTemplate(x.tpl) || "").split("\n").filter((l) => l.trim().length > 10 && !l.trim().startsWith("def ") && !l.trim().startsWith("#"));
          return ls[Math.floor(Math.random() * ls.length)];
        })
        .filter((l) => l && l.trim() !== target)
    ).slice(0, 3).map((l) => AC.noComment(l).trim());
    const options = AC.shuffle([target, ...distractorLines]);
    const snippet = lines.map((l, i) => (i === idx ? l.match(/^\s*/)[0] + "# ??? missing line" : l)).slice(0, 12).join("\n");

    runQuizAttack(host, {
      badge: "Code fill",
      title: `Which line is missing from ${pat.id}?`,
      prompt: snippet,
      isCode: true,
      mono: true,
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
    const wrongs = AC.shuffle(list.filter((x) => x.id !== q.id)).slice(0, 3).map((x) => x.sol);
    const options = AC.shuffle([q.sol, ...wrongs]);
    runQuizAttack(host, {
      badge: "SQL",
      title: q.task,
      prompt: "",
      mono: true,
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
    const wrongs = AC.shuffle(list.filter((x) => x.id !== w.id)).slice(0, 3).map((x) => AC.clip(x.rungs[0].a, 120));
    const correctTxt = AC.clip(rung.a, 120);
    const options = AC.shuffle([correctTxt, ...wrongs]);
    runQuizAttack(host, {
      badge: "Why",
      title: rung.q,
      prompt: "",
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
