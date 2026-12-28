'use client';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { length, pieces, seconds, tokens, written, type Piece } from '@/demo/edit';
import { Moon } from '@/components/moon';
import { Speaker } from '@/components/speaker';

const raw = pieces(tokens, { pauses: false, fillers: false });
const rawText = written(tokens, raw);
const rawLength = length(raw);

type Tools = { pauses: boolean; fillers: boolean; captions: boolean; zoom: boolean };
const off: Tools = { pauses: false, fillers: false, captions: false, zoom: false };
const on: Tools = { pauses: true, fillers: true, captions: true, zoom: true };
// Everything the edit takes out, in the order it goes.
const cuts = tokens.flatMap(({ kind }, id) => (kind === 'word' ? [] : [id]));
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const names: Record<keyof Tools, string> = {
  pauses: 'Cut pauses',
  fillers: 'Cut filler words',
  captions: 'Captions',
  zoom: 'Zoom on cuts',
};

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
const about = 'mt-7 max-w-[46ch] text-lg leading-normal text-mist';
const intro =
  'Clipnap is the app for people who make their own videos. It does the editing, the captions and the posting. Coming soon for iPhone and Android.';

export function Demo() {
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
    if (!playing || total === 0) return;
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
  }, [playing, left]);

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
      <div className="gutter grid gap-x-10 gap-y-10 text-moon lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="grid">
          <h1 className="sr-only">You film. Clipnap cuts it, captions it and posts it.</h1>
          <div aria-hidden="true" className={`${place} invisible`}>
            {/* The longest version, invisible, keeps the page from jumping when words disappear. */}
            <Line hidden left={raw} words={rawText} />
            <p className={about}>{intro}</p>
          </div>
          <div className={place}>
            <div aria-hidden="true">
              {/* The headline stands still while words are struck out, then closes all the gaps at once. */}
              {cutting ? <Line left={raw} words={rawText} mark={mark} /> : <Line left={left} words={words} current={current} />}
            </div>
            <motion.p layout="position" className={about}>
              {intro}
            </motion.p>
          </div>
        </div>

        <div data-look className="relative mx-auto grid w-full max-w-[34rem] place-items-center">
          <Moon className="absolute top-1/2 left-1/2 aspect-square w-[min(112%,92vw,50svh)] lg:w-[min(112%,66svh)] -translate-x-1/2 -translate-y-1/2" />
          <div
            onClick={byUser(() => setPlaying(!playing))}
            className="phone relative aspect-[9/16] cursor-pointer h-[clamp(17rem,44svh,34rem)] lg:h-[clamp(20rem,58vh,34rem)] overflow-hidden rounded-[2rem] border-[7px] border-[#0c0810] [container-type:inline-size] bg-violet shadow-[0_30px_60px_-20px_#000]">
            <div className="size-full" style={{ transform: `scale(${scale})`, transformOrigin: '51% 42%' }}>
              <Speaker talking={mouth} asleep={piece?.kind === 'pause'} />
            </div>
            {caption.length > 0 && (
              <p
                aria-hidden="true"
                className="absolute inset-x-3 top-[63%] text-center [word-spacing:0.12em] font-display text-[9cqw] leading-[1.12] font-black text-white [paint-order:stroke] [-webkit-text-stroke:6px_#1b1320]">
                {caption.map((id) => (
                  <span key={id} className={id === current ? 'text-sun' : ''}>
                    {words.get(id)}{' '}
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="gutter mt-10 pb-10 text-moon">
        <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button
            type="button"
            onClick={byUser(() => setPlaying(!playing))}
            aria-label={playing ? 'Pause the clip' : 'Play the clip'}
            className="grid size-12 cursor-pointer place-items-center rounded-full bg-moon text-plum hover:bg-white">
            <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
              {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M8 4.5v15l12-7.5z" />}
            </svg>
          </button>
          <button type="button" className="button" onClick={byUser(() => (edited ? apply(off) : edit()))}>
            {edited ? 'Show the raw clip' : 'Edit it for me'}
          </button>
          <p className="text-lg font-bold tabular-nums" aria-live={cutting ? 'off' : 'polite'}>
            {total === rawLength
              ? `${seconds(rawLength)} seconds, uncut`
              : `${seconds(rawLength)} seconds cut to ${seconds(total)}`}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-1 xl:ml-auto">
            {(Object.keys(names) as (keyof Tools)[]).map((tool) => (
              <button
                key={tool}
                type="button"
                role="switch"
                aria-checked={tools[tool]}
                onClick={byUser(() => setTools({ ...tools, [tool]: !tools[tool] }))}
                className="flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold">
                <span
                  className={`flex h-6 w-10 rounded-full p-[3px] transition-colors ${tools[tool] ? 'bg-raspberry' : 'bg-[#6d5c78]'}`}>
                  <span className={`size-[18px] rounded-full bg-white transition-transform ${tools[tool] ? 'translate-x-4' : ''}`} />
                </span>
                {names[tool]}
              </button>
            ))}
          </div>
        </div>

        <div className="relative h-20 rounded-xl bg-[#120c16] py-2 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-blush">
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
            className="absolute inset-0 size-full cursor-ew-resize opacity-0"
          />
        </div>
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
    <div className="display relative flex flex-wrap gap-x-[0.24em] text-[clamp(2.15rem,min(4.75vw,9vh),5.2rem)]">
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
