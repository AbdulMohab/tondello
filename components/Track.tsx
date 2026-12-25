'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FLOW, statusLabel } from '@/lib/shop';
import type { PublicOrder } from '@/lib/types';
import Ticket from './Ticket';

// where the pizza sits in each photo: [file, centre x, centre y, radius], as parts of the picture
const PHOTO: Record<string, [string, number, number, number]> = { margherita: ['pz-a', .49, .495, .472], garden: ['pz-b', .5, .485, .45], pepperoni: ['pz-c', .5, .4902, .452] };
const words = (o: PublicOrder) => ({
  new: ['Got it,', `${o.firstName}.`, 'The kitchen has your order. It goes in the oven next.'],
  baking: ['In the', 'fire.', 'Your order is on the stone right now.'],
  ready: o.method === 'delivery' ? ['On its', 'way.', 'Boxed, hot and heading to you.'] : ['Ready', 'for you.', 'Boxed and waiting at the counter.'],
  done: ['Eat it', 'hot.', o.method === 'delivery' ? 'Delivered. Thank you for ordering.' : 'Collected. Thank you for ordering.'],
  cancelled: ['Order', 'cancelled.', 'The kitchen could not make this one. Nothing was charged.'],
}[o.status]);

export default function Track({ token, first }: { token: string; first: PublicOrder }) {
  const [o, setO] = useState(first), [lost, setLost] = useState(false), over = o.status === 'done' || o.status === 'cancelled';
  useEffect(() => {
    if (over) return;
    const look = async () => { if (document.hidden) return; try { const r = await fetch(`/api/orders/${token}`); if (r.ok) setO(await r.json()); setLost(!r.ok); } catch { setLost(true); } };
    const i = setInterval(look, 4000); document.addEventListener('visibilitychange', look);
    return () => { clearInterval(i); document.removeEventListener('visibilitychange', look); };
  }, [token, over]);

  const [a, b, text] = words(o), step = FLOW.indexOf(o.status), pie = o.lines.find((l) => PHOTO[l.id]), other = !pie && o.lines[0], [file, x, y, r] = PHOTO[pie?.id ?? 'pepperoni'], [plain, setPlain] = useState(!!other);
  return (
    <main className="page inner track" data-status={o.status}>
      <div className="track-in">
        <div className="say" role="status"><h1>{a}<br />{b}</h1><p>{text}</p></div>
        <div className="pie" aria-hidden="true">{plain && other ? <img className="plain-pic" src={`/food/${other.id}.webp`} alt="" onError={() => setPlain(false)} /> : <img src={`/scene/${file}.jpg`} alt="" style={{ width: `${50 / r}%`, left: `${50 - (x / r) * 50}%`, top: `${50 - (y / r) * 50}%` }} />}</div>
        <Ticket title={`Order ${o.number}`} lines={o.lines} subtotal={o.subtotal} delivery={o.delivery} total={o.total} />
      </div>
      {step >= 0 && <ol className="steps">{FLOW.map((s, i) => <li key={s} data-on={i <= step} aria-current={i === step ? 'step' : undefined}>{statusLabel(s, o.method)}</li>)}</ol>}
      <p className="small">{lost ? 'We lost the connection. Trying again.' : over ? <Link href="/">Back to the pizza</Link> : 'This page updates by itself.'} Demo order: no food is made and nothing is charged.</p>
    </main>
  );
}
