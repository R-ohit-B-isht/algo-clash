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
      { name: "Foundations", ico: "learn", n: c.lessons, tab: "learn" },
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
    host.querySelectorAll("[data-wtab]").forEach((b) => {
      b.onclick = () => { AC.Audio.click(); AC.goTab(b.dataset.wtab, b.dataset.wsub || null); };
    });
  }

  AC.Base = { renderBase };
})();
