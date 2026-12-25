import { currentUser, endAllSessions, endSession, toProfile, users } from '@/lib/account';
import { body, fail, guard, sameOrigin, str } from '@/lib/http';
import { orders } from '@/lib/orders';

export const GET = () => guard(async () => { const u = await currentUser(); return Response.json(u ? toProfile(u) : null, { headers: { 'cache-control': 'no-store' } }); });

export const PATCH = (req: Request) => guard(async () => {
  if (!sameOrigin(req)) return fail(403, 'Request refused.');
  const u = await currentUser(), b = await body(req);
  if (!u) return fail(401, 'Please sign in again.');
  const next = { name: str(b?.name, 80), phone: str(b?.phone, 30), address: str(b?.address, 200) };
  if (next.name.length < 2) return fail(400, 'Please check the marked fields.', { fields: { name: 'Add your name.' } });
  await (await users()).updateOne({ _id: u._id }, { $set: next });
  return Response.json(toProfile({ ...u, ...next }));
});

// removes the account and cuts its link to past orders
export const DELETE = (req: Request) => guard(async () => {
  if (!sameOrigin(req)) return fail(403, 'Request refused.');
  const u = await currentUser();
  if (!u) return fail(401, 'Please sign in again.');
  await (await orders()).updateMany({ user: u._id }, { $unset: { user: '' } });
  await endSession(); await endAllSessions(u._id); await (await users()).deleteOne({ _id: u._id });
  return Response.json({ ok: true });
});
