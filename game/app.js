/* Algo Clash: Main App Shell, Router, HUD, Modals & FX */
(function () {
  const AC = (window.AC = window.AC || {});

  AC.esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let toastTimer = null;
  AC.toast = (msg) => {
    const el = document.getElementById("game-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  };

  AC.floatPop = (text, color = "#fde047") => {
    const layer = document.getElementById("fx-layer");
    if (!layer) return;
    const d = document.createElement("div");
    d.className = "float-pop";
    d.style.left = (35 + Math.random() * 30) + "%";
    d.style.top = (42 + Math.random() * 14) + "%";
    d.style.color = color;
    d.textContent = text;
    layer.appendChild(d);
    setTimeout(() => d.remove(), 1000);
  };

  AC.openModal = (html, wire) => {
    const bg = document.getElementById("modal-backdrop");
    const sheet = document.getElementById("modal-sheet");
    sheet.innerHTML = html;
    bg.hidden = false;
    if (wire) wire(sheet);
  };

  AC.closeModal = () => {
    const bg = document.getElementById("modal-backdrop");
    bg.hidden = true;
  };

  document.getElementById("modal-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "modal-backdrop") AC.closeModal();
  });

  AC.updateHud = () => {
    const S = AC.State.get();
    const need = AC.State.xpForLevel(S.level);
    document.getElementById("hud-lvl").textContent = S.level;
    document.getElementById("hud-name").textContent = S.name;
    document.getElementById("hud-xp-fill").style.width = Math.min(100, (S.xp / need) * 100) + "%";
    document.getElementById("hud-gold").textContent = S.gold;
    document.getElementById("hud-elixir").textContent = S.elixir;
    document.getElementById("hud-gems").textContent = S.gems;

    const pending = AC.State.pendingCollectorResources();
    document.getElementById("dot-village").hidden = !(pending.gold >= 10 || pending.elixir >= 10);
    const anyCardUp = AC.CARDS.some((c) => AC.State.cardStats(c.id).canUpgrade);
    document.getElementById("dot-deck").hidden = !anyCardUp;
  };

  let currentTab = "battle";
  AC.goTab = (tab, subView = null, opts = {}) => {
    currentTab = tab;
    if (AC.Arena) AC.Arena.stopBattle();
    if (AC.Infinity) AC.Infinity.stopInfinity();
    document.querySelectorAll(".nav-tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    const host = document.getElementById("screen-host");
    host.scrollTop = 0;
    if (tab === "village") AC.Village.renderVillage(host);
    else if (tab === "deck") AC.Village.renderDeck(host);
    else if (tab === "battle") AC.Arena.renderBattleHome(host);
    else if (tab === "infinity") AC.Infinity.renderInfinity(host);
    else if (tab === "codex") AC.Codex.renderCodex(host, subView, opts);
    AC.updateHud();
  };

  // Wire navigation
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.onclick = () => {
      AC.Audio.click();
      AC.goTab(btn.dataset.tab);
    };
  });

  // Hydrate static SVG icon slots in game.html
  document.querySelectorAll("[data-ico]").forEach((el) => {
    el.innerHTML = AC.ico(el.dataset.ico, Number(el.dataset.size || 16));
  });

  // Sound toggle
  const soundBtn = document.getElementById("btn-sound");
  const syncSoundIco = () => { soundBtn.innerHTML = AC.ico(AC.Audio.muted ? "soundOff" : "soundOn", 16); };
  syncSoundIco();
  soundBtn.onclick = () => { AC.Audio.toggle(); syncSoundIco(); };

  // Profile modal
  document.getElementById("hud-profile").onclick = () => {
    AC.Audio.click();
    const S = AC.State.get();
    const arena = AC.State.getArena();
    AC.openModal(`<div style="display:flex;flex-direction:column;gap:10px">
      <div class="modal-hdr">
        <div style="font-family:var(--font-display);font-size:17px;font-weight:900">👑 ${AC.esc(S.name)} · Lv.${S.level}</div>
        <button class="modal-close" id="m-x">✕</button>
      </div>
      <div class="clash-panel" style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;font-size:12px">
        <div>🏆 Trophies: <b>${S.trophies}</b> (Best ${S.bestTrophies})</div>
        <div>⚔️ Wins: <b>${S.wins}</b> / Losses: <b>${S.losses}</b></div>
        <div>♾️ Infinity Floor: <b>F${S.infinityFloor}</b> (Best F${S.bestFloor})</div>
        <div>💻 Problems Solved: <b>${Object.keys(S.doneProblems).length}</b></div>
        <div>🎓 Lessons Done: <b>${Object.keys(S.doneLessons).length}</b></div>
        <div>🛢️ SQL Solved: <b>${Object.keys(S.doneSql).length}</b></div>
      </div>
      <div style="font-size:12px;color:#93c5fd">Current League: <b>Arena ${arena.id} — ${arena.name}</b></div>
      <input class="search-input" id="p-rename" value="${AC.esc(S.name)}" placeholder="Commander Name">
      <button class="clash-btn gold block" id="p-save">Save Name</button>
    </div>`, (m) => {
      m.querySelector("#m-x").onclick = AC.closeModal;
      m.querySelector("#p-save").onclick = () => {
        const v = m.querySelector("#p-rename").value.trim();
        if (v) { S.name = v.slice(0, 20); AC.State.save(); AC.toast("Name updated!"); }
        AC.closeModal();
      };
    });
  };

  // Boot into Battle Home!
  AC.updateHud();
  AC.goTab("battle");

  // Warm up Pyodide in the background so Code Strikes run fast
  setTimeout(() => {
    if (window.Py && typeof window.Py.boot === "function") {
      try { window.Py.boot(); } catch (e) {}
    }
  }, 2200);
})();
