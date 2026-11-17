import type { Metadata } from 'next';
import { Container, Empty, PageHero } from '@/components/ui';
import { PartnersSection } from '@/components/CommunityPages';
import { list, pageByPath } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).nav.partners, path: '/community/partners' });
}

export default async function Members({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const [r, page] = await Promise.all([list('members', locale, { kind: 'PARTNER', limit: 100 }), pageByPath('community/partners', locale)]);
  return (
    <>
      <PageHero title={d.nav.partners} locale={locale} d={d} crumbs={[{ label: d.nav.community, href: lp(locale, '/community') }, { label: d.nav.partners }]} />
      {r.data.length ? <PartnersSection page={page} partners={r.data} locale={locale} /> : <Container className="py-10"><Empty>{d.common.noResults}</Empty></Container>}
    </>
  );
}
