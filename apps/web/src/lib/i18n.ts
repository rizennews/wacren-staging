export const LOCALES = ['en', 'fr', 'pt'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_NAMES: Record<Locale, string> = { en: 'English', fr: 'Français', pt: 'Português' };
export const OG_LOCALES: Record<Locale, string> = { en: 'en_US', fr: 'fr_FR', pt: 'pt_PT' };

export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);

/** Prefix an internal path with the locale: lp('fr', '/news/x') -> '/fr/news/x' */
export const lp = (locale: Locale, path = '') => `/${locale}${path === '/' ? '' : path.startsWith('/') || !path ? path : '/' + path}`;

const en = {
  nav: {
    about: 'About us', corporate: 'Corporate information', governance: 'Governance', secretariat: 'Secretariat', careers: 'Careers',
    network: 'Network', infraMaps: 'Infrastructure & maps', globalRen: 'Global REN operations', aup: 'Acceptable use policy',
    services: 'Services', community: 'Community', members: 'Members', partners: 'Partners', lists: 'Mailing lists',
    programmes: 'Programmes', projects: 'Projects', media: 'Media centre', news: 'News', events: 'Events', videos: 'Videos',
    photos: 'Photos', resources: 'Resources', newsletters: 'Newsletters', contact: 'Contact', search: 'Search', menu: 'Menu', close: 'Close', skip: 'Skip to content', social: 'Follow us', newTab: 'opens in a new tab',
  },
  common: {
    readMore: 'Read more', copyLink: 'Copy link', copied: 'Link copied', highlights: 'Highlights', viewAll: 'View all', previous: 'Previous', next: 'Next', home: 'Home', back: 'Back', share: 'Share', tags: 'Tags',
    publishedOn: 'Published', noResults: 'Nothing to show here yet.', download: 'Download', language: 'Language', all: 'All',
    upcoming: 'Upcoming', past: 'Past', searchPlaceholder: 'Search the site…', page: 'Page', location: 'Location', date: 'Date', website: 'Website', country: 'Country',
    englishOnly: 'This content is not available in your language yet and is shown in English.', backToTop: 'Back to top', filterBy: 'Filter by', file: 'File', category: 'Category',
  },
  home: {
    servicesIntro: 'Digital infrastructure that helps research and education go further.',
    servicesPath: 'Connect your institution', servicesHint: 'Explore connectivity, hosting and trusted digital services.',
    membersPath: 'Find your national network', membersHint: 'Meet the research and education networks in our community.',
    resourcesPath: 'Explore our resources', resourcesHint: 'Find publications, reports and practical knowledge.',
    newsIntro: 'Ideas, opportunities and stories from our community.', upcomingEvents: 'Upcoming events', recentEvents: 'Recent events',
    connectTitle: 'Let’s move research and education forward.', connectText: 'Talk to us about services, membership or collaborating with WACREN.',
    heroTitle: 'Connecting research and education across West and Central Africa',
    heroText: 'WACREN designs and delivers digital infrastructure and drives its adoption for West and Central Africa’s research, education and innovation communities.',
    ctaServices: 'Our services', ctaMembers: 'Our members',
    impact: 'Our impact', whatWeDo: 'Services', latestNews: 'Latest news', latestEvents: 'Events', programmes: 'Programmes', members: 'National research & education networks',
    stayInformed: 'Stay informed', stayInformedText: 'Get WACREN news, events and opportunities in your inbox.',
  },
  footer: {
    tagline: 'West and Central African Research and Education Network', explore: 'Explore', rights: 'All rights reserved.',
    privacy: 'Privacy policy', getInTouch: 'Get in touch', sitemap: 'Sitemap', rss: 'RSS feed', more: 'More',
  },
  forms: {
    name: 'Your name', email: 'Email address', subject: 'Subject', message: 'Message', send: 'Send message', sending: 'Sending…',
    sentTitle: 'Message sent', sentText: 'Thank you. We will get back to you shortly.', error: 'Something went wrong. Please try again.',
    subscribe: 'Subscribe', subscribed: 'Thank you for subscribing!', emailPlaceholder: 'you@example.org', required: 'required',
  },
  careers: { open: 'Open positions', closed: 'Past positions', closes: 'Closes', none: 'There are no open positions at the moment.', posted: 'Posted' },
  people: { board: 'Board of Directors', pastBoard: 'Past board members', secretariat: 'Secretariat team', position: 'Position' },
  members: { nrens: 'National research and education networks', partnersTitle: 'Partners and associate members', kind: { MEMBER: 'Member', PARTNER: 'Partner' } },
  newsletters: { issues: 'Issues', year: 'Year', quarter: 'Quarter', allIssues: 'All issues' },
  quick: { open: 'Contact us', close: 'Close contact options', title: 'Get in touch', email: 'Email', call: 'Call', whatsapp: 'WhatsApp', visit: 'Visit us' },
  a11y: { title: 'Accessibility', open: 'Accessibility options', textSize: 'Text size', smaller: 'Smaller text', larger: 'Larger text', underline: 'Underline links', readable: 'Readable font', reset: 'Reset', mode: 'Mode', light: 'Light', dark: 'Dark', auto: 'Auto', toDark: 'Switch to dark mode', toLight: 'Switch to light mode' },
  search: { results: 'Search results', for: 'Results for', empty: 'No results found.', minChars: 'Type at least two characters.', hint: 'Press Enter to search, Esc to close', quick: 'Quick links', types: { news: 'News', events: 'Events', projects: 'Projects', programmes: 'Programmes', resources: 'Resources', jobs: 'Careers', videos: 'Videos', newsletters: 'Newsletters', pages: 'Pages' } },
  errors: { notFound: 'Page not found', notFoundText: 'The page you are looking for does not exist or has moved.', error: 'Something went wrong', errorText: 'We could not load this page. Please try again in a moment.', retry: 'Try again', backHome: 'Back to the home page' },
  contact: { title: 'Contact us', intro: 'Have a question about WACREN, our services or membership? Send us a message.' },
  photos: { title: 'Photo gallery' },
  hero: { label: 'Highlights', prev: 'Previous slide', next: 'Next slide', goTo: 'Go to slide', pause: 'Pause slideshow', play: 'Play slideshow', instructions: 'Use Left and Right arrow keys to change slides, Home or End to jump to the first or last slide, and Space to pause or resume. Tab to the slideshow controls.' },
};

type Dict = typeof en;

const fr: Dict = {
  nav: {
    about: 'À propos', corporate: 'Informations institutionnelles', governance: 'Gouvernance', secretariat: 'Secrétariat', careers: 'Carrières',
    network: 'Réseau', infraMaps: 'Infrastructure et cartes', globalRen: 'Opérations des REN mondiaux', aup: 'Politique d’utilisation acceptable',
    services: 'Services', community: 'Communauté', members: 'Membres', partners: 'Partenaires', lists: 'Listes de diffusion',
    programmes: 'Programmes', projects: 'Projets', media: 'Centre média', news: 'Actualités', events: 'Événements', videos: 'Vidéos',
    photos: 'Photos', resources: 'Ressources', newsletters: 'Lettres d’information', contact: 'Contact', search: 'Rechercher', menu: 'Menu', close: 'Fermer', skip: 'Aller au contenu', social: 'Suivez-nous', newTab: 's’ouvre dans un nouvel onglet',
  },
  common: {
    readMore: 'Lire la suite', copyLink: 'Copier le lien', copied: 'Lien copié', highlights: 'Points clés', viewAll: 'Tout voir', previous: 'Précédent', next: 'Suivant', home: 'Accueil', back: 'Retour', share: 'Partager', tags: 'Mots-clés',
    publishedOn: 'Publié le', noResults: 'Rien à afficher pour le moment.', download: 'Télécharger', language: 'Langue', all: 'Tous',
    upcoming: 'À venir', past: 'Passés', searchPlaceholder: 'Rechercher sur le site…', page: 'Page', location: 'Lieu', date: 'Date', website: 'Site web', country: 'Pays',
    englishOnly: 'Ce contenu n’est pas encore disponible en français et s’affiche en anglais.', backToTop: 'Retour en haut', filterBy: 'Filtrer par', file: 'Fichier', category: 'Catégorie',
  },
  home: {
    servicesIntro: 'Des infrastructures numériques au service de la recherche et de l’éducation.',
    servicesPath: 'Connectez votre institution', servicesHint: 'Découvrez la connectivité, l’hébergement et les services numériques.',
    membersPath: 'Trouvez votre réseau national', membersHint: 'Rencontrez les réseaux de recherche et d’éducation de notre communauté.',
    resourcesPath: 'Explorez nos ressources', resourcesHint: 'Consultez nos publications, rapports et ressources pratiques.',
    newsIntro: 'Idées, opportunités et nouvelles de notre communauté.', upcomingEvents: 'Événements à venir', recentEvents: 'Événements récents',
    connectTitle: 'Faisons avancer la recherche et l’éducation.', connectText: 'Parlons de nos services, de l’adhésion ou d’une collaboration avec WACREN.',
    heroTitle: 'Relier la recherche et l’éducation en Afrique de l’Ouest et du Centre',
    heroText: 'WACREN conçoit et déploie l’infrastructure numérique et en favorise l’adoption au service des communautés de recherche, d’éducation et d’innovation d’Afrique de l’Ouest et du Centre.',
    ctaServices: 'Nos services', ctaMembers: 'Nos membres',
    impact: 'Notre impact', whatWeDo: 'Services', latestNews: 'Dernières actualités', latestEvents: 'Événements', programmes: 'Programmes', members: 'Réseaux nationaux de recherche et d’éducation',
    stayInformed: 'Restez informé', stayInformedText: 'Recevez les actualités, événements et opportunités de WACREN dans votre boîte mail.',
  },
  footer: {
    tagline: 'Réseau de recherche et d’éducation d’Afrique de l’Ouest et du Centre', explore: 'Explorer', rights: 'Tous droits réservés.',
    privacy: 'Politique de confidentialité', getInTouch: 'Nous contacter', sitemap: 'Plan du site', rss: 'Flux RSS', more: 'Plus',
  },
  forms: {
    name: 'Votre nom', email: 'Adresse e-mail', subject: 'Objet', message: 'Message', send: 'Envoyer le message', sending: 'Envoi…',
    sentTitle: 'Message envoyé', sentText: 'Merci. Nous vous répondrons très prochainement.', error: 'Une erreur est survenue. Veuillez réessayer.',
    subscribe: 'S’abonner', subscribed: 'Merci pour votre inscription !', emailPlaceholder: 'vous@exemple.org', required: 'obligatoire',
  },
  careers: { open: 'Postes ouverts', closed: 'Postes passés', closes: 'Clôture', none: 'Aucun poste n’est ouvert pour le moment.', posted: 'Publié le' },
  people: { board: 'Conseil d’administration', pastBoard: 'Anciens membres du conseil', secretariat: 'Équipe du secrétariat', position: 'Fonction' },
  members: { nrens: 'Réseaux nationaux de recherche et d’éducation', partnersTitle: 'Partenaires et membres associés', kind: { MEMBER: 'Membre', PARTNER: 'Partenaire' } },
  newsletters: { issues: 'Numéros', year: 'Année', quarter: 'Trimestre', allIssues: 'Tous les numéros' },
  quick: { open: 'Nous contacter', close: 'Fermer les options de contact', title: 'Contactez-nous', email: 'E-mail', call: 'Appeler', whatsapp: 'WhatsApp', visit: 'Nous rendre visite' },
  a11y: { title: 'Accessibilité', open: 'Options d’accessibilité', textSize: 'Taille du texte', smaller: 'Texte plus petit', larger: 'Texte plus grand', underline: 'Souligner les liens', readable: 'Police lisible', reset: 'Réinitialiser', mode: 'Mode', light: 'Clair', dark: 'Sombre', auto: 'Auto', toDark: 'Passer en mode sombre', toLight: 'Passer en mode clair' },
  search: { results: 'Résultats de recherche', for: 'Résultats pour', empty: 'Aucun résultat.', minChars: 'Saisissez au moins deux caractères.', hint: 'Appuyez sur Entrée pour rechercher, Échap pour fermer', quick: 'Accès rapides', types: { news: 'Actualités', events: 'Événements', projects: 'Projets', programmes: 'Programmes', resources: 'Ressources', jobs: 'Carrières', videos: 'Vidéos', newsletters: 'Lettres d’information', pages: 'Pages' } },
  errors: { notFound: 'Page introuvable', notFoundText: 'La page que vous cherchez n’existe pas ou a été déplacée.', error: 'Une erreur est survenue', errorText: 'Impossible de charger cette page. Veuillez réessayer dans un instant.', retry: 'Réessayer', backHome: 'Retour à l’accueil' },
  contact: { title: 'Contactez-nous', intro: 'Une question sur WACREN, nos services ou l’adhésion ? Envoyez-nous un message.' },
  photos: { title: 'Galerie photos' },
  hero: { label: 'À la une', prev: 'Diapositive précédente', next: 'Diapositive suivante', goTo: 'Aller à la diapositive', pause: 'Mettre le diaporama en pause', play: 'Lancer le diaporama', instructions: 'Utilisez les flèches gauche et droite pour changer de diapositive, Début ou Fin pour atteindre la première ou la dernière, et Espace pour mettre en pause ou reprendre. Tabulation donne accès aux commandes.' },
};

const pt: Dict = {
  nav: {
    about: 'Sobre nós', corporate: 'Informação institucional', governance: 'Governação', secretariat: 'Secretariado', careers: 'Carreiras',
    network: 'Rede', infraMaps: 'Infraestrutura e mapas', globalRen: 'Operações das REN globais', aup: 'Política de utilização aceitável',
    services: 'Serviços', community: 'Comunidade', members: 'Membros', partners: 'Parceiros', lists: 'Listas de correio',
    programmes: 'Programas', projects: 'Projetos', media: 'Centro de media', news: 'Notícias', events: 'Eventos', videos: 'Vídeos',
    photos: 'Fotos', resources: 'Recursos', newsletters: 'Boletins', contact: 'Contacto', search: 'Pesquisar', menu: 'Menu', close: 'Fechar', skip: 'Ir para o conteúdo', social: 'Siga-nos', newTab: 'abre num novo separador',
  },
  common: {
    readMore: 'Ler mais', copyLink: 'Copiar ligação', copied: 'Ligação copiada', highlights: 'Destaques', viewAll: 'Ver tudo', previous: 'Anterior', next: 'Seguinte', home: 'Início', back: 'Voltar', share: 'Partilhar', tags: 'Etiquetas',
    publishedOn: 'Publicado em', noResults: 'Ainda não há nada para mostrar.', download: 'Descarregar', language: 'Idioma', all: 'Todos',
    upcoming: 'Próximos', past: 'Passados', searchPlaceholder: 'Pesquisar no site…', page: 'Página', location: 'Local', date: 'Data', website: 'Website', country: 'País',
    englishOnly: 'Este conteúdo ainda não está disponível em português e é apresentado em inglês.', backToTop: 'Voltar ao topo', filterBy: 'Filtrar por', file: 'Ficheiro', category: 'Categoria',
  },
  home: {
    servicesIntro: 'Infraestruturas digitais que fazem avançar a investigação e a educação.',
    servicesPath: 'Ligue a sua instituição', servicesHint: 'Explore conectividade, alojamento e serviços digitais de confiança.',
    membersPath: 'Encontre a sua rede nacional', membersHint: 'Conheça as redes de investigação e educação da nossa comunidade.',
    resourcesPath: 'Explore os nossos recursos', resourcesHint: 'Encontre publicações, relatórios e conhecimento prático.',
    newsIntro: 'Ideias, oportunidades e notícias da nossa comunidade.', upcomingEvents: 'Próximos eventos', recentEvents: 'Eventos recentes',
    connectTitle: 'Vamos fazer avançar a investigação e a educação.', connectText: 'Fale connosco sobre serviços, adesão ou colaboração com a WACREN.',
    heroTitle: 'Ligar a investigação e a educação na África Ocidental e Central',
    heroText: 'A WACREN concebe e disponibiliza infraestrutura digital e promove a sua adoção pelas comunidades de investigação, educação e inovação da África Ocidental e Central.',
    ctaServices: 'Os nossos serviços', ctaMembers: 'Os nossos membros',
    impact: 'O nosso impacto', whatWeDo: 'Serviços', latestNews: 'Últimas notícias', latestEvents: 'Eventos', programmes: 'Programas', members: 'Redes nacionais de investigação e educação',
    stayInformed: 'Mantenha-se informado', stayInformedText: 'Receba as notícias, eventos e oportunidades da WACREN no seu e-mail.',
  },
  footer: {
    tagline: 'Rede de Investigação e Educação da África Ocidental e Central', explore: 'Explorar', rights: 'Todos os direitos reservados.',
    privacy: 'Política de privacidade', getInTouch: 'Contacte-nos', sitemap: 'Mapa do site', rss: 'Feed RSS', more: 'Mais',
  },
  forms: {
    name: 'O seu nome', email: 'Endereço de e-mail', subject: 'Assunto', message: 'Mensagem', send: 'Enviar mensagem', sending: 'A enviar…',
    sentTitle: 'Mensagem enviada', sentText: 'Obrigado. Responderemos em breve.', error: 'Ocorreu um erro. Por favor, tente novamente.',
    subscribe: 'Subscrever', subscribed: 'Obrigado por subscrever!', emailPlaceholder: 'voce@exemplo.org', required: 'obrigatório',
  },
  careers: { open: 'Vagas abertas', closed: 'Vagas anteriores', closes: 'Termina em', none: 'Não há vagas abertas neste momento.', posted: 'Publicado em' },
  people: { board: 'Conselho de Administração', pastBoard: 'Antigos membros do conselho', secretariat: 'Equipa do secretariado', position: 'Função' },
  members: { nrens: 'Redes nacionais de investigação e educação', partnersTitle: 'Parceiros e membros associados', kind: { MEMBER: 'Membro', PARTNER: 'Parceiro' } },
  newsletters: { issues: 'Edições', year: 'Ano', quarter: 'Trimestre', allIssues: 'Todas as edições' },
  quick: { open: 'Contacte-nos', close: 'Fechar opções de contacto', title: 'Entre em contacto', email: 'E-mail', call: 'Ligar', whatsapp: 'WhatsApp', visit: 'Visite-nos' },
  a11y: { title: 'Acessibilidade', open: 'Opções de acessibilidade', textSize: 'Tamanho do texto', smaller: 'Texto menor', larger: 'Texto maior', underline: 'Sublinhar ligações', readable: 'Tipo de letra legível', reset: 'Repor', mode: 'Modo', light: 'Claro', dark: 'Escuro', auto: 'Auto', toDark: 'Mudar para modo escuro', toLight: 'Mudar para modo claro' },
  search: { results: 'Resultados da pesquisa', for: 'Resultados para', empty: 'Nenhum resultado encontrado.', minChars: 'Escreva pelo menos dois caracteres.', hint: 'Prima Enter para pesquisar, Esc para fechar', quick: 'Ligações rápidas', types: { news: 'Notícias', events: 'Eventos', projects: 'Projetos', programmes: 'Programas', resources: 'Recursos', jobs: 'Carreiras', videos: 'Vídeos', newsletters: 'Boletins', pages: 'Páginas' } },
  errors: { notFound: 'Página não encontrada', notFoundText: 'A página que procura não existe ou foi movida.', error: 'Ocorreu um erro', errorText: 'Não foi possível carregar esta página. Tente novamente dentro de instantes.', retry: 'Tentar novamente', backHome: 'Voltar ao início' },
  contact: { title: 'Contacte-nos', intro: 'Tem uma questão sobre a WACREN, os nossos serviços ou a adesão? Envie-nos uma mensagem.' },
  photos: { title: 'Galeria de fotos' },
  hero: { label: 'Destaques', prev: 'Diapositivo anterior', next: 'Diapositivo seguinte', goTo: 'Ir para o diapositivo', pause: 'Pausar a apresentação', play: 'Iniciar a apresentação', instructions: 'Use as setas esquerda e direita para mudar de diapositivo, Home ou End para ir ao primeiro ou ao último, e Espaço para pausar ou retomar. Use Tab para aceder aos controlos.' },
};

const DICTS: Record<Locale, Dict> = { en, fr, pt };
export const getDict = (locale: Locale): Dict => DICTS[locale];
export type { Dict };

/** Format a date for the given locale */
export const fmtDate = (v: string | null | undefined, locale: Locale) =>
  v ? new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(v)) : '';
