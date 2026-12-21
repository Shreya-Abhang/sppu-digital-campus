# SPPU Digital Campus

**A Modern University Information & Student Resource Portal**

> **Important Disclaimer:** This is an **independent, student-developed educational project** created for the **AI-Powered Web Design and Prompt Engineering Challenge 2026–27** (Topic: *Smart Campus / College Information Portal*). It is **NOT** the official Savitribai Phule Pune University (SPPU) website and is not operated, managed, approved, or endorsed by SPPU.
> For official admissions, exams, circulars, and university records, please visit **[www.unipune.ac.in](https://www.unipune.ac.in)**.

---

## Live Deployment

- **Vercel Live URL:** `https://YOUR-VERCEL-PROJECT.vercel.app` *(update after connecting GitHub repo to Vercel)*
- **GitHub Repository:** `https://github.com/YOUR-USERNAME/sppu-digital-campus` *(update after pushing)*

---

## Key Features Implemented

1. **Cinematic Luxury Academic Homepage** — Deep navy, white, muted gold, and subtle cyan design system with sticky glass navigation, scroll spy, dark/light mode (`localStorage`), and authentic SPPU Main Building photography.
2. **About SPPU** — Verified historical milestones (1864 Main Building, 10 Feb 1949 founding, 411-acre campus, 2014 renaming), Vision & Mission statements, and explicit independent project disclaimer.
3. **Faculties & Departments** — Interactive cards for Science & Technology, Commerce & Management, Humanities, and Interdisciplinary Studies with searchable department detail modals.
4. **Admissions & Academics** — Tabbed overview of UG, PG, and Doctoral/Diploma pathways (zero invented dates, fees, or cutoffs; links to official site).
5. **Smart Notice Board (Demo)** — Categories (`Examinations`, `Admissions`, `Circulars`, `Events`, `General`), live keyword search, detail modals, and `localStorage` bookmarks.
6. **Events & Workshops (Demo)** — Seminars, workshops, competitions, cultural festivals, research events, and guest lectures with frontend-only demo registration persisted in `localStorage`.
7. **Interactive Academic Calendar** — Monthly calendar with previous/next navigation, clickable dates, and highlighted SPPU Foundation Day (10 Feb 1949) alongside illustrative dates.
8. **University Facilities** — Jayakar Library, science laboratories, research centres, performing arts venues, heritage gardens, and student support with authentic SPPU photographs.
9. **Premium Photo Gallery** — 13 authentic Creative Commons photographs of SPPU from Wikimedia Commons with category filters and a lightbox supporting next/previous buttons and keyboard arrow keys.
10. **Interactive Campus Explorer** — Clickable schematic campus map with landmark pins, preview cards, and quick-select chips (explicitly labelled as illustrative, not an official GIS map).
11. **Digital University Prospectus** — Printable brochure with a **Print / Save as PDF** button and dedicated `@media print` stylesheet.
12. **Student Corner & Demo Dashboard** — Official links hub plus a live frontend dashboard displaying bookmarked notices, registered demo events, and calendar previews.
13. **Global Search (`Ctrl + K`)** — Instant search across sections, faculties, departments, notices, events, facilities, and resources.
14. **Contact & Support (Demo)** — Client-side validated inquiry form with live character counter (`0 / 400`). No data is transmitted to any server.
15. **Accessibility & Polish** — Skip link, visible focus states, keyboard Escape/arrow support, reduced-motion support, toast notifications, back-to-top button, mobile drawer, and custom `404.html`.

---

## Technology Stack

- **HTML5** (semantic landmarks, ARIA roles, print-ready brochure markup)
- **CSS3** (custom properties/tokens, light & dark themes, Grid/Flexbox, glassmorphism, `@media print`, responsive breakpoints)
- **Modular Vanilla ES6 JavaScript** (`js/icons.js`, `js/data.js`, `js/app.js`)
- **Zero backend / zero database / zero paid APIs / zero build dependencies** — opens directly in any modern browser and deploys immediately as a static site on Vercel.

---

## Project Structure

```text
sppu-digital-campus/
├── index.html                   # Main portal (all 16 sections + modals/drawers)
├── 404.html                     # Branded custom 404 page
├── vercel.json                  # Static Vercel deployment config
├── .gitignore                   # Ignores OS/editor/env/temp files
├── README.md                    # Documentation & deployment guide
├── PROMPT_ENGINEERING_LOG.md    # Competition Prompt Engineering Log
├── AI_USAGE_DECLARATION.md      # Honest AI assistance disclosure
├── css/
│   ├── tokens.css               # Light & Dark mode design tokens
│   ├── styles.css               # Layout, header, hero, stats, print styles
│   └── components.css           # Cards, modals, calendar, explorer, responsive rules
├── js/
│   ├── icons.js                 # Offline-ready inline SVG icon library
│   ├── data.js                  # Verified SPPU facts & labelled demo data
│   └── app.js                   # Interactive portal logic & localStorage state
└── assets/
    └── images/                  # 13 authentic Wikimedia Commons SPPU photos + CREDITS.txt
```

---

## Local Setup

Because this project uses pure HTML5, CSS3, and ES6 JavaScript with no build step:

1. **Direct open:** Double-click `index.html` to open in Chrome, Edge, or Firefox.
2. **Recommended local server (optional):**
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`.

---

## Publishing to GitHub (Public Repository)

```bash
git init
git add .
git commit -m "feat: build SPPU Digital Campus portal with 16 sections and authentic SPPU photos"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/sppu-digital-campus.git
git push -u origin main
```

---

## Deploying to Vercel

1. Sign in to [vercel.com](https://vercel.com) using your GitHub account.
2. Click **Add New → Project** and select your public `sppu-digital-campus` repository.
3. Keep settings as static defaults:
   - **Framework Preset:** `Other`
   - **Build Command:** *(leave empty)*
   - **Output Directory:** `.` (root)
4. Click **Deploy**.
5. Vercel will generate a live public HTTPS URL (e.g., `https://sppu-digital-campus.vercel.app`) and automatically use `vercel.json` and `404.html`.

---

## Photo Credits & Licensing

All 13 campus photographs in `assets/images/` are authentic **Savitribai Phule Pune University** photographs sourced from **Wikimedia Commons** under Creative Commons licenses (CC BY 4.0 / CC BY-SA 3.0 / CC BY-SA 4.0). Full author names, license names, and source URLs are listed in [`assets/images/CREDITS.txt`](assets/images/CREDITS.txt).
