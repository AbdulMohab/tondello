import { getDb } from './db';
import type { Menu, Product } from './types';

export const STARTER: Product[] = [
  { id: 'margherita', kind: 'pizza', cat: 'pizza', model: 0, name: 'Margherita', blurb: 'Tomato, mozzarella, basil, hard cheese', prices: [1300, 1500, 1700], photo: '/food/margherita.webp', veg: true, available: true, sort: 1 },
  { id: 'garden', kind: 'pizza', cat: 'pizza', model: 1, name: 'Garden', blurb: 'Ripe tomato, young spinach, black olives', prices: [1400, 1600, 1800], photo: '/food/garden.webp', veg: true, available: true, sort: 2 },
  { id: 'pepperoni', kind: 'pizza', cat: 'pizza', model: 2, name: 'Pepperoni', blurb: 'Pepperoni to the very edge', prices: [1500, 1700, 1900], photo: '/food/pepperoni.webp', veg: false, available: true, sort: 3 },
  { id: 'burrata-prosciutto', kind: 'pizza', cat: 'pizza', model: null, name: 'Burrata and prosciutto', blurb: 'Whole burrata, prosciutto, arugula, cherry tomato', prices: [1700, 2000, 2300], photo: '/food/burrata-prosciutto.webp', veg: false, available: true, sort: 4 },
  { id: 'ortolana', kind: 'pizza', cat: 'pizza', model: null, name: 'Ortolana', blurb: 'Zucchini, sweet red pepper, black olives', prices: [1400, 1600, 1800], photo: '/food/ortolana.webp', veg: true, available: true, sort: 5 },
  { id: 'bianca', kind: 'pizza', cat: 'pizza', model: null, name: 'Bianca', blurb: 'No tomato. Mozzarella, smoked ham, red onion', prices: [1500, 1700, 1900], photo: '/food/bianca.webp', veg: false, available: true, sort: 6 },
  { id: 'rucola', kind: 'pizza', cat: 'pizza', model: null, name: 'Rucola', blurb: 'Tomato, mozzarella, a heap of arugula', prices: [1400, 1600, 1800], photo: '/food/rucola.webp', veg: true, available: true, sort: 7 },
  { id: 'bufala', kind: 'pizza', cat: 'pizza', model: null, name: 'Bufala', blurb: 'Buffalo mozzarella, basil, good olive oil', prices: [1600, 1850, 2100], photo: '/food/bufala.webp', veg: true, available: true, sort: 8 },
  { id: 'garlic-bread', kind: 'extra', cat: 'plates', model: null, name: 'Garlic bread', blurb: 'Toasted in the pizza oven, parsley butter', prices: [700], photo: '/food/garlic-bread.webp', veg: true, available: true, sort: 20 },
  { id: 'pull-apart', kind: 'extra', cat: 'plates', model: null, name: 'Pull-apart garlic loaf', blurb: 'Stuffed with cheese, made for sharing', prices: [950], photo: '/food/pull-apart.webp', veg: true, available: true, sort: 21 },
  { id: 'bruschetta', kind: 'extra', cat: 'plates', model: null, name: 'Bruschetta', blurb: 'Chopped tomato, basil, grilled bread', prices: [850], photo: '/food/bruschetta.webp', veg: true, available: true, sort: 22 },
  { id: 'arancini', kind: 'extra', cat: 'plates', model: null, name: 'Arancini', blurb: 'Crisp rice balls, lemon to squeeze', prices: [900], photo: '/food/arancini.webp', veg: true, available: true, sort: 23 },
  { id: 'burrata-tomato', kind: 'extra', cat: 'salads', model: null, name: 'Burrata and tomato', blurb: 'Whole burrata, mixed tomatoes, balsamic', prices: [1300], photo: '/food/burrata-tomato.webp', veg: true, available: true, sort: 24 },
  { id: 'chicken-caesar', kind: 'extra', cat: 'salads', model: null, name: 'Chicken Caesar', blurb: 'Grilled chicken, romaine, soft egg', prices: [1400], photo: '/food/chicken-caesar.webp', veg: false, available: true, sort: 25 },
  { id: 'tomato-carpaccio', kind: 'extra', cat: 'salads', model: null, name: 'Tomato carpaccio', blurb: 'Thin-sliced tomato, burrata, olive oil', prices: [1200], photo: '/food/tomato-carpaccio.webp', veg: true, available: true, sort: 26 },
  { id: 'tiramisu', kind: 'extra', cat: 'desserts', model: null, name: 'Tiramisu', blurb: 'Coffee, mascarpone, cocoa', prices: [850], photo: '/food/tiramisu.webp', veg: true, available: true, sort: 27 },
  { id: 'cannoli', kind: 'extra', cat: 'desserts', model: null, name: 'Pistachio cannoli', blurb: 'Two, filled when you order', prices: [800], photo: '/food/cannoli.webp', veg: true, available: true, sort: 28 },
  { id: 'panna-cotta', kind: 'extra', cat: 'desserts', model: null, name: 'Panna cotta', blurb: 'Vanilla cream, berry sauce', prices: [800], photo: '/food/panna-cotta.webp', veg: false, available: true, sort: 29 },
  { id: 'gelato', kind: 'extra', cat: 'desserts', model: null, name: 'Chocolate gelato', blurb: 'One big scoop, dark chocolate', prices: [600], photo: '/food/gelato.webp', veg: true, available: true, sort: 30 },
  { id: 'lemonade', kind: 'extra', cat: 'drinks', model: null, name: 'Lemonade', blurb: 'Pressed today, over ice', prices: [450], photo: '/food/lemonade.webp', veg: true, available: true, sort: 31 },
  { id: 'mint-spritz', kind: 'extra', cat: 'drinks', model: null, name: 'Lemon mint spritz', blurb: 'Sparkling, no alcohol', prices: [600], photo: '/food/mint-spritz.webp', veg: true, available: true, sort: 32 },
  { id: 'iced-tea', kind: 'extra', cat: 'drinks', model: null, name: 'Iced tea', blurb: 'Black tea, lemon', prices: [400], photo: '/food/iced-tea.webp', veg: true, available: true, sort: 33 },
  { id: 'espresso', kind: 'extra', cat: 'drinks', model: null, name: 'Espresso', blurb: 'Short and strong', prices: [350], photo: '/food/espresso.webp', veg: true, available: true, sort: 34 },
];

type Row = Omit<Product, 'id'> & { _id: string };
export const products = async () => (await getDb()).collection<Row>('products');
export const settings = async () => (await getDb()).collection<{ _id: string; open: boolean }>('settings');

/** Reads the menu. The first read on an empty database fills in the starter menu. */
export async function readMenu(): Promise<Menu> {
  const col = await products(), set = await settings();
  let shop = await set.findOne({ _id: 'shop' });
  if (!shop) {
    await col.bulkWrite(STARTER.map(({ id, ...p }) => ({ updateOne: { filter: { _id: id }, update: { $setOnInsert: p }, upsert: true } })));
    await set.updateOne({ _id: 'shop' }, { $setOnInsert: { open: true } }, { upsert: true });
    shop = { _id: 'shop', open: true };
  }
  const rows = await col.find().sort({ sort: 1, name: 1 }).toArray();
  return { open: shop.open, products: rows.map(({ _id, ...p }) => ({ id: _id, ...p })) };
}

/** For the home page: still shows the starter menu if the database cannot be reached. */
export async function safeMenu(): Promise<Menu> {
  try { return await readMenu(); } catch (e) {
    console.error('Menu fell back to the starter list:', (e as Error).message);
    return { open: true, products: STARTER };
  }
}
