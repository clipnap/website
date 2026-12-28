'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { Speaker } from '@/components/speaker';
import { Photo } from './photo';
import { lasts, speech } from './speech';
import { Chips, InPhone, MoonDock, Step, useStill, useStory } from './story';
import { Caption, useTalk } from './talk';

export const tool =
  'min-h-11 cursor-pointer rounded-xl border-[1.5px] border-moon/35 px-4 font-semibold transition-[background,transform] hover:bg-moon/10 active:scale-95 aria-pressed:border-pink aria-pressed:bg-pink aria-pressed:text-plum';

export function Edit() {
  const [photo, setPhoto] = useState(0);
  return (
    <Step step={3} hint={photo ? 'Tap the sock to take it out' : undefined}>
      <div className="relative grid gap-5">
        <MoonDock step={3} className="absolute -top-[13svh] -right-[7vw] w-[min(50svh,30vw)]" />
        <Chips light label="What to edit" names={['Video', 'Photo']} at={photo} pick={setPhoto} />
        <div className="relative grid items-center gap-8 sm:grid-cols-[auto_minmax(0,1fr)] wide:gap-[2.4vw]">{photo ? <Photo /> : <Video />}</div>
      </div>
    </Step>
  );
}

function Video() {
  const { idea, finish } = useStory();
  const said = speech(`${idea.hook} ${idea.body}`);
  const [cut, setCut] = useState<ReadonlySet<number>>(new Set());
  const [big, setBig] = useState(true);
  const [zoom, setZoom] = useState(false);
  const { at, start, stop } = useTalk();
  const still = useStill();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const kept = said.map((_, index) => index).filter((index) => !cut.has(index));
  const left = kept.map((index) => said[index]);
  const waste = said.flatMap(({ out }, index) => (out && !cut.has(index) ? [index] : []));
  const playing = at >= 0 && at < kept.length;
  const word = playing ? left[at] : undefined;

  const change = (next: Set<number>) => {
    setCut(next);
    if (said.every(({ out }, index) => !out || next.has(index))) finish(3);
  };
  const toggle = (index: number) => {
    halt();
    const next = new Set(cut);
    if (!next.delete(index)) next.add(index);
    change(next);
  };
  const halt = () => {
    clearTimeout(timer.current);
    stop();
  };
  const auto = () => {
    halt();
    if (!waste.length) return setCut(new Set());
    const one = (index: number) => {
      const next = new Set([...cut, ...waste.slice(0, index + 1)]);
      change(next);
      timer.current = setTimeout(() => (index + 1 < waste.length ? one(index + 1) : start(said.filter((_, id) => !next.has(id)))), still ? 0 : index + 1 < waste.length ? 280 : 600);
    };
    one(0);
  };

  return (
    <>
      <InPhone step={3} className="mx-auto h-[26rem] wide:h-[min(62svh,40vw)]">
        <div className="size-full transition-transform duration-300 ease-out" style={{ transform: `scale(${zoom ? 1.35 : 1})`, transformOrigin: '51% 42%' }}>
          <Speaker speaking={!!word && word.out !== 'pause'} asleep={word?.out === 'pause'} />
        </div>
        <Caption small={!big} said={playing ? left : left.filter(({ out }) => !out)} at={playing ? at : Math.min(2, left.length - 1)} />
      </InPhone>
      <div className="rounded-3xl bg-plum p-5 text-moon sm:p-6">
        <p className="display flex items-baseline gap-3 text-[2.1rem] tabular-nums" aria-live="polite">
          {cut.size > 0 && <s className="text-[0.7em] text-mist decoration-raspberry decoration-3">{lasts(said)} s</s>}
          <motion.span key={lasts(left)} initial={still ? false : { y: -10, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }}>
            {lasts(left)} s
          </motion.span>
        </p>
        <div aria-hidden="true" className="mt-3 flex h-6 gap-[3px] overflow-hidden rounded-md">
          <AnimatePresence initial={false}>
            {kept.map((index) => (
              <motion.i
                key={index}
                initial={{ flexGrow: 0, opacity: 0 }}
                animate={{ flexGrow: said[index].seconds, opacity: 1 }}
                exit={{ flexGrow: 0, opacity: 0 }}
                transition={{ duration: still ? 0 : 0.3 }}
                className={`basis-0 rounded-sm ${kept[at] === index ? 'bg-sun' : { filler: 'bg-blush', pause: 'silence text-[#7a5c86]', word: 'bg-violet' }[said[index].out ?? 'word']}`}
              />
            ))}
            {/* What the cuts gave back. */}
            <motion.i key="rest" className="basis-0" animate={{ flexGrow: Number(lasts(said)) - Number(lasts(left)) }} transition={{ duration: still ? 0 : 0.3 }} />
          </AnimatePresence>
        </div>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {said.map(({ text, out }, index) => (
            <li key={index}>
              <button
                type="button"
                aria-pressed={cut.has(index)}
                aria-label={`${out === 'pause' ? `Pause of ${text}` : text}, cut`}
                onClick={() => toggle(index)}
                className={`relative min-h-9 cursor-pointer rounded-lg px-2 text-[1.0625rem] font-semibold transition-[background,color,box-shadow,transform] duration-200 active:scale-90 ${
                  cut.has(index) ? 'text-mist/80' : out === 'filler' ? 'bg-blush text-plum hover:bg-pink' : out === 'pause' ? 'bg-violet text-blush' : 'bg-dusk hover:bg-violet'
                } ${kept[at] === index ? 'shadow-[0_0_0_2.5px_var(--color-sun)]' : ''}`}>
                {text}
                {cut.has(index) && <i className="strike absolute inset-x-1 top-1/2 h-[3px] origin-left rounded-full bg-raspberry" />}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" className="button min-h-11!" onClick={auto}>
            {waste.length ? 'Cut it for me' : 'Put it all back'}
          </button>
          <button type="button" className={tool} disabled={!kept.length} onClick={() => (playing ? halt() : start(left))}>
            {playing ? 'Stop' : 'Play'}
          </button>
          <button type="button" className={tool} aria-pressed={big} onClick={() => setBig(!big)}>
            Big captions
          </button>
          <button type="button" className={tool} aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
            Zoom in
          </button>
        </div>
      </div>
    </>
  );
}
