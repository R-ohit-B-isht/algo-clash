/* Algo Clash v2: Spaced-Repetition Weak Spots, Flashcard Trainer & Why Ladders */
(function () {
  const AC = (window.AC = window.AC || {});
  const DSA = window.DSA || {};

  function renderReview(host) {
    const S = AC.State.get();
    const weak = S.weakSpots || [];
    const decks = Object.keys(DSA.CARDS_X || {});

    host.innerHTML = `<div class="screen-pad">
      <div class="clash-panel">
        <div class="section-hdr">
          <h3 class="section-title" style="display:flex;align-items:center;gap:6px">${AC.ico("bolt", 15)} Weak Spots Queue</h3>
          <span class="pill-badge ${weak.length ? "gold" : "green"}">${weak.length} Due</span>
        </div>
        ${weak.length === 0
          ? `<div style="font-size:12.5px;color:#cbd5e1">No missed questions right now! Any concept you miss in Quests or Boss Duels appears here automatically for spaced repetition.</div>`
          : `<div style="display:flex;flex-direction:column;gap:7px">
              ${weak.slice(0, 8).map((w) => `<button class="list-item" data-weak="${AC.esc(w.id)}">
                <div>
                  <div class="li-title">${AC.esc(w.title)}</div>
                  <div class="li-sub">${AC.esc((w.prompt || "").slice(0, 68))}</div>
                </div>
                <span class="pill-badge gold">Fix +45 XP</span>
              </button>`).join("")}
            </div>`}
      </div>

      <div class="clash-panel">
        <div class="section-hdr">
          <h3 class="section-title" style="display:flex;align-items:center;gap:6px">${AC.ico("deck", 15)} Active Recall Flashcards</h3>
          <span class="pill-badge">${decks.length} Decks</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:7px">
          ${decks.map((dk) => `<button class="list-item" data-deck="${AC.esc(dk)}">
            <div>
              <div class="li-title">${AC.esc(dk.toUpperCase())}</div>
              <div class="li-sub">${(DSA.CARDS_X[dk] || []).length} flashcards · Tap to flip & drill</div>
            </div>
            <span class="pill-badge blue">Drill →</span>
          </button>`).join("")}
        </div>
      </div>

      <div class="action-grid-2">
        <button class="clash-btn elixir block" id="rev-why">${AC.ico("wizard", 15)} 62 Why Ladders</button>
        <button class="clash-btn blue block" id="rev-viz">${AC.ico("bolt", 15)} Sort Visualizer</button>
      </div>
    </div>`;

    host.querySelectorAll("[data-weak]").forEach((b) => {
      b.onclick = () => {
        const w = weak.find((x) => x.id === b.dataset.weak);
        if (w) { AC.Audio.click(); openWeakSpotModal(host, w); }
      };
    });
    host.querySelectorAll("[data-deck]").forEach((b) => {
      b.onclick = () => { AC.Audio.click(); openDeckDrill(host, b.dataset.deck); };
    });
    host.querySelector("#rev-why").onclick = () => AC.goTab("codex", "why");
    host.querySelector("#rev-viz").onclick = () => AC.goTab("codex", "viz");
  }

  function openWeakSpotModal(host, w) {
    AC.openModal(`<div style="display:flex;flex-direction:column;gap:10px">
      <div class="modal-hdr">
        <span class="pill-badge gold">WEAK SPOT REVIEW</span>
        <button class="modal-close" id="m-x">✕</button>
      </div>
      <div style="font-family:var(--font-display);font-size:15px;font-weight:900">${AC.esc(w.title)}</div>
      <div style="font-size:13px;line-height:1.45;color:#e2e8f0">${AC.esc(w.prompt)}</div>
      <div style="display:flex;flex-direction:column;gap:7px">
        ${(w.options || []).map((o, i) => `<button class="choice-btn" data-i="${i}">${AC.esc(o)}</button>`).join("")}
      </div>
      <div id="ws-fb"></div>
      <button class="clash-btn green block" id="ws-ok" style="display:none">Done</button>
    </div>`, (m) => {
      m.querySelector("#m-x").onclick = AC.closeModal;
      const btns = m.querySelectorAll("[data-i]");
      btns.forEach((b) => {
        b.onclick = () => {
          const right = Number(b.dataset.i) === w.ok;
          btns.forEach((x) => { x.disabled = true; });
          b.classList.add(right ? "correct" : "wrong");
          if (!right && btns[w.ok]) btns[w.ok].classList.add("correct");
          if (right) {
            AC.Audio.upgrade();
            AC.State.clearWeakSpot(w.id);
          } else AC.Audio.wrong();
          m.querySelector("#ws-fb").innerHTML = `<div class="explain-box ${right ? "" : "wrong"}">
            <b>${right ? "Weak Spot Cleared! +45 XP" : "Still shaky — keeping in Review:"}</b><br>${AC.esc(w.why || "")}
          </div>`;
          const ok = m.querySelector("#ws-ok");
          ok.style.display = "flex";
          ok.onclick = () => { AC.closeModal(); renderReview(host); };
        };
      });
    });
  }

  function openDeckDrill(host, deckName) {
    const cards = DSA.CARDS_X[deckName] || [];
    if (!cards.length) return;
    let idx = 0, flipped = false;

    function showCard() {
      const c = cards[idx % cards.length];
      AC.openModal(`<div style="display:flex;flex-direction:column;gap:10px">
        <div class="modal-hdr">
          <span class="pill-badge">${AC.esc(deckName.toUpperCase())} · ${(idx % cards.length) + 1}/${cards.length}</span>
          <button class="modal-close" id="m-x">✕</button>
        </div>
        <div class="clash-panel" style="min-height:170px;display:flex;flex-direction:column;justify-content:center;text-align:center;cursor:pointer" id="fc-card">
          <div style="font-size:10px;font-weight:900;color:#93c5fd;margin-bottom:8px">${flipped ? "ANSWER" : "TAP TO REVEAL ANSWER"}</div>
          <div style="font-size:14.5px;font-weight:800;line-height:1.45">${AC.esc(flipped ? c[1] : c[0])}</div>
        </div>
        ${flipped ? `<div class="action-grid-2">
          <button class="clash-btn red sm block" id="fc-again">Review Again</button>
          <button class="clash-btn green sm block" id="fc-got">Got It (+20 XP)</button>
        </div>` : `<button class="clash-btn gold block" id="fc-flip">Show Answer</button>`}
      </div>`, (m) => {
        m.querySelector("#m-x").onclick = () => { AC.closeModal(); renderReview(host); };
        m.querySelector("#fc-card").onclick = () => { AC.Audio.click(); flipped = !flipped; showCard(); };
        const flipBtn = m.querySelector("#fc-flip");
        if (flipBtn) flipBtn.onclick = () => { AC.Audio.click(); flipped = true; showCard(); };
        const again = m.querySelector("#fc-again");
        if (again) again.onclick = () => { AC.Audio.click(); idx++; flipped = false; showCard(); };
        const got = m.querySelector("#fc-got");
        if (got) got.onclick = () => {
          AC.Audio.elixir();
          AC.State.markStudyDone("card", deckName + ":" + (idx % cards.length));
          idx++; flipped = false; showCard();
        };
      });
    }
    showCard();
  }

  AC.Review = { renderReview };
})();
