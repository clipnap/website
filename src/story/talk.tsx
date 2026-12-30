'use client';
import { useEffect, useRef, useState } from 'react';

import { caption, type Said } from './speech';

/** Says a list of words one by one. `at` is the word being said, -1 when nobody talks. */
export function useTalk() {
  const [at, setAt] = useState(-1);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stop = () => {
    clearTimeout(timer.current);
    setAt(-1);
  };
  const start = (said: Said[], end: () => void = () => {}) => {
    clearTimeout(timer.current);
    const say = (index: number) => {
      if (index === said.length) {
        setAt(-1);
        return end();
      }
      setAt(index);
      timer.current = setTimeout(() => say(index + 1), { pause: 800, filler: 430, word: 240 }[said[index].out ?? 'word']);
    };
    say(0);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return { at, start, stop };
}

/** The words burned into the video, the one being said in yellow. */
export const Caption = ({ said, at }: { said: Said[]; at: number }) => (
  <p
    aria-hidden="true"
    className="absolute inset-x-[4%] top-[61%] feed:top-auto feed:bottom-12 text-center font-display text-[9.4cqw] feed:text-[min(8cqw,2.2rem)] leading-[1.12] font-black text-white [paint-order:stroke] [word-spacing:0.12em] [-webkit-text-stroke:0.17em_#1b1320]">
    {caption(said, at).map((word, index, all) => (
      <span key={index} className={index === all.length - 1 ? 'text-sun' : ''}>
        {word}{' '}
      </span>
    ))}
  </p>
);

export const Title = ({ children }: { children: React.ReactNode }) => (
  <h3 className="font-display text-[1.6rem] leading-[1.1] feed:text-[1.6rem] font-extrabold tracking-tight text-balance">{children}</h3>
);
