import type { Metadata } from 'next';
import Link from 'next/link';
import { Container, Cover, Empty, PageHero, Pager } from '@/components/ui';
import { list } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { pageNum, withQuery, type SP } from '@/lib/params';
import { hrefFor } from '@/lib/routes';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).photos.title, path: '/media-centre/photos' });
}

// Photos come from the cover images of news stories, each linking back to its story.
export default async function Photos({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: SP }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const page = pageNum((await searchParams).page);
  const r = await list('news', locale, { page, limit: 36 });
  const items = r.data.filter((n) => n.coverImage);
  const base = lp(locale, '/media-centre/photos');
  return (
    <>
      <PageHero title={d.photos.title} locale={locale} d={d} crumbs={[{ label: d.nav.media, href: lp(locale, '/media-centre') }, { label: d.nav.photos }]} />
      <Container className="py-10">
        {items.length ? (
          <ul className="columns-2 gap-4 sm:columns-3 lg:columns-4 [&>li]:mb-4">
            {items.map((n) => (
              <li key={n.id} className="break-inside-avoid">
                <Link href={hrefFor('news', locale, n)} className="group relative block overflow-hidden rounded-xl bg-sky">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={n.coverImage!.url} alt={n.title} loading="lazy" className="w-full transition duration-300 group-hover:scale-105" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/90 to-transparent p-3 pt-10 text-sm font-medium text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">{n.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <Empty>{d.common.noResults}</Empty>}
        <Pager page={r.meta.page} totalPages={r.meta.totalPages} d={d} hrefOf={(p) => withQuery(base, { page: p })} />
      </Container>
    </>
  );
}
