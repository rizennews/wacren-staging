import type { Metadata } from 'next';
import { SectionPanels, type PanelItem } from '@/components/ServicesShowcase';
import { PageHero } from '@/components/ui';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { MEDIA_PANELS } from '@/lib/indexPanels';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).nav.media, path: '/media-centre' });
}

export default async function MediaCentre({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const items: PanelItem[] = MEDIA_PANELS.map(({ key, href, tone, art }) => ({ id: key, href: lp(locale, href), title: d.nav[key], key, tone, art }));
  return (
    <>
      <PageHero title={d.nav.media} locale={locale} d={d} crumbs={[{ label: d.nav.media }]} />
      <SectionPanels items={items} index="media" locale={locale} />
    </>
  );
}
