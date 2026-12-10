'use client';

import { useEffect, useState } from 'react';
import { Button, ErrorState, Input, LinesSkeleton, Textarea, useToast } from 'steadymeet-ui';
import { api } from '@/lib/api';
import { useMe } from '@/components/Providers';
import { Alert, Card, FieldWrap, PageHeader } from '@/components/ui';

interface Contact { email: string; phone: string; whatsapp: string; address: string }

export default function ContactSettingsPage() {
  const me = useMe();
  const toast = useToast();
  const [v, setV] = useState<Contact | null>(null);
  const [error, setError] = useState('');
  const [loadErr, setLoadErr] = useState('');
  const [saving, setSaving] = useState(false);
  const readOnly = me?.role === 'AUTHOR';

  useEffect(() => { api<Contact>('admin/settings/contact').then(setV).catch((e) => setLoadErr(e.message)); }, []);
  if (loadErr) return <ErrorState code="500" title="Could not load settings" description={loadErr} />;
  if (!v) return <LinesSkeleton rows={8} />;

  const set = (k: keyof Contact, val: string) => setV((s) => ({ ...s!, [k]: val }));
  const save = async () => {
    setError('');
    setSaving(true);
    try { setV(await api<Contact>('admin/settings/contact', { method: 'PUT', json: v })); toast('Contact details saved'); }
    catch (e: any) { setError(e.message); } finally { setSaving(false); }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader title="Contact details" description="Shown in the floating contact button at the bottom-left of every page of the website. Anything left empty is not shown."
        actions={!readOnly && <Button className="btn-accent" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save details'}</Button>} />
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        {readOnly && <Alert tone="info">Only Editors and Admins can change these details.</Alert>}
        <Card className="space-y-5 p-5">
          <FieldWrap label="Email address" htmlFor="c-email" help="Opens the visitor's email app. Not filled in yet: no public address was found on the old website.">
            <Input id="c-email" type="email" value={v.email} placeholder="info@wacren.net" disabled={readOnly} onChange={(e) => set('email', e.target.value)} />
          </FieldWrap>
          <FieldWrap label="Telephone" htmlFor="c-phone" help="Include the country code, e.g. +233 302942873.">
            <Input id="c-phone" type="tel" value={v.phone} placeholder="+233 …" disabled={readOnly} onChange={(e) => set('phone', e.target.value)} />
          </FieldWrap>
          <FieldWrap label="WhatsApp number" htmlFor="c-wa" help="Include the country code. Opens a WhatsApp chat with this number.">
            <Input id="c-wa" type="tel" value={v.whatsapp} placeholder="+233 …" disabled={readOnly} onChange={(e) => set('whatsapp', e.target.value)} />
          </FieldWrap>
          <FieldWrap label="Postal address" htmlFor="c-addr" help="Opens the address in a map.">
            <Textarea id="c-addr" rows={3} value={v.address} disabled={readOnly} onChange={(e) => set('address', e.target.value)} />
          </FieldWrap>
        </Card>
      </div>
    </div>
  );
}
