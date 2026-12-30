'use client';
import { animate, motion, useMotionValue } from 'motion/react';
import { useRef, useState } from 'react';

import { Speaker } from '@/components/speaker';
import { hour } from './speech';
import { Screen, Step, useStory } from './story';

export const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const first = 480;
const latest = 1290;
const best = { day: 3, minutes: 1170 };
// Where a time sits in the calendar, in percent of its height.
const span = 70;
const top = (minutes: number) => 13 + ((minutes - first) / (latest - first)) * span;
const within = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

const planned = [
  { day: 0, minutes: 540, name: 'Story', look: 'bg-pink text-plum' },
  { day: 1, minutes: 1080, name: 'Reel', look: 'bg-raspberry text-white' },
  { day: 2, minutes: 780, name: 'Slides', look: 'bg-wine text-white' },
  { day: 5, minutes: 660, name: 'Drawn', look: 'bg-violet text-white' },
  { day: 6, minutes: 1020, name: 'Photo', look: 'bg-pink text-plum' },
];

function verdict(day: number, minutes: number) {
  if (day === best.day) return minutes === best.minutes ? 'The best time for your topic.' : 'Right day. The evening does better.';
  const other = planned.find((post) => post.day === day);
  return other ? `You already post at ${hour(other.minutes)} that day. Thursday evening is better.` : 'This works. Thursday evening did better before.';
}

export function Week() {
  const { slot, setSlot, finish } = useStory();
  const { day, minutes } = slot;
  const week = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [over, setOver] = useState(-1);

  const move = (nextDay: number, nextMinutes: number) => {
    const next = { day: within(nextDay, 0, 6), minutes: within(nextMinutes, first, latest) };
    setSlot(next);
    finish(5);
    return next;
  };
  const aim = () => {
    const { offsetWidth, offsetHeight } = week.current!;
    return { day: day + Math.round(x.get() / (offsetWidth / 7)), minutes: minutes + (y.get() / offsetHeight / span) * 100 * (latest - first) };
  };
  const release = () => {
    setOver(-1);
    animate(x, 0, { type: 'spring', stiffness: 400, damping: 26 });
    animate(y, 0, { type: 'spring', stiffness: 400, damping: 26 });
  };
  const drop = () => {
    const { offsetWidth: width, offsetHeight: height } = week.current!;
    const to = aim();
    const close = to.day === best.day && Math.abs(to.minutes - best.minutes) <= 50;
    const next = move(to.day, close ? best.minutes : Math.round(to.minutes / 30) * 30);
    // The video keeps its place under the finger, then glides to the nearest half hour.
    x.jump(x.get() - ((next.day - day) * width) / 7);
    y.jump(y.get() - ((top(next.minutes) - top(minutes)) / 100) * height);
    release();
  };
  const keys: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] };
  const tile = 'absolute flex h-[15%] w-[13.1%] flex-col items-center justify-center rounded-xl text-[0.8125rem] leading-tight font-bold sm:text-base';
  const at = (one: number, time: number) => ({ left: `${(one / 7) * 100 + 0.6}%`, top: `${top(time)}%` });

  return (
    <Step step={5}>
      <div className="relative feed:flex feed:min-h-0 feed:flex-1 feed:flex-col">
        <Screen step={5}>
          <Speaker talking={0.3} />
        </Screen>
        <div ref={week} className="relative grid h-[min(30rem,58svh)] min-h-88 grid-cols-7 feed:h-auto feed:min-h-0 feed:flex-1 feed:rounded-b-none feed:rounded-t-[2rem] overflow-hidden rounded-3xl bg-white shadow-[0_40px_60px_-40px_#4a2447] feed:shadow-none">
          {days.map((name, index) => (
            <div key={name} className={`border-l border-line pt-3 text-center feed:pt-5 font-semibold transition-colors first:border-l-0 ${over === index ? 'bg-petal' : ''}`}>
              {name.slice(0, 3)}
            </div>
          ))}
          {planned.map((post) => (
            <div key={post.name} className={`${tile} ${post.look}`} style={at(post.day, post.minutes)}>
              {post.name}
              <span className="text-[0.8125rem] font-semibold">{hour(post.minutes)}</span>
            </div>
          ))}
          <div className={`${tile} border-2 border-dashed border-wine text-wine`} style={at(best.day, best.minutes)}>
            Best
          </div>
          <motion.button
            type="button"
            data-dock={5}
            drag
            dragConstraints={week}
            dragElastic={0.05}
            dragMomentum={false}
            onDrag={() => setOver(within(aim().day, 0, 6))}
            // On phones a finger moving up or down changes the screen, and the browser takes the drag away.
            onDragEnd={(event) => (event.type === 'pointercancel' ? release() : drop())}
            onKeyDown={(event) => {
              const by = keys[event.key];
              if (!by) return;
              event.preventDefault();
              move(day + by[0], minutes + by[1]);
            }}
            whileHover={{ scale: 1.07 }}
            whileDrag={{ scale: 1.18, rotate: -4, zIndex: 5, boxShadow: '0 18px 28px -8px rgba(27,19,32,.6)' }}
            aria-label={`Your video, ${days[day]}, ${hour(minutes)}. Move it with the arrow keys.`}
            className={`${tile} cursor-grab touch-none feed:touch-pan-y! overflow-hidden bg-plum text-white select-none active:cursor-grabbing`}
            style={{ x, y, ...at(day, minutes) }}>
            <span className="pointer-events-none min-h-0 w-full flex-1 overflow-hidden">
              <span className="-mt-[35%] block aspect-[9/16]">
                <Speaker talking={0.3} />
              </span>
            </span>
            <span className="py-0.5 text-[0.8125rem]">Yours</span>
          </motion.button>
        </div>
        <p role="status" className="relative mt-4 min-h-14 rounded-2xl bg-plum px-5 py-4 leading-snug text-white feed:mt-0 feed:min-h-27 feed:rounded-none feed:border-t feed:border-line feed:bg-white feed:text-lg feed:text-plum">
          <b>
            {days[day]}, {hour(minutes)}.
          </b>{' '}
          {verdict(day, minutes)}
        </p>
      </div>
    </Step>
  );
}
