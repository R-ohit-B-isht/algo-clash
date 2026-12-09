/* Shared session chrome: one task per screen, progress on top, one action at the bottom. */
(function () {
  const AC = (window.AC = window.AC || {});

  AC.esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  AC.md = (src) => {
    if (!src) return "";
    let s = AC.esc(src);
    s = s.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => `<pre><code>${code.trim()}</code></pre>`);
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/^### (.+)$/gm, "<h3>$1</h3>");
    s = s.replace(/^## (.+)$/gm, "<h2>$1</h2>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
    s = s.replace(/^- (.+)$/gm, "• $1<br>");
    s = s.replace(/<\/h([23])>\n+/g, "</h$1>");
    s = s.replace(/\n+(<h[23]>)/g, "$1").replace(/(<\/pre>)\n+/g, "$1");
    s = s.replace(/\n\n+/g, "<br><br>");
    return s;
  };

  AC.inline = (src) => AC.esc(src || "").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  AC.clip = (src, n) => {
    const t = String(src || "").replace(/[*`]/g, "");
    return t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, "") + "…";
  };
  AC.noComment = (line) => line.replace(/\s+#(?![^"']*["'][^"']*$).*$/, "");

  AC.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const shell = () => document.getElementById("app");
  const enter = () => shell().classList.add("in-session");
  const leave = () => shell().classList.remove("in-session");

  function frame(host, { progress = null, count = "", onExit, body, foot = "", footClass = "" }) {
    enter();
    host.innerHTML = `<div class="session">
      ${onExit ? `<header class="session-top">
        <button class="icon-btn" id="s-exit" aria-label="Close">${AC.ico("x", 24)}</button>
        ${progress == null ? `<div class="grow"></div>` : `<div class="bar thick"><i style="width:${Math.max(4, Math.round(progress * 100))}%"></i></div>`}
        ${count ? `<span class="count">${count}</span>` : ""}
      </header>` : ""}
      <div class="session-body">${body}</div>
      <footer class="session-foot ${footClass}" id="s-foot">${foot}</footer>
    </div>`;
    host.scrollTop = 0;
    const x = host.querySelector("#s-exit");
    if (x) x.onclick = () => { AC.Audio.click(); leave(); onExit(); };
    return host;
  }

  function feedback(host, { right, title, html, cta = "Continue", onNext }) {
    const foot = host.querySelector("#s-foot");
    foot.className = `session-foot ${right ? "ok" : "bad"}`;
    foot.innerHTML = `<div class="fb-title">${AC.ico(right ? "check" : "x", 24)} ${title}</div>
      ${html ? `<div class="fb-text">${html}</div>` : ""}
      <button class="btn block ${right ? "primary" : "danger"}" id="s-next">${cta}</button>`;
    foot.querySelector("#s-next").onclick = () => { AC.Audio.click(); onNext(); };
    foot.scrollIntoView({ block: "end" });
  }

  function quiz(host, cfg) {
    const { eyebrow, promptHtml, code, options, mono = false, ok, why, onAnswer, onNext } = cfg;
    frame(host, {
      progress: cfg.progress, count: cfg.count, onExit: cfg.onExit,
      body: `${eyebrow ? `<div class="eyebrow">${AC.esc(eyebrow)}</div>` : ""}
        <div class="title">${promptHtml}</div>
        ${code ? `<div class="code-stage"><span class="code-tag">${cfg.codeTag || "PY"}</span>${AC.esc(code)}</div>` : ""}
        <div class="choices">${options.map((o, i) => `<button class="choice ${mono ? "mono" : ""}" data-i="${i}">${mono ? AC.esc(o) : AC.md(o)}</button>`).join("")}</div>`,
      foot: `<button class="btn primary block" id="s-check" disabled>Check</button>`
    });
    const btns = [...host.querySelectorAll(".choice")];
    const check = host.querySelector("#s-check");
    let pick = -1;
    btns.forEach((b) => {
      b.onclick = () => {
        AC.Audio.click();
        pick = Number(b.dataset.i);
        btns.forEach((x) => x.classList.toggle("sel", x === b));
        check.disabled = false;
      };
    });
    check.onclick = () => {
      const right = pick === ok;
      btns.forEach((x) => { x.disabled = true; x.classList.remove("sel"); });
      btns[pick].classList.add(right ? "correct" : "wrong");
      if (!right && btns[ok]) btns[ok].classList.add("correct");
      if (right) AC.Audio.elixir(); else AC.Audio.wrong();
      if (onAnswer) onAnswer(right);
      feedback(host, {
        right,
        title: right ? (cfg.okTitle || "Correct") : (cfg.badTitle || "Not quite"),
        html: (right || cfg.noSave ? "" : `<div class="small strong mb-8">Saved to Review.</div>`) + AC.md(why || ""),
        onNext: () => onNext(right)
      });
    };
  }

  function celebrate(host, { img = "game/img/guide.svg", title, sub = "", rewards = [], cta = "Continue", onDone }) {
    frame(host, {
      body: `<div class="celebrate">
        <img src="${img}" alt="">
        <div class="display">${AC.esc(title)}</div>
        ${sub ? `<div class="muted">${AC.esc(sub)}</div>` : ""}
        ${rewards.length ? `<div class="reward-list">${rewards.map((r) => `<div class="kv"><span class="muted">${AC.esc(r.label)}</span><span class="strong num">${AC.esc(r.value)}</span></div>`).join("")}</div>` : ""}
      </div>`,
      foot: `<button class="btn primary block" id="s-done">${cta}</button>`
    });
    host.querySelector("#s-done").onclick = () => { AC.Audio.click(); leave(); onDone(); };
  }

  AC.UI = { enter, leave, frame, feedback, quiz, celebrate };
})();
