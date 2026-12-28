'use client';
import { useEffect, useRef, useState } from 'react';

import { tool } from './edit';
import { Chips, InPhone, useStill, useStory } from './story';
import { Title } from './talk';

type Look = { light: number; angle: number; sock: boolean; text: boolean };
const taken: Look = { light: 18, angle: 7, sock: true, text: false };
const fixes: { wrong: string; fix: string; said: string; look: Partial<Look>; ok: (look: Look) => boolean }[] = [
  { wrong: 'It is too dark', fix: 'Brighten', said: 'Brighter.', look: { light: 75 }, ok: ({ light }) => light >= 55 && light <= 90 },
  { wrong: 'The table is crooked', fix: 'Straighten', said: 'Straight.', look: { angle: 0 }, ok: ({ angle }) => angle === 0 },
  { wrong: 'There is a sock in it', fix: 'Take it out', said: 'No more sock.', look: { sock: false }, ok: ({ sock }) => !sock },
  { wrong: 'It needs a first line', fix: 'Add text', said: 'First line on.', look: { text: true }, ok: ({ text }) => text },
];

const Shot = ({ look, thing, story, take }: { look: Look; thing: string; story: boolean; take?: () => void }) => (
  <div
    className="absolute top-1/2 left-1/2 aspect-[9/16] w-full transition-[transform,filter] duration-350 ease-out"
    style={{
      transform: `translate(-50%, ${story ? -50 : -53}%) rotate(${look.angle}deg) scale(1.22)`,
      filter: `brightness(${0.42 + look.light * 0.0078}) saturate(${0.65 + look.light * 0.0055})`,
    }}>
    <img src="/art/photo-room.svg" alt="" className="absolute inset-0 size-full" />
    <img src={`/art/photo-${thing.toLowerCase()}.svg`} alt="" className="absolute inset-0 size-full" />
    <button
      type="button"
      onClick={take}
      disabled={!take || !look.sock}
      aria-label="Take the sock out"
      className={`absolute top-[67%] left-[62%] w-[27%] -rotate-8 cursor-pointer transition-[scale,opacity,translate] duration-400 hover:scale-110 disabled:cursor-default ${look.sock ? '' : 'translate-y-[60%] scale-0 opacity-0'}`}>
      <img src="/art/photo-sock.svg" alt="" className="w-full" />
    </button>
  </div>
);

export function Photo() {
  const { about, idea, finish } = useStory();
  const [way, setWay] = useState(0);
  const [look, setLook] = useState(taken);
  const [story, setStory] = useState(false);
  // Fixes made by "Do it for me" so far. After the last one the visitor can compare.
  const [auto, setAuto] = useState(-1);
  const [split, setSplit] = useState(78);
  const still = useStill();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const ready = fixes.every(({ ok }) => ok(look));
  useEffect(() => {
    if (ready) finish(3);
  }, [ready, finish]);

  const reset = (next = way) => {
    clearTimeout(timer.current);
    setWay(next);
    setLook(taken);
    setAuto(-1);
  };
  const run = (index = 0) => {
    setAuto(index);
    timer.current = setTimeout(
      () => {
        if (index === fixes.length) return setAuto(index + 1);
        setLook((before) => ({ ...before, ...fixes[index].look }));
        run(index + 1);
      },
      still ? 0 : 700,
    );
  };
  const compare = auto > fixes.length;

  return (
    <>
      <InPhone step={3} className="mx-auto h-[26rem] wide:h-[min(62svh,40vw)]">
        <div className="grid size-full items-center bg-plum">
          <div className={`relative w-full overflow-hidden transition-[height] duration-400 ease-out ${story ? 'h-full' : 'h-[70.3%]'}`}>
            <Shot look={look} thing={about.name} story={story} take={compare ? undefined : () => setLook({ ...look, sock: false })} />
            {compare && (
              <div aria-hidden="true" className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
                <Shot look={taken} thing={about.name} story={story} />
              </div>
            )}
            <p
              className={`pointer-events-none absolute inset-x-[7%] rounded-[3cqw] bg-plum px-[4cqw] py-[3cqw] font-display text-[7.4cqw] leading-[1.12] font-extrabold text-white transition-[translate,opacity,top] duration-400 ${story ? 'top-[11%]' : 'top-[6%]'} ${look.text ? '' : '-translate-y-6 opacity-0'}`}>
              {idea.hook}
            </p>
            {compare && (
              <>
                <i aria-hidden="true" className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white" style={{ left: `${split}%` }}>
                  <b className="absolute top-1/2 left-1/2 grid size-[14cqw] -translate-1/2 place-items-center rounded-full bg-white text-[8cqw] text-plum not-italic">↔</b>
                </i>
                <input
                  type="range"
                  id="compare"
                  value={split}
                  onChange={(event) => setSplit(Number(event.target.value))}
                  aria-label="Compare before and after"
                  className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
                />
              </>
            )}
          </div>
        </div>
      </InPhone>
      <div className="rounded-3xl bg-plum p-5 text-moon sm:p-6">
        <Chips light label="How to edit the photo" names={['On your own', 'With help', 'Do it for me']} at={way} pick={reset} />
        <div className="mt-5 min-h-56">
          {way === 0 && (
            <div className="grid gap-4 font-semibold">
              <label className="grid gap-1">
                Light
                <input id="light" type="range" min={0} max={100} value={look.light} onChange={(event) => setLook({ ...look, light: Number(event.target.value) })} className="h-7 w-full cursor-ew-resize accent-pink" />
              </label>
              <label className="grid gap-1">
                Angle
                <input
                  id="angle"
                  type="range"
                  min={-10}
                  max={10}
                  step={0.5}
                  value={look.angle}
                  onChange={(event) => {
                    const angle = Number(event.target.value);
                    // Close to straight is straight.
                    setLook({ ...look, angle: Math.abs(angle) < 1 ? 0 : angle });
                  }}
                  className="h-7 w-full cursor-ew-resize accent-pink"
                />
              </label>
              <div>
                <button type="button" className={tool} aria-pressed={look.text} onClick={() => setLook({ ...look, text: !look.text })}>
                  {look.text ? 'Text is on' : 'Add text'}
                </button>
              </div>
              <p className="font-normal text-mist">{look.sock ? 'And tap the sock. You don’t need it.' : 'Sock gone.'}</p>
            </div>
          )}
          {way === 1 && (
            <ul className="grid gap-2">
              {fixes.map(({ wrong, fix, look: right, ok }) => {
                const fixed = ok(look);
                const keys = Object.keys(right) as (keyof Look)[];
                return (
                  <li key={wrong}>
                    <button
                      type="button"
                      aria-pressed={fixed}
                      onClick={() => setLook({ ...look, ...(fixed ? Object.fromEntries(keys.map((key) => [key, taken[key]])) : right) })}
                      className={`${tool} group flex w-full items-center justify-between gap-3 text-left`}>
                      {wrong}
                      <b className="text-blush group-aria-pressed:text-plum">{fixed ? 'Done' : fix}</b>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {way === 2 && (
            <div aria-live="polite">
              <Title>{compare ? 'Done. Drag to compare.' : auto > 0 ? fixes[Math.min(auto, fixes.length) - 1].said : 'You took the photo. That was your part.'}</Title>
              {compare && <p className="mt-2 text-lg">Your original photo stays as it was.</p>}
              {compare ? (
                <button type="button" className={`${tool} mt-5`} onClick={() => reset()}>
                  Start over
                </button>
              ) : (
                <button type="button" className="button mt-5 disabled:opacity-60" disabled={auto >= 0} onClick={() => run()}>
                  Edit my photo
                </button>
              )}
            </div>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-violet pt-4">
          <button type="button" className={tool} aria-pressed={!story} onClick={() => setStory(false)}>
            Post
          </button>
          <button type="button" className={tool} aria-pressed={story} onClick={() => setStory(true)}>
            Story
          </button>
          <p role="status" className="ml-1 font-bold text-blush">
            {ready && (story ? 'Ready for your story' : 'Ready to post')}
          </p>
        </div>
      </div>
    </>
  );
}
