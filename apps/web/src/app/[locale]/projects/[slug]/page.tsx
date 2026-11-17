import { Detail } from '@/components/Detail';
import { detailMetadata, loadDetail } from '@/lib/detail';
import { CheckCircle2 } from 'lucide-react';
import { lp } from '@/lib/i18n';

export const generateMetadata = detailMetadata('projects');

export default async function Item({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { e, locale, d } = await loadDetail('projects', params);
  const highlights = (e.highlights ?? '').split('\n').map((h: string) => h.trim()).filter(Boolean);
  const lead = highlights.length > 0 && (
    <section aria-labelledby="highlights" className="mb-8 rounded-2xl border border-line bg-sky/60 p-6">
      <h2 id="highlights" className="text-sm font-semibold uppercase tracking-wide text-brand-text">{d.common.highlights}</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {highlights.map((h: string, i: number) => (
          <li key={i} className="flex gap-2.5 rounded-xl bg-white p-3 text-sm text-navy shadow-sm"><CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-brand" /><span>{h}</span></li>
        ))}
      </ul>
    </section>
  );
  return (
    <Detail e={e} locale={locale} d={d} title={e.title} cover={false} hero={e.coverImage} lead={lead}
      crumbs={[{ label: d.nav.projects, href: lp(locale, '/projects') }, { label: e.title }]} />
  );
}
