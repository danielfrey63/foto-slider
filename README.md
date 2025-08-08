# Foto Slider (Next.js + TypeScript)

A minimal Next.js (App Router) app to compare two photos with a vertical before/after slider. Drag-and-drop two images, move the slider, and toggle fullscreen for precise inspection.

## Features

- Before/After comparison with manual vertical slider
- Drag-and-drop upload for two images ("Vorher" / "Nachher")
- Top image revealed via CSS clip-path (perfect overlay alignment)
- Fullscreen toggle with accessible CTA and keyboard shortcut ("F")
- External SVG icons (arrows only); CTA background/border controlled by CSS variables
- Keyboard nudging (←/→) moves the slider

## Tech Stack

- Next.js 14 (App Router) + React 18 + TypeScript
- No external UI/slider libraries

## Getting Started

1) Install dependencies:

```
npm install
```

2) Start the dev server:

```
npm run dev
```

Open http://localhost:3000

3) Build for production:

```
npm run build
```

4) Start production server:

```
npm run start
```

## Scripts

- `npm run dev` – run Next.js dev server
- `npm run build` – production build
- `npm run start` – start production server
- `npm run lint` – run Next.js ESLint
- `npm run typecheck` – type-check with TypeScript (no emit)
- `npm run clean` – remove build/cache folders and node_modules (see note below)
- `npm run rebuild` – clean then build

> Note: The current `clean` script removes `node_modules`. After running it, execute `npm install` before `dev` or `build`. If you prefer to keep `node_modules`, change the script in `package.json` to not delete it.

## Keyboard & Accessibility

- Slider nudge: Left/Right arrow keys
- Fullscreen toggle: "F" key or CTA button
- ARIA labels on comparison area and CTA

## Project Structure (selected)

- `app/` – App Router entry (`layout.tsx`, `page.tsx`)
- `components/BeforeAfterSlider.tsx` – core comparison component
- `public/icons/` – external SVG icons for fullscreen enter/exit
- `app/globals.css` – global styles and CTA variables

## License

MIT
