import type { Metadata } from 'next';
import MenuPage from '@/components/MenuPage';
export const metadata: Metadata = { title: 'Menu', description: 'Pizza in three sizes, small plates, salads, dessert and cold drinks. Order for delivery or pickup.' };
export default function Page() { return <MenuPage />; }
