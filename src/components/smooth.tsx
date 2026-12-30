'use client';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect } from 'react';

/** Phones. The same query as `feed` in globals.css. */
export const feed = '(max-width: 639px)';

/** The soft scrolling of this page, for whoever has to scroll it. Empty with "reduce motion". */
export const scroller: { lenis?: Lenis } = {};

/** Soft scrolling, and everything marked `data-look` learns where the pointer is (-1 to 1, as --x and --y). */
export function Smooth() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia(feed).matches) return;
    const lenis = (scroller.lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      // A window made narrow later scrolls as on phones, without this.
      virtualScroll: () => !matchMedia(feed).matches,
    }));
    let frame = 0;
    const look = ({ clientX, clientY }: PointerEvent) => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        const all = [...document.querySelectorAll<HTMLElement>('[data-look]')];
        const boxes = all.map((element) => element.getBoundingClientRect());
        all.forEach(({ style }, index) => {
          const { left, top, width, height } = boxes[index];
          const near = (gap: number, reach: number) => String(Math.max(-1, Math.min(1, gap / reach)));
          style.setProperty('--x', near(clientX - left - width / 2, innerWidth / 2));
          style.setProperty('--y', near(clientY - top - height / 2, innerHeight / 2));
        });
      });
    };
    addEventListener('pointermove', look, { passive: true });
    return () => {
      lenis.destroy();
      scroller.lenis = undefined;
      cancelAnimationFrame(frame);
      removeEventListener('pointermove', look);
    };
  }, []);
  return null;
}
