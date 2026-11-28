# Parlamentum Notifier

A free browser extension for [Parlamentum](https://parlamentum.org) that pops up a Windows notification when something happens in the game while you're in another tab or app.

**[⬇ Download the latest version](https://github.com/Lunybon/parlamentum-notifier/releases/latest)**

## What it alerts you about

- **Game notifications** with what happened: new articles from newspapers you follow, comments, replies, messages, gifts, contract offers…
- **Happening now** on the dashboard: wars in your region, law votes, elections
- **Timers**: training finished, energy full, supply drop, Golden Hours, auto-work ending
- **Energy drinks** ready to use again

Clicking an alert opens the article, war or page it's about. The extension icon shows your 20 most recent alerts and lets you pause alerts for an hour or choose which ones you want. With several game tabs open, only one of them alerts.

## Install (Chrome or Edge)

1. Download `Parlamentum-Notifier-<version>.zip` from the [latest release](https://github.com/Lunybon/parlamentum-notifier/releases/latest) and unzip it somewhere permanent, like Documents. If the folder is deleted, the extension stops working.
2. Open `chrome://extensions` (Edge: `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and choose the `parlamentum-notifier` folder (the one with `manifest.json`).
4. Click the extension icon and press **Send a test alert**.
5. Keep a tab open on the Parlamentum dashboard.

No pop-up? In Windows **Settings → System → Notifications**, allow notifications for your browser and turn off **Do not disturb**. Chrome can also put background tabs to sleep: in **Settings → Performance**, add `parlamentum.org` under "Always keep these sites active".

**Updating:** download the new zip, replace your folder with it, click **reload ↻** on the extension in `chrome://extensions`, then refresh your Parlamentum tabs.

## Is it safe?

The whole source is in this repository, so you can check for yourself. In short:

- It only runs on `parlamentum.org` and cannot see any other website.
- It never reads, stores or sends your password or login token.
- It sends nothing anywhere: no servers, no tracking. Settings and recent alerts stay in your browser.
- It never clicks or plays for you. It reads the page and the notification list the game already downloads.
- It tells the game its tab is always visible, so the game keeps checking for updates while the tab is in the background.

Only install copies from this page. A zip passed along by someone else could have been changed.

This is a fan-made tool, not made by or affiliated with the Parlamentum developers.

## License

[MIT](LICENSE)
