import type { WithId } from 'mongodb';
import { getDb } from './db';
import type { Message } from './types';
export type MessageDoc = Omit<Message, 'id' | 'createdAt'> & { createdAt: Date };
export const messages = async () => (await getDb()).collection<MessageDoc>('messages');
export const toMessage = ({ _id, createdAt, ...m }: WithId<MessageDoc>): Message => ({ ...m, id: _id.toHexString(), createdAt: createdAt.toISOString() });
