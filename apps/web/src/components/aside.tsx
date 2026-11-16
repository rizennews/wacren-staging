import Link from 'next/link';
import { list, type Entry } from '@/lib/api';
import { fmtDate, lp, type Dict, type Locale } from '@/lib/i18n';
import { hrefFor } from '@/lib/routes';

export async function LatestNews({ locale, d, exclude }: { locale: Locale; d: Dict; exclude?: string }) {
  const r = await list('news', locale, { limit: 5 });
  const items = r.data.filter((n) => n.id !== exclude).slice(0, 4);
  if (!items.length) return null;
  return (
    <section className="rounded-xl border border-line bg-white p-5">
      <h2 className="mb-4 text-lg font-bold text-navy">{d.home.latestNews}</h2>
      <ul className="space-y-4">
        {items.map((n) => (
          <li key={n.id}><Link href={hrefFor('news', locale, n)} className="group block"><time className="text-xs font-semibold uppercase text-brand-text">{fmtDate(n.publishedAt, locale)}</time><span className="mt-0.5 block font-medium leading-snug text-navy group-hover:text-brand-text">{n.title}</span></Link></li>
        ))}
      </ul>
      <Link href={lp(locale, '/media-centre/news')} className="mt-4 inline-block text-sm font-semibold text-brand-text hover:underline">{d.common.viewAll} →</Link>
    </section>
  );
}

export function InfoCard({ children }: { children: React.ReactNode }) {
  return <section className="rounded-xl border border-line bg-white p-5 text-sm">{children}</section>;
}
export function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="mb-3 last:mb-0"><dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt><dd className="mt-0.5 font-medium text-ink">{children}</dd></div>;
}
export type { Entry };
