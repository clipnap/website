'use client';
import { useInView, useMotionValue } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { Moon } from '@/components/moon';
import { feed, scroller } from '@/components/smooth';
import { Demo } from '@/demo/demo';
import { Edit } from './edit';
import { Film } from './film';
import { Ideas } from './ideas';
import { Learn } from './learn';
import { Post } from './post';
import { isNew, nextStop, type Push } from './snap';
import { colors, Shell, StoryContext, useMedia } from './story';
import { steps, topics } from './texts';
import { Week } from './week';
import { Write } from './write';

// Narrow windows wrap more text, so they need more height for a whole step to fit.
const query = ['(min-width: 1200px) and (min-height: 600px)', '(min-width: 1024px) and (min-height: 700px)']
  .map((size) => `${size} and (prefers-reduced-motion: no-preference)`)
  .join(', ');
// Fixed places, so the server and the browser draw the same sky.
const stars = Array.from({ length: 30 }, (_, i) => ({
  left: `${(i * 61.8) % 100}%`,
  top: `${(i * 37.3) % 96}%`,
  size: 1.5 + (i % 3),
  delay: `${-(i * 0.7) % 5}s`,
}));

const last = steps.length;
/** The part of a step's scrolling during which it stands still. */
const rest = 0.1;
/** How full the moon is in every step. */
const phases = [0, 0.95, 0.3, 0.8, 1.2, 1.2, 1.6, 4];
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, part: number) => from + (to - from) * part;
const smooth = (part: number) => part * part * (3 - 2 * part);

/** Middle and size inside the stage. Reads the layout, so the movements themselves do not count. */
function placeOf(element: HTMLElement, stage: HTMLElement) {
  let [x, y] = [element.offsetWidth / 2, element.offsetHeight / 2];
  for (let at: HTMLElement | null = element; at && at !== stage; at = at.offsetParent as HTMLElement | null) {
    x += at.offsetLeft;
    y += at.offsetTop;
  }
  return { x, y, width: element.offsetWidth, height: element.offsetHeight };
}

/**
 * The opening and the seven steps. On wide screens they share one stage: scrolling moves one phone and one moon from
 * step to step, and every new colour grows out of the phone. Elsewhere, and with "reduce motion", the steps are stacked.
 */
export function Journey() {
  const wide = useMedia(query);
  const [chosen, setChosen] = useState({ topic: 0, trend: 0, idea: 0 });
  const [slot, setSlot] = useState({ day: 3, minutes: 1170 });
  const [done, setDone] = useState<ReadonlySet<number>>(new Set());
  const [step, setStep] = useState(0);
  const [phone, setPhone] = useState<HTMLElement | null>(null);

  // On phones a swipe to the side changes the step too, except where something can be dragged that way.
  const touched = useRef<{ x: number; y: number } | null>(null);
  const press = ({ target, touches }: React.TouchEvent) => {
    const { clientX: x, clientY: y } = touches[0];
    touched.current = matchMedia(feed).matches && !(target as Element).closest('[data-panel="0"], input, [role=group], [data-dock]') ? { x, y } : null;
  };
  const release = ({ changedTouches }: React.TouchEvent) => {
    if (!touched.current) return;
    const { clientX, clientY } = changedTouches[0];
    const x = clientX - touched.current.x;
    const to = (step || 1) + (x < 0 ? 1 : -1);
    if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(clientY - touched.current.y) && to > 0 && to <= last) goTo(to);
  };

  const opening = useRef<HTMLDivElement>(null);
  const near = useInView(opening);
  const away = wide ? step > 0 : !near;

  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const moon = useRef<HTMLDivElement>(null);
  const corner = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const phase = useMotionValue(0);
  const turn = useMotionValue(0);
  // Every new idea gives the moon a push.
  const picks = useRef(0);

  const finish = useCallback((one: number) => setDone((before) => (before.has(one) ? before : new Set([...before, one]))), []);
  const pick = (topic: number, trend: number) => {
    // The last trend is a warning, not an idea.
    const idea = trend < 3 ? trend : chosen.idea;
    if (topic !== chosen.topic || idea !== chosen.idea) setDone((before) => new Set([...before].filter((one) => one === 1 || one === 5)));
    setChosen({ topic, trend, idea });
    picks.current++;
    turn.set(turn.get() + 1.6);
  };
  const goTo = (one: number) => {
    if (wide) stage.current!.dispatchEvent(new CustomEvent('go', { detail: one }));
    else {
      setStep(one);
      requestAnimationFrame(() => {
        const panel = document.querySelector(`[data-panel="${one}"]`)!;
        if (matchMedia(feed).matches) panel.querySelector('h2')!.focus({ preventScroll: true });
        panel.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
    }
  };

  useEffect(() => {
    if (!wide || !phone) return;
    const box = stage.current!;
    // Steps that start over with a new idea are new elements, so they are looked up every time.
    const panels = () => [...box.querySelectorAll<HTMLElement>('[data-panel]')];
    const grounds = [...box.querySelectorAll<HTMLElement>('[data-ground]')];
    const screens = [...phone.children] as HTMLElement[];
    const show = (element: HTMLElement, opacity: number, shift = 0) => {
      element.style.visibility = opacity > 0.001 ? 'visible' : 'hidden';
      element.style.opacity = String(opacity);
      element.style.transform = `translate3d(${shift}vw,0,0)`;
    };

    const draw = () => {
      const along = Math.min(last + rest, Math.max(0, -section.current!.getBoundingClientRect().top / unit()));
      const from = Math.min(last, Math.floor(along));
      const to = Math.min(last, from + 1);
      const part = from === last ? 0 : clamp((along - from - rest) / (1 - rest));
      const eased = smooth(part);
      const arc = Math.sin(Math.PI * eased);

      // Steps without a place of their own for the moon leave it in the corner.
      const dock = (name: string, one: number) => placeOf(box.querySelector<HTMLElement>(`[data-${name}="${one}"]`) ?? corner.current!, box);
      const [a, b] = [dock('dock', from), dock('dock', to)];
      // Going into the edit, the camera flies into the phone. Everywhere else it just takes a small swing.
      const dive = from === 2 ? 1.5 : 0.12;
      const pull = from === 2 ? arc * 0.7 : 0;
      const x = mix(mix(a.x, b.x, eased), innerWidth / 2, pull);
      const y = mix(mix(a.y, b.y, eased) - arc * 24, innerHeight / 2, pull);
      const base = body.current!;
      const scale = (mix(a.height, b.height, eased) / base.offsetHeight) * (1 + dive * arc);
      base.style.transform = `translate3d(${x - base.offsetWidth / 2}px,${y - base.offsetHeight / 2}px,0) perspective(1400px) rotateY(${arc * (from % 2 ? -34 : 34)}deg) rotate(${arc * (from % 2 ? 7 : -7)}deg) scale(${scale})`;
      // In the calendar the phone has become the planned video.
      base.style.opacity = String(from === 5 ? clamp(part * 7) : to === 5 ? clamp((1 - part) * 7) : 1);
      const landed = from === 5 && part === 0;

      const [c, d] = [dock('moon', from), dock('moon', to)];
      const orb = moon.current!;
      orb.style.transform = `translate3d(${mix(c.x, d.x, eased) - orb.offsetWidth / 2}px,${mix(c.y, d.y, eased) - orb.offsetHeight / 2 - arc * 40}px,0) scale(${mix(c.width, d.width, eased) / orb.offsetWidth})`;
      phase.set(mix(phases[from], phases[to], eased));
      turn.set(along * 1.1 + picks.current * 1.6);

      panels().forEach((panel, index) =>
        index === from && part < 0.45
          ? show(panel, 1 - part / 0.45, -part * 22)
          : index === to && part > 0.5
            ? show(panel, (part - 0.5) / 0.5, (1 - part) * 22)
            : show(panel, 0),
      );
      screens.forEach((screen, index) => {
        const opacity = index === from ? 1 - clamp((part - 0.4) / 0.2) : index === to ? 1 : 0;
        screen.style.visibility = opacity && !landed ? 'visible' : 'hidden';
        screen.style.opacity = String(opacity);
        screen.style.zIndex = index === from ? '1' : '0';
      });
      const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      grounds.forEach((ground, index) => {
        ground.style.visibility = index <= to ? 'visible' : 'hidden';
        ground.style.clipPath = index === to && to !== from ? `circle(${smooth(clamp((part - 0.08) / 0.8)) * reach}px at ${x}px ${y}px)` : '';
      });
      sky.current!.style.transform = `translate3d(${-along * 5}vw,0,0)`;
      bar.current!.style.transform = `translateY(${(1 - clamp((along - 0.4) * 2.5)) * 160}%)`;
      setStep(part > 0.5 ? to : from);
    };
    let frame = 0;
    const ask = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        draw();
      });
    };
    const resize = new ResizeObserver(ask);
    const settle = () => {
      resize.disconnect();
      [box, ...box.querySelectorAll('[data-dock],[data-moon]')].forEach((one) => resize.observe(one));
      draw();
    };
    settle();
    addEventListener('scroll', ask, { passive: true });
    box.addEventListener('settle', settle);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      removeEventListener('scroll', ask);
      box.removeEventListener('settle', settle);
      panels().forEach(({ style }) => (style.transform = style.opacity = style.visibility = ''));
    };
  }, [wide, phone]);

  // On the stage one scroll is one step, however long it is, and nothing stops halfway.
  useEffect(() => {
    if (!wide) return;
    const box = stage.current!;
    let last: Push = { at: 0, size: 0 };
    let busy = 0;
    let before = scrollY;
    let down = true;
    let touching = false;
    // Where the page belongs after the window changes size. Undefined below the steps.
    let home: number | undefined;
    let timer: ReturnType<typeof setTimeout>;

    /** The opening, every step, and the first thing after them. */
    const stops = () => {
      const top = scrollY + section.current!.getBoundingClientRect().top;
      return [top, ...steps.map((_, index) => top + (index + 1 + rest / 2) * unit()), top + section.current!.offsetHeight].map(Math.round);
    };
    const go = (index: number) => {
      const top = stops()[index];
      const duration = Math.min(2, 0.9 + (0.2 * Math.abs(top - scrollY)) / unit());
      busy = performance.now() + duration * 1000;
      home = index;
      scroller.lenis?.scrollTo(top, { duration, easing: (part) => 1 - (1 - part) ** 2.2, force: true });
    };
    const isBusy = () => performance.now() < busy;
    // A new scroll may start while the last step is still landing.
    const isLanding = () => isBusy() && busy - performance.now() < 500;
    const onward = (toward: boolean) => {
      const all = stops();
      const next = nextStop(isBusy() && home !== undefined ? all[home] : scrollY, all, toward);
      if (next !== undefined) go(all.indexOf(next));
    };

    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      // The time it was made, not when a busy page got to it.
      const push = { at: event.timeStamp, size: Math.abs(event.deltaY) };
      const fresh = isNew(push, last);
      last = push;
      const toward = event.deltaY > 0;
      const all = stops();
      const end = all.at(-1)!;
      // From the end of the steps on, the page scrolls as usual.
      if (!isBusy() && (scrollY > end + 2 || (toward && fresh && scrollY >= end - 2))) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (isBusy() ? fresh && isLanding() : fresh || !all.some((stop) => Math.abs(stop - scrollY) <= 2)) onward(toward);
    };
    const key = (event: KeyboardEvent) => {
      const from = event.target as HTMLElement;
      if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || from.closest('input')) return;
      if (event.key === ' ' && from.closest('button, a, summary')) return;
      const toward = event.key === 'ArrowDown' || event.key === 'PageDown' || (event.key === ' ' && !event.shiftKey);
      if (!toward && !['ArrowUp', 'PageUp', ' '].includes(event.key)) return;
      const end = stops().at(-1)!;
      if (!isBusy() && (scrollY > end + 2 || (toward && scrollY >= end - 2))) return;
      event.preventDefault();
      if (!isBusy() || isLanding()) onward(toward);
    };
    // A finger or the scroll bar can stop anywhere. The page then finishes the step in the same direction.
    const settle = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const all = stops();
        if (touching || isBusy() || scroller.lenis?.isScrolling === 'smooth') return settle();
        if (scrollY > all.at(-1)! - 2) home = undefined;
        else if (all.some((stop) => Math.abs(stop - scrollY) <= 2)) home = all.findIndex((stop) => Math.abs(stop - scrollY) <= 2);
        else onward(down);
      }, 140);
    };
    const scrolled = () => {
      if (scrollY !== before) down = scrollY > before;
      before = scrollY;
      settle();
    };
    const touch = ({ touches }: TouchEvent) => {
      touching = touches.length > 0;
      if (!touching) settle();
    };
    const resized = () => home !== undefined && scroller.lenis?.scrollTo(stops()[home], { immediate: true, force: true });
    const asked = (event: Event) => go((event as CustomEvent<number>).detail);

    addEventListener('wheel', wheel, { passive: false, capture: true });
    addEventListener('keydown', key);
    addEventListener('scroll', scrolled, { passive: true });
    addEventListener('touchstart', touch, { passive: true });
    addEventListener('touchend', touch, { passive: true });
    addEventListener('touchcancel', touch, { passive: true });
    addEventListener('resize', resized);
    box.addEventListener('go', asked);
    settle();
    return () => {
      clearTimeout(timer);
      removeEventListener('wheel', wheel, { capture: true });
      removeEventListener('keydown', key);
      removeEventListener('scroll', scrolled);
      removeEventListener('touchstart', touch);
      removeEventListener('touchend', touch);
      removeEventListener('touchcancel', touch);
      removeEventListener('resize', resized);
      box.removeEventListener('go', asked);
    };
  }, [wide]);

  // The planned video moved, or the steps started over with a new idea.
  useLayoutEffect(() => {
    stage.current!.dispatchEvent(new Event('settle'));
  }, [slot, chosen]);

  const about = topics[chosen.topic];
  const story = useMemo(
    () => ({
      about,
      idea: about.ideas[chosen.idea],
      topic: chosen.topic,
      trend: chosen.trend,
      take: `${chosen.topic}-${chosen.idea}`,
      pick,
      slot,
      setSlot,
      done,
      finish,
      step,
      goTo,
      wide,
      phone: wide ? phone : null,
    }),
    [chosen, slot, done, step, wide, phone],
  );

  // Kept, so that scrolling past the opening does not draw all the steps again.
  const all = useMemo(
    () => (
      <>
        <Ideas />
        <Film key={`film ${story.take}`} />
        <Edit key={`edit ${story.take}`} />
        <Write key={`write ${story.take}`} />
        <Week />
        <Post key={`post ${story.take} ${slot.day} ${slot.minutes}`} />
        <Learn />
      </>
    ),
    [story.take, slot],
  );
  const field = stars.map(({ left, top, size, delay }) => (
    <i key={left} className="star absolute rounded-full bg-mist/70" style={{ left, top, width: size, height: size, animationDelay: delay }} />
  ));
  return (
    <StoryContext value={story}>
      <section ref={section} onTouchStart={press} onTouchEnd={release} aria-label="How it works" className={`relative bg-plum ${wide ? 'wide' : ''}`} style={wide ? { height: `calc(100svh + ${last + rest} * max(92svh, 620px))` } : undefined}>
        {/* On wide screens the link to this part has to land inside the first step. */}
        {wide && <div id="how" className="absolute" style={{ top: `calc(${1 + rest / 2} * max(92svh, 620px))` }} />}
        <div ref={stage} className="wide:sticky wide:top-0 wide:h-svh wide:overflow-hidden">
          {wide && (
            <div aria-hidden="true">
              <div ref={sky} className="absolute inset-y-0 left-0 w-[140%]">
                {field}
              </div>
              {/* The opening and the first step share the sky. */}
              {colors.map((color, index) => (
                <div key={index} data-ground className="absolute inset-0" style={{ background: index > 1 ? color : undefined }} />
              ))}
              <div ref={corner} className="absolute top-[3svh] right-[max(5vw,20px)] aspect-square w-[10svh]" />
              <div ref={moon} className="absolute top-0 left-0 aspect-square w-[min(66svh,46vw)]">
                <Moon className="absolute inset-0" phase={phase} turn={turn} />
              </div>
            </div>
          )}

          <div ref={opening} data-panel="0" data-away={away} inert={wide && step !== 0} className="relative isolate overflow-hidden bg-plum pt-20 feed:pt-19 wide:absolute wide:inset-0 wide:pt-[max(4rem,8svh)] wide:bg-transparent">
            {!wide && (
              <div aria-hidden="true" className="absolute inset-x-0 top-96 bottom-0 -z-10 lg:top-0 lg:left-[54%] feed:hidden">
                {field.slice(0, 44)}
              </div>
            )}
            <Demo away={away} />
          </div>
          {!wide && <div id="how" />}
          {all}

          {wide && (
            <>
              <div ref={body} data-look className="pointer-events-none absolute top-0 left-0 aspect-[9/16] h-[min(66svh,44vw)]">
                <Shell>
                  <div ref={setPhone} className="contents">
                    {[0, ...steps].map((_, index) => (
                      <div key={index} inert={step !== index} data-away={step !== index} className="controls absolute inset-0" />
                    ))}
                  </div>
                </Shell>
              </div>
              <nav ref={bar} aria-label="Steps" className="absolute inset-x-0 bottom-0 flex bg-plum text-moon">
                {steps.map(({ name }, index) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => goTo(index + 1)}
                    aria-current={index + 1 === step ? 'step' : undefined}
                    className={`h-14 flex-1 cursor-pointer font-semibold transition-colors ${
                      index + 1 === step ? 'bg-violet' : 'text-mist hover:text-white'
                    }`}>
                    {name}
                  </button>
                ))}
              </nav>
            </>
          )}
        </div>
      </section>
    </StoryContext>
  );
}

/** How far one step scrolls. The same as the height of the section above. */
const unit = () => Math.max(innerHeight * 0.92, 620);
