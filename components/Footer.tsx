'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { PLACE } from '@/lib/place';
import Logo from './Logo';

const COLS: [string, [string, string][]][] = [
  ['Eat', [['/menu', 'Full menu'], ['/menu#pizza', 'Pizza'], ['/menu#desserts', 'Dessert'], ['/reserve', 'Book a table']]],
  ['Tondello', [['/story', 'Our story'], ['/visit', 'Visit us'], ['/contact', 'Contact'], ['/faq', 'Questions']]],
  ['You', [['/account', 'Your account'], ['/checkout', 'Checkout'], ['/privacy', 'Privacy'], ['/terms', 'Terms']]],
];
export default function Footer() {
  const big = useRef<HTMLDivElement>(null);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { big.current!.dataset.on = String(e.isIntersecting); }, { threshold: .25 }); io.observe(big.current!); return () => io.disconnect(); }, []);
  return (
    <footer className="foot-all">
      <div className="cols">
        <div className="where"><h2>Hungry again?</h2><p>{PLACE.street}, {PLACE.city}<br />{PLACE.phone}<br />{PLACE.email}</p><Link className="btn" href="/menu">Order now</Link></div>
        {COLS.map(([t, l]) => <nav key={t} aria-label={t}><h3>{t}</h3>{l.map(([h, n]) => <Link key={h} href={h}>{n}</Link>)}</nav>)}
        <div><h3>Open</h3>{PLACE.hours.map(([d, h]) => <p key={d}>{d}<br /><b>{h}</b></p>)}</div>
      </div>
      <div className="giant" ref={big}><Logo /></div>
      <p className="legal"><span>Tondello is an example brand, so the address and prices are made up.</span><span>Designed and built by <a href="https://progriso.com">Progriso</a>. Photos from Pexels.</span></p>
    </footer>
  );
}
