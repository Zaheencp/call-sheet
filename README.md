# Film Call Sheet

A tiny, mobile-first Film Call Sheet web application built with **Vite**, **React**, **TypeScript**, and **Tailwind CSS**.

Designed with a crisp, flat, utilitarian production-sheet aesthetic for rapid scheduling on set, instant zero-backend URL sharing, and clean A4/mobile printing.

## Live Demo

- **Live Link:** `<!-- TODO: Add deployed URL (e.g. Vercel / Netlify / GitHub Pages) -->`

## Screenshots

- **Edit Mode (Mobile / Desktop):** `<!-- TODO: Add screenshot -->`
- **Crew View (High-Contrast On-Set View):** `<!-- TODO: Add screenshot -->`
- **Print / PDF Output:** `<!-- TODO: Add screenshot -->`

## Features

- **Shoot Info Header:** Editable Shoot Date, Location, and 24-hour `HH:MM` General Call Time picker.
- **Scenes & Cast Management:** Quickly add and delete scenes (Scene #, Short Description, 24h Time) and cast members (Character, Actor Name, 24h Call Time).
- **Unified Chronological Call Sheet:** Merges General Call, Cast Call Times, and Scenes into a single strictly sorted 24-hour timeline with category filtering (`All` / `Cast` / `Scenes`).
- **Edit Mode vs. Crew View:** Toggle between editable setup and a high-contrast, read-only Crew View optimized for checking on a phone on set.
- **Zero-Backend Persistence & Sharing:**
  - Auto-saves and restores state from `localStorage`.
  - **Share Link** encodes the full JSON state as UTF-8 Base64 in `?sheet=...` and copies the URL to the clipboard; opening a shared URL automatically hydrates the call sheet.
  - **Print / Save PDF** formats a clean A4 production sheet using Tailwind `print:` utilities.
  - Pre-populated realistic sample data on first visit, plus **Load Sample** and **Clear All** actions.

## Getting Started

### Prerequisites

- Node.js 20+ and npm

### Installation & Local Development

```bash
npm install
npm run dev
```

### Run Unit Tests

```bash
npm test
```

### Type-Check & Production Build

```bash
npm run build
```

## Architecture

```text
src/
├── types/
│   └── callSheet.ts          # Domain & timeline TypeScript interfaces
├── utils/
│   ├── storage.ts            # localStorage, UTF-8 Base64 URL sharing, timeline merge/sort/filter
│   └── storage.test.ts       # Vitest unit tests for sorting, tie-breaking, and URL round-trips
├── components/
│   ├── TimePicker24.tsx      # Locale-independent 24-hour HH:MM picker
│   ├── ShootHeaderForm.tsx   # Shoot Info editor + Crew/Print read-only header
│   ├── ItemForms.tsx         # Add Scene & Add Cast Member forms
│   └── TimelineView.tsx      # Chronological timeline with filter bar & row actions
├── App.tsx                   # State initialization, persistence hooks, toolbar actions
└── main.tsx                  # React entry point
```

## AI Usage Notes

- `<!-- TODO: Document how AI tools were used during scaffolding, code generation, and testing -->`

## Scope & Trade-offs

- **Zero-backend URL sharing (`?sheet=`):** Enables instant sharing without accounts or a database. Trade-off: very large shoots with dozens of scenes produce longer URLs; for multi-day or multi-department productions, URL compression (e.g., `lz-string`) or a lightweight backend store would be preferable.
- **Explicit 24-hour `<select>` time picker (`TimePicker24`):** Guarantees consistent `HH:MM` 24-hour display across all OS locales (unlike native `<input type="time">`, which falls back to 12-hour AM/PM in some browser/OS locales).
- **Single-day focus:** Scoped to a single shoot day with core General Call, Cast, and Scene rows so the UI stays fast and clutter-free on mobile screens.
