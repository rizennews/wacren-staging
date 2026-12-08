import type { Dict } from './i18n';

export interface NavItem { label: string; href: string; children?: NavItem[] }

/** Main navigation. Paths are without locale. `services` children are replaced by CMS page titles when available. */
export function buildNav(d: Dict, serviceLinks: NavItem[], projectLinks?: NavItem[], programmeLinks?: NavItem[]): NavItem[] {
  return [
    { label: d.nav.about, href: '/about-us', children: [
      { label: d.nav.corporate, href: '/about-us/corporate-information' },
      { label: d.nav.governance, href: '/governance' },
      { label: d.nav.secretariat, href: '/about-us/secretariat' },
      { label: d.nav.careers, href: '/about-us/careers' },
    ] },
    { label: d.nav.network, href: '/network', children: [
      { label: d.nav.infraMaps, href: '/network/infrastructure-maps' },
      { label: d.nav.globalRen, href: '/network/global-ren-operations' },
      { label: d.nav.aup, href: '/network/acceptable-use-policy-2026' },
    ] },
    { label: d.nav.services, href: '/services', children: serviceLinks },
    { label: d.nav.community, href: '/community', children: [
      { label: d.nav.members, href: '/community/members' },
      { label: d.nav.partners, href: '/community/partners' },
      { label: d.nav.lists, href: '/community/lists' },
    ] },
    { label: d.nav.programmes, href: '/programmes', children: programmeLinks },
    { label: d.nav.projects, href: '/projects', children: projectLinks },
    { label: d.nav.media, href: '/media-centre', children: [
      { label: d.nav.news, href: '/media-centre/news' },
      { label: d.nav.events, href: '/media-centre/events' },
      { label: d.nav.videos, href: '/media-centre/videos' },
      { label: d.nav.photos, href: '/media-centre/photos' },
      { label: d.nav.resources, href: '/media-centre/resources' },
      { label: d.nav.newsletters, href: '/newsletters' },
    ] },
    { label: d.nav.contact, href: '/contact' },
  ];
}
