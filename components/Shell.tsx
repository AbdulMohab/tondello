'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useBag } from '@/lib/bag';
import type { Menu } from '@/lib/types';
import Bag from './Bag';
import Footer from './Footer';
import Logo from './Logo';
import Motion from './Motion';

const Ctx = createContext<{ menu: Menu; openBag: () => void }>({ menu: { products: [], open: true }, openBag: () => {} });
export const useShop = () => useContext(Ctx);
const NAV = [['/menu', 'Menu'], ['/story', 'Our story'], ['/visit', 'Visit us'], ['/reserve', 'Book a table']];

export const CartIcon = () => <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 3.5h2.6l2.5 11.2h10.6l2.3-8.2H6" /><circle cx="9" cy="19.5" r="1.4" /><circle cx="17" cy="19.5" r="1.4" /></svg>;
const Person = () => <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6" /></svg>;

export default function Shell({ menu, children }: { menu: Menu; children: ReactNode }) {
  const [bag, setBag] = useState(false), path = usePathname(), count = useBag().reduce((s, l) => s + l.qty, 0), nav = useRef<HTMLDialogElement>(null);
  useEffect(() => { setBag(false); nav.current?.close(); }, [path]);
  const items = `${count} ${count === 1 ? 'item' : 'items'}`;
  return (
    <Ctx value={{ menu, openBag: () => setBag(true) }}>
      <a className="skip" href="#content">Skip to content</a>
      <header className="head">
        <Link className="brand" href="/" aria-label="Tondello, home"><Logo /></Link>
        <nav aria-label="Main">{NAV.map(([h, t]) => <Link key={h} href={h} aria-current={path === h ? 'page' : undefined}>{t}</Link>)}</nav>
        <div className="tools">
          <Link className="icon" href="/account" aria-label="Your account"><Person /></Link>
          <button type="button" className="icon cart" onClick={() => setBag(true)} aria-label={`Open cart, ${items}`}><CartIcon />{count > 0 && <b key={count}>{count}</b>}</button>
          <Link className="btn red now" href="/menu">Order now</Link>
          <button type="button" className="icon burger" onClick={() => nav.current?.showModal()} aria-label="Open the site menu"><svg viewBox="0 0 24 24" width="26" height="26" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M3.5 8h17M3.5 16h17" /></svg></button>
        </div>
      </header>
      <dialog ref={nav} className="sheet" aria-label="Site menu" onClick={(e) => { if ((e.target as HTMLElement).closest('a')) nav.current?.close(); }}>
        <div><Logo /><button type="button" className="link" onClick={() => nav.current?.close()}>Close</button></div>
        <nav>{[['/', 'Home'], ...NAV, ['/faq', 'Questions'], ['/contact', 'Contact'], ['/account', 'Your account']].map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}</nav>
      </dialog>
      <div id="content">{children}</div>
      <Motion />
      <Footer />
      <Bag open={bag} onClose={() => setBag(false)} menu={menu} />
    </Ctx>
  );
}
