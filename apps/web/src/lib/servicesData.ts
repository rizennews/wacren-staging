import { bodyHtml, type Entry, textOf } from './api';

export type ServiceCategory = 'infrastructure' | 'identity' | 'operations';

export interface ServiceDetail {
  slug: string;
  index: string;
  category: ServiceCategory;
  title: string;
  headline: string;
  summary: string;
  description: string;
  paragraphs?: string[];
  sections?: { heading: string; paragraphs: string[] }[];
  websiteUrl?: string;
  image?: string;
  highlights: string[];
  audience: string[];
}

export const WACREN_SERVICES: ServiceDetail[] = [
  {
    slug: 'connectivity',
    index: '01',
    category: 'infrastructure',
    title: 'Connectivity',
    headline: 'Your research, connected to the world.',
    summary: 'The WACREN Global Transit Service (GTS) provides robust IP interconnectivity via a regional backbone network between members, commodity internetworks and content providers in Africa.',
    description: 'The WACREN Global Transit Service (GTS) provides robust IP interconnectivity via a regional backbone network between members, commodity internetworks and content providers in Africa.',
    paragraphs: [
      'The WACREN Global Transit Service (GTS) provides robust IP interconnectivity via a regional backbone network between members, commodity internetworks and content providers in Africa.',
      'The core network provides full support for IPv4 and IPv6 unicast and multicast routing. A point of presence at the GÉANT Open global exchange point in London provides connections to Europe and other world regions. The GTS currently provides dedicated network circuits at bandwidths of up to 10 Gbps.',
    ],
    image: '/services/connectivity.jpg',
    highlights: ['IPv4 & IPv6 Unicast & Multicast', 'GÉANT Open PoP in London', 'Dedicated Circuits up to 10 Gbps', 'Regional & Global Peering'],
    audience: ['National Research & Education Networks (NRENs)', 'Universities & Research Institutes', 'Teaching Hospitals'],
  },
  {
    slug: 'identity',
    index: '02',
    category: 'identity',
    title: 'Identity & Access',
    headline: 'One identity, seamless campus access.',
    summary: 'WACREN allows NRENs to provide secure access for their communities across network boundaries in the region and globally by delivering interoperable services that verify user identity and grant access to authorised resources.',
    description: 'WACREN allows NRENs to provide secure access for their communities across network boundaries in the region and globally by delivering interoperable services that verify user identity and grants access to resources which they are authorised to use.',
    paragraphs: [
      'WACREN allows NRENs to provide secure access for their communities across network boundaries in the region and globally by delivering interoperable services that verify user identity and grants access to resources which they are authorised to use.',
      'These trusted access management environments provide connectivity and content access, whether at home or abroad by using the log-in credentials of the users home institution.',
    ],
    image: '/services/identity.jpg',
    highlights: ['eduroam Global Roaming', 'eduGAIN Federation', 'Single Sign-On (SSO)', 'Institutional Trust'],
    audience: ['Universities & Polytechnics', 'Visiting Researchers & Students', 'Campus IT Teams'],
  },
  {
    slug: 'hosting',
    index: '03',
    category: 'infrastructure',
    title: 'Hosting',
    headline: 'A reliable home for your digital work.',
    summary: 'WACREN provides DNS & Web hosting, Virtual Private Networking (eduVPN), and high-speed Content Delivery Services for NRENs.',
    description: 'WACREN can provide hosting of domains, websites, authentication servers, eduVPN, and high-speed content delivery on behalf of NREN beneficiaries.',
    sections: [
      {
        heading: 'Hosting services (DNS and Web)',
        paragraphs: [
          'WACREN can provide hosting of domains on behalf of NREN beneficiaries.',
          'This is usually hosting of secondary servers for improved reliability and resilience of NREN domain names but can also be the primary domain name server with a secondary server hosted in a different geographical location.',
          'Other hosted services include websites, authentication servers and the mirroring of software and databases.',
        ],
      },
      {
        heading: 'Virtual Private Networking (eduVPN)',
        paragraphs: [
          'WACREN provides support for NRENs to participate in eduVPN. eduVPN makes untrusted networks secure by establishing an encrypted connection. This way, students, lecturers and researchers can use the Internet securely everywhere, allowing the NREN or institution to grant access to protected systems on its network securely, even if users are using the Internet connection from home or a public network.',
        ],
      },
      {
        heading: 'Content Delivery Service',
        paragraphs: [
          'The WACREN regional backbone provides connected NRENs with high-speed access to points of presence of a growing list of content delivery providers in the region like Google and Facebook.',
        ],
      },
    ],
    image: '/services/hosting.jpg',
    highlights: ['Open Science Repositories', 'Regional Cloud Nodes', 'High-Availability Storage', 'Managed Backups'],
    audience: ['Research Repositories & Libraries', 'University IT Departments', 'Regional Science Projects'],
  },
  {
    slug: 'capacity-building',
    index: '04',
    category: 'operations',
    title: 'Capacity Building',
    headline: 'Build skills and grow possibilities.',
    summary: 'Capacity building in WACREN is an iterative social program that engages the NREN and its community through workshops and tailored on-demand plans.',
    description: 'Capacity building in WACREN is an iterative social program that engages the NREN and its community.',
    sections: [
      {
        heading: 'Capacity Building On Demand',
        paragraphs: [
          'Capacity building in WACREN is an iterative social program that engages the NREN and its community.',
          'As well as the publicly scheduled annual regional workshops that are open to all member countries, a tailored plan is available and offered on-demand to NRENs depending on their requirements.',
          'It can take several forms, including but not limited to management consulting, engineering support for NREN and campus networking, Identity Federations, and other national research infrastructures.',
        ],
      },
    ],
    image: '/services/capacity.jpg',
    highlights: ['NREN Academy', 'CSIRT & Security Labs', 'LIBSENSE Open Science', 'Women in WACREN'],
    audience: ['Network & Systems Engineers', 'Research Librarians', 'Early-Career Researchers'],
  },
  {
    slug: 'network-operating-centre',
    index: '05',
    category: 'operations',
    title: 'Network Operating Centre (NOC)',
    headline: 'Always watching, always ready.',
    summary: 'NOC as a Service (NOCaaS) is a bespoke offering providing continuous network infrastructure monitoring and maintenance for NRENs.',
    description: 'The network operation centre (NOC) is at the heart of NREN infrastructure, providing continuous monitoring and preventative maintenance.',
    sections: [
      {
        heading: 'Network Operation Centre as a Service (NOCaaS)',
        paragraphs: [
          'The network operation centre (NOC) is at the heart of NREN infrastructure, a vital piece providing services that include, amongst other functions, continuous monitoring, which helps to identify issues and the preventative maintenance that stops those issues from occurring in the first place.',
          'These contribute to ensuring a good user experience for its members.',
          'NOC as a Service (NOCaaS) is a bespoke offering providing network infrastructure monitoring and maintenance for the NREN. The infrastructure is supported using secure protocols as a first or second-line support service in collaboration with the NREN engineers. This way, the NREN remains in charge, but they can join and assist and learn how to do it.',
          'This WACREN service is available to assist members who cannot adequately staff their NOC, need support with network problems beyond their staff’s knowledge, or cannot readily find the specialised engineers required to maintain an excellent quality service.',
        ],
      },
    ],
    image: '/services/noc.jpg',
    highlights: ['24/7 Proactive Monitoring', 'BGP & Optical Support', 'Incident Escalation', 'SLA Reporting'],
    audience: ['Member NRENs', 'Connected Campuses', 'Peer Regional Networks'],
  },
  {
    slug: 'network-performance',
    index: '06',
    category: 'infrastructure',
    title: 'Network Performance',
    headline: 'See your network, improve it.',
    summary: 'Connected WACREN members are provided with network monitoring and management services that provide graphing, optimise performance and permit prompt issue resolution.',
    description: 'Connected WACREN members are provided with network monitoring and management services that provide graphing, optimise performance and permit the prompt identification and resolution of issues across the network.',
    image: '/services/performance.jpg',
    highlights: ['perfSONAR Nodes', 'Latency & Loss Telemetry', 'Multi-Domain Diagnostics', 'Capacity Planning'],
    audience: ['NREN Backbone Engineers', 'Campus Network Admins', 'Data-Intensive Research Teams'],
  },
  {
    slug: 'security',
    index: '07',
    category: 'identity',
    title: 'Security & CSIRT',
    headline: 'Threats spotted, networks protected.',
    summary: 'The WACREN Network Operating Centre provides threat intelligence feeds, DDoS protection, and active support for NREN CSIRTs.',
    description: 'The WACREN Network Operating Centre provides threat intelligence feeds for security policy enforcement as a standalone reporting service or for incorporation into Security Information and Event Management (SIEM) systems.',
    paragraphs: [
      'The WACREN Network Operating Centre provides threat intelligence feeds for security policy enforcement as a standalone reporting service or for incorporation into Security Information and Event Management (SIEM) systems.',
      'The NOC also provides DDoS protection for NRENs through two avenues — as a direct backbone service and via NREN peering with the WACREN Blackhole Server. WACREN also actively supports the establishment of Cyber Security Incident Response Teams (CSIRTs) and enables them to prevent and respond to IT security incidents. It enables the regional cooperation and collaboration of these teams and interfaces with other CSIRTs worldwide through TrustBroker Africa.',
    ],
    image: '/services/security.jpg',
    highlights: ['Regional CSIRT', 'Threat Intelligence Feeds', 'Vulnerability Advisories', 'Incident Response Drills'],
    audience: ['Campus Security Teams', 'NREN Operations', 'University Leadership'],
  },
  {
    slug: 'trustbroker',
    index: '08',
    category: 'identity',
    title: 'TrustBroker',
    headline: 'Trust, built in. Security, shared.',
    summary: 'TrustBroker Africa Service (TBA) extends WACREN security services and the NREN CSIRT development program in collaboration with the Open CSIRT Foundation.',
    description: 'TrustBroker Africa Service (TBA) extends the WACREN security services and NREN CSIRT development program delivered in collaboration with the Open CSIRT Foundation.',
    sections: [
      {
        heading: 'TrustBroker Africa (TBA)',
        paragraphs: [
          'TrustBroker Africa Service (TBA) extends the WACREN security services and NREN CSIRT development program delivered in collaboration with the Open CSIRT Foundation.',
          'TBA aims at providing vital support for these security and incident response teams. The service is operated by WACREN, in partnership with the Ubuntunet Alliance and ASREN, as part of the AfricaConnect3 project co-funded by the European Union.',
          'The platform allows teams to cooperate to prevent, manage, and coordinate potential cybersecurity-related emergencies in the region. The service infrastructure provided is based on international models and best practices and was established to serve as a trusted clearinghouse for all kinds of CSIRT teams across Africa.',
        ],
      },
    ],
    websiteUrl: 'https://www.trustbroker.africa',
    image: '/services/trustbroker.jpg',
    highlights: ['Automated TLS/SSL', 'ACME Support', 'Centralized Lifecycle', 'Zero-Cost for Members'],
    audience: ['University Web & App Teams', 'NREN Service Operators', 'Digital Repositories'],
  },
  {
    slug: 'video-conferencing',
    index: '09',
    category: 'operations',
    title: 'Video Conferencing',
    headline: 'Meet anyone, anywhere.',
    summary: 'WACREN operates a cloud-hosted platform based on Zoom software which provides video conferencing, online meetings, chat, and mobile collaboration with user accounts and access managed via the eduID trust and identity framework.',
    description: 'WACREN operates a cloud-hosted platform based on Zoom software which provides video conferencing, online meetings, chat, and mobile collaboration with user accounts and access managed via the eduID trust and identity framework.',
    paragraphs: [
      'WACREN operates a cloud-hosted platform based on Zoom software which provides video conferencing, online meetings, chat, and mobile collaboration with user accounts and access managed via the eduID trust and identity framework.',
      'The easy-to-use platform offers integrations with learning management systems, powerful collaboration tools such as video breakout rooms, multi-sharing, polling, and digital whiteboards with high-quality HD video and audio. It is supported on various popular operating systems including Windows, Linux, Mac, iOS, Android as well as purpose-built Zoom rooms and 3rd-party H323/SIP conference room systems.',
    ],
    image: '/services/video.jpg',
    highlights: ['Cloud-Hosted Zoom Platform', 'eduID Trust & Identity Access', 'LMS, Breakouts & Whiteboards', 'Windows, Mac, Linux, Mobile & H.323/SIP'],
    audience: ['Lecturers & Students', 'Research Consortia', 'NREN Working Groups'],
  },
];

function linesOf(v: unknown): string[] | null {
  if (typeof v !== 'string') return null;
  const lines = v.split('\n').map((x) => x.trim()).filter(Boolean);
  return lines.length ? lines : null;
}

function sectionsOf(v: unknown): { heading: string; paragraphs: string[] }[] | undefined {
  if (typeof v !== 'string' || !v.trim()) return undefined;
  try {
    const p = JSON.parse(v);
    if (!Array.isArray(p)) return undefined;
    const secs = p
      .filter((x) => x && typeof x.heading === 'string' && Array.isArray(x.paragraphs))
      .map((x) => ({ heading: x.heading as string, paragraphs: (x.paragraphs as unknown[]).map(String) }));
    return secs.length ? secs : undefined;
  } catch {
    return undefined;
  }
}

// Imported CMS pages use long WordPress paths for several services; map them to the short seed slugs.
const SERVICE_PATH_ALIASES: Record<string, string> = {
  'connectivity-service': 'connectivity',
  'identity-access-management': 'identity',
  'network-operating-centre-as-a-service': 'network-operating-centre',
  'security-services': 'security',
  'trustbroker-africa-service': 'trustbroker',
};
export const SERVICE_CMS_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(SERVICE_PATH_ALIASES).map(([dbSlug, seedSlug]) => [seedSlug, dbSlug]),
);

/** Merges live CMS service entries (and their production media URLs) over the local fallback catalog. */
export function mergeCmsServices(cmsEntries: Entry[]): ServiceDetail[] {
  if (!cmsEntries.length) return WACREN_SERVICES;
  const merged = WACREN_SERVICES.map((s) => {
    const cms = cmsEntries.find(
      (e) =>
        e.slug === s.slug ||
        e.path?.endsWith(`/${s.slug}`) ||
        e.path === `services/${s.slug}` ||
        e.path === `services/${SERVICE_CMS_SLUG[s.slug]}`,
    );
    if (!cms) return s;
    return {
      ...s,
      title: cms.title || s.title,
      headline: textOf(cms.headline) || s.headline,
      summary: textOf(cms.summary ?? cms.excerpt) || s.summary,
      // Designer's images win for seeded services (cards + detail hero); CMS cover is fallback only.
      image: s.image ?? cms.coverImage?.url ?? cms.heroImage?.url,
      highlights: linesOf(cms.highlights) ?? s.highlights,
      audience: linesOf(cms.audience) ?? s.audience,
      sections: sectionsOf(cms.sections) ?? s.sections,
    };
  });
  // CMS-only services (created in the dashboard, not in the seed catalog) belong in the listing too.
  const known = new Set(WACREN_SERVICES.map((s) => s.slug));
  for (const e of cmsEntries) {
    // Callers may pass all pages (path-based listing); only services/* pages can become services.
    if (e.path && !e.path.startsWith('services/')) continue;
    const slug = e.path?.split('/').filter(Boolean).pop() ?? e.slug;
    if (!slug || known.has(slug)) continue;
    // Aliased imported paths (e.g. services/connectivity-service) already overlay their seed card above.
    if (SERVICE_PATH_ALIASES[slug] && known.has(SERVICE_PATH_ALIASES[slug])) continue;
    known.add(slug);
    const summary = textOf(e.summary ?? e.excerpt) || textOf(bodyHtml(e)).slice(0, 200);
    merged.push({
      slug,
      index: String(merged.length + 1).padStart(2, '0'),
      category: 'operations',
      title: e.title || slug,
      headline: summary,
      summary,
      description: summary,
      image: e.coverImage?.url ?? e.heroImage?.url,
      highlights: linesOf(e.highlights) ?? [],
      audience: linesOf(e.audience) ?? [],
      sections: sectionsOf(e.sections),
    });
  }
  return merged;
}
