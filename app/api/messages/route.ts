import { isEmail } from '@/lib/account';
import { body, fail, guard, sameOrigin, str, tooMany } from '@/lib/http';
import { messages } from '@/lib/messages';
import { TIMES } from '@/lib/place';

export const POST = (req: Request) => guard(async () => {
  if (!sameOrigin(req)) return fail(403, 'Request refused.');
  const b = await body(req), kind = b?.kind === 'booking' ? 'booking' : 'contact', fields: Record<string, string> = {};
  const name = str(b?.name, 80), email = str(b?.email, 120), phone = str(b?.phone, 30), text = str(b?.text, 1000);
  const date = str(b?.date, 10), time = str(b?.time, 5), guests = Number(b?.guests);
  if (name.length < 2) fields.name = 'Add your name.';
  if (!isEmail(email)) fields.email = 'Add an email address, like sam@example.com.';
  if (kind === 'contact' && text.length < 5) fields.text = 'Write a short message.';
  if (kind === 'booking') {
    const day = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(date + 'T23:59:59Z') : NaN, now = Date.now();
    if (!(day >= now - 86400_000 && day < now + 92 * 86400_000)) fields.date = 'Choose a day within the next three months.';
    if (!TIMES.includes(time)) fields.time = 'Choose a time.';
    if (!Number.isInteger(guests) || guests < 1 || guests > 12) fields.guests = 'Choose 1 to 12 guests.';
  }
  if (Object.keys(fields).length) return fail(400, 'Please check the marked fields.', { fields });
  if (await tooMany(req, 'message', 6, 30)) return fail(429, 'You have sent a few already. Please try again later.');
  await (await messages()).insertOne({ kind, name, email, phone, text, date: kind === 'booking' ? date : '', time: kind === 'booking' ? time : '', guests: kind === 'booking' ? guests : 0, handled: false, createdAt: new Date() });
  return Response.json({ ok: true }, { status: 201 });
});
