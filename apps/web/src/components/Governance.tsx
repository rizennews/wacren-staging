import { Grid, PersonCard } from './cards';
import { Container, Empty, PageHero } from './ui';
import { list } from '@/lib/api';
import { getDict, lp, type Locale } from '@/lib/i18n';
import { hrefFor } from '@/lib/routes';

export async function Governance({ locale, current = true }: { locale: Locale; current?: boolean }) {
  const d = getDict(locale);
  const [board, past] = await Promise.all([
    current ? list('directors', locale, { current: 'true', limit: 50 }) : null,
    list('team', locale, { group: 'governance', limit: 100 }),
  ]);
  return (
    <>
      <PageHero title={current ? d.nav.governance : d.people.pastBoard} locale={locale} d={d} crumbs={[{ label: d.nav.about, href: lp(locale, '/about-us') }, { label: current ? d.nav.governance : d.people.pastBoard }]} />
      <Container className="py-10">
        {board && (<>
          <h2 className="mb-6 text-2xl font-bold text-navy">{d.people.board}</h2>
          {board.data.length ? <Grid cols={4}>{board.data.map((p) => <PersonCard key={p.id} e={p} locale={locale} href={hrefFor('directors', locale, p)} />)}</Grid> : <Empty>{d.common.noResults}</Empty>}
        </>)}
        {past.data.length > 0 && (<>
          <h2 className="mb-6 mt-14 text-2xl font-bold text-navy">{d.people.pastBoard}</h2>
          <Grid cols={4}>{past.data.map((p) => <PersonCard key={p.id} e={p} locale={locale} href={hrefFor('team', locale, p)} />)}</Grid>
        </>)}
      </Container>
    </>
  );
}
