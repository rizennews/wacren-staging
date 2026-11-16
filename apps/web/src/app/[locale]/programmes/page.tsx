import type { Metadata } from 'next';
import { FeatureCard, Grid } from '@/components/cards';
import { Container, Empty, PageHero } from '@/components/ui';
import { list } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { hrefFor } from '@/lib/routes';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).nav.programmes, path: '/programmes' });
}

export default async function List({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const r = await list('programmes', locale, { limit: 50 });
  return (
    <>
      <PageHero title={d.nav.programmes} locale={locale} d={d} crumbs={[{ label: d.nav.programmes }]} />
      <Container className="py-10">
        {r.data.length ? <Grid>{r.data.map((p) => <FeatureCard key={p.id} e={p} href={hrefFor('programmes', locale, p)} />)}</Grid> : <Empty>{d.common.noResults}</Empty>}
      </Container>
    </>
  );
}
