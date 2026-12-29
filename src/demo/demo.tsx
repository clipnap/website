'use client';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { length, pieces, seconds, tokens, written, type Piece } from '@/demo/edit';
import { Speaker } from '@/components/speaker';
import { InPhone, MoonDock } from '@/story/story';
import { hero } from '@/story/texts';

const raw = pieces(tokens, { pauses: false, fillers: false });
const rawText = written(tokens, raw);
const rawLength = length(raw);

type Tools = { pauses: boolean; fillers: boolean; captions: boolean; zoom: boolean };
const off: Tools = { pauses: false, fillers: false, captions: false, zoom: false };
const on: Tools = { pauses: true, fillers: true, captions: true, zoom: true };
// Everything the edit takes out, in the order it goes.
const cuts = tokens.flatMap(({ kind }, id) => (kind === 'word' ? [] : [id]));
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Up to three words on screen at once, never across a silence or a full stop. */
function captionOf(left: Piece[], words: Map<number, string>, current: number) {
  let group: number[] = [];
  for (const { id, kind } of left) {
    const last = group.at(-1);
    if (kind === 'pause' || group.length === 3 || (last !== undefined && words.get(last)!.endsWith('.'))) {
      if (group.includes(current)) break;
      group = [];
    }
    if (kind !== 'pause') group.push(id);
  }
  return group.includes(current) ? group : [];
}

const place = 'col-start-1 row-start-1 self-center';
const about = 'mt-7 max-w-[46ch] wide:mt-[3svh] text-lg leading-normal text-mist feed:mt-2 feed:text-base short:text-[0.9375rem] short:leading-snug feed:text-moon';

export function Demo({ away }: { away: boolean }) {
  const [tools, setTools] = useState(off);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(raw[0].id);
  const [mouth, setMouth] = useState(0);
  // The word or silence about to be cut while the edit is being made. Infinity when it is not.
  const [mark, setMark] = useState(Infinity);
  const cutting = mark !== Infinity;
  const time = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const head = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);

  const { pauses, fillers } = tools;
  const left = useMemo(() => pieces(tokens, { pauses, fillers }, mark), [pauses, fillers, mark]);
  const words = useMemo(() => written(tokens, left), [left]);
  const total = length(left);
  const edited = Object.values(tools).some(Boolean);

  const show = (ms: number) => {
    time.current = ms;
    head.current!.style.left = `${(ms / rawLength) * 100}%`;
    range.current!.value = String(ms);
    const piece = left.find(({ to }) => ms < to) ?? left.at(-1);
    if (!piece) return;
    setCurrent(piece.id);
    setMouth(piece.kind === 'pause' ? 0 : Math.round((0.35 + 0.65 * Math.abs(Math.sin((ms - piece.from) / 75))) * 4) / 4);
  };

  useEffect(() => {
    if (cutting) time.current = left.find(({ id }) => id === mark)!.from;
    show(Math.min(time.current, total));
    if (!playing || total === 0 || away) return;
    let frame = 0;
    let before = performance.now();
    const step = (now: number) => {
      const next = time.current + Math.min(now - before, 100);
      before = now;
      show(next >= total ? 0 : next);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing, left, away]);

  const apply = (next: Tools) => {
    time.current = 0;
    setTools(next);
  };

  // Takes out one word or silence after the other, then plays the finished clip.
  const edit = (step = 0) => {
    if (step === cuts.length || still()) {
      setMark(Infinity);
      apply(on);
      setPlaying(!still());
      return;
    }
    setPlaying(false);
    setTools({ ...off, pauses: true, fillers: true });
    setMark(cuts[step]);
    timer.current = setTimeout(() => edit(step + 1), 340);
  };
  const stop = () => {
    clearTimeout(timer.current);
    setMark(Infinity);
  };
  const byUser = (change: () => void) => () => {
    stop();
    change();
  };

  // The visitor first sees the raw clip, then watches the edit happen. Waits for a tab opened in the background.
  useEffect(() => {
    if (still()) return;
    const start = () => {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange', start);
      setPlaying(true);
      timer.current = setTimeout(edit, 2800);
    };
    document.addEventListener('visibilitychange', start);
    start();
    return () => {
      document.removeEventListener('visibilitychange', start);
      clearTimeout(timer.current);
    };
  }, []);

  const piece = left.find(({ id }) => id === current);
  const caption = tools.captions ? captionOf(left, words, current) : [];
  const scale = tools.zoom && piece && piece.take % 2 === 1 ? 1.22 : 1;

  return (
    <MotionConfig reducedMotion="user" transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
      <i aria-hidden="true" className="absolute inset-x-0 top-0 -z-5 hidden h-28 bg-linear-to-b from-plum/75 to-transparent feed:block" />
      <i aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-5 hidden h-[70%] bg-linear-to-t from-plum from-70% to-transparent feed:block" />
      <div className="gutter grid gap-x-10 gap-y-10 text-moon lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] feed:contents">
        <div className="grid feed:mt-auto">
          <h1 className="sr-only">You film. Clipnap cuts it, captions it and posts it.</h1>
          <div aria-hidden="true" className={`${place} invisible`}>
            {/* The longest version, invisible, keeps the page from jumping when words disappear. */}
            <Line hidden left={raw} words={rawText} />
            <p className={about}>{hero}</p>
          </div>
          <div className={place}>
            <div aria-hidden="true">
              {/* The headline stands still while words are struck out, then closes all the gaps at once. */}
              {cutting ? <Line left={raw} words={rawText} mark={mark} /> : <Line left={left} words={words} current={current} />}
            </div>
            <motion.p layout="position" className={about}>
              {hero}
            </motion.p>
          </div>
        </div>

        <div className="relative mx-auto grid w-full max-w-[34rem] place-items-center feed:contents">
          <MoonDock own step={0} className="relative col-start-1 row-start-1 w-[min(112%,92vw,50svh)] place-self-center lg:w-[min(112%,66svh,100svh-17.5rem)] wide:-my-[8svh] feed:hidden" />
          <InPhone step={0} className="relative col-start-1 row-start-1 h-[clamp(17rem,44svh,34rem)] feed:[--sit:auto] feed:top-[-27vw]! lg:h-[clamp(17rem,100svh-20.5rem,34rem)]">
            <div onClick={byUser(() => setPlaying(!playing))} className="size-full cursor-pointer">
              <div className="size-full" style={{ transform: `scale(${scale})`, transformOrigin: '51% 42%' }}>
                <Speaker talking={mouth} asleep={piece?.kind === 'pause'} />
              </div>
              {caption.length > 0 && (
                <p
                  aria-hidden="true"
                  className="absolute inset-x-[4%] top-[63%] feed:top-[51%] text-center font-display text-[9cqw] leading-[1.12] font-black text-white [paint-order:stroke] [word-spacing:0.12em] [-webkit-text-stroke:0.17em_#1b1320]">
                  {caption.map((id) => (
                    <span key={id} className={id === current ? 'text-sun' : ''}>
                      {words.get(id)}{' '}
                    </span>
                  ))}
                </p>
              )}
            </div>
          </InPhone>
        </div>
      </div>

      <div className="gutter mt-10 pb-10 text-moon feed:mt-4 short:mt-2.5 feed:px-0 feed:pb-0 wide:mt-[4svh] wide:pb-[3svh]">
        <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-3 feed:flex-nowrap feed:gap-x-3">
          <button
            type="button"
            onClick={byUser(() => setPlaying(!playing))}
            aria-label={playing ? 'Pause the clip' : 'Play the clip'}
            className="grid size-12 flex-none cursor-pointer place-items-center rounded-full bg-moon text-plum hover:bg-white">
            <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
              {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M8 4.5v15l12-7.5z" />}
            </svg>
          </button>
          <button type="button" className="button feed:flex-none feed:px-4!" onClick={byUser(() => (edited ? apply(off) : edit()))}>
            {edited ? 'Show the raw clip' : 'Edit it for me'}
          </button>
          <p className="text-lg font-bold tabular-nums feed:text-[0.9375rem] feed:leading-tight" aria-live={cutting ? 'off' : 'polite'}>
            {total === rawLength
              ? `${seconds(rawLength)} seconds, uncut`
              : `${seconds(rawLength)} seconds cut to ${seconds(total)}`}
          </p>
        </div>

        <div className="relative h-20 rounded-xl feed:h-14 short:h-11 wide:h-[clamp(3.25rem,8.5svh,5rem)] bg-[#120c16] py-2 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-blush">
          <div aria-hidden="true" className="flex h-full">
            {tokens.map(({ kind, ms }, id) => (
              <Segment key={id} id={id} kind={kind} marked={id === mark} width={left.some((one) => one.id === id) ? (ms / rawLength) * 100 : 0} />
            ))}
          </div>
          <div ref={head} aria-hidden="true" className={`pointer-events-none absolute -inset-y-2 left-0 w-[3px] rounded-full bg-raspberry ${cutting ? 'transition-[left] duration-200' : ''}`}>
            <div className="absolute -top-1 left-1/2 size-4 -translate-x-1/2 rounded-full bg-raspberry" />
          </div>
          <input
            ref={range}
            id="position"
            type="range"
            min={0}
            max={rawLength}
            step={20}
            defaultValue={0}
            aria-label="Position in the clip, in milliseconds"
            onPointerDown={byUser(() => setPlaying(false))}
            onChange={(event) => {
              stop();
              setPlaying(false);
              show(Math.min(Number(event.target.value), Math.max(0, total - 1)));
            }}
            className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
          />
        </div>
        <p className="hidden items-center justify-center gap-1.5 py-3 short:py-2 font-semibold text-mist feed:flex">
          <svg viewBox="0 0 24 24" className="nudge size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 14l6-6 6 6" />
          </svg>
          Swipe up
        </p>
      </div>
    </MotionConfig>
  );
}

function Line({
  left,
  words,
  current,
  mark,
  hidden,
}: {
  left: Piece[];
  words: Map<number, string>;
  current?: number;
  mark?: number;
  hidden?: boolean;
}) {
  const items = left.map(({ id, kind, ms }) => {
    const look = `relative inline-flex items-center whitespace-nowrap rounded-[0.12em] ${
      kind === 'word' ? '' : 'text-blush'
    } ${id === current && kind === 'word' ? 'underline decoration-raspberry decoration-[0.09em] underline-offset-[0.12em]' : ''}`;
    const inside =
      kind === 'pause' ? (
        <span className="silence block h-[0.52em] rounded-[0.12em]" style={{ width: `${ms / 900}em` }} />
      ) : (
        words.get(id)
      );
    if (hidden)
      return (
        <span key={id} className={look}>
          {inside}
        </span>
      );
    return (
      <motion.span
        key={id}
        layout="position"
        exit={{ opacity: 0, y: '0.7em', rotate: 7, transition: { duration: 0.3, ease: 'easeIn' } }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={look}>
        {inside}
        {mark !== undefined && id <= mark && kind !== 'word' && <i className="strike absolute -inset-x-[0.06em] top-1/2 h-[0.13em] origin-left rounded-full bg-raspberry" />}
      </motion.span>
    );
  });
  return (
    <div className="display relative flex flex-wrap gap-x-[0.24em] text-[clamp(2.15rem,min(4.75vw,8.6svh),5.2rem)] feed:text-[min(8.2vw,2.15rem)] short:text-[min(7vw,1.55rem)]">
      {hidden ? items : <AnimatePresence initial={false} mode="popLayout">{items}</AnimatePresence>}
    </div>
  );
}

const bars = Array.from({ length: 26 }, (_, i) => i);
const wave = (id: number, bar: number) => 0.25 + 0.75 * Math.abs(Math.sin(id * 7.3 + bar * 1.9) * Math.cos(id + bar * 0.63));

const Segment = ({ id, kind, width, marked }: { id: number; kind: string; width: number; marked: boolean }) => (
  <div
    className="h-full overflow-hidden px-px transition-[width,padding] duration-500 ease-out"
    style={{ width: `${width}%`, paddingInline: width ? undefined : 0 }}>
    <div
      className={`flex h-full items-center gap-[2px] overflow-hidden rounded-md px-1 ${
        marked ? 'bg-raspberry text-white' : kind === 'pause' ? 'silence text-[#4d3c58]' : kind === 'filler' ? 'bg-violet text-blush' : 'bg-[#3a2a44] text-moon'
      }`}>
      {kind !== 'pause' &&
        bars.map((bar) => (
          <i key={bar} className="w-[3px] flex-none rounded-full bg-current" style={{ height: `${Math.round(wave(id, bar) * 78)}%` }} />
        ))}
    </div>
  </div>
);
