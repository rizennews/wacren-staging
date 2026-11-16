'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Skeleton } from 'steadymeet-ui';
import { api } from '@/lib/api';
import { RESOURCES } from '@/lib/resources';
import { useMe } from './Providers';
import { Card, Icon, PageHeader } from './ui';

interface Stat { total: number; drafts?: number }

export function Dashboard() {
  const me = useMe();
  const items = RESOURCES.filter((r) => !r.adminOnly || me?.role === 'ADMIN').filter((r) => r.key !== 'users' || me?.role === 'ADMIN');
  const [stats, setStats] = useState<Record<string, Stat>>({});
  const [media, setMedia] = useState<number | null>(null);
  const [unhandled, setUnhandled] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    api<any>('admin/media?limit=1').then((r) => live && setMedia(r.meta.total)).catch(() => {});
    api<any>('admin/contact-messages?handled=false&limit=1').then((r) => live && setUnhandled(r.meta.total)).catch(() => {});
    for (const r of items) {
      if (r.array) {
        api<any[]>(`admin/${r.key}`).then((a) => live && setStats((s) => ({ ...s, [r.key]: { total: a.length } }))).catch(() => {});
        continue;
      }
      api<any>(`admin/${r.key}?limit=1`).then(async (t) => {
        const d = r.hasStatus ? await api<any>(`admin/${r.key}?limit=1&status=draft`).catch(() => null) : null;
        if (live) setStats((s) => ({ ...s, [r.key]: { total: t.meta.total, drafts: d?.meta.total } }));
      }).catch(() => {});
    }
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me?.role]);

  return (
    <div>
      <PageHeader title={`Welcome${me ? `, ${me.name.split(' ')[0]}` : ''}`} description="Manage everything that appears on the WACREN website." />

      {!!unhandled && (
        <Link href="/contact-messages" className="mb-6 flex items-center gap-3 rounded-xl border border-line bg-warning-bg px-4 py-3 text-warning-text hover:opacity-90">
          <Icon name="Inbox" /> <span className="text-sm font-medium">{unhandled} unhandled contact {unhandled === 1 ? 'message' : 'messages'}</span><Icon name="ArrowRight" className="ml-auto" />
        </Link>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <Link href="/media"><Card className="flex items-center gap-3 p-4 transition hover:border-brand"><Icon name="Images" className="h-5 w-5 text-brand-text" />
          <div><p className="text-sm text-muted">Media library</p>{media === null ? <Skeleton className="mt-1 h-6 w-12" /> : <p className="text-2xl font-semibold">{media}</p>}</div></Card></Link>
        {items.map((r) => {
          const s = stats[r.key];
          return (
            <Link key={r.key} href={`/${r.key}`}>
              <Card className="flex items-center gap-3 p-4 transition hover:border-brand">
                <Icon name={r.icon} className="h-5 w-5 text-brand-text" />
                <div className="min-w-0">
                  <p className="truncate text-sm text-muted">{r.label}</p>
                  {s ? <p className="text-2xl font-semibold">{s.total}{!!s.drafts && <span className="ml-2 text-xs font-normal text-warning-text">{s.drafts} draft{s.drafts > 1 ? 's' : ''}</span>}</p> : <Skeleton className="mt-1 h-6 w-12" />}
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
