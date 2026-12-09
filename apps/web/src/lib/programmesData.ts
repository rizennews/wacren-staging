import { textOf } from './api';

export interface ProgrammeCatalogItem {
  slug: string;
  title: string;
  focus: string;
  status: 'Active' | 'Completed';
  summary: string;
  image: string;
  website?: string;
  highlights: string[];
  overview: string[];
  body?: string;
}

export const WACREN_PROGRAMMES: ProgrammeCatalogItem[] = [
  {
    slug: 'libsense',
    title: 'LIBSENSE',
    focus: 'Open Science & Repositories',
    status: 'Active',
    summary:
      'Building open science communities, national policies, and shared institutional repositories across African higher education.',
    image: '/services/hosting.jpg',
    website: 'https://libsense.ren.africa',
    highlights: [
      'National and institutional Open Science policy development across Africa',
      'Shared Open Access repository hosting and FAIR research data infrastructure',
      'Capacity building for university librarians, researchers, and repository managers',
      'Collaboration with COAR, EIFL, UbuntuNet Alliance, and ASREN',
    ],
    overview: [
      'LIBSENSE (Libraries Support for Embedded NREN Services and E-infrastructure) is a pan-African initiative led by WACREN in partnership with sister regional RENs and international open science organisations.',
      'The programme brings together librarians, researchers, IT practitioners, and policy makers to advance open access publishing, research data management, and interoperable institutional repositories.',
    ],
  },
  {
    slug: 'nren-academy',
    title: 'NREN Academy',
    focus: 'Technical Capacity Building',
    status: 'Active',
    summary:
      'Structured technical training, hands-on workshops, and mentorship for NREN and campus network engineers.',
    image: '/services/capacity.jpg',
    highlights: [
      'Hands-on training in BGP routing, IPv6, campus Wi-Fi, and NOC operations',
      'Identity federation (eduroam & eduGAIN) and cybersecurity readiness tracks',
      'Regional instructor-led bootcamps and self-paced learning modules',
      'Supporting sustainable engineering talent across all member NRENs',
    ],
    overview: [
      'The WACREN NREN Academy provides continuous technical education and professional development for network engineers, systems administrators, and ICT leaders across West and Central Africa.',
      'Through practical labs, regional bootcamps, and peer mentorship, the Academy equips member institutions with the skills needed to operate resilient campus and national networks.',
    ],
  },
  {
    slug: 'women-in-wacren',
    title: 'Women-in-WACREN',
    focus: 'Diversity & Leadership',
    status: 'Active',
    summary:
      'Empowering women in network engineering, cybersecurity, and research leadership across West and Central Africa.',
    image: '/hero/slide-1.jpg',
    highlights: [
      'Annual technical mentorship cohorts pairing fellows with senior engineers',
      'Dedicated webinars on cybersecurity, cloud infrastructure, and leadership',
      'Travel grants and speaking opportunities at the WACREN Annual Conference',
      'Building an inclusive regional community of women in R&E networking',
    ],
    overview: [
      'Women-in-WACREN (WiW) is WACREN’s flagship diversity and inclusion programme dedicated to increasing the participation and leadership of women in research and education networking.',
      'Through mentorship, technical workshops, and community networking, WiW supports early- and mid-career women across engineering, cybersecurity, and academic leadership.',
    ],
  },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mergeCmsProgrammes(cmsRows: any[]): ProgrammeCatalogItem[] {
  if (!cmsRows || cmsRows.length === 0) return WACREN_PROGRAMMES;

  const bySlug = new Map(WACREN_PROGRAMMES.map((p) => [p.slug, p]));
  const merged: ProgrammeCatalogItem[] = [];
  const seen = new Set<string>();

  for (const row of cmsRows) {
    const slug = String(row.slug ?? row.id ?? '').toLowerCase();
    const fallback = bySlug.get(slug);
    const img =
      (row.coverImage ?? row.heroImage)?.url ??
      fallback?.image ??
      '/services/hosting.jpg';
    const highlights = (row.highlights ?? '')
      .split('\n')
      .map((h: string) => h.trim())
      .filter(Boolean);

    merged.push({
      slug,
      title: row.title ?? fallback?.title ?? slug,
      focus: row.focus || fallback?.focus || 'Regional Programme',
      status: row.displayStatus === 'Completed' ? 'Completed' : 'Active',
      summary: textOf(row.summary ?? row.excerpt) || fallback?.summary || '',
      image: img,
      website: row.websiteUrl || fallback?.website,
      highlights: highlights.length > 0 ? highlights : fallback?.highlights ?? [],
      overview: fallback?.overview ?? [],
      body: row.body,
    });
    seen.add(slug);
  }

  for (const item of WACREN_PROGRAMMES) {
    if (!seen.has(item.slug)) merged.push(item);
  }

  return merged;
}

export function getProgrammeBySlug(slug: string): ProgrammeCatalogItem | undefined {
  return WACREN_PROGRAMMES.find((p) => p.slug === slug.toLowerCase());
}
