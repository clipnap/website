# Clipnap website

The public site at clipnap.com. Next.js static export, Tailwind, Motion, Lenis. Hosted on GitHub Pages, so this repository is public: no secrets, nothing from the private app repository except what visitors may read.

## Commands
- `npm run dev`: local site on http://localhost:3100
- `npm test`: the demo's cutting logic
- `npm run build`: type check and the finished site in `out/`

## Content rules
- The home page presents Clipnap as a finished product: no "planned" or "being built" labels and no progress list. The owner decided this on 2026-12-28.
- Until the app is in the stores, "Coming soon" stays in the headline text and above the email address. Never claim users, reviews, results or a download that does not exist.
- The legal pages are the exception: they say what is true today, because Meta and Apple compare them with the app.
- The company is Edgewise Software LLC. Name, address and email live only in `src/company.ts` and must match the D-U-N-S record and the store accounts.
- When the app starts collecting something new, change `privacy` first and move its date.
- No payments, logins, forms, cookies, analytics or requests to other servers. GitHub Pages forbids the first two, and the privacy page promises the rest.
- Links are plain `<a>`. `next/link` asks for prefetch files that the static export names differently, and every page is small anyway.
- Simple English, short sentences, "you".

## Design
- Idea: the site is an edit. The headline is a transcript that gets cut (its words are not clickable, the owner found that confusing), scrolling the second section scrubs a timeline, night (the moon, which is also the C and the logo) turns into day.
- Colours: plum `#1B1320` (night, text), white, raspberry `#D91F63` for the main button, the playhead and one full band. Pink `#F0A3BD` and yellow `#F0B93A` only inside the drawings.
- Type: Archivo, stretched wide and heavy, for headings. Figtree, the app's font, for everything else. Never Inter or Roboto.
- No stock icons, no three-column feature cards with checkmarks, no small capital labels above headings.

## Movement (the owner asked for more of it on 2026-12-28)
- The six steps on the home page are small working screens (`src/components/sketches.tsx`). Everything in them is an example and nothing leaves the page: the record button never uses the visitor's camera.
- `data-look` makes an element follow the pointer. Headings, lines and the word strip move with CSS scroll animations in `globals.css`; browsers without them show the finished state.
- Opening: the raw clip plays for 2.8 seconds, then the filler words and pauses are struck out one by one and the gaps close at once. "Edit it for me" plays it again.
- Whatever can be dragged also works with the keyboard. With "reduce motion" on, nothing moves by itself.
