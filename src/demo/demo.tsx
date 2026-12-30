'use client';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { length, pieces, seconds, tokens, written, type Piece } from '@/demo/edit';
import { Speaker } from '@/components/speaker';
import { feed } from '@/components/smooth';
import { InPhone, MoonDock, useMedia } from '@/story/story';
import { hero } from '@/story/texts';

const raw = pieces(tokens, { pauses: false, fillers: false });
const rawText = written(tokens, raw);
const rawLength = length(raw);

type Tools = { pauses: boolean; fillers: boolean; captions: boolean; zoom: boolean };
const off: Tools = { pauses: false, fillers: false, captions: false, zoom: false };
const on: Tools = { pauses: true, fillers: true, captions: true, zoom: true };
// Everything the edit takes out, in the order it goes.
const cuts = tokens.flatMap(({ kind }, id) => (kind === 'word' ? [] : [id]));
const along = (ms: number) => `translateX(${(ms / rawLength) * 100}%)`;
const spring = { type: 'spring', stiffness: 260, damping: 30 } as const;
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
const about = 'mt-7 max-w-[46ch] wide:mt-[3svh] text-lg leading-normal text-mist feed:mt-3 feed:text-[1.0625rem] feed:leading-snug';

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
  const headline = useRef<HTMLDivElement>(null);
  // Phones let CSS move the mouth, which saves drawing everything again many times a second.
  const light = useMedia(feed);
  const spoken = useRef(-1);
  const moved = useRef(-Infinity);

  const { pauses, fillers } = tools;
  const left = useMemo(() => pieces(tokens, { pauses, fillers }, mark), [pauses, fillers, mark]);
  const words = useMemo(() => written(tokens, left), [left]);
  const total = length(left);
  const edited = Object.values(tools).some(Boolean);

  const show = (ms: number) => {
    time.current = ms;
    head.current!.style.transform = along(ms);
    const piece = left.find(({ to }) => ms < to) ?? left.at(-1);
    if (!piece) return;
    // The slider is invisible, so once per word is enough.
    if (piece.id !== spoken.current) range.current!.value = String(ms);
    spoken.current = piece.id;
    setCurrent(piece.id);
    if (!light) setMouth(piece.kind === 'pause' ? 0 : Math.round((0.35 + 0.65 * Math.abs(Math.sin((ms - piece.from) / 75))) * 4) / 4);
  };

  useEffect(() => {
    if (cutting) time.current = left.find(({ id }) => id === mark)!.from;
    show(Math.min(time.current, total));
    if (!playing || total === 0 || away) return;
    if (light) {
      // From word to word. The graphics chip moves the playhead in between, so the phone has nothing to calculate.
      let run: Animation;
      let from = time.current;
      const say = () => {
        show(from);
        const { to } = left.find((piece) => from < piece.to)!;
        run = head.current!.animate({ transform: [along(from), along(to)] }, to - from);
        run.onfinish = () => {
          from = to >= total ? 0 : to;
          say();
        };
      };
      say();
      return () => {
        time.current = Math.min(from + Number(run.currentTime ?? 0), total - 1);
        run.cancel();
      };
    }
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
  }, [playing, left, away, light]);

  const apply = (next: Tools) => {
    time.current = 0;
    setTools(next);
  };

  // Takes out one word or silence after the other, then plays the finished clip.
  const edit = (step = 0) => {
    // On phones the heavy moments wait until the page stands still.
    if (matchMedia(feed).matches && performance.now() - moved.current < 400) {
      timer.current = setTimeout(() => edit(step), 200);
      return;
    }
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
    const scrolled = () => (moved.current = performance.now());
    // On phones the body scrolls, and only a capturing listener hears that.
    addEventListener('scroll', scrolled, { passive: true, capture: true });
    const start = () => {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange', start);
      setPlaying(true);
      timer.current = setTimeout(edit, 2800);
    };
    document.addEventListener('visibilitychange', start);
    start();
    return () => {
      removeEventListener('scroll', scrolled, { capture: true });
      document.removeEventListener('visibilitychange', start);
      clearTimeout(timer.current);
    };
  }, []);

  // The underline follows the voice without drawing the headline again for every word.
  useLayoutEffect(() => {
    const word = cutting ? null : headline.current!.querySelector(`[data-word="${current}"]`);
    word?.setAttribute('data-now', '');
    return () => word?.removeAttribute('data-now');
  }, [current, cutting, left]);

  const piece = left.find(({ id }) => id === current);
  const caption = tools.captions ? captionOf(left, words, current) : [];
  const scale = tools.zoom && piece && piece.take % 2 === 1 ? 1.22 : 1;

  return (
    <MotionConfig reducedMotion="user" transition={spring}>
      <div className="gutter grid gap-x-10 gap-y-10 text-moon feed:flex feed:min-h-0 feed:flex-1 feed:flex-col-reverse feed:gap-6 feed:p-0 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="grid feed:px-5">
          <h1 className="sr-only">You film. Clipnap cuts it, captions it and posts it.</h1>
          <div aria-hidden="true" className={`${place} invisible`}>
            {/* The longest version, invisible, keeps the page from jumping when words disappear. */}
            <Line hidden left={raw} words={rawText} />
            <p className={about}>{hero}</p>
          </div>
          <div className={place}>
            <div ref={headline} aria-hidden="true">
              {/* The headline stands still while words are struck out, then closes all the gaps at once. */}
              {cutting ? <Line left={raw} words={rawText} mark={mark} /> : <Line left={left} words={words} />}
            </div>
            <motion.p layout="position" layoutDependency={left} className={about}>
              {hero}
            </motion.p>
          </div>
        </div>

        <div className="relative mx-auto grid w-full max-w-[34rem] place-items-center feed:flex feed:min-h-0 feed:max-w-none feed:flex-1 feed:items-stretch">
          <MoonDock own step={0} className="relative col-start-1 row-start-1 w-[min(112%,92vw,50svh)] place-self-center lg:w-[min(112%,66svh,100svh-17.5rem)] wide:-my-[8svh] feed:hidden" />
          <InPhone step={0} className="relative col-start-1 row-start-1 h-[clamp(17rem,44svh,34rem)] lg:h-[clamp(17rem,100svh-20.5rem,34rem)]">
            <div onClick={byUser(() => setPlaying(!playing))} className="size-full cursor-pointer">
              <div className="size-full" style={{ transform: `scale(${scale})`, transformOrigin: '51% 42%' }}>
                <Speaker talking={mouth} speaking={light && playing && piece?.kind !== 'pause'} asleep={piece?.kind === 'pause'} />
              </div>
              {caption.length > 0 && (
                <p
                  aria-hidden="true"
                  className="absolute inset-x-[4%] top-[63%] feed:top-auto feed:bottom-[7%] text-center font-display text-[9cqw] feed:text-[min(8cqw,2.2rem)] leading-[1.12] font-black text-white [paint-order:stroke] [word-spacing:0.12em] [-webkit-text-stroke:0.17em_#1b1320]">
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

      <div className="gutter mt-10 pb-10 text-moon feed:mt-5 feed:flex feed:items-center feed:gap-3 feed:px-5 feed:pb-6 wide:mt-[4svh] wide:pb-[3svh]">
        <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-3 feed:mb-0">
          <button
            type="button"
            onClick={byUser(() => setPlaying(!playing))}
            aria-label={playing ? 'Pause the clip' : 'Play the clip'}
            className="grid size-12 flex-none cursor-pointer place-items-center rounded-full bg-moon text-plum hover:bg-white">
            <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
              {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M8 4.5v15l12-7.5z" />}
            </svg>
          </button>
          <button type="button" className="button feed:hidden" onClick={byUser(() => (edited ? apply(off) : edit()))}>
            {edited ? 'Show the raw clip' : 'Edit it for me'}
          </button>
          <p className="text-lg font-bold tabular-nums feed:sr-only" aria-live={cutting ? 'off' : 'polite'}>
            {total === rawLength
              ? `${seconds(rawLength)} seconds, uncut`
              : `${seconds(rawLength)} seconds cut to ${seconds(total)}`}
          </p>
        </div>

        <div className="relative h-20 rounded-xl feed:h-14 feed:min-w-0 feed:flex-1 wide:h-[clamp(3.25rem,8.5svh,5rem)] bg-[#120c16] py-2 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-blush">
          <div aria-hidden="true" className="flex h-full">
            <Segments left={left} mark={mark} />
          </div>
          <div ref={head} aria-hidden="true" className={`pointer-events-none absolute inset-x-0 -inset-y-2 will-change-transform ${cutting ? 'transition-transform duration-200' : ''}`}>
            <div className="h-full w-[3px] rounded-full bg-raspberry" />
            <div className="absolute -top-1 left-[1.5px] size-4 -translate-x-1/2 rounded-full bg-raspberry" />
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
      </div>
    </MotionConfig>
  );
}

const Line = memo(function Line({
  left,
  words,
  mark,
  hidden,
}: {
  left: Piece[];
  words: Map<number, string>;
  mark?: number;
  hidden?: boolean;
}) {
  const items = left.map(({ id, kind, ms }) => {
    const look = `relative inline-flex items-center whitespace-nowrap rounded-[0.12em] ${
      kind === 'word' ? '' : 'text-blush'
    } data-now:underline data-now:decoration-raspberry data-now:decoration-[0.09em] data-now:underline-offset-[0.12em]`;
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
        data-word={kind === 'word' ? id : undefined}
        layout="position"
        layoutDependency={left}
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
    <div className="display relative flex flex-wrap gap-x-[0.24em] text-[clamp(2.15rem,min(4.75vw,8.6svh),5.2rem)] feed:text-[min(8vw,2.15rem)]">
      {hidden ? items : <AnimatePresence initial={false} mode="popLayout">{items}</AnimatePresence>}
    </div>
  );
});

const bars = Array.from({ length: 26 }, (_, i) => i);
const wave = (id: number, bar: number) => 0.25 + 0.75 * Math.abs(Math.sin(id * 7.3 + bar * 1.9) * Math.cos(id + bar * 0.63));

const Segments = memo(({ left, mark }: { left: Piece[]; mark: number }) =>
  tokens.map(({ kind, ms }, id) => (
    <Segment key={id} id={id} kind={kind} ms={ms} marked={id === mark} width={left.some((one) => one.id === id) ? (ms / rawLength) * 100 : 0} />
  )),
);

const Segment = ({ id, kind, ms, width, marked }: { id: number; kind: string; ms: number; width: number; marked: boolean }) => (
  <div
    className="h-full overflow-hidden px-px transition-[width,padding] duration-500 ease-out feed:transition-none"
    style={{ width: `${width}%`, paddingInline: width ? undefined : 0 }}>
    <div
      className={`flex h-full items-center gap-[2px] overflow-hidden rounded-md px-1 ${
        marked ? 'bg-raspberry text-white' : kind === 'pause' ? 'silence text-[#4d3c58]' : kind === 'filler' ? 'bg-violet text-blush' : 'bg-[#3a2a44] text-moon'
      }`}>
      {kind !== 'pause' &&
        // More would not fit, not even on a very wide screen.
        bars.slice(0, Math.ceil(ms / 25)).map((bar) => (
          <i key={bar} className="w-[3px] flex-none rounded-full bg-current" style={{ height: `${Math.round(wave(id, bar) * 78)}%` }} />
        ))}
    </div>
  </div>
);
