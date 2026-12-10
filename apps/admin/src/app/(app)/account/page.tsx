'use client';

import { FormEvent, useState } from 'react';
import { Button, Input, useToast } from 'steadymeet-ui';
import { api } from '@/lib/api';
import { useMe } from '@/components/Providers';
import { Alert, Card, FieldWrap, PageHeader } from '@/components/ui';

export default function AccountPage() {
  const me = useMe();
  const toast = useToast();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (next.length < 8) return setError('The new password must be at least 8 characters.');
    if (next !== again) return setError('The new passwords do not match.');
    setBusy(true);
    try { await api('auth/change-password', { method: 'POST', json: { current, next } }); toast('Password changed'); setCurrent(''); setNext(''); setAgain(''); }
    catch (err: any) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="max-w-lg">
      <PageHeader title="Account" description={me ? `${me.name} · ${me.email} · ${me.role.toLowerCase()}` : undefined} />
      <Card className="p-5">
        <form onSubmit={submit} className="space-y-4">
          <h2 className="font-semibold">Change password</h2>
          {error && <Alert>{error}</Alert>}
          <FieldWrap label="Current password" htmlFor="cur"><Input id="cur" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required /></FieldWrap>
          <FieldWrap label="New password" htmlFor="new" help="At least 8 characters."><Input id="new" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} required /></FieldWrap>
          <FieldWrap label="Repeat new password" htmlFor="again"><Input id="again" type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} required /></FieldWrap>
          <Button type="submit" className="btn-accent" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</Button>
        </form>
      </Card>
    </div>
  );
}
