import { str } from './http';
import { CATS } from './shop';
import type { Category, Product } from './types';

/** Checks what the admin typed. Returns a message when something is wrong. */
export function productInput(b: Record<string, unknown>, kind: Product['kind']) {
  const name = str(b.name, 40), blurb = str(b.blurb, 90), prices = Array.isArray(b.prices) ? b.prices.map(Number) : [];
  if (name.length < 2) return 'Add a name.';
  if (prices.length !== (kind === 'pizza' ? 3 : 1) || prices.some((p) => !Number.isInteger(p) || p < 50 || p > 50_000)) return 'Prices must be between $0.50 and $500.';
  const cat: Category = kind === 'pizza' ? 'pizza' : CATS.some((c) => c.id === b.cat && c.id !== 'pizza') ? (b.cat as Category) : 'plates';
  return { cat, veg: b.veg === true, name, blurb, prices, available: b.available !== false };
}
