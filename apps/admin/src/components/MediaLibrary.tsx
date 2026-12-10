'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Input, Pagination, Select, useToast, cn } from 'steadymeet-ui';
import { api, qs, type Page } from '@/lib/api';
import { fmtBytes, fmtDateTime } from '@/lib/format';
import { useMe } from './Providers';
import { Alert, ConfirmDialog, Icon, Modal } from './ui';

export interface MediaItem { id: string; url: string; key: string; mime: string; size: number; alt?: string | null; createdAt: string; legacyUrl?: string | null }

const cache = new Map<string, Promise<MediaItem | null>>();
export function getMedia(id: string) {
  if (!cache.has(id)) cache.set(id, api<MediaItem>(`admin/media/${id}`).catch(() => null));
  return cache.get(id)!;
}
export const isImage = (m: { mime: string }) => m.mime.startsWith('image/');

function Thumb({ m, className }: { m: MediaItem; className?: string }) {
  if (isImage(m)) return <img src={m.url} alt={m.alt ?? ''} loading="lazy" className={cn('h-full w-full object-cover', className)} />;
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-inset text-muted">
      <Icon name="FileText" className="h-8 w-8" />
      <span className="text-xs font-semibold uppercase">{m.key.split('.').pop()}</span>
    </div>
  );
}
export { Thumb };

const TYPE_OPTIONS = [
  { value: 'all', label: 'All files' },
  { value: 'image', label: 'Images' },
  { value: 'application', label: 'Documents' },
];

export function MediaLibrary({ onPick, imagesOnly }: { onPick?: (m: MediaItem) => void; imagesOnly?: boolean }) {
  const toast = useToast();
  const me = useMe();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [meta, setMeta] = useState<Page['meta']>({ page: 1, limit: 24, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [type, setType] = useState(imagesOnly ? 'image' : 'all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(0);
  const [active, setActive] = useState<MediaItem | null>(null);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => { const t = setTimeout(() => { setDebouncedQ(q); setPage(1); }, 300); return () => clearTimeout(t); }, [q]);
  useEffect(() => { setPage(1); }, [type]);

  useEffect(() => {
    let live = true;
    setLoading(true);
    api<Page<MediaItem>>(`admin/media${qs({ limit: 24, page, q: debouncedQ, mime: type === 'all' ? '' : type })}`)
      .then((r) => { if (live) { setItems(r.data); setMeta(r.meta); setError(''); } })
      .catch((e) => live && setError(e.message))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [page, debouncedQ, type, reload]);

  const upload = useCallback(async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    setUploading(list.length);
    let ok = 0;
    for (const f of list) {
      const fd = new FormData();
      fd.append('file', f);
      try { await api('admin/media', { method: 'POST', body: fd }); ok++; }
      catch (e: any) { toast(`${f.name}: ${e.message}`); }
      setUploading((n) => n - 1);
    }
    if (ok) { toast(`${ok} file${ok > 1 ? 's' : ''} uploaded`); setPage(1); setReload((n) => n + 1); }
  }, [toast]);

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
      className={cn('rounded-xl', drag && 'outline-2 outline-dashed outline-brand')}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="w-full sm:w-64"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search files…" aria-label="Search files" /></div>
        {!imagesOnly && <Select value={type} onChange={setType} options={TYPE_OPTIONS} aria-label="File type" triggerClassName="w-40" />}
        <span className="text-sm text-muted">{meta.total} files</span>
        <div className="ml-auto">
          <input ref={input} type="file" multiple hidden onChange={(e) => { if (e.target.files) upload(e.target.files); e.target.value = ''; }} />
          <Button onClick={() => input.current?.click()} disabled={uploading > 0}>
            <Icon name="Upload" className="mr-1.5" />{uploading > 0 ? `Uploading ${uploading}…` : 'Upload'}
          </Button>
        </div>
      </div>
      {error && <Alert>{error}</Alert>}
      {loading && !items.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">{Array.from({ length: 12 }, (_, i) => <div key={i} className="aspect-square animate-pulse rounded-lg bg-inset" />)}</div>
      ) : !items.length ? (
        <div className="rounded-xl border border-dashed border-line py-16 text-center text-sm text-muted">No files yet. Upload or drop files here.</div>
      ) : (
        <ul className={cn('grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6', loading && 'opacity-60')}>
          {items.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => (onPick ? onPick(m) : setActive(m))}
                className="group block w-full overflow-hidden rounded-lg border border-line bg-panel text-left transition hover:border-brand focus-visible:outline-2 focus-visible:outline-brand"
              >
                <div className="aspect-square overflow-hidden"><Thumb m={m} /></div>
                <div className="truncate px-2 py-1.5 text-xs text-muted">{m.alt || m.key.split('/').pop()}</div>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} totalPages={meta.totalPages} onPageChange={setPage} className="mt-5" />

      {!onPick && (
        <MediaDetail
          item={active}
          canDelete={me?.role !== 'AUTHOR'}
          onClose={() => setActive(null)}
          onChanged={() => { setActive(null); setReload((n) => n + 1); }}
        />
      )}
    </div>
  );
}

function MediaDetail({ item, canDelete, onClose, onChanged }: { item: MediaItem | null; canDelete: boolean; onClose: () => void; onChanged: () => void }) {
  const toast = useToast();
  const [alt, setAlt] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => { setAlt(item?.alt ?? ''); }, [item]);

  const save = async () => {
    if (!item) return;
    setBusy(true);
    try { await api(`admin/media/${item.id}`, { method: 'PATCH', json: { alt } }); cache.delete(item.id); toast('Saved'); onChanged(); }
    catch (e: any) { toast(e.message); } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!item) return;
    setBusy(true);
    try { await api(`admin/media/${item.id}`, { method: 'DELETE' }); cache.delete(item.id); toast('File deleted'); setConfirm(false); onChanged(); }
    catch (e: any) { toast(e.message); setConfirm(false); } finally { setBusy(false); }
  };
  return (
    <>
      <Modal open={!!item} onClose={onClose} title="File details" wide footer={<>
        {canDelete && <Button variant="danger" onClick={() => setConfirm(true)} disabled={busy}>Delete</Button>}
        <Button variant="secondary" onClick={onClose}>Close</Button>
        <Button className="btn-accent" onClick={save} disabled={busy}>Save</Button>
      </>}>
        {item && (
          <div className="grid gap-5 md:grid-cols-2">
            <div className="aspect-square overflow-hidden rounded-lg border border-line">{isImage(item) ? <img src={item.url} alt={item.alt ?? ''} className="h-full w-full object-contain bg-inset" /> : <Thumb m={item} />}</div>
            <div className="space-y-3 text-sm">
              <div>
                <label htmlFor="alt" className="mb-1 block font-medium">Alt text / description</label>
                <Input id="alt" value={alt} onChange={(e) => setAlt(e.target.value)} />
              </div>
              <div>
                <span className="mb-1 block font-medium">URL</span>
                <div className="flex gap-2">
                  <Input readOnly value={item.url} onFocus={(e) => e.currentTarget.select()} />
                  <Button variant="secondary" onClick={() => { navigator.clipboard?.writeText(item.url); toast('URL copied'); }}>Copy</Button>
                </div>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-muted">
                <dt>Type</dt><dd>{item.mime}</dd>
                <dt>Size</dt><dd>{fmtBytes(item.size)}</dd>
                <dt>Uploaded</dt><dd>{fmtDateTime(item.createdAt)}</dd>
                {item.legacyUrl && (<><dt>Original</dt><dd className="break-all">{item.legacyUrl}</dd></>)}
              </dl>
            </div>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={confirm} title="Delete file?" message="The file is removed from storage. Pages that still reference it will show a broken image." busy={busy} onConfirm={remove} onClose={() => setConfirm(false)} />
    </>
  );
}
