import type { Metadata } from 'next';
import { Grid, MemberCard } from '@/components/cards';
import { Container, Empty, PageHero } from '@/components/ui';
import { list } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).nav.partners, path: '/community/partners' });
}

export default async function Members({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const r = await list('members', locale, { kind: 'PARTNER', limit: 100 });
  return (
    <>
      <PageHero title={d.nav.partners} locale={locale} d={d} crumbs={[{ label: d.nav.community, href: lp(locale, '/community') }, { label: d.nav.partners }]} />
      <Container className="py-10">
        {r.data.length ? <Grid cols={4}>{r.data.map((m) => <MemberCard key={m.id} e={m} locale={locale} d={d} />)}</Grid> : <Empty>{d.common.noResults}</Empty>}
      </Container>
    </>
  );
}
