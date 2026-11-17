import type { Locale } from './i18n';

/** Headings and one-line headlines for section index pages (About us, Community, Media centre). */
export type PanelKey = 'corporate' | 'secretariat' | 'careers' | 'contact' | 'members' | 'partners' | 'lists' | 'news' | 'events' | 'videos' | 'photos' | 'resources' | 'newsletters';
export type IndexKey = 'about' | 'community' | 'media';

export const INDEX_HEADS: Record<Locale, { heads: Record<IndexKey, { title: string }>; learn: string; panels: Record<PanelKey, string> }> = {
  en: {
    learn: 'Learn more',
    heads: { about: { title: 'The people behind the network.' }, community: { title: 'Stronger together.' }, media: { title: 'Stories, moments and resources.' } },
    panels: { corporate: 'Who we are.\nWhat we stand for.', secretariat: 'The team\nbehind the network.', careers: 'Work with us.\nShape what is next.', contact: 'Questions?\nWe are here to help.', members: 'National networks.\nOne community.', partners: 'Better\ntogether.', lists: 'Stay in\nthe loop.', news: 'The latest\nfrom WACREN.', events: 'Join us, in person\nor online.', videos: 'Watch\nand learn.', photos: 'Moments\nfrom the field.', resources: 'Reports, guides\nand more.', newsletters: 'Delivered\nto your inbox.' },
  },
  fr: {
    learn: 'En savoir plus',
    heads: { about: { title: 'Les personnes derrière le réseau.' }, community: { title: 'Plus forts ensemble.' }, media: { title: 'Histoires, moments et ressources.' } },
    panels: { corporate: 'Qui nous sommes.\nCe qui nous guide.', secretariat: 'L’équipe\nderrière le réseau.', careers: 'Travaillez avec nous.\nFaçonnez la suite.', contact: 'Une question ?\nNous sommes là.', members: 'Réseaux nationaux.\nUne communauté.', partners: 'Mieux\nensemble.', lists: 'Restez\ninformés.', news: 'Les dernières\nnouvelles de WACREN.', events: 'Rejoignez-nous, sur place\nou en ligne.', videos: 'Regarder\net apprendre.', photos: 'Des moments\nsur le terrain.', resources: 'Rapports, guides\net plus encore.', newsletters: 'Dans votre\nboîte de réception.' },
  },
  pt: {
    learn: 'Saiba mais',
    heads: { about: { title: 'As pessoas por trás da rede.' }, community: { title: 'Mais fortes juntos.' }, media: { title: 'Histórias, momentos e recursos.' } },
    panels: { corporate: 'Quem somos.\nO que nos move.', secretariat: 'A equipa\npor trás da rede.', careers: 'Trabalhe connosco.\nMolde o futuro.', contact: 'Dúvidas?\nEstamos aqui para ajudar.', members: 'Redes nacionais.\nUma comunidade.', partners: 'Melhor\njuntos.', lists: 'Fique\npor dentro.', news: 'As últimas\nda WACREN.', events: 'Junte-se a nós, presencialmente\nou online.', videos: 'Ver\ne aprender.', photos: 'Momentos\ndo terreno.', resources: 'Relatórios, guias\ne mais.', newsletters: 'Na sua\ncaixa de entrada.' },
  },
};
