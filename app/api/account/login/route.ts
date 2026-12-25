import { passwordOk, startSession, toProfile, users } from '@/lib/account';
import { body, fail, guard, sameOrigin, str, tooMany } from '@/lib/http';

export const POST = (req: Request) => guard(async () => {
  if (!sameOrigin(req)) return fail(403, 'Request refused.');
  if (await tooMany(req, 'signin', 12, 15)) return fail(429, 'Too many tries. Please wait 15 minutes.');
  const b = await body(req), user = await (await users()).findOne({ email: str(b?.email, 120).toLowerCase() });
  const pass = typeof b?.password === 'string' ? b.password.slice(0, 200) : '';
  if (!(await passwordOk(pass, user?.pass)) || !user) return fail(401, 'That email and password do not match.');
  await startSession(user._id);
  return Response.json(toProfile(user));
});
