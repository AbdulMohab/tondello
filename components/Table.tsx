'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { PLACE } from '@/lib/place';
import { seg, useScreens } from './useScreens';

// A photo that grows from a small window to the whole screen.
export default function Table() {
  const host = useRef<HTMLElement>(null);
  useScreens(host, (s) => { const k = seg(s, -.7, .3); host.current!.style.setProperty('--k', k.toFixed(4)); host.current!.style.setProperty('--t', seg(s, .12, .5).toFixed(4)); });
  return (
    <section className="table" ref={host}>
      <div className="table-pin">
        <div className="window"><img src="/photo/candle.webp" alt="A candle-lit table for two" loading="lazy" /></div>
        <div className="invite"><h2>Come hungry.</h2>
          <dl>{PLACE.hours.map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl>
          <Link className="btn red" href="/reserve">Book a table</Link></div>
      </div>
    </section>
  );
}
