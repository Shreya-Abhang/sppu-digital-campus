# Prompt Engineering Log

**Project:** SPPU Digital Campus — A Modern University Information & Student Resource Portal  
**Competition:** AI-Powered Web Design and Prompt Engineering Challenge 2026–27  
**Topic:** Smart Campus / College Information Portal  

This log documents the key prompts used during development, their purpose, and the manual review/verification steps performed.

---

## Iteration 1 — Initial Vision, Design System & Core Architecture

- **Prompt Summary:** Requested transforming/building the SPPU Digital Campus portal with a Luxury Academic visual identity (deep navy blue, white, muted gold, subtle cyan), cinematic hero (`"Explore Knowledge. Discover Opportunities. Shape Your Future."`), verified About SPPU content, interactive Faculties & Departments cards, clear independent-project disclaimer, and no invented statistics/achievements.
- **Purpose:** Establish the visual design tokens, trustworthy institutional framing, authentic photography sourcing strategy, and core responsive layout.
- **Outcome:** Created `css/tokens.css`, `css/styles.css`, `css/components.css`, `js/icons.js`, `js/data.js`, `js/app.js`, and `index.html`. Researched public SPPU facts (1864 Main Building, 10 Feb 1949 founding, 411-acre campus, 4 faculties, 3 jurisdiction districts) and downloaded authentic Creative Commons SPPU photos from Wikimedia Commons.

---

## Iteration 2 — Runtime & Stack Alignment

- **Prompt Decision:** Since Node.js/npm was not installed on the local machine, selected pure **HTML5 + CSS3 + modular ES6 JavaScript** with zero build step and zero paid dependencies.
- **Purpose:** Ensure the project opens directly in any browser, stays easy to explain during a BCS technical viva, and deploys smoothly as a static site on Vercel.
- **Student Verification:** Verified project opens cleanly with no build tooling required and uses readable modular files (`icons.js`, `data.js`, `app.js`).

---

## Iteration 3 — Full Master Prompt Expansion (All 16 Sections & Repository Prep)

- **Prompt Summary:** Requested completing all 16 required portal sections and features without asking repeated questions:
  - Dark/Light mode with `localStorage`
  - Admissions & Academics (UG/PG/Ph.D. without invented dates/fees)
  - Smart Notice Board (5 required categories, search, bookmarks)
  - Events & Workshops with frontend demo registration
  - Interactive Monthly Academic Calendar
  - University Facilities
  - Premium Photo Gallery (13 authentic SPPU photos, category filters, lightbox with prev/next & keyboard navigation)
  - Interactive Campus Explorer (illustrative schematic map)
  - Digital University Prospectus with Print / Save as PDF (`@media print`)
  - Student Corner & live Student Dashboard
  - Global Search (`Ctrl+K`)
  - Contact form with validation & live character counter
  - Custom `404.html`, `vercel.json`, `.gitignore`, `README.md`, `AI_USAGE_DECLARATION.md`
- **Purpose:** Deliver a complete, competition-ready static portal prepared for public GitHub upload and Vercel deployment.
- **Student Verification & Adjustments (IMPORTANT):**
  - Visually inspected downloaded Wikimedia Commons photos — caught that `Building in Potdar Sankul, SPPU.jpg` actually depicts **Lalit Kala Kendra (Gurukul)** rather than Commerce, so captions and faculty card images were corrected to ensure 100% truthful labeling.
  - Replaced placeholder/unverified details with official `unipune.ac.in` references and explicitly labelled all demo data (notices, events, calendar dates, schematic map coordinates, dashboard entries, and inquiry form).
  - Add any additional personal edits you make below before your viva!

---

## Personal Student Modifications (Fill In Before Submission)

- *Example:* Updated `README.md` with my real GitHub repository URL and Vercel live link.
- *Example:* Reviewed CSS variables in `css/tokens.css` and tested dark/light mode across desktop and mobile viewports.
- *Example:* Practiced explaining `localStorage` bookmark/registration logic inside `js/app.js` for the technical viva.
