import { textOf } from './api';
import { fmtDate, lp, type Locale } from './i18n';
import { hrefFor } from './routes';

export interface NewsDirectoryItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  dateLabel: string;
  year: string;
  category: string;
  href: string;
  image?: string | null;
  featured?: boolean;
  author?: string;
  content?: string[];
}

export function getFallbackNews(locale: Locale): NewsDirectoryItem[] {
  const link = (slug: string) => lp(locale, `/news/${slug}`);
  return [
    {
      id: 'news-wacren-2026',
      slug: 'wacren-2026-annual-conference-concludes-accra',
      title: 'WACREN 2026 Annual Conference Concludes in Accra',
      excerpt:
        'NREN leaders, researchers, and policy makers convened to chart the next phase of regional connectivity and open science across West and Central Africa.',
      publishedAt: '2026-03-22T10:00:00Z',
      dateLabel: 'Mar 22, 2026',
      year: '2026',
      category: 'Community',
      href: link('wacren-2026-annual-conference-concludes-accra'),
      image: '/hero/slide-1.jpg',
      featured: true,
      author: 'WACREN Communications',
      content: [
        'Over 350 delegates from 20 member countries gathered in Accra, Ghana, for the WACREN 2026 Annual Conference and Annual General Meeting.',
        'Keynote sessions highlighted the expansion of high-capacity regional fibre backbones under AfricaConnect4, alongside new investments in campus cybersecurity and federated trust services.',
        'Member NRENs reaffirmed their commitment to open science, shared institutional repositories, and cross-border academic collaboration.',
      ],
    },
    {
      id: 'news-ac4-fibre',
      slug: 'africaconnect4-expands-cross-border-fibre',
      title: 'AfricaConnect4 Expands Cross-Border Fibre Capacity',
      excerpt:
        'New high-capacity links strengthen resilience between West and Central African research and education networks.',
      publishedAt: '2026-02-14T10:00:00Z',
      dateLabel: 'Feb 14, 2026',
      year: '2026',
      category: 'Infrastructure',
      href: link('africaconnect4-expands-cross-border-fibre'),
      image: '/hero/slide-2.jpg',
      content: [
        'WACREN has commissioned new 100G regional backbone circuits interconnecting coastal and landlocked member NRENs across West Africa.',
        'The upgraded links reduce latency for research institutions and provide redundant routing paths to European and global research networks via GÉANT.',
      ],
    },
    {
      id: 'news-libsense-toolkit',
      slug: 'libsense-open-science-policy-toolkit',
      title: 'LIBSENSE Launches New Open Science Policy Toolkit',
      excerpt:
        'Supporting universities and national libraries in adopting FAIR research data and institutional repositories.',
      publishedAt: '2026-01-19T10:00:00Z',
      dateLabel: 'Jan 19, 2026',
      year: '2026',
      category: 'Open Science',
      href: link('libsense-open-science-policy-toolkit'),
      image: '/services/hosting.jpg',
      content: [
        'The LIBSENSE initiative has published an updated policy and governance toolkit tailored for African higher education institutions and research ministries.',
        'The resource provides practical templates for institutional open access mandates, research data management plans, and repository interoperability.',
      ],
    },
    {
      id: 'news-wiw-fellowship',
      slug: 'women-in-wacren-mentorship-cohort',
      title: 'Women-in-WACREN Announces 2025 Engineering Mentorship Cohort',
      excerpt:
        'Twenty early-career female network engineers and researchers selected for hands-on NREN mentorship.',
      publishedAt: '2025-11-05T10:00:00Z',
      dateLabel: 'Nov 05, 2025',
      year: '2025',
      category: 'Capacity Building',
      href: link('women-in-wacren-mentorship-cohort'),
      image: null,
      content: [
        'Women-in-WACREN (WiW) has welcomed 20 fellows from 11 member countries into its annual technical mentorship programme.',
        'Participants will receive hands-on training in campus network engineering, cybersecurity operations, and identity federation.',
      ],
    },
    {
      id: 'news-edugain-milestone',
      slug: 'wacren-identity-federation-edugain-milestone',
      title: 'WACREN Trust & Identity Reaches 50+ Connected Institutions',
      excerpt:
        'More universities across West and Central Africa now offer seamless eduroam and eduGAIN access.',
      publishedAt: '2025-08-12T10:00:00Z',
      dateLabel: 'Aug 12, 2025',
      year: '2025',
      category: 'Identity & Trust',
      href: link('wacren-identity-federation-edugain-milestone'),
      image: '/services/identity.jpg',
    },
    {
      id: 'news-csirt-readiness',
      slug: 'regional-csirt-readiness-assessment',
      title: 'WACREN Completes Regional CSIRT Readiness Assessment',
      excerpt:
        'Strengthening incident response coordination and cyber resilience across member NRENs.',
      publishedAt: '2024-11-28T10:00:00Z',
      dateLabel: 'Nov 28, 2024',
      year: '2024',
      category: 'Security',
      href: link('regional-csirt-readiness-assessment'),
      image: '/services/security.jpg',
    },
  ];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mergeCmsNews(cmsRows: any[], locale: Locale): NewsDirectoryItem[] {
  if (!cmsRows || cmsRows.length === 0) return getFallbackNews(locale);

  return cmsRows.map((n, idx) => {
    const publishedAt = n.publishedAt ?? n.createdAt ?? '';
    const dt = publishedAt ? new Date(publishedAt) : null;
    const year = dt && !Number.isNaN(dt.getTime()) ? String(dt.getFullYear()) : '2026';
    return {
      id: String(n.id ?? n.slug ?? idx),
      slug: String(n.slug ?? n.id ?? idx),
      title: n.title ?? '',
      excerpt: textOf(n.excerpt ?? n.summary) || '',
      publishedAt,
      dateLabel: publishedAt ? fmtDate(publishedAt, locale) : '',
      year,
      category: n.tags?.[0]?.name ?? n.category?.name ?? 'News',
      href: hrefFor('news', locale, n),
      image: n.coverImage?.url ?? null,
      featured: idx === 0,
      author: n.author?.name ?? (typeof n.author === 'string' ? n.author : undefined),
    };
  });
}

export function getNewsBySlug(slug: string, locale: Locale): NewsDirectoryItem | undefined {
  return getFallbackNews(locale).find((n) => n.slug === slug.toLowerCase());
}
