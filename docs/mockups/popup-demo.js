// Stand-in for the extension APIs so render.ps1 can photograph the real popup
// with sample alerts. Never shipped in the extension.
(() => {
  const min = 60 * 1000;
  const now = Date.now();
  const local = {
    historyOpen: true,
    pausedUntil: 0,
    history: [
      { title: 'War in your region — Zaragoza!', message: 'Republic of Aragon against Catalonia · 19h 28m left', url: 'https://parlamentum.org/wars', at: now - 2 * min },
      { title: 'New article', message: 'Spain at War · The World Rules (TWR)', url: 'https://parlamentum.org/press', at: now - 14 * min },
      { title: 'Energy drinks ready', message: 'You can drink again. You have 441 left.', url: 'https://parlamentum.org/dashboard', at: now - 38 * min },
      { title: 'New message', message: 'Wrenley', url: 'https://parlamentum.org/messages', at: now - 65 * min },
    ],
  };
  const pick = key => (typeof key === 'string' ? (key in local ? { [key]: local[key] } : {}) : { ...local });
  window.chrome = {
    storage: {
      sync: { get: async () => ({}), set: async () => {} },
      local: { get: async key => pick(key), set: async () => {} },
      onChanged: { addListener() {} },
    },
    runtime: { sendMessage: async () => ({ error: null }) },
  };
})();
