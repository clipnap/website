'use client';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { Speaker } from '@/components/speaker';
import { clock, speech, type Said } from './speech';
import { Chips, InPhone, Step, useStory } from './story';
import { Title, useTalk } from './talk';

const ways = ['Film', 'Talk', 'Draw'];
const hints = ['Press the red button', 'Press the microphone', 'Press “Draw it”'];

export function Film() {
  const [way, setWay] = useState(0);
  const { idea } = useStory();
  const said = speech(`${idea.hook} ${idea.body}`);
  const Way = [Camera, Voice, Drawn][way];
  return (
    <Step step={2} hint={hints[way]}>
      <div className="grid gap-6 feed:contents">
        <Chips light label="Way to make a video" names={ways} at={way} pick={setWay} />
        <div className="relative grid items-center gap-8 sm:grid-cols-[auto_minmax(0,1fr)] feed:contents wide:gap-[3vw]">
          <Way said={said} />
        </div>
      </div>
    </Step>
  );
}

/** What there is to read and press. As high in every state, so the picture on phones keeps its size. */
const card = 'sm:min-h-72 feed:min-h-38';
const place = 'relative mx-auto h-[30rem] sm:h-[27rem] wide:h-[min(66svh,44vw)]';

/** A record button for a drawn person. The visitor's own camera is never used. */
function Camera({ said }: { said: Said[] }) {
  const { finish, goTo } = useStory();
  const { at, start, stop } = useTalk();
  const [taken, setTaken] = useState(false);
  const recording = at >= 0;
  const heard = recording ? said.slice(0, at + 1) : taken ? said : [];
  const slips = heard.filter(({ out }) => out);
  const pauses = slips.filter(({ out }) => out === 'pause').length;
  const script = said.filter(({ out }) => !out);
  const read = heard.filter(({ out }) => !out).length;
  const line = Math.max(0, Math.min(script.length - 7, read - 3));

  const prompter = script.slice(line, line + 7).map(({ text }, index) => (
    <span key={line + index} className={line + index < read ? 'text-blush' : ''}>
      {text}{' '}
    </span>
  ));

  const toggle = () => {
    if (recording) return stop();
    setTaken(false);
    start(said, () => {
      setTaken(true);
      finish(2);
    });
  };
  return (
    <>
      <InPhone step={2} className={place}>
        <Speaker speaking={recording && said[at].out !== 'pause'} asleep={recording && said[at].out === 'pause'} />
        <p className="absolute inset-x-[5%] top-[3%] feed:hidden rounded-[4cqw] bg-plum/88 p-[4cqw] text-center text-[6cqw] leading-tight font-semibold text-white/65">
          {prompter}
        </p>
        <p className="absolute right-[5%] bottom-[7.5%] flex items-center gap-[2cqw] rounded-full bg-plum px-[3.5cqw] py-[1cqw] text-[5.4cqw] feed:text-[1.0625rem] font-bold text-white tabular-nums">
          {recording && <i className="pulse size-[3cqw] rounded-full bg-raspberry" />}
          {clock(Math.round(heard.reduce((sum, { seconds }) => sum + seconds, 0)))}
        </p>
        <button
          type="button"
          onClick={toggle}
          aria-label={recording ? 'Stop the pretend recording' : 'Start a pretend recording'}
          className={`absolute bottom-[5%] left-1/2 grid size-[23cqw] feed:size-[20cqw] -translate-x-1/2 cursor-pointer place-items-center rounded-full border-[1.4cqw] border-white bg-plum/40 active:scale-95 ${recording || taken ? '' : 'call'}`}>
          <span className={`bg-raspberry transition-all duration-300 ${recording ? 'size-[8.5cqw] rounded-[2cqw]' : 'size-[16.5cqw] feed:size-[14.5cqw] rounded-full'}`} />
        </button>
      </InPhone>
      <div className={card} aria-live="polite">
        <Title>
          {recording ? 'Recording' : taken ? `Got it. ${slips.length - pauses} filler words and ${pauses === 1 ? '1 long pause' : `${pauses} long pauses`}.` : 'Go on, press it'}
        </Title>
        {recording && (
          <p aria-hidden="true" className="mt-2 hidden text-lg leading-snug font-semibold text-white/65 feed:block">
            {prompter}
          </p>
        )}
        <p className={`mt-2 max-w-[34ch] text-lg leading-normal ${recording ? 'feed:hidden' : ''}`}>
          {recording ? 'Look what slips out.' : taken ? 'Leave them. Clipnap cuts them next.' : 'Your real camera stays off.'}
        </p>
        <ul className="mt-5 flex min-h-12 flex-wrap items-start gap-2.5 feed:mt-3 feed:min-h-0 feed:gap-1.5">
          {slips.map(({ text, out }, index) => (
            <motion.li
              key={index}
              initial={{ x: '-9rem', y: '-2rem', scale: 0.2, rotate: -40, opacity: 0 }}
              animate={{ x: 0, y: 0, scale: 1, rotate: index % 2 ? 4 : -3, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 15 }}
              className={`rounded-full px-4 py-1.5 text-xl font-extrabold feed:px-3 feed:py-1 feed:text-base ${out === 'pause' ? 'bg-moon/15 text-moon' : 'bg-blush text-plum'}`}>
              {out === 'pause' ? `pause ${text}` : text.replace(',', '')}
            </motion.li>
          ))}
        </ul>
        {taken && (
          <button type="button" className="button mt-6 feed:hidden" onClick={() => goTo(3)}>
            Go to the edit
          </button>
        )}
      </div>
    </>
  );
}

function Voice({ said }: { said: Said[] }) {
  const { idea, finish } = useStory();
  const [seconds, setSeconds] = useState(0);
  const [listening, setListening] = useState(false);
  const found = seconds >= 45;

  useEffect(() => {
    if (!listening) return;
    if (found) {
      setListening(false);
      return finish(2);
    }
    const timer = setTimeout(() => setSeconds(seconds + 1), 60);
    return () => clearTimeout(timer);
  }, [listening, seconds, found, finish]);

  return (
    <>
      <InPhone step={2} className={place}>
        <div className="grid size-full place-content-center justify-items-center gap-[9cqw] bg-petal feed:gap-[4cqw]">
          <button
            type="button"
            onClick={() => {
              setSeconds(0);
              setListening(!listening);
            }}
            aria-label={listening ? 'Stop the pretend voice message' : 'Start a pretend voice message'}
            className={`grid size-[38cqw] feed:size-[29cqw] cursor-pointer place-items-center rounded-full bg-raspberry text-white active:scale-95 ${listening || found ? '' : 'call'}`}>
            <svg viewBox="0 0 24 24" className="size-[16cqw]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <rect x="9" y="2" width="6" height="12" rx="3" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
            </svg>
          </button>
          <p className="display text-[14cqw] tabular-nums feed:text-[11cqw]">{clock(seconds)}</p>
          <div aria-hidden="true" className="flex h-[17cqw] items-center gap-[1.2cqw] feed:h-[11cqw]">
            {Array.from({ length: 21 }, (_, index) => (
              <i key={index} className={`w-[1.7cqw] rounded-full bg-plum ${listening ? 'voice' : ''}`} style={{ height: `${20 + ((index * 53) % 78)}%`, animationDelay: `${-index * 0.13}s` }} />
            ))}
          </div>
        </div>
      </InPhone>
      <div className={card} aria-live="polite">
        <Title>{listening ? 'Listening' : found ? 'Found the point' : 'Tell it like a voice message'}</Title>
        {found && !listening ? (
          <>
            <p className="mt-2 max-w-[34ch] text-xl leading-snug feed:text-lg">“{idea.hook}”</p>
            <ul className="my-4 grid max-w-xs gap-2 feed:my-3 feed:max-w-none feed:grid-cols-[auto_auto_1fr]">
              {['Carousel', 'Story', 'Animated video'].map((name, index) => (
                <motion.li
                  key={name}
                  initial={{ x: -120, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 20, delay: index * 0.12 }}
                  className="rounded-xl bg-moon px-4 py-2.5 font-bold text-plum feed:px-3 feed:text-center feed:text-[0.9375rem]">
                  {name}
                </motion.li>
              ))}
            </ul>
            <p className="feed:hidden">Made from what you said. Nothing added.</p>
          </>
        ) : listening ? (
          <p className="mt-2 max-w-[36ch] text-lg leading-relaxed" aria-hidden="true">
            {said.slice(0, Math.ceil((seconds / 45) * said.length)).map(({ text, out }, index) =>
              out === 'pause' ? null : (
                <span key={index} className={out ? 'text-blush' : ''}>
                  {text}{' '}
                </span>
              ),
            )}
          </p>
        ) : (
          <p className="mt-2 max-w-[34ch] text-lg leading-normal">Press the microphone. Your real one stays off.</p>
        )}
      </div>
    </>
  );
}

const frames = [1, 2, 3, 4, 5, 6];
const styles = ['Pixel', 'Comic', '3D', 'Chalk', 'Flat', 'Pencil'];
const styleOf = (index: number) => `/art/style-${styles[index].toLowerCase()}.svg`;

function Drawn() {
  const { finish } = useStory();
  // Frames drawn so far, then the frame that is playing. -1 before the start.
  const [drawn, setDrawn] = useState(-1);
  const [frame, setFrame] = useState(-1);
  const [style, setStyle] = useState(1);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (drawn < 0 || drawn === 6) return;
    timer.current = setTimeout(() => setDrawn(drawn + 1), 380);
    return () => clearTimeout(timer.current);
  }, [drawn]);
  useEffect(() => {
    if (frame < 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const next = setTimeout(() => setFrame((frame + 1) % 6), 1700);
    return () => clearTimeout(next);
  }, [frame]);

  const moving = frame >= 0;
  return (
    <>
      <InPhone step={2} className={place}>
        {moving && style === 1 ? (
          <div className="relative size-full overflow-hidden bg-plum">
            <img key={frame} src={`/art/frame-${frame + 1}.svg`} alt="" className={`size-full object-cover ${frame % 2 ? 'film-out' : 'film-in'}`} />
            <div aria-hidden="true" className="absolute inset-x-[5%] bottom-[3%] flex gap-[1.5cqw]">
              {frames.map((one) => (
                <i key={one} className={`h-[1.6cqw] flex-1 rounded-full ${one <= frame + 1 ? 'bg-white' : 'bg-white/35'}`} />
              ))}
            </div>
          </div>
        ) : moving ? (
          <div className="grid size-full content-center gap-[6cqw] bg-plum p-[6cqw] text-center text-white">
            <img key={style} src={styleOf(style)} alt="" className="film-in w-full rounded-[6cqw] feed:absolute feed:inset-0 feed:size-full feed:rounded-none feed:object-cover" />
            <p className="font-display text-[8cqw] leading-tight font-extrabold feed:hidden">Your story in {style === 2 ? '3D' : styles[style].toLowerCase()}</p>
          </div>
        ) : (
          <div className="grid size-full grid-cols-2 grid-rows-3 gap-[3cqw] bg-plum p-[4cqw] feed:grid-cols-3 feed:grid-rows-2">
            {frames.map((one) => (
              <div key={one} className="relative grid min-h-0 place-items-center overflow-hidden rounded-[4cqw] bg-dusk text-[10cqw] font-extrabold text-mist/70 feed:text-[8cqw]">
                {one}
                <img
                  src={`/art/frame-${one}.svg`}
                  alt=""
                  loading="lazy"
                  className={`absolute inset-0 size-full object-cover object-bottom transition-[clip-path,scale] duration-500 ease-out ${one <= drawn ? '[clip-path:circle(150%_at_20%_10%)]' : 'scale-125 [clip-path:circle(0%_at_20%_10%)]'}`}
                />
              </div>
            ))}
          </div>
        )}
      </InPhone>
      <div className={card} aria-live="polite">
        <Title>{moving ? 'There is your video' : drawn === 6 ? 'Six drawings. Do you like them?' : '“Why do onions make you cry?”'}</Title>
        <p className="mt-2 max-w-[34ch] text-lg leading-normal">
          {moving ? 'Now try another style.' : drawn === 6 ? 'The video is made only after you say yes.' : 'That sentence is all it needs.'}
        </p>
        {moving ? (
          <div role="group" aria-label="Style" className="mt-4 grid max-w-sm grid-cols-3 gap-2.5 feed:mt-3 feed:max-w-none feed:grid-cols-6 feed:gap-2">
            {styles.map((name, index) => (
              <button
                key={name}
                type="button"
                aria-pressed={index === style}
                onClick={() => {
                  setStyle(index);
                  setFrame(0);
                }}
                className="group cursor-pointer text-sm font-semibold feed:text-[0.8125rem]">
                <img src={styleOf(index)} alt="" className="mb-1 w-full rounded-xl transition-transform group-hover:scale-105 group-aria-pressed:outline-3 group-aria-pressed:outline-offset-2 group-aria-pressed:outline-blush" />
                {name}
              </button>
            ))}
          </div>
        ) : drawn === 6 ? (
          <button
            type="button"
            className="button mt-5 feed:mt-3 feed:w-full"
            onClick={() => {
              setFrame(0);
              finish(2);
            }}>
            Yes, make it move
          </button>
        ) : (
          <button type="button" className="button mt-5 feed:mt-3 feed:w-full disabled:opacity-60" disabled={drawn >= 0} onClick={() => setDrawn(0)}>
            {drawn >= 0 ? 'Drawing' : 'Draw it'}
          </button>
        )}
      </div>
    </>
  );
}
