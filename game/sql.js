/* SQL lessons: see the real tables, build the query, run it on a real database, then watch each clause reshape the rows. */
(function () {
  const AC = (window.AC = window.AC || {});
  const esc = (s) => AC.esc(s);
  const fmt = (v) => v === null ? `<span class="faint">NULL</span>` : esc(String(v));
  const table = (r, max = 5, hi) => !r || !r.cols || !r.cols.length ? `<div class="small faint">No rows to show.</div>` : `<div class="tbl sq-tbl"><table><thead><tr>${r.cols.map((c, i) => `<th class="${hi && hi.includes(c.toLowerCase()) ? "hi" : ""}">${esc(c)}</th>`).join("")}</tr></thead><tbody>${r.rows.slice(0, max).map((row) => `<tr>${row.map((v) => `<td>${fmt(v)}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="${r.cols.length}" class="faint">no rows</td></tr>`}</tbody></table></div>${r.rows.length > max ? `<div class="small faint sq-more">+ ${r.rows.length - max}${r.more ? "+" : ""} more rows</div>` : ""}`;
  const q = async (sql, setup) => { const r = await window.Py.sql(sql, { setup }); if (r.error) throw new Error(r.error); return r.got; };

  /* split a SELECT into its top-level clauses */
  const KEYS = ["FROM", "WHERE", "GROUP BY", "HAVING", "ORDER BY", "LIMIT"];
  function clauses(sol) {
    const s = sol.replace(/;\s*$/, "").trim(); if (!/^select\b/i.test(s) || /\b(union|intersect|except)\b/i.test(s)) return null;
    const at = {}; let depth = 0, quote = null;
    for (let i = 0; i < s.length; i++) { const ch = s[i]; if (quote) { if (ch === quote) quote = null; continue; } if (ch === "'" || ch === '"') { quote = ch; continue; } if (ch === "(") depth++; else if (ch === ")") depth--;
      else if (depth === 0 && /\s/.test(s[i - 1] || " ")) for (const k of KEYS) { if (at[k] == null && new RegExp("^" + k.replace(" ", "\\s+") + "\\b", "i").test(s.slice(i, i + 12))) at[k] = i; } }
    if (at.FROM == null) return null;
    const order = KEYS.filter((k) => at[k] != null).sort((a, b) => at[a] - at[b]), out = { SELECT: s.slice(6, at.FROM).trim() };
    order.forEach((k, i) => { out[k] = s.slice(at[k], i + 1 < order.length ? at[order[i + 1]] : s.length).trim().replace(new RegExp("^" + k.replace(" ", "\\s+"), "i"), "").trim(); });
    return out;
  }
  const SAY = {
    FROM: (c) => (/\bjoin\b/i.test(c.FROM) ? "Line the tables up side by side. Every pair of rows that satisfies the ON condition becomes one wide row." : "Start with every row of the table."),
    WHERE: () => "Throw away the rows that fail the test. This happens before any grouping, so it cannot use totals.",
    "GROUP BY": () => "Collapse the surviving rows into one row per group and work out each group's totals.",
    HAVING: () => "Now filter the groups. HAVING runs after grouping, so it can test a total.",
    SELECT: (c) => (/\bover\s*\(/i.test(c.SELECT) ? "Compute the columns. A window function looks at neighbouring rows without collapsing them." : /^distinct\b/i.test(c.SELECT) ? "Keep only the columns asked for, then drop duplicate rows." : "Keep only the columns asked for and compute any expressions."),
    "ORDER BY": () => "Sort what is left. Sorting is nearly last, so it can use the names made in SELECT.",
    LIMIT: () => "Cut the sorted list down to the first rows."
  };
  async function pipeline(ex, setup) {
    const c = clauses(ex.sol); if (!c) return null;
    const grouped = c["GROUP BY"] != null || (/\b(count|sum|avg|min|max)\s*\(/i.test(c.SELECT) && !/\bover\s*\(/i.test(c.SELECT));
    const base = `FROM ${c.FROM}` + (c.WHERE ? ` WHERE ${c.WHERE}` : ""), stages = [];
    const add = async (key, text, sql) => { try { stages.push({ key, text, res: await q(sql, setup) }); } catch (e) { stages.push({ key, text, err: String(e.message || e) }); } };
    await add("FROM", "FROM " + c.FROM, `SELECT * FROM ${c.FROM}`);
    if (c.WHERE) await add("WHERE", "WHERE " + c.WHERE, `SELECT * ${base}`);
    if (grouped) { await add("GROUP BY", c["GROUP BY"] ? "GROUP BY " + c["GROUP BY"] : "(one group: the whole table)", `SELECT ${c.SELECT} ${base}` + (c["GROUP BY"] ? ` GROUP BY ${c["GROUP BY"]}` : ""));
      if (c.HAVING) await add("HAVING", "HAVING " + c.HAVING, `SELECT ${c.SELECT} ${base} GROUP BY ${c["GROUP BY"]} HAVING ${c.HAVING}`); }
    else await add("SELECT", "SELECT " + c.SELECT, `SELECT ${c.SELECT} ${base}`);
    const tail = `SELECT ${c.SELECT} ${base}` + (c["GROUP BY"] ? ` GROUP BY ${c["GROUP BY"]}` : "") + (c.HAVING ? ` HAVING ${c.HAVING}` : "");
    if (c["ORDER BY"]) await add("ORDER BY", "ORDER BY " + c["ORDER BY"], `${tail} ORDER BY ${c["ORDER BY"]}`);
    if (c.LIMIT) await add("LIMIT", "LIMIT " + c.LIMIT, `${tail}` + (c["ORDER BY"] ? ` ORDER BY ${c["ORDER BY"]}` : "") + ` LIMIT ${c.LIMIT}`);
    return stages.some((s) => s.err) ? null : stages.map((s) => Object.assign(s, { say: SAY[s.key](c) }));
  }

  function play(host, ex, back) {
    const db = (window.DSA.SQL_DB || {})[ex.db] || { sql: "" }, setup = db.sql, sol = ex.sol.replace(/;\s*$/, "").trim();
    const all = [...setup.matchAll(/CREATE TABLE (\w+)/gi)].map((m) => m[1]), usedT = all.filter((t) => new RegExp("\\b" + t + "\\b", "i").test(sol + " " + (ex.check || "")));
    const tables = usedT.length ? usedT : all.slice(0, 3);
    let mistakes = 0, stages = null, at = 0;
    const steps = ["data", "build", "pipe", "order", "why"];
    const chrome = () => ({ progress: at / steps.length, count: `${at + 1}/${steps.length}`, onExit: back });
    const next = () => { at++; go(); };
    const go = () => { const k = steps[at]; if (!k) return done(); ({ data, build, pipe, order, why })[k](); };
    const done = () => { const st = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1, S = AC.State.get(); S.stars = S.stars || {}; S.stars["sql:" + ex.id] = Math.max(S.stars["sql:" + ex.id] || 0, st);
      const res = AC.State.markStudyDone("sql", ex.id); AC.Audio.victory(); AC.updateHud();
      AC.UI.celebrate(host, { title: st === 3 ? "Perfect" : "Complete", sub: ex.title, rewards: [{ label: "Stars", value: "★".repeat(st) + "☆".repeat(3 - st) }, { label: "XP earned", value: "+" + res.xp }], onDone: back });
      if (AC.Next) AC.Next.offer(host, { type: "sql", id: "sql:" + ex.id, title: ex.title, ref: ex }, back); };

    async function data() {
      AC.UI.frame(host, Object.assign(chrome(), { body: `<div class="eyebrow">${esc((ex.group || "").replace(/^\d+\.\s*/, ""))} · ${esc(db.title || ex.db)} database</div><div class="title">${esc(ex.title)}</div>
        <div class="study-body mt-8">${AC.md(ex.task)}</div>
        <div class="sec-label">The tables you have</div><div id="sq-data"><div class="tr-load"><span class="spin"></span>${window.Py.state === "ready" ? "Loading the tables…" : "Starting the database. The first run takes a few seconds…"}</div></div>`,
        foot: `<button class="btn primary block" id="t-next">Write the query</button>` }));
      host.querySelector("#t-next").onclick = () => { AC.Audio.click(); next(); };
      const box = host.querySelector("#sq-data");
      try { const parts = []; for (const t of tables) { const r = await q(`SELECT * FROM ${t}`, setup); parts.push(`<div class="sq-t"><div class="row between"><b class="mono">${esc(t)}</b><span class="small faint num">${r.rows.length}${r.more ? "+" : ""} rows · ${r.cols.length} columns</span></div>${table(r, 4)}</div>`); }
        if (box.isConnected) box.innerHTML = parts.join("") + (all.length > tables.length ? `<div class="small faint">Also in this database: ${all.filter((t) => !tables.includes(t)).map(esc).join(", ")}.</div>` : ""); }
      catch (e) { if (box.isConnected) box.innerHTML = `<div class="note small">The database could not start here (${esc(AC.clip(String(e.message || e), 80))}). You can still build the query.</div>`; }
    }

    function build() {
      const tokens = sol.split(/\s+/), chips = AC.shuffle(tokens.map((t, i) => ({ id: i, txt: t }))); let picked = [], typed = false, text = "", busy = false, out = "";
      const src = () => (typed ? text : picked.map((p) => p.txt).join(" "));
      const paint = () => {
        AC.UI.frame(host, Object.assign(chrome(), { body: `<div class="eyebrow">Build the query</div><div class="title">${AC.inline(ex.task)}</div>
          <div class="seg mt-12"><button class="${typed ? "" : "active"}" data-m="tap">Tap the pieces</button><button class="${typed ? "active" : ""}" data-m="type">Type it</button></div>
          ${typed ? `<textarea class="code-editor mt-12" id="sq-text" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="SELECT ...">${esc(text)}</textarea>` : `<div class="code-stage wrap mt-12"><span class="code-tag">SQL</span>${picked.length ? picked.map((p, i) => `<span class="sq-p" data-un="${i}">${esc(p.txt)}</span>`).join(" ") : `<span class="faint">Tap the pieces below in order</span>`}</div>`}
          ${ex.hint ? `<details class="note small mt-12"><summary>Show a hint</summary><div class="mt-8">${AC.inline(ex.hint)}</div></details>` : ""}
          <div id="sq-out">${out}</div>`,
          footClass: typed ? "" : "tray-foot",
          foot: `${typed ? "" : `<div class="tray">${chips.map((c) => `<button class="tok ${picked.some((p) => p.id === c.id) ? "used" : ""}" data-tok="${c.id}">${esc(c.txt)}</button>`).join("")}</div>`}
            <div class="foot-row">${typed ? "" : `<button class="btn" id="sq-undo" aria-label="Undo" ${picked.length ? "" : "disabled"}>${AC.ico("undo", 20)}</button>`}<button class="btn primary grow" id="sq-run" ${busy || (!typed && picked.length !== chips.length) ? "disabled" : ""}>${busy ? "Running…" : "Run it on the database"}</button></div>` }));
        host.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { typed = b.dataset.m === "type"; out = ""; paint(); }));
        host.querySelectorAll("[data-tok]").forEach((b) => (b.onclick = () => { AC.Audio.click(); picked.push(chips.find((c) => c.id === +b.dataset.tok)); out = ""; paint(); }));
        host.querySelectorAll("[data-un]").forEach((b) => (b.onclick = () => { picked.splice(+b.dataset.un, 1); out = ""; paint(); }));
        const u = host.querySelector("#sq-undo"); if (u) u.onclick = () => { picked.pop(); out = ""; paint(); };
        const ta = host.querySelector("#sq-text"); if (ta) ta.oninput = () => { text = ta.value; };
        host.querySelector("#sq-run").onclick = run;
      };
      const run = async () => {
        const mine = src().trim(); if (!mine) return AC.toast("Write a query first");
        busy = true; out = `<div class="tr-load mt-12"><span class="spin"></span>Running on the ${esc(db.title || ex.db)} database…</div>`; paint();
        let res = null; try { res = await window.Py.sql(mine, { setup, ref: ex.sol, check: ex.check || "", ordered: !!ex.ordered }); } catch (e) { res = null; }
        busy = false;
        const same = mine.replace(/;\s*$/, "").replace(/\s+/g, " ").toLowerCase() === sol.replace(/\s+/g, " ").toLowerCase();
        if (!res) { out = ""; paint(); if (same) { AC.Audio.elixir(); return AC.UI.feedback(host, { right: true, title: "Correct", html: `<div class="small">The database could not start here, so the query was compared with the reference.</div>`, onNext: next }); } mistakes++; AC.Audio.wrong(); return AC.UI.feedback(host, { right: false, title: "Not quite", html: `<div class="small">That does not match the reference query yet.</div>`, cta: "Try again", onNext: () => { picked = []; paint(); } }); }
        if (res.error) { mistakes++; AC.Audio.wrong(); out = `<div class="sec-label">The database said</div><pre class="sq-err">${esc(AC.clip(res.error, 200))}</pre>`; paint(); return AC.UI.feedback(host, { right: false, title: "It did not run", html: `<div class="small">Read the error above: it names the piece the database could not understand.</div>`, cta: "Fix it", onNext: () => { paint(); } }); }
        out = `<div class="sec-label">Your result${res.got.shown ? ` · ${res.got.rows.length} rows` : ""}</div>${table(res.got, 5)}${res.ok ? "" : `<div class="sec-label">Expected · ${res.want.rows.length} rows</div>${table(res.want, 5)}`}`; paint();
        if (res.ok) { AC.Audio.elixir(); AC.State.answer("sql", true); return AC.UI.feedback(host, { right: true, title: "Correct result", html: `<div class="small">Your query returned exactly the expected rows${res.names === false ? ", though the column names differ" : ""}.</div>`, onNext: next }); }
        mistakes++; AC.Audio.wrong(); AC.State.answer("sql", false);
        const g = res.got, w = res.want, why = g.cols.length !== w.cols.length ? `You returned ${g.cols.length} column${g.cols.length === 1 ? "" : "s"}; ${w.cols.length} expected.` : g.rows.length !== w.rows.length ? `You returned ${g.rows.length} rows; ${w.rows.length} expected. Check the filter or the join.` : ex.ordered ? "The rows are right but the order is not." : "Same shape, different values. Check the expressions.";
        AC.UI.feedback(host, { right: false, title: "Different result", html: `<div class="small">${esc(why)} Compare the two tables above.</div>`, cta: "Try again", onNext: () => { paint(); } });
      };
      paint();
    }

    async function pipe() {
      AC.UI.frame(host, Object.assign(chrome(), { body: `<div class="eyebrow">How the database runs it</div><div class="title">Not in the order you wrote it</div>
        <div class="code-stage wrap mt-12"><span class="code-tag">SQL</span>${esc(sol)}</div>
        <div id="sq-pipe"><div class="tr-load mt-12"><span class="spin"></span>Running each clause…</div></div>`, foot: `<button class="btn primary block" id="t-next">Next clause</button>` }));
      const btn = host.querySelector("#t-next"), box = host.querySelector("#sq-pipe");
      btn.onclick = () => { AC.Audio.click(); next(); };
      try { stages = await pipeline(ex, setup); } catch (e) { stages = null; }
      if (!box.isConnected) return;
      if (!stages) { let r = null, before = null; try { if (ex.check) before = await q(ex.check, setup); r = (await window.Py.sql(ex.sol, { setup, check: ex.check || "" })).got; } catch (e) { /* shown below */ }
        box.innerHTML = r ? (before ? `<div class="sec-label">Before</div>${table(before, 6)}<div class="sec-label">After${r.changed ? ` · ${r.changed} row${r.changed === 1 ? "" : "s"} changed` : ""}</div>${table(r, 6)}` : `<div class="sec-label">Result · ${r.rows.length} rows</div>${table(r, 8)}`) : `<div class="note small mt-12">The database could not start here.</div>`;
        btn.textContent = "Continue"; return; }
      let shown = 0; const max = Math.max(...stages.map((s) => s.res.rows.length), 1);
      const draw = () => { box.innerHTML = `<div class="sq-pipe">${stages.slice(0, shown + 1).map((s, i) => { const n = s.res.rows.length, was = i ? stages[i - 1].res.rows.length : null, newCols = i ? s.res.cols.filter((c) => !stages[i - 1].res.cols.includes(c)).map((c) => c.toLowerCase()) : [];
        return `<div class="sq-stage ${i === shown ? "now" : ""}"><div class="sq-n">${i + 1}</div><div class="sq-body"><code class="sq-clause">${esc(AC.clip(s.text, 110))}</code><div class="small muted">${esc(s.say)}</div>
          <div class="sq-count"><div class="sq-track"><i style="width:${Math.max(3, (n / max) * 100)}%"></i></div><span class="num small">${was != null && was !== n ? `${was} → ` : ""}<b>${n}${s.res.more ? "+" : ""}</b> row${n === 1 ? "" : "s"} · ${s.res.cols.length} col${s.res.cols.length === 1 ? "" : "s"}</span></div>
          ${i === shown || i === stages.length - 1 ? table(s.res, 4, newCols) : ""}</div></div>`; }).join("")}</div>`;
        btn.textContent = shown < stages.length - 1 ? `Next: ${stages[shown + 1].key}` : "Continue";
        const now = box.querySelector(".sq-stage.now"); if (now && shown) now.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
      btn.onclick = () => { AC.Audio.click(); if (shown < stages.length - 1) { shown++; draw(); } else next(); };
      draw();
    }

    function order() {
      if (!stages || stages.length < 3) return next();
      AC.World.ask(host, { kind: "order", id: `sql:${ex.id}:order`, title: ex.title, eyebrow: "Order of execution", promptHtml: "Put the clauses in the order the database runs them.", items: stages.map((s) => AC.clip(s.text, 46)) }, chrome(), (r) => { if (!r) mistakes++; next(); });
    }
    function why() {
      AC.UI.frame(host, Object.assign(chrome(), { body: `<div class="eyebrow">Why it is written this way</div><div class="title">${esc(ex.title)}</div>
        <div class="code-stage wrap mt-12"><span class="code-tag">SQL</span>${esc(sol)}</div><div class="study-body mt-12">${AC.md(ex.why || "")}</div>${ex.hint ? `<div class="g-note key"><b>Remember</b>${AC.inline(ex.hint)}</div>` : ""}`, foot: `<button class="btn primary block" id="t-next">Finish</button>` }));
      host.querySelector("#t-next").onclick = () => { AC.Audio.click(); next(); };
    }
    go();
  }
  AC.Sql = { play, clauses, pipeline, table };
})();
