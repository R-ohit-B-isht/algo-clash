/* Algo Clash: State, Economy, 18 DSA Pattern Cards, Chests, Arenas, Quests, and unfreeze:v2 Sync */
(function () {
  const AC = (window.AC = window.AC || {});
  const DSA = window.DSA || {};

  const ARENAS = [
    { id: 1, name: "Array Meadows", min: 0, icon: "tree", enemyLv: 1 },
    { id: 2, name: "Pointer Bridge", min: 150, icon: "bow", enemyLv: 2 },
    { id: 3, name: "Stack Citadel", min: 350, icon: "village", enemyLv: 3 },
    { id: 4, name: "Binary Spire", min: 600, icon: "bolt", enemyLv: 4 },
    { id: 5, name: "Tree Sanctuary", min: 900, icon: "tree", enemyLv: 5 },
    { id: 6, name: "Heap Volcano", min: 1250, icon: "meteor", enemyLv: 6 },
    { id: 7, name: "Graph Skyport", min: 1650, icon: "dragon", enemyLv: 7 },
    { id: 8, name: "DP Sanctum", min: 2100, icon: "phoenix", enemyLv: 8 },
    { id: 9, name: "System Fortress", min: 2600, icon: "shield", enemyLv: 9 },
    { id: 10, name: "Infinity Legend", min: 3200, icon: "crown", enemyLv: 10 }
  ];

  // Data-driven CardSpec registry inspired by kusum-bhattarai/Clash-Royale-Clone (MIT)
  // 1-to-1 mapping with all 18 patterns in DSA.PATTERN_MAP
  const CARDS = [
    { id: "hash-knight", pattern: "Arrays & Hashing", name: "Hash Knight", icon: "battle", tag: "HK", rarity: "common", cost: 3, role: "melee", hp: 520, dps: 78, range: 26, speed: 46, count: 1, splash: 0, color: "#38bdf8", special: "O(1) Lookup Shield" },
    { id: "twin-archers", pattern: "Two Pointers", name: "Twin Archers", icon: "bow", tag: "2P", rarity: "common", cost: 3, role: "ranged", hp: 210, dps: 56, range: 115, speed: 48, count: 2, splash: 0, color: "#60a5fa", special: "Converging Volley" },
    { id: "sliding-cannon", pattern: "Sliding Window", name: "Window Mortar", icon: "cannon", tag: "SW", rarity: "rare", cost: 4, role: "ranged", hp: 360, dps: 82, range: 125, speed: 34, count: 1, splash: 38, color: "#f97316", special: "Expanding AOE" },
    { id: "stack-golem", pattern: "Stack", name: "Stack Golem", icon: "golem", tag: "ST", rarity: "rare", cost: 5, role: "tank", hp: 1150, dps: 88, range: 28, speed: 30, count: 1, splash: 0, color: "#94a3b8", buildingsOnly: true, special: "LIFO Siege Tank" },
    { id: "binary-sniper", pattern: "Binary Search", name: "Binary Sniper", icon: "target", tag: "BS", rarity: "rare", cost: 3, role: "ranged", hp: 250, dps: 108, range: 155, speed: 44, count: 1, splash: 0, color: "#22d3ee", special: "O(log n) Crit Shot" },
    { id: "linked-swarm", pattern: "Linked List", name: "Node Swarm", icon: "chain", tag: "LL", rarity: "common", cost: 2, role: "swarm", hp: 115, dps: 42, range: 22, speed: 68, count: 4, splash: 0, color: "#a3e635", special: "4-Unit Fast Chain" },
    { id: "tree-ent", pattern: "Trees", name: "Binary Ent", icon: "tree", tag: "TR", rarity: "rare", cost: 4, role: "melee", hp: 780, dps: 76, range: 30, speed: 38, count: 1, splash: 24, color: "#4ade80", special: "Balanced Cleave" },
    { id: "trie-wizard", pattern: "Tries", name: "Trie Wizard", icon: "wizard", tag: "TW", rarity: "epic", cost: 4, role: "ranged", hp: 310, dps: 96, range: 120, speed: 44, count: 1, splash: 42, color: "#c084fc", special: "Prefix Fireball" },
    { id: "heap-valkyrie", pattern: "Heap / Priority Queue", name: "Heap Valkyrie", icon: "axe", tag: "HP", rarity: "rare", cost: 4, role: "melee", hp: 690, dps: 92, range: 30, speed: 48, count: 1, splash: 42, color: "#fb923c", special: "Top-K Whirlwind" },
    { id: "backtrack-ninja", pattern: "Backtracking", name: "DFS Assassin", icon: "ninja", tag: "BT", rarity: "epic", cost: 3, role: "melee", hp: 300, dps: 128, range: 26, speed: 74, count: 2, splash: 0, color: "#e879f9", special: "Branching Ambush" },
    { id: "graph-dragon", pattern: "Graphs", name: "Graph Dragon", icon: "dragon", tag: "GR", rarity: "epic", cost: 5, role: "flying", hp: 640, dps: 98, range: 95, speed: 50, count: 1, splash: 36, color: "#34d399", special: "Flying BFS Breath" },
    { id: "dijkstra-titan", pattern: "Advanced Graphs", name: "Dijkstra Titan", icon: "bolt", tag: "DJ", rarity: "legendary", cost: 6, role: "tank", hp: 1380, dps: 142, range: 34, speed: 38, count: 1, splash: 34, color: "#fde047", special: "Shortest-Path Smash" },
    { id: "dp-phoenix", pattern: "1-D DP", name: "DP Phoenix", icon: "phoenix", tag: "DP", rarity: "legendary", cost: 5, role: "flying", hp: 560, dps: 124, range: 100, speed: 54, count: 1, splash: 38, color: "#fb7185", special: "Memoized Rebirth" },
    { id: "matrix-hydra", pattern: "2-D DP", name: "Matrix Hydra", icon: "hydra", tag: "2D", rarity: "legendary", cost: 6, role: "ranged", hp: 820, dps: 132, range: 115, speed: 36, count: 1, splash: 48, color: "#818cf8", special: "Grid Barrage" },
    { id: "greedy-goblin", pattern: "Greedy", name: "Greedy Raiders", icon: "gold", tag: "GD", rarity: "common", cost: 2, role: "swarm", hp: 145, dps: 62, range: 22, speed: 76, count: 3, splash: 0, color: "#facc15", special: "Optimal Rush" },
    { id: "interval-frost", pattern: "Intervals", name: "Interval Frost", icon: "frost", tag: "IF", rarity: "epic", cost: 3, role: "spell", hp: 0, dps: 165, range: 74, speed: 0, count: 1, splash: 74, color: "#38bdf8", special: "Merge & Freeze AOE" },
    { id: "bit-zap", pattern: "Bit Manipulation", name: "Bitwise Zap", icon: "bolt", tag: "BZ", rarity: "common", cost: 2, role: "spell", hp: 0, dps: 145, range: 64, speed: 0, count: 1, splash: 64, color: "#67e8f9", special: "Instant XOR Strike" },
    { id: "math-meteor", pattern: "Math & Geometry", name: "Math Meteor", icon: "meteor", tag: "MM", rarity: "epic", cost: 4, role: "spell", hp: 0, dps: 310, range: 82, speed: 0, count: 1, splash: 82, color: "#fb923c", special: "Massive Area Blast" }
  ];

  const BUILDINGS = [
    { id: "townhall", name: "Algo Citadel (Town Hall)", icon: "village", module: "plan", desc: "Core fortress. Raises King Tower HP & unlocks higher arenas. View 12-Week Study Plan & Daily Quests.", baseGold: 120, baseElixir: 60 },
    { id: "barracks", name: "Academy Barracks", icon: "battle", module: "lessons", desc: "Train fundamentals across all 27 Python & DSA Foundations lessons.", baseGold: 80, baseElixir: 40 },
    { id: "library", name: "Grand Library", icon: "codex", module: "topics", desc: "144 Topic Library pages + 256 Visual Course Guide chapters.", baseGold: 100, baseElixir: 60 },
    { id: "oracle", name: "Oracle Spire", icon: "wizard", module: "why", desc: "62 Why Ladders, 18 Patterns, Clue Finder & Big-O Reference.", baseGold: 90, baseElixir: 70 },
    { id: "foundry", name: "SQL Foundry", icon: "sql", module: "sql", desc: "51 live SQLite challenges. Forges pure Elixir & Gems.", baseGold: 95, baseElixir: 50 },
    { id: "lab", name: "System Fortress", icon: "shield", module: "lab", desc: "6 interactive System Design Labs + 10 Architecture Prompts.", baseGold: 130, baseElixir: 90 },
    { id: "tavern", name: "Interview Tavern", icon: "crown", module: "interview", desc: "32 Behavioral Stories, UMPIRE Mock Interview & Full Loop.", baseGold: 110, baseElixir: 75 },
    { id: "collector", name: "Elixir & Review Mine", icon: "gem", module: "cards", desc: "Passive Gold & Elixir generator boosted by 7 Flashcard Decks & Review.", baseGold: 75, baseElixir: 45 }
  ];

  const CHEST_TYPES = {
    silver: { name: "Silver Chest", icon: "chest", gold: [65, 110], elixir: [35, 60], gems: [2, 5], cards: 3 },
    gold: { name: "Gold Chest", icon: "chest", gold: [140, 230], elixir: [80, 130], gems: [5, 10], cards: 6 },
    magical: { name: "Magical Chest", icon: "gem", gold: [260, 420], elixir: [160, 250], gems: [12, 22], cards: 10 },
    legendary: { name: "Legendary Chest", icon: "crown", gold: [500, 750], elixir: [300, 450], gems: [25, 45], cards: 14 }
  };

  const STORE_KEY = "algoclash:v1";
  const DESK_KEY = "unfreeze:v2";

  function todayStr() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function defaultState() {
    const starterDeck = ["hash-knight", "twin-archers", "linked-swarm", "sliding-cannon", "stack-golem", "binary-sniper", "bit-zap", "tree-ent"];
    const cards = {};
    CARDS.forEach((c, i) => {
      const inStart = starterDeck.includes(c.id);
      cards[c.id] = { level: 1, shards: inStart ? 4 : 2, unlocked: inStart || i < 12 };
    });
    const buildings = {};
    BUILDINGS.forEach((b) => { buildings[b.id] = { level: 1 }; });
    return {
      name: "Algorithmist",
      level: 1,
      xp: 0,
      trophies: 60,
      bestTrophies: 60,
      gold: 320,
      elixir: 180,
      gems: 35,
      crowns: 2,
      wins: 0,
      losses: 0,
      streak: 1,
      lastDay: todayStr(),
      infinityFloor: 1,
      bestFloor: 1,
      relics: 0,
      deck: ["hash-knight", "twin-archers", "linked-swarm", "sliding-cannon", "stack-golem", "binary-sniper", "bit-zap", "tree-ent"],
      cards,
      buildings,
      chests: [
        { id: "starter", type: "gold", ready: true },
        { id: "c2", type: "silver", ready: true },
        null,
        null
      ],
      lastCollect: Date.now() - 120000,
      doneLessons: {},
      doneTopics: {},
      doneProblems: {},
      doneGuide: {},
      doneWhy: {},
      doneSql: {},
      doneCards: {},
      doneLab: {},
      doneStories: {},
      quests: {
        day: todayStr(),
        battles: 0,
        problems: 0,
        study: 0,
        claimed: {}
      },
      achievements: {}
    };
  }

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (!raw) return syncFromDesk(defaultState());
      const base = defaultState();
      const s = Object.assign(base, raw);
      s.cards = Object.assign(base.cards, raw.cards || {});
      s.buildings = Object.assign(base.buildings, raw.buildings || {});
      if (!s.quests || s.quests.day !== todayStr()) {
        s.quests = { day: todayStr(), battles: 0, problems: 0, study: 0, claimed: {} };
      }
      return syncFromDesk(s);
    } catch (e) {
      return defaultState();
    }
  }

  function syncFromDesk(s) {
    try {
      const desk = JSON.parse(localStorage.getItem(DESK_KEY) || "{}");
      if (desk.probs) {
        Object.keys(desk.probs).forEach((id) => {
          if (desk.probs[id] && desk.probs[id].status === "solved") s.doneProblems[id] = true;
        });
      }
      if (desk.lessons) {
        Object.keys(desk.lessons).forEach((id) => {
          if (desk.lessons[id] && desk.lessons[id].done) s.doneLessons[id] = true;
        });
      }
    } catch (e) {}
    return s;
  }

  function syncToDesk(type, id) {
    try {
      const desk = JSON.parse(localStorage.getItem(DESK_KEY) || '{"probs":{},"lessons":{}}');
      desk.probs = desk.probs || {};
      desk.lessons = desk.lessons || {};
      if (type === "problem") {
        desk.probs[id] = Object.assign(desk.probs[id] || {}, { status: "solved", conf: 4, next: todayStr() });
      } else if (type === "lesson") {
        desk.lessons[id] = Object.assign(desk.lessons[id] || {}, { done: true });
      }
      localStorage.setItem(DESK_KEY, JSON.stringify(desk));
    } catch (e) {}
  }

  let state = load();

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
    if (AC.updateHud) AC.updateHud();
  }

  function xpForLevel(lv) { return 100 + (lv - 1) * 75; }

  function addRewards({ gold = 0, elixir = 0, gems = 0, xp = 0, shardsCard = null, shards = 0, crowns = 0 } = {}) {
    state.gold += Math.round(gold);
    state.elixir += Math.round(elixir);
    state.gems += Math.round(gems);
    state.xp += Math.round(xp);
    if (crowns) state.crowns = Math.min(10, state.crowns + crowns);
    if (shardsCard && shards > 0 && state.cards[shardsCard]) {
      state.cards[shardsCard].unlocked = true;
      state.cards[shardsCard].shards += shards;
    }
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

  function getArena(trophies = state.trophies) {
    let cur = ARENAS[0];
    for (const a of ARENAS) if (trophies >= a.min) cur = a;
    return cur;
  }

  function cardById(id) { return CARDS.find((c) => c.id === id) || CARDS[0]; }

  function cardStats(id) {
    const spec = cardById(id);
    const owned = state.cards[id] || { level: 1, shards: 0, unlocked: false };
    const mult = 1 + (owned.level - 1) * 0.14;
    const reqShards = owned.level * 4;
    const reqGold = owned.level * 70;
    return {
      ...spec,
      level: owned.level,
      shards: owned.shards,
      unlocked: owned.unlocked,
      hp: Math.round(spec.hp * mult),
      dps: Math.round(spec.dps * mult),
      reqShards,
      reqGold,
      canUpgrade: owned.unlocked && owned.shards >= reqShards && state.gold >= reqGold
    };
  }

  function upgradeCard(id) {
    const st = cardStats(id);
    if (!st.canUpgrade) return false;
    state.gold -= st.reqGold;
    state.cards[id].shards -= st.reqShards;
    state.cards[id].level += 1;
    addRewards({ xp: 35 });
    save();
    return true;
  }

  function toggleDeckCard(id) {
    const owned = state.cards[id];
    if (!owned || !owned.unlocked) return "locked";
    const idx = state.deck.indexOf(id);
    if (idx >= 0) {
      if (state.deck.length <= 4) return "min";
      state.deck.splice(idx, 1);
      save();
      return "removed";
    }
    if (state.deck.length >= 8) {
      state.deck[state.deck.length - 1] = id;
    } else {
      state.deck.push(id);
    }
    save();
    return "added";
  }

  function buildingUpgradeCost(bId) {
    const b = BUILDINGS.find((x) => x.id === bId);
    const lv = (state.buildings[bId] && state.buildings[bId].level) || 1;
    return {
      gold: Math.round(b.baseGold * Math.pow(1.45, lv - 1)),
      elixir: Math.round(b.baseElixir * Math.pow(1.4, lv - 1))
    };
  }

  function upgradeBuilding(bId) {
    const cost = buildingUpgradeCost(bId);
    if (state.gold < cost.gold || state.elixir < cost.elixir) return false;
    state.gold -= cost.gold;
    state.elixir -= cost.elixir;
    state.buildings[bId].level += 1;
    addRewards({ xp: 50 });
    save();
    return true;
  }

  function pendingCollectorResources() {
    const mins = Math.min(240, Math.max(0, (Date.now() - state.lastCollect) / 60000));
    const lv = (state.buildings.collector && state.buildings.collector.level) || 1;
    const rate = 6 + lv * 3 + Math.min(20, Object.keys(state.doneCards).length);
    return {
      gold: Math.floor(mins * rate),
      elixir: Math.floor(mins * rate * 0.75)
    };
  }

  function collectResources() {
    const res = pendingCollectorResources();
    if (res.gold <= 0 && res.elixir <= 0) return res;
    state.lastCollect = Date.now();
    addRewards({ gold: res.gold, elixir: res.elixir, xp: 10 });
    return res;
  }

  function awardChest(type = "silver") {
    const idx = state.chests.findIndex((c) => !c);
    if (idx < 0) return false;
    state.chests[idx] = { id: "ch-" + Date.now(), type, ready: true };
    save();
    return true;
  }

  function openChest(slotIdx) {
    const slot = state.chests[slotIdx];
    if (!slot) return null;
    const spec = CHEST_TYPES[slot.type] || CHEST_TYPES.silver;
    const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const gold = rnd(spec.gold[0], spec.gold[1]);
    const elixir = rnd(spec.elixir[0], spec.elixir[1]);
    const gems = rnd(spec.gems[0], spec.gems[1]);
    const drops = [];
    const pickCount = slot.type === "legendary" ? 3 : 2;
    for (let i = 0; i < pickCount; i++) {
      const c = CARDS[Math.floor(Math.random() * CARDS.length)];
      const qty = Math.max(2, Math.round(spec.cards / pickCount));
      state.cards[c.id].unlocked = true;
      state.cards[c.id].shards += qty;
      drops.push({ card: c, qty });
    }
    state.chests[slotIdx] = null;
    addRewards({ gold, elixir, gems, xp: 40 });
    return { spec, gold, elixir, gems, drops };
  }

  function claimCrownChest() {
    if (state.crowns < 10) return null;
    state.crowns = 0;
    const gold = 280 + state.level * 30;
    const elixir = 180 + state.level * 20;
    const gems = 15;
    const c = CARDS[Math.floor(Math.random() * CARDS.length)];
    state.cards[c.id].unlocked = true;
    state.cards[c.id].shards += 6;
    addRewards({ gold, elixir, gems, xp: 65 });
    return { gold, elixir, gems, card: c, shards: 6 };
  }

  function markStudyDone(kind, id, patternName) {
    const map = {
      lesson: "doneLessons",
      topic: "doneTopics",
      problem: "doneProblems",
      guide: "doneGuide",
      why: "doneWhy",
      sql: "doneSql",
      card: "doneCards",
      lab: "doneLab",
      story: "doneStories"
    }[kind];
    if (!map) return null;
    const firstTime = !state[map][id];
    state[map][id] = true;
    if (kind === "problem") { state.quests.problems += 1; syncToDesk("problem", id); }
    else { state.quests.study += 1; if (kind === "lesson") syncToDesk("lesson", id); }

    const matchingCard = patternName ? CARDS.find((c) => c.pattern === patternName) : CARDS[Math.floor(Math.random() * CARDS.length)];
    const mult = firstTime ? 1 : 0.35;
    const reward = {
      gold: Math.round((kind === "problem" ? 95 : kind === "lab" ? 110 : 55) * mult),
      elixir: Math.round((kind === "sql" ? 85 : 45) * mult),
      gems: firstTime && (kind === "problem" || kind === "lab") ? 3 : (firstTime ? 1 : 0),
      xp: Math.round((kind === "problem" ? 45 : 25) * mult),
      shardsCard: matchingCard ? matchingCard.id : null,
      shards: firstTime ? (kind === "problem" ? 3 : 2) : 1
    };
    addRewards(reward);
    return { firstTime, reward, card: matchingCard };
  }

  // Rapid-fire DSA/CS Challenge Generator from ALL dsa-study-desk datasets
  function randomChallenge() {
    const pool = [];

    // 1. Problem → Pattern recognition (from 935 DSA.PROBLEMS!)
    if (DSA.PROBLEMS && DSA.PROBLEMS.length) {
      pool.push(() => {
        const p = DSA.PROBLEMS[Math.floor(Math.random() * DSA.PROBLEMS.length)];
        const allPats = [...new Set(CARDS.map((c) => c.pattern))];
        const wrongs = allPats.filter((x) => x !== p.pattern).sort(() => Math.random() - 0.5).slice(0, 3);
        const opts = [p.pattern, ...wrongs].sort(() => Math.random() - 0.5);
        return {
          tag: "PATTERN BLITZ · " + (p.diff || "DSA"),
          q: `Best pattern for "${p.title}"?\n${(p.text || "").slice(0, 125)}${(p.text || "").length > 125 ? "…" : ""}`,
          opts,
          answer: opts.indexOf(p.pattern),
          explain: `${p.title} uses ${p.pattern}.`
        };
      });
    }

    // 2. Pattern Map Clue → Pattern (from 18 DSA.PATTERN_MAP)
    if (DSA.PATTERN_MAP && DSA.PATTERN_MAP.length) {
      pool.push(() => {
        const pm = DSA.PATTERN_MAP[Math.floor(Math.random() * DSA.PATTERN_MAP.length)];
        const wrongs = DSA.PATTERN_MAP.filter((x) => x.id !== pm.id).sort(() => Math.random() - 0.5).slice(0, 3).map((x) => x.short || x.id);
        const ans = pm.short || pm.id;
        const opts = [ans, ...wrongs].sort(() => Math.random() - 0.5);
        return {
          tag: "CLUE FINDER",
          q: `Which pattern matches this clue?\n"${pm.clue}"`,
          opts,
          answer: opts.indexOf(ans),
          explain: `${ans}: ${pm.cost}`
        };
      });
    }

    // 3. Flashcards (from all 7 decks in DSA.CARDS_X)
    if (DSA.CARDS_X) {
      pool.push(() => {
        const decks = Object.keys(DSA.CARDS_X);
        const deckName = decks[Math.floor(Math.random() * decks.length)];
        const list = DSA.CARDS_X[deckName];
        const idx = Math.floor(Math.random() * list.length);
        const [q, a] = list[idx];
        const wrongs = list.filter((_, i) => i !== idx).sort(() => Math.random() - 0.5).slice(0, 3).map((x) => x[1].slice(0, 88));
        const ans = a.slice(0, 88);
        const opts = [ans, ...wrongs].sort(() => Math.random() - 0.5);
        return {
          tag: "FLASHCARD · " + deckName.toUpperCase(),
          q,
          opts,
          answer: opts.indexOf(ans),
          explain: a
        };
      });
    }

    // 4. Why Ladders (from 62 DSA.WHY)
    if (DSA.WHY && DSA.WHY.length) {
      pool.push(() => {
        const w = DSA.WHY[Math.floor(Math.random() * DSA.WHY.length)];
        const rung = w.rungs[0];
        const others = DSA.WHY.filter((x) => x.id !== w.id).sort(() => Math.random() - 0.5).slice(0, 3).map((x) => x.rungs[0].a.slice(0, 88));
        const ans = rung.a.slice(0, 88);
        const opts = [ans, ...others].sort(() => Math.random() - 0.5);
        return {
          tag: "WHY LADDER · " + (w.group || "CS"),
          q: rung.q,
          opts,
          answer: opts.indexOf(ans),
          explain: rung.a
        };
      });
    }

    // 5. SQL Challenges (from 51 DSA.SQL_EX)
    if (DSA.SQL_EX && DSA.SQL_EX.length) {
      pool.push(() => {
        const s = DSA.SQL_EX[Math.floor(Math.random() * DSA.SQL_EX.length)];
        const wrongs = DSA.SQL_EX.filter((x) => x.id !== s.id).sort(() => Math.random() - 0.5).slice(0, 3).map((x) => x.sol.slice(0, 82));
        const ans = s.sol.slice(0, 82);
        const opts = [ans, ...wrongs].sort(() => Math.random() - 0.5);
        return {
          tag: "SQL FOUNDRY",
          q: `Pick the SQL for: ${s.task}`,
          opts,
          answer: opts.indexOf(ans),
          explain: s.why || s.sol
        };
      });
    }

    const gen = pool[Math.floor(Math.random() * pool.length)];
    return gen ? gen() : { tag: "DSA", q: "Time complexity of Binary Search?", opts: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], answer: 1, explain: "Halves search space each step." };
  }

  AC.ARENAS = ARENAS;
  AC.CARDS = CARDS;
  AC.BUILDINGS = BUILDINGS;
  AC.CHEST_TYPES = CHEST_TYPES;
  AC.State = {
    get: () => state,
    save,
    xpForLevel,
    addRewards,
    getArena,
    cardById,
    cardStats,
    upgradeCard,
    toggleDeckCard,
    buildingUpgradeCost,
    upgradeBuilding,
    pendingCollectorResources,
    collectResources,
    awardChest,
    openChest,
    claimCrownChest,
    markStudyDone,
    randomChallenge
  };
})();
