import { hashPassword, isEmail, startSession, toProfile, users } from '@/lib/account';
import { body, fail, guard, sameOrigin, str, tooMany } from '@/lib/http';

export const POST = (req: Request) => guard(async () => {
  if (!sameOrigin(req)) return fail(403, 'Request refused.');
  const b = await body(req), fields: Record<string, string> = {};
  const name = str(b?.name, 80), email = str(b?.email, 120).toLowerCase(), pass = typeof b?.password === 'string' ? b.password : '';
  if (name.length < 2) fields.name = 'Add your name.';
  if (!isEmail(email)) fields.email = 'Add an email address, like sam@example.com.';
  if (pass.length < 8 || pass.length > 200) fields.password = 'Use at least 8 characters.';
  if (Object.keys(fields).length) return fail(400, 'Please check the marked fields.', { fields });
  if (await tooMany(req, 'signup', 8, 60)) return fail(429, 'Too many new accounts from here. Please try again in an hour.');
  const user = { name, email, phone: '', address: '', pass: await hashPassword(pass), createdAt: new Date() };
  try { await startSession((await (await users()).insertOne(user)).insertedId); } catch (e) {
    if ((e as { code?: number }).code === 11000) return fail(409, 'There is already an account with that email.', { fields: { email: 'Sign in instead, or use another email.' } });
    throw e;
  }
  return Response.json(toProfile(user), { status: 201 });
});
