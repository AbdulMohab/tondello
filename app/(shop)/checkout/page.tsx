import type { Metadata } from 'next';
import Checkout from '@/components/Checkout';
import { currentUser, toProfile } from '@/lib/account';
import { safeMenu } from '@/lib/menu';
export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default async function Page() { const u = await currentUser().catch(() => null); return <Checkout menu={await safeMenu()} me={u && toProfile(u)} />; }
