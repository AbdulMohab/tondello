'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import { clear, useBag } from '@/lib/bag';
import { SIZES, deliveryFee, subtotal, unitPrice, usd } from '@/lib/shop';
import type { Menu, Method, OrderLine, Profile } from '@/lib/types';
import Ticket from './Ticket';

export default function Checkout({ menu, me }: { menu: Menu; me: Profile | null }) {
  const router = useRouter(), bag = useBag(), id = useRef('');
  const [method, setMethod] = useState<Method>('delivery'), [busy, setBusy] = useState(false), [error, setError] = useState(''), [fields, setFields] = useState<Record<string, string>>({}), [sent, setSent] = useState(false);
  const lines: OrderLine[] = bag.flatMap((l) => { const p = menu.products.find((x) => x.id === l.id); return p ? [{ id: p.id, kind: p.kind, name: p.name, size: p.kind === 'pizza' ? SIZES[l.size] : '', qty: l.qty, unit: unitPrice(p, l.size) }] : []; });
  const sub = subtotal(bag, menu.products), fee = deliveryFee(method), total = sub + fee;

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget, f = new FormData(form); setBusy(true); setError(''); setFields({});
    id.current ||= crypto.randomUUID();
    try {
      const r = await fetch('/api/orders', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ requestId: id.current, method, name: f.get('name'), phone: f.get('phone'), address: f.get('address'), note: f.get('note'), lines: bag, expected: total }) });
      const j = await r.json();
      if (r.ok) { setSent(true); clear(); router.replace(`/order/${j.token}`); return; }
      setError(j.error); setFields(j.fields ?? {}); if (j.refresh) router.refresh();
      const first = Object.keys(j.fields ?? {})[0]; if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
    } catch { setError('The order did not go through. Check your connection and try again.'); }
    setBusy(false);
  }
  const field = (name: string, label: string, props: object) => (
    <label className="field">{label}<input name={name} onChange={() => { if (fields[name]) setFields(({ [name]: _, ...rest }) => rest); }} aria-invalid={!!fields[name]} aria-describedby={fields[name] ? name + '-e' : undefined} {...props} />{fields[name] && <em id={name + '-e'}>{fields[name]}</em>}</label>
  );

  if (sent) return <main className="page plain inner"><h1>Sending it to the kitchen.</h1></main>;
  if (!bag.length) return <main className="page plain inner"><h1>Your cart is empty.</h1><p>Pick a pizza first, then come back here.</p><Link className="btn" href="/menu">See the menu</Link></main>;
  return (
    <main className="page inner">
      <div className="two">
        <form className="form" onSubmit={send} noValidate>
          <h1>Where should it go?</h1>
          <p className="demo"><strong>This is a demo shop.</strong> No food is made and nothing is charged, so please use made-up details. Orders are deleted after 30 days.{!me && <> Have an account? <Link href="/account">Sign in first</Link>.</>}</p>
          <fieldset className="sizes"><legend>How do you want it?</legend>
            {(['delivery', 'pickup'] as const).map((m) => <label key={m}><input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} /><span>{m === 'delivery' ? `Delivery, ${usd(deliveryFee(m))}` : 'Pickup, free'}</span></label>)}
          </fieldset>
          {field('name', 'Name', { autoComplete: 'name', maxLength: 80, defaultValue: me?.name })}
          {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel', maxLength: 30, defaultValue: me?.phone })}
          {method === 'delivery' && field('address', 'Street address', { autoComplete: 'street-address', maxLength: 200, defaultValue: me?.address })}
          <label className="field">Note for the kitchen (optional)<textarea name="note" rows={2} maxLength={300} /></label>
          {error && <p className="warn" role="alert">{error}</p>}
          <button className="btn red" disabled={busy || !menu.open}><span>{!menu.open ? 'The oven is resting' : busy ? 'Sending your order' : 'Place demo order'}</span><span>{usd(total)}</span></button>
        </form>
        <Ticket title="Your order" lines={lines} subtotal={sub} delivery={fee} total={total} />
      </div>
    </main>
  );
}
