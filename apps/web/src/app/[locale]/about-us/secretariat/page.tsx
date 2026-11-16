import type { Metadata } from 'next';
import { Grid, PersonCard } from '@/components/cards';
import { Container, Empty, PageHero } from '@/components/ui';
import { list } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { hrefFor } from '@/lib/routes';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).nav.secretariat, path: '/about-us/secretariat' });
}

export default async function Secretariat({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const r = await list('team', locale, { group: 'secretariat', limit: 100 });
  return (
    <>
      <PageHero title={d.nav.secretariat} locale={locale} d={d} crumbs={[{ label: d.nav.about, href: lp(locale, '/about-us') }, { label: d.nav.secretariat }]} />
      <Container className="py-10">
        {r.data.length ? <Grid cols={4}>{r.data.map((p) => <PersonCard key={p.id} e={p} locale={locale} href={hrefFor('team', locale, p)} />)}</Grid> : <Empty>{d.common.noResults}</Empty>}
      </Container>
    </>
  );
}
