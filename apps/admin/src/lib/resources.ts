// One place that describes every content type. The generic list + editor screens are rendered from this.

export type FieldType =
  | 'text' | 'textarea' | 'richtext' | 'pagebody' | 'number' | 'date' | 'datetime'
  | 'select' | 'combobox' | 'multiselect' | 'boolean' | 'media' | 'tags' | 'i18n' | 'relation' | 'password' | 'email' | 'url';

export interface Option { value: string; label: string }
export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: Option[];
  relation?: { resource: string; label: (row: any) => string };
  help?: string;
  placeholder?: string;
  side?: boolean;        // render in the right-hand column
  readOnly?: boolean;    // shown, never sent
  createOnly?: boolean;  // only sent when creating
  default?: any;
  nullable?: boolean;    // empty -> null (default true for non-required text)
  onlyCreate?: boolean;  // only shown when creating
  imagesOnly?: boolean;  // media field
}
export interface ColumnDef { key: string; label: string; kind?: 'text' | 'status' | 'locale' | 'date' | 'bool' | 'mono' | 'i18n' }
export interface FilterDef { key: string; label: string; options: Option[] }
export interface ResourceDef {
  key: string;            // URL segment and API route (/admin/<key>)
  label: string;
  singular: string;
  group: string;
  icon: string;
  translated?: boolean;
  hasStatus?: boolean;
  titleField: string;
  columns: ColumnDef[];
  fields: FieldDef[];
  filters?: FilterDef[];
  search?: boolean;
  array?: boolean;        // API returns a plain array (no pagination)
  noCreate?: boolean;
  noDelete?: boolean;
  adminOnly?: boolean;
  csvExport?: string;
  description?: string;
  actions?: { label: string; href: string; icon: string }[]; // extra buttons in the list header
}

export const LOCALES = [
  { key: 'en', label: 'EN', name: 'English' },
  { key: 'fr', label: 'FR', name: 'Français' },
  { key: 'pt', label: 'PT', name: 'Português' },
] as const;
export type LocaleKey = (typeof LOCALES)[number]['key'];

export const STATUS_OPTIONS: Option[] = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'ARCHIVED', label: 'Archived' },
];

// ---- reusable fields
const slug: FieldDef = { name: 'slug', label: 'URL slug', type: 'text', side: true, help: 'Leave empty to generate from the title.' };
const status: FieldDef = { name: 'status', label: 'Status', type: 'select', options: STATUS_OPTIONS, required: true, default: 'DRAFT', side: true };
const publishedAt: FieldDef = { name: 'publishedAt', label: 'Publish date', type: 'datetime', side: true, help: 'Scheduled items go live at this time.' };
const cover = (name = 'coverImageId', label = 'Cover image'): FieldDef => ({ name, label, type: 'media', side: true, imagesOnly: true });
const body = (label = 'Content', required = true): FieldDef => ({ name: 'body', label, type: 'richtext', required });
const sortOrder: FieldDef = { name: 'sortOrder', label: 'Sort order', type: 'number', default: 0, side: true, help: 'Lower numbers appear first.' };

const COL = {
  title: { key: 'title', label: 'Title' } as ColumnDef,
  name: { key: 'name', label: 'Name' } as ColumnDef,
  status: { key: 'status', label: 'Status', kind: 'status' } as ColumnDef,
  locale: { key: 'locale', label: 'Lang', kind: 'locale' } as ColumnDef,
  published: { key: 'publishedAt', label: 'Published', kind: 'date' } as ColumnDef,
};

const flow = (extra: Partial<ResourceDef> & Pick<ResourceDef, 'key' | 'label' | 'singular' | 'group' | 'icon' | 'titleField' | 'columns' | 'fields'>): ResourceDef =>
  ({ translated: true, hasStatus: true, search: true, ...extra });

export const RESOURCES: ResourceDef[] = [
  // ------------------------------------------------------------------ Content
  flow({
    key: 'hero-slides', label: 'Hero slides', singular: 'hero slide', group: 'Content', icon: 'GalleryHorizontal', titleField: 'title',
    description: 'The rotating banner at the top of the home page. Only published slides appear, lowest sort order first.',
    actions: [{ label: 'Carousel settings', href: '/settings/hero', icon: 'SlidersHorizontal' }],
    columns: [COL.title, COL.status, COL.locale, { key: 'sortOrder', label: 'Order' }],
    fields: [
      { name: 'title', label: 'Headline', type: 'text', required: true },
      { name: 'text', label: 'Text', type: 'textarea', help: 'One or two sentences shown under the headline.' },
      { name: 'ctaLabel', label: 'Button label', type: 'text', placeholder: 'Our services' },
      { name: 'ctaUrl', label: 'Button link', type: 'text', placeholder: '/services', help: 'Inside the site: /services (the language is added automatically). Elsewhere: https://…' },
      { name: 'imageId', label: 'Image', type: 'media', side: true, imagesOnly: true, help: 'Wide photos work best (1600 px or more). Avoid images that already contain text: the headline sits on top of the image.' },
      { name: 'sortOrder', label: 'Sort order', type: 'number', default: 10, side: true, help: 'Lower numbers come first.' },
      status,
    ],
  }),
  flow({
    key: 'news', label: 'News', singular: 'news article', group: 'Content', icon: 'Newspaper', titleField: 'title',
    columns: [COL.title, COL.status, COL.locale, COL.published],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'excerpt', label: 'Excerpt', type: 'textarea', help: 'Short summary shown in listings.' },
      body(),
      status, publishedAt, slug, cover(), { name: 'tags', label: 'Tags', type: 'tags', side: true },
    ],
  }),
  flow({
    key: 'events', label: 'Events', singular: 'event', group: 'Content', icon: 'CalendarDays', titleField: 'title',
    columns: [COL.title, COL.status, COL.locale, { key: 'startsAt', label: 'Starts', kind: 'date' }],
    filters: [{ key: 'when', label: 'When', options: [{ value: 'upcoming', label: 'Upcoming' }, { value: 'past', label: 'Past' }] }],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'excerpt', label: 'Excerpt', type: 'textarea' },
      body(),
      { name: 'startsAt', label: 'Starts', type: 'datetime', side: true },
      { name: 'endsAt', label: 'Ends', type: 'datetime', side: true },
      { name: 'location', label: 'Location', type: 'text', side: true },
      { name: 'sections', label: 'Sections (JSON)', type: 'textarea', help: 'Optional: [{"heading":"…","body":"…"}] shown below the event content.' },
      { name: 'schedule', label: 'Schedule (JSON)', type: 'textarea', help: 'Optional: [{"time":"09:00","session":"…","description":"…","speaker":"…"}] or "speakers":[{"name":"…","role":"…"}].' },
      { name: 'time', label: 'Time', type: 'text', side: true, placeholder: '09:00 - 17:00 GMT' },
      { name: 'organiser', label: 'Organiser', type: 'text', side: true },
      { name: 'registrationUrl', label: 'Registration URL', type: 'url', side: true },
      status, publishedAt, slug, cover(), { name: 'tags', label: 'Tags', type: 'tags', side: true },
    ],
  }),
  flow({
    key: 'newsletters', label: 'Newsletters', singular: 'newsletter article', group: 'Content', icon: 'Mail', titleField: 'title',
    columns: [COL.title, COL.status, COL.locale, COL.published],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      body(),
      { name: 'issueId', label: 'Issue', type: 'relation', side: true, relation: { resource: 'newsletter-issues', label: (r) => r.label } },
      status, publishedAt, slug, cover(),
    ],
  }),
  {
    key: 'newsletter-issues', label: 'Newsletter issues', singular: 'issue', group: 'Content', icon: 'Layers', titleField: 'label', search: false,
    columns: [{ key: 'label', label: 'Issue' }, { key: 'year', label: 'Year' }, { key: 'month', label: 'Month' }],
    fields: [
      { name: 'label', label: 'Label', type: 'text', required: true, placeholder: '2024 Q3' },
      { name: 'year', label: 'Year', type: 'number', required: true },
      { name: 'month', label: 'Month', type: 'number', help: 'Optional (1–12). Quarterly issues use the first month of the quarter.' },
    ],
  },
  flow({
    key: 'pages', label: 'Pages', singular: 'page', group: 'Content', icon: 'FileText', titleField: 'title',
    columns: [COL.title, { key: 'path', label: 'Path', kind: 'mono' }, COL.status, COL.locale],
    filters: [{ key: 'section', label: 'Section', options: [
      { value: 'ati', label: 'ATI' }, { value: 'orcid-waca', label: 'ORCID WACA' }, { value: 'africaconnect4', label: 'AfricaConnect4' }, { value: 'women-in-wacren', label: 'Women in WACREN' },
    ] }],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'summary', label: 'Summary', type: 'textarea' },
      { name: 'headline', label: 'Headline', type: 'text', help: 'Service pages: the line under the title. Leave empty to keep the built-in text.' },
      { name: 'highlights', label: 'Highlights (one per line)', type: 'textarea', help: 'Service pages: checklist shown on cards and the detail page.' },
      { name: 'audience', label: 'Audience (one per line)', type: 'textarea', help: 'Service pages: who this service is for.' },
      { name: 'sections', label: 'Sections (JSON)', type: 'textarea', help: 'Service pages: [{"heading":"…","paragraphs":["…","…"]}] — leave empty to keep the built-in sections.' },
      { name: 'body', label: 'Content', type: 'pagebody', required: true, help: 'Imported pages use custom layout markup: edit those in HTML mode to keep the layout.' },
      { name: 'path', label: 'Path', type: 'text', required: true, side: true, placeholder: 'services/hosting', help: 'URL path without language, no leading slash.' },
      status, publishedAt,
      { name: 'section', label: 'Section', type: 'select', side: true, options: [
        { value: '', label: 'None' }, { value: 'ati', label: 'ATI' }, { value: 'orcid-waca', label: 'ORCID WACA' }, { value: 'africaconnect4', label: 'AfricaConnect4' }, { value: 'women-in-wacren', label: 'Women in WACREN' },
      ] },
      { name: 'parentPath', label: 'Parent path', type: 'text', side: true },
      cover('heroImageId', 'Hero image'),
      sortOrder,
    ],
  }),
  flow({
    key: 'jobs', label: 'Jobs', singular: 'job', group: 'Content', icon: 'Briefcase', titleField: 'title',
    columns: [COL.title, { key: 'department', label: 'Department' }, COL.status, COL.locale, { key: 'closesAt', label: 'Closes', kind: 'date' }],
    filters: [{ key: 'open', label: 'Open', options: [{ value: 'true', label: 'Open only' }] }],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'department', label: 'Department', type: 'combobox', side: true, options: [
        { value: 'Secretariat', label: 'Secretariat' },
        { value: 'Network & Systems Operations', label: 'Network & Systems Operations' },
        { value: 'Communications & Marketing', label: 'Communications & Marketing' },
        { value: 'Finance & Administration', label: 'Finance & Administration' },
        { value: 'Governance & Consulting', label: 'Governance & Consulting' },
      ] },
      body('Description'),
      { name: 'closesAt', label: 'Closing date', type: 'datetime', side: true },
      { name: 'applyUrl', label: 'Apply URL', type: 'url', side: true },
      status, publishedAt, slug,
    ],
  }),
  flow({
    key: 'videos', label: 'Videos', singular: 'video', group: 'Content', icon: 'Video', titleField: 'title',
    columns: [COL.title, COL.status, COL.locale, COL.published],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'videoUrl', label: 'Video URL', type: 'url', required: true, placeholder: 'https://youtu.be/…' },
      { name: 'description', label: 'Description', type: 'textarea' },
      status, publishedAt, slug, cover('thumbnailId', 'Thumbnail'),
    ],
  }),
  flow({
    key: 'resources', label: 'Resources', singular: 'resource', group: 'Content', icon: 'FolderOpen', titleField: 'title',
    columns: [COL.title, COL.status, COL.locale, COL.published],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'fileId', label: 'File', type: 'media', help: 'Upload or pick the document (PDF, Office file…).' },
      { name: 'externalUrl', label: 'External URL', type: 'url', help: 'Use instead of a file when the document is hosted elsewhere.' },
      { name: 'categoryId', label: 'Category', type: 'relation', side: true, relation: { resource: 'resource-categories', label: (r) => r.names?.en ?? r.slug } },
      status, publishedAt, slug,
    ],
  }),
  {
    key: 'resource-categories', label: 'Resource categories', singular: 'category', group: 'Content', icon: 'Tags', titleField: 'slug', search: false,
    columns: [{ key: 'slug', label: 'Slug', kind: 'mono' }, { key: 'names', label: 'Name', kind: 'i18n' }],
    fields: [
      { name: 'slug', label: 'Slug', type: 'text', required: true },
      { name: 'names', label: 'Name', type: 'i18n', required: true },
    ],
  },
  {
    key: 'tags', label: 'Tags', singular: 'tag', group: 'Content', icon: 'Hash', titleField: 'name',
    search: true,
    columns: [COL.name, { key: 'slug', label: 'Slug', kind: 'mono' }, COL.locale],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'text', help: 'Leave empty to generate from the name.' },
      { name: 'locale', label: 'Language', type: 'select', required: true, default: 'en', options: LOCALES.map((l) => ({ value: l.key, label: l.name })) },
    ],
  },

  // ------------------------------------------------------------------ Organisation
  flow({
    key: 'members', label: 'Members & partners', singular: 'member', group: 'Organisation', icon: 'Building2', titleField: 'name',
    columns: [COL.name, { key: 'kind', label: 'Kind' }, { key: 'country', label: 'Country' }, COL.status, COL.locale],
    filters: [{ key: 'kind', label: 'Kind', options: [{ value: 'member', label: 'Members' }, { value: 'partner', label: 'Partners' }] }],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'body', label: 'Description', type: 'richtext', required: false },
      { name: 'kind', label: 'Kind', type: 'select', required: true, default: 'MEMBER', side: true, options: [{ value: 'MEMBER', label: 'Member' }, { value: 'PARTNER', label: 'Partner' }] },
      { name: 'tier', label: 'Tier', type: 'select', side: true, options: [{ value: '', label: 'Member (default)' }, { value: 'NREN', label: 'NREN Member' }, { value: 'PREMIUM', label: 'Premium Associate' }], help: 'Shown on the members directory and detail page.' },
      { name: 'country', label: 'Country', type: 'text', side: true },
      { name: 'websiteUrl', label: 'Website', type: 'url', side: true },
      cover('logoId', 'Logo'), sortOrder, status, slug,
    ],
  }),
  flow({
    key: 'team', label: 'Team', singular: 'team member', group: 'Organisation', icon: 'Users', titleField: 'name',
    columns: [COL.name, { key: 'position', label: 'Position' }, { key: 'groups', label: 'Groups' }, COL.status, COL.locale],
    filters: [{ key: 'group', label: 'Group', options: [{ value: 'governance', label: 'Governance' }, { value: 'secretariat', label: 'Secretariat' }] }],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'position', label: 'Position', type: 'text' },
      { name: 'body', label: 'Biography', type: 'richtext', required: false },
      { name: 'groups', label: 'Groups', type: 'multiselect', required: true, default: ['SECRETARIAT'], side: true, options: [{ value: 'SECRETARIAT', label: 'Secretariat' }, { value: 'GOVERNANCE', label: 'Governance' }], help: 'Tick every group this person belongs to (e.g. the CEO is in both Governance and the Secretariat).' },
      cover('photoId', 'Photo'), sortOrder, status, slug,
    ],
  }),
  flow({
    key: 'directors', label: 'Directors', singular: 'director', group: 'Organisation', icon: 'Award', titleField: 'name',
    columns: [COL.name, { key: 'position', label: 'Position' }, { key: 'current', label: 'Current', kind: 'bool' }, COL.status, COL.locale],
    filters: [{ key: 'current', label: 'Board', options: [{ value: 'true', label: 'Current' }, { value: 'false', label: 'Previous' }] }],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'position', label: 'Position', type: 'text', placeholder: 'Chair, Member…' },
      { name: 'body', label: 'Biography', type: 'richtext', required: false },
      { name: 'country', label: 'Country', type: 'text', side: true },
      { name: 'current', label: 'Current board member', type: 'boolean', default: true, side: true },
      cover('photoId', 'Photo'), sortOrder, status, slug,
    ],
  }),
  flow({
    key: 'projects', label: 'Projects', singular: 'project', group: 'Organisation', icon: 'Rocket', titleField: 'title',
    columns: [COL.title, COL.status, COL.locale],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'summary', label: 'Summary', type: 'textarea' },
      { name: 'highlights', label: 'Highlights (one per line)', type: 'textarea', help: 'Short key points shown as a checklist on the homepage, e.g. "EU-funded, 2023–2027". Up to 4 are shown.' },
      { name: 'period', label: 'Period', type: 'text', side: true, placeholder: '2024 – Present' },
      { name: 'partners', label: 'Partners', type: 'text', side: true },
      { name: 'websiteUrl', label: 'Website', type: 'url', side: true },
      { name: 'displayStatus', label: 'Project status', type: 'select', side: true, options: [{ value: '', label: 'Active (default)' }, { value: 'Active', label: 'Active' }, { value: 'Completed', label: 'Completed' }] },
      body(), status, slug, cover(),
    ],
  }),
  flow({
    key: 'programmes', label: 'Programmes', singular: 'programme', group: 'Organisation', icon: 'GraduationCap', titleField: 'title',
    columns: [COL.title, COL.status, COL.locale],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'summary', label: 'Summary', type: 'textarea' },
      { name: 'focus', label: 'Focus', type: 'text', side: true, placeholder: 'Open Science & Repositories' },
      { name: 'highlights', label: 'Highlights (one per line)', type: 'textarea' },
      { name: 'websiteUrl', label: 'Website', type: 'url', side: true },
      { name: 'displayStatus', label: 'Programme status', type: 'select', side: true, options: [{ value: '', label: 'Active (default)' }, { value: 'Active', label: 'Active' }, { value: 'Completed', label: 'Completed' }] },
      body(), status, slug, cover(),
    ],
  }),

  // ------------------------------------------------------------------ Inbox
  {
    key: 'contact-messages', label: 'Messages', singular: 'message', group: 'Inbox', icon: 'Inbox', titleField: 'subject', noCreate: true,
    columns: [{ key: 'name', label: 'From' }, { key: 'email', label: 'Email' }, { key: 'subject', label: 'Subject' }, COL.locale, { key: 'handled', label: 'Handled', kind: 'bool' }, { key: 'createdAt', label: 'Received', kind: 'date' }],
    filters: [{ key: 'handled', label: 'State', options: [{ value: 'false', label: 'Unhandled' }, { value: 'true', label: 'Handled' }] }],
    description: 'Submissions from the website contact form.',
    fields: [
      { name: 'name', label: 'Name', type: 'text', readOnly: true },
      { name: 'email', label: 'Email', type: 'email', readOnly: true },
      { name: 'subject', label: 'Subject', type: 'text', readOnly: true },
      { name: 'message', label: 'Message', type: 'textarea', readOnly: true },
      { name: 'locale', label: 'Language', type: 'text', readOnly: true, side: true },
      { name: 'handled', label: 'Handled', type: 'boolean', side: true },
    ],
  },
  {
    key: 'subscribers', label: 'Subscribers', singular: 'subscriber', group: 'Inbox', icon: 'BellRing', titleField: 'email', search: true,
    csvExport: 'admin/export/subscribers.csv',
    columns: [{ key: 'email', label: 'Email' }, COL.locale, { key: 'createdAt', label: 'Subscribed', kind: 'date' }],
    fields: [
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'locale', label: 'Language', type: 'select', default: 'en', options: LOCALES.map((l) => ({ value: l.key, label: l.name })) },
    ],
  },

  // ------------------------------------------------------------------ Settings
  {
    key: 'redirects', label: 'Redirects', singular: 'redirect', group: 'Settings', icon: 'CornerUpRight', titleField: 'from', search: true,
    description: 'Send visitors from an old URL to its new location.',
    columns: [{ key: 'from', label: 'From', kind: 'mono' }, { key: 'to', label: 'To', kind: 'mono' }, { key: 'status', label: 'Code' }],
    fields: [
      { name: 'from', label: 'From path', type: 'text', required: true, placeholder: '/en/old-page/' },
      { name: 'to', label: 'To path', type: 'text', required: true, placeholder: '/en/new-page/' },
      { name: 'status', label: 'HTTP status', type: 'number', default: 301, help: '301 = permanent, 302 = temporary.' },
    ],
  },
  {
    key: 'users', label: 'Users', singular: 'user', group: 'Settings', icon: 'ShieldCheck', titleField: 'name', adminOnly: true, array: true,
    columns: [{ key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'role', label: 'Role' }, { key: 'active', label: 'Active', kind: 'bool' }, { key: 'createdAt', label: 'Created', kind: 'date' }],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'password', label: 'Password', type: 'password', help: 'At least 8 characters. When editing, leave empty to keep the current password.' },
      { name: 'role', label: 'Role', type: 'select', required: true, default: 'EDITOR', side: true, options: [
        { value: 'ADMIN', label: 'Admin – everything, incl. users' }, { value: 'EDITOR', label: 'Editor – edit, publish, delete' }, { value: 'AUTHOR', label: 'Author – can only save drafts' },
      ] },
      { name: 'active', label: 'Account active', type: 'boolean', default: true, side: true },
    ],
  },
];

export const RESOURCE_MAP = Object.fromEntries(RESOURCES.map((r) => [r.key, r])) as Record<string, ResourceDef>;
export const GROUPS = ['Content', 'Organisation', 'Inbox', 'Settings'];
