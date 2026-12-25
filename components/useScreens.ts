'use client';
import { useEffect, useRef, type RefObject } from 'react';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/**
 * Calls draw(s) while a section is near the screen. s = how many screen heights the section has
 * been scrolled past its top, slightly eased so wheel steps feel smooth.
 */
export function useScreens(ref: RefObject<HTMLElement | null>, draw: (s: number, len: number) => void) {
  const fn = useRef(draw); fn.current = draw;
  useEffect(() => {
    const el = ref.current!; let raf = 0, s = NaN, last = NaN, prev = 0;
    const tick = (now: number) => {
      const r = el.getBoundingClientRect(), to = -r.top / innerHeight, dt = Math.min(.05, (now - prev) / 1000); prev = now;
      s = Number.isNaN(s) || calm() || Math.abs(to - s) > 3 ? to : s + (to - s) * (1 - Math.exp(-dt * 11));
      if (Math.abs(s - to) < .0004) s = to;
      if (s !== last) { fn.current(s, r.height / innerHeight); last = s; }
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { prev = performance.now(); last = NaN; raf = requestAnimationFrame(tick); } }, { rootMargin: '30% 0px' });
    const again = () => { last = NaN; };
    io.observe(el); addEventListener('resize', again);
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener('resize', again); };
  }, [ref]);
}
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (k: number) => k * k * (3 - 2 * k);
export const seg = (x: number, a: number, b: number) => ease(clamp((x - a) / (b - a)));
