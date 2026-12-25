import { ObjectId } from 'mongodb';
import { adminOnly } from '@/lib/auth';
import { body, fail } from '@/lib/http';
import { messages } from '@/lib/messages';
export const PATCH = (req: Request, { params }: { params: Promise<{ id: string }> }) => adminOnly(req, async () => {
  const { id } = await params, handled = (await body(req))?.handled;
  if (!/^[a-f\d]{24}$/.test(id) || typeof handled !== 'boolean') return fail(400, 'That change is not possible.');
  await (await messages()).updateOne({ _id: new ObjectId(id) }, { $set: { handled } });
  return Response.json({ ok: true });
});
