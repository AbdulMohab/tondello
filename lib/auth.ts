import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { fail, guard, sameOrigin } from './http';

const NAME = 'tondello_admin', HOURS = 12;
const digest = (s: string) => createHash('sha256').update(s).digest();
const equal = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

// Changing the password or the secret signs everybody out.
function sign(value: string) {
  const { SESSION_SECRET: secret, ADMIN_PASSWORD: pass } = process.env;
  if (!secret || secret.length < 32 || !pass) throw new Error('ADMIN_PASSWORD and a SESSION_SECRET of 32+ characters must be set.');
  return createHmac('sha256', secret + '|' + pass).update(value).digest('base64url');
}

export function checkPassword(input: string) {
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass || pass.length < 10) throw new Error('ADMIN_PASSWORD must be set and have at least 10 characters.');
  return equal(input, pass);
}
export async function signIn() {
  const until = String(Date.now() + HOURS * 3600_000);
  (await cookies()).set(NAME, `${until}.${sign(until)}`, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production' && !process.env.LOCAL_PREVIEW, path: '/', maxAge: HOURS * 3600 });
}
export async function signOut() { (await cookies()).delete(NAME); }
export async function isAdmin() {
  const [until, mac] = ((await cookies()).get(NAME)?.value ?? '').split('.');
  return !!until && !!mac && Number(until) > Date.now() && equal(mac, sign(until));
}
/** Every admin API route goes through this. */
export const adminOnly = (req: Request, run: () => Promise<Response>) => guard(async () => {
  if (!sameOrigin(req)) return fail(403, 'Request refused.');
  if (!(await isAdmin())) return fail(401, 'Please sign in again.');
  return run();
});
