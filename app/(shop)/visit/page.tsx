import type { Metadata } from 'next';
import Link from 'next/link';
import { PLACE } from '@/lib/place';
export const metadata: Metadata = { title: 'Visit us', description: 'Address, opening hours and how to book a table at Tondello.' };
export default function Page() {
  return (
    <main>
      <section className="band leaf-green"><h1>Follow the<br />smell.</h1><img className="spin" data-m="roll" src="/img/garden-round.webp" alt="" width={900} height={900} /></section>
      <div className="page prose"><div className="row"><div className="fold"><img data-m="fold" src="/photo/table.webp" alt="Four friends sharing a pizza at a wooden table" /></div><div>
        <h2>{PLACE.street}</h2><p>{PLACE.city}<br />{PLACE.phone}<br />{PLACE.email}</p>
        <dl className="hours">{PLACE.hours.map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl>
        <p>Walk in any time. For six or more, book ahead so we can push the tables together.</p><Link className="btn red" href="/reserve">Book a table</Link></div></div></div>
    </main>
  );
}
