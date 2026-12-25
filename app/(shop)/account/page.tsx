import type { Metadata } from 'next';
import Account from '@/components/Account';
import { currentUser, toProfile } from '@/lib/account';
import { orders, toPublic } from '@/lib/orders';
export const metadata: Metadata = { title: 'Your account', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default async function Page() {
  const u = await currentUser(), list = u ? await (await orders()).find({ user: u._id }).sort({ createdAt: -1 }).limit(30).toArray() : [];
  return <main className="page inner"><Account me={u && toProfile(u)} orders={list.map((o) => ({ ...toPublic(o), token: o.token }))} /></main>;
}
