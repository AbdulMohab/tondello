import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Privacy' };
export default function Page() { return <main className="page inner legal-page"><h1>Privacy</h1>
  <p>Tondello is a demo shop. Please use made-up details. This page says what the website stores and for how long.</p>
  <h2>Orders, bookings and messages</h2><p>We store what you type into those forms so the kitchen page can show it. The database deletes each one after 30 days.</p>
  <h2>Accounts</h2><p>We store your name, email, phone and address. Your password is stored only in a scrambled form that cannot be read back. You can delete your account on the account page at any time.</p>
  <h2>Cookies</h2><p>There is one cookie, and only if you sign in: it keeps you signed in for 30 days. Your cart is kept in your own browser. There are no advertising or tracking cookies.</p>
  <h2>Limits</h2><p>To stop misuse, we count how often forms are sent. Your internet address is turned into a code for this, and the count is deleted within an hour or so.</p></main>; }
