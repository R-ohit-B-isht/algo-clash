/* Algo Clash v2: Learning-First Mobile Shell & Router */
(function () {
  const AC = (window.AC = window.AC || {});

  AC.esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  let toastTimer = null;
  AC.toast = (msg) => {
    const host = document.getElementById("toast-host");
    if (!host) return;
    host.innerHTML = `<div class="game-toast show">${AC.esc(msg)}</div>`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      const el = host.querySelector(".game-toast");
      if (el) el.classList.remove("show");
    }, 2400);
  };

  AC.floatPop = (text, color = "#fde047") => {
    const fx = document.getElementById("fx-layer");
    if (!fx) return;
    const el = document.createElement("div");
    el.className = "float-pop";
    el.style.left = (35 + Math.random() * 30) + "%";
    el.style.top = "45%";
    el.style.color = color;
    el.textContent = text;
    fx.appendChild(el);
    setTimeout(() => el.remove(), 950);
  };

  AC.openModal = (html, wire) => {
    const layer = document.getElementById("modal-layer");
    const sheet = document.getElementById("modal-sheet");
    sheet.innerHTML = html;
    layer.hidden = false;
    if (wire) wire(sheet);
  };

  AC.closeModal = () => {
    const layer = document.getElementById("modal-layer");
    if (layer) layer.hidden = true;
  };

  AC.updateHud = () => {
    const S = AC.State.get();
    document.getElementById("hud-lvl").textContent = S.level;
    document.getElementById("hud-name").textContent = S.name;
    document.getElementById("hud-streak").textContent = (S.streak || 1) + "d";
    document.getElementById("hud-xp").textContent = S.totalXp || 0;
    document.getElementById("hud-gems").textContent = S.gems || 0;
    const pct = Math.min(100, Math.round((S.xp / AC.State.xpForLevel(S.level)) * 100));
    document.getElementById("hud-xp-fill").style.width = pct + "%";

    const dotRev = document.getElementById("dot-review");
    if (dotRev) dotRev.hidden = (S.weakSpots || []).length === 0;
    const dotBase = document.getElementById("dot-base");
    if (dotBase) dotBase.hidden = (S.chests || []).length === 0;
  };

  let currentTab = "learn";
  AC.goTab = (tab, subView = null, opts = {}) => {
    currentTab = tab;
    document.querySelectorAll(".nav-tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    const host = document.getElementById("screen-host");
    host.scrollTop = 0;

    if (tab === "learn") AC.Campaign.renderLearn(host);
    else if (tab === "duel") AC.Duel.renderDuel(host);
    else if (tab === "review") AC.Review.renderReview(host);
    else if (tab === "base") AC.Base.renderBase(host);
    else if (tab === "codex") AC.Codex.renderCodex(host, subView, opts);
    AC.updateHud();
  };

  document.querySelectorAll("[data-ico]").forEach((el) => {
    el.innerHTML = AC.ico(el.dataset.ico, Number(el.dataset.size || 16));
  });

  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.onclick = () => {
      AC.Audio.click();
      AC.goTab(btn.dataset.tab);
    };
  });

  const soundBtn = document.getElementById("btn-sound");
  const syncSoundIco = () => { soundBtn.innerHTML = AC.ico(AC.Audio.muted ? "soundOff" : "soundOn", 16); };
  syncSoundIco();
  soundBtn.onclick = () => { AC.Audio.toggle(); syncSoundIco(); };

  document.getElementById("modal-backdrop").onclick = AC.closeModal;

  document.getElementById("hud-profile").onclick = () => {
    AC.Audio.click();
    const S = AC.State.get();
    const sum = AC.State.masterySummary();
    AC.openModal(`<div style="display:flex;flex-direction:column;gap:12px">
      <div class="modal-hdr">
        <div style="font-family:var(--font-display);font-size:17px;font-weight:900">Mastery Profile</div>
        <button class="modal-close" id="m-x">✕</button>
      </div>
      <div class="clash-panel">
        <div style="font-size:13px;font-weight:800">Level ${S.level} · ${S.totalXp} Total XP</div>
        <div style="font-size:12px;color:#cbd5e1;margin-top:4px">
          Streak: ${S.streak}d · Boss Floor: F${S.bestBossFloor} · Best Combo: ${S.comboBest}x
        </div>
        <div style="font-size:12px;color:#4ade80;margin-top:4px">
          Overall Study Mastery: ${sum.done} / ${sum.total} items
        </div>
      </div>
      <button class="clash-btn gold block" id="p-ok">Close</button>
    </div>`, (m) => {
      m.querySelector("#m-x").onclick = AC.closeModal;
      m.querySelector("#p-ok").onclick = AC.closeModal;
    });
  };

  AC.updateHud();
  AC.goTab("learn");
})();
