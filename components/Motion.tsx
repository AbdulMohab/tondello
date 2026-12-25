'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { clamp, ease } from './useScreens';

// Light scroll motion for the inner pages. Mark an element with data-m:
//   fold = opens like a box lid as it comes up, roll = a pizza that rolls with the scroll, drift = a slow background photo
export default function Motion() {
  const path = usePathname();
  useEffect(() => {
    const all = [...document.querySelectorAll<HTMLElement>('[data-m]')];
    if (!all.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      for (const el of all) {
        const box = el.parentElement!.getBoundingClientRect(), H = innerHeight;
        if (box.bottom < -200 || box.top > H + 200) continue;
        if (el.dataset.m === 'fold') { const k = ease(clamp((H - box.top) / (H * .55))); el.style.transform = `perspective(1400px) rotateX(${((1 - k) * -62).toFixed(2)}deg)`; }
        else if (el.dataset.m === 'roll') el.style.transform = `rotate(${(scrollY * .16).toFixed(2)}deg)`;
        else el.style.transform = `translate3d(0,${(scrollY * .22).toFixed(1)}px,0) scale(1.06)`;
      }
    };
    const ask = () => { raf ||= requestAnimationFrame(draw); };
    draw(); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, [path]);
  return null;
}
