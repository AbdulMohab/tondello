import { ObjectId } from 'mongodb';
import { adminOnly } from '@/lib/auth';
import { body, fail } from '@/lib/http';
import { orders, toAdmin } from '@/lib/orders';
import type { Status } from '@/lib/types';

const ALL: Status[] = ['new', 'baking', 'ready', 'done', 'cancelled'];
export const PATCH = (req: Request, { params }: { params: Promise<{ id: string }> }) => adminOnly(req, async () => {
  const { id } = await params, status = (await body(req))?.status as Status;
  if (!/^[a-f\d]{24}$/.test(id) || !ALL.includes(status)) return fail(400, 'That change is not possible.');
  const o = await (await orders()).findOneAndUpdate({ _id: new ObjectId(id) }, { $set: { status, updatedAt: new Date() } }, { returnDocument: 'after' });
  return o ? Response.json(toAdmin(o)) : fail(404, 'That order no longer exists.');
});
