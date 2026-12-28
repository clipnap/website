'use client';
import { useEffect, useState } from 'react';

import { Speaker } from '@/components/speaker';
import { speech } from './speech';
import { Chips, InPhone, MoonDock, Step, useStill, useStory } from './story';
import { Caption } from './talk';

const networks = ['Instagram', 'LinkedIn', 'Threads', 'YouTube Shorts', 'TikTok'];

export function Write() {
  const { about, idea, finish, step, wide } = useStory();
  const [network, setNetwork] = useState(0);
  const [typed, setTyped] = useState(0);
  const [fixed, setFixed] = useState(false);
  const still = useStill();

  const texts = [
    `${idea.hook} ${idea.body}`,
    `I got this wrong for years. ${idea.body} What would you add?`,
    idea.threads,
    idea.youtube,
    `${idea.hook.toLowerCase()} wait for the end`,
  ];
  const notes = [about.tags, 'Longer, ends with a question, no hashtags', 'Short, made to start a conversation', 'Title with the words people search for', 'Everything is ready. The last tap is yours'];
  const text = texts[network];
  const risky = network === 0 && !fixed;
  const seen = !wide || step === 4;
  const typing = !still && typed < text.length;

  // Writes itself in front of the visitor, so it waits until they are here.
  useEffect(() => {
    if (!typing || !seen) return;
    const timer = setTimeout(() => setTyped(typed + 2), 28);
    return () => clearTimeout(timer);
  }, [typing, typed, seen]);

  return (
    <Step step={4}>
      <div className="relative grid items-center gap-8 sm:grid-cols-[auto_minmax(0,1fr)] wide:gap-[2.4vw]">
        <MoonDock step={4} className="absolute -top-[9svh] -left-[1.5svh] w-[min(36svh,24vw)]" />
        <InPhone step={4} className="mx-auto h-[24rem] wide:h-[min(58svh,38vw)]">
          <Speaker talking={0.3} />
          <Caption said={speech(idea.hook).filter(({ out }) => !out)} at={2} />
          <p className="absolute inset-x-0 bottom-0 bg-linear-to-t from-plum to-transparent px-[6cqw] pt-[16cqw] pb-[7cqw] text-[6cqw] leading-tight font-bold text-white">{networks[network]}</p>
        </InPhone>
        <div className="relative rounded-3xl bg-white p-5 shadow-[0_30px_50px_-30px_#4a2447] sm:p-7">
          <Chips
            label="Network"
            names={networks}
            at={network}
            pick={(index) => {
              setNetwork(index);
              setTyped(0);
            }}
          />
          <div className="mt-5 min-h-40 text-xl leading-relaxed">
            <p className="sr-only">
              {text} {risky && about.claim}
            </p>
            <p aria-hidden="true">
              {typing ? text.slice(0, typed) : text}{' '}
              {typing ? (
                <i className="inline-block h-[1em] w-[3px] translate-y-[0.15em] bg-raspberry" />
              ) : (
                network === 0 && (
                  <mark className={`relative rounded px-1 text-plum transition-opacity duration-500 ${fixed ? 'bg-transparent opacity-40' : 'bg-sun/50'}`}>
                    {about.claim}
                    {fixed && <i className="strike absolute inset-x-0 top-1/2 h-[3px] origin-left rounded-full bg-raspberry" />}
                  </mark>
                )
              )}
            </p>
          </div>
          <p className="mt-2 font-semibold text-wine">{notes[network]}</p>
          <div role="status" className="mt-5 flex min-h-20 flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl bg-petal p-4 leading-snug">
            {network ? (
              <p>Same idea, rewritten for this network.</p>
            ) : fixed ? (
              <p>
                <b>Claim check passed.</b> Nothing risky left.
              </p>
            ) : (
              <>
                <p className="flex-1 basis-44">
                  <b>Check the last sentence.</b> It is {about.kind}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTyped(text.length);
                    setFixed(true);
                    finish(4);
                  }}
                  className="min-h-11 cursor-pointer rounded-[13px] bg-plum px-5 font-bold text-white transition-transform hover:bg-violet active:scale-95">
                  Fix it
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </Step>
  );
}
