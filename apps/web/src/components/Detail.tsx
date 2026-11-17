import type { ReactNode } from 'react';
import { bodyHtml, type Entry } from '@/lib/api';
import { fmtDate, type Dict, type Locale } from '@/lib/i18n';
import { ShareBar } from './ShareBar';
import { Container, Cover, FallbackNotice, PageHero, Prose } from './ui';

/** Shared layout of every single-item page: hero banner, optional cover, body, optional sidebar. */
export function Detail({ e, locale, d, title, crumbs, meta, cover = true, aside, children, hero, lead }: {
  e: Entry; locale: Locale; d: Dict; title: string; crumbs: { label: string; href?: string }[];
  meta?: ReactNode; cover?: boolean; aside?: ReactNode; children?: ReactNode; hero?: Entry['heroImage']; lead?: ReactNode;
}) {
  const html = bodyHtml(e);
  return (
    <>
      <PageHero title={title} crumbs={crumbs} locale={locale} d={d} image={hero} />
      <Container className="py-10 sm:py-14">
        <FallbackNotice show={e.locale !== locale} d={d} />
        <div className={aside ? 'grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]' : 'mx-auto max-w-3xl'}>
          <article>
            {meta && <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">{meta}</div>}
            {cover && e.coverImage && <div className="mb-8 overflow-hidden rounded-xl bg-sky"><Cover media={e.coverImage} className="max-h-[28rem] !object-contain" /></div>}
            {lead}
            {html && <Prose html={html} locale={locale} />}
            {children}
          </article>
          {aside && <aside className="space-y-6">{aside}</aside>}
        </div>
      </Container>
    </>
  );
}

export const PublishedOn = ({ e, locale, d }: { e: Entry; locale: Locale; d: Dict }) => e.publishedAt ? <time dateTime={e.publishedAt}>{d.common.publishedOn} {fmtDate(e.publishedAt, locale)}</time> : null;

export function ShareLinks({ url, title, d }: { url: string; title: string; d: Dict }) {
  return <ShareBar url={url} title={title} labels={{ share: d.common.share, copy: d.common.copyLink, copied: d.common.copied }} />;
}
