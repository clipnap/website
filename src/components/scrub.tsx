'use client';
import { useEffect, useRef, useState } from 'react';

import { EditSketch, Film, Learn, Post, Schedule, Write } from '@/components/sketches';

const steps = [
  { name: 'Film', look: 'bg-violet text-moon', sketch: <Film />, title: 'You film', text: 'Talk to your phone the way you do now. Long pauses, false starts and “um” are fine. Try the button: your real camera stays off.' },
  { name: 'Edit', look: 'bg-raspberry text-white', sketch: <EditSketch />, title: 'It makes the edit', text: 'Pauses and filler words go, captions and zooms come in. You can also say what you want changed, or do it all by hand.' },
  { name: 'Write', look: 'bg-pink text-plum', sketch: <Write />, title: 'It writes the caption', text: 'In your tone and the language you post in. A risky claim about health or money is flagged before anyone sees it.' },
  { name: 'Schedule', look: 'bg-sun text-plum', sketch: <Schedule />, title: 'It plans the week', text: 'Every post has a day and a time, in your time zone. Move them around as you like.' },
  { name: 'Post', look: 'bg-petal text-plum', sketch: <Post />, title: 'It posts, or asks first', text: 'It goes straight to Instagram. You choose whether a post waits for your OK.' },
  { name: 'Learn', look: 'bg-white text-plum', sketch: <Learn />, title: 'It tells you what worked', text: 'And uses it for the next video. When there are too few posts to know, it says so.' },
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
      element.querySelectorAll<HTMLElement>('[data-sketch]').forEach((sketch) => (sketch.style.transform = ''));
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
      // How far each picture is from the middle, in windows. It glides and tilts a little on its way in and out.
      strip.current!.querySelectorAll<HTMLElement>('[data-sketch]').forEach((sketch, index) => {
        const away = intro + panel * (index + 0.5) - (done * distance) / innerWidth - 0.5;
        sketch.style.transform = `translateX(${away * 7}vw) rotate(${away * 5}deg)`;
      });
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
    <section id="how" ref={section} aria-labelledby="steps" className="bg-plum" style={wide ? { height: `calc(100svh + ${distance}px)` } : undefined}>
      <div className={wide ? 'sticky top-0 flex h-svh flex-col overflow-hidden' : ''}>
        <div ref={strip} className={wide ? 'flex min-h-0 w-max flex-1' : ''}>
          <div className={`gutter flex flex-col justify-center py-20 text-moon `} style={wide ? { width: `${intro * 100}vw` } : undefined}>
            <h2 id="steps" className="wipe display text-[clamp(2.3rem,5.2vw,5.5rem)]">
              One video, from your phone to your feed
            </h2>
            <p className="mt-6 max-w-[44ch] text-lg text-mist">
              Clipnap takes care of all six steps, and you can step in at any of them. The screens are examples you can play with.
            </p>
          </div>
          {steps.map(({ name, look, sketch, title, text }) => (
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
              </div>
              <div data-sketch>{sketch}</div>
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
