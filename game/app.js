/* Algo Clash: shell, router, profile sheet. */
(function () {
  const AC = (window.AC = window.AC || {});
  const THEME_KEY = "algoclash:theme";

  let toastTimer = null;
  AC.toast = (msg) => {
    const host = document.getElementById("toast-host");
    host.innerHTML = `<div class="game-toast">${AC.esc(msg)}</div>`;
    const el = host.firstChild;
    requestAnimationFrame(() => el.classList.add("show"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  };

  AC.floatPop = (text) => {
    const fx = document.getElementById("fx-layer");
    const el = document.createElement("div");
    el.className = "float-pop";
    el.style.left = "50%";
    el.style.top = "40%";
    el.style.marginLeft = "-40px";
    el.textContent = text;
    fx.appendChild(el);
    setTimeout(() => el.remove(), 950);
  };

  AC.openModal = (html, wire) => {
    const layer = document.getElementById("modal-layer");
    const sheet = document.getElementById("modal-sheet");
    sheet.innerHTML = html;
    sheet.querySelectorAll(".modal-close").forEach((b) => { b.innerHTML = AC.ico("x", 24); b.setAttribute("aria-label", "Close"); });
    layer.hidden = false;
    sheet.scrollTop = 0;
    if (wire) wire(sheet);
  };
  AC.closeModal = () => { document.getElementById("modal-layer").hidden = true; };

  AC.updateHud = () => {
    const S = AC.State.get();
    document.getElementById("hud-lvl").textContent = S.level;
    document.getElementById("hud-streak").textContent = S.streak || 1;
    document.getElementById("hud-xp").textContent = S.totalXp || 0;
    document.getElementById("hud-gems").textContent = S.gems || 0;
    document.getElementById("dot-review").hidden = (S.weakSpots || []).length === 0;
    document.getElementById("dot-base").hidden = (S.chests || []).length === 0;
  };

  AC.goTab = (tab, subView = null, opts = {}) => {
    AC.UI.leave();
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

  function applyTheme(pref) {
    const t = pref === "auto" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : pref;
    document.documentElement.dataset.theme = t;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = t === "dark" ? "#17181c" : "#ffffff";
    if (window.AndroidShell) window.AndroidShell.setDark(t === "dark");
  }
  const themePref = () => { try { return localStorage.getItem(THEME_KEY) || "auto"; } catch (e) { return "auto"; } };
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => applyTheme(themePref()));
  applyTheme(themePref());

  function openProfile() {
    AC.Audio.click();
    const S = AC.State.get();
    const sum = AC.State.masterySummary();
    const need = AC.State.xpForLevel(S.level);
    const pct = Math.min(100, Math.round((S.xp / need) * 100));
    const pref = themePref();
    AC.openModal(`<div class="stack-lg">
      <div class="modal-hdr">
        <div>
          <div class="eyebrow">Profile</div>
          <div class="display">Level ${S.level}</div>
        </div>
        <button class="modal-close" id="m-x"></button>
      </div>
      <div class="stack">
        <div class="bar thick"><i style="width:${pct}%"></i></div>
        <div class="small faint num">${S.xp} / ${need} XP to level ${S.level + 1}</div>
      </div>
      <div class="stat-grid">
        <div class="stat-tile"><div class="v">${S.streak || 1}</div><div class="small faint">Day streak</div></div>
        <div class="stat-tile"><div class="v">${sum.done}</div><div class="small faint">Items done</div></div>
        <div class="stat-tile"><div class="v">${S.bestBossFloor || 1}</div><div class="small faint">Best floor</div></div>
      </div>
      <div class="stack">
        <div class="eyebrow">Theme</div>
        <div class="seg fill" id="p-theme">
          ${["auto", "light", "dark"].map((t) => `<button data-t="${t}" class="${pref === t ? "active" : ""}">${t[0].toUpperCase() + t.slice(1)}</button>`).join("")}
        </div>
      </div>
      <button class="btn block" id="p-sound">${AC.ico(AC.Audio.muted ? "soundOff" : "soundOn", 20)} Sound ${AC.Audio.muted ? "off" : "on"}</button>
    </div>`, (m) => {
      m.querySelector("#m-x").onclick = AC.closeModal;
      m.querySelectorAll("[data-t]").forEach((b) => {
        b.onclick = () => {
          try { localStorage.setItem(THEME_KEY, b.dataset.t); } catch (e) {}
          applyTheme(b.dataset.t);
          m.querySelectorAll("[data-t]").forEach((x) => x.classList.toggle("active", x === b));
        };
      });
      m.querySelector("#p-sound").onclick = () => { AC.Audio.toggle(); AC.closeModal(); openProfile(); };
    });
  }

  document.querySelectorAll("[data-ico]").forEach((el) => { el.innerHTML = AC.ico(el.dataset.ico, Number(el.dataset.size || 20)); });
  document.querySelectorAll(".nav-tab").forEach((btn) => { btn.onclick = () => { AC.Audio.click(); AC.goTab(btn.dataset.tab); }; });
  document.getElementById("modal-backdrop").onclick = AC.closeModal;
  document.getElementById("hud-profile").onclick = openProfile;

  AC.goTab("learn");
})();
