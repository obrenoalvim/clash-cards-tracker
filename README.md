English | [Português](README.pt.md)

# Clash Cards Tracker

[![CI](https://github.com/obrenoalvim/clash-cards-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/obrenoalvim/clash-cards-tracker/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Live:** [clash-cards-tracker.vercel.app](https://clash-cards-tracker.vercel.app/)

A React + TypeScript web app for tracking your card collection from the **Clash of Cards** event, Season 2 (Clash of Clans, January 1 to 31, 2027). Search, filter, and mark the cards you already have — everything saved locally in your browser, no backend.

## Overview
- A grid with the event's 61 cards (24 Common Equipment, 19 Epic Equipment, 12 Pets and 6 Heroes), with real icons resolved via the Fandom Wiki API.
- Language selector (EN/PT/ES) in the header — card names stay in English (as in the game), the rest of the interface translates.
- Click anywhere on a card to mark it as collected; use +/- to record duplicates.
- Overall progress, per-category progress, and reward milestones (10/20/30/40/50/61 cards), mirroring the event's numbers.
- Share your collection via link (state encoded in the URL, no server).

## Features
- Search by card or hero name and filters by status (all / collected / missing) and category.
- Local persistence via `localStorage` — your collection stays saved when you close the browser.
- Read-only share link (`#c=...`) to show your collection to someone else. Whoever opens it sees which trades they can make with you.
- Up to 10 accounts, with trade suggestions between them.
- Collection reset with undo.

## Tech stack
- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3
- lucide-react (icons)
- Card art from the [Clash of Clans Wiki](https://clashofclans.fandom.com)
- One static page per language (`/`, `/pt/`, `/es/`), generated at build time by `src/seo.ts`

## Requirements
- Node.js 18+ (recommended for Vite 5)
- npm

## Install & run
```bash
# Install dependencies
npm install

# Dev server
npm run dev
# Open http://localhost:5173

# Production build
npm run build

# Preview the build
npm run preview

# Lint, type check and tests
npm run lint
npm run typecheck
npm run test
```

## Project structure
```
.
├─ index.html
├─ package.json
├─ src/
│  ├─ App.tsx                 # UI: header, filters, card grid, progress
│  ├─ main.tsx                # App bootstrap
│  ├─ seo.ts                 # Per-language pages and structured data
│  ├─ index.css                # Tailwind + global styles
│  ├─ data/
│  │  └─ cards.ts             # The 61 cards, category metadata and rewards
│  └─ vite-env.d.ts
├─ tailwind.config.js
├─ postcss.config.js
├─ tsconfig*.json
└─ eslint.config.js
```

## Available scripts
- `dev`: starts the Vite dev server
- `build`: generates the production bundle
- `preview`: serves the production build locally
- `lint`: runs ESLint
- `typecheck`: runs `tsc --noEmit`
- `test`: runs the tests (Vitest) — currently covers the integrity of the 61-card roster

## Notice
Fan-made project, not affiliated with Supercell. Clash of Clans is a registered trademark of Supercell. Card icons come from the [Clash of Clans Wiki](https://clashofclans.fandom.com/wiki/Clash_of_Cards) (Fandom).

## License
[MIT](LICENSE)
