# TSUGU — kintsugi studio landing page

A single-screen React + TypeScript build of a kintsugi / ceramic repair studio hero.
The bowl is a photograph with its background cut away: bowl.webp is an RGBA image whose
alpha follows the photo luminance, embedded as a data URI in src/bowlAsset.ts so the page
stays a single self-contained file.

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
