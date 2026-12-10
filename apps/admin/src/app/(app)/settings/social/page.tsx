'use client';

import { useEffect, useState } from 'react';
import { Button, ErrorState, Input, LinesSkeleton, useToast } from 'steadymeet-ui';
import { api } from '@/lib/api';
import { useMe } from '@/components/Providers';
import { Alert, Card, FieldWrap, PageHeader } from '@/components/ui';

const NETWORKS = [
  { key: 'facebook', label: 'Facebook', placeholder: 'https://www.facebook.com/…' },
  { key: 'x', label: 'X (Twitter)', placeholder: 'https://x.com/…' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://www.linkedin.com/company/…' },
  { key: 'bluesky', label: 'Bluesky', placeholder: 'https://bsky.app/profile/…' },
  { key: 'mastodon', label: 'Mastodon', placeholder: 'https://mastodon.social/@…' },
  { key: 'photos', label: 'Photos site', placeholder: 'https://photos.wacren.net/' },
  { key: 'video', label: 'Video site', placeholder: 'https://video.wacren.net/' },
] as const;
type Social = Record<(typeof NETWORKS)[number]['key'], string>;

export default function SocialSettingsPage() {
  const me = useMe();
  const toast = useToast();
  const [v, setV] = useState<Social | null>(null);
  const [error, setError] = useState('');
  const [loadErr, setLoadErr] = useState('');
  const [saving, setSaving] = useState(false);
  const readOnly = me?.role === 'AUTHOR';

  useEffect(() => { api<Social>('admin/settings/social').then(setV).catch((e) => setLoadErr(e.message)); }, []);
  if (loadErr) return <ErrorState code="500" title="Could not load settings" description={loadErr} />;
  if (!v) return <LinesSkeleton rows={8} />;

  const save = async () => {
    setError('');
    for (const n of NETWORKS) {
      const t = v[n.key].trim();
      if (t && !/^https?:\/\/\S+$/i.test(t)) { setError(`${n.label}: enter a full link starting with https:// (or leave it empty).`); return; }
    }
    setSaving(true);
    try { setV(await api<Social>('admin/settings/social', { method: 'PUT', json: v })); toast('Social links saved'); }
    catch (e: any) { setError(e.message); } finally { setSaving(false); }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader title="Social links" description="The icons in the top bar of the website. A network with an empty link is not shown."
        actions={!readOnly && <Button className="btn-accent" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save links'}</Button>} />
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        {readOnly && <Alert tone="info">Only Editors and Admins can change these links.</Alert>}
        <Card className="space-y-5 p-5">
          {NETWORKS.map((n) => (
            <FieldWrap key={n.key} label={n.label} htmlFor={`soc-${n.key}`}>
              <Input id={`soc-${n.key}`} type="url" value={v[n.key]} placeholder={n.placeholder} disabled={readOnly} onChange={(e) => setV((s) => ({ ...s!, [n.key]: e.target.value }))} />
            </FieldWrap>
          ))}
        </Card>
      </div>
    </div>
  );
}
