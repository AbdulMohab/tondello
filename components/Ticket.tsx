import { usd } from '@/lib/shop';
import type { OrderLine } from '@/lib/types';

export default function Ticket({ title, lines, subtotal, delivery, total }: { title: string; lines: OrderLine[]; subtotal: number; delivery: number; total: number }) {
  return (
    <section className="ticket" aria-label="Order summary">
      <h2>{title}</h2>
      <ul>{lines.map((l) => <li key={l.id + l.size}><span>{l.qty} × {l.name}{l.size && <small>{l.size}</small>}</span><b>{usd(l.unit * l.qty)}</b></li>)}</ul>
      <dl><div><dt>Subtotal</dt><dd>{usd(subtotal)}</dd></div>{delivery > 0 && <div><dt>Delivery</dt><dd>{usd(delivery)}</dd></div>}<div className="sum"><dt>Total</dt><dd>{usd(total)}</dd></div></dl>
    </section>
  );
}
