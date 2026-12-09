/* Learn tab: tracks -> worlds -> nodes. Every node teaches from the study desk's real material:
   animated chapters with checkpoint questions, problems that run against real tests, why ladders, and a boss exam per world. */
(function () {
  const AC = (window.AC = window.AC || {});
  const DSA = window.DSA || {};
  const G = DSA.GUIDE || [], PB = {};
  (DSA.PROBLEMS || []).forEach((p) => (PB[p.id] = p));
  const S = () => AC.State.get();
  const strip = (s) => String(s || "").replace(/[*`]/g, "");
  const uniq = (a) => [...new Set(a)];

  /* ---------- world model ---------- */
  const PY_WORLDS = [
    ["Python basics", ["Python basics"]], ["Core containers", ["Core containers"]], ["Thinking in cost", ["Thinking in cost"]],
    ["Problem solving and recursion", ["Problem solving", "Recursion"]], ["Sorting, searching and pointers", ["Sorting and searching", "Pointers and trees"]]
  ];
  const WHY_HOME = { "Cost and complexity": "algo/Foundations", "Data structures": "algo/Hashing", "Algorithms": "algo/Sorting & Searching", "Operating systems": "sd/Internals", "Databases": "sd/Data & Storage", "Networks": "sd/Communication", "System design": "sd/Design Method", "Object-oriented design": "sd/Architecture" };
  const PAT_HOME = { "Arrays & Hashing": "Arrays & Strings", "Two Pointers": "Arrays & Strings", "Sliding Window": "Arrays & Strings", "Stack": "Stacks & Queues", "Binary Search": "Sorting & Searching", "Linked List": "Linked Lists", "Trees": "Trees", "Tries": "Trees", "Heap / Priority Queue": "Heaps", "Backtracking": "Backtracking", "Graphs": "Graphs", "Advanced Graphs": "Graphs", "1-D Dynamic Programming": "Dynamic Programming", "2-D Dynamic Programming": "Dynamic Programming", "Greedy": "Greedy Algorithms", "Intervals": "Greedy Algorithms", "Math & Geometry": "Counting & Math", "Bit Manipulation": "Bit Manipulation" };
  const DIFF = { Easy: 0, Medium: 1, Hard: 2 };

  const TOPIC_HOME = { "Array techniques": "algo/Arrays & Strings", "Strings": "algo/Arrays & Strings", "Searching": "algo/Sorting & Searching", "Sorting": "algo/Sorting & Searching", "Trees": "algo/Trees", "Graphs": "algo/Graphs", "Recursion & backtracking": "algo/Backtracking", "Greedy": "algo/Greedy Algorithms", "Dynamic programming": "algo/Dynamic Programming", "Math & number theory": "algo/Counting & Math", "Bit manipulation": "algo/Bit Manipulation", "Advanced (CSES level)": "algo/Hard Problems", "Object-oriented programming": "sd/Architecture", "Operating systems": "sd/Internals", "Databases & SQL": "sd/Data & Storage", "Computer networks": "sd/Communication", "System design": "sd/Design Method" };
  const TOPIC_ID_HOME = { "dynamic-array": "algo/Arrays & Strings", "hash-table": "algo/Hashing", "linked-lists": "algo/Linked Lists", "floyd-cycle": "algo/Linked Lists", "stack-queue-deque": "algo/Stacks & Queues", "monotonic-stack": "algo/Stacks & Queues", "monotonic-queue": "algo/Stacks & Queues", "binary-heap": "algo/Heaps", "two-heaps": "algo/Heaps", "k-way-merge": "algo/Heaps", "trie": "algo/Trees", "union-find": "algo/Graphs", "lru-lfu": "algo/Hashing", "design-patterns-ds": "algo/Hashing" };
  const topicHome = (t) => TOPIC_ID_HOME[t.id] || TOPIC_HOME[t.group];
  const TPL = Object.assign({}, DSA.T || {}, DSA.EXTRA_T || {});
  const tplHome = (k) => /backtrack/i.test(k) ? "Backtracking" : /memo|lis|dp|wordBreak/i.test(k) ? "Dynamic Programming" : /binarySearch/.test(k) ? "Sorting & Searching" : /grid|graph|dijkstra/i.test(k) ? "Graphs" : /tree|trie/i.test(k) ? "Trees" : /^ll|fastSlow|dummy|linkedList/.test(k) ? "Linked Lists" : /stack/i.test(k) ? "Stacks & Queues" : /heap/.test(k) ? "Heaps" : /greedy|intervals/.test(k) ? "Greedy Algorithms" : /bits/.test(k) ? "Bit Manipulation" : /hashMap|counter/.test(k) ? "Hashing" : "Arrays & Strings";
  const words = (k) => k.replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/^ll /i, "linked list ").replace(/\bdp\b/i, "DP").replace(/^./, (c) => c.toUpperCase());

  const node = (type, id, title, sub, ref, sec) => ({ type, id: type + ":" + id, key: id, title, sub, ref, sec: sec || SEC[type] || "Lessons" });
  const SEC = { chapter: "Chapters", solve: "Chapters", lesson: "Lessons", topic: "Deep dives", pattern: "Patterns and templates", drill: "Patterns and templates", why: "Why ladders", sql: "Queries", custom: "Lessons" };
  const topicNode = (t) => node("topic", t.id, t.title, `Deep dive · ${Math.max(3, Math.round(t.body.length / 450))} min${t.cost ? " · " + t.cost : ""}`, t);
  const drillNode = (k) => node("drill", k, "Template: " + words(k), `Read it, explain it, rebuild it · ${TPL[k].split("\n").length} lines`, { key: k, code: TPL[k] });
  const whyNode = (w) => node("why", w.id, strip(w.title), `Why ladder · ${w.rungs.length} questions`, w);
  const solveNode = (p) => node("solve", p.id, p.title, `Solve · ${p.diff} · real tests`, p);

  /* Interview track: lessons built from the study desk's method, picker, cheat-sheet, design and behavioural data. */
  const tbl = (head, rows) => `<div class="tbl"><table>${head ? `<thead><tr>${head.map((h) => `<th>${AC.esc(h)}</th>`).join("")}</tr></thead>` : ""}<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${AC.inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const ul = (items) => `<ul>${items.map((x) => `<li>${AC.inline(x)}</li>`).join("")}</ul>`;
  const custom = (id, title, sub, make) => node("custom", id, title, sub, { make });
  function interviewTrack() {
    const t = { id: "iv", name: "Interview", worlds: [] };
    const W = (title, nodes) => t.worlds.push({ id: "iv/" + title, title, nodes: nodes.filter(Boolean) });
    const topics = (g) => (DSA.TOPICS || []).filter((x) => x.group === g).map(topicNode);
    const U = DSA.UMPIRE || [], PH = DSA.INTERVIEW_PHASES || [], uT = U.map((u) => u.title);
    W("The method", [
      custom("umpire", "UMPIRE: six steps for any problem", `${U.length} steps · what to check and what to say`, () => ({
        screens: U.map((u) => ({ eyebrow: `Step ${u.key}`, title: `${u.title}: ${u.sub}`, html: `<h3>Check</h3>${ul(u.checks)}<h3>Say it like this</h3>${ul(u.phrases.map((x) => `"${x}"`))}` })),
        qs: AC.shuffle(U.flatMap((u, i) => u.checks.map((c, j) => mcq(`iv:umpire:${i}:${j}`, "UMPIRE", `Which step is this? <div class="note small mt-12">${AC.inline(c)}</div>`, u.title, uT.filter((x) => x !== u.title), `${u.title}: ${u.sub}`, { eyebrow: "Name the step", after: i })))).slice(0, 10)
      })),
      custom("phases", "A 45-minute interview, minute by minute", `${PH.length} phases · what the interviewer asks`, () => ({
        screens: PH.map((p) => ({ eyebrow: `Phase ${p.key} · about ${p.min} min`, title: p.title, html: `<p>${AC.inline(p.say)}</p><h3>The interviewer will ask</h3>${ul(p.interviewer.map((x) => `"${x}"`))}` })),
        qs: AC.shuffle(PH.flatMap((p, i) => p.interviewer.map((q, j) => mcq(`iv:phase:${i}:${j}`, "Interview phases", `The interviewer says: <div class="note small mt-12">"${AC.esc(q)}"</div> Which phase are you in?`, p.title, PH.map((x) => x.title).filter((x) => x !== p.title), p.say, { eyebrow: "Read the room", after: i }))).concat(PH.map((p, i) => mcq(`iv:phase:min${i}`, "Interview phases", `About how many minutes belong to <b>${AC.esc(p.title)}</b>?`, p.min + " min", uniq(PH.map((x) => x.min + " min").concat(["1 min", "20 min", "30 min"])).filter((x) => x !== p.min + " min"), p.say, { eyebrow: "Time budget", after: i })))).slice(0, 10)
      })),
      custom("unfreeze", "When you freeze", "A four-step reset and lines to say aloud", () => ({
        screens: (DSA.UNFREEZE || []).map(([a, b], i) => ({ eyebrow: `Reset ${i + 1} of ${DSA.UNFREEZE.length}`, title: a, html: `<p>${AC.inline(b)}</p>` })).concat([{ eyebrow: "Keep talking", title: "Lines that buy thinking time", html: ul((DSA.SOS || []).map((x) => `"${x}"`)) }, { eyebrow: "How you are scored", title: "The rubric", html: tbl(["Area", "What good looks like"], (DSA.RUBRIC || []).map((r) => [r[1], r[2]])) }]),
        qs: (DSA.UNFREEZE || []).map(([a, b], i) => mcq(`iv:unfreeze:${i}`, "When you freeze", `Which reset step is this? <div class="note small mt-12">${AC.inline(b)}</div>`, a, DSA.UNFREEZE.map((x) => x[0]).filter((x) => x !== a), b, { eyebrow: "Name the step", after: i })).concat((DSA.RUBRIC || []).map((r, i) => mcq(`iv:rubric:${i}`, "Rubric", `Which rubric area is this? <div class="note small mt-12">${AC.inline(r[2])}</div>`, r[1], DSA.RUBRIC.map((x) => x[1]).filter((x) => x !== r[1]), r[2], { eyebrow: "How you are scored" })))
      }))
    ].concat(topics("Strategy")));
    const F = DSA.FINDER || {}, O = DSA.OPTIONS || {}, lab = (k, id) => ((O[k] || []).find((x) => x.id === id) || {}).label || id;
    const allF = Object.keys(F).flatMap((inp) => Object.keys(F[inp]).flatMap((g) => Object.keys(F[inp][g]).map((n) => Object.assign({ inp, g, n }, F[inp][g][n]))));
    W("Pick the pattern", [
      custom("budget", "Turn N into a time budget", "What each input size allows", () => ({
        screens: Object.keys(DSA.N_BUDGET || {}).map((k) => ({ eyebrow: "Input size", title: lab("n", k), html: `<p>${AC.inline(DSA.N_BUDGET[k])}</p>` })).concat([{ eyebrow: "Growth", title: "How fast each cost grows", html: tbl(["Cost", "Name", "n=10", "n=1,000", "n=1,000,000", "Seen in"], (DSA.GROWTH || []).map((r) => r.slice(0, 6))) }]),
        qs: (DSA.GROWTH || []).map((r, i) => mcq(`iv:growth:${i}`, "Growth", `Which cost do you get from: <b>${AC.esc(r[5])}</b>?`, r[0], DSA.GROWTH.map((x) => x[0]).filter((x) => x !== r[0]), `${r[0]} is ${r[1].toLowerCase()}: about ${r[4]} steps for a million items.`, { eyebrow: "Cost" })).concat((DSA.GROWTH || []).map((r, i) => mcq(`iv:growth:n${i}`, "Growth", `About how many steps does <b>${AC.esc(r[0])}</b> take when n = 1,000?`, r[3], uniq(DSA.GROWTH.map((x) => x[3])).filter((x) => x !== r[3]), `${r[0]}: ${r[2]} steps at n=10, ${r[3]} at n=1,000, ${r[4]} at n=1,000,000.`, { eyebrow: "Estimate" })))
      })),
      custom("picker", "Thirteen questions that pick the technique", `${(DSA.PICKER || []).length} clues`, () => ({
        screens: (DSA.PICKER || []).map((q, i) => ({ eyebrow: `Clue ${i + 1} of ${DSA.PICKER.length}`, title: q.q, html: tbl(["If yes, try", "Because"], q.a.map((a) => [`**${a[0]}**`, a[2]])) })),
        qs: AC.shuffle((DSA.PICKER || []).flatMap((q, i) => q.a.map((a, j) => mcq(`iv:picker:${i}:${j}`, "Pick the technique", `Which technique? <div class="note small mt-12">${AC.inline(a[2])}</div>`, a[0], uniq(DSA.PICKER.flatMap((x) => x.a.map((y) => y[0]))).filter((x) => x !== a[0]), `${q.q} → ${a[0]}.`, { eyebrow: "Pick the technique", after: i })))).slice(0, 12)
      }))
    ].concat(Object.keys(F).map((inp) => custom("finder-" + inp, `Pattern finder: ${lab("input", inp)}`, "Input type × goal × size → pattern, cost, template", () => {
      const rows = allF.filter((x) => x.inp === inp);
      return {
        screens: rows.map((r) => ({ eyebrow: `${lab("input", inp)} · ${lab("goal", r.g)} · ${lab("n", r.n)}`, title: r.pattern, html: `<div class="g-stats"><div class="g-stat"><span>Time</span><b>${AC.esc(r.time)}</b></div><div class="g-stat"><span>Space</span><b>${AC.esc(r.space)}</b></div></div><p>${AC.inline(r.why)}</p>${r.examples ? `<h3>Classic problems</h3>${ul(r.examples)}` : ""}${TPL[r.tpl] ? `<h3>Template</h3><pre><code>${AC.esc(TPL[r.tpl])}</code></pre>` : ""}` })),
        qs: rows.flatMap((r, i) => [mcq(`iv:finder:${inp}:${r.g}:${r.n}`, "Pattern finder", `<b>${AC.esc(lab("input", inp))}</b>, goal: <b>${AC.esc(lab("goal", r.g))}</b>, size: <b>${AC.esc(lab("n", r.n))}</b>. Which approach?`, r.pattern, uniq(allF.map((x) => x.pattern)).filter((x) => x !== r.pattern), r.why, { eyebrow: "Pick the approach", after: i }), mcq(`iv:finder:${inp}:${r.g}:${r.n}:t`, "Pattern finder", `What does <b>${AC.esc(r.pattern)}</b> cost in time?`, r.time, uniq(allF.map((x) => x.time)).filter((x) => x !== r.time), r.why, { eyebrow: "Cost", after: i })])
      };
    }))));
    const sheets = (DSA.CHEAT || []).concat(DSA.MORE_CHEAT || []), costs = uniq(sheets.flatMap((g) => g.rows.map((r) => r[1])));
    const D = DSA.DS_TABLE || { cols: [], rows: [] }, ST = DSA.SORT_TABLE || [];
    W("Costs by heart", sheets.map((g) => custom("cheat-" + g.group, `Python ${g.group}: what each operation costs`, `${g.rows.length} operations`, () => ({
      screens: [{ eyebrow: "Cheat sheet", title: `${g.group} operations`, html: tbl(["Operation", "Cost", "Note"], g.rows.map((r) => ["`" + r[0] + "`", r[1], r[2] || ""])) }],
      qs: g.rows.map((r, i) => mcq(`iv:cheat:${g.group}:${i}`, g.group, `What does this cost? <pre><code>${AC.esc(r[0])}</code></pre>`, r[1], costs.filter((x) => x !== r[1]), r[2] ? `${r[1]}. ${r[2]}` : r[1], { eyebrow: "Cost" }))
    }))).concat([
      custom("ds-table", "Data structures: access, search, insert, delete", `${D.rows.length} structures`, () => ({
        screens: [{ eyebrow: "Reference", title: "Data structure costs", html: tbl(["Structure"].concat(D.cols), D.rows.map((r) => r.slice(0, D.cols.length + 1))) }].concat(D.rows.map((r) => ({ eyebrow: "Structure", title: r[0], html: tbl(null, D.cols.map((c, i) => [c, r[i + 1]])) + (r[D.cols.length + 1] ? `<div class="g-note key"><b>Remember</b>${AC.inline(r[D.cols.length + 1])}</div>` : "") }))),
        qs: AC.shuffle(D.rows.flatMap((r, i) => [1, 2, 3].map((c) => mcq(`iv:ds:${i}:${c}`, "Data structures", `<b>${AC.esc(r[0])}</b>: cost of <b>${AC.esc(D.cols[c].toLowerCase())}</b>?`, r[c + 1], ["O(1)", "O(log n)", "O(n)", "O(n log n)", "—"].filter((x) => x !== r[c + 1]), r[D.cols.length + 1] || `${r[0]}: ${D.cols[c]} is ${r[c + 1]}.`, { eyebrow: "Cost", after: i + 1 })))).slice(0, 14)
      })),
      custom("sort-table", "Sorting algorithms compared", `${ST.length} algorithms`, () => ({
        screens: [{ eyebrow: "Reference", title: "Sorting costs", html: tbl(["Algorithm", "Best", "Average", "Worst", "Space", "Stable"], ST) }],
        qs: AC.shuffle(ST.flatMap((r, i) => [mcq(`iv:sort:${i}:w`, "Sorting", `Worst-case time of <b>${AC.esc(r[0])}</b>?`, r[3], uniq(ST.map((x) => x[3]).concat(["O(n)", "O(log n)"])).filter((x) => x !== r[3]), `${r[0]}: best ${r[1]}, average ${r[2]}, worst ${r[3]}, space ${r[4]}.`, { eyebrow: "Cost" }), mcq(`iv:sort:${i}:s`, "Sorting", `Is <b>${AC.esc(r[0])}</b> stable?`, r[5], ["Yes", "No"].filter((x) => x !== r[5]).concat(["Only for integers", "Only when already sorted"]), `${r[0]} stable: ${r[5]}.`, { eyebrow: "Stability" }), mcq(`iv:sort:${i}:sp`, "Sorting", `Extra space used by <b>${AC.esc(r[0])}</b>?`, r[4], uniq(ST.map((x) => x[4]).concat(["O(n^2)"])).filter((x) => x !== r[4]), `${r[0]} uses ${r[4]} extra space.`, { eyebrow: "Space" })])).slice(0, 12)
      }))
    ]));
    const SD = DSA.SD_STEPS || [], SP = DSA.SD_PROMPTS || [];
    W("System design interview", [custom("sd-steps", "Seven steps of a design interview", "What to cover, in order", () => ({
      screens: SD.map((x) => ({ eyebrow: "Design interview", title: x[1], html: `<p>${AC.inline(x[2])}</p><h3>Checklist</h3>${ul(x[3])}` })),
      qs: AC.shuffle(SD.flatMap((x, i) => x[3].map((c, j) => mcq(`iv:sd:${i}:${j}`, "Design steps", `Which step covers this? <div class="note small mt-12">${AC.inline(c)}</div>`, x[1], SD.map((y) => y[1]).filter((y) => y !== x[1]), x[2], { eyebrow: "Name the step", after: i })))).slice(0, 10)
    }))].concat(SP.map((sp) => custom("sd-" + sp.id, "Design: " + sp.title, `${sp.keys.length} points an interviewer listens for`, () => ({
      screens: [{ eyebrow: "The ask", title: sp.title, html: `<p>${AC.inline(sp.ask)}</p><div class="g-note key"><b>Scale</b>${AC.inline(sp.scale)}</div><p>Before you continue: say aloud the features, the read/write ratio and the first storage choice.</p>` }].concat(sp.keys.map((k, i) => ({ eyebrow: `Key point ${i + 1} of ${sp.keys.length}`, title: sp.title, html: `<p>${AC.inline(k)}</p>` }))),
      qs: sp.keys.map((k, i) => { const m = /^([^:;,]{12,70})[:;,]\s*(.{20,})$/.exec(k); const others = AC.shuffle(SP.filter((x) => x !== sp).flatMap((x) => x.keys)).slice(0, 3); return m ? null : mcq(`iv:sdp:${sp.id}:${i}`, sp.title, `Which point belongs to <b>${AC.esc(sp.title)}</b>?`, AC.clip(k, 140), others.map((x) => AC.clip(x, 140)), k, { eyebrow: "Key point", after: i + 1 }); }).filter(Boolean).concat(sp.keys.map((k, i) => mcq(`iv:sdp:${sp.id}:w${i}`, sp.title, `Which system is this point about? <div class="note small mt-12">${AC.inline(k)}</div>`, sp.title, SP.map((x) => x.title).filter((x) => x !== sp.title), sp.ask, { eyebrow: "Match the system", after: i + 1 }))).slice(0, 8)
    })))));
    const TH = DSA.THEMES || [], BQ = DSA.BQ || [];
    W("Behavioural", topics("Behavioural interview").concat([custom("themes", "Twelve story themes", "What each behavioural question is really testing", () => ({
      screens: TH.map((x) => ({ eyebrow: "Theme", title: x[1], html: `<p>${AC.inline(x[2])}</p><h3>Questions you will hear</h3>${ul(BQ.filter((b) => b[0] === x[0]).map((b) => b[1]))}` })).concat([{ eyebrow: "Before you answer", title: "Story checklist", html: ul(DSA.STORY_CHECK || []) }]),
      qs: AC.shuffle(BQ.map((b, i) => { const th = TH.find((x) => x[0] === b[0]); return th ? mcq(`iv:bq:${i}`, "Behavioural", `Which theme is this question testing? <div class="note small mt-12">${AC.esc(b[1])}</div>`, th[1], TH.map((x) => x[1]).filter((x) => x !== th[1]), th[2], { eyebrow: "Name the theme" }) : null; }).filter(Boolean)).slice(0, 12)
    }))]).concat(topics("Aptitude")));
    return t;
  }

  function build() {
    const tracks = [];
    const py = { id: "py", name: "Python", worlds: [] };
    PY_WORLDS.forEach(([title, units]) => py.worlds.push({ id: "py/" + title, title, nodes: (DSA.LESSONS || []).filter((l) => units.includes(l.unit)).map((l) => node("lesson", l.id, l.title, `Lesson · ${l.min || 8} min`, l)) }));
    py.worlds.push({ id: "py/Under the hood", title: "Under the hood", nodes: (DSA.WHY || []).filter((w) => w.group === "Python").map(whyNode) });
    tracks.push(py);

    [["algo", "Algorithms"], ["sd", "Systems"], ["ml", "Maths"]].forEach(([ck, name]) => {
      const t = { id: ck, name, worlds: [] };
      uniq(G.filter((g) => g.course === ck).map((g) => g.group)).forEach((group) => {
        const w = { id: ck + "/" + group, title: group, nodes: [] };
        const used = new Set();
        G.filter((g) => g.course === ck && g.group === group).forEach((g) => {
          w.nodes.push(node("chapter", g.id, g.title, `${g.steps.length} steps · ${g.mins || 5} min`, g));
          const pr = (g.pr || []).map((id) => PB[id]).filter((p) => p && !used.has(p.id)).sort((a, b) => DIFF[a.diff] - DIFF[b.diff])[0];
          if (pr) { used.add(pr.id); w.nodes.push(solveNode(pr)); }
        });
        if (ck === "algo") {
          (DSA.PATTERN_MAP || []).filter((p) => PAT_HOME[p.id] === group).forEach((p) => {
            w.nodes.push(node("pattern", p.id, "Pattern: " + p.id, "Spot it, build it, cost it", p));
            if (!used.size) (DSA.PROBLEMS || []).filter((x) => x.pattern === p.id && x.diff === "Easy").sort((a, b) => (b.core - a.core) || (b.freq - a.freq)).slice(0, 2).forEach((x) => w.nodes.push(Object.assign(solveNode(x), { sec: SEC.pattern })));
          });
          Object.keys(TPL).filter((k) => tplHome(k) === group).forEach((k) => w.nodes.push(drillNode(k)));
          w.practice = (DSA.PROBLEMS || []).filter((x) => PAT_HOME[x.pattern] === group);
        }
        (DSA.TOPICS || []).filter((x) => topicHome(x) === w.id).forEach((x) => w.nodes.push(topicNode(x)));
        (DSA.WHY || []).filter((x) => WHY_HOME[x.group] === w.id).forEach((x) => w.nodes.push(whyNode(x)));
        t.worlds.push(w);
      });
      tracks.push(t);
    });

    const sql = { id: "sql", name: "SQL", worlds: [] };
    uniq((DSA.SQL_EX || []).map((x) => x.group)).forEach((group) => sql.worlds.push({ id: "sql/" + group, title: group.replace(/^\d+\.\s*/, ""), nodes: DSA.SQL_EX.filter((x) => x.group === group).map((x) => node("sql", x.id, x.title, "Build the query", x)) }));
    tracks.splice(3, 0, sql);
    tracks.push(interviewTrack());
    const ORDER = ["Lessons", "Chapters", "Queries", "Deep dives", "Patterns and templates", "Why ladders"];
    tracks.forEach((t) => t.worlds.forEach((w) => w.nodes.sort((a, b) => ORDER.indexOf(a.sec) - ORDER.indexOf(b.sec))));

    tracks.forEach((t) => t.worlds.forEach((w, i) => { w.track = t; w.idx = i; w.boss = Object.assign(node("boss", w.id, "Boss: " + w.title, "Exam on this world · unlocks the next"), { world: w }); w.nodes.forEach((n) => (n.world = w)); }));
    return tracks;
  }
  const TRACKS = build();
  const DONE_KEY = { chapter: "doneGuide", lesson: "doneLessons", solve: "doneProblems", pattern: "donePatterns", sql: "doneSql", why: "doneWhy", boss: "bosses", topic: "doneTopics", drill: "doneMisc", custom: "doneMisc" };
  const KIND = { chapter: "guide", lesson: "lesson", solve: "problem", why: "why", topic: "topic" };
  const isDone = (n) => !!(S()[DONE_KEY[n.type]] || {})[n.type === "custom" || n.type === "drill" ? n.id : n.key];
  const stars = (n) => (S().stars || {})[n.id] || (isDone(n) ? 1 : 0);
  const worldOpen = (w) => w.idx === 0 || isDone(w.track.worlds[w.idx - 1].boss) || w.track.worlds[w.idx - 1].nodes.every(isDone);
  const nodeOpen = (n, i) => worldOpen(n.world) && (i === 0 || isDone(n) || n.world.nodes[i - 1].sec !== n.sec || isDone(n.world.nodes[i - 1]));
  const worldDone = (w) => w.nodes.filter(isDone).length;

  function nextNode(track) {
    for (const w of track.worlds) {
      if (!worldOpen(w)) break;
      const n = w.nodes.find((x) => !isDone(x));
      if (n) return n;
      if (!isDone(w.boss)) return w.boss;
    }
    return null;
  }

  /* ---------- question generators (all built from the chapter's own text, code and numbers) ---------- */
  const mcq = (id, title, promptHtml, right, wrong, why, extra) => {
    const w = uniq(wrong).filter((x) => x !== right);
    const opts = AC.shuffle([right, ...(w.length > 3 ? near(right, w, 3) : w)]);
    return Object.assign({ id, title, promptHtml, options: opts, ok: opts.indexOf(right), why }, extra || {});
  };
  const shape = (x) => (/^O\(/.test(x) ? "o" : /^[\d.,%$ ]+\w{0,3}$/.test(x) ? "n" : /[=()\[\]_]/.test(x) ? "c" : x.split(" ").length > 2 ? "p" : "w");
  const near = (target, pool0, n) => { const same = uniq(pool0).filter((x) => x && shape(x) === shape(target)); const pool = same.length > n ? same : pool0; return near0(target, pool, n); };
  const near0 = (target, pool, n) => AC.shuffle(uniq(pool).filter((x) => x && x.toLowerCase() !== target.toLowerCase()).sort((a, b) => Math.abs(a.length - target.length) - Math.abs(b.length - target.length)).slice(0, n + 3)).slice(0, n);
  const bolds = (txt) => ((txt || "").match(/\*\*([^*]+)\*\*/g) || []).map((b) => b.slice(2, -2)).filter((b) => b.length >= 3 && b.length <= 34);
  const groupBolds = {};
  const poolFor = (ch) => groupBolds[ch.group] || (groupBolds[ch.group] = uniq(G.filter((g) => g.group === ch.group && g.course === ch.course).flatMap((g) => g.steps.flatMap((s) => bolds(s.x)))));

  function clozeQ(ch, si, used) {
    const st = ch.steps[si];
    const own = uniq(ch.steps.flatMap((s) => bolds(s.x)));
    for (const sent of (st.x || "").split(/\n+|(?<=[.!?])\s+(?=[A-Z`*"])/)) {
      const term = bolds(sent).find((b) => !used.has(b.toLowerCase()));
      if (!term || sent.length < 30 || sent.length > 260 || /^[-|]/.test(sent.trim())) continue;
      const wrong = (() => { const o = near(term, own, 3); return o.length === 3 && o.every((x) => shape(x) === shape(term)) ? o : near(term, own.concat(poolFor(ch)), 3); })();
      if (wrong.length < 3) continue;
      used.add(term.toLowerCase());
      return mcq(`g:${ch.id}:c${si}:${term}`, ch.title, AC.inline(sent.trim().replace("**" + term + "**", "\u2581\u2581\u2581\u2581\u2581")), term, wrong, st.x, { eyebrow: "Fill the gap" });
    }
    return null;
  }
  function predictQ(ch, si) {
    const a = ch.steps[si], b = ch.steps[si + 1];
    if (!a || !b || !a.st || !b.st) return null;
    for (const [lab, val] of b.st) {
      const prev = a.st.find((x) => x[0] === lab);
      if (!prev || prev[1] === val || lab === "n") continue;
      const others = uniq(ch.steps.flatMap((s) => (s.st || []).filter((x) => x[0] === lab).map((x) => x[1]))).filter((v) => v !== val);
      if (others.length < 2) continue;
      const wrong = AC.shuffle(others.filter((v) => v !== prev[1])).slice(0, 2).concat(prev[1]);
      return mcq(`g:${ch.id}:p${si}:${lab}`, ch.title, `Next step: <b>${AC.esc(b.t)}</b>. ${AC.esc(lab)} is <b>${AC.esc(prev[1])}</b> now. What will it be?`, val, wrong, b.x, { eyebrow: "Predict", scene: a.s });
    }
    return null;
  }
  const codeLines = (ch) => (ch.code || "").replace(/^\n|\n\s*$/g, "").split("\n");
  function lineQ(ch, used) {
    const lines = codeLines(ch);
    const ok = (l) => l && l.trim().length >= 8 && !/^\s*(#|def |class |print\(|else:|try:)/.test(l);
    const cands = ch.steps.map((s, i) => ({ s, i })).filter(({ s }) => s.hl && s.hl.length <= 2 && ok(lines[s.hl[0] - 1]) && !used.has(s.hl[0]) && s.k !== "Recap");
    if (!cands.length) return null;
    const { s, i } = cands[Math.floor(Math.random() * cands.length)];
    const right = AC.noComment(lines[s.hl[0] - 1]).trim();
    const wrong = AC.shuffle(uniq(lines.filter((l, n) => ok(l) && !s.hl.includes(n + 1)).map((l) => AC.noComment(l).trim()))).filter((l) => l !== right).slice(0, 3);
    if (wrong.length < 3) return null;
    used.add(s.hl[0]);
    return mcq(`g:${ch.id}:l${i}`, ch.title, `Which line of the code does this? <b>${AC.esc(s.t)}</b>`, right, wrong, s.x, { eyebrow: "Read the code", mono: true });
  }
  const groupAnswers = {};
  function recallQs(ch) {
    const pool = groupAnswers[ch.course] || (groupAnswers[ch.course] = G.filter((g) => g.course === ch.course).flatMap((g) => (g.q || []).map((x) => x[1])));
    return (ch.q || []).map(([q, a], i) => { const wrong = near(a, pool, 3); return wrong.length < 3 ? null : mcq(`g:${ch.id}:q${i}`, ch.title, AC.inline(q), a, wrong, a, { eyebrow: "Recall" }); }).filter(Boolean);
  }
  function orderQ(ch) {
    const t = ch.steps.filter((s) => s.k !== "Recap").map((s) => s.t);
    if (uniq(t).length !== t.length || t.length < 4) return null;
    const start = Math.floor(Math.random() * (t.length - 3));
    return { id: `g:${ch.id}:order`, kind: "order", title: ch.title, eyebrow: "Put in order", promptHtml: `Put the steps of <b>${AC.esc(ch.title)}</b> in the order they happen.`, items: t.slice(start, start + 4) };
  }
  function titleQ(ch, si) {
    const st = ch.steps[si], titles = uniq(ch.steps.map((s) => s.t));
    if (titles.length < 4 || !st.x || st.x.length < 60) return null;
    const body = AC.clip(st.x.split(/\n\n/)[0], 240);
    return mcq(`g:${ch.id}:t${si}`, ch.title, `Which step is this?<div class="note small mt-12">${AC.inline(body)}</div>`, st.t, AC.shuffle(titles.filter((t) => t !== st.t)).slice(0, 3), st.x, { eyebrow: "Name the step" });
  }
  function chapterPlan(ch) {
    const plan = [], used = new Set(); let preds = 0, clozes = 0;
    ch.steps.forEach((st, i) => {
      plan.push({ step: i });
      const p = preds < 2 ? predictQ(ch, i) : null;
      if (p) { preds++; plan.push({ q: p }); return; }
      if (i % 2 === 1 && clozes < 3) { const c = clozeQ(ch, i, used) || clozeQ(ch, i - 1, used); if (c) { clozes++; plan.push({ q: c }); } }
    });
    const lu = new Set();
    const tail = [...AC.shuffle(recallQs(ch)).slice(0, 3), lineQ(ch, lu), orderQ(ch)].filter(Boolean);
    for (let i = 0; plan.filter((x) => x.q).length + tail.length < 4 && i < ch.steps.length; i++) { const c = clozeQ(ch, i, used); if (c) tail.unshift(c); }
    for (let i = ch.steps.length - 2; plan.filter((x) => x.q).length + tail.length < 4 && i > 0; i -= 2) { const c = titleQ(ch, i); if (c) tail.push(c); }
    tail.forEach((q) => plan.push({ q }));
    return plan;
  }
  function chapterPool(ch) {
    const used = new Set(), lu = new Set(), out = [];
    ch.steps.forEach((s, i) => { const c = clozeQ(ch, i, used); if (c) out.push(c); const p = predictQ(ch, i); if (p) out.push(p); });
    return out.concat(recallQs(ch), [lineQ(ch, lu), lineQ(ch, lu)].filter(Boolean));
  }
  function whyQs(w) {
    const pool = (DSA.WHY || []).filter((x) => x.group === w.group).flatMap((x) => x.rungs.map((r) => AC.clip(r.a, 150)));
    return w.rungs.map((r, i) => mcq(`why:${w.id}:${i}`, strip(w.title), AC.inline(r.q), AC.clip(r.a, 150), near(AC.clip(r.a, 150), pool, 3), r.a, { eyebrow: `Why · ${i + 1} of ${w.rungs.length}` }));
  }
  function worldPool(w) {
    let out = [];
    w.nodes.forEach((n) => {
      if (n.type === "chapter") out = out.concat(chapterPool(n.ref));
      else if (n.type === "why") out = out.concat(whyQs(n.ref));
      else if (n.type === "lesson" || n.type === "topic" || n.type === "drill" || n.type === "custom") out = out.concat(lessonOf(n).qs);
      else if (n.type === "sql") { const wrong = AC.shuffle(DSA.SQL_EX.filter((x) => x.db === n.ref.db && x.sol !== n.ref.sol).map((x) => x.sol)).slice(0, 3); if (wrong.length === 3) out.push(mcq(`sql:${n.key}:pick`, n.title, AC.inline(n.ref.task), n.ref.sol, wrong, n.ref.why, { eyebrow: "Pick the query", mono: true })); }
      else if (n.type === "pattern") { const p = n.ref; out.push(mcq(`pat:${p.id}:clue`, p.id, `Which pattern fits? ${AC.esc(p.clue)}`, p.id, AC.shuffle(DSA.PATTERN_MAP.filter((x) => x.id !== p.id).map((x) => x.id)).slice(0, 3), p.idea, { eyebrow: "Spot the pattern" })); }
    });
    return out;
  }

  /* ---------- shared question screens ---------- */
  function ask(host, q, chrome, done) {
    const miss = () => { if (q.kind !== "order") AC.State.recordMistake({ id: q.id, kind: "quiz", title: q.title, prompt: strip(q.promptHtml.replace(/<[^>]+>/g, "")), options: q.options, ok: q.ok, why: q.why, mono: q.mono }); };
    if (q.kind === "order") return askOrder(host, q, chrome, done);
    AC.UI.quiz(host, Object.assign({}, chrome, {
      eyebrow: q.eyebrow, promptHtml: q.promptHtml + (q.scene ? `<div class="g-stage mt-16"><svg id="q-svg"></svg></div>` : ""), code: q.code, options: q.options, mono: q.mono, ok: q.ok, why: /```/.test(q.why || "") ? q.why : AC.clip(q.why, 420),
      onAnswer: (right) => { if (!right) miss(); }, onNext: done
    }));
    if (q.scene) AC.Scene.paint(host.querySelector("#q-svg"), q.scene, null);
  }
  function askOrder(host, q, chrome, done) {
    const shown = AC.shuffle(q.items); let picked = [];
    const paint = () => {
      AC.UI.frame(host, Object.assign({}, chrome, {
        body: `<div class="eyebrow">${q.eyebrow}</div><div class="title">${q.promptHtml}</div>
          <div class="choices">${shown.map((t, i) => `<button class="choice order ${picked.includes(i) ? "sel" : ""}" data-i="${i}"><span class="node">${picked.includes(i) ? picked.indexOf(i) + 1 : ""}</span><span>${AC.esc(t)}</span></button>`).join("")}</div>`,
        foot: `<button class="btn primary block" id="s-check" ${picked.length === shown.length ? "" : "disabled"}>Check</button>`
      }));
      host.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { const i = +b.dataset.i; AC.Audio.click(); picked = picked.includes(i) ? picked.filter((x) => x !== i) : picked.concat(i); paint(); }));
      host.querySelector("#s-check").onclick = () => {
        const right = picked.every((i, n) => shown[i] === q.items[n]);
        if (right) AC.Audio.elixir(); else AC.Audio.wrong();
        AC.State.answer("order", right);
        AC.UI.feedback(host, { right, title: right ? "Correct" : "Not quite", html: `<ol class="plain">${q.items.map((t) => `<li>${AC.esc(t)}</li>`).join("")}</ol>`, onNext: () => done(right) });
      };
    };
    paint();
  }

  function finish(host, n, mistakes, kind, back) {
    const st = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    const state = S(); state.stars = state.stars || {};
    const best = Math.max(state.stars[n.id] || 0, st); state.stars[n.id] = best;
    const res = AC.State.markStudyDone(kind, n.key);
    const bonus = st === 3 ? 20 : 0; if (bonus) AC.State.addRewards({ xp: bonus });
    AC.Audio.victory();
    const rewards = [{ label: "Stars", value: "★".repeat(st) + "☆".repeat(3 - st) }, { label: "XP earned", value: "+" + (res.xp + bonus) }];
    if (res.gems) rewards.push({ label: "Gems", value: "+" + res.gems });
    if (res.leveledUp) rewards.push({ label: "New level", value: String(state.level) });
    AC.UI.celebrate(host, { img: st === 3 ? "game/img/guide.svg" : "game/img/guide-think.svg", title: st === 3 ? "Perfect" : "Complete", sub: st === 3 ? n.title : `${n.title} · replay with no mistakes for 3 stars`, rewards, onDone: back });
    if (AC.Next) AC.Next.offer(host, n, back);
  }

  /* ---------- chapter player ---------- */
  const NOTE = { notice: "Notice", watch: "Watch out", key: "Key idea", good: "Good to know", say: "Say it aloud" };
  function playChapter(host, n, back) {
    const ch = n.ref, plan = chapterPlan(ch), code = codeLines(ch); let at = 0, mistakes = 0, prev = null;
    const chrome = () => ({ progress: at / plan.length, count: `${at + 1}/${plan.length}`, onExit: back });
    const go = () => {
      if (at >= plan.length) return finish(host, n, mistakes, "guide", back);
      const cur = plan[at];
      if (cur.q) return ask(host, cur.q, chrome(), (right) => { if (!right) mistakes++; at++; go(); });
      const st = ch.steps[cur.step], hl = st.hl || [];
      const lo = hl.length ? Math.max(0, Math.min(...hl) - 3) : 0, hi = hl.length ? Math.min(code.length, Math.max(...hl) + 2) : 0;
      AC.UI.frame(host, Object.assign(chrome(), {
        body: `<div class="eyebrow">${AC.esc(ch.title)} · ${AC.esc(st.k || "Step")}</div>
          <div class="title">${AC.esc(st.t)}</div>
          ${st.s ? `<div class="g-stage"><svg id="g-svg" role="img" aria-label="Diagram"></svg><div class="g-legend" id="g-lg"></div></div><div class="small faint g-swipe">Swipe the diagram sideways to see all of it.</div>` : ""}
          ${(st.st || []).length ? `<div class="g-stats">${st.st.map(([a, b, tone]) => `<div class="g-stat ${tone || ""}"><span>${AC.esc(a)}</span><b>${AC.esc(b)}</b></div>`).join("")}</div>` : ""}
          <div class="study-body">${AC.md(st.x || "")}</div>
          ${st.n ? `<div class="g-note ${st.n[0]}"><b>${NOTE[st.n[0]] || "Note"}</b>${AC.inline(st.n[1])}</div>` : ""}
          ${st.ch ? `<div class="g-chg"><div class="eyebrow">What changed</div>${st.ch.map((c) => `<div><i class="${c[0] === "+" ? "add" : c[0] === "-" ? "rem" : "mod"}">${AC.esc(c[0])}</i>${AC.inline(c.slice(1).trim())}</div>`).join("")}</div>` : ""}
          ${hl.length ? `<div class="code-stage lines"><span class="code-tag">PY</span>${code.slice(lo, hi).map((l, i) => `<div class="ln ${hl.includes(lo + i + 1) ? "cur" : ""}">${AC.esc(l) || " "}</div>`).join("")}</div>` : ""}`,
        foot: `<div class="foot-row"><button class="btn" id="c-back" ${cur.step ? "" : "disabled"} aria-label="Previous step">${AC.ico("back", 20)}</button><button class="btn primary grow" id="c-next">Continue</button></div>`
      }));
      const svg = host.querySelector("#g-svg");
      if (svg) { const r = AC.Scene.paint(svg, st.s, prev); prev = r.pos; host.querySelector("#g-lg").innerHTML = r.legend.map((k) => `<span><i class="g-pk ${k}"></i>${AC.Scene.FLOW[k] || k}</span>`).join(""); }
      host.querySelector("#c-next").onclick = () => { AC.Audio.click(); at++; go(); };
      host.querySelector("#c-back").onclick = () => { AC.Audio.click(); do { at--; } while (at > 0 && !("step" in plan[at])); go(); };
    };
    go();
  }

  /* ---------- why ladder ---------- */
  function playWhy(host, n, back) {
    const qs = whyQs(n.ref); let at = 0, mistakes = 0;
    const go = () => at >= qs.length ? finish(host, n, mistakes, "why", back) : ask(host, qs[at], { progress: at / qs.length, count: `${at + 1}/${qs.length}`, onExit: back }, (r) => { if (!r) mistakes++; at++; go(); });
    go();
  }

  /* ---------- solve a real problem: read, learn the approach, assemble it, run the real tests ---------- */
  const solCache = {};
  const loadSol = (id) => solCache[id] || (solCache[id] = fetch(`data/sol/${encodeURIComponent(id)}.json`).then((r) => r.json()).catch(() => []));
  const bigO = (c, which) => { const m = new RegExp(which + " complexity:\\s*`([^`]+)`", "i").exec(c || ""); return m ? m[1].replace(/\s*\^\s*/g, "^") : null; };
  const COSTS = ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n^2)", "O(2^n)", "O(n * m)", "O(n^3)"];

  async function playSolve(host, n, back) {
    const p = n.ref; let mistakes = 0;
    AC.UI.frame(host, { onExit: back, body: `<div class="muted">Loading…</div>` });
    const sols = await loadSol(p.id);
    const fits = sols.filter((s) => s.code.includes("def " + p.spec.fn));
    const body = (s) => s.code.split("\n").filter((l) => l.trim() && !/^\s*(#|class |def |import |from )/.test(l)).length;
    const cands = (fits.length ? fits : sols).slice().reverse();
    const sol = cands.find((s) => body(s) >= 5 && body(s) <= 30 && !/built-?in|library/i.test(s.name)) || cands.find((s) => body(s) >= 3 && body(s) <= 40) || cands[0];
    const costLine = (c) => [["Time", bigO(c, "Time")], ["Space", bigO(c, "Space")]].filter((x) => x[1]).map((x) => `${x[0]} <code>${AC.esc(x[1])}</code>`).join(" · ");
    const brute = sols.length > 1 && sols[0] !== sol ? sols[0] : null;
    const canRun = (x) => x && x.code && x.code.includes("def " + p.spec.fn + "(") && p.spec.kind !== "ops";
    const test = AC.Trace.pickTest(p.spec), tspec = Object.assign({}, p.spec, { args: test.args }), label = `${p.spec.fn}(${test.args})`;
    const steps = ["read"].concat(brute ? ["brute"] : [], sol ? ["idea"].concat(canRun(sol) ? ["watch", "trace"] : [], ["build", "cost", "growth"]) : []);
    let traced = null, traceQs = null, tlabel = label;
    let at = 0;
    const chrome = () => ({ progress: at / steps.length, count: `${at + 1}/${steps.length}`, onExit: back });
    const next = () => { at++; go(); };
    const teach = (eyebrow, title, html) => {
      AC.UI.frame(host, Object.assign(chrome(), { body: `<div class="eyebrow">${AC.esc(eyebrow)}</div><div class="title">${AC.esc(title)}</div><div class="study-body">${html}</div>`, foot: `<button class="btn primary block" id="t-next">Continue</button>` }));
      host.querySelector("#t-next").onclick = () => { AC.Audio.click(); next(); };
    };
    const go = () => {
      if (at >= steps.length) return finish(host, n, mistakes, "problem", back);
      const k = steps[at];
      if (k === "read") return teach(`${p.pattern} · ${p.diff}`, p.title, AC.md(p.text) + `<h3>Examples</h3>` + p.spec.tests.slice(0, 2).map((t) => `<div class="kv mono small"><span>${AC.esc(p.spec.fn)}(${AC.esc(AC.clip(t.args, 60))})</span><b>${AC.esc(AC.clip(t.expect, 40))}</b></div>`).join(""));
      if (k === "brute") return teach("First idea", brute.name, AC.md(brute.intuition) + `<div class="g-note watch"><b>Cost</b>${costLine(brute.complexity)}</div><p>Next: a better way.</p>`);
      if (k === "idea") return teach("Better idea", sol.name, AC.md(sol.intuition) + (sol.algorithm && sol.algorithm.trim() ? `<h3>Algorithm</h3>` + AC.md(sol.algorithm) : "") + `<div class="g-note key"><b>Cost</b>${costLine(sol.complexity)}</div>`);
      if (k === "watch") return watch();
      if (k === "trace") { if (!traceQs) traceQs = traced ? AC.Trace.questions(traced, sol.code, "solve:" + p.id, p.title, tlabel) : []; if (!traceQs.length) return next(); let qi = 0; const one = () => ask(host, traceQs[qi], chrome(), (r) => { if (!r) mistakes++; qi++; qi < traceQs.length ? one() : next(); }); return one(); }
      if (k === "growth") { const rows = sols.map((x) => ({ name: x.name, o: bigO(x.complexity, "Time") })).filter((r) => r.o); if (!rows.some((r) => AC.Trace.classify(r.o))) return next();
        teach("Why the cost matters", "The same problem at real sizes", `<p>Drag the slider. Every approach below solves <b>${AC.esc(p.title)}</b>; the only difference is how the work grows with the input.</p><div id="gw"></div>`); AC.Trace.growth(host.querySelector("#gw"), rows); return; }
      if (k === "build") return build();
      const t = bigO(sol.complexity, "Time");
      if (!t) return next();
      const opts = AC.shuffle(uniq([t, ...AC.shuffle(COSTS.filter((c) => c !== t)).slice(0, 3)]));
      return ask(host, { id: `solve:${p.id}:cost`, title: p.title, eyebrow: "Cost", promptHtml: `What is the time cost of <b>${AC.esc(sol.name)}</b>?`, options: opts, ok: opts.indexOf(t), why: sol.complexity }, chrome(), (r) => { if (!r) mistakes++; next(); });
    };
    const watch = () => {
      const runnable = sols.filter(canRun); let cur = sol, player = null; const ran = {};
      AC.UI.frame(host, Object.assign(chrome(), { body: `<div class="eyebrow">Watch it run</div><div class="title">${AC.esc(p.title)}</div>
        ${runnable.length > 1 ? `<div class="chip-row mt-12" id="w-tabs">${runnable.map((x, i) => `<button data-w="${i}" class="${x === sol ? "active" : ""}">${AC.esc(x.name)}<span class="num faint" data-c="${i}"></span></button>`).join("")}</div>` : ""}
        <div id="w-box"></div>`, foot: `<button class="btn primary block" id="t-next">Continue</button>` }));
      const show = async (x) => { if (player) player.stop(); cur = x; host.querySelectorAll("[data-w]").forEach((b) => b.classList.toggle("active", runnable[+b.dataset.w] === x));
        const pl = await AC.Trace.mount(host.querySelector("#w-box"), { code: x.code, spec: tspec, label }); if (cur !== x) return; player = pl;
        if (pl) { ran[x.name] = pl.lines; if (x === sol) { traced = pl.data; tlabel = pl.label; } const c = host.querySelector(`[data-c="${runnable.indexOf(x)}"]`); if (c) c.textContent = " · " + pl.lines + " lines"; } };
      host.querySelectorAll("[data-w]").forEach((b) => (b.onclick = () => { AC.Audio.click(); show(runnable[+b.dataset.w]); }));
      host.querySelector("#t-next").onclick = () => { AC.Audio.click(); if (player) player.stop(); next(); };
      show(sol);
    };
    const build = () => {
      const lines = sol.code.replace(/\s+$/, "").split("\n");
      const cand = lines.map((l, i) => i).filter((i) => lines[i].trim().length >= 6 && !/^\s*(#|class |def |else:|"""|import |from )/.test(lines[i]));
      const want = Math.max(3, Math.min(6, Math.round(cand.length / 2)));
      const blanks = AC.shuffle(cand).slice(0, want).sort((a, b) => a - b);
      const expected = blanks.map((i) => AC.noComment(lines[i]).trim());
      const chips = AC.shuffle(expected.map((txt, id) => ({ id, txt }))); const filled = blanks.map(() => null); let busy = false, out = "";
      const src = () => lines.map((l, i) => { const b = blanks.indexOf(i); return b === -1 ? l : l.match(/^\s*/)[0] + filled[b].txt; }).join("\n");
      const paint = () => {
        const nextSlot = filled.indexOf(null);
        AC.UI.frame(host, Object.assign(chrome(), {
          body: `<div class="eyebrow">Build it · ${AC.esc(sol.name)}</div><div class="title">Fill the missing lines, then run the tests.</div>
            <div class="code-stage"><span class="code-tag">PY</span>${lines.map((l, i) => { const b = blanks.indexOf(i); if (b === -1) return AC.esc(AC.noComment(l)); const v = filled[b]; return `${l.match(/^\s*/)[0]}<span class="slot ${v ? "filled" : b === nextSlot ? "next" : ""}" data-slot="${b}">${v ? AC.esc(v.txt) : "line " + (b + 1)}</span>`; }).join("\n")}</div>
            <div id="b-out">${out}</div>`,
          footClass: "tray-foot",
          foot: `<div class="tray col">${chips.map((c) => `<button class="tok ${filled.some((f) => f && f.id === c.id) ? "used" : ""}" data-chip="${c.id}">${AC.esc(c.txt)}</button>`).join("")}</div>
            <div class="foot-row"><button class="btn" id="b-hint" ${nextSlot === -1 ? "disabled" : ""}>Hint · 5 ${AC.ico("gem", 16)}</button><button class="btn primary grow" id="b-run" ${nextSlot === -1 && !busy ? "" : "disabled"}>${busy ? "Running…" : "Run tests"}</button></div>`
        }));
        host.querySelectorAll("[data-chip]").forEach((b) => (b.onclick = () => { const i = filled.indexOf(null); if (i === -1) return; AC.Audio.click(); filled[i] = chips.find((c) => c.id === +b.dataset.chip); out = ""; paint(); }));
        host.querySelectorAll("[data-slot]").forEach((b) => (b.onclick = () => { if (filled[+b.dataset.slot]) { AC.Audio.click(); filled[+b.dataset.slot] = null; out = ""; paint(); } }));
        host.querySelector("#b-hint").onclick = () => {
          const i = filled.indexOf(null); if (i === -1) return;
          if (S().gems < 5) return AC.toast("Not enough gems");
          S().gems -= 5; AC.State.save(); mistakes++;
          filled.forEach((f, j) => { if (f && f.txt === expected[i]) filled[j] = null; });
          filled[i] = chips.find((c) => c.txt === expected[i] && !filled.includes(c)); paint();
        };
        host.querySelector("#b-run").onclick = run;
      };
      const pass = (html) => { AC.Audio.upgrade(); AC.UI.feedback(host, { right: true, title: "All tests pass", html, onNext: next }); };
      const fail = (html) => { mistakes++; AC.Audio.wrong(); AC.UI.feedback(host, { right: false, title: "Tests failed", html, cta: "Fix it", onNext: () => { expected.forEach((e, i) => { if (filled[i] && filled[i].txt !== e) filled[i] = null; }); out = ""; paint(); } }); };
      const run = async () => {
        const exact = filled.every((f, i) => f.txt === expected[i]);
        busy = true; out = `<div class="note small">${window.Py && window.Py.state === "ready" ? "Running the tests…" : "Starting Python (first run takes a few seconds)…"}</div>`; paint();
        let res = null, err = "";
        try { res = await window.Py.tests(src(), p.spec, 20000); } catch (e) { err = String(e && e.message || e); }
        busy = false; out = ""; paint();
        if (!res) return exact ? pass(`<div class="small">Python could not start here, so the lines were checked against the reference solution instead.</div>`) : fail(`<div class="small">Python could not start (${AC.esc(AC.clip(err, 90))}). Compared with the reference instead: at least one line is in the wrong slot.</div>`);
        const rs = res.results || [];
        if (res.error) return fail(`<pre>${AC.esc(AC.clip(res.error, 300))}</pre>`);
        const bad = rs.find((r) => !r.ok);
        if (bad) return fail(`<div class="small">${rs.filter((r) => r.ok).length} of ${rs.length} tests passed. First failure:</div><pre>${AC.esc(p.spec.fn)}(${AC.esc(AC.clip(bad.args, 80))})\nexpected ${AC.esc(AC.clip(bad.expect || "", 60))}\ngot      ${AC.esc(AC.clip(bad.error || bad.got || "", 120))}</pre>`);
        pass(`<div class="small">${rs.length} of ${rs.length} real tests passed.</div><pre>${rs.slice(0, 3).map((r) => `${AC.clip(r.args, 40)} → ${AC.clip(r.got, 30)}`).map(AC.esc).join("\n")}</pre>`);
      };
      paint();
    };
    go();
  }

  /* ---------- boss exam ---------- */
  function playBoss(host, n, back) {
    const w = n.world, pool = AC.shuffle(worldPool(w).filter((q) => q.options && q.options.length >= 3)).slice(0, 10);
    const need = Math.min(7, Math.max(3, Math.ceil(pool.length * 0.7))); let at = 0, hits = 0, hearts = 3;
    const img = `game/img/boss${(w.idx % 5) + 1}.svg`;
    const end = (won) => {
      if (won) {
        const state = S(); state.bosses = state.bosses || {}; const first = !state.bosses[w.id]; state.bosses[w.id] = true;
        state.stars = state.stars || {}; state.stars[n.id] = Math.max(state.stars[n.id] || 0, hearts);
        state.daily.duels += 1; const lv = AC.State.addRewards({ xp: first ? 150 : 50, gems: first ? 10 : 0 }); AC.Audio.victory();
        const nx = w.track.worlds[w.idx + 1];
        return AC.UI.celebrate(host, { title: "Boss beaten", sub: nx ? `${nx.title} is unlocked` : `${w.track.name} track complete`, rewards: [{ label: "Hearts left", value: "♥".repeat(hearts) }, { label: "XP earned", value: first ? "+150" : "+50" }].concat(first ? [{ label: "Gems", value: "+10" }] : [], lv ? [{ label: "New level", value: String(state.level) }] : []), onDone: back });
      }
      AC.UI.celebrate(host, { img, title: "Not yet", sub: `You got ${hits} of the ${need} needed. Missed questions are in Review.`, cta: "Back to the world", onDone: back });
    };
    const go = () => {
      if (hits >= need) return end(true);
      if (hearts <= 0 || at >= pool.length) return end(false);
      const q = pool[at];
      ask(host, Object.assign({}, q, { eyebrow: `Boss · ${"♥".repeat(hearts)}${"♡".repeat(3 - hearts)} · ${hits}/${need}` }), { progress: hits / need, onExit: back }, (r) => { if (r) hits++; else hearts--; at++; go(); });
    };
    AC.UI.frame(host, { onExit: back, body: `<div class="celebrate"><img src="${img}" alt=""><div class="display">${AC.esc(w.title)}</div><div class="muted">Answer ${need} questions from this world correctly. You have 3 hearts.</div></div>`, foot: `<button class="btn primary block" id="b-go">Start exam</button>` });
    host.querySelector("#b-go").onclick = () => { AC.Audio.click(); go(); };
  }

  /* ---------- daily mix: questions from everything already finished, weak spots first ---------- */
  function dailyMix(host, back) {
    const doneNodes = TRACKS.flatMap((t) => t.worlds.flatMap((w) => w.nodes.filter(isDone)));
    let pool = [];
    AC.shuffle(doneNodes).slice(0, 6).forEach((n) => { pool = pool.concat(AC.shuffle(worldPool({ nodes: [n] })).slice(0, 2)); });
    const weak = AC.State.dueSpots().filter((w) => w.options).slice(0, 4).map((w) => ({ id: w.id, title: w.title, eyebrow: "You missed this", promptHtml: AC.inline(w.prompt), options: w.options, ok: w.ok, why: w.why, weak: true }));
    const qs = weak.concat(AC.shuffle(pool.filter((q) => q.options))).slice(0, 8);
    if (qs.length < 3) { AC.toast("Finish a lesson first"); return back(); }
    let at = 0, hits = 0;
    const go = () => {
      if (at >= qs.length) {
        const st = S(), first = st.daily.claimed.mix !== true; st.daily.claimed.mix = true; st.daily.reviews += 3;
        AC.State.addRewards({ xp: first ? 40 + hits * 5 : 10 }); AC.Audio.victory();
        return AC.UI.celebrate(host, { title: "Daily mix done", sub: `${hits} of ${qs.length} correct`, rewards: [{ label: "XP earned", value: "+" + (first ? 40 + hits * 5 : 10) }], onDone: back });
      }
      const q = qs[at];
      ask(host, q, { progress: at / qs.length, count: `${at + 1}/${qs.length}`, onExit: back }, (r) => { if (r) { hits++; if (q.weak) AC.State.clearWeakSpot(q.id); } at++; go(); });
    };
    go();
  }

  /* ---------- deep dives: a topic page or lesson, section by section, with questions built from its own tables, definitions, code and key terms ---------- */
  function sections(body) {
    const out = []; let cur = { h: "", lines: [] }, fence = false;
    String(body || "").split("\n").forEach((l) => {
      if (/^```/.test(l.trim())) fence = !fence;
      const h = !fence && /^##+ (.+)$/.exec(l);
      if (h) { out.push(cur); cur = { h: strip(h[1]), lines: [] }; } else cur.lines.push(l);
    });
    out.push(cur);
    const res = [];
    out.forEach((sec) => {
      const blocks = []; let buf = []; fence = false;
      sec.lines.forEach((l) => { if (/^```/.test(l.trim())) fence = !fence; if (!fence && !l.trim()) { if (buf.length) blocks.push(buf.join("\n")); buf = []; } else buf.push(l); });
      if (buf.length) blocks.push(buf.join("\n"));
      let acc = [], len = 0, part = 0;
      const push = () => { if (acc.length) res.push({ h: sec.h, part: part++, text: acc.join("\n\n") }); acc = []; len = 0; };
      blocks.forEach((b) => { if (len && len + b.length > 1300) push(); acc.push(b); len += b.length; });
      push();
    });
    return res;
  }
  const rowCells = (l) => l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => strip(c.trim().replace(/\\\|/g, "|")));
  function gapQ(id, title, code, why, eyebrow, frac) {
    const lines = code.replace(/^\n+|\s+$/g, "").split("\n");
    const cand = lines.map((l, i) => i).filter((i) => { const t = AC.noComment(lines[i]).trim(); return t.length >= 8 && t.length <= 60 && !/^(#|class |def |else:|"""|import |from |return$|\)|\]|\})/.test(t); });
    if (cand.length < 4 || lines.length > 26) return null;
    const i = cand[Math.floor(cand.length * (frac || 0.6))], right = AC.noComment(lines[i]).trim();
    const wrong = near0(right, cand.filter((j) => j !== i).map((j) => AC.noComment(lines[j]).trim()), 3);
    if (wrong.length < 3) return null;
    const shown = lines.map((l, j) => j === i ? l.match(/^\s*/)[0] + "▁▁▁▁▁▁▁▁" : AC.noComment(l)).join("\n");
    return mcq(id, title, "Which line fills the gap?", right, wrong, why || "```py\n" + lines.join("\n") + "\n```", { eyebrow: eyebrow || "Complete the code", code: shown, mono: true });
  }
  function noteQ(id, title, code) {
    const lines = code.split("\n"), notes = lines.map((l) => /^(\s*\S.*?)\s+#\s*(.{14,})$/.exec(l)).filter(Boolean).map((m) => [m[1].trim(), m[2]]).filter((x) => x[0].length <= 60);
    const other = uniq(lines.map((l) => AC.noComment(l).trim()).filter((t) => t.length >= 6 && t.length <= 60 && !/^(#|def |class )/.test(t)));
    if (!notes.length || other.length < 4) return null;
    const x = notes[Math.floor(notes.length / 2)];
    return mcq(id, title, `Which line does this? <div class="note small mt-12">${AC.inline(x[1])}</div>`, x[0], other, "```py\n" + code.trim() + "\n```", { eyebrow: "Explain the line", mono: true });
  }
  const termPool = {};
  function docLesson(id, title, eyebrow, body, poolKey, poolDocs) {
    const secs = sections(body), screens = [], qs = [], used = new Set();
    const pool = termPool[poolKey] || (termPool[poolKey] = uniq(poolDocs().flatMap((b) => bolds(b))));
    const own = uniq(bolds(body));
    const defs = (txt) => txt.split("\n").map((l) => /^\s*(?:[-*]|\d+\.) \*\*([^*]{2,40})\*\*\s*[:—–-]?\s*(.{25,})$/.exec(l)).filter(Boolean).map((m) => [m[1].replace(/[:.]$/, ""), m[2]]);
    const allDefs = uniq(defs(body).map((d) => d[0]));
    secs.forEach((sec, si) => {
      screens.push({ eyebrow: `${eyebrow} · ${si + 1} of ${secs.length}`, title: sec.h ? (sec.part ? sec.h + " (continued)" : sec.h) : title, html: AC.md(sec.text) });
      const mine = [], add = (q) => { if (q && mine.length < 3 && !mine.some((m) => m.options[m.ok] === q.options[q.ok])) mine.push(Object.assign(q, { after: si })); };
      const dd = defs(sec.text);
      AC.shuffle(dd).slice(0, 2).forEach((d) => { const wrong = uniq(dd.map((x) => x[0]).concat(allDefs, own)).filter((x) => x !== d[0]).slice(0, 8); if (wrong.length >= 3 && !used.has(d[0])) { used.add(d[0]); add(mcq(`${id}:d:${d[0]}`, title, `Which one is this? <div class="note small mt-12">${AC.inline(AC.clip(d[1].replace(new RegExp(d[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "it"), 260))}</div>`, d[0], near0(d[0], wrong, 3), `**${d[0]}**: ${d[1]}`, { eyebrow: "Name it" })); } });
      const tl = sec.text.split("\n").filter((l) => /^\s*\|.*\|\s*$/.test(l));
      if (tl.length >= 5 && /^[\s|:-]+$/.test(tl[1])) {
        const head = rowCells(tl[0]), rows = tl.slice(2).map(rowCells).filter((r) => r.length === head.length);
        const cols = head.map((_, c) => c).filter((c) => c > 0 && uniq(rows.map((r) => r[c])).length >= 3 && rows.every((r) => r[c] && r[c].length <= 70));
        AC.shuffle(rows).slice(0, 2).forEach((r, k) => { const c = cols[(si + k) % Math.max(1, cols.length)]; if (c == null || used.has(r[0])) return; used.add(r[0]); add(mcq(`${id}:t${si}:${r[0]}:${c}`, title, `<b>${AC.esc(r[0])}</b>: ${AC.esc(head[c] ? head[c].toLowerCase() : "which entry")}?`, r[c], rows.map((x) => x[c]), head.map((h, i) => `${h || "Item"}: ${r[i]}`).join(" · "), { eyebrow: "From the table" })); });
      }
      for (const sent of sec.text.replace(/```[\s\S]*?```/g, "").split(/\n+|(?<=[.!?])\s+(?=[A-Z`*"])/)) {
        if (mine.length >= 2) break;
        const term = bolds(sent).find((b) => !used.has(b.toLowerCase()));
        if (!term || sent.length < 40 || sent.length > 280 || /^\s*\|/.test(sent) || /^\s*(?:[-*]|\d+\.) \*\*/.test(sent) && sent.indexOf("**" + term + "**") < 6) continue;
        const o = near(term, own, 3), wrong = o.length === 3 && o.every((x) => shape(x) === shape(term)) ? o : near(term, own.concat(pool), 3);
        if (wrong.length < 3) continue;
        used.add(term.toLowerCase());
        add(mcq(`${id}:c${si}:${term}`, title, AC.inline(sent.trim().replace(/^(?:[-*]|\d+\.) /, "").replace("**" + term + "**", "▁▁▁▁▁")), term, wrong, sent.trim(), { eyebrow: "Fill the gap" }));
      }
      [...sec.text.matchAll(/```(?:py|python)?\n([\s\S]*?)```/g)].forEach((code, ci) => {
        add(gapQ(`${id}:g${si}:${ci}`, title, code[1], null, null, 0.4));
        add(noteQ(`${id}:n${si}:${ci}`, title, code[1]));
        add(gapQ(`${id}:h${si}:${ci}`, title, code[1], null, null, 0.8));
      });
      mine.forEach((q) => qs.push(q));
    });
    return { screens, qs };
  }
  const lessonCache = {};
  function lessonOf(n) {
    if (lessonCache[n.id]) return lessonCache[n.id];
    let L;
    if (n.type === "topic") {
      const t = n.ref; L = docLesson("topic:" + t.id, t.title, t.group, t.body, "t:" + t.group, () => DSA.TOPICS.filter((x) => x.group === t.group).map((x) => x.body));
      if (t.cost) { const costs = uniq(DSA.TOPICS.filter((x) => x.cost).map((x) => x.cost)); L.qs.push(mcq(`topic:${t.id}:cost`, t.title, `What does <b>${AC.esc(strip(t.title))}</b> cost?`, t.cost, costs, `${t.title}: ${t.cost}`, { eyebrow: "Cost" })); }
    } else if (n.type === "lesson") {
      const l = n.ref; L = docLesson("lesson:" + l.id, l.title, l.unit, l.body, "l:" + l.unit, () => DSA.LESSONS.filter((x) => x.unit === l.unit).map((x) => x.body));
      (l.quiz || []).forEach((q, i) => L.qs.push({ id: `lesson:${l.id}:q${i}`, title: l.title, eyebrow: "Lesson quiz", promptHtml: AC.inline(q.q), code: q.code, options: q.a, ok: q.ok, why: q.why }));
    } else if (n.type === "drill") {
      const code = n.ref.code, lines = code.split("\n"), notes = lines.filter((l) => /#/.test(l)).map((l) => { const m = /^(.*?)\s+#\s*(.+)$/.exec(l) || /^\s*#\s*(.+)$/.exec(l); return m ? (m[2] ? [m[1].trim(), m[2]] : ["", m[1]]) : null; }).filter(Boolean);
      const pm = (DSA.PATTERN_MAP || []).find((x) => x.tpl === n.ref.key);
      L = { screens: [{ eyebrow: "Template", title: n.title.replace("Template: ", ""), html: (pm ? `<p>${AC.inline(pm.idea)}</p><div class="g-note key"><b>Clue</b>${AC.inline(pm.clue)}</div>` : "") + `<pre><code>${AC.esc(code)}</code></pre>` }].concat(notes.length ? [{ eyebrow: "Line by line", title: "What each marked line does", html: tbl(["Line", "Why it is there"], notes.map((x) => [x[0] ? "`" + x[0] + "`" : "", x[1]])) }] : []), qs: [] };
      const cand = lines.map((l, i) => i).filter((i) => { const t = AC.noComment(lines[i]).trim(); return t.length >= 8 && t.length <= 60 && !/^(#|class |def |else:|import |from )/.test(t); });
      [0.25, 0.5, 0.8].map((f) => cand[Math.floor(cand.length * f)]).filter((i, k, a) => i != null && a.indexOf(i) === k).forEach((i) => {
        const right = AC.noComment(lines[i]).trim(), wrong = near0(right, cand.filter((j) => j !== i).map((j) => AC.noComment(lines[j]).trim()), 3);
        if (wrong.length === 3) L.qs.push(mcq(`drill:${n.ref.key}:${i}`, n.title, "Which line fills the gap?", right, wrong, "```py\n" + code + "\n```", { eyebrow: "Rebuild the template", mono: true, code: lines.map((l, j) => j === i ? l.match(/^\s*/)[0] + "▁▁▁▁▁▁▁▁" : AC.noComment(l)).join("\n") }));
      });
      notes.filter((x) => x[0] && x[1].length > 12).slice(0, 2).forEach((x, i) => { const others = notes.filter((y) => y[0] && y !== x).map((y) => y[0]).concat(cand.map((j) => AC.noComment(lines[j]).trim())); L.qs.push(mcq(`drill:${n.ref.key}:n${i}`, n.title, `Which line does this? <div class="note small mt-12">${AC.inline(x[1])}</div>`, AC.noComment(x[0]).trim() || x[0], others, x[1], { eyebrow: "Explain the line", mono: true })); });
      if (pm) L.qs.push(mcq(`drill:${n.ref.key}:cost`, n.title, `What does this template cost?`, pm.cost, DSA.PATTERN_MAP.map((x) => x.cost), pm.idea, { eyebrow: "Cost" }));
    } else L = n.ref.make();
    L.qs = L.qs.filter((q) => q && q.options.length >= 3 && q.ok >= 0);
    return (lessonCache[n.id] = L);
  }
  function playReader(host, n, back) {
    const L = lessonOf(n), plan = [];
    L.screens.forEach((sc, i) => { plan.push({ sc }); L.qs.filter((q) => q.after === i).forEach((q) => plan.push({ q })); });
    L.qs.filter((q) => q.after == null || q.after >= L.screens.length).forEach((q) => plan.push({ q }));
    let at = 0, mistakes = 0;
    const chrome = () => ({ progress: at / plan.length, count: `${at + 1}/${plan.length}`, onExit: back });
    const done = () => {
      if (n.type === "custom" || n.type === "drill") { const st = S(); st.doneMisc = st.doneMisc || {}; const first = !st.doneMisc[n.id]; st.doneMisc[n.id] = true; const r = finish(host, Object.assign({}, n, { key: n.id }), mistakes, "misc", back); return r; }
      finish(host, n, mistakes, KIND[n.type], back);
    };
    const go = () => {
      if (at >= plan.length) return done();
      const cur = plan[at];
      if (cur.q) return ask(host, cur.q, chrome(), (r) => { if (!r) mistakes++; at++; go(); });
      AC.UI.frame(host, Object.assign(chrome(), {
        body: `<div class="eyebrow">${AC.esc(cur.sc.eyebrow || "")}</div><div class="title">${AC.inline(cur.sc.title)}</div><div class="study-body">${cur.sc.html}</div>`,
        foot: `<div class="foot-row"><button class="btn" id="c-back" ${at ? "" : "disabled"} aria-label="Previous">${AC.ico("back", 20)}</button><button class="btn primary grow" id="c-next">Continue</button></div>`
      }));
      AC.Trace.attach(host.querySelector(".study-body"));
      if (at === 0 && n.type === "topic") {
        const norm = (x) => String(x).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(), tt = norm(n.ref.title);
        const rel = nodesOf((x) => x.type === "chapter").filter((x) => { const ct = norm(x.ref.title); return x.ref.id === n.ref.id || ct === tt || ct.includes(tt) || tt.includes(ct); }).slice(0, 3);
        if (rel.length) { const box = document.createElement("div"); box.className = "stack mt-12";
          box.innerHTML = `<div class="sec-label">See it move</div>${rel.map((x, i) => `<button class="card track row" data-rel="${i}"><span class="ico-tile">${AC.ico("play", 18)}</span><span class="grow"><span class="item-title">${AC.esc(x.ref.title)}</span><span class="small faint" style="display:block">Animated, ${x.ref.steps.length} steps</span></span>${AC.ico("chev", 16)}</button>`).join("")}`;
          host.querySelector(".study-body").after(box);
          box.querySelectorAll("[data-rel]").forEach((b) => (b.onclick = () => { AC.Audio.click(); playChapter(host, rel[+b.dataset.rel], go); })); }
      }
      host.querySelector("#c-next").onclick = () => { AC.Audio.click(); at++; go(); };
      host.querySelector("#c-back").onclick = () => { AC.Audio.click(); do { at--; } while (at > 0 && !plan[at].sc); go(); };
    };
    go();
  }

  /* ---------- practice set: every problem of the world's patterns, easiest first ---------- */
  const DIFFS = ["Easy", "Medium", "Hard"];
  let pDiff = "Easy";
  function practice(host, w) {
    const back = () => { AC.UI.leave(); renderLearn(host); };
    const all = w.practice.slice().sort((a, b) => DIFFS.indexOf(a.diff) - DIFFS.indexOf(b.diff) || (b.core - a.core) || (b.freq || 0) - (a.freq || 0));
    const solved = (p) => !!S().doneProblems[p.id];
    const draw = () => {
      const list = all.filter((p) => p.diff === pDiff);
      const pats = uniq(list.map((p) => p.pattern));
      AC.UI.frame(host, { onExit: back, progress: all.filter(solved).length / Math.max(1, all.length), count: `${all.filter(solved).length}/${all.length}`, body: `<div class="eyebrow">${AC.esc(w.title)} · practice set</div><div class="title">${all.length} problems, each run against its real tests</div>
        <div class="seg">${DIFFS.map((d) => `<button class="${d === pDiff ? "active" : ""}" data-d="${d}">${d} <span class="num faint">${all.filter((p) => p.diff === d && solved(p)).length}/${all.filter((p) => p.diff === d).length}</span></button>`).join("")}</div>
        ${pats.map((pt) => `<div class="sec-label">${AC.esc(pt)}</div><div class="stack">${list.filter((p) => p.pattern === pt).map((p) => `<button class="item ${solved(p) ? "done" : ""}" data-pid="${AC.esc(p.id)}"><span class="node">${AC.ico(solved(p) ? "check" : "code", 16)}</span><span class="grow"><span class="item-title">${AC.esc(p.title)}</span><span class="item-sub">${p.core ? "Core · " : ""}${(p.co || []).slice(0, 3).map(AC.esc).join(", ") || "Practice"}${p.freq ? ` · asked often` : ""}</span></span>${solved(p) ? starStr((S().stars || {})["solve:" + p.id] || 1) : ""}</button>`).join("")}</div>`).join("") || `<div class="muted">No ${pDiff.toLowerCase()} problems in this world.</div>`}`, foot: "" });
      host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { AC.Audio.click(); pDiff = b.dataset.d; draw(); }));
      host.querySelectorAll("[data-pid]").forEach((b) => (b.onclick = () => { AC.Audio.click(); playSolve(host, solveNode(all.find((p) => p.id === b.dataset.pid)), draw); }));
    };
    draw();
  }

  /* ---------- a plain run of questions, used by the Review drills and the Duel ---------- */
  function quizRun(host, title, qs, back, xpEach) {
    let at = 0, hits = 0;
    if (!qs.length) { AC.toast("Nothing to ask yet"); return back(); }
    const go = () => {
      if (at >= qs.length) { const xp = hits * (xpEach || 6); AC.State.addRewards({ xp }); S().daily.reviews += 1; AC.State.save(); AC.Audio.victory(); return AC.UI.celebrate(host, { title: title + " done", sub: `${hits} of ${qs.length} correct${hits < qs.length ? " · missed ones are in Review" : ""}`, rewards: [{ label: "XP earned", value: "+" + xp }], onDone: back }); }
      ask(host, qs[at], { progress: at / qs.length, count: `${at + 1}/${qs.length}`, onExit: back }, (r) => { if (r) { hits++; if (qs[at].onRight) qs[at].onRight(); } at++; go(); });
    };
    go();
  }
  const trackPool = {};
  const poolOf = (tid) => trackPool[tid] || (trackPool[tid] = (tid === "all" ? TRACKS : TRACKS.filter((t) => t.id === tid)).flatMap((t) => t.worlds.flatMap((w) => worldPool(w).map((q) => Object.assign(q, { world: w.title })))).filter((q) => q.options && q.options.length >= 3));
  const nodesOf = (pred) => TRACKS.flatMap((t) => t.worlds.flatMap((w) => w.nodes.filter(pred)));
  const DRILLS = [
    { id: "cost", name: "Costs by heart", sub: "Python operations, structures, sorts", ico: "bolt", qs: () => nodesOf((n) => n.world.id === "iv/Costs by heart").flatMap((n) => lessonOf(n).qs) },
    { id: "pick", name: "Pick the pattern", sub: "Input, goal and size to approach", ico: "target", qs: () => nodesOf((n) => n.world.id === "iv/Pick the pattern").flatMap((n) => lessonOf(n).qs) },
    { id: "tpl", name: "Rebuild the templates", sub: "Missing lines in the 43 code templates", ico: "code", qs: () => nodesOf((n) => n.type === "drill").flatMap((n) => lessonOf(n).qs) },
    { id: "def", name: "Name the concept", sub: "Definitions from the 144 topic pages", ico: "topics", qs: () => nodesOf((n) => n.type === "topic").flatMap((n) => lessonOf(n).qs.filter((q) => q.eyebrow === "Name it" || q.eyebrow === "From the table")) },
    { id: "trace", name: "Read the code", sub: "Find the line, predict the value", ico: "play", qs: () => nodesOf((n) => n.type === "chapter").flatMap((n) => chapterPool(n.ref).filter((q) => /code|Predict/i.test(q.eyebrow || ""))) },
    { id: "iv", name: "Interview method", sub: "UMPIRE, phases, design steps, story themes", ico: "mic", qs: () => nodesOf((n) => n.type === "custom" && !/Costs|Pick/.test(n.world.id)).flatMap((n) => lessonOf(n).qs) }
  ];
  const drillCache = {};
  const drillQs = (id) => drillCache[id] || (drillCache[id] = DRILLS.find((d) => d.id === id).qs().filter((q) => q.options && q.options.length >= 3));

  /* ---------- launch + map ---------- */
  function launch(host, n) {
    const back = () => { AC.UI.leave(); renderLearn(host); };
    AC.Audio.click();
    if (n.type === "chapter") return playChapter(host, n, back);
    if (n.type === "why") return playWhy(host, n, back);
    if (n.type === "solve") return playSolve(host, n, back);
    if (n.type === "boss") return playBoss(host, n, back);
    if (n.type === "lesson" || n.type === "topic" || n.type === "drill" || n.type === "custom") return playReader(host, n, back);
    if (n.type === "pattern") return AC.Campaign.launchPatternQuest(host, n.ref);
    if (n.type === "sql") return AC.Sql.play(host, n.ref, back);
  }

  const findNode = (id) => nodesOf((n) => n.id === id)[0];
  /* Open any node from outside the map (Library, labs) and return to the caller afterwards. */
  function open(host, id, back0) {
    const n = typeof id === "string" ? findNode(id) : id; if (!n) return false;
    const back = () => { AC.UI.leave(); back0(); };
    AC.Audio.click();
    if (n.type === "chapter") playChapter(host, n, back);
    else if (n.type === "why") playWhy(host, n, back);
    else if (n.type === "solve") playSolve(host, n, back);
    else if (n.type === "sql") AC.Sql.play(host, n.ref, back);
    else if (n.type === "pattern") {
      const orig = AC.Campaign.renderLearn;
      AC.Campaign.renderLearn = () => { AC.Campaign.renderLearn = orig; back(); };
      n.type === "pattern" ? AC.Campaign.launchPatternQuest(host, n.ref) : AC.Campaign.launchSqlQuest(host, n.ref);
    } else playReader(host, n, back);
    return true;
  }

  const ICON = { chapter: "play", lesson: "learn", solve: "code", pattern: "target", sql: "sql", why: "why", boss: "shield", topic: "topics", drill: "code", custom: "learn" };
  let trackId = null, openWorld = null;
  const starStr = (k) => `<span class="stars">${"★".repeat(k)}<i>${"★".repeat(3 - k)}</i></span>`;

  function renderLearn(host) {
    const st = S();
    trackId = trackId || st.track || "py";
    const track = TRACKS.find((t) => t.id === trackId) || TRACKS[0];
    const nx = nextNode(track);
    if (!openWorld || openWorld.track !== track) openWorld = nx ? nx.world : track.worlds[0];
    const total = track.worlds.reduce((a, w) => a + w.nodes.length + 1, 0), done = track.worlds.reduce((a, w) => a + worldDone(w) + (isDone(w.boss) ? 1 : 0), 0);
    host.innerHTML = `<div class="screen-pad">
      ${nx ? `<div class="next-card">
        <img src="game/img/guide.svg" alt="" width="56" height="56">
        <div class="grow">
          <div class="eyebrow">Up next · ${AC.esc(nx.world.title)}</div>
          <div class="item-title mt-4">${AC.esc(nx.title)}</div>
          <div class="small muted">${AC.esc(nx.sub)}</div>
          <button class="btn primary block mt-12" id="next-go">${done ? "Continue" : "Start"}</button>
        </div>
      </div>` : `<div class="next-card"><img src="game/img/guide.svg" alt="" width="56" height="56"><div class="grow"><div class="item-title">${AC.esc(track.name)} track complete</div><div class="small muted">Replay any node for 3 stars, or pick another track.</div></div></div>`}
      ${Object.keys(st.stars || {}).length ? `<button class="item" id="mix-go"><span class="node">${AC.ico("review", 16)}</span><span class="grow"><span class="item-title">Daily mix</span><span class="item-sub">${st.daily.claimed.mix ? "Done today · play again" : "8 questions from what you have finished · +40 XP"}</span></span>${st.daily.claimed.mix ? AC.ico("check", 16) : ""}</button>` : ""}
      <div class="seg">${TRACKS.map((t) => `<button class="${t === track ? "active" : ""}" data-track="${t.id}">${AC.esc(t.name)}</button>`).join("")}</div>
      <div class="row between small muted"><span>${track.worlds.length} worlds</span><span class="num">${done}/${total} done</span></div>
      ${track.worlds.map((w) => {
        const open = worldOpen(w), d = worldDone(w), beaten = isDone(w.boss), exp = w === openWorld;
        return `<section class="world ${open ? "" : "locked"} ${exp ? "open" : ""}">
          <button class="world-head" data-world="${AC.esc(w.id)}">
            <span class="node ${beaten ? "ok" : ""}">${beaten ? AC.ico("check", 16) : open ? w.idx + 1 : AC.ico("lock", 16)}</span>
            <span class="grow"><span class="item-title">${AC.esc(w.title)}</span><span class="item-sub">${open ? `${d}/${w.nodes.length} lessons${beaten ? " · boss beaten" : ""}` : `Beat the ${AC.esc(w.track.worlds[w.idx - 1].title)} boss to unlock`}</span></span>
            <span class="bar mini"><i style="width:${Math.round(d / Math.max(1, w.nodes.length) * 100)}%"></i></span>
          </button>
          ${exp ? `<div class="stack">${w.nodes.concat(w.boss).map((n, i) => {
            const isBoss = n.type === "boss", ok = isBoss ? open : nodeOpen(n, i), dn = isDone(n);
            const secN = isBoss ? 0 : w.nodes.filter((x) => x.sec === n.sec).length;
            const label = isBoss ? (w.practice && w.practice.length ? `<div class="sec-label">Practice</div><button class="item" data-practice="1"><span class="node">${AC.ico("code", 16)}</span><span class="grow"><span class="item-title">Practice set</span><span class="item-sub">${w.practice.filter((x) => st.doneProblems[x.id]).length}/${w.practice.length} solved · Easy, Medium, Hard · real tests</span></span><span class="chev">${AC.ico("chev", 16)}</span></button>` : "") + `<div class="sec-label">World exam</div>` : (i === 0 || w.nodes[i - 1].sec !== n.sec) ? `<div class="sec-label">${n.sec} <span class="num faint">${w.nodes.filter((x) => x.sec === n.sec && isDone(x)).length}/${secN}</span></div>` : "";
            return `${label}<button class="item ${dn ? "done" : ""} ${nx === n ? "current" : ""} ${isBoss ? "boss-item" : ""}" data-node="${AC.esc(n.id)}" ${ok ? "" : "disabled"}>
              <span class="node">${ok ? AC.ico(ICON[n.type], 16) : AC.ico("lock", 16)}</span>
              <span class="grow"><span class="item-title">${AC.esc(n.title)}</span><span class="item-sub">${AC.esc(isBoss && !dn && d < w.nodes.length ? "Take it now to skip ahead" : n.sub)}</span></span>
              ${dn ? starStr(stars(n)) : ""}
            </button>`; }).join("")}</div>` : ""}
        </section>`; }).join("")}
    </div>`;
    const mix = host.querySelector("#mix-go"); if (mix) mix.onclick = () => { AC.Audio.click(); dailyMix(host, () => { AC.UI.leave(); renderLearn(host); }); };
    const go = host.querySelector("#next-go"); if (go) go.onclick = () => launch(host, nx);
    host.querySelectorAll("[data-track]").forEach((b) => (b.onclick = () => { AC.Audio.click(); trackId = b.dataset.track; st.track = trackId; AC.State.save(); openWorld = null; renderLearn(host); }));
    host.querySelectorAll("[data-world]").forEach((b) => (b.onclick = () => { const w = track.worlds.find((x) => x.id === b.dataset.world); if (!worldOpen(w)) return AC.toast(`Beat the ${w.track.worlds[w.idx - 1].title} boss first`); AC.Audio.click(); openWorld = openWorld === w ? { track } : w; renderLearn(host); }));
    const pr = host.querySelector("[data-practice]"); if (pr) pr.onclick = () => { AC.Audio.click(); practice(host, openWorld); };
    host.querySelectorAll("[data-node]").forEach((b) => (b.onclick = () => { const n = openWorld.nodes.concat(openWorld.boss).find((x) => x.id === b.dataset.node); launch(host, n); }));
    const cur = host.querySelector(".world.open"); if (cur && openWorld.idx > 0) cur.scrollIntoView({ block: "start" });
  }

  AC.World = { TRACKS, open, findNode, playSolve, quizRun, poolOf, DRILLS, drillQs, ask, isDoneNode: isDone, worldDone, worldOpen, solveNode, topicNode, setTrack: (id, w) => { trackId = id; openWorld = w || null; }, lessonOf, playReader, practice, starStr, dailyMix, renderLearn, launch, nextNode, isDone, worldPool, chapterPlan, playSolve, stats: () => ({ worlds: TRACKS.reduce((a, t) => a + t.worlds.length, 0), nodes: TRACKS.reduce((a, t) => a + t.worlds.reduce((b, w) => b + w.nodes.length + 1, 0), 0) }) };
  AC.Campaign.renderLearn = renderLearn;
})();
