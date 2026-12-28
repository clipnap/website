'use client';
import { animate, motion, useInView, useMotionValue, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { Speaker } from '@/components/speaker';

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** A record button for a drawn person. The visitor's own camera is never used. */
export function Film() {
  const [recording, setRecording] = useState(false);
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setTicks((before) => before + 1), 100);
    return () => clearInterval(timer);
  }, [recording]);

  const toggle = () => {
    if (!recording) setTicks(0);
    setRecording(!recording);
  };
  const taken = !recording && ticks > 0;
  return (
    <div data-look className="relative mx-auto aspect-[4/5] max-h-[68svh] w-full max-w-[26rem] overflow-hidden rounded-3xl">
      <Speaker talking={recording ? [0.2, 0.9, 0.5, 1, 0.3, 0.7][ticks % 6] : 0} />
      <svg viewBox="0 0 100 125" className="absolute inset-0 size-full" fill="none" stroke="#fff" aria-hidden="true">
        <path d="M8 20V8h12M80 8h12v12M92 105v12H80M20 117H8v-12" />
      </svg>
      <p
        role="status"
        className="absolute top-9 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-plum/85 px-3.5 py-1 font-bold whitespace-nowrap text-white tabular-nums">
        {recording && <i className="pulse size-2.5 rounded-full bg-raspberry" />}
        {taken ? `${clock(ticks / 10)} filmed` : clock(ticks / 10)}
      </p>
      <button
        type="button"
        onClick={toggle}
        aria-label={recording ? 'Stop the pretend recording' : 'Start a pretend recording'}
        className="absolute bottom-7 left-1/2 grid size-18 -translate-x-1/2 cursor-pointer place-items-center rounded-full border-4 border-white bg-plum/40 transition-transform hover:scale-110 active:scale-95">
        <span className={`bg-raspberry transition-all duration-300 ${recording ? 'size-7 rounded-md' : 'size-13 rounded-full'}`} />
      </button>
    </div>
  );
}

// Each change with the seconds it takes out of the minute.
const changes = [
  ['11 pauses cut', 14],
  ['6 filler words cut', 5],
  ['Slow start cut', 7],
  ['Captions, large', 0],
  ['Music, quiet under the voice', 0],
] as const;

export function EditSketch() {
  const [off, setOff] = useState<string[]>([]);
  const length = 60 - changes.reduce((sum, [name, seconds]) => sum + (off.includes(name) ? 0 : seconds), 0);
  const [shown, setShown] = useState(length);
  const still = useReducedMotion();

  useEffect(() => {
    const run = animate(shown, length, { duration: still ? 0 : 0.6, onUpdate: setShown });
    return () => run.stop();
    // Starts from wherever the number is when a switch changes.
  }, [length]);

  return (
    <div className="rounded-3xl bg-plum p-6 text-moon sm:p-8">
      <p className="display text-[clamp(1.7rem,7vw,2.25rem)] tabular-nums">
        {length === 60 ? '1:00, uncut' : `1:00 cut to ${clock(Math.round(shown))}`}
      </p>
      <div aria-hidden="true" className="mt-4 h-3 overflow-hidden rounded-full bg-violet">
        <div className="h-full rounded-full bg-raspberry" style={{ width: `${(shown / 60) * 100}%` }} />
      </div>
      <ul className="mt-4">
        {changes.map(([name]) => {
          const on = !off.includes(name);
          return (
            <li key={name} className="border-t border-violet">
              <button
                type="button"
                role="switch"
                aria-checked={on}
                onClick={() => setOff(on ? [...off, name] : off.filter((one) => one !== name))}
                className="flex min-h-13 w-full cursor-pointer items-center justify-between gap-4 py-2 text-left text-lg hover:text-white">
                <span className={on ? '' : 'text-mist line-through'}>{name}</span>
                <span className={`flex h-6 w-10 flex-none rounded-full p-[3px] transition-colors ${on ? 'bg-raspberry' : 'bg-[#6d5c78]'}`}>
                  <span className={`size-[18px] rounded-full bg-white transition-transform ${on ? 'translate-x-4' : ''}`} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const captions = {
  Calm: 'I waited two years to buy a good grinder. Don’t. Grind right before you brew and even cheap beans taste better.',
  Short: 'Grind right before you brew. That is the whole secret.',
  Funny: 'That grinder was on my wish list longer than my last phone was alive. Just buy the grinder.',
};
type Tone = keyof typeof captions;

export function Write() {
  const [tone, setTone] = useState<Tone>('Calm');
  const [typed, setTyped] = useState(Infinity);
  const [safe, setSafe] = useState(false);
  const still = useReducedMotion();
  const text = captions[tone];
  const done = typed >= text.length;

  useEffect(() => {
    if (done) return;
    const timer = setInterval(() => setTyped((before) => before + 2), 30);
    return () => clearInterval(timer);
  }, [done]);

  const pick = (next: Tone) => {
    setTone(next);
    setTyped(still ? Infinity : 0);
  };
  return (
    <div className="rounded-3xl bg-white p-6 text-plum shadow-[0_30px_50px_-30px_#4a2447] sm:p-8">
      <div role="group" aria-label="Tone of the caption" className="mb-5 flex flex-wrap gap-2">
        {(Object.keys(captions) as Tone[]).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === tone}
            onClick={() => pick(name)}
            className={`min-h-11 cursor-pointer rounded-full px-5 font-bold transition-[background,transform] active:scale-95 ${
              name === tone ? 'bg-plum text-white' : 'bg-petal hover:bg-pink'
            }`}>
            {name}
          </button>
        ))}
      </div>
      <div className="grid text-xl leading-relaxed">
        {/* The longest caption, invisible, keeps the card from changing height. */}
        <p aria-hidden="true" className="invisible col-start-1 row-start-1">
          {captions.Calm} It also cures headaches.
        </p>
        <p className="col-start-1 row-start-1">
          <span className="sr-only">{text}</span>
          <span aria-hidden="true">{text.slice(0, typed)}</span>{' '}
          {done ? (
            safe ? (
              'My mornings feel better too.'
            ) : (
              <mark className="rounded bg-sun/50 px-1 text-plum">It also cures headaches.</mark>
            )
          ) : (
            <i className="inline-block h-[1em] w-[3px] translate-y-[0.15em] bg-raspberry" />
          )}
        </p>
      </div>
      <p className="mt-3 text-xl text-wine">#homecoffee #coffeetips</p>
      <div className="mt-6 flex min-h-32 flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl bg-petal p-4 leading-normal sm:min-h-24">
        <p role="status" className="flex-1 basis-56">
          {safe ? (
            <>
              <b>Fixed.</b> No health claims left.
            </>
          ) : (
            <>
              <b>Check the last sentence.</b> It is a health claim.
            </>
          )}
        </p>
        <button
          type="button"
          onClick={() => setSafe(!safe)}
          className="min-h-11 cursor-pointer rounded-[13px] bg-plum px-5 font-bold text-white transition-transform hover:bg-violet active:scale-95">
          {safe ? 'Undo' : 'Fix it'}
        </button>
      </div>
    </div>
  );
}

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const hours = { first: 8, last: 21 };
// Where an hour sits in the calendar, in percent of its height.
const top = (hour: number) => 13 + ((hour - hours.first) / (hours.last - hours.first)) * 72;
const label = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;
const within = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

type Slot = { id: string; name: string; day: number; hour: number };

export function Schedule() {
  const [slots, setSlots] = useState<Slot[]>([
    { id: 'a', name: 'Reel', day: 1, hour: 18 },
    { id: 'b', name: 'Story', day: 3, hour: 10 },
    { id: 'c', name: 'Reel', day: 3, hour: 19 },
    { id: 'd', name: 'Reel', day: 5, hour: 13 },
  ]);
  const [moved, setMoved] = useState('');
  const week = useRef<HTMLDivElement>(null);

  const move = (slot: Slot, day: number, hour: number) => {
    const next = { ...slot, day: within(day, 0, 6), hour: within(hour, hours.first, hours.last) };
    setSlots(slots.map((one) => (one.id === slot.id ? next : one)));
    setMoved(`${slot.name} moved to ${days[next.day]}, ${label(next.hour)}`);
    return next;
  };
  return (
    <div>
      <div ref={week} className="relative grid h-[min(28rem,56svh)] min-h-80 grid-cols-7 overflow-hidden rounded-3xl bg-white text-plum">
        {days.map((day) => (
          <div key={day} className="border-l border-line pt-3 text-center font-semibold first:border-l-0">
            {day}
          </div>
        ))}
        {slots.map((slot) => (
          <Planned key={slot.id} slot={slot} week={week} move={move} />
        ))}
      </div>
      <p role="status" className="mt-4 text-lg font-semibold">
        {moved || 'Drag a post to another day or time.'}
      </p>
    </div>
  );
}

function Planned({
  slot,
  week,
  move,
}: {
  slot: Slot;
  week: React.RefObject<HTMLDivElement | null>;
  move: (slot: Slot, day: number, hour: number) => Slot;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const { name, day, hour } = slot;

  const drop = () => {
    const { offsetWidth: width, offsetHeight: height } = week.current!;
    const step = (72 / (hours.last - hours.first) / 100) * height;
    const next = move(slot, day + Math.round(x.get() / (width / 7)), hour + Math.round(y.get() / step));
    // The post keeps its place under the finger, then glides to the nearest hour.
    x.jump(x.get() - ((next.day - day) * width) / 7);
    y.jump(y.get() - (next.hour - hour) * step);
    animate(x, 0, { type: 'spring', stiffness: 400, damping: 28 });
    animate(y, 0, { type: 'spring', stiffness: 400, damping: 28 });
  };
  const keys: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  return (
    <motion.button
      type="button"
      drag
      dragConstraints={week}
      dragElastic={0.05}
      dragMomentum={false}
      onDragEnd={drop}
      onKeyDown={(event) => {
        const by = keys[event.key];
        if (!by) return;
        event.preventDefault();
        move(slot, day + by[0], hour + by[1]);
      }}
      whileHover={{ scale: 1.06 }}
      whileDrag={{ scale: 1.12, rotate: 3, zIndex: 5, boxShadow: '0 14px 24px -8px rgba(27,19,32,.55)' }}
      aria-label={`${name}, ${days[day]}, ${label(hour)}. Move it with the arrow keys.`}
      className={`absolute flex h-[13%] w-[13.1%] cursor-grab touch-none flex-col items-center justify-center rounded-lg text-[0.8125rem] leading-tight font-bold select-none active:cursor-grabbing sm:text-base ${
        name === 'Reel' ? 'bg-raspberry text-white' : 'bg-pink text-plum'
      }`}
      style={{ x, y, left: `${(day / 7) * 100 + 0.6}%`, top: `${top(hour)}%` }}>
      {name}
      <span className="text-[0.8125rem] font-semibold">{label(hour)}</span>
    </motion.button>
  );
}

const confetti = Array.from({ length: 18 }, (_, i) => ({
  x: Math.cos(i * 2.4) * (90 + ((i * 37) % 110)),
  y: -120 - ((i * 53) % 190),
  turn: (i % 2 ? 1 : -1) * (180 + i * 40),
  look: ['bg-raspberry', 'bg-sun', 'bg-plum', 'bg-pink'][i % 4],
}));

export function Post() {
  const [posted, setPosted] = useState(false);
  const still = useReducedMotion();
  return (
    <div className="flex items-end gap-5">
      <motion.div
        animate={posted && !still ? { y: [0, 14, -46, 0], rotate: [0, 0, -5, 0], scale: [1, 0.95, 1.05, 1] } : { y: 0, rotate: 0, scale: 1 }}
        transition={{ duration: 0.8 }}
        data-look
        className="relative aspect-[9/16] w-[46%] max-w-56 flex-none">
        <div className="size-full overflow-hidden rounded-3xl">
          <Speaker talking={posted ? 0.7 : 0.2} />
        </div>
        {posted && (
          <div aria-hidden="true" className="absolute top-1/2 left-1/2">
            {!still &&
              confetti.map(({ x, y, turn, look }, i) => (
                <motion.i
                  key={i}
                  className={`absolute h-4 w-2.5 rounded-sm ${look}`}
                  initial={{ x: 0, y: 0, opacity: 1 }}
                  animate={{ x, y: [0, y, y + 260], rotate: turn, opacity: [1, 1, 0] }}
                  transition={{ duration: 1.5, ease: 'easeOut' }}
                />
              ))}
          </div>
        )}
      </motion.div>
      <div className="pb-4 text-plum">
        <p role="status" className="display text-[clamp(1.5rem,7vw,2.25rem)]">
          {posted ? 'Posted' : 'Tonight, 7:30 PM'}
        </p>
        <p className="mt-3 text-lg">{posted ? 'That was the whole job: one tap.' : 'Everything is ready. Post it?'}</p>
        <button
          type="button"
          onClick={() => setPosted(!posted)}
          className="mt-5 min-h-12 cursor-pointer rounded-[13px] bg-plum px-5 font-bold text-white transition-transform hover:scale-105 hover:bg-violet active:scale-95">
          {posted ? 'Do it again' : 'Yes, post it'}
        </button>
      </div>
    </div>
  );
}

// The curve of a 17 second video. Every piece is a cubic Bézier, so any point on it can be calculated.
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
const drop = 96;

export function Learn() {
  const [x, setX] = useState(drop);
  const box = useRef<HTMLElement>(null);
  const seen = useInView(box, { once: true, amount: 0.6 });
  const still = useReducedMotion();
  const run = useRef<ReturnType<typeof animate>>(undefined);

  // The marker walks to the interesting place once, which also shows that it can be moved.
  useEffect(() => {
    if (!seen || still) return;
    run.current = animate(400, drop, { duration: 1.6, ease: 'easeInOut', onUpdate: setX });
    return () => run.current?.stop();
  }, [seen, still]);

  const y = heightAt(x);
  const watching = Math.round(((230 - y) / 216) * 100);
  const time = clock((x / 400) * 17.2);
  const here = Math.abs(x - drop) < 10;
  return (
    <figure ref={box}>
      <p className="text-plum">
        <b className="display block text-[clamp(1.5rem,6vw,2.25rem)] tabular-nums">
          {watching}% still watching at {time}
        </b>
        <span className="mt-2 block text-lg text-slate">
          {here ? 'Most people leave here. Say the tip first next time.' : 'Drag along the curve to see where people leave.'}
        </span>
      </p>
      <div className="relative mt-5 rounded-lg has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-blush">
        <svg viewBox="0 0 400 230" className="w-full overflow-visible" aria-hidden="true">
          <clipPath id="watched">
            <rect width={x} height="230" />
          </clipPath>
          <path d={`${path}V230H0Z`} fill="#f9dde6" />
          <path d={`${path}V230H0Z`} fill="#f0a3bd" clipPath="url(#watched)" />
          <path d={path} fill="none" stroke="#d91f63" strokeWidth="6" />
          <path d={`M${x} 0V230`} stroke="#1b1320" strokeWidth="2" strokeDasharray="5 6" />
          <circle cx={x} cy={y} r="10" fill="#1b1320" stroke="#fff" strokeWidth="3" />
        </svg>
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
          }}
          aria-label="Moment in the video"
          aria-valuetext={`${time}, ${watching}% still watching`}
          className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
        />
      </div>
    </figure>
  );
}
