# Inner Sanctuary Wellness Foundation — Website Handoff Brief

## Project Overview
- **Organization:** Inner Sanctuary Wellness Foundation (California 501(c)(3), Federal EIN: `39-3757168`)
- **Founders / Contact:** Teshia Campbell & Marlon Smith (`hello@innersanctuarywellnessfoundation.org`)
- **Live Site:** `https://innersanctuarywellnessfoundation.org` (Netlify site `ourinnersanctuary`, auto-deploys from `main` on `legendofmarlon/inner-sanctuary`)
- **2027 Season Flagships:**
  - *Rooted & Rising* — February 2027 Black History Month Day Retreat (`rooted-and-rising.html`)
  - *Voices of SoCal* — March 2027 Live Talent Show & FUN-raiser (`voices-of-socal.html`, $6,500 Zeffy campaign)
- **Zeffy Giving (0% Fees):** `https://www.zeffy.com/en-US/donation-form/donate-to-make-a-difference-inner-sanctuary-wellness-foundation`
- **Last Updated:** Dec 23, 2026

## Key Files & Current Architecture
- **Core Public Pages:** `index.html`, `events.html`, `voices-of-socal.html`, `rooted-and-rising.html`, `about.html`, `community-hub.html`, `past-events.html`, `members.html`
- **Interactive / Experience Pages:** `bracelet-weaver.html`, `digital-labyrinth.html`, `sanctuary-discovery-os.html`
- **Internal / Preview Pages (`noindex`):** `admin.html`, `flyers-2027.html`, `sky-preview.html`, `font-preview.html`
- **Global Styling & JS (synced `?v=`):**
  - `styles.css?v=9.2` (typography: `Fraunces` + `Plus Jakarta Sans` + `Montserrat`; avoid `Cinzel` overrides)
  - `script.js?v=7.5`
  - `styles/modules/events-season.css?v=10.2` & `js/modules/events-season.js?v=6.0`
  - `styles/modules/sanctuary-journey.css?v=1.1` & `js/modules/sanctuary-journey.js?v=1.1`
  - `js/modules/voices-lineup.js?v=1.0`
- **Theater Mode:** `js/modules/sanctuary-cinema.js?v=3.8` & `styles/modules/sanctuary-cinema.css?v=3.6` (smoked obsidian glass menus, Living Sky, 4-Chapter Doc screening, 432Hz soundbeds, breath timer, open-mic celebration GIF)
- **Echo (Ambient Side Guide):** `js/modules/echo-spark.js?v=3.15`, `js/modules/echo-upgrade.js?v=1.0`, & `styles/modules/echo-spark.css?v=4.0`
  - Silent orbiting ember-star sprite with stardust trails (no chat window, no TTS/voice).
  - Enabled across `index.html`, `events.html`, `voices-of-socal.html`, `rooted-and-rising.html`, `community-hub.html`, `members.html`, `past-events.html`, `bracelet-weaver.html`, and `digital-labyrinth.html`.
- **Service Worker & Cache Busting:** `sw.js` (currently `inner-sanctuary-cache-v217`). Whenever editing core CSS/JS or modules, bump `?v=` consistently across every HTML file referencing it and increment `CACHE_NAME` in `sw.js`.

## Working Rules
- Preserve existing comments, IDs, and hooks (`window.sanctuaryCinema`, `window.sanctuaryEcho`, `window.switchElementTheme`).
- Verify JS syntax with `node --check` and keep CSS braces balanced before committing and pushing to `main`.
- Keep `sitemap.xml` clean URLs in sync when adding/removing public pages.
