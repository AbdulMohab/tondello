'use client';
import { useRef } from 'react';
import { clamp, useScreens } from './useScreens';

// Scrolling down moves this strip sideways.
const STEPS = [['dough', 'Day one', 'Flour, water, salt and a little yeast. Then nothing at all, for two days.'], ['cheese', 'Day three', 'Stretched by hand. Tomato first, cheese second, nothing in a hurry.'], ['chef', 'Ninety seconds', 'Onto the stone at 900°F. One turn, and it is done.'], ['table', 'Right now', 'Cut, carried and gone before it cools.']];
export default function Reel() {
  const host = useRef<HTMLElement>(null), track = useRef<HTMLDivElement>(null);
  useScreens(host, (s, len) => {
    const el = track.current!, k = clamp((s - .1) / (len - 1.25)), far = el.scrollWidth - innerWidth;
    el.style.transform = `translate3d(${(-k * far).toFixed(1)}px,0,0)`;
    [...el.querySelectorAll('img')].forEach((img) => { const f = img.parentElement!, mid = (f.offsetLeft + (f.offsetParent as HTMLElement).offsetLeft + f.offsetWidth / 2 - k * far) / innerWidth - .5; img.style.transform = `translate3d(${(clamp(mid, -1.2, 1.2) * -9).toFixed(2)}%,0,0) scale(1.2)`; });
  });
  return (
    <section className="reel" ref={host} aria-label="How we make it">
      <div className="reel-pin"><div className="belt" ref={track}>
        <h2>Three days<br />to make.<br />Ninety seconds<br />to bake.</h2>
        {STEPS.map(([src, t, text]) => <article key={src}><div className="shot"><img src={`/photo/${src}.webp`} alt="" loading="lazy" /></div><h3>{t}</h3><p>{text}</p></article>)}
      </div></div>
    </section>
  );
}
