import type { ArtName } from '@/components/Illustrations';
import type { PanelKey } from './indexCopy';

type Def = { key: PanelKey; match: string; tone: 'identity' | 'hosting' | 'performance' | 'video' | 'noc' | 'security' | 'trustbroker' | 'connectivity' | 'capacity' | 'gren' | 'aup' | 'infrastructure'; art: ArtName; fallback?: string };
export const CMS_PANELS: Record<'about' | 'community', Def[]> = {
  about: [
    { key: 'corporate', match: 'corporate', tone: 'identity', art: 'corporate' },
    { key: 'secretariat', match: 'secretariat', tone: 'noc', art: 'secretariat' },
    { key: 'careers', match: 'careers', tone: 'performance', art: 'careers' },
    { key: 'contact', match: 'contact', tone: 'video', art: 'contact', fallback: '/contact' },
  ],
  community: [
    { key: 'members', match: 'members', tone: 'infrastructure', art: 'members' },
    { key: 'partners', match: 'partners', tone: 'gren', art: 'partners' },
    { key: 'lists', match: 'list', tone: 'aup', art: 'lists' },
  ],
};
export const MEDIA_PANELS: (Def & { href: string })[] = [
  { key: 'news', match: '', href: '/media-centre/news', tone: 'identity', art: 'news' },
  { key: 'events', match: '', href: '/media-centre/events', tone: 'performance', art: 'events' },
  { key: 'videos', match: '', href: '/media-centre/videos', tone: 'video', art: 'videos' },
  { key: 'photos', match: '', href: '/media-centre/photos', tone: 'noc', art: 'photos' },
  { key: 'resources', match: '', href: '/media-centre/resources', tone: 'gren', art: 'resources' },
  { key: 'newsletters', match: '', href: '/newsletters', tone: 'aup', art: 'newsletters' },
];
