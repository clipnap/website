'use client';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect } from 'react';

/** Soft scrolling, and everything marked `data-look` learns where the pointer is (-1 to 1, as --x and --y). */
export function Smooth() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true });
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
      cancelAnimationFrame(frame);
      removeEventListener('pointermove', look);
    };
  }, []);
  return null;
}
