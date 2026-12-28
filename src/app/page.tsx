
import { company } from '@/company';
import { Copy } from '@/components/copy';
import { Footer, Header } from '@/components/frame';
import { Mark } from '@/components/logo';
import { Scrub } from '@/components/scrub';
import { Demo } from '@/demo/demo';

const rules = [
  ['Your footage stays as you filmed it', 'An edit is a list of changes next to your video. Your original file is never altered.'],
  ['Every change has an off switch', 'You see what was changed and why, and you can turn any of it off or bring it back.'],
  ['What you change by hand is yours', 'Your own edits are locked. A new round of automatic editing leaves them alone.'],
  ['You decide how much runs by itself', 'Do it all yourself, approve each step, or let it post on its own once you trust it.'],
  ['No Clipnap logo on your videos', 'They are your videos. We put no mark on them.'],
];

const goals = [
  ['Edit my videos', 'Add your clips and get three versions of the video, each with the reason behind it. Pick one, change it, or start from your own description.'],
  ['Post for me', 'The caption, the hashtags, the cover and the time are ready when the video is. Approve with one tap, or let it run by itself.'],
  ['Come up with ideas', 'Every week brings new ideas for your topic, each with a first line, a list of shots and why it could work.'],
  ['Show me what works', 'One short summary a week: what went well, what did not, and one thing to do next.'],
  ['Run my clients’ accounts', 'Each brand has its own profile, tone, calendar and results, so nothing gets mixed up.'],
];

// Fixed places, so the server and the browser draw the same sky.
const stars = Array.from({ length: 44 }, (_, i) => ({
  left: `${(i * 61.8) % 100}%`,
  top: `${(i * 37.3) % 82}%`,
  size: 1.5 + (i % 3),
  delay: `${-(i * 0.7) % 5}s`,
}));

export default function Home() {
  return (
    <>
      <Header night />
      <main id="content">
        <div className="relative isolate overflow-hidden bg-plum pt-20">
          <div aria-hidden="true" className="absolute inset-x-0 top-96 bottom-0 -z-10 lg:top-0 lg:left-[54%]">
            {stars.map(({ left, top, size, delay }) => (
              <i key={left} className="star absolute rounded-full bg-mist/70" style={{ left, top, width: size, height: size, animationDelay: delay }} />
            ))}
          </div>
          <Demo />
        </div>
        <Scrub />

        <div aria-hidden="true" className="overflow-hidden bg-sun py-5 text-plum sm:py-7">
          <p className="slide display w-max text-[clamp(2.6rem,8vw,7.5rem)] whitespace-nowrap line-through decoration-raspberry decoration-[0.09em]">
            um, uh, you know, like, so, basically, I mean, er, kind of, right?
          </p>
        </div>

        <section aria-labelledby="rules" className="gutter grid gap-x-[6vw] gap-y-10 py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:py-36">
          <div className="lg:sticky lg:top-16 lg:self-start">
            <h2 id="rules" className="wipe display text-[clamp(2.3rem,5.2vw,5.5rem)]">
              It helps. You stay in charge.
            </h2>
          </div>
          <dl>
            {rules.map(([rule, why]) => (
              <div key={rule} className="draw relative py-7 last:pb-0 before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:origin-left before:bg-plum">
                <dt className="font-display text-[clamp(1.4rem,2.2vw,2rem)] leading-tight font-bold tracking-tight text-balance">{rule}</dt>
                <dd className="mt-2 max-w-[52ch] text-lg text-slate">{why}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="goals" className="gutter bg-plum py-24 text-moon lg:py-32">
          <h2 id="goals" className="text-xl font-semibold text-mist">
            What do you want off your plate?
          </h2>
          <div className="mt-6">
            {goals.map(([goal, answer], index) => (
              <details key={goal} name="goals" open={index === 0} className="group border-t border-violet last:border-b">
                <summary className="display flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[clamp(1.8rem,5.4vw,5rem)] transition-[color,padding] duration-300 group-open:text-blush hover:pl-[2vw] hover:text-blush [&::-webkit-details-marker]:hidden">
                  {goal}
                  <svg viewBox="0 0 24 24" className="size-[0.6em] flex-none transition-transform group-open:rotate-90" fill="currentColor" aria-hidden="true">
                    <path d="M7 4.5v15l12-7.5z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                  </svg>
                </summary>
                <p className="max-w-[52ch] pb-8 text-xl leading-normal">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="write" className="gutter relative isolate overflow-hidden bg-raspberry py-24 text-white lg:py-32">
          <Mark play="var(--color-plum)" className="roll absolute -right-[4vw] -bottom-[6vw] -z-10 w-[min(44vw,40rem)] text-white opacity-25 lg:opacity-100" />
          <h2 id="write" className="wipe display text-[clamp(2.3rem,5.2vw,5.5rem)]">
            Be the first to try it
          </h2>
          <p className="mt-6 max-w-[48ch] text-xl leading-normal">
            Clipnap is coming soon to the App Store and Google Play. Write to us and we will tell you when you can get it.
          </p>
          <a
            href={`mailto:${company.email}`}
            className="mt-9 inline-block font-display text-[clamp(1.5rem,4.4vw,3.6rem)] leading-tight font-extrabold tracking-tight underline decoration-[0.06em] underline-offset-[0.14em] hover:text-plum">
            {company.email}
          </a>
          <div className="mt-6">
            <Copy text={company.email} />
          </div>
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
