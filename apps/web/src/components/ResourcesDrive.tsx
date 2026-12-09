'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  Download,
  ExternalLink,
  FileText,
  Folder,
  LayoutGrid,
  List,
  Search,
} from 'lucide-react';
import { cx } from './ui';

export const RESOURCE_FOLDERS = [
  'All',
  'Annual Reports',
  'Brand Guide',
  'Community Documents',
  'Procurement',
  'Publications',
  'Speeches',
] as const;

export type ResourceFolder = (typeof RESOURCE_FOLDERS)[number];

export interface ResourceItem {
  id: string;
  title: string;
  category: string;
  year: string;
  fileType?: string;
  href: string;
  external?: boolean;
}

export function ResourcesDrive({ items, initialFolder }: { items: ResourceItem[]; initialFolder?: string }) {
  const [folder, setFolder] = useState<string>(
    initialFolder && (RESOURCE_FOLDERS as readonly string[]).includes(initialFolder) ? initialFolder : 'All',
  );
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'list' | 'grid'>('list');

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    map.set('All', items.length);
    for (const f of RESOURCE_FOLDERS) {
      if (f === 'All') continue;
      map.set(
        f,
        items.filter((i) => i.category.toLowerCase() === f.toLowerCase()).length,
      );
    }
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (
        folder !== 'All' &&
        item.category.toLowerCase() !== folder.toLowerCase()
      ) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.category} ${item.year}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, folder, query]);

  return (
    <div className="grid gap-8 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-10">
      {/* Left Google Drive Folder Sidebar */}
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <h2 className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-muted">
          Folders
        </h2>
        <nav aria-label="Resource folders" className="space-y-1">
          {RESOURCE_FOLDERS.map((f) => {
            const active = folder === f;
            const count = counts.get(f) ?? 0;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFolder(f)}
                className={cx(
                  'flex w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm transition',
                  active
                    ? 'bg-navy font-semibold text-white'
                    : 'font-medium text-muted hover:bg-ice hover:text-navy',
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Folder
                    aria-hidden
                    className={cx(
                      'h-4 w-4 shrink-0',
                      active ? 'text-sky' : 'text-brand',
                    )}
                  />
                  <span className="truncate">{f}</span>
                </span>
                <span
                  className={cx(
                    'font-mono text-xs',
                    active ? 'text-white/75' : 'text-muted',
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Right Drive Area */}
      <div className="min-w-0">
        {/* Toolbar */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-sm">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search in ${folder}...`}
              className="w-full rounded-xl border border-line bg-white py-2 pl-10 pr-4 text-sm text-navy placeholder:text-muted/70 focus:border-brand focus:outline-none dark:bg-[#0f1d2b] dark:text-white"
            />
          </div>

          <div className="inline-flex self-start rounded-lg border border-line bg-white p-0.5 sm:self-auto dark:bg-[#0f1d2b]">
            <button
              type="button"
              onClick={() => setView('list')}
              aria-label="List view"
              className={cx(
                'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition',
                view === 'list'
                  ? 'bg-navy text-white'
                  : 'text-muted hover:text-navy',
              )}
            >
              <List aria-hidden className="h-3.5 w-3.5" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-label="Grid view"
              className={cx(
                'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition',
                view === 'grid'
                  ? 'bg-navy text-white'
                  : 'text-muted hover:text-navy',
              )}
            >
              <LayoutGrid aria-hidden className="h-3.5 w-3.5" />
              <span>Grid</span>
            </button>
          </div>
        </div>

        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-line py-14 text-center">
            <p className="text-sm text-muted">No documents found in {folder}.</p>
          </div>
        ) : view === 'list' ? (
          <div className="overflow-hidden rounded-2xl border border-line bg-white dark:bg-[#0f1d2b]">
            <div className="hidden border-b border-line bg-ice/70 px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted sm:grid sm:grid-cols-[minmax(0,1fr)_11rem_4.5rem_5rem] sm:gap-4 dark:bg-white/5">
              <span>Name</span>
              <span>Category</span>
              <span>Year</span>
              <span className="text-right">File</span>
            </div>
            <div className="divide-y divide-line">
              {filtered.map((item) => {
                const actionIcon = item.external ? (
                  <ExternalLink aria-hidden className="h-4 w-4" />
                ) : (
                  <Download aria-hidden className="h-4 w-4" />
                );
                const rowContent = (
                  <>
                    <div className="flex min-w-0 items-center gap-3">
                      <FileText
                        aria-hidden
                        className="h-4 w-4 shrink-0 text-brand"
                      />
                      <span className="truncate text-sm font-semibold text-navy group-hover:text-brand-text">
                        {item.title}
                      </span>
                    </div>
                    <span className="text-xs text-muted">{item.category}</span>
                    <span className="font-mono text-xs text-muted">
                      {item.year}
                    </span>
                    <span className="flex items-center justify-end gap-1.5 font-mono text-xs font-semibold text-brand-text">
                      <span>{item.fileType ?? 'PDF'}</span>
                      {actionIcon}
                    </span>
                  </>
                );

                return item.external ? (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group grid items-center gap-2 px-5 py-3.5 transition hover:bg-sky/25 sm:grid-cols-[minmax(0,1fr)_11rem_4.5rem_5rem] sm:gap-4"
                  >
                    {rowContent}
                  </a>
                ) : (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="group grid items-center gap-2 px-5 py-3.5 transition hover:bg-sky/25 sm:grid-cols-[minmax(0,1fr)_11rem_4.5rem_5rem] sm:gap-4"
                  >
                    {rowContent}
                  </Link>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const cardInner = (
                <>
                  <div className="flex h-28 items-center justify-between rounded-xl bg-ice px-5 dark:bg-white/5">
                    <FileText aria-hidden className="h-8 w-8 text-brand" />
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-navy shadow-sm">
                      {item.fileType ?? 'PDF'}
                    </span>
                  </div>
                  <h3 className="mt-4 line-clamp-2 text-sm font-bold leading-snug text-navy group-hover:text-brand-text">
                    {item.title}
                  </h3>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted">
                    <span>{item.category}</span>
                    <span className="font-mono">{item.year}</span>
                  </div>
                </>
              );

              return item.external ? (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block rounded-2xl border border-line/80 bg-white p-4 transition hover:border-brand/40 dark:bg-[#0f1d2b]"
                >
                  {cardInner}
                </a>
              ) : (
                <Link
                  key={item.id}
                  href={item.href}
                  className="group block rounded-2xl border border-line/80 bg-white p-4 transition hover:border-brand/40 dark:bg-[#0f1d2b]"
                >
                  {cardInner}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
