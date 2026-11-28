// Watches the Parlamentum page and asks the background worker to show a
// system notification when something changes. Read-only: it never clicks.
(() => {
  const SCAN_MS = 3000;
  const STATE_KEY = 'pn-state'; // sessionStorage, so state survives page reloads
  const SETTLE_MS = 10000;      // a fresh tab needs a few seconds to load what's already happening
  // "Happening now" empties for a moment whenever the page reloads or refreshes
  // it; an item only counts as gone (and new if it returns) after this long.
  const PULSE_FORGET_MS = 10 * 60 * 1000;

  let settings = pnMergeSettings();
  chrome.storage.sync.get('settings').then(r => { settings = pnMergeSettings(r.settings); });
  chrome.storage.onChanged.addListener(c => {
    if (c.settings) settings = pnMergeSettings(c.settings.newValue);
  });

  // First visit in this tab: record what's already there without alerting.
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(STATE_KEY)); } catch {}
  const quietUntil = saved ? 0 : Date.now() + SETTLE_MS;
  const state = saved || { clocks: {}, pulses: {}, badges: {} };
  // Up to v1.2 "Happening now" items were saved as a bare count (or null).
  for (const [id, p] of Object.entries(state.pulses)) {
    if (!p || typeof p !== 'object') state.pulses[id] = { count: typeof p === 'number' ? p : null, seenAt: Date.now() };
  }

  const BADGES = [
    ['bell', 'notifications', 'notification', null],
    ['messages-link', 'messages', 'message', '/messages'],
    ['contracts-link', 'contracts', 'contract', '/contracts'],
  ];

  // Events that both a dashboard timer and the game's own notification report
  // share a group, so the background worker shows only one.
  const CLOCK_GROUP = { 'clock-training': 'training', 'clock-auto-WORK': 'auto-work' };
  const NOTIF_GROUP = { TRAINING_DONE: 'training', AUTO_DONE: 'auto-work' };

  const NOTIF_TITLES = {
    NEW_ARTICLE: 'New article',
    ARTICLE_COMMENT: 'New comment on your article',
    COMMENT_REPLY: 'New reply to your comment',
    NEW_MESSAGE: 'New message',
    CONTRACT_RECEIVED: 'New contract offer',
    TRAINING_DONE: 'Training finished',
    LEVEL_UP: 'Level up!',
    GIFT_RECEIVED: 'You received a gift',
  };
  // Payload fields worth showing, most telling first.
  const NOTIF_DETAILS = ['title', 'articleTitle', 'newspaperName', 'fromName', 'commenterName', 'replierName',
    'byName', 'companyName', 'orgName', 'partyName', 'stateName', 'regionName', 'text'];
  const BURST = 3; // more new notifications than this at once become one summary alert

  function save() {
    try { sessionStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch {}
  }

  function toSeconds(text) {
    let total = 0, found = false;
    for (const [, n, unit] of text.matchAll(/(\d+)\s*([dhms])\b/g)) {
      found = true;
      total += Number(n) * { d: 86400, h: 3600, m: 60, s: 1 }[unit];
    }
    return found ? total : null;
  }

  // Only one game tab alerts. Every tab keeps watching, so another can take over
  // with up-to-date state the moment that tab closes, reloads or crashes: Web
  // Locks are shared by all tabs of the site and the browser frees them then.
  // Dashboard events need a tab that is on the dashboard; the game's
  // notification list arrives in every game tab.
  const lead = { any: !navigator.locks, dashboard: !navigator.locks };
  navigator.locks?.request('pn-alert-any', () => {
    lead.any = true;
    return new Promise(() => {}); // held for as long as this page lives
  });

  let dashClaim = null;
  function claimDashboard(onDashboard) {
    if (!navigator.locks) return;
    if (onDashboard && !dashClaim) {
      const claim = (dashClaim = { active: true });
      navigator.locks
        .request('pn-alert-dashboard', () => new Promise(release => {
          if (!claim.active) return release(); // left the dashboard while waiting
          claim.held = true;
          claim.release = release;
          lead.dashboard = true;
        }))
        .finally(() => {
          if (claim.held) lead.dashboard = false;
          if (dashClaim === claim) dashClaim = null;
        });
    } else if (!onDashboard && dashClaim) {
      // Hand dashboard alerts to a tab that is still on the dashboard.
      dashClaim.active = false;
      dashClaim.release?.();
      dashClaim = null;
    }
  }

  function notify(n, scope) {
    if (Date.now() < quietUntil || !lead[scope]) return;
    try {
      chrome.runtime.sendMessage({ type: 'pn-notify', ...n });
    } catch {
      // Extension was reloaded or updated; this page needs a refresh to reconnect.
    }
  }

  function scanClock() {
    const section = document.querySelector('[data-testid="dash-clock"]');
    if (!section) return;
    const seen = new Set();
    for (const li of section.querySelectorAll('li[data-testid^="clock-"]')) {
      const id = li.dataset.testid;
      const label = li.children[1]?.textContent.trim() || PN_CLOCK_LABELS[id] || id;
      const ready = li.dataset.ready === 'true';
      const secs = toSeconds(li.children[2]?.textContent || '');
      const prev = state.clocks[id];
      seen.add(id);
      if (prev && ready && !prev.ready && settings.clock[id] !== false) {
        notify({ key: id, title: label, message: 'Ready now.', url: '/dashboard', group: CLOCK_GROUP[id] }, 'dashboard');
      }
      state.clocks[id] = { ready, secs, label };
    }
    // Some timers finish by disappearing from the list instead of turning "ready".
    for (const [id, prev] of Object.entries(state.clocks)) {
      if (seen.has(id)) continue;
      if (!prev.ready && prev.secs !== null && prev.secs <= 90 && settings.clock[id] !== false) {
        notify({ key: id, title: prev.label, message: 'Time is up.', url: '/dashboard', group: CLOCK_GROUP[id] }, 'dashboard');
      }
      delete state.clocks[id];
    }
  }

  function scanHappening() {
    if (!document.querySelector('[data-testid="dashboard"]')) return;
    const now = Date.now();
    for (const a of document.querySelectorAll('[data-testid^="pulse-"]:not([data-testid="pulse-strip"])')) {
      const id = a.dataset.testid;
      const lines = a.innerText.split('\n').map(s => s.trim()).filter(Boolean);
      const title = lines[0] || 'Something is happening';
      const count = parseInt(title, 10); // "4 laws in the vote" -> 4, otherwise NaN
      const prev = state.pulses[id];
      const grew = prev !== undefined && count > prev.count;
      if ((prev === undefined || grew) && settings.happening) {
        notify({ key: id, title, message: lines.slice(1).join(' · '), url: a.getAttribute('href') }, 'dashboard');
      }
      state.pulses[id] = { count: Number.isNaN(count) ? null : count, seenAt: now };
    }
    for (const [id, p] of Object.entries(state.pulses)) {
      if (now - p.seenAt > PULSE_FORGET_MS) delete state.pulses[id];
    }
  }

  function scanBadges() {
    for (const [testid, key, noun, url] of BADGES) {
      // Once the game's notification list is coming through, it reports new
      // messages, contracts and everything else with details; these counts are
      // only a fallback for when it doesn't.
      if (state.feed) continue;
      const el = document.querySelector(`[data-testid="${testid}"]`);
      if (!el) continue;
      const digits = el.textContent.match(/\d+/);
      let n = digits ? parseInt(digits[0], 10) : 0;
      // A badge with no number (just a dot) still means "something unread".
      if (!n && [...el.children].some(c => c.tagName.toLowerCase() !== 'svg')) n = 1;
      const prev = state.badges[key];
      if (prev !== undefined && n > prev && settings[key]) {
        notify({
          key,
          title: `${n} unread ${noun}${n === 1 ? '' : 's'}`,
          message: 'Click to open Parlamentum.',
          url,
        }, 'any');
      }
      state.badges[key] = n;
    }
  }

  // The drink button shows an "MM:SS" countdown while on cooldown, then "Fill".
  function scanDrink() {
    const button = document.querySelector('[data-testid="use-drink"]');
    if (!button) return;
    const cooling = !!button.querySelector('[data-testid="drink-cooldown"]');
    if (state.drinkCooling && !cooling && settings.drinks) {
      const owned = button.textContent.match(/×\s*(\d+)/);
      notify({
        key: 'drink',
        title: 'Energy drinks ready',
        message: owned ? `You can drink again. You have ${owned[1]} left.` : 'You can drink again.',
        url: '/dashboard',
      }, 'dashboard');
    }
    state.drinkCooling = cooling;
  }

  function notifLink(kind, p) {
    const id = field => encodeURIComponent(String(p[field]));
    if (kind === 'NEW_MESSAGE') return '/messages';
    if (kind.startsWith('CONTRACT_')) return '/contracts';
    if (p.articleId) return `/press/article/${id('articleId')}`;
    if (p.warId) return `/wars/${id('warId')}`;
    if (p.orgId) return `/organizations/${id('orgId')}`;
    if (p.newspaperId) return `/press/newspaper/${id('newspaperId')}`;
    if (p.stateId) return `/country/${id('stateId')}`;
    return '/notifications';
  }

  // Turns one of the game's notifications into alert text. The payload comes
  // from the page, so only plain strings are used and the link is checked again
  // by the background worker before anything opens.
  function describe(n) {
    const p = n.payload && typeof n.payload === 'object' ? n.payload : {};
    const kind = typeof p.kind === 'string' ? p.kind : String(n.type || 'NOTIFICATION');
    const title = NOTIF_TITLES[kind] || kind.charAt(0) + kind.slice(1).toLowerCase().replace(/_/g, ' ');
    const details = [...new Set(NOTIF_DETAILS.map(f => p[f]).filter(v => typeof v === 'string' && v.trim()))];
    return {
      id: n.id,
      kind,
      title,
      message: details.slice(0, 3).join(' · ').slice(0, 250),
      url: notifLink(kind, p),
    };
  }

  // page.js posts the game's unread notifications each time the game fetches them.
  window.addEventListener('message', e => {
    const data = e.data;
    if (e.source !== window || e.origin !== location.origin) return;
    if (!data || data.source !== 'pn-page' || !Array.isArray(data.unread)) return;

    const items = data.unread.filter(n => n && typeof n.id === 'string');
    const firstLook = !state.notifSeen;
    const seen = new Set(state.notifSeen || []);
    const fresh = items.filter(n => !seen.has(n.id));
    state.feed = true;
    state.notifSeen = [...seen, ...fresh.map(n => n.id)].slice(-300);
    save();
    if (firstLook || !fresh.length || !settings.notifications) return;

    const alerts = fresh.map(describe);
    if (alerts.length > BURST) {
      notify({
        key: 'notif-burst',
        title: `${alerts.length} new notifications`,
        message: alerts.slice(0, BURST).map(a => (a.message ? `${a.title}: ${a.message}` : a.title)).join('\n'),
        url: '/notifications',
      }, 'any');
      return;
    }
    for (const a of alerts) {
      notify({
        key: `notif-${a.id}`,
        title: a.title,
        message: a.message,
        url: a.url,
        group: NOTIF_GROUP[a.kind],
      }, 'any');
    }
  });

  function scan() {
    claimDashboard(!!document.querySelector('[data-testid="dashboard"]'));
    // Each check on its own: if one breaks (say the game changes its page),
    // the others keep alerting and the state is still saved.
    for (const check of [scanClock, scanHappening, scanBadges, scanDrink]) {
      try { check(); } catch (e) { console.error('Parlamentum Notifier:', check.name, e); }
    }
    save();
  }

  scan();
  setInterval(scan, SCAN_MS);
})();
