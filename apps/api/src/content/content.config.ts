export type Q = Record<string, string | undefined>;

export interface ResourceConfig {
  route: string;                    // URL segment: /news, /admin/news
  model: string;                    // Prisma delegate name
  public?: boolean;                 // expose GET list/detail publicly (default true)
  detail?: 'slug' | 'path' | 'none';// public detail style (default slug)
  localized?: boolean;              // has `locale`
  translated?: boolean;             // has `translationGroupId`
  status?: boolean;                 // has `status`
  published?: boolean;              // has `publishedAt`
  tags?: boolean;                   // many-to-many tags
  slugFrom?: string;                // auto-generate slug from this field
  search?: string[];
  include?: any;
  order?: (q: Q) => any;
  filters?: (q: Q) => any;
  yearField?: string;               // date column used by ?year=YYYY; the list's meta.years then lists the years that have content
  maxLimit?: number;
  noCreate?: boolean;               // admin POST handled elsewhere / not allowed
  noDelete?: boolean;               // admin DELETE handled elsewhere
}

const bool = (v?: string) => (v === undefined ? undefined : v === 'true' || v === '1');
const tagFilter = (q: Q) => (q.tag ? { tags: { some: { slug: q.tag } } } : {});
const base = { localized: true, translated: true, status: true } as const;

export const CONFIGS: ResourceConfig[] = [
  { ...base, route: 'news', model: 'news', published: true, yearField: 'publishedAt', tags: true, slugFrom: 'title',
    search: ['title', 'excerpt', 'body'], include: { tags: true },
    order: () => [{ publishedAt: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }], filters: tagFilter },

  { ...base, route: 'events', model: 'event', published: true, yearField: 'startsAt', tags: true, slugFrom: 'title',
    search: ['title', 'excerpt', 'body', 'location'], include: { tags: true },
    order: (q) => (q.when === 'upcoming' ? [{ startsAt: 'asc' }] : [{ startsAt: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }]),
    filters: (q) => ({
      ...tagFilter(q),
      ...(q.when === 'upcoming' && { startsAt: { gte: new Date() } }),
      ...(q.when === 'past' && { startsAt: { lt: new Date() } }),
    }) },

  { ...base, route: 'newsletters', model: 'newsletter', published: true, slugFrom: 'title', maxLimit: 500,
    search: ['title', 'body'], include: { issue: true },
    order: () => [{ publishedAt: { sort: 'desc', nulls: 'last' } }, { title: 'asc' }],
    filters: (q) => ({ ...(q.year && { issue: { year: Number(q.year) } }), ...(q.issue && { issueId: q.issue }) }) },

  { ...base, route: 'jobs', model: 'job', published: true, slugFrom: 'title', search: ['title', 'body'],
    order: () => [{ publishedAt: { sort: 'desc', nulls: 'last' } }, { title: 'asc' }],
    filters: (q) => (q.open === 'true' ? { OR: [{ closesAt: null }, { closesAt: { gte: new Date() } }] } : {}) },

  { ...base, route: 'members', model: 'member', slugFrom: 'name', search: ['name', 'country'],
    order: () => [{ sortOrder: 'asc' }, { name: 'asc' }],
    filters: (q) => ({ ...(q.kind && { kind: q.kind.toUpperCase() }), ...(q.country && { country: q.country }) }) },

  { ...base, route: 'team', model: 'teamMember', slugFrom: 'name', search: ['name', 'position'],
    order: () => [{ sortOrder: 'asc' }, { name: 'asc' }],
    filters: (q) => (q.group ? { groups: { has: q.group.toUpperCase() } } : {}) },

  { ...base, route: 'directors', model: 'director', slugFrom: 'name', search: ['name', 'position', 'country'],
    order: () => [{ sortOrder: 'asc' }, { name: 'asc' }],
    filters: (q) => (q.current !== undefined ? { current: bool(q.current) } : {}) },

  { ...base, route: 'projects', model: 'project', slugFrom: 'title', search: ['title', 'summary', 'body'], order: () => [{ title: 'asc' }] },
  { ...base, route: 'programmes', model: 'programme', slugFrom: 'title', search: ['title', 'summary', 'body'], order: () => [{ title: 'asc' }] },

  { ...base, route: 'resources', model: 'resource', published: true, slugFrom: 'title', search: ['title', 'description'],
    include: { category: true }, order: () => [{ publishedAt: { sort: 'desc', nulls: 'last' } }, { title: 'asc' }],
    filters: (q) => (q.category ? { category: { slug: q.category } } : {}) },

  { ...base, route: 'videos', model: 'video', published: true, slugFrom: 'title', search: ['title', 'description'],
    order: () => [{ publishedAt: { sort: 'desc', nulls: 'last' } }, { title: 'asc' }] },

  { ...base, route: 'pages', model: 'page', published: true, detail: 'path', search: ['title', 'summary', 'path'],
    order: () => [{ section: 'asc' }, { sortOrder: 'asc' }, { path: 'asc' }],
    filters: (q) => ({ ...(q.section && { section: q.section }), ...(q.parent && { parentPath: q.parent }) }) },

  { ...base, route: 'hero-slides', model: 'heroSlide', detail: 'none', search: ['title', 'text'],
    order: () => [{ sortOrder: 'asc' }, { createdAt: 'asc' }], maxLimit: 20 },

  // ---- taxonomy / supporting ----
  { route: 'tags', model: 'tag', localized: true, slugFrom: 'name', detail: 'none', search: ['name', 'slug'], order: () => [{ name: 'asc' }], maxLimit: 500 },
  { route: 'resource-categories', model: 'resourceCategory', detail: 'none', order: () => [{ slug: 'asc' }], maxLimit: 200 },
  { route: 'newsletter-issues', model: 'newsletterIssue', detail: 'none', order: () => [{ year: 'desc' }, { month: 'desc' }], maxLimit: 200,
    filters: (q) => (q.year ? { year: Number(q.year) } : {}) },
  { route: 'redirects', model: 'redirect', detail: 'none', search: ['from', 'to'], order: () => [{ from: 'asc' }], maxLimit: 5000 },
  { route: 'media', model: 'media', detail: 'none', search: ['key', 'alt'], order: () => [{ createdAt: 'desc' }], noCreate: true, noDelete: true,
    filters: (q) => (q.mime ? { mime: { startsWith: q.mime } } : {}) },

  // ---- admin only ----
  { route: 'contact-messages', model: 'contactMessage', public: false, search: ['name', 'email', 'subject', 'message'], order: () => [{ createdAt: 'desc' }], noCreate: true,
    filters: (q) => (q.handled !== undefined ? { handled: bool(q.handled) } : {}) },
  { route: 'subscribers', model: 'subscriber', public: false, search: ['email'], order: () => [{ createdAt: 'desc' }], maxLimit: 10000 },
];
