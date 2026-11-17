import type { Locale } from './i18n';

/** Homepage section headers: headline + "Explore all" label, mirroring the services section. */
type Head = { title: string; all: string };
export type SectionKey = 'news' | 'eventsUpcoming' | 'eventsRecent' | 'projects' | 'programmes' | 'members' | 'videos';

export const SECTION_HEADS: Record<Locale, Record<SectionKey, Head>> = {
  en: {
    news: { title: 'Stories from across the network.', all: 'Explore all news' },
    eventsUpcoming: { title: 'Meet us in person and online.', all: 'Explore all events' },
    eventsRecent: { title: 'Moments from our recent events.', all: 'Explore all events' },
    projects: { title: 'Building research networks, together.', all: 'Explore all projects' },
    programmes: { title: 'Programmes that grow people and ideas.', all: 'Explore all programmes' },
    members: { title: 'A network of national networks.', all: 'Explore all members' },
    videos: { title: 'Watch and learn.', all: 'Explore all videos' },
  },
  fr: {
    news: { title: 'Des histoires de tout le réseau.', all: 'Toutes les actualités' },
    eventsUpcoming: { title: 'Retrouvons-nous, en présentiel et en ligne.', all: 'Tous les événements' },
    eventsRecent: { title: 'Retour sur nos derniers événements.', all: 'Tous les événements' },
    projects: { title: 'Construire ensemble des réseaux de recherche.', all: 'Tous les projets' },
    programmes: { title: 'Des programmes qui font grandir personnes et idées.', all: 'Tous les programmes' },
    members: { title: 'Un réseau de réseaux nationaux.', all: 'Tous les membres' },
    videos: { title: 'Regarder et apprendre.', all: 'Toutes les vidéos' },
  },
  pt: {
    news: { title: 'Histórias de toda a rede.', all: 'Todas as notícias' },
    eventsUpcoming: { title: 'Encontre-nos presencialmente e online.', all: 'Todos os eventos' },
    eventsRecent: { title: 'Momentos dos nossos eventos recentes.', all: 'Todos os eventos' },
    projects: { title: 'Construir redes de investigação, em conjunto.', all: 'Todos os projetos' },
    programmes: { title: 'Programas que fazem crescer pessoas e ideias.', all: 'Todos os programas' },
    members: { title: 'Uma rede de redes nacionais.', all: 'Todos os membros' },
    videos: { title: 'Ver e aprender.', all: 'Todos os vídeos' },
  },
};
