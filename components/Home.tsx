'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { add, useBag } from '@/lib/bag';
import { MAX_QTY, SIZES, subtotal, usd } from '@/lib/shop';
import type { StageState } from '@/scene/main';
import Link from 'next/link';
import { useShop } from './Shell';

const LOOK: Record<string, [number, string, string]> = { hero: [1.7, '#D5321E', '#FFF1D6'], oven: [2.5, '#140A07', '#FFF1D6'], garden: [1.9, '#1F5230', '#FFF1D6'], slices: [2.2, '#F6B31C', '#4A0F0A'], order: [2.4, '#FFF1D6', '#4A0F0A'] };
const look = (id: string) => ({ '--len': LOOK[id][0], '--bg': LOOK[id][1], '--fg': LOOK[id][2] }) as CSSProperties;
const Split = ({ words }: { words: string[] }) => <>{words.map((w) => <span key={w}>{w} </span>)}</>;

export default function Home() {
  const { menu, openBag } = useShop();
  const pizzas = menu.products.filter((p) => p.model != null).sort((a, b) => a.model! - b.model!);
  const [kind, setKind] = useState(() => (pizzas.find((p) => p.model === 2 && p.available) ?? pizzas.find((p) => p.available) ?? pizzas[2]).model!);
  const [size, setSize] = useState(2), [n, setN] = useState(1), [added, setAdded] = useState('');
  const lines = useBag(), count = lines.length, pick = pizzas.find((p) => p.model === kind)!;
  const host = useRef<HTMLDivElement>(null), stage = useRef<StageState>({ kind, size, close: 0, hop: 0 }), timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => { stage.current.kind = kind; stage.current.size = size; }, [kind, size]);
  useEffect(() => {
    let end = () => {}, gone = false;
    import('@/scene/main').then((m) => { if (!gone) end = m.mount(host.current!, stage.current); });
    return () => { gone = true; end(); clearTimeout(timer.current); };
  }, []);

  function addToBag() {
    add(pick.id, size, n); setAdded(`${n} ${pick.name} added to your cart`);
    stage.current.close = 1; stage.current.hop = 1; clearTimeout(timer.current);
    timer.current = setTimeout(() => { stage.current.close = 0; setAdded(''); }, 2300);
  }
  const canBuy = menu.open && pick.available;

  return (
    <>
      <div id="stage" ref={host} aria-hidden="true" />
      <main>
        <section className="sc" id="hero" style={look('hero')}><div className="pin"><h1 className="split"><Split words={['Slow', 'dough.', 'Hot', 'stone.']} /></h1></div></section>
        <section className="sc" id="oven" style={look('oven')}><div className="pin"><h2 className="split"><Split words={['Ninety', 'seconds', 'in the', 'fire.']} /></h2></div></section>
        <section className="sc" id="garden" style={look('garden')}><div className="pin"><h2 className="split"><Split words={['Picked', 'today.', 'Gone', 'tonight.']} /></h2></div></section>
        <section className="sc" id="slices" style={look('slices')}><div className="pin"><h2 className="split"><Split words={['Twelve', 'slices.', 'Zero', 'rules.']} /></h2></div></section>
        <section className="sc" id="order" style={look('order')}>
          <div className="pin">
            <form className="panel" onSubmit={(e) => { e.preventDefault(); if (canBuy) addToBag(); }}>
              <h2>Take it home.</h2>
              <fieldset className="kinds"><legend>Pizza <Link href="/menu">See all {menu.products.length} dishes</Link></legend>
                {pizzas.map((p) => (
                  <label key={p.id}><input type="radio" name="kind" checked={kind === p.model} disabled={!p.available} onChange={() => setKind(p.model!)} />
                    <span><img src={`/img/thumb-${p.model}.webp`} width={72} height={72} alt="" />{p.name}{!p.available && <small>Sold out</small>}</span></label>
                ))}
              </fieldset>
              <fieldset className="sizes"><legend>Size</legend>
                {SIZES.map((s, i) => <label key={s}><input type="radio" name="size" checked={size === i} onChange={() => setSize(i)} /><span>{s}</span></label>)}
              </fieldset>
              <div className="buy">
                <div className="qty" role="group" aria-label="Quantity"><button type="button" onClick={() => setN(Math.max(1, n - 1))} aria-label="One less">−</button><output>{n}</output><button type="button" onClick={() => setN(Math.min(MAX_QTY, n + 1))} aria-label="One more">+</button></div>
                <button className="btn" id="add" disabled={!canBuy}><span>{!menu.open ? 'The oven is resting' : !pick.available ? 'Sold out' : added ? 'In your cart' : 'Add to cart'}</span>{canBuy && <span>{usd(pick.prices[size] * n)}</span>}</button>
              </div>
              <button type="button" className="link see" data-on={count > 0} disabled={!count} onClick={openBag}>See your cart, {usd(subtotal(lines, menu.products))}</button>
            </form>
          </div>
        </section>
      </main>
      <div className="front">
        <div data-for="hero" style={look('hero')}><div className="foot"><p>Round, blistered, properly chewy pizza. Scroll to watch one get made.</p><a className="btn" href="#order">Order a pizza</a></div></div>
        <div data-for="oven" style={look('oven')}><div className="foot"><p>The stone does the work. The crust puffs, the edges char and the cheese only just melts.</p><p className="temp" role="img" aria-label="Oven temperature, 900 degrees Fahrenheit"><b id="deg">70</b><i>°F</i></p></div></div>
        <div data-for="garden" style={look('garden')}><div className="foot"><p>Ripe tomato, young spinach and black olives, laid on by hand.</p><a className="btn" href="#order" onClick={() => pizzas[1].available && setKind(1)}>Choose the {pizzas[1].name}</a></div></div>
        <div data-for="slices" style={look('slices')}><div className="foot"><p>Pepperoni to the very edge. Eat it folded, flat or crust first.</p><a className="btn" href="#order" onClick={() => pizzas[2].available && setKind(2)}>Choose the {pizzas[2].name}</a></div></div>
      </div>
      <p className="sr" role="status">{added}</p>
    </>
  );
}
