import { revalidatePath } from 'next/cache';
import { adminOnly } from '@/lib/auth';
import { body, fail } from '@/lib/http';
import { readMenu, settings } from '@/lib/menu';

export const PATCH = (req: Request) => adminOnly(req, async () => {
  const open = (await body(req))?.open;
  if (typeof open !== 'boolean') return fail(400, 'That change is not possible.');
  await (await settings()).updateOne({ _id: 'shop' }, { $set: { open } }, { upsert: true });
  revalidatePath('/', 'layout');
  return Response.json(await readMenu());
});
