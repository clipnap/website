'use client';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { Speaker } from '@/components/speaker';
import { Photo } from './photo';
import { lasts, speech } from './speech';
import { Chips, InPhone, Step, useStill, useStory } from './story';
import { Caption, useTalk } from './talk';

export const tool =
  'min-h-11 cursor-pointer rounded-xl border-[1.5px] border-moon/35 px-4 font-semibold transition-[background,transform] hover:bg-moon/10 active:scale-95 aria-pressed:border-pink aria-pressed:bg-pink aria-pressed:text-plum';

export function Edit() {
  const [photo, setPhoto] = useState(0);
  return (
    <Step step={3} hint={photo ? 'Tap the sock to take it out' : undefined}>
      <div className="relative grid gap-5 feed:gap-0 feed:flex feed:min-h-0 feed:flex-1 feed:flex-col">
        <Chips light label="What to edit" names={['Video', 'Photo']} at={photo} pick={setPhoto} />
        <div className="relative grid items-center gap-8 sm:grid-cols-[auto_minmax(0,1fr)] feed:contents wide:gap-[2.4vw]">{photo ? <Photo /> : <Video />}</div>
      </div>
    </Step>
  );
}

function Video() {
  const { idea, finish } = useStory();
  const said = speech(`${idea.hook} ${idea.body}`);
  const [cut, setCut] = useState<ReadonlySet<number>>(new Set());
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
      <InPhone step={3} className="mx-auto h-[26rem] [--lift:-6%] [--zoom:155%] wide:h-[min(62svh,40vw)]">
        <Speaker speaking={!!word && word.out !== 'pause'} asleep={word?.out === 'pause'} />
        <Caption said={playing ? left : left.filter(({ out }) => !out)} at={playing ? at : Math.min(2, left.length - 1)} />
      </InPhone>
      <div className="rounded-3xl bg-plum p-5 text-moon feed:relative feed:z-1 feed:-mt-8 feed:rounded-b-none feed:rounded-t-[2rem] feed:px-5 feed:pt-6 feed:pb-7 feed:grid feed:grid-cols-[1fr_auto] feed:items-center sm:p-6">
        <p className="display flex items-baseline gap-3 text-[2.1rem] tabular-nums feed:gap-2 feed:text-[1.9rem]" aria-live="polite">
          {cut.size > 0 && <s className="text-[0.7em] text-mist decoration-raspberry decoration-3">{lasts(said)} s</s>}
          <motion.span key={lasts(left)} initial={still ? false : { y: -10, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }}>
            {lasts(left)} s
          </motion.span>
        </p>
        <ul className="mt-4 flex flex-wrap gap-1.5 feed:order-last feed:col-span-2 feed:mt-4 feed:gap-1">
          {said.map(({ text, out }, index) => (
            <li key={index}>
              <button
                type="button"
                aria-pressed={cut.has(index)}
                aria-label={`${out === 'pause' ? `Pause of ${text}` : text}, cut`}
                onClick={() => toggle(index)}
                className={`relative min-h-9 cursor-pointer rounded-lg px-2 text-[1.0625rem] feed:text-base font-semibold transition-[background,color,box-shadow,transform] duration-200 active:scale-90 ${
                  cut.has(index) ? 'text-mist/80' : out === 'filler' ? 'bg-blush text-plum hover:bg-pink' : out === 'pause' ? 'bg-violet text-blush' : 'bg-dusk hover:bg-violet'
                } ${kept[at] === index ? 'shadow-[0_0_0_2.5px_var(--color-sun)]' : ''}`}>
                {text}
                {cut.has(index) && <i className="strike absolute inset-x-1 top-1/2 h-[3px] origin-left rounded-full bg-raspberry" />}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-2 feed:mt-0">
          <button type="button" className="button min-h-11!" onClick={auto}>
            {waste.length ? 'Cut it for me' : 'Put it all back'}
          </button>
          <button type="button" className={`${tool} feed:hidden`} disabled={!kept.length} onClick={() => (playing ? halt() : start(left))}>
            {playing ? 'Stop' : 'Play'}
          </button>
        </div>
      </div>
    </>
  );
}
