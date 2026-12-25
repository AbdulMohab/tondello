import { endSession } from '@/lib/account';
import { fail, guard, sameOrigin } from '@/lib/http';
export const POST = (req: Request) => guard(async () => { if (!sameOrigin(req)) return fail(403, 'Request refused.'); await endSession(); return Response.json({ ok: true }); });
