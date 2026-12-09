/* Crisp vector SVG icon kit for Algo Clash — zero OS emoji dependency, 100% crisp on iOS/Android/Desktop/Linux */
(function () {
  const AC = (window.AC = window.AC || {});

  const PATHS = {
    gold: `<circle cx="12" cy="12" r="9.5" fill="#fbbf24" stroke="#92400e" stroke-width="1.8"/><circle cx="12" cy="12" r="6" fill="#fde047"/><path d="M12 8v8M9.5 10.5h4.5M10 13.5h4.5" stroke="#b45309" stroke-width="1.6" stroke-linecap="round"/>`,
    elixir: `<path d="M12 2.5C12 2.5 5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5z" fill="#fb4cff" stroke="#701a75" stroke-width="1.7"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" stroke="#fdf4ff" stroke-width="1.6" stroke-linecap="round" fill="none"/>`,
    gem: `<polygon points="12,2.5 20.5,9 12,21.5 3.5,9" fill="#22d3ee" stroke="#0e7490" stroke-width="1.7"/><polygon points="12,2.5 16,9 12,21.5 8,9" fill="#67e8f9" opacity=".65"/>`,
    crown: `<path d="M3 18L5 7l5 4.5L12 5l2 6.5L19 7l2 11z" fill="#fbbf24" stroke="#78350f" stroke-width="1.6" stroke-linejoin="round"/><rect x="4" y="18" width="16" height="3" rx="1" fill="#f59e0b" stroke="#78350f" stroke-width="1.3"/>`,
    trophy: `<path d="M7 4h10v6a5 5 0 0 1-10 0V4z" fill="#fbbf24" stroke="#78350f" stroke-width="1.6"/><path d="M7 6H4v3a3 3 0 0 0 3 3M17 6h3v3a3 3 0 0 1-3 3" fill="none" stroke="#f59e0b" stroke-width="1.7"/><path d="M12 15v4M8.5 20h7" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/>`,
    battle: `<path d="M5 19l5-5m9-9l-6 6M5 5l14 14M19 5l-5 5M6 15l3 3M15 6l3 3" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="2.2" fill="#fbbf24"/>`,
    village: `<path d="M4 20V9h3v2h2V7h6v4h2V9h3v11z" fill="#60a5fa" stroke="#1e3a8a" stroke-width="1.5"/><path d="M10 20v-5a2 2 0 0 1 4 0v5z" fill="#1e3a8a"/><path d="M12 3l3 4H9z" fill="#fbbf24"/>`,
    deck: `<rect x="5" y="3.5" width="14" height="17" rx="2.5" fill="#3b82f6" stroke="#dbeafe" stroke-width="1.7"/><polygon points="12,7 13.8,10.8 18,11.3 15,14 15.8,18 12,16 8.2,18 9,14 6,11.3 10.2,10.8" fill="#fde047"/>`,
    infinity: `<path d="M7.5 16c-2.5 0-4-1.7-4-4s1.5-4 4-4c3 0 6 8 9 8 2.5 0 4-1.7 4-4s-1.5-4-4-4c-3 0-6 8-9 8z" fill="none" stroke="#e879f9" stroke-width="2.4" stroke-linecap="round"/>`,
    codex: `<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.6"/><path d="M8 7h8M8 11h8M8 15h5" stroke="#082f49" stroke-width="1.7" stroke-linecap="round"/>`,
    chest: `<rect x="3" y="9" width="18" height="11" rx="2" fill="#d97706" stroke="#451a03" stroke-width="1.7"/><path d="M3 10l2-5h14l2 5z" fill="#f59e0b" stroke="#451a03" stroke-width="1.7"/><rect x="10" y="11" width="4" height="4" rx="1" fill="#fde047" stroke="#451a03" stroke-width="1.3"/>`,
    soundOn: `<path d="M4 9.5h4l5-4v13l-5-4H4z" fill="#e2e8f0"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="#60a5fa" stroke-width="2" stroke-linecap="round"/>`,
    soundOff: `<path d="M4 9.5h4l5-4v13l-5-4H4z" fill="#94a3b8"/><path d="M16 9l5 6M21 9l-5 6" stroke="#f87171" stroke-width="2" stroke-linecap="round"/>`,
    bolt: `<polygon points="13,2 5,13 11,13 10,22 19,10 13,10" fill="#fde047" stroke="#a16207" stroke-width="1.4" stroke-linejoin="round"/>`,
    shield: `<path d="M12 2.5L20 6v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z" fill="#3b82f6" stroke="#dbeafe" stroke-width="1.6"/>`,
    bow: `<path d="M6 18C6 10 10 6 18 6" fill="none" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round"/><path d="M6 18L18 6M14 6h4v4" fill="none" stroke="#93c5fd" stroke-width="2" stroke-linecap="round"/>`,
    cannon: `<circle cx="11" cy="14" r="5" fill="#64748b" stroke="#e2e8f0" stroke-width="1.6"/><path d="M14 11l6-5M17 6l2 2" stroke="#f97316" stroke-width="2.6" stroke-linecap="round"/>`,
    golem: `<polygon points="12,3 19,7 20,16 15,21 9,21 4,16 5,7" fill="#94a3b8" stroke="#334155" stroke-width="1.7"/><circle cx="9.5" cy="11" r="1.5" fill="#38bdf8"/><circle cx="14.5" cy="11" r="1.5" fill="#38bdf8"/>`,
    target: `<circle cx="12" cy="12" r="9" fill="none" stroke="#22d3ee" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="none" stroke="#fde047" stroke-width="2"/><circle cx="12" cy="12" r="2" fill="#f87171"/>`,
    chain: `<rect x="4" y="9" width="8" height="6" rx="3" fill="none" stroke="#a3e635" stroke-width="2.2"/><rect x="12" y="9" width="8" height="6" rx="3" fill="none" stroke="#4ade80" stroke-width="2.2"/>`,
    tree: `<polygon points="12,3 5,14 19,14" fill="#4ade80" stroke="#14532d" stroke-width="1.5"/><rect x="10" y="14" width="4" height="7" fill="#92400e"/>`,
    wizard: `<polygon points="12,2.5 5,16 19,16" fill="#a855f7" stroke="#f5d0fe" stroke-width="1.5"/><ellipse cx="12" cy="16.5" rx="9" ry="2.5" fill="#7e22ce"/><circle cx="12" cy="10" r="1.8" fill="#fde047"/>`,
    axe: `<path d="M6 19L17 8" stroke="#b45309" stroke-width="2.5" stroke-linecap="round"/><path d="M12 5c4 0 7 3 7 7l-6-1z" fill="#fb923c" stroke="#fed7aa" stroke-width="1.4"/>`,
    ninja: `<circle cx="12" cy="12" r="8" fill="#312e81" stroke="#e879f9" stroke-width="1.7"/><rect x="6" y="9.5" width="12" height="4" rx="2" fill="#e879f9"/><circle cx="9.5" cy="11.5" r="1.2" fill="#fff"/><circle cx="14.5" cy="11.5" r="1.2" fill="#fff"/>`,
    dragon: `<path d="M4 15l5-9 4 4 7-5-2 10-5 5-5-2z" fill="#34d399" stroke="#065f46" stroke-width="1.6" stroke-linejoin="round"/><circle cx="14" cy="10" r="1.4" fill="#fde047"/>`,
    phoenix: `<path d="M12 3c4 4 7 7 7 11a7 7 0 0 1-14 0c0-4 3-7 7-11z" fill="#fb7185" stroke="#fde047" stroke-width="1.6"/><path d="M12 9c2 2 3.5 3.8 3.5 5.8a3.5 3.5 0 0 1-7 0C8.5 12.8 10 11 12 9z" fill="#fde047"/>`,
    hydra: `<path d="M6 19c0-6 3-11 6-14 3 3 6 8 6 14" fill="none" stroke="#818cf8" stroke-width="2.6" stroke-linecap="round"/><circle cx="7" cy="9" r="2.2" fill="#c084fc"/><circle cx="12" cy="5" r="2.5" fill="#fde047"/><circle cx="17" cy="9" r="2.2" fill="#c084fc"/>`,
    frost: `<path d="M12 3v18M3 12h18M5.5 5.5l13 13M18.5 5.5l-13 13" stroke="#38bdf8" stroke-width="2.1" stroke-linecap="round"/><circle cx="12" cy="12" r="2.5" fill="#e0f2fe"/>`,
    meteor: `<circle cx="14" cy="14" r="6" fill="#fb923c" stroke="#fef08a" stroke-width="1.6"/><path d="M4 4l6 6M9 3l3 5M3 9l5 3" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>`,
    code: `<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" fill="none" stroke="#38bdf8" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`,
    sql: `<ellipse cx="12" cy="6" rx="7.5" ry="3" fill="#c084fc" stroke="#f5d0fe" stroke-width="1.4"/><path d="M4.5 6v11c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6" fill="none" stroke="#c084fc" stroke-width="2"/><path d="M4.5 11.5c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3" fill="none" stroke="#e879f9" stroke-width="1.6"/>`,
    boss: `<circle cx="12" cy="12" r="9" fill="#9333ea" stroke="#fde047" stroke-width="1.8"/><polygon points="7,8 10,11 7,12" fill="#fde047"/><polygon points="17,8 14,11 17,12" fill="#fde047"/><path d="M8 16h8" stroke="#fca5a5" stroke-width="2" stroke-linecap="round"/>`
  };

  AC.ico = (name, size = 18) => {
    const body = PATHS[name] || PATHS.bolt;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" style="display:inline-block;vertical-align:middle;flex-shrink:0" aria-hidden="true">${body}</svg>`;
  };
})();
