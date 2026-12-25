import { signOut } from '@/lib/auth';
import { fail, sameOrigin } from '@/lib/http';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403, 'Request refused.');
  await signOut();
  return Response.json({ ok: true });
}
