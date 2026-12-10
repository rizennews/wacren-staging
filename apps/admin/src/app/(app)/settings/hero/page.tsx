'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button, ErrorState, Input, LinesSkeleton, Switch, useToast } from 'steadymeet-ui';
import { api } from '@/lib/api';
import { SelectField } from '@/components/FieldRenderer';
import { useMe } from '@/components/Providers';
import { Alert, Card, FieldWrap, Icon, PageHeader } from '@/components/ui';

interface Hero { autoplay: boolean; intervalSeconds: number; transition: 'fade' | 'slide'; height: 'compact' | 'standard' | 'tall'; overlay: 'soft' | 'medium' | 'strong'; showArrows: boolean; showDots: boolean }
const DEFAULTS: Hero = { autoplay: true, intervalSeconds: 7, transition: 'fade', height: 'standard', overlay: 'medium', showArrows: false, showDots: false };

export default function HeroSettingsPage() {
  const me = useMe();
  const toast = useToast();
  const [v, setV] = useState<Hero | null>(null);
  const [error, setError] = useState('');
  const [loadErr, setLoadErr] = useState('');
  const [saving, setSaving] = useState(false);
  const readOnly = me?.role === 'AUTHOR';

  useEffect(() => { api<Hero>('admin/settings/hero').then(setV).catch((e) => setLoadErr(e.message)); }, []);
  if (loadErr) return <ErrorState code="500" title="Could not load settings" description={loadErr} />;
  if (!v) return <LinesSkeleton rows={8} />;

  const set = <K extends keyof Hero>(k: K, val: Hero[K]) => setV((s) => ({ ...s!, [k]: val }));
  const save = async () => {
    setError('');
    const n = Number(v.intervalSeconds);
    if (!Number.isFinite(n) || n < 3 || n > 30) { setError('Seconds per slide must be a number between 3 and 30.'); return; }
    setSaving(true);
    try { setV(await api<Hero>('admin/settings/hero', { method: 'PUT', json: { ...v, intervalSeconds: n } })); toast('Carousel settings saved'); }
    catch (e: any) { setError(e.message); } finally { setSaving(false); }
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-3"><Link href="/hero-slides" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="ChevronLeft" />Hero slides</Link></div>
      <PageHeader title="Carousel settings" description="How the home page banner behaves and looks. Changes go live on the website within a few seconds."
        actions={!readOnly && <>
          <Button variant="secondary" onClick={() => setV(DEFAULTS)}>Reset to defaults</Button>
          <Button className="btn-accent" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</Button>
        </>} />
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        {readOnly && <Alert tone="info">Only Editors and Admins can change these settings.</Alert>}
        <Card className="space-y-6 p-5">
          <h2 className="font-semibold">Movement</h2>
          <Switch checked={v.autoplay} onChange={(c) => set('autoplay', c)} label="Move to the next slide automatically" disabled={readOnly}
            description="When off, visitors change slides with the arrows, dots or by swiping. Visitors who prefer reduced motion never get automatic movement." />
          <FieldWrap label="Seconds per slide" htmlFor="interval" help="Between 3 and 30. Slides pause while a visitor hovers over them or uses the pause button.">
            <Input id="interval" type="number" min={3} max={30} value={v.intervalSeconds} onChange={(e) => set('intervalSeconds', e.target.value as unknown as number)} disabled={readOnly || !v.autoplay} className="max-w-32" />
          </FieldWrap>
          <FieldWrap label="Transition" htmlFor="transition">
            <SelectField id="transition" value={v.transition} onChange={(x) => set('transition', x as Hero['transition'])} disabled={readOnly}
              options={[{ value: 'fade', label: 'Fade (cross-fade between photos)' }, { value: 'slide', label: 'Slide (photos move sideways)' }]} />
          </FieldWrap>
        </Card>
        <Card className="space-y-6 p-5">
          <h2 className="font-semibold">Appearance</h2>
          <FieldWrap label="Banner height" htmlFor="height">
            <SelectField id="height" value={v.height} onChange={(x) => set('height', x as Hero['height'])} disabled={readOnly}
              options={[{ value: 'compact', label: 'Compact' }, { value: 'standard', label: 'Standard' }, { value: 'tall', label: 'Tall (almost full screen)' }]} />
          </FieldWrap>
          <FieldWrap label="Darkening over the photo" htmlFor="overlay" help="Stronger darkening makes the headline easier to read on busy photos.">
            <SelectField id="overlay" value={v.overlay} onChange={(x) => set('overlay', x as Hero['overlay'])} disabled={readOnly}
              options={[{ value: 'soft', label: 'Soft' }, { value: 'medium', label: 'Medium' }, { value: 'strong', label: 'Strong' }]} />
          </FieldWrap>
          <Switch checked={v.showArrows} onChange={(c) => set('showArrows', c)} label="Show previous / next arrows" description="Buttons on the left and right of the banner. Off by default: visitors can still swipe or use the keyboard." disabled={readOnly} />
          <Switch checked={v.showDots} onChange={(c) => set('showDots', c)} label="Show slide indicator dots" description="A row of dots at the bottom showing which slide is on screen; each dot jumps to its slide." disabled={readOnly} />
        </Card>
      </div>
    </div>
  );
}
