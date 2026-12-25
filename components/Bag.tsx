'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { add, setQty, useBag } from '@/lib/bag';
import { SIZES, subtotal, unitPrice, usd } from '@/lib/shop';
import type { Menu } from '@/lib/types';

export default function Bag({ open, onClose, menu }: { open: boolean; onClose: () => void; menu: Menu }) {
  const box = useRef<HTMLDialogElement>(null), lines = useBag();
  useEffect(() => { const d = box.current!; if (open && !d.open) d.showModal(); else if (!open && d.open) d.close(); }, [open]);
  const extras = (['plates', 'desserts', 'drinks'] as const).flatMap((c) => menu.products.find((p) => p.cat === c && p.available && !lines.some((l) => l.id === p.id)) ?? []);
  const find = (id: string) => menu.products.find((p) => p.id === id), stuck = lines.some((l) => !find(l.id)?.available);

  return (
    <dialog ref={box} className="drawer" aria-labelledby="bag-title" onClose={onClose} onClick={(e) => { if (e.target === box.current) onClose(); }}>
      <div className="drawer-in">
        <header><h2 id="bag-title">Your cart</h2><button type="button" className="link" onClick={onClose}>Close</button></header>
        {lines.length === 0 ? <p className="empty">Nothing in here yet. Pick a pizza and it lands right here.</p> : (
          <ul className="lines">
            {lines.map((l) => {
              const p = find(l.id), ok = !!p?.available, name = p?.name ?? 'No longer on the menu';
              return (
                <li key={l.id + l.size} className={ok ? '' : 'off'}>
                  {p?.photo ? <img src={p.photo} width={64} height={64} alt="" /> : <i aria-hidden="true" />}
                  <div><strong>{name}</strong><span>{ok ? (p!.kind === 'pizza' ? SIZES[l.size] : p!.blurb) : 'Sold out'}</span></div>
                  {ok ? <><div className="qty" role="group" aria-label={`Quantity of ${name}`}><button type="button" aria-label="One less" onClick={() => setQty(l.id, l.size, l.qty - 1)}>−</button><output>{l.qty}</output><button type="button" aria-label="One more" onClick={() => setQty(l.id, l.size, l.qty + 1)}>+</button></div><b>{usd(unitPrice(p!, l.size) * l.qty)}</b></>
                    : <button type="button" className="link" onClick={() => setQty(l.id, l.size, 0)}>Remove</button>}
                </li>
              );
            })}
          </ul>
        )}
        {extras.length > 0 && lines.length > 0 && (
          <section className="extras"><h3>Goes well with it</h3>
            {extras.map((p) => <button type="button" key={p.id} onClick={() => add(p.id, 0)}>{p.photo && <img src={p.photo} width={52} height={52} alt="" />}<span><strong>{p.name}</strong>{p.blurb}</span><b>{usd(p.prices[0])}</b><em aria-hidden="true">+</em></button>)}
          </section>
        )}
        <footer>
          <p><span>Subtotal</span><b>{usd(subtotal(lines, menu.products))}</b></p>
          {!menu.open ? <p className="warn">The oven is resting. Orders open again soon.</p> : stuck ? <p className="warn">Remove the sold-out item to check out.</p>
            : lines.length > 0 ? <Link className="btn" href="/checkout">Go to checkout</Link> : <Link className="btn" href="/menu" onClick={onClose}>See the menu</Link>}
        </footer>
      </div>
    </dialog>
  );
}
