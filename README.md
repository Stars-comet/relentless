# RELENTLESS

A local-first focus & discipline tracker for your iPhone. Built as a **PWA** (a web app that installs to your Home Screen and runs full-screen like a native app). **All data lives on your phone** in local storage — no server, no account, no internet required after install. Nothing to maintain.

## What it does

- **NOW** — live focus timer. Tap **LOCK IN** to start a deep-work session (it auto-marks the current hour as deep). Edit what you're locked into. See today's focus score, hours tracked, and dead hours.
- **LOG** — your day, hour by hour. **New days start blank** — each hour shows as **OPEN** until you log it. Tap any past/current row to cycle it **OPEN → deep → shallow → rest**. Tap the task text to name it. Future hours show as **PLAN**.
- **STREAK** — your day count, a 5-week chain heatmap, all-time records, and a weekly deep-hours chart. Keep the streak by logging at least your *streak minimum* of deep hours each day.
- **GOAL** — your big number ($100K MRR by default). Edit it and your current/pace in Settings.
- **Settings** (⚙ top-right) — tone (Drill Sergeant / Stoic / Coach), accent color, targets, your goal numbers, backup/restore, **Clear today**, and **Fill today with starter routine** (an optional pre-built deep-work day if you don't want to start from blank).

---

## Get it on your iPhone (≈2 minutes, free, permanent)

The app needs to be served over HTTPS once so iOS will install it. Easiest path:

### Option A — Netlify Drop (recommended, no account needed to start)
1. On your Mac, open <https://app.netlify.com/drop> in a browser.
2. Drag **this whole folder** (`Phone Application - Relentless Work Ethic`) onto the page.
3. It gives you a URL like `https://something.netlify.app`. Open that URL on your **iPhone** in Safari.
4. Tap the **Share** button (□↑) → **Add to Home Screen** → **Add**.
5. Launch **Relentless** from your Home Screen. Done — it now works offline forever.

(Create a free Netlify account when prompted so the URL stays live permanently.)

### Option B — GitHub Pages
1. Make a new GitHub repo, upload these files.
2. Repo **Settings → Pages → Deploy from branch → main / root**.
3. Open the published URL on your iPhone → Share → **Add to Home Screen**.

### Option C — Try it right now over your home WiFi (no hosting)
Run a local server on your Mac and open it from your phone on the same WiFi:

```bash
cd "/Users/imkaribarnes/Phone Application - Relentless Work Ethic"
python3 -m http.server 8000
```

Then on your iPhone (same WiFi) go to `http://<your-mac-ip>:8000`
(find your Mac's IP: **System Settings → WiFi → Details → IP Address**).
Note: full offline install + the home-screen icon work best with Option A/B (HTTPS). Over plain `http` the service worker is disabled, but the app still runs and still saves your data locally.

---

## Notes

- **Your data never leaves the phone.** It's stored in the browser's local storage for this app. Use **Settings → Copy backup to clipboard** now and then and paste it into Notes — that's your safety net (e.g. before clearing Safari data).
- **Updating the app:** re-deploy the folder (Option A/B). Bump `CACHE` in `service-worker.js` so phones pick up the new version.
- **Regenerate icons:** `node scripts/make-icons.js`.

## Files
```
index.html              the entire app (HTML + CSS + JS, no build step)
manifest.webmanifest    PWA install metadata
service-worker.js       offline caching
icons/                  app icons
scripts/make-icons.js   icon generator (no dependencies)
```
