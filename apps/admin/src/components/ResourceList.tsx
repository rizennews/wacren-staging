'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Button, ErrorState, Input, Pagination, Select, Table, TableSkeleton, useToast } from 'steadymeet-ui';
import type { TableColumn } from 'steadymeet-ui';
import { api, qs, type Page } from '@/lib/api';
import { fmtDate } from '@/lib/format';
import { LOCALES, RESOURCE_MAP, STATUS_OPTIONS, type ColumnDef, type LocaleKey } from '@/lib/resources';
import { useLocale, useMe } from './Providers';
import { Card, ConfirmDialog, Icon, PageHeader, Pill, StatusBadge } from './ui';

const ALL = 'all';

function Cell({ col, row, first, href }: { col: ColumnDef; row: any; first: boolean; href: string }) {
  const v = row[col.key];
  let content: React.ReactNode;
  switch (col.kind) {
    case 'status': content = <StatusBadge value={v} />; break;
    case 'locale': content = <Pill>{v}</Pill>; break;
    case 'date': content = <span className="whitespace-nowrap text-muted">{fmtDate(v)}</span>; break;
    case 'bool': content = <Pill tone={v ? 'ok' : 'muted'}>{v ? 'Yes' : 'No'}</Pill>; break;
    case 'mono': content = <code className="text-xs text-muted">{v ?? '—'}</code>; break;
    case 'i18n': content = v?.en ?? '—'; break;
    default: content = v === null || v === undefined || v === '' ? <span className="text-muted">—</span> : String(v);
  }
  if (first) return <Link href={href} className="line-clamp-2 max-w-md font-medium hover:underline">{content}</Link>;
  return <>{content}</>;
}

export function ResourceList({ resource }: { resource: string }) {
  const def = RESOURCE_MAP[resource];
  const toast = useToast();
  const me = useMe();
  const { locale: globalLocale } = useLocale();

  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [dq, setDq] = useState('');
  const [status, setStatus] = useState(ALL);
  const [locale, setLocale] = useState<string>(globalLocale);
  const [extra, setExtra] = useState<Record<string, string>>({});
  const [data, setData] = useState<Page | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const [del, setDel] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => { setLocale(globalLocale); setPage(1); }, [globalLocale]);
  useEffect(() => { const t = setTimeout(() => { setDq(q); setPage(1); }, 300); return () => clearTimeout(t); }, [q]);
  // switching section resets filters
  useEffect(() => { setPage(1); setQ(''); setDq(''); setStatus(ALL); setExtra({}); setData(null); }, [resource]);

  useEffect(() => {
    if (!def) return;
    let live = true;
    setLoading(true);
    const params = { limit: 20, page, q: def.search ? dq : '', status: status === ALL ? '' : status, locale: def.translated && locale !== ALL ? locale : '', ...extra };
    api<any>(`admin/${resource}${def.array ? '' : qs(params)}`)
      .then((r) => {
        if (!live) return;
        if (Array.isArray(r)) setData({ data: r, meta: { page: 1, limit: r.length, total: r.length, totalPages: 1 } });
        else setData(r);
        setError(null);
      })
      .catch((e) => live && setError(e))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [def, resource, page, dq, status, locale, extra, reload]);

  const columns: TableColumn<any>[] = useMemo(() => {
    if (!def) return [];
    const cols: TableColumn<any>[] = def.columns.map((c, i) => ({
      key: c.key, header: c.label,
      render: (row) => <Cell col={c} row={row} first={i === 0} href={`/${resource}/${row.id}`} />,
    }));
    cols.push({
      key: '_actions', header: '', className: 'w-24 text-right',
      render: (row) => (
        <div className="flex justify-end gap-1">
          <Link href={`/${resource}/${row.id}`} aria-label="Edit" title="Edit" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-hover hover:text-ink"><Icon name="Pencil" /></Link>
          {!def.noDelete && me?.role !== 'AUTHOR' && (
            <Button variant="ghost" size="icon" aria-label="Delete" title="Delete" onClick={() => setDel(row)}><Icon name="Trash2" /></Button>
          )}
        </div>
      ),
    });
    return cols;
  }, [def, resource, me]);

  if (!def) return <ErrorState code="404" title="Unknown section" description="This section does not exist." />;
  if (def.adminOnly && me && me.role !== 'ADMIN') return <ErrorState code="403" title="Admins only" description="You do not have access to this section." />;

  const confirmDelete = async () => {
    if (!del) return;
    setBusy(true);
    try { await api(`admin/${resource}/${del.id}`, { method: 'DELETE' }); toast(`${def.singular} deleted`); setDel(null); setReload((n) => n + 1); }
    catch (e: any) { toast(e.message); setDel(null); }
    finally { setBusy(false); }
  };

  const localeOptions = [{ value: ALL, label: 'All languages' }, ...LOCALES.map((l) => ({ value: l.key, label: l.name }))];

  return (
    <div>
      <PageHeader
        title={def.label}
        description={def.description}
        actions={<>
          {def.actions?.map((a) => <Link key={a.href} href={a.href} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-medium hover:bg-hover"><Icon name={a.icon} />{a.label}</Link>)}
          {def.csvExport && <a href={`/api/proxy/${def.csvExport}`} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-medium hover:bg-hover"><Icon name="Download" />Export CSV</a>}
          {!def.noCreate && <Link href={`/${resource}/new`} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3 text-sm font-medium text-white hover:bg-brand-dark"><Icon name="Plus" />New {def.singular}</Link>}
        </>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {def.search && <div className="w-full sm:w-72"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${def.label.toLowerCase()}…`} aria-label="Search" /></div>}
        {def.translated && <Select value={locale} onChange={(v) => { setLocale(v); setPage(1); }} options={localeOptions} aria-label="Language filter" triggerClassName="w-44" />}
        {def.hasStatus && <Select value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[{ value: ALL, label: 'All statuses' }, ...STATUS_OPTIONS]} aria-label="Status filter" triggerClassName="w-40" />}
        {def.filters?.map((f) => (
          <Select key={f.key} value={extra[f.key] ?? ALL} aria-label={f.label} triggerClassName="w-44"
            onChange={(v) => { setExtra((s) => { const n = { ...s }; if (v === ALL) delete n[f.key]; else n[f.key] = v; return n; }); setPage(1); }}
            options={[{ value: ALL, label: `All (${f.label.toLowerCase()})` }, ...f.options]} />
        ))}
        {data && <span className="ml-auto text-sm text-muted">{data.meta.total} {data.meta.total === 1 ? def.singular : def.label.toLowerCase()}</span>}
      </div>

      {error ? (
        <ErrorState code="500" title="Could not load" description={error.message} actions={<Button variant="secondary" onClick={() => setReload((n) => n + 1)}>Try again</Button>} />
      ) : !data ? (
        <Card><TableSkeleton columns={def.columns.length + 1} rows={8} /></Card>
      ) : (
        <Card className={loading ? 'opacity-70 transition-opacity' : 'transition-opacity'}>
          <Table
            columns={columns}
            rows={data.data}
            rowKey={(r) => r.id}
            emptyState={<div className="py-12 text-center text-sm text-muted">{dq || status !== ALL || Object.keys(extra).length ? 'Nothing matches these filters.' : `No ${def.label.toLowerCase()} yet.`}</div>}
          />
        </Card>
      )}
      {data && <Pagination page={page} totalPages={data.meta.totalPages} onPageChange={setPage} className="mt-5" />}

      <ConfirmDialog
        open={!!del}
        title={`Delete ${def.singular}?`}
        message={<>“{del?.[def.titleField] ?? del?.name ?? del?.email}” will be permanently removed.</>}
        busy={busy} onConfirm={confirmDelete} onClose={() => setDel(null)}
      />
    </div>
  );
}
