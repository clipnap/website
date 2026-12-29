'use client';
import { useInView } from 'motion/react';
import { createContext, useContext, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

import { Moon } from '@/components/moon';
import { steps, type Idea, type Topic } from './texts';

/** Follows a media query. False on the server and in the first render, so both draw the same page. */
export const useMedia = (query: string) =>
  useSyncExternalStore(
    (change) => {
      const media = matchMedia(query);
      media.addEventListener('change', change);
      return () => media.removeEventListener('change', change);
    },
    () => matchMedia(query).matches,
    () => false,
  );
export const useStill = () => useMedia('(prefers-reduced-motion: reduce)');

/** What the visitor chose so far. Steps are numbered from 1; 0 is the opening. */
type Story = {
  about: Topic;
  idea: Idea;
  topic: number;
  trend: number;
  /** Changes with every new idea, so the steps that depend on it start over. */
  take: string;
  pick: (topic: number, trend: number) => void;
  slot: { day: number; minutes: number };
  setSlot: (slot: Story['slot']) => void;
  done: ReadonlySet<number>;
  finish: (step: number) => void;
  step: number;
  goTo: (step: number) => void;
  /** Wide screens have one phone that travels through all the steps. This is where its screens are. */
  wide: boolean;
  phone: HTMLElement | null;
};
export const StoryContext = createContext<Story>(null!);
export const useStory = () => useContext(StoryContext);

export const Shell = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`phone relative size-full rounded-[2rem] border-[7px] border-[#0c0810] bg-violet shadow-[0_30px_60px_-20px_#000a] feed:rounded-3xl feed:border-0 feed:shadow-none ${className}`}>
    {children}
  </div>
);

const Glass = ({ children }: { children: React.ReactNode }) => (
  <div className="relative size-full overflow-hidden rounded-[1.55rem] text-plum feed:rounded-3xl [container-type:inline-size]">{children}</div>
);

type Screen = {
  step: number;
  /** Drawn on top of the phone and free to leave it. */
  over?: React.ReactNode;
  children: React.ReactNode;
};

/** What the travelling phone shows during a step. */
export function Screen({ step, children, over }: Screen) {
  const { phone } = useStory();
  return (
    phone &&
    createPortal(
      <>
        <Glass>{children}</Glass>
        {over}
      </>,
      phone.children[step],
    )
  );
}

/** A place for the phone. On wide screens the travelling phone lands here, elsewhere the step has its own. A phone shows only the picture, without a drawn phone around it. */
export function InPhone({ step, children, over, className = '' }: Screen & { className?: string }) {
  if (useStory().wide)
    return (
      <>
        <div data-dock={step} className={`aspect-[9/16] ${className}`} />
        <Screen step={step} over={over}>
          {children}
        </Screen>
      </>
    );
  return (
    <div data-look className={`arrive screen aspect-[9/16] ${className}`}>
      <Shell>
        <Glass>{children}</Glass>
        {over}
      </Shell>
    </div>
  );
}

/** The same for the moon. Steps where it only decorates leave it out on small screens. */
export function MoonDock({ step, className, own }: { step: number; className: string; own?: boolean }) {
  if (useStory().wide) return <div data-moon={step} className={`aspect-square ${className}`} />;
  return own ? <Moon className={`aspect-square ${className}`} /> : null;
}

export const Chips = ({
  label,
  names,
  at,
  pick,
  light,
}: {
  label: string;
  names: readonly string[];
  at: number;
  pick: (index: number) => void;
  /** White on a dark background. */
  light?: boolean;
}) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-2 feed:-mx-5 feed:flex-none feed:flex-nowrap feed:overflow-x-auto feed:overscroll-x-contain feed:px-5 feed:[scrollbar-width:none]">
    {names.map((name, index) => (
      <button
        key={name}
        type="button"
        aria-pressed={index === at}
        onClick={() => pick(index)}
        className={`min-h-11 cursor-pointer rounded-full border-[1.5px] px-4.5 font-semibold feed:flex-none feed:px-4 transition-[background,color,transform] active:scale-95 ${
          light
            ? index === at
              ? 'border-moon bg-moon text-plum'
              : 'border-moon/70 text-moon hover:bg-moon/15'
            : index === at
              ? 'border-plum bg-plum text-white'
              : 'border-plum/70 text-plum hover:bg-plum/10'
        }`}>
        {name}
      </button>
    ))}
  </div>
);

const next = ['Film it', 'Cut it', 'Write the caption', 'Plan it', 'Post it', 'See what worked', 'Start with a new idea'];
/** The background of every step, starting with the opening. */
export const colors = ['var(--color-plum)', 'var(--color-plum)', 'var(--color-violet)', 'var(--color-raspberry)', 'var(--color-pink)', 'var(--color-sun)', 'var(--color-petal)', '#fff'];

/** One step: what it does on the left, and something to try on the right. */
export function Step({ step, hint, children }: { step: number; hint?: string; children: React.ReactNode }) {
  const { wide, step: current, done, goTo, topic, trend, pick } = useStory();
  const { title, text, hint: usual } = steps[step - 1];
  const box = useRef<HTMLElement>(null);
  const near = useInView(box);
  const dark = step === 5;
  const onward = () => {
    if (step === 7) pick(topic, (trend + 1) % 3);
    goTo((step % 7) + 1);
  };
  return (
    <article
      ref={box}
      data-panel={step}
      data-on={step === (current || 1)}
      data-away={wide ? current !== step : !near}
      inert={wide && current !== step}
      style={{ '--was': colors[step - 1], '--is': colors[step] } as React.CSSProperties}
      className={`rise gutter relative isolate grid gap-9 pt-[calc(4rem+5vw)] pb-20 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:items-center lg:gap-[4vw] wide:absolute wide:inset-x-0 wide:top-0 wide:bottom-14 wide:py-0 ${step < 3 ? 'text-moon' : step === 3 ? 'text-white' : 'text-plum'}`}>
      <div className="page contents">
      <div aria-hidden="true" className="hidden flex-none gap-1.5 feed:flex">
        {steps.map(({ name }, index) => (
          <i key={name} className={`h-1 flex-1 rounded-full bg-current ${index < step ? '' : 'opacity-25'}`} />
        ))}
      </div>
      <div>
        <h2 tabIndex={-1} className="display text-[clamp(2.1rem,min(3.9vw,7.4svh),4.2rem)] outline-none feed:text-[1.9rem]">{title}</h2>
        <p className="mt-5 max-w-[34ch] text-xl leading-normal feed:mt-2 feed:max-w-none feed:text-[1.0625rem] feed:leading-snug feed:[@media(max-height:680px)]:sr-only">{text}</p>
        {done.has(step) && (
          <button
            type="button"
            onClick={onward}
            className={`mt-7 min-h-12 cursor-pointer rounded-full px-5 font-bold feed:hidden transition-transform hover:scale-104 active:scale-95 ${step < 4 ? 'bg-moon text-plum' : 'bg-plum text-white'}`}>
            {next[step - 1]} <span aria-hidden="true">→</span>
          </button>
        )}
          <p className={`mt-7 min-h-12 items-center gap-2.5 rounded-full py-2 pr-5 pl-4 font-semibold ${step % 2 ? 'feed:mt-2 feed:inline-flex feed:min-h-0 feed:gap-2 feed:bg-transparent feed:p-0 feed:text-inherit' : 'feed:hidden'} ${done.has(step) ? 'hidden' : 'inline-flex'} ${dark ? 'bg-plum text-white' : 'bg-sun text-plum'}`}>
            <svg viewBox="0 0 24 24" className="nudge size-5 flex-none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10m0 0a1.5 1.5 0 0 1 3 0v1m0-.5a1.5 1.5 0 0 1 3 0V12a1.5 1.5 0 0 1 3 0v3a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3.4L4.3 14.5a1.5 1.5 0 0 1 2.6-1.5L9 15" />
            </svg>
            {hint ?? usual}
          </p>
        {step === 1 && <p className="mt-4 text-[0.9375rem] text-mist feed:mt-1.5">The screens, trends and numbers are examples.</p>}
      </div>
      {children}
      <div className="onward sticky bottom-0 order-9 -mx-5 mt-auto hidden flex-none gap-2.5 bg-(--is) px-5 pt-2 pb-4 feed:flex">
        {step > 1 && (
          <button type="button" onClick={() => goTo(step - 1)} aria-label="Back" className="grid size-13 flex-none cursor-pointer place-items-center rounded-full border-[1.5px] border-current active:scale-95">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
        )}
        <button type="button" onClick={onward} className={`min-h-13 flex-1 cursor-pointer rounded-full px-5 text-lg font-bold active:scale-98 ${step < 4 ? 'bg-moon text-plum' : 'bg-plum text-white'}`}>
          {next[step - 1]} <span aria-hidden="true">→</span>
        </button>
      </div>
      </div>
    </article>
  );
}
