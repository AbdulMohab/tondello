import { checkPassword, signIn } from '@/lib/auth';
import { body, fail, guard, sameOrigin, tooMany } from '@/lib/http';

export const POST = (req: Request) => guard(async () => {
  if (!sameOrigin(req)) return fail(403, 'Request refused.');
  if (await tooMany(req, 'login', 10, 15)) return fail(429, 'Too many tries. Please wait 15 minutes.');
  const b = await body(req);
  if (typeof b?.password !== 'string' || !checkPassword(b.password.slice(0, 200))) return fail(401, 'That password is not right.');
  await signIn();
  return Response.json({ ok: true });
});
