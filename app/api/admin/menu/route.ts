import { randomBytes } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { adminOnly } from '@/lib/auth';
import { body, fail } from '@/lib/http';
import { products, readMenu } from '@/lib/menu';
import { productInput } from '@/lib/product-input';

export const GET = (req: Request) => adminOnly(req, async () => Response.json(await readMenu(), { headers: { 'cache-control': 'no-store' } }));

// new items are extras; the three pizzas each have their own 3D model
export const POST = (req: Request) => adminOnly(req, async () => {
  const p = productInput((await body(req)) ?? {}, 'extra');
  if (typeof p === 'string') return fail(400, p);
  const col = await products();
  if (await col.countDocuments() >= 40) return fail(400, 'The menu is full (40 items).');
  const slug = p.name.toLowerCase().replace(/[^a-z\d]+/g, '-').replace(/^-|-$/g, '') || 'item';
  await col.insertOne({ _id: `${slug}-${randomBytes(3).toString('hex')}`, kind: 'extra', model: null, photo: '', sort: 100, ...p });
  revalidatePath('/', 'layout');
  return Response.json(await readMenu(), { status: 201 });
});
