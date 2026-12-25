'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { statusLabel, usd } from '@/lib/shop';
import type { AccountOrder, Profile } from '@/lib/types';
import { Field, useForm } from './Form';

export default function Account({ me, orders }: { me: Profile | null; orders: AccountOrder[] }) { return me ? <Mine me={me} orders={orders} /> : <Door />; }

function Door() {
  const router = useRouter(), [fresh, setFresh] = useState(false), f = useForm(`/api/account/${fresh ? 'signup' : 'login'}`, () => router.refresh());
  return (
    <form className="form door" key={String(fresh)} onSubmit={f.send} noValidate>
      <h1>{fresh ? 'Pull up a chair.' : 'Welcome back.'}</h1>
      <p>{fresh ? 'An account keeps your address and your past orders.' : 'Sign in to see your orders and check out faster.'}</p>
      {fresh && <Field label="Name" autoComplete="name" maxLength={80} {...f.bind('name')} />}
      <Field label="Email" type="email" autoComplete="email" maxLength={120} {...f.bind('email')} />
      <Field label={fresh ? 'Password, at least 8 characters' : 'Password'} type="password" autoComplete={fresh ? 'new-password' : 'current-password'} maxLength={200} {...f.bind('password')} />
      {f.error && <p className="warn" role="alert">{f.error}</p>}
      <button className="btn red wide" disabled={f.busy}>{f.busy ? 'One moment' : fresh ? 'Create account' : 'Sign in'}</button>
      <button type="button" className="link" onClick={() => setFresh(!fresh)}>{fresh ? 'I already have an account' : 'Create an account'}</button>
      {fresh && <p className="small">This is a demo shop. Do not reuse a password from another website.</p>}
    </form>
  );
}
function Mine({ me, orders }: { me: Profile; orders: AccountOrder[] }) {
  const router = useRouter(), [saved, setSaved] = useState(false), [sure, setSure] = useState(false), [error, setError] = useState('');
  const f = useForm('/api/account', () => { setSaved(true); setTimeout(() => setSaved(false), 2000); router.refresh(); }, 'PATCH');
  const act = async (path: string, method: string) => { const r = await fetch(path, { method }).catch(() => null); if (r?.ok) router.refresh(); else setError('That did not work. Please try again.'); };
  return (
    <div className="mine">
      <header><h1>Hello, {me.name.split(/\s+/)[0]}.</h1><button type="button" className="link" onClick={() => act('/api/account/logout', 'POST')}>Sign out</button></header>
      <div className="two">
        <section><h2>Your orders</h2>
          {orders.length ? <ul className="history">{orders.map((o) => <li key={o.token}><Link href={`/order/${o.token}`}><span><strong>Order {o.number}</strong>{o.lines.map((l) => `${l.qty} × ${l.name}`).join(', ')}</span><em data-status={o.status}>{statusLabel(o.status, o.method)}</em><b>{usd(o.total)}</b></Link></li>)}</ul>
            : <p>No orders yet. <Link href="/menu">See the menu</Link></p>}</section>
        <form className="form" onSubmit={f.send} noValidate><h2>Your details</h2>
          <p>{me.email}</p>
          <Field label="Name" defaultValue={me.name} autoComplete="name" maxLength={80} {...f.bind('name')} />
          <Field label="Phone" type="tel" defaultValue={me.phone} autoComplete="tel" maxLength={30} {...f.bind('phone')} />
          <Field label="Street address" defaultValue={me.address} autoComplete="street-address" maxLength={200} {...f.bind('address')} />
          {(f.error || error) && <p className="warn" role="alert">{f.error || error}</p>}
          <button className="btn red wide" disabled={f.busy}>{saved ? 'Saved' : 'Save details'}</button>
          <button type="button" className="link" onClick={() => (sure ? act('/api/account', 'DELETE') : setSure(true))}>{sure ? 'Yes, delete my account for good' : 'Delete account'}</button>
        </form>
      </div>
    </div>
  );
}
