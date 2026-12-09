/* Shared session chrome: one task per screen, progress on top, one action at the bottom. */
(function () {
  const AC = (window.AC = window.AC || {});

  AC.esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  /* Markdown: fenced code, tables, bullet and numbered lists, headings, paragraphs. */
  AC.md = (src) => {
    if (!src) return "";
    const inl = (t) => AC.esc(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s).,;:]|$)/g, "$1<i>$2</i>");
    const lines = String(src).replace(/\r/g, "").split("\n"), out = [];
    let i = 0, para = [];
    const flush = () => { if (para.length) { out.push(`<p>${inl(para.join(" "))}</p>`); para = []; } };
    const cells = (l) => l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));
    while (i < lines.length) {
      const l = lines[i];
      if (/^```/.test(l.trim())) { flush(); const buf = []; i++; while (i < lines.length && !/^```/.test(lines[i].trim())) buf.push(lines[i++]); i++; out.push(`<pre><code>${AC.esc(buf.join("\n"))}</code></pre>`); continue; }
      if (/^\s*\|.*\|\s*$/.test(l)) {
        flush(); const rows = []; while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(lines[i++]);
        const hasHead = rows[1] && /^[\s|:-]+$/.test(rows[1]);
        const body = hasHead ? rows.slice(2) : rows;
        out.push(`<div class="tbl"><table>${hasHead ? `<thead><tr>${cells(rows[0]).map((c) => `<th>${inl(c)}</th>`).join("")}</tr></thead>` : ""}<tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${inl(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
        continue;
      }
      const h = /^(#{2,4}) (.+)$/.exec(l);
      if (h) { flush(); out.push(`<h${h[1].length}>${inl(h[2])}</h${h[1].length}>`); i++; continue; }
      if (/^\s*([-*•]|\d+\.) /.test(l)) {
        flush(); const ord = /^\s*\d+\. /.test(l), items = [];
        while (i < lines.length && (/^\s*([-*•]|\d+\.) /.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
          if (/^\s*([-*•]|\d+\.) /.test(lines[i])) items.push(lines[i].replace(/^\s*([-*•]|\d+\.) /, "")); else items[items.length - 1] += " " + lines[i].trim();
          i++;
        }
        out.push(`<${ord ? "ol" : "ul"}>${items.map((x) => `<li>${inl(x)}</li>`).join("")}</${ord ? "ol" : "ul"}>`);
        continue;
      }
      if (!l.trim()) { flush(); i++; continue; }
      para.push(l.trim()); i++;
    }
    flush();
    return out.join("");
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
      AC.State.answer(eyebrow, right);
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
