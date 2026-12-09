/* Algo Clash: Progress tab. Everything here moves only when you finish real work. */
(function () {
  const AC = (window.AC = window.AC || {});

  function renderBase(host) {
    AC.UI.leave();
    const S = AC.State.get();
    const sum = AC.State.masterySummary();
    const c = sum.counts;
    const pctAll = Math.round((sum.done / Math.max(1, sum.total)) * 100);

    const areas = [
      { name: "Foundation lessons", ico: "learn", n: c.lessons, tab: "learn" },
      { name: "Visual chapters", ico: "course", n: c.guide, tab: "codex", sub: "guide" },
      { name: "Topic deep dives", ico: "topics", n: c.topics, tab: "codex", sub: "topics" },
      { name: "Patterns", ico: "target", n: c.patterns, tab: "learn" },
      { name: "Problems", ico: "code", n: c.problems, tab: "codex", sub: "problems" },
      { name: "SQL", ico: "sql", n: c.sql, tab: "learn" },
      { name: "Why ladders", ico: "why", n: c.why, tab: "codex", sub: "why" },
      { name: "System design", ico: "design", n: c.labs, tab: "codex", sub: "lab" }
    ];
    const goals = [
      { label: "Finish a lesson", cur: S.daily.lessons, goal: 1 },
      { label: "Solve a problem or query", cur: S.daily.problems, goal: 1 },
      { label: "Win a duel", cur: S.daily.duels, goal: 1 },
      { label: "Review 3 cards or mistakes", cur: S.daily.reviews, goal: 3 }
    ];
    const W = AC.World, T = W.TRACKS, tk = AC.State.todayKey();
    const starTotal = Object.values(S.stars || {}).reduce((a, b) => a + b, 0), nodeTotal = W.stats().nodes;
    const days = S.days || {}, dayKeys = [...Array(14)].map((_, i) => AC.State.dayPlus(i - 13));
    const maxXp = Math.max(50, ...dayKeys.map((k) => (days[k] || {}).xp || 0));
    const tot = Object.values(days).reduce((a, d) => ({ r: a.r + d.right, t: a.t + d.total }), { r: 0, t: 0 });
    const three = Object.values(S.stars || {}).filter((x) => x === 3).length;
    const solved = Object.keys(S.doneProblems).length, P = DSA.PROBLEMS || [];
    const byDiff = ["Easy", "Medium", "Hard"].map((d) => [d, P.filter((p) => p.diff === d && S.doneProblems[p.id]).length, P.filter((p) => p.diff === d).length]);
    const pats = [...new Set(P.map((p) => p.pattern))].map((pt) => [pt, P.filter((p) => p.pattern === pt && S.doneProblems[p.id]).length, P.filter((p) => p.pattern === pt).length]);
    const bosses = Object.keys(S.bosses || {}).length, worlds = W.stats().worlds;
    const BADGES = [
      ["First steps", "Finish any lesson", sum.done >= 1], ["Ten down", "Finish 10 items", sum.done >= 10], ["Fifty", "Finish 50 items", sum.done >= 50], ["Two hundred", "Finish 200 items", sum.done >= 200],
      ["Problem solver", "Pass the tests on 10 problems", solved >= 10], ["Hundred problems", "Pass the tests on 100 problems", solved >= 100], ["Hard hitter", "Solve a Hard problem", byDiff[2][1] >= 1],
      ["Perfectionist", "Three stars on 10 nodes", three >= 10], ["Boss slayer", "Beat 5 world exams", bosses >= 5], ["Track finished", "Beat every exam in one track", T.some((t) => t.worlds.every((w) => (S.bosses || {})[w.id]))],
      ["Week streak", "Study 7 days in a row", S.streak >= 7], ["Month streak", "Study 30 days in a row", S.streak >= 30], ["On a roll", "20 right answers in a row", (S.comboBest || 0) >= 20],
      ["Sharp", "90% accuracy over 100 answers", tot.t >= 100 && tot.r / tot.t >= 0.9], ["Clean slate", "Retire 10 missed questions", (S.retired || 0) >= 10], ["Tower climber", "Reach duel floor 10", (S.bestBossFloor || 1) >= 10]
    ];
    const week = (DSA.WEEKS || []).map((w) => { const items = (w.items || []).filter((x) => /^Solve: /.test(x)).map((x) => P.find((p) => p.title === x.slice(7))).filter(Boolean); return { w, n: items.length, d: items.filter((p) => S.doneProblems[p.id]).length }; });
    const curWeek = week.find((x) => x.n && x.d < x.n) || week[week.length - 1];
    const goalsDone = goals.filter((g) => g.cur >= g.goal).length;
    const toChest = 3 - (sum.done % 3);

    host.innerHTML = `<div class="screen-pad">
      <div class="stack">
        <div class="eyebrow">Overall mastery</div>
        <div class="row between">
          <div class="display num">${pctAll}%</div>
          <div class="small muted num">${sum.done} of ${sum.total} items</div>
        </div>
        <div class="bar thick"><i style="width:${Math.max(1, pctAll)}%"></i></div>
      </div>

      <div class="stat-grid four">
        ${[[S.level, "Level"], [starTotal, `of ${nodeTotal * 3} stars`], [tot.t ? Math.round(tot.r / tot.t * 100) + "%" : "–", `accuracy · ${tot.t} answers`], [Object.keys(days).length, "days studied"]].map(([a, b]) => `<div class="stat"><b class="num">${a}</b><span>${b}</span></div>`).join("")}
      </div>

      <div class="stack">
        <div class="section-hdr"><h2 class="title">Last 14 days</h2><span class="chip">${(days[tk] || {}).xp || 0} XP today</span></div>
        <div class="card"><div class="spark">${dayKeys.map((k) => { const x = (days[k] || {}).xp || 0; return `<div class="${k === tk ? "today" : ""}" title="${k}: ${x} XP"><i class="${x ? "on" : ""}" style="height:${Math.max(x ? 8 : 2, Math.round(x / maxXp * 100))}%"></i><span>${Number(k.slice(8))}</span></div>`; }).join("")}</div></div>
      </div>

      <div class="stack">
        <h2 class="title">Skills</h2>
        <div class="card stack-lg">
          ${AC.State.SKILLS.map((k) => { const v = (S.skills || {})[k] || [0, 0], pc = v[1] ? Math.round(v[0] / v[1] * 100) : 0; return `<div class="stack"><div class="row between"><span class="strong">${k}</span><span class="small faint num">${v[1] ? `${pc}% of ${v[1]}` : "No answers yet"}</span></div><div class="bar ${v[1] >= 5 && pc < 60 ? "bad" : ""}"><i style="width:${pc}%"></i></div></div>`; }).join("")}
          <div class="small faint">Recall: terms and definitions. Code: reading and completing code. Cost: time and space. Reasoning: why, what next, which approach.</div>
        </div>
      </div>

      <div class="stack">
        <div class="section-hdr"><h2 class="title">Tracks</h2><span class="chip">${bosses}/${worlds} exams passed</span></div>
        ${T.map((t) => { const n = t.worlds.reduce((a, w) => a + w.nodes.length, 0), d = t.worlds.reduce((a, w) => a + W.worldDone(w), 0); return `<details class="card track">
          <summary><span class="grow stack"><span class="row between"><span class="item-title">${AC.esc(t.name)}</span><span class="small faint num">${d}/${n} · ${t.worlds.filter((w) => (S.bosses || {})[w.id]).length}/${t.worlds.length} exams</span></span><span class="bar"><i style="width:${Math.round(d / Math.max(1, n) * 100)}%"></i></span></span></summary>
          <div class="stack mt-12">${t.worlds.map((w) => `<button class="kv" data-goworld="${AC.esc(w.id)}" data-track="${t.id}"><span>${(S.bosses || {})[w.id] ? "✓ " : ""}${AC.esc(w.title)}</span><span class="num">${W.worldDone(w)}/${w.nodes.length}</span></button>`).join("")}</div>
        </details>`; }).join("")}
      </div>

      <div class="stack">
        <div class="section-hdr"><h2 class="title">Problems</h2><span class="chip">${solved}/${P.length} solved</span></div>
        <div class="stat-grid">${byDiff.map(([d, a, b]) => `<div class="stat"><b class="num diff-${d}">${a}<small>/${b}</small></b><span>${d}</span></div>`).join("")}</div>
        <details class="card track"><summary><span class="item-title grow">By pattern</span><span class="small faint">${pats.filter((x) => x[1]).length}/${pats.length} started</span></summary>
          <div class="stack mt-12">${pats.map(([pt, a, b]) => `<div class="meter wide"><span>${AC.esc(pt)}</span><div class="bar"><i style="width:${Math.round(a / b * 100)}%"></i></div><span class="num">${a}/${b}</span></div>`).join("")}</div>
        </details>
      </div>

      ${curWeek ? `<div class="stack">
        <div class="section-hdr"><h2 class="title">12-week plan</h2><span class="chip">Week ${curWeek.w.n}</span></div>
        <button class="card stack" data-wtab="codex" data-wsub="plan" style="text-align:left">
          <div class="eyebrow">${AC.esc(curWeek.w.phase)}</div>
          <div class="item-title">${AC.esc(curWeek.w.title)}</div>
          <div class="small muted">${AC.esc(curWeek.w.goal)}</div>
          <div class="bar"><i style="width:${Math.round(curWeek.d / Math.max(1, curWeek.n) * 100)}%"></i></div>
          <div class="small faint num">${curWeek.d}/${curWeek.n} of this week's problems solved · ${week.filter((x) => x.n && x.d >= x.n).length}/12 weeks complete</div>
        </button>
      </div>` : ""}

      <div class="stack">
        <div class="section-hdr"><h2 class="title">Milestones</h2><span class="chip">${BADGES.filter((b) => b[2]).length}/${BADGES.length}</span></div>
        <div class="badge-grid">${BADGES.map(([a, b, ok]) => `<div class="badge ${ok ? "on" : ""}">${AC.ico(ok ? "trophy" : "lock", 20)}<b>${a}</b><span>${b}</span></div>`).join("")}</div>
      </div>

      ${S.chests.length ? `<div class="stack">
        <h2 class="title">Rewards to open</h2>
        <div class="list">
          ${S.chests.map((ch, idx) => `<div class="item">
            <span class="ico-box">${AC.ico("gift", 20)}</span>
            <span class="grow"><span class="item-title">${AC.esc(ch.type === "epic" ? "Big reward" : "Reward")}</span><div class="item-sub">Earned by finishing 3 items</div></span>
            <button class="btn primary sm" data-ch="${idx}">Open</button>
          </div>`).join("")}
        </div>
      </div>` : ""}

      <div class="stack">
        <div class="section-hdr">
          <h2 class="title">Today</h2>
          <span class="chip ${goalsDone === goals.length ? "ok" : ""}">${goalsDone}/${goals.length} done</span>
        </div>
        <div class="card stack-lg">
          ${goals.map((g) => {
            const done = g.cur >= g.goal;
            return `<div class="stack">
              <div class="row between"><span class="${done ? "faint" : "strong"}">${g.label}</span><span class="small num ${done ? "diff-Easy strong" : "faint"}">${done ? "Done" : `${Math.min(g.cur, g.goal)}/${g.goal}`}</span></div>
              <div class="bar"><i style="width:${Math.round((Math.min(g.cur, g.goal) / g.goal) * 100)}%"></i></div>
            </div>`;
          }).join("")}
        </div>
        ${S.chests.length ? "" : `<div class="small faint">Next reward in ${toChest} completed item${toChest === 1 ? "" : "s"}.</div>`}
      </div>

      ${(() => { const L = AC.State.league(); return `<div class="stack">
        <div class="section-hdr"><h2 class="title">This week's league</h2><span class="chip">${L.daysLeft} day${L.daysLeft === 1 ? "" : "s"} left</span></div>
        <div class="card">${L.rows.map((r, i) => `<div class="kv ${r.me ? "strong" : ""}"><span><span class="faint num rank">${i + 1}</span>${AC.esc(r.me ? "You" : r.name)}${i < 3 ? ` <span class="chip ok">Top 3</span>` : ""}</span><span class="num">${r.xp} XP</span></div>`).join("")}</div>
        <div class="small faint">The other learners are simulated. Finish in the top 3 by Sunday.</div>
      </div>
      <div class="stack">
        <div class="section-hdr"><h2 class="title">Streak</h2><span class="chip">${S.streak} day${S.streak === 1 ? "" : "s"}</span></div>
        <div class="item"><span class="ico-box">${AC.ico("flame", 20)}</span><span class="grow"><span class="item-title">Streak freeze · ${S.freezes || 0}/2</span><div class="item-sub">Covers one missed day</div></span><button class="btn sm" id="buy-freeze" ${S.gems < 30 || S.freezes >= 2 ? "disabled" : ""}>30 ${AC.ico("gem", 16)}</button></div>
      </div>`; })()}

      <div class="stack">
        <h2 class="title">By area</h2>
        <div class="list">
          ${areas.map((a) => {
            const pct = Math.min(100, Math.round((a.n.done / Math.max(1, a.n.total)) * 100));
            return `<button class="item" data-wtab="${a.tab}" data-wsub="${a.sub || ""}">
              <span class="ico-box">${AC.ico(a.ico, 20)}</span>
              <span class="grow stack">
                <span class="row between"><span class="item-title">${a.name}</span><span class="small faint num">${a.n.done}/${a.n.total}</span></span>
                <span class="bar"><i style="width:${pct}%"></i></span>
              </span>
            </button>`;
          }).join("")}
        </div>
      </div>
    </div>`;

    host.querySelectorAll("[data-ch]").forEach((b) => {
      b.onclick = () => {
        const res = AC.State.openChest(Number(b.dataset.ch));
        if (!res) return;
        AC.Audio.chest();
        AC.updateHud();
        AC.UI.celebrate(host, {
          title: "Reward opened",
          rewards: [{ label: "XP", value: "+" + res.xp }, { label: "Gems", value: "+" + res.gems }],
          onDone: () => renderBase(host)
        });
      };
    });
    const bf = host.querySelector("#buy-freeze");
    if (bf) bf.onclick = () => { if (AC.State.buyFreeze()) { AC.Audio.upgrade(); AC.toast("Streak freeze added"); AC.goTab("base"); } };
    host.querySelectorAll("[data-goworld]").forEach((b) => (b.onclick = () => { const t = T.find((x) => x.id === b.dataset.track), w = t.worlds.find((x) => x.id === b.dataset.goworld); AC.Audio.click(); S.track = t.id; W.setTrack(t.id, W.worldOpen(w) ? w : null); AC.goTab("learn"); }));
    host.querySelectorAll("[data-wtab]").forEach((b) => {
      b.onclick = () => { AC.Audio.click(); AC.goTab(b.dataset.wtab, b.dataset.wsub || null); };
    });
  }

  AC.Base = { renderBase };
})();
