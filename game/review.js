/* Algo Clash: Review tab. Missed questions come back here; flashcards for recall. */
(function () {
  const AC = (window.AC = window.AC || {});
  const DSA = window.DSA || {};

  const deckName = (dk) => dk.replace(/[-_]/g, " ").replace(/^./, (c) => c.toUpperCase());

  function renderReview(host) {
    AC.UI.leave();
    const S = AC.State.get();
    const weak = S.weakSpots || [];
    const decks = Object.keys(DSA.CARDS_X || {});

    host.innerHTML = `<div class="screen-pad">
      <div class="stack">
        <div class="section-hdr">
          <h2 class="title">Mistakes to fix</h2>
          <span class="chip ${weak.length ? "bad" : "ok"}">${weak.length ? weak.length + " due" : "All clear"}</span>
        </div>
        ${weak.length === 0
          ? `<div class="card soft empty">
              <img class="mascot" src="game/img/guide.svg" alt="">
              <div class="muted">Nothing to fix. Questions you miss in lessons and duels land here.</div>
            </div>`
          : `<button class="btn primary block" id="rev-all">Fix ${weak.length === 1 ? "it" : "all " + weak.length} now</button>
            <div class="list">
              ${weak.slice(0, 8).map((w) => `<button class="item" data-weak="${AC.esc(w.id)}">
                <span class="grow"><span class="item-title">${AC.inline(w.title)}</span><div class="item-sub">${AC.esc(w.prompt || "")}</div></span>
                <span class="chev">${AC.ico("chev", 16)}</span>
              </button>`).join("")}
            </div>`}
      </div>

      <div class="stack">
        <h2 class="title">Flashcards</h2>
        <div class="list">
          ${decks.map((dk) => `<button class="item" data-deck="${AC.esc(dk)}">
            <span class="ico-box">${AC.ico("cards", 20)}</span>
            <span class="grow"><span class="item-title">${AC.esc(deckName(dk))}</span><div class="item-sub num">${(DSA.CARDS_X[dk] || []).length} cards</div></span>
            <span class="chev">${AC.ico("chev", 16)}</span>
          </button>`).join("")}
        </div>
      </div>

      <div class="stack">
        <h2 class="title">Go deeper</h2>
        <div class="list">
          <button class="item" id="rev-why"><span class="ico-box">${AC.ico("why", 20)}</span><span class="grow"><span class="item-title">Why ladders</span><div class="item-sub num">${(DSA.WHY || []).length} chains of "but why?"</div></span><span class="chev">${AC.ico("chev", 16)}</span></button>
          <button class="item" id="rev-viz"><span class="ico-box">${AC.ico("viz", 20)}</span><span class="grow"><span class="item-title">Sort visualizer</span><div class="item-sub">Watch the algorithms run</div></span><span class="chev">${AC.ico("chev", 16)}</span></button>
        </div>
      </div>
    </div>`;

    host.querySelectorAll("[data-weak]").forEach((b) => {
      b.onclick = () => {
        const w = weak.find((x) => x.id === b.dataset.weak);
        if (w) { AC.Audio.click(); runWeak(host, [w]); }
      };
    });
    const all = host.querySelector("#rev-all");
    if (all) all.onclick = () => { AC.Audio.click(); runWeak(host, weak.slice()); };
    host.querySelectorAll("[data-deck]").forEach((b) => {
      b.onclick = () => { AC.Audio.click(); openDeckDrill(host, b.dataset.deck); };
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
        sub: fixed < queue.length ? "The rest stay in Review until you get them right." : "Your review queue is shorter.",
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
    const cards = DSA.CARDS_X[dk] || [];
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
        AC.State.markStudyDone("card", dk + ":" + idx);
        got++; idx++; flipped = false; show();
      };
    }
    show();
  }

  AC.Review = { renderReview };
})();
