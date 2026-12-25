import { randomBytes } from 'node:crypto';
import { body, fail, guard, sameOrigin, str, tooMany } from '@/lib/http';
import { currentUser } from '@/lib/account';
import { readMenu } from '@/lib/menu';
import { nextNumber, orders, type OrderDoc } from '@/lib/orders';
import { MAX_LINES, MAX_QTY, SIZES, deliveryFee, unitPrice } from '@/lib/shop';
import type { OrderLine } from '@/lib/types';

export const POST = (req: Request) => guard(async () => {
  if (!sameOrigin(req)) return fail(403, 'Request refused.');
  const b = await body(req);
  if (!b) return fail(400, 'We could not read that order.');

  const requestId = str(b.requestId, 60);
  if (requestId.length < 16) return fail(400, 'We could not read that order.');
  const col = await orders();
  // the same click sent twice gives the same order back
  const before = await col.findOne({ requestId });
  if (before) return Response.json({ token: before.token });
  if (await tooMany(req, 'order', 8, 10)) return fail(429, 'That is a lot of orders. Please wait ten minutes and try again.');

  const method = b.method === 'pickup' ? 'pickup' : b.method === 'delivery' ? 'delivery' : null;
  const name = str(b.name, 80), phone = str(b.phone, 30), address = method === 'delivery' ? str(b.address, 200) : '', note = str(b.note, 300);
  const fields: Record<string, string> = {};
  if (name.length < 2) fields.name = 'Add a name for the order.';
  if (phone.replace(/\D/g, '').length < 7) fields.phone = 'Add a phone number with at least 7 digits.';
  if (method === 'delivery' && address.length < 6) fields.address = 'Add the street address for delivery.';
  if (!method) fields.method = 'Choose delivery or pickup.';
  if (!method || Object.keys(fields).length) return fail(400, 'Please check the marked fields.', { fields });

  // names and prices always come from the database, never from the browser
  const menu = await readMenu();
  if (!menu.open) return fail(409, 'The oven is resting, so we are not taking orders right now.');
  const raw = Array.isArray(b.lines) ? b.lines : [];
  if (!raw.length || raw.length > MAX_LINES) return fail(400, 'Your bag is empty.');
  const lines: OrderLine[] = [];
  for (const r of raw as Record<string, unknown>[]) {
    const p = menu.products.find((x) => x.id === r?.id), qty = Number(r?.qty), size = p?.kind === 'pizza' ? Number(r?.size) : 0;
    if (!p || !p.available) return fail(409, `${p?.name ?? 'Something in your bag'} is not available any more. Please remove it and try again.`, { refresh: true });
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY || !Number.isInteger(size) || size < 0 || size >= SIZES.length) return fail(400, 'We could not read that order.');
    lines.push({ id: p.id, kind: p.kind, name: p.name, size: p.kind === 'pizza' ? SIZES[size] : '', qty, unit: unitPrice(p, size) });
  }
  const sub = lines.reduce((s, l) => s + l.unit * l.qty, 0), delivery = deliveryFee(method), total = sub + delivery;
  if (b.expected !== total) return fail(409, 'A price changed while you were ordering. Please check the new total.', { refresh: true });

  const now = new Date(), user = await currentUser();
  const doc: OrderDoc = { ...(user && { user: user._id }), number: await nextNumber(), token: randomBytes(16).toString('base64url'), requestId, status: 'new', method, customer: { name, phone, address }, note, lines, subtotal: sub, delivery, total, createdAt: now, updatedAt: now };
  try { await col.insertOne(doc); } catch (e) {
    const twin = (e as { code?: number }).code === 11000 ? await col.findOne({ requestId }) : null;
    if (twin) return Response.json({ token: twin.token });
    throw e;
  }
  return Response.json({ token: doc.token }, { status: 201 });
});
