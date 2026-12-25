export type Category = 'pizza' | 'plates' | 'salads' | 'desserts' | 'drinks';
export type Product = {
  id: string;
  kind: 'pizza' | 'extra';
  model: number | null; // which 3D pizza this is (0, 1, 2), or null
  cat: Category;
  photo: string; // address of the picture, or empty
  veg: boolean;
  name: string;
  blurb: string;
  prices: number[]; // cents. Pizzas: 10, 12 and 14 inch. Everything else: one price.
  available: boolean;
  sort: number;
};
export type Menu = { products: Product[]; open: boolean };
export type Line = { id: string; size: number; qty: number };
export type Method = 'delivery' | 'pickup';
export type Status = 'new' | 'baking' | 'ready' | 'done' | 'cancelled';
export type OrderLine = { id: string; kind: 'pizza' | 'extra'; name: string; size: string; qty: number; unit: number };

/** What the customer's own tracking page may see. */
export type PublicOrder = {
  number: number; status: Status; method: Method; firstName: string;
  lines: OrderLine[]; subtotal: number; delivery: number; total: number; createdAt: string;
};
/** What the admin page sees. */
export type AdminOrder = Omit<PublicOrder, 'firstName'> & {
  id: string; name: string; phone: string; address: string; note: string;
};

export type Profile = { name: string; email: string; phone: string; address: string };
export type AccountOrder = PublicOrder & { token: string };
export type Message = {
  id: string; kind: 'booking' | 'contact'; name: string; email: string; phone: string;
  date: string; time: string; guests: number; text: string; handled: boolean; createdAt: string;
};
