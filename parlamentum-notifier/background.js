importScripts('defaults.js');

const SITE = 'https://parlamentum.org';
// Every open game tab watches on its own, up to about a minute out of step, and
// a timer can report the same event as the game's notification. One event, one
// alert: anything with the same signature within this window is dropped.
const DEDUPE_MS = 2 * 60 * 1000;
const HISTORY_SIZE = 20;

// Chrome stops this worker after ~30s idle, wiping memory, so the record of
// recent alerts lives in session storage (cleared when the browser closes).
async function seenRecently(sig, now) {
  const { recent = {} } = await chrome.storage.session.get('recent');
  for (const [s, at] of Object.entries(recent)) if (now - at >= DEDUPE_MS) delete recent[s];
  const seen = sig in recent;
  if (!seen) recent[sig] = now;
  await chrome.storage.session.set({ recent });
  return seen;
}

async function remember(entry) {
  const { history = [] } = await chrome.storage.local.get('history');
  await chrome.storage.local.set({ history: [entry, ...history].slice(0, HISTORY_SIZE) });
}

// True when a Parlamentum tab is in front in the window you're using, whichever
// tab happens to be the one that raised the alert.
async function lookingAtGame() {
  const win = await chrome.windows.getLastFocused();
  if (!win?.focused) return false;
  const [front] = await chrome.tabs.query({ active: true, windowId: win.id });
  return !!front?.url?.startsWith(`${SITE}/`);
}

// Returns an error message, or null when shown (or rightly skipped).
async function showNow(msg, tab, { force = false } = {}) {
  const now = Date.now();
  if (!force) {
    const { pausedUntil = 0 } = await chrome.storage.local.get('pausedUntil');
    if (pausedUntil > now) return null;
    const { settings } = await chrome.storage.sync.get('settings');
    if (pnMergeSettings(settings).onlyWhenAway && (await lookingAtGame())) return null;
    if (await seenRecently(msg.group || `${msg.key}|${msg.title}`, now)) return null;
  }

  const id = `${msg.key}-${now}`;
  const url = msg.url ? gameUrl(msg.url) : null;
  try {
    await chrome.notifications.create(id, {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: msg.title,
      message: msg.message || '',
      contextMessage: 'Parlamentum',
      priority: 2,
    });
  } catch (e) {
    console.error('Parlamentum Notifier: notification failed', e);
    return String(e?.message || e);
  }
  await chrome.storage.session.set({ [id]: { tabId: tab?.id, url } });
  if (!force) await remember({ title: msg.title, message: msg.message || '', url, at: now });
  return null;
}

// One at a time, so two tabs reporting the same event at once can't both pass
// the duplicate check before either has recorded it.
let queue = Promise.resolve();
function show(...args) {
  const run = queue.then(() => showNow(...args));
  queue = run.catch(() => {});
  return run;
}

// The settings page's test button: reports why nothing showed, when Chrome knows.
async function testAlert() {
  if ((await chrome.notifications.getPermissionLevel()) !== 'granted') {
    return 'Chrome has notifications turned off for this extension.';
  }
  return show(
    { key: 'test', title: 'Parlamentum Notifier is working', message: 'This is what an alert looks like.' },
    null,
    { force: true },
  );
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'pn-notify') show(msg, sender.tab);
  if (msg.type === 'pn-test') {
    testAlert().then(error => sendResponse({ error }));
    return true; // answer arrives asynchronously
  }
});

// Links come from the page, so only ever open ones on the game's own site.
function gameUrl(link) {
  try {
    const parsed = new URL(link, SITE);
    return parsed.origin === SITE ? parsed.href : null;
  } catch {
    return null;
  }
}

// Clicking an alert brings the game tab forward. Links to other pages open in a
// new tab so the dashboard you're watching stays where it is.
chrome.notifications.onClicked.addListener(async id => {
  chrome.notifications.clear(id);
  const { [id]: target } = await chrome.storage.session.get(id);
  chrome.storage.session.remove(id);
  const url = target?.url ? gameUrl(target.url) : null;
  try {
    const tab = await chrome.tabs.get(target.tabId);
    await chrome.windows.update(tab.windowId, { focused: true });
    if (url && new URL(url).pathname !== new URL(tab.url).pathname) {
      await chrome.tabs.create({ url, windowId: tab.windowId, index: tab.index + 1 });
    } else {
      await chrome.tabs.update(tab.id, { active: true });
    }
  } catch {
    chrome.tabs.create({ url: url || `${SITE}/dashboard` });
  }
});

chrome.notifications.onClosed.addListener(id => chrome.storage.session.remove(id));

// Reload dashboard tabs you're not looking at, in case the page doesn't push
// new wars/votes by itself. Never reloads a tab you're actively using.
async function scheduleRefresh() {
  const { settings } = await chrome.storage.sync.get('settings');
  const minutes = pnMergeSettings(settings).refreshMinutes;
  await chrome.alarms.clear('pn-refresh');
  if (minutes > 0) chrome.alarms.create('pn-refresh', { periodInMinutes: minutes });
}

chrome.alarms.onAlarm.addListener(async alarm => {
  if (alarm.name !== 'pn-refresh') return;
  const tabs = await chrome.tabs.query({ url: `${SITE}/dashboard*` });
  for (const tab of tabs) {
    const win = await chrome.windows.get(tab.windowId);
    if (!tab.active || !win.focused) chrome.tabs.reload(tab.id);
  }
});

// Clear alerts left on screen by an earlier version that pinned war alerts.
async function clearLeftovers() {
  for (const id of Object.keys(await chrome.notifications.getAll())) chrome.notifications.clear(id);
}

chrome.runtime.onInstalled.addListener(() => { scheduleRefresh(); clearLeftovers(); });
chrome.runtime.onStartup.addListener(scheduleRefresh);
chrome.storage.onChanged.addListener(c => { if (c.settings) scheduleRefresh(); });
