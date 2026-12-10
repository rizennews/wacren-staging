'use client';

import { useEffect, useState } from 'react';
import { Button, ErrorState, Input, LinesSkeleton, Switch, useToast } from 'steadymeet-ui';
import { api } from '@/lib/api';
import { useMe } from '@/components/Providers';
import { Alert, Card, FieldWrap, PageHeader } from '@/components/ui';

interface Item { value: number | string; suffix: string; label: { en: string; fr: string; pt: string } }
interface Stats { enabled: boolean; items: Item[] }
const BLANK: Item = { value: 0, suffix: '', label: { en: '', fr: '', pt: '' } };

export default function StatsSettingsPage() {
  const me = useMe();
  const toast = useToast();
  const [v, setV] = useState<Stats | null>(null);
  const [error, setError] = useState('');
  const [loadErr, setLoadErr] = useState('');
  const [saving, setSaving] = useState(false);
  const readOnly = me?.role === 'AUTHOR';

  useEffect(() => { api<Stats>('admin/settings/stats').then(setV).catch((e) => setLoadErr(e.message)); }, []);
  if (loadErr) return <ErrorState code="500" title="Could not load settings" description={loadErr} />;
  if (!v) return <LinesSkeleton rows={8} />;

  const setItem = (i: number, patch: Partial<Item>) => setV((s) => ({ ...s!, items: s!.items.map((it, j) => (j === i ? { ...it, ...patch } : it)) }));
  const setLabel = (i: number, l: 'en' | 'fr' | 'pt', t: string) => setItem(i, { label: { ...v.items[i].label, [l]: t } });
  const move = (i: number, d: number) => setV((s) => { const a = [...s!.items]; const j = i + d; if (j < 0 || j >= a.length) return s; [a[i], a[j]] = [a[j], a[i]]; return { ...s!, items: a }; });
  const save = async () => {
    setError('');
    for (const [i, it] of v.items.entries()) {
      if (it.value === '' || !Number.isFinite(Number(it.value)) || Number(it.value) < 0) { setError(`Number ${i + 1}: enter a value of 0 or more.`); return; }
      if (!it.label.en.trim()) { setError(`Number ${i + 1}: the English label is required.`); return; }
    }
    setSaving(true);
    try { setV(await api<Stats>('admin/settings/stats', { method: 'PUT', json: { ...v, items: v.items.map((it) => ({ ...it, value: Number(it.value) })) } })); toast('Impact numbers saved'); }
    catch (e: any) { setError(e.message); } finally { setSaving(false); }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader title="Impact numbers" description="The animated counters on the home page (up to 6). If a French or Portuguese label is empty, the English one is shown instead."
        actions={!readOnly && <Button className="btn-accent" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save numbers'}</Button>} />
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        {readOnly && <Alert tone="info">Only Editors and Admins can change these numbers.</Alert>}
        <Card className="p-5"><Switch checked={v.enabled} onChange={(c) => setV({ ...v, enabled: c })} label="Show the numbers on the home page" disabled={readOnly} /></Card>
        {v.items.map((it, i) => (
          <Card key={i} className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">Number {i + 1}</h2>
              {!readOnly && <div className="flex gap-2">
                <Button variant="secondary" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move number ${i + 1} up`}>↑</Button>
                <Button variant="secondary" onClick={() => move(i, 1)} disabled={i === v.items.length - 1} aria-label={`Move number ${i + 1} down`}>↓</Button>
                <Button variant="secondary" onClick={() => setV({ ...v, items: v.items.filter((_, j) => j !== i) })}>Remove</Button>
              </div>}
            </div>
            <div className="grid gap-4 sm:grid-cols-[8rem_6rem_1fr]">
              <FieldWrap label="Number" htmlFor={`s-v-${i}`}><Input id={`s-v-${i}`} type="number" min={0} value={it.value} disabled={readOnly} onChange={(e) => setItem(i, { value: e.target.value })} /></FieldWrap>
              <FieldWrap label="After it" htmlFor={`s-s-${i}`} help="e.g. + or %"><Input id={`s-s-${i}`} maxLength={4} value={it.suffix} disabled={readOnly} onChange={(e) => setItem(i, { suffix: e.target.value })} /></FieldWrap>
              <FieldWrap label="Label (English)" required htmlFor={`s-en-${i}`}><Input id={`s-en-${i}`} maxLength={60} value={it.label.en} disabled={readOnly} onChange={(e) => setLabel(i, 'en', e.target.value)} /></FieldWrap>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FieldWrap label="Label (Français)" htmlFor={`s-fr-${i}`}><Input id={`s-fr-${i}`} maxLength={60} value={it.label.fr} disabled={readOnly} onChange={(e) => setLabel(i, 'fr', e.target.value)} /></FieldWrap>
              <FieldWrap label="Label (Português)" htmlFor={`s-pt-${i}`}><Input id={`s-pt-${i}`} maxLength={60} value={it.label.pt} disabled={readOnly} onChange={(e) => setLabel(i, 'pt', e.target.value)} /></FieldWrap>
            </div>
          </Card>
        ))}
        {!readOnly && v.items.length < 6 && <Button variant="secondary" onClick={() => setV({ ...v, items: [...v.items, { ...BLANK, label: { ...BLANK.label } }] })}>+ Add a number</Button>}
      </div>
    </div>
  );
}
