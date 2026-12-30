# Clipnap website

The public site at clipnap.com. Next.js static export, Tailwind, Motion, Lenis. Hosted on GitHub Pages, so this repository is public: no secrets, nothing from the private app repository except what visitors may read.

## Commands
- `npm run dev`: local site on http://localhost:3100
- `npm test`: the cutting logic of the opening and the steps
- `npm run build`: type check and the finished site in `out/`

## Content rules
- The home page presents Clipnap as a finished product: no "planned" or "being built" labels and no progress list. The owner decided this on 2026-12-28.
- It shows every feature, also those that come after the app's first version (trend radar, YouTube Shorts and TikTok, answers to comments, clip bank, client approval, team roles) and photo editing, which is not in the app plan yet. The owner chose this on 2026-12-28. Before the app goes live, check `features` and `steps` in `src/story/texts.ts` against what it really does and take out the rest.
- Until the app is in the stores, "Coming soon" stays in the headline text and above the email address. Never claim users, reviews, results or a download that does not exist.
- The legal pages are the exception: they say what is true today, because Meta and Apple compare them with the app.
- The company is Edgewise Software LLC. Name, address and email live only in `src/company.ts` and must match the D-U-N-S record and the store accounts.
- When the app starts collecting something new, change `privacy` first and move its date.
- No payments, logins, forms, cookies, analytics or requests to other servers. GitHub Pages forbids the first two, and the privacy page promises the rest.
- Links are plain `<a>`. `next/link` asks for prefetch files that the static export names differently, and every page is small anyway.
- Simple English, short sentences, "you".

## Design
- Idea: the site is an edit. The headline is a transcript that gets cut (its words are not clickable, the owner found that confusing), scrolling the steps scrubs a timeline, night (the moon, which is also the C and the logo) turns into day.
- Colours: plum `#1B1320` (night, text), white, raspberry `#D91F63` for the main button, the playhead and one full band. Pink `#F0A3BD` and yellow `#F0B93A` only inside the drawings.
- Type: Archivo, stretched wide and heavy, for headings. Figtree, the app's font, for everything else. Never Inter or Roboto.
- No stock icons, no three-column feature cards with checkmarks, no small capital labels above headings.

## The steps (`src/story/`, from a colleague's proposal of 2026-12-28)
- One idea, picked in the first step, travels through all seven. `story.tsx` holds what the visitor chose, `texts.ts` every text and example, one file per step.
- `journey.tsx`: on wide screens all steps share one stage. Scrolling moves one phone and one moon between places marked `data-dock` and `data-moon`, and each new colour grows out of the phone. Steps without a `data-moon` leave the moon small in the corner. In the calendar the phone becomes the planned video. On tablets, and with "reduce motion" on a computer, the steps are stacked and each has its own phone.
- On the stage one scroll is exactly one step, however long or hard it is (`snap.ts` tells a new scroll from a trackpad's tail). Stacked steps scroll freely.
- Keep it calm, the owner asked for that on 2026-12-29: a step has a title, one short text, one hint and one thing to try. Details belong in the "All features" list.
- Phones (`feed:`, up to 639 px wide) have their own version: every step is one full screen of colour, one below the other, and one swipe goes to the next one, as in TikTok (CSS scroll snapping only, no script). The body scrolls there, not the window, one pixel taller than the window (shorter leaves a white line), so Chrome keeps its address bar and no screen changes height mid-swipe; `scrollY` is always 0. Whatever can be dragged on a phone needs `touch-pan-y`, or it swallows the swipe. After the last step comes `.rest`, which scrolls freely. A screen has a title, one short line (`short` in `texts.ts`), one picture up to the edges and one thing to press. No drawn phone, no hint, no tabs except Film/Talk/Draw and Video/Photo, which lie over the picture. What a phone leaves out has `feed:hidden`.
- Two phone versions failed on 2026-12-29: "swipe up like Reels" (it felt buggy because the page was too heavy to scroll, and screens were cluttered) and one shared screen with a "Next" button (the owner called it very bad). On 2026-12-30 the owner liked the clean screens and asked for the TikTok swipe on top of them. Do not bring back tapping through steps, and add nothing to a screen without taking something away.
- A phone redraws every block in which something moved, so there: `will-change` only on what moves, no script on every frame, no clip paths, shadows or WebGL that move while scrolling. Desktop device emulation hides all of this. Check changes for phones in Chrome on the Android emulator (start it with `-read-only`, the app project uses the same one).
- What the phone shows is written inside its step with `<InPhone>`, which puts it on the travelling phone or in the step itself. Style the stage with the `wide:` variant. The owner likes the computer version as it is: a change for phones must not touch it.
- Everything is an example and nothing leaves the page: the camera and microphone buttons never use the real ones. The note "The screens, trends and numbers are examples" stays.
- Drawings from the app draft are files in `public/art/`.

## Movement (the owner asked for more of it on 2026-12-28; no sound)
- `data-look` makes an element follow the pointer. Headings, lines and the yellow word strip (the owner likes it) move with CSS scroll animations in `globals.css`; browsers without them show the finished state.
- Opening: the raw clip plays for 2.8 seconds, then the filler words and pauses are struck out one by one and the gaps close at once. "Edit it for me" plays it again.
- An endless animation has to be in the `data-away` list in `globals.css`, so it stops while its step is off screen.
- Whatever can be dragged also works with the keyboard. With "reduce motion" on, nothing moves by itself.
