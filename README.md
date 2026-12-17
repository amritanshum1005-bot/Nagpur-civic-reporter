# 📍 Nagpur Civic Reporter

**Snap it. Map it. Get it fixed.**

A web app for reporting civic issues in Nagpur — potholes, garbage piles, broken streetlights, waterlogging and more. Take a photo, let AI classify the issue and its severity, pin it on a live map, and generate a ready-to-send complaint for the Nagpur Municipal Corporation.

## ✨ Features

- 📸 **Photo reporting** — camera capture or drag-and-drop upload, auto-compressed in the browser
- 🤖 **AI classification (optional)** — Google Gemini identifies the issue type, severity (1–5) and writes a description from the photo. Bring your own free API key; it is stored only in your browser
- 🗺️ **Live issue map** — Leaflet + OpenStreetMap, colour-coded by severity/status, click or drag to pin the exact location, GPS support
- 🧾 **Report feed** — filter by category, mark resolved, delete, with live stats (total / open / high-severity / resolved)
- 📨 **Complaint generator** — one click creates a formal, ready-to-send complaint letter with location coordinates, copyable for the NMC grievance portal, email or social media
- 💾 **No backend** — reports persist in `localStorage`; deploy anywhere static

## 🛠️ Tech stack

- HTML, CSS, vanilla JavaScript (no build step)
- [Leaflet](https://leafletjs.com/) + OpenStreetMap for maps
- [Google Gemini API](https://ai.google.dev/) for optional photo classification

## 🚀 Run locally

```bash
git clone https://github.com/amritanshum1005-bot/nagpur-civic-reporter.git
cd nagpur-civic-reporter
# any static server works, e.g.:
npx serve .
# then open http://localhost:3000
```

Or simply open `index.html` in a browser (geolocation/camera work best over `https://` or `localhost`).

## 🌐 Deploy free

- **GitHub Pages:** Settings → Pages → Deploy from branch `main` / root
- **Vercel / Netlify:** import the repo, no build command, output directory = root

## 🗺️ Roadmap

- [ ] Backend + database (shared public reports instead of localStorage)
- [ ] User accounts and upvoting ("I face this too")
- [ ] Ward-wise analytics dashboard for Nagpur's 10 zones
- [ ] Before/after photos when an issue is resolved
- [ ] Hindi/Marathi language support
- [ ] Direct integration guidance for NMC grievance channels

## 📄 Licence

MIT — see [LICENSE](LICENSE).

---

Built by [Amritanshu](https://github.com/amritanshum1005-bot) · Part of an AI-for-good project series alongside [TrueGreen AI](https://github.com/amritanshum1005-bot/greenwashing-checker)
