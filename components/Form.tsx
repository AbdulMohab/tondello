'use client';
import { useState, type FormEvent, type InputHTMLAttributes } from 'react';

/** Sends a form as JSON and keeps the messages for each field. */
export function useForm<T>(path: string, done: (v: T) => void, method = 'POST') {
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [fields, setFields] = useState<Record<string, string>>({});
  async function send(e: FormEvent<HTMLFormElement>, extra: object = {}) {
    e.preventDefault(); if (busy) return;
    const form = e.currentTarget; setBusy(true); setError(''); setFields({});
    try {
      const r = await fetch(path, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), ...extra }) }), j = await r.json();
      if (r.ok) done(j); else { setError(j.error); setFields(j.fields ?? {}); const first = Object.keys(j.fields ?? {})[0]; if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus?.(); }
    } catch { setError('That did not go through. Check your connection and try again.'); }
    setBusy(false);
  }
  const bind = (name: string) => ({ name, error: fields[name], clear: () => setFields(({ [name]: _, ...rest }) => rest) });
  return { busy, error, send, bind };
}
type P = { name: string; label: string; error?: string; clear?: () => void; area?: boolean } & InputHTMLAttributes<HTMLInputElement>;
export function Field({ name, label, error, clear, area, ...rest }: P) {
  const shared = { name, onInput: () => error && clear?.(), 'aria-invalid': !!error, 'aria-describedby': error ? name + '-e' : undefined };
  return <label className="field">{label}{area ? <textarea rows={4} maxLength={rest.maxLength} {...shared} /> : <input {...rest} {...shared} />}{error && <em id={name + '-e'}>{error}</em>}</label>;
}
