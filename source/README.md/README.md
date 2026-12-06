# NAOSU — kintsugi studio landing page

A single-screen React + TypeScript build of a kintsugi / ceramic repair studio hero.
The bowl is drawn entirely in SVG (a projected vessel surface split into plates with
gold-filled seams), so the page carries no photography.

## Stack

- Vite 5, React 18, TypeScript (strict, no `any`)
- `vite-plugin-singlefile` inlines CSS and JS so the built `index.html` is one file
- Fonts: Cormorant Garamond (display) and Inter Tight (UI), loaded from Google Fonts

## Run

```bash
npm install
npm run dev        # local dev server
npm run typecheck  # tsc --noEmit
npm run build      # writes dist/index.html
```

## Layout

`src/App.tsx` holds the whole page: `TopBar`, `Left` (eyebrow, headline, lead, CTAs,
stats), `Right` (bowl + two annotation chips), `Marquee`, and the `Bowl` SVG. The bowl
geometry is generated: `bowlPt(alpha, theta)` projects points on the vessel surface,
`buildSeeds`/`clipPoly` build the plate mosaic with a convex Voronoi clip, and
`platePath`/`surfPath` return the surface patches and crack ribbons.

`src/styles.css` carries the design tokens (cream page, rust sliver, dark panel, gold)
and the responsive rules.
