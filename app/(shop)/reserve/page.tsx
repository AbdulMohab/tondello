import type { Metadata } from 'next';
import { Reserve } from '@/components/Forms';
export const metadata: Metadata = { title: 'Book a table', description: 'Choose a day, a time and how many of you are coming.' };
export default function Page() { return <main className="page inner split-page"><div className="aside"><img src="/photo/dining.webp" alt="The dining room" /></div><div><h1>Save me<br />a seat.</h1><Reserve /></div></main>; }
