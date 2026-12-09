/* Algo Clash: Clash of Clans Village Builder + Clash Royale 18-Card Deck Manager */
(function () {
  const AC = (window.AC = window.AC || {});
  const DSA = window.DSA || {};

  function renderVillage(host) {
    const S = AC.State.get();
    const pending = AC.State.pendingCollectorResources();
    const hasPending = pending.gold > 0 || pending.elixir > 0;
    const totalLevels = Object.values(S.buildings).reduce((a, b) => a + b.level, 0);

    host.innerHTML = `<div class="screen-pad">
      <div class="clash-panel" style="display:flex;align-items:center;justify-content:space-between;gap:10px">
        <div>
          <div class="section-title" style="display:flex;align-items:center;gap:6px">${AC.ico("village", 16)} Algo Citadel</div>
          <div style="font-size:11px;color:#93c5fd">Citadel Power: <b>${totalLevels * 125}</b> · Buildings Lv.${totalLevels}</div>
        </div>
        <button class="clash-btn ${hasPending ? "gold" : "blue"} sm" id="btn-collect-all">
          ${hasPending ? `Collect ${AC.ico("gold", 13)} ${pending.gold} ${AC.ico("elixir", 13)} ${pending.elixir}` : "Collectors Full"}
        </button>
      </div>

      <div class="village-map">
        <div class="village-grid">
          ${AC.BUILDINGS.map((b) => {
            const lv = (S.buildings[b.id] && S.buildings[b.id].level) || 1;
            const cost = AC.State.buildingUpgradeCost(b.id);
            const canUp = S.gold >= cost.gold && S.elixir >= cost.elixir;
            const showBubble = b.id === "collector" && hasPending;
            return `<div class="bldg-tile ${b.id === "townhall" ? "townhall" : b.id === "collector" ? "collector" : ""}" data-bldg="${b.id}" role="button" tabindex="0">
              ${showBubble ? `<span class="collect-bubble">+${pending.gold} G · +${pending.elixir} E</span>` : ""}
              <div class="bldg-top">
                <span class="bldg-ico">${AC.ico(b.icon, 26)}</span>
                <div style="min-width:0">
                  <div class="bldg-name">${b.name}</div>
                </div>
                <span class="bldg-lv">Lv.${lv}</span>
              </div>
              <div class="bldg-sub">${b.desc}</div>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px;font-size:10px">
                <span style="color:${canUp ? "#4ade80" : "#94a3b8"};font-weight:800">${canUp ? "▲ Upgrade Ready" : `${cost.gold}G · ${cost.elixir}E`}</span>
                <span style="color:#93c5fd;font-weight:800">Tap →</span>
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>
    </div>`;

    host.querySelector("#btn-collect-all").onclick = () => {
      const res = AC.State.collectResources();
      if (res.gold > 0 || res.elixir > 0) {
        AC.Audio.elixir();
        AC.floatPop(`+${res.gold}🪙 +${res.elixir}💧`, "#fde047");
        renderVillage(host);
      } else {
        AC.toast("Collectors are mining — complete Flashcards to boost rate!");
      }
    };

    host.querySelectorAll("[data-bldg]").forEach((el) => {
      el.onclick = () => {
        AC.Audio.click();
        openBuildingModal(el.dataset.bldg, host);
      };
    });
  }

  function openBuildingModal(bId, host) {
    const b = AC.BUILDINGS.find((x) => x.id === bId);
    const S = AC.State.get();
    const lv = S.buildings[bId].level;
    const cost = AC.State.buildingUpgradeCost(bId);
    const canUp = S.gold >= cost.gold && S.elixir >= cost.elixir;

    AC.openModal(`<div style="display:flex;flex-direction:column;gap:12px">
      <div class="modal-hdr">
        <div style="display:flex;align-items:center;gap:10px">
          <span style="font-size:34px">${b.icon}</span>
          <div>
            <div style="font-family:var(--font-display);font-size:16px;font-weight:900">${b.name}</div>
            <span class="pill-badge gold">Level ${lv}</span>
          </div>
        </div>
        <button class="modal-close" id="m-x">✕</button>
      </div>
      <p style="margin:0;font-size:13px;color:#cbd5e1;line-height:1.45">${b.desc}</p>
      <div class="clash-panel" style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <div style="font-size:11px;color:#93c5fd;font-weight:800">UPGRADE TO LV.${lv + 1}</div>
          <div style="font-size:12px;margin-top:2px">Cost: 🪙 <b>${cost.gold}</b> · 💧 <b>${cost.elixir}</b></div>
        </div>
        <button class="clash-btn ${canUp ? "green" : "blue"} sm" id="b-up" ${canUp ? "" : "disabled"}>Upgrade</button>
      </div>
      <button class="clash-btn gold block" id="b-enter">Enter ${b.name.split(" ")[0]} Module →</button>
    </div>`, (m) => {
      m.querySelector("#m-x").onclick = AC.closeModal;
      m.querySelector("#b-up").onclick = () => {
        if (AC.State.upgradeBuilding(bId)) {
          AC.Audio.upgrade();
          AC.floatPop(`${b.name} Lv.${lv + 1}!`, "#4ade80");
          AC.closeModal();
          renderVillage(host);
        }
      };
      m.querySelector("#b-enter").onclick = () => {
        AC.closeModal();
        AC.goTab("codex", b.module);
      };
    });
  }

  function renderDeck(host) {
    const S = AC.State.get();
    const deckCards = S.deck.map((id) => AC.State.cardStats(id));
    const avg = (deckCards.reduce((a, c) => a + c.cost, 0) / Math.max(1, deckCards.length)).toFixed(1);

    const cardHtml = (c, isDeck) => `<button class="game-card ${c.rarity} ${isDeck ? "in-deck" : ""}" data-card="${c.id}" style="${c.unlocked ? "" : "opacity:.48;filter:grayscale(.7)"}">
      <span class="gc-elixir">${c.cost}</span>
      <span class="gc-ico">${AC.ico(c.icon, 26)}</span>
      <span class="gc-name">${c.name}</span>
      <span class="gc-lvl">${c.unlocked ? "Lv." + c.level : "LOCKED"}</span>
      <span class="gc-shards ${c.canUpgrade ? "gc-up" : ""}">${c.unlocked ? (c.canUpgrade ? "▲ UPGRADE" : `${c.shards}/${c.reqShards}`) : "Locked"}</span>
    </button>`;

    host.innerHTML = `<div class="screen-pad">
      <div class="clash-panel">
        <div class="section-hdr">
          <h3 class="section-title" style="display:flex;align-items:center;gap:6px">${AC.ico("battle", 15)} Battle Deck (${S.deck.length}/8)</h3>
          <span class="pill-badge elixir">Avg ${avg} ${AC.ico("elixir", 12)}</span>
        </div>
        <div class="card-grid">${deckCards.map((c) => cardHtml(c, true)).join("")}</div>
      </div>

      <div class="clash-panel">
        <div class="section-hdr">
          <h3 class="section-title" style="display:flex;align-items:center;gap:6px">${AC.ico("deck", 15)} All 18 DSA Pattern Cards</h3>
          <span class="pill-badge gold">${AC.CARDS.filter((c) => S.cards[c.id].unlocked).length}/18 Unlocked</span>
        </div>
        <div class="card-grid">
          ${AC.CARDS.map((spec) => {
            const st = AC.State.cardStats(spec.id);
            return cardHtml(st, S.deck.includes(spec.id));
          }).join("")}
        </div>
      </div>
    </div>`;

    host.querySelectorAll("[data-card]").forEach((btn) => {
      btn.onclick = () => { AC.Audio.click(); openCardModal(btn.dataset.card, host); };
    });
  }

  function openCardModal(cardId, host) {
    const st = AC.State.cardStats(cardId);
    const S = AC.State.get();
    const inDeck = S.deck.includes(cardId);
    const pm = (DSA.PATTERN_MAP || []).find((p) => p.id === st.pattern);
    const patCount = (DSA.PROBLEMS || []).filter((p) => p.pattern === st.pattern).length;

    AC.openModal(`<div style="display:flex;flex-direction:column;gap:11px">
      <div class="modal-hdr">
        <div style="display:flex;align-items:center;gap:10px">
          <span style="font-size:38px">${st.icon}</span>
          <div>
            <div style="font-family:var(--font-display);font-size:17px;font-weight:900">${st.name}</div>
            <div style="display:flex;gap:6px;margin-top:2px">
              <span class="pill-badge gold">${st.rarity.toUpperCase()} · Lv.${st.level}</span>
              <span class="pill-badge elixir">${st.cost} 💧</span>
            </div>
          </div>
        </div>
        <button class="modal-close" id="m-x">✕</button>
      </div>

      <div class="clash-panel" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center">
        <div><div style="font-size:10px;color:#93c5fd">HP</div><div style="font-weight:900;font-size:15px">${st.hp || "Spell"}</div></div>
        <div><div style="font-size:10px;color:#93c5fd">DPS / DMG</div><div style="font-weight:900;font-size:15px">${st.dps}</div></div>
        <div><div style="font-size:10px;color:#93c5fd">ROLE</div><div style="font-weight:900;font-size:13px;text-transform:uppercase">${st.role}</div></div>
      </div>

      <div class="clash-panel" style="font-size:12px;line-height:1.45">
        <div style="font-weight:900;color:#fde68a;margin-bottom:4px">DSA Pattern: ${st.pattern} (${patCount} Problems)</div>
        ${pm ? `<div><b>Cost:</b> ${AC.esc(pm.cost)}</div><div style="margin-top:4px;color:#cbd5e1">${AC.esc(pm.idea)}</div>` : ""}
      </div>

      <div class="action-grid-2">
        <button class="clash-btn ${inDeck ? "red" : "blue"} block" id="c-deck" ${st.unlocked ? "" : "disabled"}>
          ${inDeck ? "Remove Deck" : "Use in Deck"}
        </button>
        <button class="clash-btn green block" id="c-up" ${st.canUpgrade ? "" : "disabled"}>
          Upgrade (🪙${st.reqGold})
        </button>
      </div>
      <button class="clash-btn gold block" id="c-train">⚔️ Train ${st.pattern} Problems (+Shards)</button>
    </div>`, (m) => {
      m.querySelector("#m-x").onclick = AC.closeModal;
      m.querySelector("#c-deck").onclick = () => {
        const res = AC.State.toggleDeckCard(cardId);
        if (res === "min") AC.toast("Deck needs at least 4 cards!");
        else { AC.Audio.click(); AC.closeModal(); renderDeck(host); }
      };
      m.querySelector("#c-up").onclick = () => {
        if (AC.State.upgradeCard(cardId)) {
          AC.Audio.upgrade();
          AC.floatPop(`${st.name} Lv.${st.level + 1}!`, "#4ade80");
          AC.closeModal();
          renderDeck(host);
        }
      };
      m.querySelector("#c-train").onclick = () => {
        AC.closeModal();
        AC.goTab("codex", "problems", { pattern: st.pattern });
      };
    });
  }

  AC.Village = { renderVillage, renderDeck };
})();
