/* Algo Clash v2: Learning-First Progression State, Weak-Spot Queue & Mastery Economy */
(function () {
  const AC = (window.AC = window.AC || {});
  const DSA = window.DSA || {};
  const STORE_KEY = "algoclash:v2";
  const DESK_KEY = "unfreeze:v2";

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function defaultState() {
    return {
      name: "Learner",
      level: 1,
      xp: 0,
      totalXp: 0,
      gems: 25,
      streak: 1,
      lastDay: todayKey(),
      comboBest: 0,
      bossFloor: 1,
      bestBossFloor: 1,
      duelWins: 0,
      daily: { day: todayKey(), lessons: 0, problems: 0, reviews: 0, duels: 0, claimed: {} },
      chests: [],
      weakSpots: [], // [{ id, kind, title, prompt, answer, why, options }]
      doneLessons: {},
      donePatterns: {},
      doneTopics: {},
      doneMisc: {},
      doneProblems: {},
      doneGuide: {},
      doneWhy: {},
      doneSql: {},
      doneLabs: {},
      doneStories: {},
      doneCards: {},
      bosses: {},
      stars: {},
      freezes: 0,
      league: null
    };
  }

  function load() {
    let s = defaultState();
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (raw && typeof raw === "object") s = Object.assign(s, raw);
    } catch (_) {}
    if (s.lastDay !== todayKey()) {
      const prev = new Date(s.lastDay + "T00:00:00");
      const now = new Date(todayKey() + "T00:00:00");
      const diff = Math.round((now - prev) / 86400000);
      if (diff === 2 && s.freezes > 0) { s.freezes -= 1; s.frozeOn = todayKey(); s.streak = (s.streak || 1) + 1; }
      else s.streak = diff === 1 ? (s.streak || 1) + 1 : 1;
      s.lastDay = todayKey();
    }
    if (!s.daily || s.daily.day !== todayKey()) {
      s.daily = { day: todayKey(), lessons: 0, problems: 0, reviews: 0, duels: 0, claimed: {} };
    }
    if (!Array.isArray(s.weakSpots)) s.weakSpots = [];
    if (!Array.isArray(s.chests)) s.chests = [];
    syncFromDesk(s);
    return s;
  }

  function syncFromDesk(s) {
    try {
      const desk = JSON.parse(localStorage.getItem(DESK_KEY) || "null");
      if (!desk) return;
      if (desk.done) Object.keys(desk.done).forEach((k) => { if (desk.done[k]) s.doneProblems[k] = true; });
      if (desk.lessons) Object.keys(desk.lessons).forEach((k) => { if (desk.lessons[k]) s.doneLessons[k] = true; });
      if (desk.topics) Object.keys(desk.topics).forEach((k) => { if (desk.topics[k]) s.doneTopics[k] = true; });
      if (desk.guide) Object.keys(desk.guide).forEach((k) => { if (desk.guide[k]) s.doneGuide[k] = true; });
      if (desk.why) Object.keys(desk.why).forEach((k) => { if (desk.why[k]) s.doneWhy[k] = true; });
      if (desk.sql) Object.keys(desk.sql).forEach((k) => { if (desk.sql[k]) s.doneSql[k] = true; });
    } catch (_) {}
  }

  function syncToDesk(type, id) {
    try {
      const desk = JSON.parse(localStorage.getItem(DESK_KEY) || "{}");
      const map = { problem: "done", lesson: "lessons", topic: "topics", guide: "guide", why: "why", sql: "sql" };
      const bucket = map[type];
      if (!bucket) return;
      desk[bucket] = desk[bucket] || {};
      desk[bucket][id] = true;
      localStorage.setItem(DESK_KEY, JSON.stringify(desk));
    } catch (_) {}
  }

  let state = load();

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {}
    if (AC.updateHud) AC.updateHud();
  }

  function xpForLevel(lv) {
    return Math.round(150 * Math.pow(1.25, lv - 1));
  }

  const dayPlus = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const SKILLS = ["Recall", "Code", "Cost", "Reasoning"];
  const skillOf = (e) => /code|line|template|query|sql/i.test(e || "") ? "Code" : /cost|space|estimate|budget|stab/i.test(e || "") ? "Cost" : /why|predict|approach|technique|pattern|order|room|boss|theme|system/i.test(e || "") ? "Reasoning" : "Recall";
  function today() { state.days = state.days || {}; return state.days[todayKey()] || (state.days[todayKey()] = { xp: 0, right: 0, total: 0 }); }
  function answer(eyebrow, right) {
    const d = today(); d.total += 1; if (right) d.right += 1;
    state.skills = state.skills || {}; const k = skillOf(eyebrow), sk = state.skills[k] || (state.skills[k] = [0, 0]);
    sk[1] += 1; if (right) sk[0] += 1;
    state.run = right ? (state.run || 0) + 1 : 0; state.comboBest = Math.max(state.comboBest || 0, state.run);
    save();
  }
  /* Review schedule: a missed question returns today, then after 1, 3 and 7 days; four right answers in a row retire it. */
  const GAPS = [1, 3, 7];
  const dueSpots = () => state.weakSpots.filter((w) => !w.due || w.due <= todayKey());

  function addRewards({ xp = 0, gems = 0 }) {
    today().xp += xp;
    state.xp += xp;
    state.totalXp += xp;
    state.gems += gems;
    let leveledUp = false;
    while (state.xp >= xpForLevel(state.level)) {
      state.xp -= xpForLevel(state.level);
      state.level += 1;
      state.gems += 10;
      leveledUp = true;
    }
    save();
    return leveledUp;
  }

  function markStudyDone(kind, id) {
    const map = {
      lesson: "doneLessons",
      pattern: "donePatterns",
      topic: "doneTopics",
      problem: "doneProblems",
      guide: "doneGuide",
      why: "doneWhy",
      sql: "doneSql",
      lab: "doneLabs",
      story: "doneStories",
      card: "doneCards",
      misc: "doneMisc"
    };
    const bucket = map[kind];
    const firstTime = bucket ? !state[bucket][id] : true;
    if (bucket) state[bucket][id] = true;
    syncToDesk(kind, id);

    if (kind === "lesson" || kind === "pattern") state.daily.lessons += 1;
    else if (kind === "problem" || kind === "sql" || kind === "lab") state.daily.problems += 1;
    else state.daily.reviews += 1;

    const baseXp = { lesson: 80, pattern: 120, problem: 100, sql: 70, lab: 110, why: 55, topic: 50, guide: 50, story: 60, card: 20 }[kind] || 40;
    const xp = firstTime ? baseXp : Math.round(baseXp * 0.35);
    const gems = firstTime && (kind === "pattern" || kind === "problem" || kind === "lab") ? 3 : (firstTime ? 1 : 0);

    // Award a Mastery Chest every 3 unique completions
    const totalDone = masterySummary().done;
    if (firstTime && totalDone > 0 && totalDone % 3 === 0 && state.chests.length < 4) {
      state.chests.push({ type: totalDone % 9 === 0 ? "epic" : "study", label: totalDone % 9 === 0 ? "Mastery Vault" : "Study Chest" });
    }

    const leveledUp = addRewards({ xp, gems });
    return { xp, gems, firstTime, leveledUp };
  }

  function recordMistake(item) {
    if (!item || !item.id) return;
    const old = state.weakSpots.find((w) => w.id === item.id);
    if (old) { old.box = 0; old.due = todayKey(); old.misses = (old.misses || 1) + 1; }
    else {
      state.weakSpots.unshift(Object.assign({ box: 0, due: todayKey(), misses: 1 }, item));
      if (state.weakSpots.length > 150) state.weakSpots.pop();
    }
    save();
  }

  function clearWeakSpot(id) {
    const w = state.weakSpots.find((x) => x.id === id);
    if (!w) return;
    w.box = (w.box || 0) + 1;
    if (w.box > GAPS.length) { state.weakSpots = state.weakSpots.filter((x) => x !== w); state.retired = (state.retired || 0) + 1; }
    else w.due = dayPlus(GAPS[w.box - 1]);
    state.daily.reviews += 1;
    addRewards({ xp: 45, gems: w.box > GAPS.length ? 2 : 0 });
  }

  function openChest(idx) {
    const ch = state.chests[idx];
    if (!ch) return null;
    state.chests.splice(idx, 1);
    const isEpic = ch.type === "epic";
    const xp = isEpic ? 180 : 90;
    const gems = isEpic ? 12 : 5;
    addRewards({ xp, gems });
    return { label: ch.label, xp, gems };
  }

  function getTemplate(tplKey) {
    return (DSA.T && DSA.T[tplKey]) || (DSA.EXTRA_T && DSA.EXTRA_T[tplKey]) || null;
  }

  function masterySummary() {
    const counts = {
      lessons: { done: Object.keys(state.doneLessons).length, total: (DSA.LESSONS || []).length || 27 },
      patterns: { done: Object.keys(state.donePatterns).length, total: (DSA.PATTERN_MAP || []).length || 18 },
      problems: { done: Object.keys(state.doneProblems).length, total: (DSA.PROBLEMS || []).length || 935 },
      sql: { done: Object.keys(state.doneSql).length, total: (DSA.SQL_EX || []).length || 51 },
      why: { done: Object.keys(state.doneWhy).length, total: (DSA.WHY || []).length || 62 },
      topics: { done: Object.keys(state.doneTopics).length, total: (DSA.TOPICS || []).length || 144 },
      guide: { done: Object.keys(state.doneGuide).length, total: (DSA.GUIDE || []).length || 256 },
      labs: { done: Object.keys(state.doneLabs).length, total: ((DSA.LAB || []).length + (DSA.SD_PROMPTS || []).length) || 16 },
      stories: { done: Object.keys(state.doneStories).length, total: (DSA.BQ || []).length || 32 }
    };
    const done = Object.values(counts).reduce((a, b) => a + b.done, 0);
    const total = Object.values(counts).reduce((a, b) => a + b.total, 0);
    return { counts, done, total };
  }

  function getNextQuest() {
    const lessons = DSA.LESSONS || [];
    const nextLesson = lessons.find((l) => !state.doneLessons[l.id]);
    if (nextLesson && Object.keys(state.doneLessons).length < 5) {
      return { kind: "lesson", item: nextLesson, chapter: "Foundations", subtitle: `${nextLesson.unit} · ${nextLesson.min || 8} min` };
    }
    const patterns = DSA.PATTERN_MAP || [];
    const nextPat = patterns.find((p) => !state.donePatterns[p.id]);
    if (nextPat) {
      return { kind: "pattern", item: nextPat, chapter: "Pattern Realm", subtitle: `${nextPat.cost} · Interactive Code Builder` };
    }
    if (nextLesson) {
      return { kind: "lesson", item: nextLesson, chapter: "Foundations", subtitle: `${nextLesson.unit} · ${nextLesson.min || 8} min` };
    }
    const sql = (DSA.SQL_EX || []).find((q) => !state.doneSql[q.id]);
    if (sql) return { kind: "sql", item: sql, chapter: "SQL Foundry", subtitle: `${sql.group} · Tap-to-Build Query` };
    return { kind: "pattern", item: patterns[0], chapter: "Pattern Mastery", subtitle: "Replay & sharpen speed" };
  }

  /* Weekly league: your XP this week against nine simulated rivals whose pace is fixed by a per-week seed. */
  const RIVALS = ["Asha", "Milo", "Kenji", "Lena", "Tariq", "Noor", "Ivo", "Priya", "Sam"];
  function league() {
    const now = new Date(), mon = new Date(now); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
    const week = mon.toISOString().slice(0, 10);
    if (!state.league || state.league.week !== week) { state.league = { week, base: state.totalXp, seed: Math.floor(Math.random() * 1e6) }; save(); }
    const frac = Math.min(1, (now - mon) / (7 * 86400000));
    let x = state.league.seed;
    const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
    const rows = RIVALS.map((name) => ({ name, xp: Math.round((250 + rnd() * 1500) * Math.pow(frac, 0.8 + rnd() * 0.5) / 10) * 10 }));
    rows.push({ name: state.name || "You", xp: state.totalXp - state.league.base, me: true });
    rows.sort((a, b) => b.xp - a.xp);
    return { rows, rank: rows.findIndex((r) => r.me) + 1, daysLeft: Math.max(1, Math.ceil((1 - frac) * 7)) };
  }
  function buyFreeze() {
    if (state.gems < 30 || state.freezes >= 2) return false;
    state.gems -= 30; state.freezes += 1; save(); return true;
  }

  AC.State = {
    answer, dueSpots, SKILLS, todayKey, dayPlus,
    league,
    buyFreeze,
    get: () => state,
    save,
    xpForLevel,
    addRewards,
    markStudyDone,
    recordMistake,
    clearWeakSpot,
    openChest,
    getTemplate,
    masterySummary,
    getNextQuest
  };
})();
