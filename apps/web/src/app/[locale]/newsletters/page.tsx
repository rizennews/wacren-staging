import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import {
  NewslettersDirectory,
  type NewsletterEditionItem,
} from '@/components/NewslettersDirectory';
import { Container } from '@/components/ui';
import { list, textOf } from '@/lib/api';
import { fmtDate, getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { hrefFor } from '@/lib/routes';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({
    locale: l,
    title: getDict(l).nav.newsletters,
    path: '/newsletters',
  });
}

function getFallbackNewsletters(locale: Locale): NewsletterEditionItem[] {
  const base = lp(locale, '/newsletters');
  return [
    {
      id: 'nl-2026-q1',
      slug: 'wacren-newsletter-q1-2026',
      title: 'WACREN Q1 2026: Annual Conference & AfricaConnect4',
      excerpt: 'Highlights from the WACREN 2026 Annual Conference in Accra and regional backbone updates.',
      year: 2026,
      quarter: 1,
      dateLabel: 'Mar 2026',
      href: base,
      image: '/hero/slide-1.jpg',
    },
    {
      id: 'nl-2026-q2',
      slug: 'wacren-newsletter-q2-2026',
      title: 'WACREN Q2 2026: Open Science & Identity Federation',
      excerpt: 'LIBSENSE policy toolkit launch and eduroam expansion across West and Central Africa.',
      year: 2026,
      quarter: 2,
      dateLabel: 'Jun 2026',
      href: base,
      image: '/services/hosting.jpg',
    },
    {
      id: 'nl-2025-q4',
      slug: 'wacren-newsletter-q4-2025',
      title: 'WACREN Q4 2025: Year in Review & Women-in-WACREN',
      excerpt: 'Celebrating the 2025 engineering mentorship cohort and regional CSIRT readiness.',
      year: 2025,
      quarter: 4,
      dateLabel: 'Dec 2025',
      href: base,
      image: null,
    },
    {
      id: 'nl-2025-q3',
      slug: 'wacren-newsletter-q3-2025',
      title: 'WACREN Q3 2025: NREN Academy & NOC Automation',
      excerpt: 'Technical capacity building highlights and perfSONAR telemetry deployments.',
      year: 2025,
      quarter: 3,
      dateLabel: 'Sep 2025',
      href: base,
      image: '/services/noc.jpg',
    },
    {
      id: 'nl-2024-q4',
      slug: 'wacren-newsletter-q4-2024',
      title: 'WACREN Q4 2024: Africa Digital Campus Milestones',
      excerpt: 'Campus network upgrades and shared repository deployments across partner universities.',
      year: 2024,
      quarter: 4,
      dateLabel: 'Dec 2024',
      href: base,
      image: '/services/capacity.jpg',
    },
  ];
}

function cleanNewsletterSlug(rawSlug: string, title: string): string {
  const s = rawSlug.trim();
  if (s && !/^\d+$/.test(s)) return s;
  return title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function readScrapedNewsletters(locale: Locale): NewsletterEditionItem[] {
  const candidates = [
    path.resolve(process.cwd(), '../../migration/data/import-preview/newsletters.json'),
    path.resolve(process.cwd(), 'migration/data/import-preview/newsletters.json'),
  ];
  const file = candidates.find((f) => fs.existsSync(f));
  if (!file) return getFallbackNewsletters(locale);

  try {
    const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!Array.isArray(rows) || rows.length === 0) return getFallbackNewsletters(locale);
    return rows.map((r, idx) => {
      const issueMatch = String(r.issueId ?? '').match(/(\d{4})-q([1-4])/i);
      const dt = r.publishedAt ? new Date(r.publishedAt) : null;
      const valid = dt && !Number.isNaN(dt.getTime());
      const year = issueMatch ? Number(issueMatch[1]) : valid ? dt!.getFullYear() : 2026;
      const quarter = (
        issueMatch
          ? Number(issueMatch[2])
          : valid
            ? Math.floor(dt!.getMonth() / 3) + 1
            : 1
      ) as 1 | 2 | 3 | 4;
      const image =
        typeof r.coverImageId === 'string' && r.coverImageId.startsWith('dry:')
          ? `https://wacren.net/wp-content/uploads/${r.coverImageId.slice(4)}`
          : null;
      const plain = String(r.body ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const title = String(r.title ?? '');
      const slug = cleanNewsletterSlug(String(r.slug ?? idx), title);
      return {
        id: slug,
        slug,
        title,
        excerpt: plain.slice(0, 180),
        year,
        quarter,
        dateLabel: r.publishedAt ? fmtDate(r.publishedAt, locale) : '',
        href: lp(locale, `/newsletter/${slug}`),
        image,
      };
    });
  } catch {
    return getFallbackNewsletters(locale);
  }
}

export default async function NewslettersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  const res = await list('newsletters', locale, { limit: 200 }).catch(() => ({
    data: [],
    meta: { page: 1, limit: 200, total: 0, totalPages: 1 },
  }));

  const items: NewsletterEditionItem[] =
    res.data.length > 0
      ? res.data.map((n) => {
          const dt = n.publishedAt ? new Date(n.publishedAt) : null;
          const valid = dt && !Number.isNaN(dt.getTime());
          const year = n.issue?.year ?? (valid ? dt!.getFullYear() : 2026);
          const month = n.issue?.month ?? (valid ? dt!.getMonth() + 1 : 1);
          const quarter = (Math.floor((Math.max(1, month) - 1) / 3) + 1) as
            | 1
            | 2
            | 3
            | 4;
          return {
            id: String(n.id),
            slug: String(n.slug ?? n.id),
            title: n.title ?? '',
            excerpt: textOf(n.excerpt ?? n.summary) || '',
            year,
            quarter,
            dateLabel: n.publishedAt ? fmtDate(n.publishedAt, locale) : '',
            href: hrefFor('newsletters', locale, n),
            image: n.coverImage?.url ?? null,
          };
        })
      : readScrapedNewsletters(locale);

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-28 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            WACREN {d.nav.newsletters}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            Quarterly editions and community updates organised by year and quarter.
          </p>
        </Container>
        <svg
          aria-hidden
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 -bottom-[2px] h-8 w-full fill-[var(--steadymeet-canvas)] sm:h-12"
        >
          <path d="M0,0 C360,56 1080,56 1440,0 L1440,56 L0,56 Z" />
        </svg>
      </section>

      <Container className="py-12 sm:py-16">
        <NewslettersDirectory items={items} />
      </Container>
    </>
  );
}
