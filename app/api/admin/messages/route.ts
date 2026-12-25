import { adminOnly } from '@/lib/auth';
import { messages, toMessage } from '@/lib/messages';
export const GET = (req: Request) => adminOnly(req, async () => Response.json((await (await messages()).find().sort({ handled: 1, createdAt: -1 }).limit(100).toArray()).map(toMessage), { headers: { 'cache-control': 'no-store' } }));
