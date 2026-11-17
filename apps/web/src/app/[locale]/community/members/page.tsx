import type { Metadata } from 'next';
import { Grid, MemberCard } from '@/components/cards';
import { Container, Empty, PageHero } from '@/components/ui';
import { MembersIntro } from '@/components/MembersIntro';
import { bodyHtml, list, pageByPath } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).nav.members, path: '/community/members' });
}

export default async function Members({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const [r, intro] = await Promise.all([list('members', locale, { kind: 'MEMBER', limit: 100 }), pageByPath('community/members', locale)]);
  return (
    <>
      <PageHero title={d.nav.members} locale={locale} d={d} crumbs={[{ label: d.nav.community, href: lp(locale, '/community') }, { label: d.nav.members }]} />
      {intro && <MembersIntro html={bodyHtml(intro)} locale={locale} />}
      <Container className="pb-16 pt-4 sm:pb-24">
        {r.data.length ? <Grid cols={4}>{r.data.map((m) => <MemberCard key={m.id} e={m} locale={locale} d={d} />)}</Grid> : <Empty>{d.common.noResults}</Empty>}
      </Container>
    </>
  );
}
