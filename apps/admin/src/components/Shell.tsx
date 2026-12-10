'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Dropdown, DropdownItem, DropdownLabel, DropdownSeparator, LinesSkeleton, Tabs, cn } from 'steadymeet-ui';
import { api } from '@/lib/api';
import { GROUPS, LOCALES, RESOURCES, type LocaleKey } from '@/lib/resources';
import { MeProvider, useLocale, useMe, type Me } from './Providers';
import { Icon } from './ui';
import { ScrollToTop } from './ScrollToTop';

function NavLink({ href, icon, label, active, badge, onClick }: { href: string; icon: string; label: string; active: boolean; badge?: number; onClick?: () => void }) {
  return (
    <Link
      href={href} onClick={onClick} aria-current={active ? 'page' : undefined}
      className={cn('flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm transition', active ? 'bg-accent font-semibold text-white shadow-sm' : 'text-white/80 hover:bg-white/10 hover:text-white')}
    >
      <Icon name={icon} /><span className="flex-1 truncate">{label}</span>
      {!!badge && <span className="rounded-full bg-red-500 px-1.5 text-xs font-semibold text-white">{badge}</span>}
    </Link>
  );
}

function Sidebar({ role, unhandled, onNavigate }: { role: string; unhandled: number; onNavigate?: () => void }) {
  const path = usePathname();
  const is = (href: string) => (href === '/' ? path === '/' : path === href || path.startsWith(href + '/'));
  return (
    <nav className="admin-scroll flex h-full flex-col gap-5 overflow-y-auto bg-navy p-4 text-white" aria-label="Main">
      <Link href="/" onClick={onNavigate} className="flex items-center gap-3 px-2 pt-1" aria-label="WACREN Admin – dashboard">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/wacren-logo.png" alt="" width={68} height={48} className="h-11 w-auto rounded-md bg-white p-1" />
        <span className="rounded-md bg-white/15 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-white">Admin</span>
      </Link>
      <div className="space-y-0.5">
        <NavLink href="/" icon="LayoutDashboard" label="Dashboard" active={is('/')} onClick={onNavigate} />
      </div>
      {GROUPS.map((g) => {
        const items = RESOURCES.filter((r) => r.group === g && (!r.adminOnly || role === 'ADMIN'));
        if (!items.length) return null;
        return (
          <div key={g} className="space-y-0.5">
            <p className="px-3 pb-1 font-mono text-xs font-semibold uppercase tracking-wide text-white/60">{g}</p>
            {g === 'Content' && <NavLink href="/media" icon="Images" label="Media library" active={is('/media')} onClick={onNavigate} />}
            {g === 'Settings' && <NavLink href="/settings/hero" icon="SlidersHorizontal" label="Carousel settings" active={is('/settings/hero')} onClick={onNavigate} />}
            {g === 'Settings' && <NavLink href="/settings/social" icon="Share2" label="Social links" active={is('/settings/social')} onClick={onNavigate} />}
            {g === 'Settings' && <NavLink href="/settings/stats" icon="Hash" label="Impact numbers" active={is('/settings/stats')} onClick={onNavigate} />}
            {g === 'Settings' && <NavLink href="/settings/contact" icon="Phone" label="Contact details" active={is('/settings/contact')} onClick={onNavigate} />}
            {items.map((r) => <NavLink key={r.key} href={`/${r.key}`} icon={r.icon} label={r.label} active={is(`/${r.key}`)} badge={r.key === 'contact-messages' ? unhandled : undefined} onClick={onNavigate} />)}
          </div>
        );
      })}
    </nav>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [unhandled, setUnhandled] = useState(0);
  const [open, setOpen] = useState(false);
  const { locale, setLocale } = useLocale();
  const path = usePathname();

  useEffect(() => {
    api<Me>('auth/me').then(setMe).catch(() => {});
    api<any>('admin/contact-messages?handled=false&limit=1').then((r) => setUnhandled(r.meta.total)).catch(() => {});
  }, []);
  useEffect(() => { setOpen(false); }, [path]);

  const logout = async () => { await fetch('/api/auth/logout', { method: 'POST' }); router.replace('/login'); };

  if (!me) return <div className="mx-auto max-w-md p-10"><LinesSkeleton rows={6} /></div>;

  return (
    <MeProvider value={me}>
      <div className="min-h-screen bg-ice">
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r-4 border-accent bg-navy-deep lg:block"><Sidebar role={me.role} unhandled={unhandled} /></aside>
        {open && (
          <div className="fixed inset-0 z-30 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
            <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-72 bg-navy shadow-xl"><Sidebar role={me.role} unhandled={unhandled} onNavigate={() => setOpen(false)} /></aside>
          </div>
        )}
        <div className="lg:pl-64">
          <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-panel/90 px-4 py-2 backdrop-blur sm:px-6">
            <button type="button" aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-hover lg:hidden"><Icon name="Menu" className="h-5 w-5" /></button>
            <div className="ml-auto flex items-center gap-3">
              <div className="flex items-center gap-2" title="Content language: lists and new items use this language">
                <Icon name="Languages" className="text-muted" />
                <Tabs items={LOCALES.map((l) => ({ key: l.key, label: l.label }))} active={locale} onChange={(k) => setLocale(k as LocaleKey)} />
              </div>
              <Dropdown align="end" trigger={
                <button type="button" className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-hover" aria-label="Account menu">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-xs font-semibold text-white">{me.name.charAt(0).toUpperCase()}</span>
                  <span className="hidden sm:inline">{me.name}</span><Icon name="ChevronDown" />
                </button>
              }>
                <DropdownLabel>{me.email} · {me.role.toLowerCase()}</DropdownLabel>
                <DropdownSeparator />
                <DropdownItem onSelect={() => router.push('/account')}>Change password</DropdownItem>
                <DropdownItem onSelect={logout}>Sign out</DropdownItem>
              </Dropdown>
            </div>
          </header>
          <main className="mx-auto max-w-7xl p-4 sm:p-6">{children}</main>
          <ScrollToTop />
        </div>
      </div>
    </MeProvider>
  );
}
