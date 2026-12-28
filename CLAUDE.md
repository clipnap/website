# Clipnap website

The public site at clipnap.com. Next.js static export, Tailwind, Motion, Lenis. Hosted on GitHub Pages, so this repository is public: no secrets, nothing from the private app repository except what visitors may read.

## Commands
- `npm run dev`: local site on http://localhost:3100
- `npm test`: the demo's cutting logic
- `npm run build`: type check and the finished site in `out/`

## Content rules
- Clipnap is in development. Never present an unfinished feature as available. What works is listed once, in `src/app/page.tsx` (`standing`), with a date.
- The company is Edgewise Software LLC. Name, address and email live only in `src/company.ts` and must match the D-U-N-S record and the store accounts.
- The legal pages describe what the app really does with data. When the app starts collecting something new, change `privacy` first and move its date.
- No payments, logins, forms, cookies, analytics or requests to other servers. GitHub Pages forbids the first two, and the privacy page promises the rest.
- Links are plain `<a>`. `next/link` asks for prefetch files that the static export names differently, and every page is small anyway.
- Simple English, short sentences, "you".

## Design
- Idea: the site is an edit. The headline is a transcript you can cut, scrolling the second section scrubs a timeline, night (the moon, which is also the C and the logo) turns into day.
- Colours: plum `#1B1320` (night, text), white, raspberry `#D91F63` for the main button, the playhead and one full band. Pink `#F0A3BD` and yellow `#F0B93A` only inside the drawings.
- Type: Archivo, stretched wide and heavy, for headings. Figtree, the app's font, for everything else. Never Inter or Roboto.
- No stock icons, no three-column feature cards with checkmarks, no small capital labels above headings.
- Motion only where something is cut, played or scrubbed. All of it stops under `prefers-reduced-motion`.
