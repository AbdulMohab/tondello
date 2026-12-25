import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Track from '@/components/Track';
import { findByToken, toPublic } from '@/lib/orders';

export const metadata: Metadata = { title: 'Your order', robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params, o = await findByToken(token);
  if (!o) notFound();
  return <Track token={token} first={toPublic(o)} />;
}
