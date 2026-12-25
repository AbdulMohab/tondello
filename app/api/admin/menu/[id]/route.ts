import { revalidatePath } from 'next/cache';
import { adminOnly } from '@/lib/auth';
import { body, fail } from '@/lib/http';
import { products, readMenu } from '@/lib/menu';
import { productInput } from '@/lib/product-input';

type Ctx = { params: Promise<{ id: string }> };
export const PATCH = (req: Request, { params }: Ctx) => adminOnly(req, async () => {
  const { id } = await params, col = await products(), old = await col.findOne({ _id: id });
  if (!old) return fail(404, 'That item no longer exists.');
  const p = productInput((await body(req)) ?? {}, old.kind);
  if (typeof p === 'string') return fail(400, p);
  await col.updateOne({ _id: id }, { $set: p });
  revalidatePath('/', 'layout');
  return Response.json(await readMenu());
});
export const DELETE = (req: Request, { params }: Ctx) => adminOnly(req, async () => {
  const r = await (await products()).deleteOne({ _id: (await params).id, kind: 'extra' });
  if (!r.deletedCount) return fail(400, 'Pizzas stay on the menu. Mark one as sold out instead.');
  revalidatePath('/', 'layout');
  return Response.json(await readMenu());
});
