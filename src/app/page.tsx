
import { company } from '@/company';
import { Footer, Header } from '@/components/frame';
import { Scrub } from '@/components/scrub';
import { Demo } from '@/demo/demo';

const rules = [
  ['Your footage stays as you filmed it', 'An edit is a list of changes next to your video. Your original file is never altered.'],
  ['Every change has an off switch', 'You see what was changed and why, and you can turn any of it off or bring it back.'],
  ['What you change by hand is yours', 'Your own edits are locked. A new round of automatic editing leaves them alone.'],
  ['You decide how much runs by itself', 'Do it all yourself, approve each step, or let it post on its own once you trust it.'],
  ['No Clipnap logo on your videos', 'They are your videos. We put no mark on them.'],
];

// What is true on this date. Move a line only after it was seen working.
const standing = [
  {
    title: 'Works in our test version',
    look: 'bg-plum text-moon',
    items: ['Signing in with a code sent by email', 'Choosing what you need help with', 'Connecting an Instagram Business or Creator account', 'English and Croatian'],
  },
  {
    title: 'Being built now',
    look: 'bg-pink text-plum',
    items: ['Cutting video by editing its words', 'Preview on the phone', 'Captions', 'Posting to Instagram, tried so far with one photo'],
  },
  {
    title: 'Comes after that',
    look: 'border-2 border-line text-plum',
    items: ['Captions for posts, planning and scheduling', 'Results and what to do next', 'Release on the App Store and Google Play', 'More networks'],
  },
];

export default function Home() {
  return (
    <>
      <Header night />
      <main id="content">
        <div className="overflow-hidden bg-plum pt-20">
          <Demo />
        </div>
        <Scrub />

        <section aria-labelledby="rules" className="gutter grid gap-x-[6vw] gap-y-10 py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:py-36">
          <div className="lg:sticky lg:top-16 lg:self-start">
            <h2 id="rules" className="display text-[clamp(2.3rem,5.2vw,5.5rem)]">
              It helps. You stay in charge.
            </h2>
            <p className="mt-6 max-w-[36ch] text-lg text-slate">These are the rules we are building Clipnap by.</p>
          </div>
          <dl>
            {rules.map(([rule, why]) => (
              <div key={rule} className="border-t-2 border-plum py-7 last:pb-0">
                <dt className="font-display text-[clamp(1.4rem,2.2vw,2rem)] leading-tight font-bold tracking-tight text-balance">{rule}</dt>
                <dd className="mt-2 max-w-[52ch] text-lg text-slate">{why}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="standing" aria-labelledby="standing-title" className="gutter pb-24 lg:pb-36">
          <h2 id="standing-title" className="display max-w-[16ch] text-[clamp(2.3rem,5.2vw,5.5rem)]">
            What works today, and what doesn’t yet
          </h2>
          <p className="mt-6 max-w-[56ch] text-lg text-slate">
            As of December 28, 2026. You cannot download Clipnap yet, and nothing is for sale.
          </p>
          <div className="mt-12 grid gap-1.5 lg:grid-cols-[1.1fr_1.5fr_2fr]">
            {standing.map(({ title, look, items }) => (
              <div key={title} className={`rounded-2xl p-6 sm:p-8 ${look}`}>
                <h3 className="font-display text-2xl font-bold tracking-tight">{title}</h3>
                <ul className="mt-5 grid gap-3 text-lg leading-snug">
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="write" className="gutter bg-raspberry py-24 text-white lg:py-32">
          <h2 id="write" className="display text-[clamp(2.3rem,5.2vw,5.5rem)]">
            Want to try it early?
          </h2>
          <p className="mt-6 max-w-[48ch] text-xl leading-normal">
            Write to us and say what you film. We answer when there is a version to test.
          </p>
          <a
            href={`mailto:${company.email}`}
            className="mt-9 inline-block font-display text-[clamp(1.5rem,4.4vw,3.6rem)] leading-tight font-extrabold tracking-tight underline decoration-[0.06em] underline-offset-[0.14em] hover:text-plum">
            {company.email}
          </a>
          <p className="mt-12 text-lg">
            Clipnap is made by {company.name}, {company.city}.{' '}
            <a href="/contact" className="font-bold underline underline-offset-4">
              Company details
            </a>
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
