// Shared by content.js, background.js and options.html.

// Timers from the dashboard's "Your clock" box, keyed by their data-testid.
const PN_CLOCK_LABELS = {
  'clock-training': 'Training finished',
  'clock-energy': 'Energy full',
  'clock-daily': 'Supply drop ready',
  'clock-laws': 'Law votes close',
  'clock-golden': 'Golden Hours begin',
  'clock-war': 'War ends',
  'clock-auto-WORK': 'Auto-work ends',
};

const PN_DEFAULTS = {
  onlyWhenAway: true,      // stay quiet while you're looking at the game
  happening: true,         // new items in "Happening now" (wars, elections, law votes...)
  notifications: true,     // the game's notifications (bell), with what each one says
  messages: true,
  contracts: true,
  drinks: true,            // energy drink cooldown over
  clock: Object.fromEntries(Object.keys(PN_CLOCK_LABELS).map(id => [id, true])),
  refreshMinutes: 10,      // reload a background dashboard tab as a backup (0 = off)
};

function pnMergeSettings(saved) {
  return {
    ...PN_DEFAULTS,
    ...(saved || {}),
    clock: { ...PN_DEFAULTS.clock, ...((saved && saved.clock) || {}) },
  };
}
