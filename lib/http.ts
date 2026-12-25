import { createHmac } from 'node:crypto';
import { getDb } from './db';

export const fail = (status: number, error: string, extra: object = {}) => Response.json({ error, ...extra }, { status });

/** Reads a small JSON object, or returns null. */
export async function body(req: Request): Promise<Record<string, unknown> | null> {
  const text = await req.text();
  if (text.length > 20_000) return null;
  try { const v = JSON.parse(text); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch { return null; }
}

/** Only plain strings pass, so nobody can send database operators in a field. */
export const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, max) : '');

/** Blocks requests that another website tries to send in a visitor's name. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get('origin');
  if (!origin) return true; // not a browser cross-site request
  try { return [req.headers.get('host'), req.headers.get('x-forwarded-host')].includes(new URL(origin).host); } catch { return false; }
}

// Netlify writes the visitor's address in its own header, which a visitor cannot fake there
const who = (req: Request) => (process.env.SITE_ID && req.headers.get('x-nf-client-connection-ip')) || req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';

/** Counts tries per visitor in the database. The address is stored only as a keyed hash, and expires. */
export async function tooMany(req: Request, action: string, max: number, minutes: number) {
  const slot = Math.floor(Date.now() / (minutes * 60_000));
  const id = createHmac('sha256', process.env.SESSION_SECRET || 'dev').update(`${action}|${who(req)}|${slot}`).digest('hex');
  const row = await (await getDb()).collection<{ _id: string; n: number; until: Date }>('limits').findOneAndUpdate(
    { _id: id }, { $inc: { n: 1 }, $setOnInsert: { until: new Date((slot + 1) * minutes * 60_000) } }, { upsert: true, returnDocument: 'after' });
  return (row?.n ?? 1) > max;
}

/** Runs a handler and turns an unexpected error into a clean message. */
export async function guard(run: () => Promise<Response>) {
  try { return await run(); } catch (e) {
    console.error(e);
    return fail(503, 'We cannot reach the kitchen right now. Please try again in a minute.');
  }
}
