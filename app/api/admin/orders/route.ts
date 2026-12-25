import { adminOnly } from '@/lib/auth';
import { orders, toAdmin } from '@/lib/orders';

export const GET = (req: Request) => adminOnly(req, async () => {
  const col = await orders(), past = new URL(req.url).searchParams.get('view') === 'past', since = new Date(Date.now() - 86400_000);
  const [list, day, open] = await Promise.all([
    col.find({ status: { $in: past ? ['done', 'cancelled'] : ['new', 'baking', 'ready'] } }).sort({ createdAt: past ? -1 : 1 }).limit(100).toArray(),
    col.aggregate<{ n: number; sum: number }>([{ $match: { createdAt: { $gte: since }, status: { $ne: 'cancelled' } } }, { $group: { _id: null, n: { $sum: 1 }, sum: { $sum: '$total' } } }]).toArray(),
    col.countDocuments({ status: { $in: ['new', 'baking', 'ready'] } }),
  ]);
  return Response.json({ orders: list.map(toAdmin), stats: { open, dayOrders: day[0]?.n ?? 0, daySales: day[0]?.sum ?? 0 } }, { headers: { 'cache-control': 'no-store' } });
});
