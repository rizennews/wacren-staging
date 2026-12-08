import { textOf } from './api';
import { fmtDate, lp, type Locale } from './i18n';
import { hrefFor } from './routes';

export interface EventDirectoryItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  startsAt: string;
  dateLabel: string;
  year: string;
  status: 'upcoming' | 'past';
  category: string;
  location: string;
  href: string;
  image?: string | null;
  featured?: boolean;
  overview?: string[];
  registrationUrl?: string;
  time?: string;
  organiser?: string;
  sections?: { heading: string; body: string }[];
  schedule?: {
    time: string;
    session: string;
    description?: string;
    speaker?: string;
    speakers?: { name: string; role?: string }[];
  }[];
}

export function getFallbackEvents(locale: Locale): EventDirectoryItem[] {
  const base = (slug: string) => lp(locale, `/event/${slug}`);
  return [
    {
      id: 'wiw-climate-webinar-2026',
      slug: 'protecting-climate-data-cybersecurity-webinar',
      title: 'Protecting the Information Behind Climate Decisions',
      summary:
        'Climate action increasingly depends on digital information. Weather observations, satellite imagery, hydrological measurements, climate models, agricultural data, environmental databases and research repositories are used to understand risks and make decisions. This creates an important but often overlooked question: if climate data is compromised, can climate decisions still be trusted?',
      startsAt: '2026-10-30T13:00:00Z',
      dateLabel: 'Friday, 30 October 2026',
      time: '13:00 UTC (1:00 PM UTC)',
      year: '2026',
      status: 'past',
      category: 'Webinar',
      location: 'Online webinar (Zoom)',
      organiser: 'Women-in-WACREN (WiW)',
      href: base('protecting-climate-data-cybersecurity-webinar'),
      image: null,
      sections: [
        {
          heading: 'What the webinar will explore',
          body: 'The session will explore the relationship between climate data integrity and cybersecurity, including data protection, access control, authentication, secure data sharing, manipulation of datasets, ransomware, system availability and the protection of research infrastructure.',
        },
      ],
      schedule: [
        {
          time: '00:00 – 00:05 (0–5 min)',
          session: 'Welcome and Introduction',
          description: 'Welcome participants and introduction to the session',
          speakers: [{ name: 'Zainab Usman', role: 'Mentor, WiW · Moderator' }],
        },
        {
          time: '00:05 – 00:10 (5–10 min)',
          session: 'Why Climate Data Matters',
          description: 'The essential role of digital climate information in decision making',
          speakers: [{ name: 'Zainab Usman', role: 'Mentor, WiW · Moderator' }],
        },
        {
          time: '00:10 – 00:40 (10–40 min)',
          session: 'Panel Discussion: Protecting the Information Behind Climate Decisions',
          description: 'Two-speaker panel discussion; Moderator framing: where climate data flows and where vulnerabilities can emerge',
          speakers: [
            { name: 'Dr. Sylvia Adipah', role: 'Research Fellow, University of Energy and Natural Resources (UENR), Ghana' },
            { name: 'Dr. Vivian Chinwe Nnamdi', role: 'Lecturer & Acting HOD Cybersecurity, Margaret Lawrence University, Nigeria' },
          ],
        },
        {
          time: '00:40 – 00:55 (40–55 min)',
          session: 'Audience Q&A',
          description: 'Interactive question and answer session with the audience',
          speakers: [{ name: 'Zainab Usman', role: 'Mentor, WiW · Moderator' }],
        },
        {
          time: '00:55 – 00:57 (55–57 min)',
          session: 'Key Takeaways and Practical Actions',
          description: 'Actionable takeaways for protecting climate data infrastructure',
          speakers: [
            { name: 'Dr. Sylvia Adipah', role: 'UENR, Ghana' },
            { name: 'Dr. Vivian Chinwe Nnamdi', role: 'Margaret Lawrence University, Nigeria' },
          ],
        },
        {
          time: '00:57 – 01:00 (57–60 min)',
          session: 'Closing & Women-In-WACREN Opportunities',
          description: 'Closing remarks and upcoming opportunities in the WiW network',
          speakers: [{ name: 'Amina Ramallan (WACREN)', role: 'Speaker' }],
        },
      ],
    },
    {
      id: 'wacren-2026-agm',
      slug: 'wacren-2026-annual-conference',
      title: 'WACREN 2026 Annual Conference & AGM',
      summary:
        'Annual gathering of West and Central African NRENs, university leaders, and global partners advancing research connectivity and open science.',
      startsAt: '2026-03-18T09:00:00Z',
      dateLabel: 'Mar 18, 2026',
      year: '2026',
      status: 'past',
      category: 'Conference',
      location: 'Accra, Ghana',
      href: base('wacren-2026-annual-conference'),
      image: '/hero/slide-1.jpg',
      featured: true,
      overview: [
        'The WACREN 2026 Annual Conference and Annual General Meeting brought together NREN leaders, university Vice-Chancellors, researchers, and international partners in Accra.',
        'Sessions focused on regional fibre expansion under AfricaConnect4, federated identity adoption, and building resilient open science repositories across West and Central Africa.',
      ],
      schedule: [
        { time: '09:00 – 09:45', session: 'Opening Ceremony & Ministerial Welcome', speaker: 'WACREN Board & Host NREN (GARNET)' },
        { time: '10:00 – 11:30', session: 'AfricaConnect4: Regional Fibre & Climate Infrastructure', speaker: 'WACREN Technical & EU Delegation' },
        { time: '13:30 – 15:00', session: 'LIBSENSE Open Science & Institutional Repositories', speaker: 'Open Science Working Group' },
        { time: '15:30 – 17:00', session: 'Annual General Meeting (AGM) & Member Resolutions', speaker: 'Member NREN Representatives' },
      ],
    },
    {
      id: 'csirt-workshop-2026',
      slug: 'regional-csirt-campus-security-workshop',
      title: 'Regional CSIRT & Campus Security Workshop',
      summary:
        'Hands-on incident response, threat intelligence sharing, and campus network hardening for NREN security teams.',
      startsAt: '2026-12-16T09:00:00Z',
      dateLabel: 'Dec 16, 2026',
      year: '2026',
      status: 'upcoming',
      category: 'Workshop',
      location: 'Lagos, Nigeria',
      href: base('regional-csirt-campus-security-workshop'),
      image: null,
      overview: [
        'This intensive 3-day workshop equips NREN and university security teams with practical incident response playbooks, threat intelligence sharing workflows, and campus network hardening techniques.',
        'Participants will work through live tabletop exercises covering DDoS mitigation, BGP routing security, and CSIRT coordination.',
      ],
    },
    {
      id: 'eduroam-training-2027',
      slug: 'eduroam-edugain-identity-federation-training',
      title: 'eduroam & eduGAIN Identity Federation Training',
      summary:
        'Technical capacity building for campus identity providers, RADIUS configuration, and SAML federation onboarding.',
      startsAt: '2027-02-10T09:00:00Z',
      dateLabel: 'Feb 10, 2027',
      year: '2027',
      status: 'upcoming',
      category: 'Training',
      location: 'Dakar, Senegal',
      href: base('eduroam-edugain-identity-federation-training'),
      image: '/services/identity.jpg',
      overview: [
        'A hands-on technical training programme for campus ICT directors and systems administrators deploying eduroam and connecting institutional identity providers to eduGAIN.',
      ],
    },
    {
      id: 'libsense-symposium-2026',
      slug: 'libsense-open-science-symposium',
      title: 'LIBSENSE Open Science Policy Symposium',
      summary:
        'Regional dialogue on national open science policies, institutional repositories, and FAIR research data management.',
      startsAt: '2026-06-24T09:00:00Z',
      dateLabel: 'Jun 24, 2026',
      year: '2026',
      status: 'past',
      category: 'Conference',
      location: 'Abidjan, Côte d’Ivoire',
      href: base('libsense-open-science-symposium'),
      image: '/services/hosting.jpg',
    },
    {
      id: 'ac4-launch-2025',
      slug: 'africaconnect4-regional-kickoff',
      title: 'AfricaConnect4 Regional Kickoff & NREN Forum',
      summary:
        'Aligning West and Central African NRENs on backbone expansion, climate data infrastructure, and cybersecurity priorities.',
      startsAt: '2025-11-12T09:00:00Z',
      dateLabel: 'Nov 12, 2025',
      year: '2025',
      status: 'past',
      category: 'Conference',
      location: 'Cotonou, Benin',
      href: base('africaconnect4-regional-kickoff'),
      image: '/hero/slide-2.jpg',
    },
    {
      id: 'noc-automation-2025',
      slug: 'nren-noc-automation-webinar',
      title: 'NREN NOC Automation & Telemetry Webinar',
      summary:
        'Practical session on perfSONAR monitoring, BGP routing security (RPKI), and automated fault alerting.',
      startsAt: '2025-07-08T13:00:00Z',
      dateLabel: 'Jul 08, 2025',
      year: '2025',
      status: 'past',
      category: 'Webinar',
      location: 'Online',
      href: base('nren-noc-automation-webinar'),
      image: '/services/noc.jpg',
    },
    {
      id: 'wacren-2025-agm',
      slug: 'wacren-2025-annual-conference',
      title: 'WACREN 2025 Annual Conference',
      summary:
        'Bringing together research and education networks to strengthen digital infrastructure and regional collaboration.',
      startsAt: '2025-03-19T09:00:00Z',
      dateLabel: 'Mar 19, 2025',
      year: '2025',
      status: 'past',
      category: 'Conference',
      location: 'Dakar, Senegal',
      href: base('wacren-2025-annual-conference'),
      image: '/hero/slide-3.jpg',
    },
    {
      id: 'adc-campus-2024',
      slug: 'africa-digital-campus-engineering-bootcamp',
      title: 'Africa Digital Campus Engineering Bootcamp',
      summary:
        'Intensive campus Wi-Fi, IPv6 deployment, and network security training for university systems administrators.',
      startsAt: '2024-10-15T09:00:00Z',
      dateLabel: 'Oct 15, 2024',
      year: '2024',
      status: 'past',
      category: 'Training',
      location: 'Lomé, Togo',
      href: base('africa-digital-campus-engineering-bootcamp'),
      image: '/services/capacity.jpg',
    },
  ];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mergeCmsEvents(cmsRows: any[], locale: Locale): EventDirectoryItem[] {
  if (!cmsRows || cmsRows.length === 0) return getFallbackEvents(locale);

  const now = Date.now();
  return cmsRows.map((e, idx) => {
    const startsAt = e.startsAt ?? e.publishedAt ?? '';
    const dt = startsAt ? new Date(startsAt) : null;
    const ts = dt && !Number.isNaN(dt.getTime()) ? dt.getTime() : 0;
    const year = dt && !Number.isNaN(dt.getTime()) ? String(dt.getFullYear()) : '2026';
    const status: 'upcoming' | 'past' = ts >= now ? 'upcoming' : 'past';
    return {
      id: String(e.id ?? e.slug ?? idx),
      slug: String(e.slug ?? e.id ?? idx),
      title: e.title ?? '',
      summary: textOf(e.summary ?? e.excerpt ?? e.description) || '',
      startsAt,
      dateLabel: startsAt ? fmtDate(startsAt, locale) : '',
      year,
      status,
      category: e.category?.name ?? e.type ?? 'Event',
      location: e.location ?? 'Online',
      href: hrefFor('events', locale, e),
      image: e.coverImage?.url ?? null,
      featured: idx === 0,
    };
  });
}

export function getEventBySlug(slug: string, locale: Locale): EventDirectoryItem | undefined {
  return getFallbackEvents(locale).find((e) => e.slug === slug.toLowerCase());
}
