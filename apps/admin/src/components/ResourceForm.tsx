'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Button, ErrorState, LinesSkeleton, useToast, cn } from 'steadymeet-ui';
import { api, ApiError } from '@/lib/api';
import { fmtDateTime, fromLocalInput, toLocalInput } from '@/lib/format';
import { LOCALES, RESOURCE_MAP, type FieldDef, type ResourceDef } from '@/lib/resources';
import { clearOptionCache, FieldRenderer, SelectField } from './FieldRenderer';
import { useLocale, useMe } from './Providers';
import { Alert, Card, ConfirmDialog, FieldWrap, Icon, PageHeader, StatusBadge } from './ui';

type Values = Record<string, any>;
const isEmpty = (v: any) => v === undefined || v === null || (typeof v === 'string' && !v.trim());

function fromRow(def: ResourceDef, row: any): Values {
  const v: Values = {};
  for (const f of def.fields) {
    const raw = row?.[f.name];
    switch (f.type) {
      case 'datetime': v[f.name] = toLocalInput(raw); break;
      case 'tags': v[f.name] = (raw ?? []).map((t: any) => ({ name: t.name, slug: t.slug })); break;
      case 'boolean': v[f.name] = raw ?? f.default ?? false; break;
      case 'pagebody': v[f.name] = typeof raw === 'string' ? raw : raw?.content ?? ''; break;
      case 'i18n': v[f.name] = { en: '', fr: '', pt: '', ...(raw ?? {}) }; break;
      case 'number': v[f.name] = raw ?? f.default ?? ''; break;
      case 'password': v[f.name] = ''; break;
      default: v[f.name] = raw ?? f.default ?? '';
    }
  }
  return v;
}

function toPayload(def: ResourceDef, v: Values, creating: boolean, meta: { locale?: string; translationGroupId?: string }) {
  const out: Record<string, any> = {};
  for (const f of def.fields) {
    if (f.readOnly || (f.createOnly && !creating)) continue;
    let x = v[f.name];
    switch (f.type) {
      case 'password': if (!x) continue; break;
      case 'number': x = x === '' || x === null ? null : Number(x); break;
      case 'datetime': x = x ? fromLocalInput(x) : null; break;
      case 'richtext': x = x ?? ''; break;
      case 'pagebody': x = { format: 'html', content: x ?? '' }; break;
      case 'tags': x = (x ?? []).map((t: any) => (t.slug ? { name: t.name, slug: t.slug } : t.name)); break;
      case 'boolean': x = !!x; break;
      case 'i18n': break;
      default:
        if (f.name === 'slug' && !x) continue; // let the API generate it
        if (x === '') x = f.required ? '' : null;
    }
    out[f.name] = x;
  }
  if (def.translated) {
    if (creating) { out.locale = meta.locale; if (meta.translationGroupId) out.translationGroupId = meta.translationGroupId; }
  }
  return out;
}

export function ResourceForm({ resource, id }: { resource: string; id: string }) {
  const def = RESOURCE_MAP[resource];
  const router = useRouter();
  const search = useSearchParams();
  const toast = useToast();
  const me = useMe();
  const { locale: globalLocale } = useLocale();

  const isNew = id === 'new';
  const from = search.get('from');

  const [values, setValues] = useState<Values | null>(null);
  const [row, setRow] = useState<any>(null);
  const [meta, setMeta] = useState<{ locale?: string; translationGroupId?: string }>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [loadError, setLoadError] = useState<ApiError | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const load = useCallback(async () => {
    if (!def) return;
    setLoadError(null);
    try {
      if (!isNew) {
        const r = await api(`admin/${resource}/${id}`);
        setRow(r); setValues(fromRow(def, r)); setMeta({ locale: r.locale, translationGroupId: r.translationGroupId });
      } else if (from) {
        const src = await api(`admin/${resource}/${from}`);
        const v = fromRow(def, src);
        for (const k of ['slug', 'publishedAt']) if (k in v) v[k] = ''; // a page translation keeps the same path: (path, language) is what is unique
        if ('status' in v) v.status = 'DRAFT';
        setRow(null); setValues(v);
        setMeta({ locale: search.get('locale') ?? 'en', translationGroupId: search.get('group') ?? src.translationGroupId });
      } else {
        setRow(null); setValues(fromRow(def, {})); setMeta({ locale: globalLocale });
      }
    } catch (e) { setLoadError(e as ApiError); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource, id]);
  useEffect(() => { setValues(null); load(); }, [load]);

  if (!def) return <ErrorState code="404" title="Unknown section" description="This section does not exist." />;
  if (def.adminOnly && me && me.role !== 'ADMIN') return <ErrorState code="403" title="Admins only" description="You do not have access to this section." />;
  if (loadError) return <ErrorState code={loadError.status === 404 ? '404' : '500'} title={loadError.status === 404 ? 'Not found' : 'Could not load'} description={loadError.message} actions={<Link href={`/${resource}`} className="underline">Back to {def.label}</Link>} />;
  if (!values) return <LinesSkeleton rows={8} />;

  const set = (name: string, v: any) => { setValues((s) => ({ ...s!, [name]: v })); setErrors((e) => (e[name] ? { ...e, [name]: '' } : e)); };

  const validate = () => {
    const errs: Record<string, string> = {};
    for (const f of def.fields) {
      if (f.readOnly) continue;
      const v = values[f.name];
      if (f.required && f.type !== 'boolean' && (f.type === 'i18n' ? isEmpty(v?.en) : isEmpty(v))) errs[f.name] = f.type === 'i18n' ? 'English name is required' : 'Required';
    }
    if (def.hasStatus && 'publishedAt' in values && values.status === 'SCHEDULED' && isEmpty(values.publishedAt)) errs.publishedAt = 'Choose when this should go live';
    if (def.key === 'users' && isNew && isEmpty(values.password)) errs.password = 'Required';
    if (def.key === 'users' && values.password && values.password.length < 8) errs.password = 'At least 8 characters';
    setErrors(errs);
    return !Object.keys(errs).length;
  };

  const save = async () => {
    setFormError('');
    if (!validate()) { setFormError('Please fix the highlighted fields.'); return; }
    setSaving(true);
    try {
      const payload = toPayload(def, values, isNew, meta);
      if (isNew) {
        const created = await api(`admin/${resource}`, { method: 'POST', json: payload });
        clearOptionCache(resource);
        toast(`${cap(def.singular)} created`);
        router.replace(`/${resource}/${created.id}`);
      } else {
        const updated = await api(`admin/${resource}/${id}`, { method: 'PATCH', json: payload });
        clearOptionCache(resource);
        setRow((r: any) => ({ ...r, ...updated }));
        setValues(fromRow(def, updated));
        toast('Changes saved');
      }
    } catch (e: any) { setFormError(e.message); }
    finally { setSaving(false); }
  };

  const remove = async () => {
    setSaving(true);
    try { await api(`admin/${resource}/${id}`, { method: 'DELETE' }); clearOptionCache(resource); toast(`${cap(def.singular)} deleted`); router.replace(`/${resource}`); }
    catch (e: any) { setFormError(e.message); setConfirm(false); setSaving(false); }
  };

  const main = def.fields.filter((f) => !f.side);
  const side = def.fields.filter((f) => f.side);
  const title = isNew ? `New ${def.singular}` : String(values[def.titleField] || (row && row[def.titleField]) || def.singular);
  const canDelete = !isNew && !def.noDelete && me?.role !== 'AUTHOR';
  const translations: { id: string; locale: string; status: string }[] = row?.translations ?? [];
  const lockLocale = !isNew || !!from;

  const renderField = (f: FieldDef) => <FieldRenderer key={f.name} def={f} value={values[f.name]} onChange={(v) => set(f.name, v)} error={errors[f.name]} />;

  return (
    <div>
      <div className="mb-3"><Link href={`/${resource}`} className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="ChevronLeft" />{def.label}</Link></div>
      <PageHeader
        title={title}
        description={!isNew && row?.updatedAt ? `Last updated ${fmtDateTime(row.updatedAt)}` : def.description}
        actions={<>
          {def.hasStatus && row?.status && <StatusBadge value={row.status} />}
          {canDelete && <Button variant="secondary" onClick={() => setConfirm(true)}><Icon name="Trash2" className="mr-1.5" />Delete</Button>}
          <Button className="btn-accent" onClick={save} disabled={saving}>{saving ? 'Saving…' : isNew ? 'Create' : 'Save changes'}</Button>
        </>}
      />

      {def.translated && (
        <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-panel px-4 py-3">
          <span className="text-sm font-medium"><Icon name="Languages" className="mr-1.5 inline" />Language</span>
          {LOCALES.map((l) => {
            const t = translations.find((x) => x.locale === l.key);
            const current = meta.locale === l.key;
            const base = 'rounded-md px-2.5 py-1 text-sm font-medium transition';
            if (isNew || !row) return <span key={l.key} className={cn(base, current ? 'bg-brand text-white' : 'text-muted')}>{l.label}</span>;
            if (t) return <Link key={l.key} href={`/${resource}/${t.id}`} className={cn(base, current ? 'bg-brand text-white' : 'bg-inset hover:bg-hover-strong')}>{l.label}</Link>;
            return <Link key={l.key} href={`/${resource}/new?from=${id}&locale=${l.key}&group=${meta.translationGroupId}`} className={cn(base, 'border border-dashed border-line text-muted hover:text-ink')} title={`Create ${l.name} version`}>+ {l.label}</Link>;
          })}
          {from && <span className="text-sm text-muted">Translating into {LOCALES.find((l) => l.key === meta.locale)?.name}: content is copied from the original, edit it and save.</span>}
        </div>
      )}

      <div className="space-y-3">
        {formError && <Alert>{formError}</Alert>}
        {me?.role === 'AUTHOR' && def.hasStatus && <Alert tone="info">As an Author you can save drafts. An Editor publishes them.</Alert>}
      </div>

      <div className={cn('mt-4 grid gap-5', side.length || def.translated ? 'lg:grid-cols-[minmax(0,1fr)_20rem]' : 'max-w-3xl')}>
        <Card className="space-y-5 p-5">{main.map(renderField)}</Card>
        {(side.length > 0 || def.translated) && (
          <div className="space-y-5 lg:sticky lg:top-4 lg:self-start">
            <Card className="space-y-5 p-5">
              {def.translated && (
                <FieldWrap label="Language" htmlFor="locale">
                  <SelectField id="locale" value={meta.locale ?? 'en'} onChange={(v) => setMeta((m) => ({ ...m, locale: v }))} disabled={lockLocale} options={LOCALES.map((l) => ({ value: l.key, label: l.name }))} />
                </FieldWrap>
              )}
              {side.map(renderField)}
            </Card>
          </div>
        )}
      </div>

      <ConfirmDialog open={confirm} title={`Delete ${def.singular}?`} message="This cannot be undone." busy={saving} onConfirm={remove} onClose={() => setConfirm(false)} />
    </div>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
