'use client';
import { animate, motion } from 'motion/react';
import { useEffect, useState } from 'react';

import { Speaker } from '@/components/speaker';
import { hour, speech } from './speech';
import { Chips, InPhone, Step, useStill, useStory } from './story';
import { Caption } from './talk';
import { days } from './week';

const levels = [
  { name: 'You lead', text: 'The video is saved and the caption is copied. You post it yourself.', button: 'Open Instagram', after: 'You did the last tap.' },
  { name: 'You approve', text: 'Everything is ready. Post it?', button: 'Yes, post it', after: 'You said yes once.' },
  { name: 'It runs', text: 'No question this time. It goes out by itself.', button: 'Skip to that moment', after: 'You did nothing at all.' },
];
const likes = 143;
const hearts = Array.from({ length: 22 }, (_, i) => ({
  left: `${8 + ((i * 37) % 84)}%`,
  x: Math.sin(i * 2.3) * 90,
  y: -260 - ((i * 71) % 240),
  turn: Math.sin(i * 1.7) * 40,
  size: 24 + ((i * 13) % 26),
  color: ['#d91f63', '#ff8fb5', '#f0b93a'][i % 3],
}));

export function Post() {
  const { about, idea, slot, finish } = useStory();
  const [level, setLevel] = useState(1);
  const [posted, setPosted] = useState(false);
  const [count, setCount] = useState(0);
  // 1: a comment arrived, 2: Clipnap is typing, 3: it answered.
  const [talk, setTalk] = useState(0);
  const still = useStill();
  const { text, button, after } = levels[level];

  useEffect(() => {
    if (!posted) return;
    const run = animate(0, likes, { duration: still ? 0 : 2.4, ease: 'easeOut', onUpdate: (value) => setCount(Math.round(value)) });
    const timers = [1100, 2000, 3300].map((wait, index) => setTimeout(() => setTalk(index + 1), wait));
    return () => {
      run.stop();
      timers.forEach(clearTimeout);
    };
  }, [posted, still]);

  const back = () => {
    setPosted(false);
    setCount(0);
    setTalk(0);
  };
  const bubble = 'w-fit rounded-2xl px-4 py-2.5 text-lg feed:px-3.5 feed:py-1.5 feed:text-base';
  const arrive = { initial: still ? (false as const) : { scale: 0.6, y: 24, opacity: 0 }, animate: { scale: 1, y: 0, opacity: 1 }, transition: { type: 'spring', stiffness: 300, damping: 20 } as const };
  return (
    <Step step={6}>
      <div className="relative grid items-center gap-8 sm:grid-cols-[auto_minmax(0,1fr)] feed:relative feed:flex feed:min-h-0 feed:flex-1 feed:flex-col feed:items-stretch feed:gap-0 wide:gap-[3.4vw]">
        <InPhone
          step={6}
          className="mx-auto h-[26rem] [--zoom:138%] wide:h-[min(64svh,42vw)]"
          over={
            posted &&
            !still && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                {hearts.map(({ left, x, y, turn, size, color }, index) => (
                  <motion.svg
                    key={index}
                    viewBox="0 0 24 24"
                    className="absolute bottom-[18%]"
                    style={{ left, width: size }}
                    initial={{ y: 0, x: 0, scale: 0, opacity: 1 }}
                    animate={{ y, x, rotate: turn, scale: [0, 1.2, 1], opacity: [1, 1, 0] }}
                    transition={{ duration: 1.9, delay: index * 0.07, ease: 'easeOut' }}>
                    <path d="M12 21C5 15 2 11.5 2 7.5A5 5 0 0 1 12 6a5 5 0 0 1 10 1.5C22 11.5 19 15 12 21Z" fill={color} />
                  </motion.svg>
                ))}
              </div>
            )
          }>
          <Speaker talking={posted ? 0.8 : 0.3} speaking={posted && count < likes} />
          <div className="feed:hidden">
            <Caption said={speech(idea.hook).filter(({ out }) => !out)} at={2} />
          </div>
        </InPhone>
        <div className="relative feed:absolute feed:inset-x-0 feed:bottom-0 feed:grid feed:bg-linear-to-t feed:from-plum feed:from-60% feed:to-transparent feed:px-5 feed:pt-16 feed:pb-7 feed:text-white">
          <Chips
            className="feed:hidden"
            label="How much runs by itself"
            names={levels.map(({ name }) => name)}
            at={level}
            pick={(index) => {
              setLevel(index);
              back();
            }}
          />
          <div className="mt-6 min-h-36 feed:mt-0 feed:min-h-0 feed:text-center" aria-live="polite">
            {posted ? (
              <div className="feed:flex feed:items-baseline feed:justify-center feed:gap-4">
                <p className="display text-[clamp(1.9rem,3vw,3rem)] feed:text-[2.2rem]">It’s out</p>
                <p className="mt-2 text-xl feed:mt-0" aria-hidden="true">
                  <b className="display text-[2.4rem] feed:text-[1.6rem] text-wine tabular-nums feed:text-blush">{count}</b> likes
                </p>
                <p className="mt-1 text-lg feed:hidden">{after}</p>
              </div>
            ) : (
              <>
                <p className="display text-[clamp(1.9rem,3vw,3rem)] feed:text-[min(8.4vw,2.2rem)]">
                  {days[slot.day]}, {hour(slot.minutes)}
                </p>
                <p className="mt-3 max-w-[34ch] text-lg leading-normal feed:mx-auto feed:mt-1.5">{text}</p>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              if (posted) return back();
              setPosted(true);
              finish(6);
            }}
            className="min-h-12 cursor-pointer rounded-[13px] bg-plum px-5 font-bold feed:mt-5 feed:min-h-13 feed:bg-raspberry text-white transition-transform hover:scale-104 hover:bg-violet active:scale-95">
            {posted ? 'Again' : button}
          </button>
          <div className="mt-7 feed:order-first feed:mt-0 feed:mb-5 wide:min-h-36" aria-live="polite">
            {posted && (
              <p className="mb-2.5 text-lg leading-snug feed:mb-2 feed:w-fit feed:rounded-lg feed:bg-plum/70 feed:px-2.5 feed:py-1 feed:text-[min(3.7vw,1rem)]">
                “Comment {about.comment} and I’ll send you the details.”
              </p>
            )}
            {talk > 0 && (
              <div className="grid gap-2">
                <motion.p {...arrive} className={`${bubble} rounded-bl-sm bg-white font-bold feed:text-plum`}>
                  {about.comment}
                </motion.p>
                {talk > 1 && (
                  <motion.p {...arrive} className={`${bubble} justify-self-end rounded-br-sm bg-raspberry text-white`}>
                    {talk === 2 ? (
                      <span className="flex h-7 items-center gap-1.5" role="img" aria-label="Clipnap is answering">
                        {[0, 1, 2].map((dot) => (
                          <i key={dot} className="pulse size-2 rounded-full bg-white" style={{ animationDelay: `${dot * 0.18}s` }} />
                        ))}
                      </span>
                    ) : (
                      about.reply
                    )}
                  </motion.p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Step>
  );
}
