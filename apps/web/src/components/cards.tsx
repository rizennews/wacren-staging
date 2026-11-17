import Link from 'next/link';
import { Play, MapPin, Calendar, FileDown, Briefcase, ArrowUpRight, Network, Server, ShieldCheck, GraduationCap, Activity, Radio } from 'lucide-react';
import { textOf, type Entry } from '@/lib/api';
import { fmtDate, type Dict, type Locale } from '@/lib/i18n';
import { embedUrl, hrefFor } from '@/lib/routes';
import { Cover, cx } from './ui';

// Same language as the service panels: soft tinted surface, generous radius, no hard border, gentle lift.
const card = 'group flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-sky transition duration-300 hover:-translate-y-[3px] hover:shadow-[0_14px_40px_-22px_#00395e60] focus-visible:outline-offset-4 max-md:rounded-[1.25rem]';

export function NewsCard({ e, locale, resource = 'news', featured = false }: { e: Entry; locale: Locale; resource?: 'news' | 'newsletters'; featured?: boolean }) {
  return (
    <Link href={hrefFor(resource, locale, e)} className={cx(card, featured && 'md:flex-row sm:col-span-2')}>
      <div className={cx('overflow-hidden bg-sky', featured ? 'aspect-[16/9] md:aspect-auto md:w-1/2 md:min-h-[20rem]' : 'aspect-[16/9]')}><Cover media={e.coverImage} className="transition duration-500 group-hover:scale-105" /></div>
      <div className={cx('flex flex-1 flex-col gap-2', featured ? 'justify-center p-7 md:p-9' : 'p-6')}>
        <time dateTime={e.publishedAt ?? undefined} className="text-xs font-semibold uppercase tracking-wide text-brand-text">{fmtDate(e.publishedAt, locale)}</time>
        <h3 className={cx('font-semibold tracking-tight text-navy group-hover:text-brand-text', featured ? 'line-clamp-6 text-2xl leading-tight md:text-[1.75rem]' : 'line-clamp-3 text-lg leading-snug')}>{e.title}</h3>
        {e.excerpt && <p className={cx('text-muted', featured ? 'line-clamp-4 text-base leading-relaxed' : 'line-clamp-3 text-sm')}>{e.excerpt}</p>}
      </div>
    </Link>
  );
}

export function EventCard({ e, locale }: { e: Entry; locale: Locale }) {
  const d = e.startsAt ? new Date(e.startsAt) : null;
  return (
    <Link href={hrefFor('events', locale, e)} className={card}>
      <div className="relative aspect-[16/9] overflow-hidden bg-sky">
        <Cover media={e.coverImage} className="transition duration-300 group-hover:scale-105" />
        {d && (
          <div className="absolute left-3 top-3 flex min-w-14 flex-col items-center rounded-lg bg-navy px-2.5 py-1.5 text-white shadow-md">
            <span className="text-xl font-bold leading-none">{d.getDate()}</span>
            <span className="mt-0.5 text-xs uppercase tracking-wide">{new Intl.DateTimeFormat(locale, { month: 'short' }).format(d)}</span>
            <span className="text-[10px] text-white/70">{d.getFullYear()}</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-5">
        <h3 className="line-clamp-3 text-lg font-semibold leading-snug tracking-tight text-navy group-hover:text-brand-text">{e.title}</h3>
        {e.location && <p className="flex items-center gap-1 text-sm text-muted"><MapPin className="h-3.5 w-3.5" />{e.location}</p>}
        {e.excerpt && <p className="line-clamp-2 text-sm text-muted">{e.excerpt}</p>}
      </div>
    </Link>
  );
}

export function PersonCard({ e, href, locale }: { e: Entry; href: string; locale: Locale }) {
  const m = e.photo;
  return (
    <Link href={href} className={card}>
      <div className="aspect-square overflow-hidden bg-sky">{m ? <Cover media={m} className="object-top transition duration-300 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-5xl font-bold text-brand/40">{(e.name ?? '?').charAt(0)}</div>}</div>
      <div className="p-4"><h3 className="font-semibold text-navy group-hover:text-brand-text">{e.name}</h3>{e.position && <p className="mt-0.5 text-sm text-muted">{e.position}</p>}</div>
    </Link>
  );
}

export function MemberCard({ e, locale, d }: { e: Entry; locale: Locale; d: Dict }) {
  return (
    <Link href={hrefFor('members', locale, e)} className={card}>
      <div data-keep-light className="m-3 flex aspect-[3/2] items-center justify-center rounded-2xl bg-white p-3">{e.logo ? <Cover media={e.logo} contain /> : <span className="px-4 text-center text-lg font-bold text-brand/50">{e.name}</span>}</div>
      <div className="px-5 pb-5 pt-2"><h3 className="line-clamp-2 font-semibold text-navy group-hover:text-brand-text">{e.name}</h3>{e.country && <p className="mt-0.5 text-sm text-muted">{e.country}</p>}</div>
    </Link>
  );
}

export function FeatureCard({ e, href, compact = false }: { e: Entry; href: string; compact?: boolean }) {
  const image = e.coverImage ?? e.heroImage;
  const key = e.path ?? e.slug ?? '';
  const Icon = /capacity|academy/.test(key) ? GraduationCap : /hosting/.test(key) ? Server : /identity|security|trust/.test(key) ? ShieldCheck : /performance/.test(key) ? Activity : /operating/.test(key) ? Radio : Network;
  return (
    <Link href={href} className={cx(card, compact && 'service-card')}>
      {!compact && image && <div className="aspect-[16/9] overflow-hidden bg-sky"><Cover media={image} className="transition duration-300 group-hover:scale-105" /></div>}
      <div className="flex flex-1 flex-col gap-3 p-6">
        {(compact || !image) && <div className="mb-3 flex items-center justify-between"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky text-brand-text"><Icon aria-hidden className="h-6 w-6" /></span><ArrowUpRight aria-hidden className="h-5 w-5 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-text" /></div>}
        <h3 className="text-xl font-semibold tracking-tight text-navy group-hover:text-brand-text">{e.title}</h3>
        {(e.summary || e.excerpt) && <p className="line-clamp-3 text-sm leading-relaxed text-muted">{textOf(e.summary ?? e.excerpt)}</p>}
      </div>
    </Link>
  );
}

export function VideoCard({ e, locale }: { e: Entry; locale: Locale }) {
  return (
    <Link href={hrefFor('videos', locale, e)} className={card}>
      <div className="relative aspect-video overflow-hidden bg-navy">
        <Cover media={e.thumbnail} className="transition duration-300 group-hover:scale-105" />
        <span className="absolute inset-0 flex items-center justify-center"><span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-brand shadow-lg"><Play className="ml-0.5 h-6 w-6 fill-current" /></span></span>
      </div>
      <div className="p-5"><h3 className="line-clamp-2 text-lg font-semibold tracking-tight text-navy group-hover:text-brand-text">{e.title}</h3><time className="mt-1 block text-xs text-muted">{fmtDate(e.publishedAt, locale)}</time></div>
    </Link>
  );
}

export function ResourceRow({ e, locale, d }: { e: Entry; locale: Locale; d: Dict }) {
  const url = e.file?.url ?? e.externalUrl;
  const catName = e.category?.names?.[locale] || e.category?.names?.en;
  return (
    <li className="flex flex-wrap items-center gap-4 rounded-2xl bg-sky p-4 transition duration-300 hover:-translate-y-px hover:shadow-[0_10px_30px_-20px_#00395e60]">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand"><FileDown className="h-5 w-5" /></span>
      <div className="min-w-0 flex-1">
        <Link href={hrefFor('resources', locale, e)} className="font-semibold text-navy hover:text-brand-text">{e.title}</Link>
        <p className="text-sm text-muted">{[catName, e.file ? `${e.file.mime.split('/').pop()?.toUpperCase()} · ${(e.file.size / 1048576 >= 1 ? (e.file.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(e.file.size / 1024)) + ' KB')}` : null].filter(Boolean).join(' · ')}</p>
      </div>
      {url && <a href={url} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">{d.common.download}</a>}
    </li>
  );
}

export function JobRow({ e, locale, d }: { e: Entry; locale: Locale; d: Dict }) {
  return (
    <li>
      <Link href={hrefFor('jobs', locale, e)} className="flex items-center gap-4 rounded-2xl bg-sky p-4 transition duration-300 hover:-translate-y-px hover:shadow-[0_10px_30px_-20px_#00395e60]">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand"><Briefcase className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1"><h3 className="font-semibold text-navy">{e.title}</h3><p className="text-sm text-muted">{d.careers.posted} {fmtDate(e.publishedAt, locale)}{e.closesAt ? ` · ${d.careers.closes} ${fmtDate(e.closesAt, locale)}` : ''}</p></div>
      </Link>
    </li>
  );
}

export const Grid = ({ children, cols = 3 }: { children: React.ReactNode; cols?: 2 | 3 | 4 }) => (
  <div className={cx('grid gap-6 sm:grid-cols-2', cols >= 3 && 'lg:grid-cols-3', cols === 4 && 'xl:grid-cols-4')}>{children}</div>
);
export { embedUrl };
