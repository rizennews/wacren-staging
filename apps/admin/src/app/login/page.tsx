'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { Button, Input } from 'steadymeet-ui';
import { Alert, FieldWrap } from '@/components/ui';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) { setError(res.status === 429 ? 'Too many attempts. Wait a minute and try again.' : body.message ?? 'Sign in failed'); return; }
      router.replace('/');
      router.refresh();
    } catch { setError('Cannot reach the server.'); } finally { setBusy(false); }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-workspace-secondary p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 rounded-2xl border border-line bg-panel p-7 shadow-sm">
        <div className="space-y-1 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/wacren-logo.png" alt="WACREN" width={136} height={96} className="mx-auto h-20 w-auto" />
          <h1 className="pt-3 text-xl font-semibold tracking-tight">WACREN Admin</h1>
          <p className="text-sm text-muted">Sign in to manage the website</p>
        </div>
        {error && <Alert>{error}</Alert>}
        <FieldWrap label="Email" htmlFor="email"><Input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></FieldWrap>
        <FieldWrap label="Password" htmlFor="password"><Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></FieldWrap>
        <Button type="submit" className="btn-accent w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
      </form>
    </main>
  );
}
