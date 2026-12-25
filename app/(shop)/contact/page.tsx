import type { Metadata } from 'next';
import { Contact } from '@/components/Forms';
import { PLACE } from '@/lib/place';
export const metadata: Metadata = { title: 'Contact', description: 'Write to Tondello about orders, parties or anything else.' };
export default function Page() { return <main className="page inner split-page"><div className="aside"><img src="/photo/share.webp" alt="Two friends sharing a pizza from the box" /></div><div><h1>Talk to us.</h1><p className="lead">Something wrong with an order? Call {PLACE.phone}, it is quicker.</p><Contact /></div></main>; }
