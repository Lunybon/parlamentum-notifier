<p align="center">
  <img src="docs/images/banner.png" alt="Parlamentum Notifier: pop-up alerts for wars, articles, messages, timers and energy drinks" width="880">
</p>

<p align="center">
  <a href="https://github.com/Lunybon/parlamentum-notifier/releases/latest"><img src="https://img.shields.io/github/v/release/Lunybon/parlamentum-notifier?label=Download&style=for-the-badge&color=e8c872&labelColor=12141b" alt="Download the latest version"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge-free-12141b?style=for-the-badge&labelColor=12141b&color=2c3140" alt="Free for Chrome and Edge">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Lunybon/parlamentum-notifier?style=for-the-badge&color=2c3140&labelColor=12141b" alt="MIT license"></a>
</p>

<p align="center">
  A free browser extension for <a href="https://parlamentum.org">Parlamentum</a> that pops up a Windows notification<br>
  when something happens in the game while you're in another tab or app.
</p>

---

## ✨ What it alerts you about

| Alert | When you get it |
|---|---|
| ⚔️ **Wars** | A war starts in your region, plus law votes and elections from *Happening now*. Each war alerts once. |
| 📰 **Game notifications** | Says what happened: new articles from newspapers you follow, comments, replies, messages, gifts, contract offers. |
| ⏱️ **Timers** | Training finished, energy full, supply drop, Golden Hours, auto-work ending. |
| 🥤 **Energy drinks** | The moment you can drink again. |

Click an alert to open the article, war or page it's about. With several game tabs open, only **one** of them alerts.

## 📥 Install in 4 steps

### 1. Download the zip

Open the **[latest release](https://github.com/Lunybon/parlamentum-notifier/releases/latest)** and, under **Assets**, click **Parlamentum-Notifier-x.x.zip**. Don't take *Source code*.

<img src="docs/images/step1-download.png" alt="The Assets list on the release page, with Parlamentum-Notifier-1.0.zip outlined" width="800">

Then **right-click the zip → Extract All…** and keep the folder somewhere permanent, like **Documents**. If the folder is deleted, the extension stops working.

### 2. Open your extensions page

Type `chrome://extensions` in the address bar (Edge: `edge://extensions`). Turn on **Developer mode**, then click **Load unpacked**.

<img src="docs/images/step2-extensions.png" alt="The extensions page with Developer mode turned on and the Load unpacked button outlined" width="800">

### 3. Choose the folder

Pick the **parlamentum-notifier** folder (the one with `manifest.json` inside) and click **Select Folder**.

<img src="docs/images/step3-folder.png" alt="The folder picker with the parlamentum-notifier folder selected" width="800">

### 4. Pin it and test

Click the 🧩 puzzle icon in the toolbar, pin **Parlamentum Notifier**, click it and press **Send a test alert**. Then keep a tab open on the Parlamentum dashboard. That's it!

<img src="docs/images/step4-popup.png" alt="The extension popup with Pause alerts, a list of recent alerts and the settings" width="420">

From this popup you can see your **20 most recent alerts** (click one to open it), **pause alerts for an hour**, and choose which alerts you want.

## 🛠️ Troubleshooting

<details>
<summary><b>The test alert doesn't pop up</b></summary>

- In Windows **Settings → System → Notifications**, make sure notifications are on for **Google Chrome** (or Edge).
- Turn off **Do not disturb** in the same place.
- Press **Win + N**: if the alert is listed there, Windows got it but is hiding pop-ups.
- The popup shows a message under the test button explaining what went wrong.
</details>

<details>
<summary><b>Alerts stop after a while</b></summary>

Chrome can put background tabs to sleep. In **Settings → Performance**, add `parlamentum.org` under **Always keep these sites active** (Edge: **Settings → System and performance → Never put these sites to sleep**).
</details>

<details>
<summary><b>How do I update?</b></summary>

1. Download the new zip from the [latest release](https://github.com/Lunybon/parlamentum-notifier/releases/latest) and extract it over your old folder.
2. In `chrome://extensions`, click **reload ↻** on Parlamentum Notifier.
3. Refresh your Parlamentum tabs.
</details>

<details>
<summary><b>Chrome shows a "developer mode extensions" warning</b></summary>

That's normal for extensions installed from a folder instead of the Chrome Web Store. You can dismiss it.
</details>

## 🔒 Is it safe?

The whole source is in this repository, so you can check it yourself:

- ✅ Only runs on `parlamentum.org` and can't see any other website.
- ✅ Never reads, stores or sends your password or login token.
- ✅ Sends nothing anywhere: no servers, no tracking. Settings and recent alerts stay in your browser.
- ✅ Never clicks or plays for you. It only reads the page and the notification list the game already downloads.
- ℹ️ It tells the game its tab is always visible, so the game keeps checking for updates while the tab is in the background.

> **Only install copies from this page.** A zip passed along by someone else could have been changed.

---

<p align="center"><sub>Fan-made and free. Not made by or affiliated with the Parlamentum developers. <a href="LICENSE">MIT license</a>.</sub></p>
