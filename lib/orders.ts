import type { ObjectId, WithId } from 'mongodb';
import { getDb } from './db';
import type { AdminOrder, Method, OrderLine, PublicOrder, Status } from './types';

export type OrderDoc = {
  _id?: ObjectId; user?: ObjectId; number: number; token: string; requestId: string; status: Status; method: Method;
  customer: { name: string; phone: string; address: string }; note: string;
  lines: OrderLine[]; subtotal: number; delivery: number; total: number; createdAt: Date; updatedAt: Date;
};
export const orders = async () => (await getDb()).collection<OrderDoc>('orders');

export async function nextNumber() {
  const row = await (await getDb()).collection<{ _id: string; n: number }>('counters')
    .findOneAndUpdate({ _id: 'order' }, { $inc: { n: 1 } }, { upsert: true, returnDocument: 'after' });
  return 1000 + (row?.n ?? 1);
}

const shared = (o: OrderDoc) => ({ number: o.number, status: o.status, method: o.method, lines: o.lines, subtotal: o.subtotal, delivery: o.delivery, total: o.total, createdAt: o.createdAt.toISOString() });
export const toPublic = (o: OrderDoc): PublicOrder => ({ ...shared(o), firstName: o.customer.name.split(/\s+/)[0] });
export const toAdmin = (o: WithId<OrderDoc>): AdminOrder => ({ ...shared(o), id: o._id.toHexString(), ...o.customer, note: o.note });

export async function findByToken(token: string) {
  return /^[\w-]{22}$/.test(token) ? (await orders()).findOne({ token }) : null;
}
