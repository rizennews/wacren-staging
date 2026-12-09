'use client';

import { FormEvent, useState } from 'react';
import { Button, Input, Textarea } from 'steadymeet-ui';
import { CheckCircle2 } from 'lucide-react';
import type { Dict } from '@/lib/i18n';

type State = 'idle' | 'sending' | 'sent' | 'error';

async function post(url: string, body: unknown) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(String(r.status));
}

export function ContactForm({ d, locale }: { d: Dict; locale: string }) {
  const [state, setState] = useState<State>('idle');
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('sending');
    try { await post('/api/contact', Object.fromEntries(f)); setState('sent'); } catch { setState('error'); }
  };
  if (state === 'sent') return (
    <div role="status" className="rounded-xl border border-line bg-sky p-8 text-center">
      <CheckCircle2 className="mx-auto h-10 w-10 text-brand" /><h2 className="mt-3 text-xl font-bold text-navy">{d.forms.sentTitle}</h2><p className="mt-1 text-muted">{d.forms.sentText}</p>
    </div>
  );
  const field = 'space-y-1.5';
  return (
    <form onSubmit={submit} className="space-y-5" noValidate={false}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className={field}><label htmlFor="c-name" className="text-sm font-medium">{d.forms.name} *</label><Input id="c-name" name="name" required maxLength={200} autoComplete="name" /></div>
        <div className={field}><label htmlFor="c-email" className="text-sm font-medium">{d.forms.email} *</label><Input id="c-email" name="email" type="email" required autoComplete="email" /></div>
      </div>
      <div className={field}><label htmlFor="c-subject" className="text-sm font-medium">{d.forms.subject}</label><Input id="c-subject" name="subject" maxLength={300} /></div>
      <div className={field}><label htmlFor="c-message" className="text-sm font-medium">{d.forms.message} *</label><Textarea id="c-message" name="message" required rows={7} maxLength={10000} /></div>
      {/* honeypot: real visitors never see or fill this */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <input type="hidden" name="locale" value={locale} />
      {state === 'error' && <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-sm text-danger-text">{d.forms.error}</p>}
      <Button type="submit" disabled={state === 'sending'} className="btn-accent">{state === 'sending' ? d.forms.sending : d.forms.send}</Button>
    </form>
  );
}

export function SubscribeForm({ d, locale, dark }: { d: Dict; locale: string; dark?: boolean }) {
  const [state, setState] = useState<State>('idle');
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('sending');
    try { await post('/api/subscribe', { email: f.get('email'), locale }); setState('sent'); } catch { setState('error'); }
  };
  if (state === 'sent') return <p role="status" className={dark ? 'font-medium text-white' : 'font-medium text-navy'}>✓ {d.forms.subscribed}</p>;
  return (
    <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-2 sm:flex-row sm:flex-wrap">
      <label className="sr-only" htmlFor={`sub-${dark ? 'f' : 'h'}`}>{d.forms.email}</label>
      <Input className="min-w-0 sm:flex-1" id={`sub-${dark ? 'f' : 'h'}`} name="email" type="email" required placeholder={d.forms.emailPlaceholder} autoComplete="email" />
      <Button type="submit" disabled={state === 'sending'} className="btn-accent shrink-0">{d.forms.subscribe}</Button>
      {state === 'error' && <p role="alert" className="w-full rounded-lg bg-danger-bg px-3 py-2 text-sm text-danger-text">{d.forms.error}</p>}
    </form>
  );
}
