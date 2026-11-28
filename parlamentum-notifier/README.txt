PARLAMENTUM NOTIFIER
====================
Pops up a Windows notification when something happens in Parlamentum while
you're in another tab or app.

What it alerts you about
  - New items in "Happening now": wars in your region, elections, law votes
  - Timers from "Your clock": training finished, energy full, supply drop,
    law votes closing, Golden Hours, war ending, auto-work ending
  - Energy drinks ready to use again (cooldown over)
  - Every game notification (bell), saying what it is: e.g. "New article -
    <title> - <newspaper>", comments, replies, gifts, contract offers.
    Clicking opens the article, war or page it is about.
  - New messages and contracts
Each war alerts once, even if the page reloads or the war stays on for days. If many
notifications arrive at once you get one summary instead of a flood, and an
event reported twice (e.g. training finished) only alerts once.

It only reads the page. It never clicks or plays for you, never makes its own
requests and never touches your login. It does tell the game its tab is always
visible, so the game keeps checking for updates in the background, and it reads
the notification list the game downloads for itself.

Install (Chrome or Edge)
  1. Keep this folder somewhere permanent. The browser loads it from here.
  2. Open chrome://extensions (Edge: edge://extensions).
  3. Turn on "Developer mode" (top right in Chrome, left side in Edge).
  4. Click "Load unpacked" and pick this folder (the one with manifest.json).
  5. Click the puzzle-piece icon, pin "Parlamentum Notifier", click it and
     press "Send a test alert".

Use
  - Keep a tab open on https://parlamentum.org/dashboard (pin it with a
    right-click on the tab and "Pin"). Timers and "Happening now" are read
    from the dashboard. Messages and notifications work on any game page.
  - Chrome's Memory Saver can put background tabs to sleep, which stops
    alerts. In Chrome Settings > Performance, add parlamentum.org under
    "Always keep these sites active" (Edge: Settings > System and
    performance > "Never put these sites to sleep").
  - Click an alert to jump to the game.
  - Click the extension icon to:
      * see your 20 most recent alerts (click one to open it), handy when
        Windows hid or dismissed a pop-up
      * pause all alerts for 1 hour
      * choose which alerts you want
      * open or close the recent alerts list (it remembers which)
  - Several Parlamentum tabs open is fine: only one of them gives alerts, and
    another takes over by itself when you close it.

No pop-ups?
  - Windows Settings > System > Notifications: turn on notifications for
    Chrome/Edge, and turn off Do not disturb.
  - After updating these files, click the reload icon on the extension card
    in chrome://extensions, then refresh the Parlamentum tab.
