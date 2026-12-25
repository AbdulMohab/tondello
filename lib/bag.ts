'use client';
import { useSyncExternalStore } from 'react';
import { MAX_LINES, MAX_QTY } from './shop';
import type { Line } from './types';

// The bag lives in this browser, so it survives a refresh. Prices are never stored here.
const KEY = 'tondello-bag', NONE: Line[] = [], listeners = new Set<() => void>();
let lines: Line[] | null = null;

function read(): Line[] {
  if (lines) return lines;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    lines = Array.isArray(v) ? v.filter((l) => typeof l?.id === 'string' && [0, 1, 2].includes(l.size) && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= MAX_QTY) : [];
  } catch { lines = []; }
  return lines!;
}
function write(next: Line[]) {
  lines = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: keep it in memory */ }
  listeners.forEach((f) => f());
}
function subscribe(f: () => void) {
  const sync = (e: StorageEvent) => { if (e.key === KEY) { lines = null; f(); } };
  listeners.add(f); addEventListener('storage', sync);
  return () => { listeners.delete(f); removeEventListener('storage', sync); };
}
export const useBag = () => useSyncExternalStore(subscribe, read, () => NONE);

export function setQty(id: string, size: number, qty: number) {
  const now = read(), q = Math.min(MAX_QTY, qty), has = now.some((l) => l.id === id && l.size === size);
  if (q < 1) write(now.filter((l) => !(l.id === id && l.size === size)));
  else if (has) write(now.map((l) => (l.id === id && l.size === size ? { ...l, qty: q } : l)));
  else if (now.length < MAX_LINES) write([...now, { id, size, qty: q }]);
}
export const add = (id: string, size: number, qty = 1) => setQty(id, size, (read().find((l) => l.id === id && l.size === size)?.qty ?? 0) + qty);
export const clear = () => write([]);
