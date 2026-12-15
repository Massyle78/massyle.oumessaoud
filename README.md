# Massyle Oumessaoud — Portfolio

Personal portfolio with an "editorial tech" look, built with [Vite](https://vite.dev) and vanilla JavaScript (no framework, no runtime dependencies).

Live at **https://app.massyle-oumessaoud.cloud** (English, default) and **https://app.massyle-oumessaoud.cloud/fr/** (French).

## Getting started

Requires Node.js 22 (see `.nvmrc`).

```bash
npm install
npm run dev       # dev server on http://localhost:3000
npm run build     # production build in dist/
npm run preview   # serve the production build locally
```

## Quality checks

```bash
npm run lint      # ESLint + Stylelint + html-validate + Prettier check
npm test          # tests for the KPI / Core Stack generator
npm run format    # auto-format JS, CSS, JSON, Markdown and YAML
```

CI runs `npm run lint`, `npm test` and `npm run build` on every pull request and push. Pushes to `main` are then deployed to GitHub Pages.

## Project structure

```
├── index.html                  # All page content (single page)
├── public/                     # Copied as-is: favicon, Open Graph image
├── vite-plugins/               # Build-time generation: KPIs, Core Stack, French page
├── src/
│   ├── assets/images/          # Site images (hashed and optimised by Vite)
│   ├── data/                   # KPI and Core Stack configuration
│   ├── i18n/fr.json            # French translations (English text -> French)
│   ├── css/main.css            # Design tokens + all styles (BEM class names)
│   └── js/
│       ├── main.js             # Entry point: initialises each feature
│       └── modules/            # One file per feature (theme, navigation, filters, …)
├── .github/workflows/deploy.yml
└── vite.config.js
```

## Editing content

- **Text, projects, experience:** edit `index.html` directly.
- **New project card:** copy an `<article class="project-card reveal" data-category="…">` block. `data-category` must match one of the filter buttons' `data-filter` values.
- **KPIs and Core Stack are generated at build time.** Don't edit them in `index.html`:
  - _KPIs_ (`src/data/kpis.js`): each is either counted from the page (`selector`) or a fixed `value`. "Peer-reviewed Publication" counts `<article class="pub-entry" data-kind="peer-reviewed">`, and "Hackathon Finals" counts project cards with `data-award="finalist"` (or `"winner"`). "Production Data Platforms" and "Countries Worked In" are fixed values: update the number there.
  - _Core Stack_ (`src/data/skills.js`): built from the tech tags on project cards (`project-card__stack`) and experience entries (`timeline__stack`). Just tag new work; if a tag is unknown, the build fails and names it, so you can add it to a domain (or `ALIASES` / `NOT_SKILLS`).
- **French translation:** English in `index.html` is the source; the build generates `/fr/` from `src/i18n/fr.json`, which maps each English sentence (inline HTML included) to its French version. When you add or change English text, the build fails and prints the exact entries to add to `fr.json`; a test also flags entries that are no longer used. Mark content that must never be translated (names, tech tags, brands) with `translate="no"`.
- **Images:** add a web-sized copy (about 1280 px wide, 4:3 for project cards) to `src/assets/images/` with a kebab-case name, and set `width`/`height` on the `<img>`. Keep large originals in the git-ignored `photos/` folder.
- **Colors:** design tokens are CSS custom properties at the top of `src/css/main.css` (`:root` for dark, `[data-theme='light']` for light).
- **Fonts:** Satoshi (headings) and Switzer (body) from [Fontshare](https://www.fontshare.com/).
- **Contact form:** posts to [Formspree](https://formspree.io/) (form ID in the `<form action>`).

## Features

- Light/dark theme, saved per visitor, applied before first paint
- Animated "neural network" hero canvas (pauses off-screen and in background tabs)
- Scroll reveals, metric count-up and project filtering
- Accessible: semantic landmarks, skip link, keyboard focus styles, `prefers-reduced-motion` support, and content that stays visible without JavaScript
- English / French with a switch in the nav; French is a real static page (`/fr/`) with `hreflang` links
- SEO: canonical URL, Open Graph and Twitter cards, JSON-LD `Person` data
- Easter egg: press <kbd>`</kbd> to open a terminal
