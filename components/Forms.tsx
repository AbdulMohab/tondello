'use client';
import { useEffect, useState } from 'react';
import { TIMES, clock } from '@/lib/place';
import { Field, useForm } from './Form';

export function Reserve() {
  const [ok, setOk] = useState(false), [guests, setGuests] = useState(2), [time, setTime] = useState('19:00'), [today, setToday] = useState('');
  const f = useForm('/api/messages', () => setOk(true));
  useEffect(() => { const d = new Date(); setToday(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`); }, []);
  if (ok) return <div className="form" role="status"><h2>Table asked for.</h2><p>{guests} {guests === 1 ? 'guest' : 'guests'} at {clock(time)}. In a real shop we would confirm by email. This is a demo, so no table is held.</p></div>;
  return (
    <form className="form" onSubmit={(e) => f.send(e, { kind: 'booking', guests, time })} noValidate>
      <div className="pair"><Field label="Day" type="date" min={today} {...f.bind('date')} />
        <div className="field">Guests<div className="qty"><button type="button" aria-label="One guest less" onClick={() => setGuests(Math.max(1, guests - 1))}>−</button><output>{guests}</output><button type="button" aria-label="One guest more" onClick={() => setGuests(Math.min(12, guests + 1))}>+</button></div></div></div>
      <fieldset className="times"><legend>Time</legend>{TIMES.map((t) => <label key={t}><input type="radio" name="slot" checked={time === t} onChange={() => setTime(t)} /><span>{clock(t)}</span></label>)}</fieldset>
      <Field label="Name" autoComplete="name" maxLength={80} {...f.bind('name')} />
      <Field label="Email" type="email" autoComplete="email" maxLength={120} {...f.bind('email')} />
      <Field label="Anything we should know? (optional)" area maxLength={1000} {...f.bind('text')} />
      {f.error && <p className="warn" role="alert">{f.error}</p>}
      <button className="btn red wide" disabled={f.busy}>{f.busy ? 'Sending' : 'Ask for this table'}</button>
      <p className="small">Demo form: please use made-up details. They are deleted after 30 days.</p>
    </form>
  );
}
export function Contact() {
  const [ok, setOk] = useState(false), f = useForm('/api/messages', () => setOk(true));
  if (ok) return <div className="form" role="status"><h2>Message sent.</h2><p>It is waiting on the kitchen page. This is a demo, so nobody will reply.</p></div>;
  return (
    <form className="form" onSubmit={(e) => f.send(e, { kind: 'contact' })} noValidate>
      <Field label="Name" autoComplete="name" maxLength={80} {...f.bind('name')} />
      <Field label="Email" type="email" autoComplete="email" maxLength={120} {...f.bind('email')} />
      <Field label="Message" area maxLength={1000} {...f.bind('text')} />
      {f.error && <p className="warn" role="alert">{f.error}</p>}
      <button className="btn red wide" disabled={f.busy}>{f.busy ? 'Sending' : 'Send message'}</button>
      <p className="small">Demo form: please use made-up details. They are deleted after 30 days.</p>
    </form>
  );
}
