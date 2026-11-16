# WACREN website rebuild – architecture & route map

## Decisions
| Topic | Decision |
|---|---|
| Backend | Custom API, separate from frontends (Node/TypeScript, NestJS recommended; Postgres + Prisma) |
| Public site | Next.js (App Router), **Tailwind CSS** |
| Admin dashboard | Separate Next.js app, **Tailwind CSS** (shared preset in `packages/ui-config`) |
| Languages | English (default), French, Portuguese – `/en`, `/fr`, `/pt` |
| Migration | All existing EN content (≈800 URLs) imported, incl. media; old URLs 301-redirected |
| Legacy pages | Kept (COVID-19, COPPHA x3, climate, previous board members, etc.) |

## Monorepo layout
```
apps/api      NestJS + Prisma (REST, JWT auth, uploads)
apps/web      Next.js public site (Tailwind)
apps/admin    Next.js admin dashboard (Tailwind)
packages/     shared types (zod schemas / API client), tailwind preset
migration/    scraper + importer (data/raw, data/media)
docs/
```

## Backend
- REST under `/api/v1`. Public: `GET` only, cacheable. Admin: `POST/PUT/PATCH/DELETE` behind JWT + role checks (ADMIN / EDITOR / AUTHOR).
- Every entry is one row per locale, linked by `translationGroupId`. Admin shows a language switcher and "create translation" button. Public endpoints accept `?locale=`; fall back to EN when a translation is missing.
- Status workflow: DRAFT → SCHEDULED → PUBLISHED → ARCHIVED. A cron job publishes SCHEDULED items.
- On publish/update the API calls the web app's `POST /api/revalidate` (shared secret) → Next.js `revalidateTag`, so no rebuilds.
- Media: upload → store (S3-compatible or disk) → resize variants. `Media.legacyUrl` maps old `wp-content/uploads` URLs for the migrated HTML.
- Redirect table + middleware in `web` for all old paths.
- Sanitize rich-text HTML on write (e.g. `sanitize-html`).

### Endpoints (public)
```
GET /news ?page&limit&tag&q&locale         GET /news/:slug
GET /events ?when=upcoming|past            GET /events/:slug
GET /newsletters ?year                     GET /newsletters/:slug      GET /newsletter-issues
GET /jobs                                  GET /jobs/:slug
GET /members ?kind=MEMBER|PARTNER          GET /members/:slug
GET /team ?group=GOVERNANCE|SECRETARIAT    GET /team/:slug
GET /directors ?current=true|false         GET /directors/:slug
GET /projects   /programmes   /videos   /resources ?category
GET /pages/by-path?path=services/hosting
GET /tags  /resource-categories  /redirects  /search?q=
POST /contact        POST /subscribe
```

## Public site routes (`apps/web/app/[locale]/…`)
Home and listing pages are hand-built; static/narrative pages come from `Page` (path-based catch-all `[...path]`).

| Route | Source |
|---|---|
| `/` | custom; latest news, events, members, programmes |
| `/about-us`, `/about-us/corporate-information` | Page |
| `/about-us/secretariat` | TeamMember (SECRETARIAT) |
| `/about-us/careers`, `/about-us/careers/[slug]` | Job |
| `/governance`, `/previous-board-members` | Director (current / previous) |
| `/directors/[slug]`, `/team_member/[slug]` | Director, TeamMember |
| `/network`, `/network/infrastructure-maps`, `/network/global-ren-operations`, `/network/acceptable-use-policy-2026` | Page |
| `/services`, `/services/[slug]` (9 services) | Page |
| `/community`, `/community/members`, `/community/partners`, `/community/lists` | Member / Page |
| `/member/[slug]` | Member |
| `/projects`, `/projects/[slug]` | Project |
| `/programmes`, `/programmes/[slug]` | Programme |
| `/media-centre` | hub |
| `/media-centre/news`, `/news/[slug]` | News |
| `/media-centre/events`, `/event/[slug]` | Event |
| `/media-centre/videos`, `/video/[slug]` | Video |
| `/media-centre/photos` | Media gallery |
| `/media-centre/resources`, `/resource_category/[slug]`, `/resource/[slug]` | Resource |
| `/media-centre/engage-newsletter`, `/newsletters`, `/newsletters/issue/[year]`, `/newsletter/[slug]` | Newsletter |
| `/tag/[slug]` | Tag (news + events) |
| `/contact` | Page + `POST /contact` |
| `/privacy-policy-2` | Page |
| `/wacren-covid-19`, `/wacren-climate`, `/coppha`, `/coppha-peer-review`, `/coppha-open-publishing`, `/women-in-stem`, `/6th-annual-conference-of-wacren-15-19-march-2021` | Page (legacy, kept) |
| `/ati/*` (about-ati, facilitators, training-modules, netsec-forum, contact-us) | Page, section `ati` (own layout) |
| `/orcid-waca/*` (about, ambassadors, waca-community, resources, contact) | Page, section `orcid-waca` |
| `/africaconnect4/*` (connectivity-expansion, climate-data-infrastructure, women-in-stem, cybersecurity-threat-intelligence, capacity-building, contact-us) | Page, section `africaconnect4` |
| `/women-in-wacren/*` (about-wiw, community-wiw, involved-wiw, programmes-wiw) | Page, section `women-in-wacren` |
| `/sitemap.xml`, `/robots.txt`, `/feed.xml` | generated |

Legacy URL shapes (`/en/news/…`, `/en/event/…`, `/en/member/…` etc.) are preserved where they are already clean, so most old URLs need no redirect. Anything that changes goes into the `Redirect` table.

## Admin dashboard (`apps/admin`)
- Login, users & roles (ADMIN only).
- Per-type list (search, filter by status/locale) + editor (rich text, cover image, tags, SEO, locale tabs, schedule).
- Types: News, Events, Newsletters + Issues, Jobs, Members/Partners, Team, Directors, Projects, Programmes, Resources + Categories, Videos, Pages (with section + path), Tags.
- Media library (upload, alt text, reuse).
- Inbox: contact messages, subscribers export, redirects manager.

## Migration (`migration/`)
1. `npm run scrape` – crawls sitemaps → `data/raw/<type>/*.json` (title, slug, html, dates, tags, media list, hreflang alternates).
2. `npm run media` – downloads all referenced uploads → `data/media/`.
3. Importer (next): upload media to storage, create `Media` rows with `legacyUrl`, rewrite URLs in HTML, map each type into its model, create `Redirect`s. Elementor-built pages are imported as sanitized HTML first, then rebuilt by hand as proper React pages where the layout matters.
4. Verify: compare counts per type with the sitemap, crawl new site for broken links.

## Open items
- French/Portuguese: no existing content to migrate (FR/PT sitemaps are empty) – needs translation workflow/owner.
- Hosting targets (API, web, admin, DB, storage) and email provider for contact form/subscribers (Mailchimp today).
