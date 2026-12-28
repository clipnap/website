'use client';
import { motion } from 'motion/react';

import { Chips, InPhone, MoonDock, Step, useStill, useStory } from './story';
import { topics, trends } from './texts';

/** The moon is the radar. A trend tapped on it falls into the phone as an idea. */
export function Ideas() {
  const { about, topic, trend, idea, take, pick, finish, goTo, wide } = useStory();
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
      className={wide ? 'mt-auto rounded-[6cqw] bg-white p-[7cqw] shadow-xl' : 'rounded-3xl bg-white p-6 text-plum'}>
      <p className={`font-display leading-[1.08] font-extrabold tracking-tight text-balance ${wide ? 'text-[9.6cqw]' : 'text-[1.7rem]'}`}>
        {rising ? `“${idea.hook}”` : 'Skip this one.'}
      </p>
      <p className={`mt-[0.8em] leading-snug text-slate ${wide ? 'text-[5.7cqw]' : 'text-lg'}`}>{why}</p>
      {rising && (
        <button
          type="button"
          onClick={() => {
            finish(1);
            goTo(2);
          }}
          className={`mt-[1em] cursor-pointer bg-raspberry font-bold text-white transition-transform hover:bg-wine active:scale-95 ${wide ? 'min-h-[17cqw] w-full rounded-[4.5cqw] text-[6.2cqw]' : 'min-h-12 rounded-[13px] px-6'}`}>
          Film this
        </button>
      )}
    </motion.div>
  );

  return (
    <Step step={1}>
      <div className="grid justify-items-center gap-6 wide:grid-cols-[minmax(0,1fr)_auto] wide:items-center wide:gap-[2vw]">
        <div className="grid w-full justify-items-center gap-6">
          <Chips light label="Topic" names={topics.map(({ name }) => name)} at={topic} pick={(index) => tried(index, trend === 3 ? 0 : trend)} />
          <div data-look className="relative grid w-[min(100%,25rem)] place-items-center wide:w-auto">
            <MoonDock own step={1} className="relative w-full wide:w-[min(60svh,34vw)]" />
            <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-full">
              <i className="sweep absolute inset-0" />
            </div>
            {trends.map(({ name, rising: up, x, y, size }, index) => (
              <button
                key={name}
                type="button"
                aria-pressed={index === trend}
                onClick={() => tried(topic, index)}
                style={{ left: `${x}%`, top: `${y}%`, width: `${size}%`, ['--depth' as string]: size / 3, animationDelay: `${-index * 1.7}s` }}
                className={`trend absolute grid aspect-square cursor-pointer place-content-center rounded-full p-[7%] text-center text-balance text-[clamp(0.875rem,1.15vw,1.125rem)] leading-[1.1] font-extrabold transition-[background,color,box-shadow] duration-300 ${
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
        <div className="w-full max-w-lg wide:w-auto" aria-live="polite">
          {wide ? (
            <InPhone step={1} className="h-[min(56svh,37vw)]">
              <div className="flex size-full flex-col bg-linear-to-b from-dusk to-violet p-[5cqw] pt-[9cqw]">
                <p className="text-[6cqw] font-bold text-moon">Your next idea</p>
                <div className="mt-[4cqw] grid gap-[2.5cqw]">
                  {about.ideas.map(({ hook }, index) =>
                    rising && index === trend ? null : (
                      <button
                        key={hook}
                        type="button"
                        onClick={() => tried(topic, index)}
                        className="cursor-pointer truncate rounded-[3.5cqw] bg-moon/10 px-[4.5cqw] py-[3.2cqw] text-left text-[5cqw] leading-snug font-semibold text-moon/80 hover:bg-moon/20">
                        {hook}
                      </button>
                    ),
                  )}
                </div>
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
