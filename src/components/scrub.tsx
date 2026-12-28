'use client';
import { useEffect, useRef, useState } from 'react';

import { Speaker } from '@/components/speaker';

/** Sketches of the planned app, one per step. */
const Film = () => (
  <div className="relative mx-auto aspect-[4/5] w-full max-w-[26rem] overflow-hidden rounded-3xl">
    <Speaker talking={0.6} />
    <svg viewBox="0 0 100 125" className="absolute inset-0 size-full" fill="none" stroke="#fff" strokeWidth="1" aria-hidden="true">
      <path d="M8 20V8h12M80 8h12v12M92 105v12H80M20 117H8v-12" />
    </svg>
    <p className="absolute top-9 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-plum/80 px-3.5 py-1 font-bold text-white tabular-nums">
      <i className="size-2.5 rounded-full bg-raspberry" />
      0:42
    </p>
  </div>
);

const changes = [
  ['11 pauses cut', true],
  ['6 filler words cut', true],
  ['Captions, large', true],
  ['Slow zoom on the first line', false],
  ['Music, quiet under the voice', true],
] as const;
const EditSketch = () => (
  <div className="rounded-3xl bg-plum p-6 text-moon sm:p-8">
    <p className="display text-4xl">1:00 cut to 0:34</p>
    <ul className="mt-5">
      {changes.map(([name, on]) => (
        <li key={name} className={`flex items-center justify-between gap-4 border-t border-violet py-3.5 text-lg ${on ? '' : 'text-mist line-through'}`}>
          {name}
          <span className={`flex h-6 w-10 flex-none rounded-full p-[3px] ${on ? 'bg-raspberry' : 'bg-[#6d5c78]'}`}>
            <span className={`size-[18px] rounded-full bg-white ${on ? 'translate-x-4' : ''}`} />
          </span>
        </li>
      ))}
    </ul>
  </div>
);

const Write = () => (
  <div className="rounded-3xl bg-white p-6 text-xl leading-relaxed text-plum shadow-[0_30px_50px_-30px_#4a2447] sm:p-8">
    <p>
      I waited two years to buy a good grinder. Don’t. Grind right before you brew and even cheap beans taste better.{' '}
      <mark className="rounded bg-sun/50 px-1 text-plum">It also cures headaches.</mark>
    </p>
    <p className="mt-3 text-wine">#homecoffee #coffeetips</p>
    <p className="mt-6 rounded-2xl bg-petal p-4 text-base leading-normal">
      <b>Check this sentence.</b> It is a health claim. Try: “My mornings feel better too.”
    </p>
  </div>
);

const week = [
  ['Mon', []],
  ['Tue', [[52, 18, 'Reel']]],
  ['Wed', []],
  ['Thu', [[24, 14, 'Story'], [60, 18, 'Reel']]],
  ['Fri', []],
  ['Sat', [[34, 18, 'Reel']]],
  ['Sun', []],
] as const;
const Schedule = () => (
  <div className="grid h-[min(26rem,52vh)] min-h-72 grid-cols-7 overflow-hidden rounded-3xl bg-white text-plum">
    {week.map(([day, slots]) => (
      <div key={day} className="relative border-l border-line pt-3 text-center font-semibold first:border-l-0">
        {day}
        {slots.map(([top, height, name]) => (
          <span
            key={top}
            className={`absolute inset-x-[6%] grid place-items-center rounded-lg text-[0.8125rem] font-bold sm:text-base ${
              name === 'Reel' ? 'bg-raspberry text-white' : 'bg-pink'
            }`}
            style={{ top: `${top}%`, height: `${height}%` }}>
            {name}
          </span>
        ))}
      </div>
    ))}
  </div>
);

const Post = () => (
  <div className="flex items-end gap-5">
    <div className="aspect-[9/16] w-[46%] max-w-56 flex-none overflow-hidden rounded-3xl">
      <Speaker talking={0.2} />
    </div>
    <div className="pb-4 text-plum">
      <p className="display text-[clamp(1.5rem,7vw,2.25rem)]">Tonight, 7:30 PM</p>
      <p className="mt-3 text-lg">Everything is ready. Post it?</p>
      <p className="mt-5 inline-block rounded-[13px] bg-plum px-5 py-3 font-bold text-white">Yes, post it</p>
    </div>
  </div>
);

const Learn = () => (
  <figure>
    <svg viewBox="0 0 400 230" className="w-full" role="img" aria-label="A sketch of a chart: most viewers leave four seconds into the video.">
      <path d="M0 14C40 18 60 24 84 60C112 122 170 128 240 138S360 154 400 160V230H0Z" fill="#f9dde6" />
      <path d="M0 14C40 18 60 24 84 60C112 122 170 128 240 138S360 154 400 160" fill="none" stroke="#d91f63" strokeWidth="6" />
      <path d="M96 0V230" stroke="#1b1320" strokeWidth="2" strokeDasharray="5 6" />
      <circle cx="96" cy="84" r="9" fill="#1b1320" />
      <text x="112" y="40" fontSize="19" fontWeight="700" fill="#1b1320">
        Most people leave at 0:04
      </text>
      <text x="112" y="64" fontSize="16" fill="#5d5363">
        Say the tip first next time
      </text>
    </svg>
    <figcaption className="mt-4 text-lg text-slate">3 more posts until we can be sure about your best time to post.</figcaption>
  </figure>
);

const steps = [
  { name: 'Film', state: 'Planned', look: 'bg-violet text-moon', sketch: <Film />, title: 'You film', text: 'Talk to your phone the way you do now. Long pauses, false starts and “um” are fine.' },
  { name: 'Edit', state: 'Being built', look: 'bg-raspberry text-white', sketch: <EditSketch />, title: 'It makes the edit', text: 'Pauses and filler words go, captions and zooms come in. You can also say what you want changed, or do it all by hand.' },
  { name: 'Write', state: 'Planned', look: 'bg-pink text-plum', sketch: <Write />, title: 'It writes the caption', text: 'In your tone and the language you post in. A risky claim about health or money is flagged before anyone sees it.' },
  { name: 'Schedule', state: 'Planned', look: 'bg-sun text-plum', sketch: <Schedule />, title: 'It plans the week', text: 'Every post has a day and a time, in your time zone. Move them around as you like.' },
  { name: 'Post', state: 'Being built', look: 'bg-petal text-plum', sketch: <Post />, title: 'It posts, or asks first', text: 'Instagram comes first, other networks later. You choose whether a post waits for your OK.' },
  { name: 'Learn', state: 'Planned', look: 'bg-white text-plum', sketch: <Learn />, title: 'It tells you what worked', text: 'And uses it for the next video. When there are too few posts to know, it says so.' },
];

// Widths on the strip, as parts of the window.
const intro = 0.52;
const panel = 0.82;

/** On wide screens the steps lie on one long strip, and scrolling the page moves along it. Elsewhere they simply stack. */
export function Scrub() {
  const section = useRef<HTMLElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  const [distance, setDistance] = useState(0);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const query = matchMedia('(min-width: 1000px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)');
    const change = () => setWide(query.matches);
    change();
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);

  useEffect(() => {
    const element = strip.current!;
    if (!wide) {
      element.style.transform = '';
      return setDistance(0);
    }
    const resize = new ResizeObserver(() => setDistance(element.offsetWidth - document.documentElement.clientWidth));
    resize.observe(element);
    resize.observe(document.documentElement);
    return () => resize.disconnect();
  }, [wide]);

  useEffect(() => {
    if (!distance) return;
    const move = () => {
      const done = Math.min(1, Math.max(0, -section.current!.getBoundingClientRect().top / distance));
      strip.current!.style.transform = `translate3d(${-done * distance}px,0,0)`;
      // The line shows which step is in the middle of the window.
      const middle = Math.max(0, (done * distance) / innerWidth + 0.5 - intro) / panel;
      head.current!.style.left = `${(middle / steps.length) * 100}%`;
      setCurrent(Math.min(steps.length - 1, Math.floor(middle)));
    };
    move();
    addEventListener('scroll', move, { passive: true });
    return () => removeEventListener('scroll', move);
  }, [distance]);

  const jump = (index: number) => {
    const middle = (intro + panel * (index + 0.5) - 0.5) * innerWidth;
    scrollTo({ top: scrollY + section.current!.getBoundingClientRect().top + Math.min(middle, distance), behavior: 'smooth' });
  };

  return (
    <section ref={section} aria-labelledby="steps" className="bg-plum" style={wide ? { height: `calc(100svh + ${distance}px)` } : undefined}>
      <div className={wide ? 'sticky top-0 flex h-svh flex-col overflow-hidden' : ''}>
        <div ref={strip} className={wide ? 'flex min-h-0 w-max flex-1' : ''}>
          <div className={`gutter flex flex-col justify-center py-20 text-moon `} style={wide ? { width: `${intro * 100}vw` } : undefined}>
            <h2 id="steps" className="display text-[clamp(2.3rem,5.2vw,5.5rem)]">
              One video, from your phone to your feed
            </h2>
            <p className="mt-6 max-w-[44ch] text-lg text-mist">
              This is what we are building, step by step. The pictures are sketches with made-up content.
            </p>
          </div>
          {steps.map(({ name, state, look, sketch, title, text }) => (
            <article
              key={name}
              className={`${look} ${
                wide
                  ? 'grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-[5vw] px-[6vw]'
                  : 'gutter grid gap-9 py-16 sm:grid-cols-2 sm:items-center'
              }`}
              style={wide ? { width: `${panel * 100}vw` } : undefined}>
              <div>
                <h3 className="display text-[clamp(2.1rem,4.2vw,4.5rem)]">{title}</h3>
                <p className="mt-5 max-w-[36ch] text-xl leading-normal">{text}</p>
                <p className="mt-6 inline-block rounded-full border-2 border-current px-3.5 py-1 font-bold">{state}</p>
              </div>
              {sketch}
            </article>
          ))}
        </div>
        {wide && (
          <nav aria-label="Steps" className="relative flex flex-none bg-plum px-0 text-moon">
            {steps.map(({ name }, index) => (
              <button
                key={name}
                type="button"
                onClick={() => jump(index)}
                aria-current={index === current ? 'step' : undefined}
                className={`h-14 flex-1 cursor-pointer border-l border-violet px-4 text-left font-semibold first:border-l-0 ${
                  index === current ? 'bg-violet' : 'text-mist hover:text-white'
                }`}>
                {name}
              </button>
            ))}
            <div ref={head} aria-hidden="true" className="pointer-events-none absolute -top-1 bottom-0 w-[3px] bg-raspberry">
              <div className="absolute -top-2 left-1/2 size-4 -translate-x-1/2 rounded-full bg-raspberry" />
            </div>
          </nav>
        )}
      </div>
    </section>
  );
}
