'use client';
import { animate, motion, useInView } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { Speaker } from '@/components/speaker';
import { clock, speech } from './speech';
import { InPhone, MoonDock, Step, useStill, useStory } from './story';
import { Caption } from './talk';
import { lessons } from './texts';

const parts = [
  ['Reach', 70],
  ['Watch time', 60],
  ['Interaction', 75],
  ['Rhythm', 80],
] as const;

// The curve of a 15 second video. Every piece is a cubic Bézier, so any point on it can be calculated.
const curve = [
  [0, 14, 40, 18, 60, 24, 84, 60],
  [84, 60, 112, 122, 170, 128, 240, 138],
  [240, 138, 310, 148, 360, 154, 400, 160],
];
const path = `M0 14${curve.map(([, , ...rest]) => `C${rest.join(' ')}`).join('')}`;
function heightAt(x: number) {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = curve.find((piece) => x <= piece[6])!;
  const at = (t: number, a: number, b: number, c: number, d: number) =>
    (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d;
  let [low, high] = [0, 1];
  for (let i = 0; i < 20; i++) {
    const middle = (low + high) / 2;
    if (at(middle, x0, x1, x2, x3) < x) low = middle;
    else high = middle;
  }
  return at(low, y0, y1, y2, y3);
}
const drop = 104;

export function Learn() {
  const { idea, topic, trend, pick, finish, goTo, step, wide } = useStory();
  const [x, setX] = useState(drop);
  const box = useRef<HTMLDivElement>(null);
  const near = useInView(box, { once: true, amount: 0.5 });
  const seen = wide ? step === 7 : near;
  const still = useStill();
  const run = useRef<ReturnType<typeof animate>>(undefined);

  // The marker walks to the interesting place once, which also shows that it can be moved.
  useEffect(() => {
    if (!seen || still) return;
    run.current = animate(400, drop, { duration: 1.6, ease: 'easeInOut', onUpdate: setX });
    return () => run.current?.stop();
  }, [seen, still]);

  const y = heightAt(x);
  const watching = Math.round(((230 - y) / 216) * 100);
  const time = clock((x / 400) * 15);
  const words = speech(`${idea.hook} ${idea.body}`).filter(({ out }) => !out);
  const lesson = lessons.find(([until]) => x / 4 < until)![1];

  return (
    <Step step={7}>
      <div ref={box} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-6 gap-y-7 wide:gap-x-[3vw] wide:gap-y-[3.4svh]">
        <div role="img" aria-label="Profile score 70 out of 100" className="relative grid w-32 place-items-center sm:w-44 wide:w-[27svh]">
          <MoonDock step={7} className="absolute inset-[14%]" />
          <svg viewBox="0 0 100 100" className="relative w-full" aria-hidden="true">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#e4dbe7" strokeWidth="9" />
            <motion.circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#d91f63"
              strokeWidth="9"
              strokeLinecap="round"
              transform="rotate(-90 50 50)"
              initial={false}
              animate={{ pathLength: seen || still ? 0.7 : 0.02 }}
              transition={{ duration: still ? 0 : 1.4, ease: 'easeOut' }}
            />
            <text x="50" y="57" textAnchor="middle" className="fill-plum font-display text-[30px] font-extrabold">
              70
            </text>
            <text x="50" y="69" textAnchor="middle" className="fill-plum text-[8.5px] font-semibold">
              Profile score
            </text>
          </svg>
        </div>
        <ul className="grid gap-3 font-semibold">
          {parts.map(([name, value], index) => (
            <li key={name} className="grid grid-cols-[minmax(0,6.2rem)_minmax(0,1fr)_1.8rem] items-center gap-2 sm:gap-4">
              {name}
              <span className="h-3 overflow-hidden rounded-full bg-line">
                <motion.span
                  className="block h-full origin-left rounded-full bg-raspberry"
                  initial={false}
                  animate={{ scaleX: seen || still ? value / 100 : 0 }}
                  transition={{ duration: still ? 0 : 1, delay: still ? 0 : 0.15 * index, ease: 'easeOut' }}
                />
              </span>
              {value}
            </li>
          ))}
        </ul>

        <InPhone step={7} className="h-[13rem] justify-self-center sm:h-[16rem] wide:h-[29svh]">
          <Speaker speaking={x > 0 && x < 400} />
          <Caption said={words} at={Math.min(words.length - 1, Math.floor((x / 400) * words.length))} />
        </InPhone>
        <div className="min-w-0">
          <p className="display text-[clamp(1.3rem,2vw,2rem)] tabular-nums">
            {watching}% still watching at {time}
          </p>
          <div className="relative mt-3 h-36 rounded-lg wide:h-[21svh] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-blush">
            <svg viewBox="0 0 400 230" preserveAspectRatio="none" className="size-full overflow-visible" aria-hidden="true">
              <clipPath id="watched">
                <rect width={x} height="230" />
              </clipPath>
              <path d={`${path}V230H0Z`} fill="#f9dde6" />
              <path d={`${path}V230H0Z`} fill="#f0a3bd" clipPath="url(#watched)" />
              <path d={path} fill="none" stroke="#d91f63" strokeWidth="5" vectorEffect="non-scaling-stroke" />
            </svg>
            <i aria-hidden="true" className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-plum" style={{ left: `${x / 4}%` }}>
              <i className="absolute left-1/2 size-6 -translate-1/2 rounded-full border-4 border-white bg-plum shadow-[0_0_0_2px_var(--color-plum)]" style={{ top: `${(y / 230) * 100}%` }} />
            </i>
            <input
              id="moment"
              type="range"
              min={0}
              max={400}
              step={4}
              value={Math.round(x)}
              onPointerDown={() => run.current?.stop()}
              onChange={(event) => {
                run.current?.stop();
                setX(Number(event.target.value));
                finish(7);
              }}
              aria-label="Moment in the video"
              aria-valuetext={`${time}, ${watching}% still watching`}
              className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
            />
          </div>
        </div>
        <div className="col-span-2 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-plum p-4 pl-5 text-white">
          <p className="flex-1 basis-60 font-display text-xl leading-tight font-extrabold tracking-tight">{lesson}</p>
          <button
            type="button"
            className="button"
            onClick={() => {
              pick(topic, (trend + 1) % 3);
              goTo(1);
            }}>
            Next idea
          </button>
        </div>
      </div>
    </Step>
  );
}
