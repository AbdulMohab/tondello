'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { add } from '@/lib/bag';
import { CATS, usd } from '@/lib/shop';
import type { Category, Product } from '@/lib/types';
import Logo from './Logo';
import { useShop } from './Shell';
import { clamp, ease, seg, useScreens } from './useScreens';

// The menu as a real book. Scrolling opens the cover, turns the pages and closes it again.
// A resting page is plain flat HTML, so its text stays sharp and its buttons work. Only the
// page that is turning is drawn as a chain of narrow strips, which lets the paper bend.
type Leaf = { front: ReactNode; back: ReactNode; stiff?: boolean };
const DRIFT = [[-6, 14], [-7, -9], [-9, 22], [-3, 12], [-7, 16], [-12, -14], [-14, 11], [-15, 15]]; // how far each ingredient floats and turns
const START = .45, STRIPS = 8, TAIL = 1.55;

function Dishes({ title, line, list, start }: { title: string; line: string; list: Product[]; start: boolean }) {
  const [done, setDone] = useState('');
  return (
    <div className="paper dishes">
      <h3>{title}</h3><p className="sub">{line}</p>
      <ul>{list.map((p) => (
        <li key={p.id} data-off={!p.available}>
          {p.photo && <img src={p.photo} width={120} height={120} alt="" loading={start ? 'eager' : 'lazy'} />}
          <div><strong>{p.name}</strong><span>{p.blurb}</span></div>
          <b>{usd(p.prices[p.kind === 'pizza' ? 1 : 0])}</b>
          <button type="button" disabled={!p.available} aria-label={p.available ? `Add ${p.name} to cart` : `${p.name} is sold out`} data-done={done === p.id} onClick={() => { add(p.id, p.kind === 'pizza' ? 1 : 0); setDone(p.id); setTimeout(() => setDone(''), 1200); }}>{done === p.id ? '✓' : '+'}</button>
        </li>))}</ul>
    </div>
  );
}
const Photo = ({ src, children }: { src: string; children: ReactNode }) => <div className="paper full"><img src={src} alt="" loading="lazy" /><p>{children}</p></div>;
const Front = <div className="cover"><Logo /><p>The menu</p></div>, Back = <div className="cover back"><Logo /><p>See you at the table.</p></div>, Blank = <div className="paper" />;

// The home page book shows every section. The one on the menu page pairs each section with one big dish.
export default function Book({ picks = false }: { picks?: boolean }) {
  const STEP = picks ? .7 : .85, TURNS = picks ? [6, 6] : [5, 7]; // page turns on a wide and on a narrow screen
  const { menu } = useShop(), host = useRef<HTMLElement>(null), book = useRef<HTMLDivElement>(null), [narrow, setNarrow] = useState(false), [at, setAt] = useState(0);
  useEffect(() => { const q = matchMedia('(max-width:760px),(max-aspect-ratio:1/1)'), f = () => setNarrow(q.matches); f(); q.addEventListener('change', f); return () => q.removeEventListener('change', f); }, []);

  const of = (c: Category) => menu.products.filter((p) => p.cat === c), cat = (c: Category) => CATS.find((x) => x.id === c)!;
  const page = (c: Category, from = 0, line?: string, title?: string) => <Dishes title={title ?? cat(c).name} line={line ?? cat(c).line} list={of(c).slice(from, from + 4)} start={c === 'pizza'} />;
  const one = page('pizza', 0, 'Prices for 12 inch. Smaller and larger in the full menu.'), two = page('pizza', 4, 'Same dough, same stone.', 'More pizza');
  const star = (id: string) => { const p = menu.products.find((x) => x.id === id); return <Photo src={p?.photo || '/photo/burrata.webp'}>{p ? <>{p.name}<b>{usd(p.prices[0])}</b></> : 'Made to share.'}</Photo>; };
  const leaves: Leaf[] = picks
    ? narrow
      ? [{ front: Front, back: Blank, stiff: true }, ...[page('pizza', 0, 'Four favorites. All eight are below.'), page('plates'), page('salads'), page('desserts'), page('drinks')].map((front) => ({ front, back: Blank })), { front: Back, back: Blank, stiff: true }]
      : [{ front: Front, back: <Photo src="/photo/cheese.webp">Start with something hot.</Photo>, stiff: true }, { front: page('pizza', 0, 'Four favorites, 12 inch. All eight are below.'), back: star('pull-apart') }, { front: page('plates'), back: star('burrata-tomato') }, { front: page('salads'), back: star('tiramisu') }, { front: page('desserts'), back: star('lemonade') }, { front: page('drinks'), back: Back, stiff: true }]
    : narrow
    ? [{ front: Front, back: Blank, stiff: true }, ...[one, two, page('plates'), page('salads'), page('desserts'), page('drinks')].map((front) => ({ front, back: Blank })), { front: Back, back: Blank, stiff: true }]
    : [{ front: Front, back: <Photo src="/photo/chef.webp">Everything on these pages meets the same fire.</Photo>, stiff: true }, { front: one, back: two }, { front: page('plates'), back: <Photo src="/photo/burrata.webp">Then something cold and fresh.</Photo> }, { front: page('salads'), back: page('desserts') }, { front: page('drinks'), back: Back, stiff: true }];
  const turns = TURNS[+narrow];
  const chapters: [string, number][] = picks ? [['Pizza', 1], ['Plates', 2], ['Salads', 3], ['Dessert', 4], ['Drinks', 5]] : narrow ? [['Pizza', 1], ['Plates', 3], ['Salads', 4], ['Dessert', 5], ['Drinks', 6]] : [['Pizza', 1], ['Plates', 2], ['Salads and dessert', 3], ['Drinks', 4]];

  useScreens(host, (s) => {
    const b = book.current; if (!b) return;
    const p = clamp((s - START) / STEP, 0, turns), T = leaves.map((_, i) => ease(clamp((p - i - .16) / .68)));
    if (narrow) T[turns] = 0;
    const open = T[0] * (1 - (narrow ? T[turns - 1] : T[turns - 1])), shift = narrow ? -.5 : -.5 * (1 - T[0]) + .5 * T[turns - 1], rise = 1 - seg(s, -.75, .1);
    const lie = 1 - open;
    b.style.transform = `translate(calc(var(--W) * ${shift.toFixed(4)}), ${(rise * 46).toFixed(2)}vh) rotateX(${(lie * 34).toFixed(2)}deg) rotateZ(${(lie * (T[0] > .5 ? 7 : -9)).toFixed(2)}deg) scale(${(1 - lie * .1).toFixed(3)})`;
    // Only the moving parts are touched. A shared CSS variable here would restyle every page on every step.
    const [sides, bits, , chips, skip] = b.parentElement!.children as unknown as HTMLElement[];
    [...sides.children].forEach((el, i) => { (el as HTMLElement).style.transform = `translateX(${((i ? 46 : -46) * open).toFixed(2)}vw)`; (el as HTMLElement).style.opacity = clamp(1 - open * 1.4).toFixed(3); });
    [...bits.children].forEach((el, i) => { const [d, turn] = DRIFT[i]; (el as HTMLElement).style.transform = `translate3d(0,${(s * d).toFixed(2)}vh,0) rotate(${(s * turn).toFixed(2)}deg)`; });
    chips.style.opacity = clamp(open * 2 - 1).toFixed(3); chips.style.visibility = open < .5 ? 'hidden' : ''; if (skip) { skip.style.opacity = clamp(1 - open * 3).toFixed(3); skip.style.visibility = open > .33 ? 'hidden' : ''; }
    [...b.children].forEach((node, i) => {
      const el = node as HTMLElement, t = T[i], [front, back, bend] = el.children as unknown as HTMLElement[], moving = t > 0 && t < 1;
      el.style.zIndex = String(moving ? 60 : t ? 20 + i : 40 - i);
      front.hidden = t > 0; back.hidden = t < 1; bend.hidden = !moving;
      // pages deep inside a pile are covered, so they are not drawn
      front.style.visibility = i > Math.floor(p) + 2 ? 'hidden' : ''; back.style.visibility = i < Math.floor(p) - 2 ? 'hidden' : ''; if (narrow) back.style.opacity = p > turns - 1 ? open.toFixed(2) : '1';
      front.inert = i > 0 && T[i - 1] < 1; back.inert = i < turns - 1 && T[i + 1] > 0; // covered pages cannot be clicked or tabbed to
      if (!moving) return;
      let strip = bend.firstElementChild as HTMLElement | null, k = 0, before = 0, was = 0; const n = leaves[i].stiff ? 1 : STRIPS;
      while (strip) { // the free edge leads and the spine follows
        const a = n === 1 ? 180 * t : 180 * ease(clamp(t * 1.42 - .42 * (1 - k / (n - 1)))), rad = a * Math.PI / 180;
        strip.style.transform = `rotateY(${(before - a).toFixed(2)}deg)`; const now = .36 * Math.sin(rad); for (let q = 0; q < 2; q++) (strip.children[q].lastElementChild as HTMLElement).style.background = `linear-gradient(${q ? 270 : 90}deg,rgba(42,10,2,${(k ? was : now).toFixed(3)}),rgba(42,10,2,${now.toFixed(3)}))`; was = now; before = a; k++;
        strip = strip.children[2] as HTMLElement | null;
      }
    });
    setAt(Math.round(p));
  });

  const strips = (l: Leaf, k = 0): ReactNode => { const n = l.stiff ? 1 : STRIPS; return k < n ? (
    <div className="strip" style={{ '--n': n, left: k ? 'calc(var(--W) / var(--n))' : 0 } as CSSProperties}>
      <div className="side"><div style={{ left: `calc(var(--W) / var(--n) * ${-k})` }}>{l.front}</div><i /></div>
      <div className="side rear"><div style={{ left: `calc(var(--W) / var(--n) * ${k + 1 - n})` }}>{l.back}</div><i /></div>
      {strips(l, k + 1)}
    </div>) : null; };
  const go = (p: number) => { const el = host.current!; scrollTo({ top: el.getBoundingClientRect().top + scrollY + (START + STEP * p) * innerHeight, behavior: 'smooth' }); };

  const Title = picks ? 'h1' : 'h2';
  return (
    <section className="book-sc" data-picks={picks} id={picks ? 'book' : 'menu'} ref={host} style={{ '--wide': START + STEP * TURNS[0] + TAIL, '--thin': START + STEP * TURNS[1] + TAIL } as CSSProperties} aria-label="Menu book">
      <div className="book-pin">
        <Title className="sides" data-end={at >= turns - 1}><span><i>{picks ? 'Eat this' : 'Open the'}</i><i aria-hidden="true">Now pick</i></span> <span><i>{picks ? 'first.' : 'menu.'}</i><i aria-hidden="true">one.</i></span></Title>
        <div className="bits" aria-hidden="true">{['basil1', 'tomato1', 'olive1', 'basil4', 'pep2', 'spinach1', 'tomato2', 'basil3'].map((n) => <img key={n} src={`/scene/${n}.webp`} alt="" loading="lazy" />)}</div>
        <div className="book" ref={book}>
          {leaves.map((l, i) => (
            <div className="leaf" key={`${narrow}${i}`} style={{ zIndex: 40 - i }}>
              <div className="face">{l.front}</div><div className="face left" hidden>{l.back}</div>
              <div className="bend" hidden inert aria-hidden="true">{strips(l)}</div>
            </div>))}
        </div>
        <nav className="chapters" aria-label="Menu pages">{chapters.map(([t, p], i) => <button type="button" key={t} aria-current={at >= p && at < (chapters[i + 1]?.[1] ?? turns) ? 'true' : undefined} onClick={() => go(p)}>{t}</button>)}{picks ? <a href="#pizza">Every dish</a> : <Link href="/menu">Full menu</Link>}</nav>
        {picks && <a className="btn red skip-book" href="#pizza">Go straight to every dish</a>}
      </div>
    </section>
  );
}
