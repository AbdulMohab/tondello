'use client';
import { useEffect, useState } from 'react';
import { add } from '@/lib/bag';
import { CATS, SIZES, usd } from '@/lib/shop';
import type { Product } from '@/lib/types';
import Book from './Book';
import { useShop } from './Shell';

function Dish({ p, open }: { p: Product; open: boolean }) {
  const [size, setSize] = useState(1), [done, setDone] = useState(false), pizza = p.kind === 'pizza', can = p.available && open;
  return (
    <article className="dish" data-off={!p.available}>
      <div className="pic">{p.photo && <img src={p.photo} alt="" width={720} height={720} loading="lazy" />}{!p.available && <span>Sold out</span>}</div>
      <h3>{p.name}{p.veg && <abbr title="Vegetarian">V</abbr>}</h3><p>{p.blurb}</p>
      {pizza && <div className="chips" role="radiogroup" aria-label={`Size of ${p.name}`}>{SIZES.map((s, i) => <button type="button" role="radio" aria-checked={size === i} key={s} onClick={() => setSize(i)}>{s.replace(' inch', '″')}</button>)}</div>}
      <footer><b>{usd(p.prices[pizza ? size : 0])}</b><button type="button" className="btn red" disabled={!can} onClick={() => { add(p.id, pizza ? size : 0); setDone(true); setTimeout(() => setDone(false), 1300); }}>{!p.available ? 'Sold out' : done ? 'Added' : 'Add'}</button></footer>
    </article>
  );
}
export default function MenuPage() {
  const { menu } = useShop(), [veg, setVeg] = useState(false), [at, setAt] = useState('pizza');
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setAt(e.target.id); }), { rootMargin: '-35% 0px -60%' });
    CATS.forEach((c) => { const el = document.getElementById(c.id); if (el) io.observe(el); }); return () => io.disconnect();
  }, [veg]);
  return (
    <main>
      <Book picks />
      <div className="page menu-page">
        <div className="catbar"><nav aria-label="Menu sections">{CATS.map((c) => <a key={c.id} href={'#' + c.id} aria-current={at === c.id ? 'true' : undefined}>{c.name}</a>)}</nav><label className="tick"><input type="checkbox" checked={veg} onChange={(e) => setVeg(e.target.checked)} />Vegetarian</label></div>
        {!menu.open && <p className="warn">The oven is resting, so we are not taking orders right now.</p>}
        {CATS.map((c) => { const list = menu.products.filter((p) => p.cat === c.id && (!veg || p.veg)); return list.length > 0 && <section key={c.id} id={c.id} className="cat"><header><h2>{c.name}</h2><p>{c.line}</p></header><div className="grid">{list.map((p) => <Dish key={p.id} p={p} open={menu.open} />)}</div></section>; })}
        <p className="small">V marks vegetarian dishes. Tell us about allergies before you order.</p>
      </div>
    </main>
  );
}
