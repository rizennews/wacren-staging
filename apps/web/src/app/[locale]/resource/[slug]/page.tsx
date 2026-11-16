import { FileDown } from 'lucide-react';
import { Detail } from '@/components/Detail';
import { detailMetadata, loadDetail } from '@/lib/detail';
import { lp } from '@/lib/i18n';

export const generateMetadata = detailMetadata('resources');

export default async function ResourceDetail({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { e, locale, d } = await loadDetail('resources', params);
  const url = e.file?.url ?? e.externalUrl;
  const cat = e.category?.names?.[locale] || e.category?.names?.en;
  return (
    <Detail e={{ ...e, body: e.description ? `<p>${e.description}</p>` : '' }} locale={locale} d={d} title={e.title} cover={false}
      crumbs={[{ label: d.nav.media, href: lp(locale, '/media-centre') }, { label: d.nav.resources, href: lp(locale, '/media-centre/resources') }, { label: e.title }]}
      meta={cat ? <span>{d.common.category}: {cat}</span> : undefined}>
      {url && (
        <a href={url} target="_blank" rel="noopener" className="mt-6 inline-flex items-center gap-3 rounded-xl bg-brand px-6 py-4 font-semibold text-white hover:bg-brand-dark">
          <FileDown className="h-6 w-6" />{d.common.download}{e.file ? ` (${e.file.mime.split('/').pop()?.toUpperCase()})` : ''}
        </a>
      )}
    </Detail>
  );
}
