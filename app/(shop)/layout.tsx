import type { ReactNode } from 'react';
import Shell from '@/components/Shell';
import { safeMenu } from '@/lib/menu';

export const revalidate = 60; // the admin page also refreshes this at once
export default async function Layout({ children }: { children: ReactNode }) { return <Shell menu={await safeMenu()}>{children}</Shell>; }
