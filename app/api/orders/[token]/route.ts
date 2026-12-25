import { fail, guard } from '@/lib/http';
import { findByToken, toPublic } from '@/lib/orders';

export const GET = (_: Request, { params }: { params: Promise<{ token: string }> }) => guard(async () => {
  const o = await findByToken((await params).token);
  return o ? Response.json(toPublic(o), { headers: { 'cache-control': 'no-store' } }) : fail(404, 'We could not find that order.');
});
