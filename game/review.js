/* Algo Clash: Review tab. Missed questions come back here; flashcards for recall. */
(function () {
  const AC = (window.AC = window.AC || {});
  const DSA = window.DSA || {};

  const deckName = (dk) => dk.replace(/[-_]/g, " ").replace(/^./, (c) => c.toUpperCase());

  const SHEETS = () => {
    const t = (head, rows) => `<div class="tbl"><table><thead><tr>${head.map((h) => `<th>${AC.esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${AC.inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    const D = DSA.DS_TABLE || { cols: [], rows: [] };
    return [
      { id: "py", name: "Python operation costs", sub: `${(DSA.CHEAT || []).concat(DSA.MORE_CHEAT || []).reduce((a, g) => a + g.rows.length, 0)} operations`, html: () => (DSA.CHEAT || []).concat(DSA.MORE_CHEAT || []).map((g) => `<h3>${AC.esc(g.group)}</h3>` + t(["Operation", "Cost", "Note"], g.rows.map((r) => ["`" + r[0] + "`", r[1], r[2] || ""]))).join("") },
      { id: "ds", name: "Data structure costs", sub: `${D.rows.length} structures`, html: () => t(["Structure"].concat(D.cols, ["Note"]), D.rows) },
      { id: "sort", name: "Sorting algorithms", sub: `${(DSA.SORT_TABLE || []).length} algorithms`, html: () => t(["Algorithm", "Best", "Average", "Worst", "Space", "Stable"], DSA.SORT_TABLE || []) },
      { id: "growth", name: "How costs grow", sub: "From O(1) to O(n!)", html: () => t(["Cost", "Name", "n=10", "n=1,000", "n=1,000,000", "Seen in"], (DSA.GROWTH || []).map((r) => r.slice(0, 6))) },
      { id: "pat", name: "Pattern clues", sub: `${(DSA.PATTERN_MAP || []).length} patterns`, html: () => (DSA.PATTERN_MAP || []).map((p) => `<h3>${AC.esc(p.id)} · ${AC.esc(p.cost)}</h3><p><b>Clue.</b> ${AC.inline(p.clue)}</p><p>${AC.inline(p.idea)}</p>`).join("") },
      { id: "say", name: "Lines to say when stuck", sub: `${(DSA.SOS || []).length} phrases`, html: () => `<ul>${(DSA.SOS || []).map((x) => `<li>${AC.esc(x)}</li>`).join("")}</ul>` + (DSA.UNFREEZE || []).map((u) => `<h3>${AC.esc(u[0])}</h3><p>${AC.inline(u[1])}</p>`).join("") }
    ];
  };
  const fmtDue = (w) => { const t = AC.State.todayKey(); if (!w.due || w.due <= t) return "Due now"; const d = Math.round((new Date(w.due) - new Date(t)) / 86400000); return d === 1 ? "Tomorrow" : `In ${d} days`; };

  function renderReview(host) {
    AC.UI.leave();
    const S = AC.State.get();
    const all = S.weakSpots || [], weak = AC.State.dueSpots(), later = all.filter((w) => !weak.includes(w));
    const decks = Object.keys(DSA.CARDS_X || {});
    const known = (dk) => (DSA.CARDS_X[dk] || []).filter((c, i) => S.doneCards[dk + ":" + i]).length;
    const boxes = [0, 1, 2, 3].map((b) => all.filter((w) => (w.box || 0) === b).length);
    const byTopic = {}; all.forEach((w) => { const k = String(w.title || "Other").replace(/[*`]/g, ""); byTopic[k] = (byTopic[k] || 0) + (w.misses || 1); });
    const worst = Object.entries(byTopic).sort((a, b) => b[1] - a[1]).slice(0, 5);

    host.innerHTML = `<div class="screen-pad">
      <div class="stack">
        <div class="section-hdr">
          <h2 class="title">Mistakes to fix</h2>
          <span class="chip ${weak.length ? "bad" : "ok"}">${weak.length ? weak.length + " due" : "All clear"}</span>
        </div>
        <div class="stat-grid">
          ${[["Due now", weak.length], ["Scheduled", later.length], ["Retired", S.retired || 0]].map(([a, b]) => `<div class="stat"><b class="num">${b}</b><span>${a}</span></div>`).join("")}
        </div>
        ${all.length ? `<div class="card stack">
          <div class="small muted">A missed question returns the same day, then after 1, 3 and 7 days. Four right answers in a row retire it.</div>
          ${["Today", "After 1 day", "After 3 days", "After 7 days"].map((l, b) => `<div class="meter"><span>${l}</span><div class="bar"><i style="width:${Math.round(boxes[b] / all.length * 100)}%"></i></div><span class="num">${boxes[b]}</span></div>`).join("")}
        </div>` : ""}
        ${weak.length === 0
          ? `<div class="card soft empty">
              <img class="mascot" src="game/img/guide.svg" alt="">
              <div class="muted">${later.length ? `Nothing due. Next one: ${fmtDue(later.slice().sort((a, b) => (a.due > b.due ? 1 : -1))[0]).toLowerCase()}.` : "Nothing to fix. Questions you miss in lessons, exams and duels land here."}</div>
            </div>`
          : `<button class="btn primary block" id="rev-all">Fix ${weak.length === 1 ? "it" : "all " + weak.length} now</button>
            <div class="list">
              ${weak.slice(0, 12).map((w) => `<button class="item" data-weak="${AC.esc(w.id)}">
                <span class="grow"><span class="item-title">${AC.inline(w.title)}</span><div class="item-sub">${AC.esc(w.prompt || "")}</div></span>
                <span class="chip ${(w.misses || 1) > 1 ? "bad" : ""}">${(w.misses || 1) > 1 ? `missed ${w.misses}×` : `step ${(w.box || 0) + 1}/4`}</span>
              </button>`).join("")}
            </div>`}
        ${worst.length > 1 ? `<div class="stack"><div class="sec-label">Where you slip most</div><div class="card">${worst.map(([k, n]) => `<div class="kv"><span>${AC.esc(k)}</span><span class="num">${n} miss${n === 1 ? "" : "es"}</span></div>`).join("")}</div></div>` : ""}
      </div>

      <div class="stack">
        <h2 class="title">Drills</h2>
        <div class="small muted">Ten questions at a time, drawn from the whole study desk rather than only what you have finished.</div>
        <div class="list">
          ${AC.World.DRILLS.map((d) => `<button class="item" data-drill="${d.id}">
            <span class="ico-box">${AC.ico(d.ico, 20)}</span>
            <span class="grow"><span class="item-title">${d.name}</span><div class="item-sub">${d.sub}</div></span>
            <span class="small faint num">${AC.World.drillQs(d.id).length} q</span>
          </button>`).join("")}
        </div>
      </div>

      <div class="stack">
        <h2 class="title">Flashcards</h2>
        <div class="list">
          ${decks.map((dk) => { const n = (DSA.CARDS_X[dk] || []).length, k = known(dk); return `<button class="item" data-deck="${AC.esc(dk)}">
            <span class="ico-box">${AC.ico("cards", 20)}</span>
            <span class="grow stack"><span class="row between"><span class="item-title">${AC.esc(deckName(dk))}</span><span class="small faint num">${k}/${n} known</span></span><span class="bar"><i style="width:${Math.round(k / Math.max(1, n) * 100)}%"></i></span></span>
          </button>`; }).join("")}
        </div>
      </div>

      <div class="stack">
        <h2 class="title">Reference sheets</h2>
        <div class="list">
          ${SHEETS().map((x) => `<button class="item" data-sheet="${x.id}"><span class="ico-box">${AC.ico("plan", 20)}</span><span class="grow"><span class="item-title">${x.name}</span><div class="item-sub">${x.sub}</div></span><span class="chev">${AC.ico("chev", 16)}</span></button>`).join("")}
        </div>
      </div>

      <div class="stack">
        <h2 class="title">Go deeper</h2>
        <div class="list">
          <button class="item" id="rev-why"><span class="ico-box">${AC.ico("why", 20)}</span><span class="grow"><span class="item-title">Why ladders</span><div class="item-sub num">${Object.keys(S.doneWhy).length}/${(DSA.WHY || []).length} climbed</div></span><span class="chev">${AC.ico("chev", 16)}</span></button>
          <button class="item" id="rev-viz"><span class="ico-box">${AC.ico("viz", 20)}</span><span class="grow"><span class="item-title">Sort visualizer</span><div class="item-sub">Watch the algorithms step by step</div></span><span class="chev">${AC.ico("chev", 16)}</span></button>
        </div>
      </div>
    </div>`;

    host.querySelectorAll("[data-weak]").forEach((b) => {
      b.onclick = () => {
        const w = weak.find((x) => x.id === b.dataset.weak);
        if (w) { AC.Audio.click(); runWeak(host, [w]); }
      };
    });
    const allBtn = host.querySelector("#rev-all");
    if (allBtn) allBtn.onclick = () => { AC.Audio.click(); runWeak(host, weak.slice()); };
    host.querySelectorAll("[data-deck]").forEach((b) => {
      b.onclick = () => { AC.Audio.click(); openDeckDrill(host, b.dataset.deck); };
    });
    host.querySelectorAll("[data-drill]").forEach((b) => {
      b.onclick = () => { AC.Audio.click(); const d = AC.World.DRILLS.find((x) => x.id === b.dataset.drill); AC.World.quizRun(host, d.name, AC.shuffle(AC.World.drillQs(d.id).slice()).slice(0, 10), () => { AC.UI.leave(); AC.updateHud(); renderReview(host); }); };
    });
    host.querySelectorAll("[data-sheet]").forEach((b) => {
      b.onclick = () => { AC.Audio.click(); const x = SHEETS().find((y) => y.id === b.dataset.sheet); AC.UI.frame(host, { onExit: () => renderReview(host), body: `<div class="eyebrow">Reference sheet</div><div class="title">${x.name}</div><div class="study-body">${x.html()}</div>` }); };
    });
    host.querySelector("#rev-why").onclick = () => AC.goTab("codex", "why");
    host.querySelector("#rev-viz").onclick = () => AC.goTab("codex", "viz");
  }

  function runWeak(host, queue) {
    let i = 0, fixed = 0;
    const done = () => {
      AC.updateHud();
      if (!fixed) return renderReview(host);
      AC.UI.celebrate(host, {
        title: fixed === 1 ? "Mistake fixed" : `${fixed} mistakes fixed`,
        sub: fixed < queue.length ? "The rest stay in Review until you get them right." : "Each one comes back later to check it stuck.",
        rewards: [{ label: "XP earned", value: "+" + fixed * 45 }],
        onDone: () => renderReview(host)
      });
    };
    const step = () => {
      const w = queue[i];
      if (!w) return done();
      const codeLike = w.isCode && w.prompt;
      AC.UI.quiz(host, {
        progress: i / queue.length, count: `${i + 1}/${queue.length}`,
        eyebrow: "Review",
        promptHtml: AC.inline(w.title) + (!codeLike && w.prompt && w.prompt !== w.title ? `<div class="note muted small mt-8">${AC.md(w.prompt)}</div>` : ""),
        code: codeLike ? w.prompt : "",
        options: w.options || [], mono: !!w.mono, ok: w.ok, why: w.why,
        okTitle: "Fixed", badTitle: "Still shaky", noSave: true,
        onExit: () => renderReview(host),
        onAnswer: (right) => { if (right) { fixed++; AC.State.clearWeakSpot(w.id); } },
        onNext: () => { i++; step(); }
      });
    };
    step();
  }

  function openDeckDrill(host, dk) {
    const S0 = AC.State.get();
    const every = (DSA.CARDS_X[dk] || []).map((c, i) => [c[0], c[1], i]);
    const fresh = every.filter((c) => !S0.doneCards[dk + ":" + c[2]]);
    const cards = fresh.length ? fresh : every;
    if (!cards.length) return;
    let idx = 0, flipped = false, got = 0;
    const exit = () => { AC.updateHud(); renderReview(host); };

    function show() {
      if (idx >= cards.length) {
        return AC.UI.celebrate(host, {
          title: "Deck finished", sub: deckName(dk),
          rewards: [{ label: "Cards recalled", value: `${got}/${cards.length}` }],
          onDone: exit
        });
      }
      const c = cards[idx];
      AC.UI.frame(host, {
        progress: idx / cards.length, count: `${idx + 1}/${cards.length}`, onExit: exit,
        body: `<div class="eyebrow">${AC.esc(deckName(dk))} · ${flipped ? "Answer" : "Question"}</div>
          <button class="flashcard ${flipped ? "back" : ""}" id="fc-card">${AC.md(flipped ? c[1] : c[0])}</button>`,
        foot: flipped
          ? `<div class="foot-row"><button class="btn block" id="fc-again">Again</button><button class="btn primary block" id="fc-got">Got it</button></div>`
          : `<button class="btn primary block" id="fc-flip">Show answer</button>`
      });
      const flip = () => { AC.Audio.click(); flipped = !flipped; show(); };
      host.querySelector("#fc-card").onclick = flip;
      const f = host.querySelector("#fc-flip");
      if (f) f.onclick = flip;
      const again = host.querySelector("#fc-again");
      if (again) again.onclick = () => { AC.Audio.click(); cards.push(cards[idx]); idx++; flipped = false; show(); };
      const g = host.querySelector("#fc-got");
      if (g) g.onclick = () => {
        AC.Audio.elixir();
        AC.State.markStudyDone("card", dk + ":" + c[2]);
        got++; idx++; flipped = false; show();
      };
    }
    show();
  }

  AC.Review = { renderReview };
})();
