import type { Category, Line, Method, Product, Status } from './types';

// Rules shared by the browser and the server.
export const SIZES = ['10 inch', '12 inch', '14 inch'];
export const CATS: { id: Category; name: string; line: string }[] = [
  { id: 'pizza', name: 'Pizza', line: 'Three sizes, one very hot stone.' },
  { id: 'plates', name: 'Small plates', line: 'For the table, while the pizza bakes.' },
  { id: 'salads', name: 'Salads', line: 'Cold, crisp and dressed at the last minute.' },
  { id: 'desserts', name: 'Dessert', line: 'Leave a little room.' },
  { id: 'drinks', name: 'Drinks', line: 'Poured over plenty of ice.' },
];
export const DELIVERY = 400;
export const MAX_QTY = 20;
export const MAX_LINES = 20;

export const usd = (cents: number) => '$' + (cents % 100 ? (cents / 100).toFixed(2) : String(cents / 100));
export const deliveryFee = (m: Method) => (m === 'delivery' ? DELIVERY : 0);
export const unitPrice = (p: Product, size: number) => p.prices[p.kind === 'pizza' ? size : 0];
export const subtotal = (lines: Line[], products: Product[]) =>
  lines.reduce((sum, l) => { const p = products.find((x) => x.id === l.id); return p ? sum + unitPrice(p, l.size) * l.qty : sum; }, 0);

export const FLOW: Status[] = ['new', 'baking', 'ready', 'done'];
export function statusLabel(s: Status, m: Method) {
  if (s === 'new') return 'Order in';
  if (s === 'baking') return 'In the oven';
  if (s === 'ready') return m === 'delivery' ? 'On its way' : 'Ready to collect';
  if (s === 'done') return m === 'delivery' ? 'Delivered' : 'Collected';
  return 'Cancelled';
}
