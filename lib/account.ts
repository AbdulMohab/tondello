import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import type { ObjectId, WithId } from 'mongodb';
import { getDb } from './db';
import type { Profile } from './types';

// Customer accounts. Passwords are stored only as salted scrypt hashes; the browser holds a random
// session code and the database holds only the hash of that code.
type User = Profile & { pass: string; createdAt: Date };
type Session = { _id: string; user: ObjectId; until: Date };
const NAME = 'tondello_user', DAYS = 30;

export const users = async () => (await getDb()).collection<User>('users');
const sessions = async () => (await getDb()).collection<Session>('sessions');
const hash = (s: string) => createHash('sha256').update(s).digest('hex');
const stretch = (pass: string, salt: string) => new Promise<Buffer>((ok, no) => scrypt(pass, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? no(e) : ok(k))));

export async function hashPassword(pass: string) { const salt = randomBytes(16).toString('hex'); return `${salt}:${(await stretch(pass, salt)).toString('hex')}`; }
/** Takes the same time whether or not the account exists. */
export async function passwordOk(pass: string, stored?: string) {
  const [salt, key] = (stored ?? `${'0'.repeat(32)}:${'0'.repeat(128)}`).split(':');
  return timingSafeEqual(await stretch(pass, salt), Buffer.from(key, 'hex')) && !!stored;
}
export async function startSession(user: ObjectId) {
  const code = randomBytes(32).toString('base64url'), until = new Date(Date.now() + DAYS * 86400_000);
  await (await sessions()).insertOne({ _id: hash(code), user, until });
  (await cookies()).set(NAME, code, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' && !process.env.LOCAL_PREVIEW, path: '/', maxAge: DAYS * 86400 });
}
export async function endSession() {
  const jar = await cookies(), code = jar.get(NAME)?.value;
  if (code) await (await sessions()).deleteOne({ _id: hash(code) });
  jar.delete(NAME);
}
export async function endAllSessions(user: ObjectId) { await (await sessions()).deleteMany({ user }); }
export async function currentUser(): Promise<WithId<User> | null> {
  const code = (await cookies()).get(NAME)?.value;
  if (!code) return null;
  const s = await (await sessions()).findOne({ _id: hash(code), until: { $gt: new Date() } });
  return s ? (await users()).findOne({ _id: s.user }) : null;
}
export const toProfile = (u: Profile): Profile => ({ name: u.name, email: u.email, phone: u.phone, address: u.address });
export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
