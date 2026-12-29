'use client';
import { motion } from 'motion/react';

import { Chips, InPhone, MoonDock, Step, useStill, useStory } from './story';
import { topics, trends } from './texts';

/** The moon is the radar. A trend tapped on it falls into the phone as an idea. */
export function Ideas() {
  const { topic, trend, idea, take, pick, finish, goTo, wide } = useStory();
  const still = useStill();
  const tried = (nextTopic: number, nextTrend: number) => {
    pick(nextTopic, nextTrend);
    finish(1);
  };
  const { rising, why } = trends[trend];

  const card = (
    <motion.div
      key={`${take} ${trend}`}
      initial={still ? false : { y: wide ? '-45%' : -90, scale: 0.5, rotate: -9, opacity: 0 }}
      animate={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 230, damping: 19 }}
      className={wide ? 'my-auto rounded-[6cqw] bg-white p-[7cqw] shadow-xl' : 'rounded-3xl bg-white p-6 text-plum feed:p-4'}>
      <p className={`font-display leading-[1.08] font-extrabold tracking-tight text-balance ${wide ? 'text-[9.6cqw]' : 'text-[1.7rem] feed:text-[1.35rem]'}`}>
        {rising ? `“${idea.hook}”` : 'Skip this one.'}
      </p>
      <p className={`leading-snug text-slate ${wide ? 'mt-[0.8em] text-[5.7cqw]' : 'mt-[0.8em] text-lg feed:mt-1.5 feed:text-base short:hidden'}`}>{why}</p>
      {rising && (
        <button
          type="button"
          onClick={() => {
            finish(1);
            goTo(2);
          }}
          className={`cursor-pointer bg-raspberry font-bold text-white transition-transform hover:bg-wine active:scale-95 ${wide ? 'mt-[1em] min-h-[17cqw] w-full rounded-[4.5cqw] text-[6.2cqw]' : 'mt-[1em] min-h-12 rounded-[13px] px-6 feed:mt-3 feed:min-h-11 feed:w-full'}`}>
          Film this
        </button>
      )}
    </motion.div>
  );

  return (
    <Step step={1}>
      <div className="grid justify-items-center gap-6 feed:contents wide:grid-cols-[minmax(0,1fr)_auto] wide:items-center wide:gap-[2vw]">
        <div className="grid w-full justify-items-center gap-6 feed:contents">
          <Chips bar light label="Topic" names={topics.map(({ name }) => name)} at={topic} pick={(index) => tried(index, trend === 3 ? 0 : trend)} />
          <div data-look className="relative grid w-[min(100%,25rem)] place-items-center feed:my-auto feed:w-[min(100%,100dvh-28.6rem)] short:w-[min(100%,100dvh-23.6rem)] feed:self-center wide:w-auto">
            <MoonDock own step={1} className="relative w-full wide:w-[min(60svh,34vw)]" />
            {trends.map(({ name, rising: up, x, y, size }, index) => (
              <button
                key={name}
                type="button"
                aria-pressed={index === trend}
                onClick={() => tried(topic, index)}
                style={{ left: `${x}%`, top: `${y}%`, width: `${size}%`, ['--depth' as string]: size / 3, animationDelay: `${-index * 1.7}s` }}
                className={`trend absolute grid aspect-square cursor-pointer place-content-center rounded-full p-[7%] text-center text-balance text-[clamp(0.875rem,1.15vw,1.125rem)] feed:p-1 feed:text-[min(0.8125rem,1.8dvh)] short:p-0 short:text-[0.6875rem] feed:leading-tight leading-[1.1] font-extrabold transition-[background,color,box-shadow] duration-300 ${
                  index === trend
                    ? 'bg-raspberry text-white shadow-[0_0_0_6px_#d91f6355]'
                    : up
                      ? 'bg-pink text-plum shadow-[0_10px_24px_-8px_#1b132099] hover:bg-blush'
                      : 'bg-white text-plum shadow-[inset_0_0_0_2px_#8b7c93] hover:bg-petal'
                }`}>
                {name}
                <small className="mt-1 block text-[0.8125rem] font-semibold">
                  <span aria-hidden="true">{up ? '↑' : '↓'} </span>
                  {up ? 'rising' : 'falling'}
                </small>
              </button>
            ))}
          </div>
        </div>
        <div className="w-full max-w-lg feed:mb-3 wide:w-auto" aria-live="polite">
          {wide ? (
            <InPhone step={1} className="h-[min(56svh,37vw)]">
              <div className="flex size-full flex-col bg-linear-to-b from-dusk to-violet p-[5cqw] pt-[9cqw]">
                <p className="text-[6cqw] font-bold text-moon">Your next idea</p>
                {card}
              </div>
            </InPhone>
          ) : (
            card
          )}
        </div>
      </div>
    </Step>
  );
}
