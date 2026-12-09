import { textOf } from './api';

export type ProjectStatus = 'Active' | 'Completed';

export type ProjectCatalogItem = {
  slug: string;
  title: string;
  status: ProjectStatus;
  period: string;
  summary: string;
  image: string;
  partners: string;
  website?: string;
  highlights: string[];
  overview: string[];
  body?: string;
};

export const WACREN_PROJECTS: ProjectCatalogItem[] = [
  {
    slug: 'africaconnect4',
    title: 'AfricaConnect4',
    status: 'Active',
    period: '2024 – Present',
    summary:
      'Expanding high-capacity, resilient research and education connectivity, climate data infrastructure, and cybersecurity across West and Central Africa.',
    image: '/projects/AC4-logo-300x110.png',
    partners: 'European Union, GÉANT, WACREN, UbuntuNet Alliance, ASREN',
    website: 'http://africaconnect4.wacren.net/',
    highlights: [
      'High-capacity regional fibre backbones linking West and Central African NRENs',
      'Dedicated climate data, Earth observation, and open science infrastructure',
      'Regional cybersecurity capacity building and CSIRT operational readiness',
      'Sustainable NREN governance and campus network modernisation',
    ],
    overview: [
      'AfricaConnect4 builds on the foundations of AfricaConnect2 and AfricaConnect3 to deepen regional and intercontinental research and education connectivity across Africa.',
      'In West and Central Africa, WACREN leads the deployment of resilient high-capacity links, federated trust and identity services, and specialised infrastructure supporting climate science, agriculture, and higher education.',
      'The initiative strengthens national research and education networks (NRENs) through technical training, policy engagement, and shared regional platforms.',
    ],
  },
  {
    slug: 'africaconnect3',
    title: 'AfricaConnect3',
    status: 'Completed',
    period: '2019 – 2024',
    summary:
      'Co-funded by the European Union to connect African NRENs to the global research and education community through regional backbones.',
    image: '/projects/0004_AC3_logo-300x200.jpg',
    partners: 'European Union, GÉANT, WACREN, UbuntuNet Alliance, ASREN',
    website: 'https://africaconnect3.net',
    highlights: [
      'Expanded WACREN backbone capacity across West and Central Africa',
      'Accelerated eduroam and identity federation adoption across member institutions',
      'Supported LIBSENSE open science workshops and institutional repositories',
      'Delivered capacity building for campus network engineers and NREN operators',
    ],
    overview: [
      'AfricaConnect3 was a pan-African initiative co-funded by the European Union under the Pan-African Programme, connecting regional research and education networks across Africa to GÉANT in Europe and global peers.',
      'Through AfricaConnect3, WACREN significantly expanded its regional network footprint, onboarded new member NRENs, and established core trust, identity, and open science services for universities and research centres.',
    ],
  },
  {
    slug: 'adc',
    title: 'Africa Digital Campus',
    status: 'Active',
    period: '2021 – Present',
    summary:
      'Supporting digital transformation, open science repositories, and campus networking across West African universities.',
    image: '/projects/ADC%20logo.jpg',
    partners: 'AFD (Agence Française de Développement), IRD, WACREN, Member NRENs',
    highlights: [
      'Modernisation of campus Wi-Fi, routing, and security at partner universities',
      'Deployment of shared digital learning and open science repository platforms',
      'Hands-on training for university ICT teams and systems administrators',
      'Strengthened national NREN service delivery in Benin, Burkina Faso, and Togo',
    ],
    overview: [
      'Africa Digital Campus (ADC) is a collaborative programme supporting higher education institutions in West Africa to upgrade their campus network infrastructure and digital academic services.',
      'Working alongside national NRENs and international partners, WACREN provides technical architecture, engineering mentorship, and shared cloud and repository services that improve access to research and digital learning.',
    ],
  },
  {
    slug: 'tandem',
    title: 'TANDEM',
    status: 'Completed',
    period: '2015 – 2017',
    summary:
      'Trans-African Network Development — strengthening regional NRENs and laying the groundwork for sustainable research infrastructure.',
    image: '/projects/0001_tandem-logo_small-300x200.jpg',
    partners: 'European Commission (Horizon 2020), WACREN, UbuntuNet Alliance, GÉANT, GARR, IRD',
    highlights: [
      'Established the operational and governance blueprint for WACREN',
      'Conducted regional network readiness and feasibility studies across West & Central Africa',
      'Trained dozens of NREN engineers and campus network administrators',
      'Catalysed national NREN formation and regional policy dialogue',
    ],
    overview: [
      'TANDEM (Trans-African Network Development) was a Horizon 2020 coordination and support action designed to integrate West and Central Africa into the global research and education networking community.',
      'The project laid the strategic, technical, and organisational groundwork that enabled WACREN to transition into an operational regional REN and launch subsequent connectivity programmes.',
    ],
  },
  {
    slug: 'sci-gaia',
    title: 'Sci-GaIA',
    status: 'Completed',
    period: '2015 – 2017',
    summary:
      'Energising scientific endeavour through Science Gateways and e-Infrastructures across Africa.',
    image: '/projects/0005_Sci-GaIA_Logo-300x200.jpg',
    partners: 'European Commission (Horizon 2020), Brunel University, WACREN, UbuntuNet Alliance, KTH',
    highlights: [
      'Promoted Open Science practices and FAIR research data management in Africa',
      'Deployed federated Science Gateways and Open Access document repositories',
      'Trained researchers and developers in cloud-based scientific workflows',
      'Fostered cross-border communities of practice in bioinformatics and climate research',
    ],
    overview: [
      'Sci-GaIA (Energising Scientific Endeavour through Science Gateways and e-Infrastructures in Africa) supported African researchers and universities in adopting Open Science platforms and federated e-infrastructures.',
      'WACREN collaborated with European and African partners to build technical capacity for Science Gateways, Open Access repositories, and federated authentication.',
    ],
  },
  {
    slug: 'magic',
    title: 'MAGIC',
    status: 'Completed',
    period: '2015 – 2017',
    summary:
      'Middleware for collaborative applications and global virtual communities connecting regional RENs worldwide.',
    image: '/projects/0000_MAGIC-logo-300x200.jpg',
    partners: 'European Commission (Horizon 2020), RedCLARA, WACREN, UbuntuNet Alliance, ASREN, GÉANT',
    highlights: [
      'Advanced global interoperability for federated identity (eduGAIN) and eduroam',
      'Delivered collaborative real-time communication tools for global research teams',
      'Connected African, Latin American, Middle Eastern, and European RENs',
      'Supported virtual research communities in health, biodiversity, and climate',
    ],
    overview: [
      'MAGIC (Middleware for collaborative Applications and Global vIrtual Communities) brought together regional research and education networks from Latin America, Africa, the Middle East, Asia, and Europe.',
      'Through MAGIC, WACREN accelerated the adoption of global identity federation standards and collaborative middleware for West and Central African researchers.',
    ],
  },
  {
    slug: 'africaconnect2',
    title: 'AfricaConnect2',
    status: 'Completed',
    period: '2015 – 2019',
    summary:
      'Establishing the first regional high-capacity research and education network backbone across West and Central Africa.',
    image: '/projects/0003_africaconnect2logo-300x200.jpg',
    partners: 'European Union, GÉANT, WACREN, UbuntuNet Alliance, ASREN',
    highlights: [
      'Deployed WACREN’s first regional backbone links interconnecting West African NRENs',
      'Established PoPs in Lagos, Accra, Dakar, and Lomé with international peering',
      'Enabled regional eduroam and identity federation pilots',
      'Provided the foundation for AfricaConnect3 and AfricaConnect4',
    ],
    overview: [
      'AfricaConnect2 was the landmark European Union co-funded project that extended high-capacity research and education networking into West and Central Africa for the first time.',
      'The project enabled WACREN to procure and operate regional and international connectivity, linking pioneering member NRENs to the global GÉANT network.',
    ],
  },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mergeCmsProjects(cmsRows: any[]): ProjectCatalogItem[] {
  if (!cmsRows || cmsRows.length === 0) return WACREN_PROJECTS;

  const bySlug = new Map(WACREN_PROJECTS.map((p) => [p.slug, p]));
  const merged: ProjectCatalogItem[] = [];
  const seen = new Set<string>();

  for (const row of cmsRows) {
    const slug = String(row.slug ?? row.id ?? '').toLowerCase();
    const fallback = bySlug.get(slug);
    const img = (row.coverImage ?? row.heroImage)?.url ?? fallback?.image ?? '/projects/AC4-logo-300x110.png';
    const highlights = (row.highlights ?? '')
      .split('\n')
      .map((h: string) => h.trim())
      .filter(Boolean);

    merged.push({
      slug,
      title: row.title ?? fallback?.title ?? slug,
      status: row.displayStatus === 'Completed' ? 'Completed' : row.displayStatus === 'Active' ? 'Active' : fallback?.status ?? 'Active',
      period: row.period || fallback?.period || '',
      summary: textOf(row.summary ?? row.excerpt) || fallback?.summary || '',
      image: img,
      partners: row.partners || fallback?.partners || 'WACREN & Partners',
      website: row.websiteUrl || fallback?.website,
      highlights: highlights.length > 0 ? highlights : fallback?.highlights ?? [],
      overview: fallback?.overview ?? [],
      body: row.body,
    });
    seen.add(slug);
  }

  for (const item of WACREN_PROJECTS) {
    if (!seen.has(item.slug)) merged.push(item);
  }

  return merged;
}

export function getProjectBySlug(slug: string): ProjectCatalogItem | undefined {
  return WACREN_PROJECTS.find((p) => p.slug === slug.toLowerCase());
}
