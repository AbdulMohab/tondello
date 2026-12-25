'use client';
import Logo from './Logo';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { clock } from '@/lib/place';
import { CATS, SIZES, statusLabel, usd } from '@/lib/shop';
import type { AdminOrder, Menu, Message, Product, Status } from '@/lib/types';

type Call = <T>(path: string, method?: string, data?: object) => Promise<T | null>;
type Orders = { orders: AdminOrder[]; stats: { open: number; dayOrders: number; daySales: number } };

export default function Admin({ signedIn }: { signedIn: boolean }) {
  const [inside, setInside] = useState(signedIn), [error, setError] = useState('');
  const call: Call = useCallback(async (path, method = 'GET', data) => {
    try {
      const r = await fetch('/api/admin/' + path, { method, headers: data ? { 'content-type': 'application/json' } : undefined, body: data ? JSON.stringify(data) : undefined });
      const j = await r.json();
      if (r.ok) { setError(''); return j; }
      if (r.status === 401 && path !== 'login') setInside(false);
      setError(j.error);
    } catch { setError('No connection to the server. Trying again.'); }
    return null;
  }, []);
  return inside ? <Kitchen call={call} error={error} leave={async () => { if (await call('logout', 'POST')) setInside(false); }} /> : <Login call={call} error={error} enter={() => setInside(true)} />;
}

function Login({ call, error, enter }: { call: Call; error: string; enter: () => void }) {
  const [busy, setBusy] = useState(false);
  async function go(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setBusy(true); if (await call('login', 'POST', { password: new FormData(e.currentTarget).get('password') })) enter(); setBusy(false); }
  return (
    <main className="page plain login"><form onSubmit={go}><h1>Kitchen door</h1>
      <label className="field">Password<input type="password" name="password" autoComplete="current-password" required autoFocus /></label>
      {error && <p className="warn" role="alert">{error}</p>}
      <button className="btn red" disabled={busy}>{busy ? 'Checking' : 'Sign in'}</button></form></main>
  );
}

function Kitchen({ call, error, leave }: { call: Call; error: string; leave: () => void }) {
  const [tab, setTab] = useState<'now' | 'past' | 'notes' | 'menu'>('now'), [data, setData] = useState<Orders | null>(null), [menu, setMenu] = useState<Menu | null>(null);
  const load = useCallback(async () => { const d = await call<Orders>(`orders?view=${tab === 'past' ? 'past' : 'now'}`); if (d) setData(d); }, [call, tab]);
  useEffect(() => { load(); const i = setInterval(() => { if (!document.hidden) load(); }, 5000); return () => clearInterval(i); }, [load]);
  useEffect(() => { call<Menu>('menu').then((m) => m && setMenu(m)); }, [call]);
  const move = async (id: string, status: Status) => { if (await call(`orders/${id}`, 'PATCH', { status })) load(); };
  const pickTab = (t: typeof tab) => { if (t !== tab) { setData((d) => d && { ...d, orders: [] }); setTab(t); } };

  return (
    <main className="page admin">
      <header className="bar"><a className="brand" href="/" aria-label="Tondello website"><Logo /></a>
        <div className="tabs">{([['now', 'Orders'], ['past', 'Past orders'], ['notes', 'Bookings and messages'], ['menu', 'Menu']] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => pickTab(k)}>{l}</button>)}</div>
        <button type="button" className="link" onClick={leave}>Sign out</button></header>
      <div className="stats">
        <p><b>{data?.stats.open ?? '–'}</b>open now</p><p><b>{data?.stats.dayOrders ?? '–'}</b>orders in 24 hours</p><p><b>{data ? usd(data.stats.daySales) : '–'}</b>demo sales in 24 hours</p>
        {menu && <label className="switch"><input type="checkbox" role="switch" checked={menu.open} onChange={async (e) => { const m = await call<Menu>('settings', 'PATCH', { open: e.target.checked }); if (m) setMenu(m); }} /><span />{menu.open ? 'Taking orders' : 'Orders paused'}</label>}
      </div>
      {error && <p className="warn" role="alert">{error}</p>}
      {tab === 'notes' ? <Notes call={call} /> : tab === 'menu' ? menu && <MenuEditor menu={menu} call={call} done={setMenu} />
        : tab === 'past' ? <div className="cards wrap">{data?.orders.map((o) => <Card key={o.id} o={o} move={move} />)}{data && !data.orders.length && <p className="empty">No finished orders yet.</p>}</div>
        : <div className="board">{(['new', 'baking', 'ready'] as const).map((s) => { const list = data?.orders.filter((o) => o.status === s) ?? []; return (
          <section key={s} data-status={s}><h2>{s === 'ready' ? 'Out or ready' : s === 'new' ? 'New' : 'In the oven'} <span>{list.length}</span></h2><div className="cards">{list.map((o) => <Card key={o.id} o={o} move={move} />)}{data && !list.length && <p className="empty">Nothing here.</p>}</div></section>); })}</div>}
    </main>
  );
}

const NEXT: Partial<Record<Status, Status>> = { new: 'baking', baking: 'ready', ready: 'done' };
function Card({ o, move }: { o: AdminOrder; move: (id: string, s: Status) => Promise<void> }) {
  const [sure, setSure] = useState(false), [busy, setBusy] = useState(false), next = NEXT[o.status];
  const go = async (s: Status) => { setBusy(true); await move(o.id, s); setBusy(false); setSure(false); };
  return (
    <article className="card">
      <h3>{o.number} <time dateTime={o.createdAt}>{new Date(o.createdAt).toLocaleString('en-US', { hour: 'numeric', minute: '2-digit', month: 'short', day: 'numeric' })}</time></h3>
      <ul>{o.lines.map((l) => <li key={l.id + l.size}><b>{l.qty}</b> {l.name}{l.size && `, ${l.size}`}</li>)}</ul>
      {o.note && <p className="notebox">{o.note}</p>}
      <p>{o.name}, {o.phone}<br />{o.method === 'delivery' ? o.address : 'Pickup'}</p>
      <footer><strong>{usd(o.total)}</strong>
        {!next ? <span>{statusLabel(o.status, o.method)}</span> : sure ? <><button type="button" className="link" onClick={() => setSure(false)}>Keep it</button><button type="button" className="btn" disabled={busy} onClick={() => go('cancelled')}>Yes, cancel</button></>
          : <><button type="button" className="link" onClick={() => setSure(true)}>Cancel</button><button type="button" className="btn red" disabled={busy} onClick={() => go(next)}>{next === 'baking' ? 'Into the oven' : statusLabel(next, o.method)}</button></>}</footer>
    </article>
  );
}

function MenuEditor({ menu, call, done }: { menu: Menu; call: Call; done: (m: Menu) => void }) {
  const [adding, setAdding] = useState(0);
  return (
    <div className="edit">
      <h2>Pizzas</h2>{menu.products.filter((p) => p.kind === 'pizza').map((p) => <Item key={p.id} p={p} call={call} done={done} />)}
      <h2>Everything else</h2>{menu.products.filter((p) => p.kind === 'extra').map((p) => <Item key={p.id} p={p} call={call} done={done} />)}
      <h2>Add a dish</h2><Item key={'new' + adding} call={call} done={(m) => { done(m); setAdding(adding + 1); }} />
    </div>
  );
}
function Item({ p, call, done }: { p?: Product; call: Call; done: (m: Menu) => void }) {
  const [saved, setSaved] = useState(''), [sure, setSure] = useState(false), many = p?.kind === 'pizza';
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    const data = { name: f.get('name'), blurb: f.get('blurb'), prices: f.getAll('price').map((v) => Math.round(Number(v) * 100)), available: f.get('available') === 'on', veg: f.get('veg') === 'on', cat: f.get('cat') };
    const m = await call<Menu>(p ? `menu/${p.id}` : 'menu', p ? 'PATCH' : 'POST', data);
    if (m) { done(m); setSaved('Saved'); setTimeout(() => setSaved(''), 2000); }
  }
  return (
    <form className="item" onSubmit={save}>
      <label className="field">Name<input name="name" defaultValue={p?.name} required maxLength={40} /></label>
      <label className="field grow">Description<input name="blurb" defaultValue={p?.blurb} maxLength={90} /></label>
      {(many ? SIZES : ['Price']).map((s, i) => <label className="field price" key={s}>{s} ($)<input name="price" type="number" step="0.01" min="0.5" max="500" required defaultValue={p ? (p.prices[i] % 100 ? (p.prices[i] / 100).toFixed(2) : p.prices[i] / 100) : ''} /></label>)}
      <label className="tick"><input type="checkbox" name="available" defaultChecked={p?.available ?? true} />On sale</label>
      <label className="tick"><input type="checkbox" name="veg" defaultChecked={p?.veg ?? false} />Vegetarian</label>
      {!many && <label className="field">Section<select name="cat" defaultValue={p?.cat ?? 'plates'}>{CATS.filter((c) => c.id !== 'pizza').map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
      <button className="btn red">{saved || (p ? 'Save' : 'Add')}</button>
      {p?.kind === 'extra' && <button type="button" className="link" onClick={async () => { if (!sure) return setSure(true); const m = await call<Menu>(`menu/${p.id}`, 'DELETE'); if (m) done(m); }}>{sure ? 'Really remove?' : 'Remove'}</button>}
    </form>
  );
}

function Notes({ call }: { call: Call }) {
  const [list, setList] = useState<Message[] | null>(null);
  const load = useCallback(async () => { const m = await call<Message[]>('messages'); if (m) setList(m); }, [call]);
  useEffect(() => { load(); }, [load]);
  return (
    <div className="cards wrap">{list?.map((m) => (
      <article className="card" key={m.id} data-done={m.handled}><h3>{m.kind === 'booking' ? `Table for ${m.guests}` : 'Message'} <time>{new Date(m.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</time></h3>
        {m.kind === 'booking' && <p><b>{new Date(m.date + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}, {clock(m.time)}</b></p>}
        {m.text && <p className="notebox">{m.text}</p>}<p>{m.name}<br />{m.email}</p>
        <footer><span>{m.handled ? 'Done' : 'Waiting'}</span><button type="button" className={m.handled ? 'link' : 'btn red'} onClick={async () => { if (await call(`messages/${m.id}`, 'PATCH', { handled: !m.handled })) load(); }}>{m.handled ? 'Open again' : 'Mark as done'}</button></footer></article>))}
      {list && !list.length && <p className="empty">No bookings or messages yet.</p>}</div>
  );
}
