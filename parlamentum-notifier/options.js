const FLAGS = ['onlyWhenAway', 'happening', 'notifications', 'messages', 'contracts', 'drinks'];
let settings;

const clockBox = document.getElementById('clocks');
for (const [id, label] of Object.entries(PN_CLOCK_LABELS)) {
  const row = document.createElement('label');
  row.innerHTML = `<input type="checkbox" data-clock="${id}"> ${label}`;
  clockBox.append(row);
}

function save() {
  chrome.storage.sync.set({ settings });
}

chrome.storage.sync.get('settings').then(r => {
  settings = pnMergeSettings(r.settings);

  for (const f of FLAGS) {
    const box = document.getElementById(f);
    box.checked = settings[f];
    box.addEventListener('change', () => { settings[f] = box.checked; save(); });
  }

  for (const box of clockBox.querySelectorAll('input[data-clock]')) {
    box.checked = settings.clock[box.dataset.clock] !== false;
    box.addEventListener('change', () => { settings.clock[box.dataset.clock] = box.checked; save(); });
  }

  const refresh = document.getElementById('refreshMinutes');
  refresh.value = String(settings.refreshMinutes);
  refresh.addEventListener('change', () => { settings.refreshMinutes = Number(refresh.value); save(); });
});

// --- Pause ---
const PAUSE_MS = 60 * 60 * 1000;
const pauseButton = document.getElementById('pause');
const pauseStatus = document.getElementById('pauseStatus');

async function showPause() {
  const { pausedUntil = 0 } = await chrome.storage.local.get('pausedUntil');
  const paused = pausedUntil > Date.now();
  pauseButton.textContent = paused ? 'Resume alerts now' : 'Pause alerts for 1 hour';
  pauseStatus.textContent = paused
    ? `Paused until ${new Date(pausedUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
    : '';
}

pauseButton.addEventListener('click', async () => {
  const { pausedUntil = 0 } = await chrome.storage.local.get('pausedUntil');
  await chrome.storage.local.set({ pausedUntil: pausedUntil > Date.now() ? 0 : Date.now() + PAUSE_MS });
  showPause();
});

// --- Recent alerts ---
function ago(at) {
  const mins = Math.round((Date.now() - at) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  return hours < 24 ? `${hours} h ago` : new Date(at).toLocaleDateString();
}

async function showHistory() {
  const { history = [] } = await chrome.storage.local.get('history');
  const list = document.getElementById('history');
  list.replaceChildren(...history.map(h => {
    // Alert text comes from the game page, so it is only ever set as text.
    const link = document.createElement('a');
    link.href = h.url || 'https://parlamentum.org/dashboard';
    link.target = '_blank';
    link.rel = 'noopener';
    const title = document.createElement('strong');
    title.textContent = h.title;
    const detail = document.createElement('span');
    detail.textContent = [h.message, ago(h.at)].filter(Boolean).join(' · ');
    link.append(title, detail);
    const item = document.createElement('li');
    item.append(link);
    return item;
  }));
  document.getElementById('historyEmpty').hidden = history.length > 0;
  document.getElementById('historyCount').textContent = history.length ? `(${history.length})` : '';
}

// Open or closed, the list stays the way you left it.
const historyBox = document.getElementById('historyBox');
chrome.storage.local.get('historyOpen').then(({ historyOpen = false }) => { historyBox.open = historyOpen; });
historyBox.addEventListener('toggle', () => chrome.storage.local.set({ historyOpen: historyBox.open }));

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.history) showHistory();
  if (area === 'local' && changes.pausedUntil) showPause();
});
showPause();
showHistory();

document.getElementById('test').addEventListener('click', async () => {
  const result = document.getElementById('testResult');
  result.textContent = 'Sending…';
  try {
    const { error } = await chrome.runtime.sendMessage({ type: 'pn-test' });
    result.textContent = error
      ? `Chrome refused the alert: ${error}`
      : 'Chrome sent the alert. Nothing on screen? Windows is hiding it: press Win+N to check, and turn off Do not disturb.';
  } catch (e) {
    result.textContent = `The extension's background didn't answer (${e.message}). Reload it in chrome://extensions.`;
  }
});
