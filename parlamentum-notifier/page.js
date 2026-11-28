// Runs inside the page itself, not in the extension's separate world.

// 1) The game only checks for new notifications, wars and votes while its tab
//    is on screen. Tell it the tab is always visible so it keeps checking in the
//    background. content.js runs in a separate world and still sees the truth.
Object.defineProperty(Document.prototype, 'visibilityState', { get: () => 'visible', configurable: true });
Object.defineProperty(Document.prototype, 'hidden', { get: () => false, configurable: true });

// 2) Hand the game's own notification list to content.js as it arrives, so
//    alerts can say what happened. This only reads the answer to a request the
//    game makes anyway; it never makes requests itself or touches the login.
const realFetch = window.fetch;
window.fetch = function (input) {
  const result = realFetch.apply(this, arguments);
  try {
    const url = new URL(input instanceof Request ? input.url : String(input), location.href);
    if (url.origin === location.origin && url.pathname === '/api/me') {
      result
        .then(res => (res.ok ? res.clone().json() : null))
        .then(me => {
          if (!me || !Array.isArray(me.notifications)) return;
          const unread = me.notifications
            .filter(n => n && !n.readAt)
            .map(n => ({ id: n.id, type: n.type, payload: n.payload }));
          window.postMessage({ source: 'pn-page', unread }, location.origin);
        })
        .catch(() => {});
    }
  } catch {}
  return result;
};
