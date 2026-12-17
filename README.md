# 📍 Nagpur Civic Reporter

**Snap it. Map it. Get it fixed.**

A web app for reporting civic issues in Nagpur — potholes, garbage piles, broken streetlights, waterlogging and more. Take a photo, let AI classify the issue and its severity, pin it on a live map, and generate a ready-to-send complaint for the Nagpur Municipal Corporation.

## ✨ Features

- 📸 **Photo reporting** — camera capture or drag-and-drop upload, auto-compressed in the browser
- 🤖 **AI classification (optional)** — Google Gemini identifies the issue type, severity (1–5) and writes a description from the photo. Bring your own free API key; it is stored only in your browser
- 🗺️ **Live issue map** — Leaflet + OpenStreetMap, colour-coded by severity/status, click or drag to pin the exact location, GPS support, and one-click locate from any report card
- 👍 **Citizen accounts & upvoting** — Sign in to report issues and upvote ("I face this too") to highlight high-impact problems
- ✅ **Before / after resolution proof** — Attach an "After" photo and resolution note when marking an issue resolved, with side-by-side comparison and lightbox preview
- 🌐 **English, Hindi & Marathi support** — Switch between `EN` / `हिं` / `मर` in the top bar (including localized complaint letters)
- 🧾 **Report feed** — filter by category and status, sort by newest / most upvoted / highest severity, with live stats
- 📨 **Complaint generator** — one click creates a formal, ready-to-send complaint letter with location coordinates and upvote count for the NMC grievance portal, email or social media
- ☁️ **Supabase or Local Demo Mode** — Works out-of-the-box with `localStorage`, or connect a free [Supabase](https://supabase.com/) project for shared public reports, auth, and cloud photo storage

## 🛠️ Tech stack

- HTML, CSS, vanilla JavaScript (no build step)
- [Leaflet](https://leafletjs.com/) + OpenStreetMap for maps
- [Supabase](https://supabase.com/) (`@supabase/supabase-js` via CDN) for shared Postgres DB, Auth & Storage (with automatic `localStorage` demo fallback)
- [Google Gemini API](https://ai.google.dev/) for optional photo classification

## 🚀 Run locally

```bash
git clone https://github.com/amritanshum1005-bot/nagpur-civic-reporter.git
cd nagpur-civic-reporter
npm start
```

Click the `http://localhost:3000` link printed in the terminal to open the site.

Or simply open `index.html` in a browser (geolocation/camera work best over `https://` or `localhost`).

## ☁️ Connect Supabase (Shared Public Backend)

1. Create a free project at [supabase.com](https://supabase.com/).
2. Open **SQL Editor → New Query**, paste the contents of [supabase/schema.sql](supabase/schema.sql), and run it. This creates the `reports` and `report_upvotes` tables, Row-Level Security policies, upvote trigger, and the `report-photos` storage bucket.
3. In **Project Settings → API**, copy your **Project URL** and **anon public key**.
4. Either click **⚙️ Backend** in the app's top bar to connect immediately, or add them to [config.js](config.js) before deploying to GitHub Pages / Vercel.

## 🌐 Deploy free

- **GitHub Pages:** Settings → Pages → Deploy from branch `main` / root
- **Vercel / Netlify:** import the repo, no build command, output directory = root

## 🗺️ Roadmap

- [x] Backend + database (shared public reports via Supabase with `localStorage` demo fallback)
- [x] User accounts and upvoting ("I face this too")
- [ ] Ward-wise analytics dashboard for Nagpur's 10 zones
- [x] Before/after photos when an issue is resolved
- [x] Hindi/Marathi language support
- [ ] Direct integration guidance for NMC grievance channels

## 📄 Licence

MIT — see [LICENSE](LICENSE).

---

Built by [Amritanshu](https://github.com/amritanshum1005-bot) · Part of an AI-for-good project series alongside [TrueGreen AI](https://github.com/amritanshum1005-bot/greenwashing-checker)
