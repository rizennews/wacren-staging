import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { ResourcesDrive, type ResourceItem } from '@/components/ResourcesDrive';
import { Container } from '@/components/ui';
import { list } from '@/lib/api';
import { getDict, isLocale, type Locale } from '@/lib/i18n';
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
    title: getDict(l).nav.resources,
    path: '/media-centre/resources',
  });
}

const FALLBACK_RESOURCES: ResourceItem[] = [
  {
    id: 'ar-2025',
    title: 'WACREN Annual Report 2025',
    category: 'Annual Reports',
    year: '2026',
    fileType: 'PDF',
    href: '#',
  },
  {
    id: 'ar-2024',
    title: 'WACREN Annual Report 2024',
    category: 'Annual Reports',
    year: '2025',
    fileType: 'PDF',
    href: '#',
  },
  {
    id: 'brand-guide',
    title: 'WACREN Brand Identity & Visual Guidelines',
    category: 'Brand Guide',
    year: '2026',
    fileType: 'PDF',
    href: '#',
  },
  {
    id: 'aup-doc',
    title: 'WACREN Acceptable Use Policy (AUP) 2026',
    category: 'Community Documents',
    year: '2026',
    fileType: 'PDF',
    href: '/en/network/acceptable-use-policy-2026',
  },
  {
    id: 'procurement-2026',
    title: 'Request for Proposals: Regional Fibre Backbone Expansion',
    category: 'Procurement',
    year: '2026',
    fileType: 'PDF',
    href: '#',
  },
  {
    id: 'libsense-pub',
    title: 'LIBSENSE Open Science Policy & Repository Toolkit',
    category: 'Publications',
    year: '2026',
    fileType: 'PDF',
    href: '#',
  },
  {
    id: 'ceo-speech-2026',
    title: 'CEO Opening Address — WACREN 2026 Annual Conference',
    category: 'Speeches',
    year: '2026',
    fileType: 'PDF',
    href: '#',
  },
];

const CATEGORY_MAP: Record<string, string> = {
  'dry:annual-reports': 'Annual Reports',
  'dry:brand-guide': 'Brand Guide',
  'dry:community-documents': 'Community Documents',
  'dry:procurement': 'Procurement',
  'dry:publications': 'Publications',
  'dry:speeches': 'Speeches',
};

function readScrapedResources(): ResourceItem[] {
  const candidates = [
    path.resolve(process.cwd(), '../../migration/data/import-preview/resources.json'),
    path.resolve(process.cwd(), 'migration/data/import-preview/resources.json'),
  ];
  const file = candidates.find((f) => fs.existsSync(f));
  if (!file) return FALLBACK_RESOURCES;

  try {
    const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!Array.isArray(rows) || rows.length === 0) return FALLBACK_RESOURCES;
    return rows.map((r, idx) => {
      const dt = r.publishedAt ? new Date(r.publishedAt) : null;
      const year =
        dt && !Number.isNaN(dt.getTime()) ? String(dt.getFullYear()) : '2025';
      const filePath = typeof r.fileId === 'string' && r.fileId.startsWith('dry:')
        ? `https://wacren.net/wp-content/uploads/${r.fileId.slice(4)}`
        : r.externalUrl ?? '#';
      return {
        id: String(r.slug ?? idx),
        title: String(r.title ?? ''),
        category: CATEGORY_MAP[String(r.categoryId ?? '')] ?? 'Publications',
        year,
        fileType: 'PDF',
        href: filePath,
        external: filePath.startsWith('http'),
      };
    });
  } catch {
    return FALLBACK_RESOURCES;
  }
}

export default async function ResourcesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  const sp = await searchParams;
  const catParam = Array.isArray(sp?.category) ? sp.category[0] : sp?.category;
  // Folder names mirror RESOURCE_FOLDERS in components/ResourcesDrive.tsx — that const lives in a
  // client module, so its values can't be imported into this server component (runtime error).
  const RESOURCE_FOLDER_NAMES = ['Annual Reports', 'Brand Guide', 'Community Documents', 'Procurement', 'Publications', 'Speeches'];
  const initialFolder = catParam
    ? RESOURCE_FOLDER_NAMES.find(
        (f) => f.toLowerCase().replace(/[^a-z0-9]+/g, '-') === catParam.trim().toLowerCase(),
      )
    : undefined;

  const res = await list('resources', locale, { limit: 100 }).catch(() => ({
    data: [],
    meta: { page: 1, limit: 100, total: 0, totalPages: 1 },
  }));

  const items: ResourceItem[] =
    res.data.length > 0
      ? res.data.map((r) => {
          const dt = r.publishedAt ? new Date(r.publishedAt) : null;
          const year =
            dt && !Number.isNaN(dt.getTime()) ? String(dt.getFullYear()) : '2026';
          return {
            id: String(r.id),
            title: r.title ?? '',
            category:
              r.category?.names?.[locale] ??
              r.category?.names?.en ??
              'Publications',
            year,
            fileType: 'PDF',
            href: r.file?.url ?? hrefFor('resources', locale, r),
            external: Boolean(r.file?.url),
          };
        })
      : readScrapedResources();

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-28 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            WACREN {d.nav.resources}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            Browse annual reports, brand guidelines, community documents, procurement notices, publications, and speeches.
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
        <ResourcesDrive items={items} initialFolder={initialFolder} />
      </Container>
    </>
  );
}
