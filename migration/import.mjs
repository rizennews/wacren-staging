// Imports the scraped WACREN data (data/raw + data/media) into the new API.
//
//   node import.mjs                      import everything
//   node import.mjs --dry-run            build every payload, write data/import-preview/, call nothing
//   node import.mjs --only media,news    only some stages (see STAGES below)
//
// Env (or ../apps/api/.env): API_URL (default http://localhost:4000/api/v1), ADMIN_EMAIL, ADMIN_PASSWORD
// Safe to re-run: media is matched by legacyUrl, content is created or (on slug/path conflict) updated.
//
// NOTE: image/file URLs inside imported bodies are absolute and use the API's PUBLIC_API_URL, so set that to its
// final public address BEFORE the production import.
import { readFile, readdir, writeFile, mkdir, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';

// ------------------------------------------------------------------ config
const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const ONLY = args.includes('--only') ? new Set(args[args.indexOf('--only') + 1].split(',')) : null;
const want = (stage) => !ONLY || ONLY.has(stage);

const envFile = path.resolve('../apps/api/.env');
const fileEnv = existsSync(envFile) ? Object.fromEntries(readFileSync(envFile, 'utf8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)])) : {};
const env = (k, d) => process.env[k] ?? fileEnv[k] ?? d;
const API = env('API_URL', `http://localhost:${env('PORT', 4000)}/api/v1`);
const ADMIN_EMAIL = env('ADMIN_EMAIL'), ADMIN_PASSWORD = env('ADMIN_PASSWORD');

const RAW = path.resolve('data/raw');
const MEDIA_DIR = path.resolve('data/media');
const SITE = 'https://wacren.net';
const UPLOADS = `${SITE}/wp-content/uploads/`;
const LOCALE = 'en';

const report = { startedAt: new Date().toISOString(), dryRun: DRY, api: API, stages: {}, warnings: [], assumptions: [] };
const warn = (m) => { report.warnings.push(m); };
const stat_ = (stage) => (report.stages[stage] ??= { created: 0, updated: 0, skipped: 0, failed: 0, errors: [] });

// ------------------------------------------------------------------ http
let token = '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(method, p, { body, form, expect404 } = {}) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const headers = token ? { authorization: `Bearer ${token}` } : {};
    if (body) headers['content-type'] = 'application/json';
    let res;
    try { res = await fetch(API + p, { method, headers, body: form ?? (body ? JSON.stringify(body) : undefined) }); }
    catch (e) { await sleep(1000 * (attempt + 1)); continue; }
    if (res.status === 429) { await sleep((Number(res.headers.get('retry-after')) || 5) * 1000); continue; }
    if (res.status >= 500) { await sleep(1000 * (attempt + 1)); continue; }
    const text = await res.text();
    let json; try { json = JSON.parse(text); } catch { json = text; }
    if (expect404 && res.status === 404) return { status: 404 };
    return { status: res.status, json };
  }
  return { status: 0, json: 'network/server error after retries' };
}

async function pool(items, n, fn) {
  const q = [...items]; let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (q.length) { const it = q.shift(); await fn(it, i++); } }));
}

// ------------------------------------------------------------------ helpers
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&amp;|&#8211;|&#038;/g, '').replace(/[^a-z0-9]+/g, '');
const canon = (u) => { try { return decodeURI(u.split('?')[0].split('#')[0]); } catch { return u.split('?')[0]; } };
const stripArchive = (t) => t.replace(/\s+Archives\s*-\s*WACREN\s*$/i, '').trim();
const readJson = async (f) => JSON.parse(await readFile(f, 'utf8'));
async function loadType(t) {
  const dir = path.join(RAW, t);
  if (!existsSync(dir)) return [];
  const out = [];
  for (const f of (await readdir(dir)).filter((x) => x.endsWith('.json') && !x.startsWith('_'))) out.push(await readJson(path.join(dir, f)));
  return out;
}
// archive/listing pages share a type's URL root (e.g. /en/directors/, /en/newsletter/) – not real entries
const isEntry = (e) => e.slug && e.path.replace(/^\/en\/|\/$/g, '').split('/').length >= 2 || e.type === 'page';

const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', avif: 'image/avif',
  pdf: 'application/pdf', zip: 'application/zip', doc: 'application/msword', csv: 'text/csv', mp4: 'video/mp4',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xls: 'application/vnd.ms-excel', ppt: 'application/vnd.ms-powerpoint' };

// ------------------------------------------------------------------ media registry
const mediaByLegacy = new Map(); // canon(legacyUrl) -> { id, url }
const unmapped = new Set();

function lookupMedia(url) {
  if (!url) return null;
  const c = canon(url.startsWith('//') ? 'https:' + url : url);
  return mediaByLegacy.get(c) ?? mediaByLegacy.get(c.replace(/-\d+x\d+(?=\.\w+$)/, '')) ?? mediaByLegacy.get(c.replace(/-scaled(?=\.\w+$)/, '')) ?? null;
}

async function walk(dir, base = dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith('_')) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full, base)));
    else out.push(path.relative(base, full));
  }
  return out;
}

async function stageMedia() {
  const st = stat_('media');
  const files = await walk(MEDIA_DIR);
  // existing media (for re-runs)
  if (!DRY) {
    for (let page = 1; ; page++) {
      const r = await api('GET', `/admin/media?limit=100&page=${page}`);
      for (const m of r.json.data ?? []) if (m.legacyUrl) mediaByLegacy.set(canon(m.legacyUrl), { id: m.id, url: m.url });
      if (page >= (r.json.meta?.totalPages ?? 1)) break;
    }
  }
  let n = 0;
  await pool(files, 4, async (rel) => {
    const legacy = canon(UPLOADS + rel.split(path.sep).join('/'));
    if (mediaByLegacy.has(legacy)) { st.skipped++; return; }
    const ext = path.extname(rel).slice(1).toLowerCase();
    if (!ext && rel.startsWith('avatar')) { st.skipped++; return; } // WordPress user avatars, not site content
    if (!MIME[ext]) { st.skipped++; warn(`media: unsupported type .${ext} skipped: ${rel}`); return; }
    if (DRY) { mediaByLegacy.set(legacy, { id: 'dry:' + rel, url: `${API.replace(/\/api\/v1$/, '')}/uploads/dry/${rel}` }); st.created++; return; }
    await uploadFile(st, legacy, await readFile(path.join(MEDIA_DIR, rel)), path.basename(rel), ext, rel);
    if (++n % 100 === 0) console.log(`  media ${n}/${files.length}`);
  });
}

async function uploadFile(st, legacy, buf, name, ext, label) {
  if (buf.length > 50 * 1024 * 1024) { st.failed++; st.errors.push(`${label}: >50MB`); return; }
  const form = new FormData();
  form.append('file', new Blob([buf], { type: MIME[ext] }), name);
  form.append('alt', path.basename(name, path.extname(name)).replace(/[-_]+/g, ' '));
  const up = await api('POST', '/admin/media', { form });
  if (up.status !== 201) { st.failed++; st.errors.push(`${label}: upload ${up.status} ${JSON.stringify(up.json).slice(0, 120)}`); return; }
  const patch = await api('PATCH', `/admin/media/${up.json.id}`, { body: { legacyUrl: legacy } });
  if (patch.status !== 200) { st.failed++; st.errors.push(`${label}: legacyUrl ${patch.status}`); return; }
  mediaByLegacy.set(legacy, { id: up.json.id, url: up.json.url });
  st.created++;
}

// Some images are referenced from page bodies or as covers but were never downloaded (thumbnail variants, banners).
// Find them by cleaning every body once, then fetch + upload whatever is missing.
async function stageMediaExtra() {
  const st = stat_('media-extra');
  const types = ['page', 'post', 'news', 'event', 'newsletter', 'job', 'member', 'team_member', 'directors', 'project', 'program', 'video', 'resource'];
  unmapped.clear();
  for (const t of types) for (const e of await loadType(t)) {
    cleanBody(e.html);
    for (const u of [e.ogImage, e.featuredImage, e.heroImage]) if (u && u.startsWith(UPLOADS) && !lookupMedia(u)) unmapped.add(u);
  }
  const missing = [...unmapped];
  unmapped.clear();
  await pool(missing, 4, async (url) => {
    const ext = path.extname(canon(url)).slice(1).toLowerCase();
    if (!MIME[ext]) { st.skipped++; return; }
    const legacy = canon(url);
    if (DRY) { mediaByLegacy.set(legacy, { id: 'dry:extra', url: `${API.replace(/\/api\/v1$/, '')}/uploads/dry/extra` }); st.created++; return; }
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (WACREN-migration)' } }).catch(() => null);
    if (!r || !r.ok) { st.skipped++; warn(`media-extra: could not download ${url} (${r?.status ?? 'network'})`); return; }
    await uploadFile(st, legacy, Buffer.from(await r.arrayBuffer()), path.basename(legacy), ext, url);
  });
}

// ------------------------------------------------------------------ html cleaning
function mapUrl(u) {
  if (!u) return u;
  const m = /^(?:https?:)?\/\/(?:www\.)?wacren\.net(\/[^\s]*)?$/i.exec(u.trim());
  if (!m) return u;
  const p = m[1] || '/';
  if (p.startsWith('/wp-content/uploads/')) {
    const found = lookupMedia(SITE + p);
    if (found) return found.url;
    unmapped.add(SITE + p);
    return u;
  }
  return p; // internal page link -> root-relative
}

function cleanBody(html) {
  if (!html || !html.trim()) return '';
  const $ = cheerio.load(`<div id="__root">${html}</div>`, null, false);
  $('script, style, noscript, link, .sub-hero, .breadcrumbs-container, .meks_ess, .related-posts-section, .blog-post__image, #particles-js').remove();
  $('*').contents().filter((_, n) => n.type === 'comment').remove();
  $('[srcset]').removeAttr('srcset');
  $('*').each((_, el) => {
    for (const a of Object.keys(el.attribs ?? {})) if (a.startsWith('data-') || ['sizes', 'loading', 'decoding', 'fetchpriority'].includes(a)) $(el).removeAttr(a);
  });
  $('[src]').each((_, el) => { $(el).attr('src', mapUrl($(el).attr('src'))); });
  $('a[href]').each((_, el) => { $(el).attr('href', mapUrl($(el).attr('href').trim())); });
  $('[poster]').each((_, el) => { $(el).attr('poster', mapUrl($(el).attr('poster'))); });
  $('[style]').each((_, el) => {
    const s = $(el).attr('style').replace(/url\((['"]?)([^'")]+)\1\)/g, (_m, q, u) => `url(${q}${mapUrl(u)}${q})`);
    $(el).attr('style', s);
  });
  return $('#__root').html().replace(/\n\s*\n+/g, '\n').trim();
}
const textOf = (html) => cheerio.load(`<div>${html}</div>`, null, false).root().text().replace(/\s+/g, ' ').trim();
const excerptOf = (html, n = 220) => { const t = textOf(html); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t || null; };
const coverOf = (e) => lookupMedia(e.ogImage)?.id ?? lookupMedia(e.featuredImage)?.id ?? lookupMedia(e.heroImage)?.id ?? null;
const heroOf = (e) => lookupMedia(e.heroImage)?.id ?? lookupMedia(e.ogImage)?.id ?? lookupMedia(e.featuredImage)?.id ?? null;
const termsOf = (e, prefix) => (e.terms ?? []).filter((t) => t.startsWith(prefix + '-')).map((t) => t.slice(prefix.length + 1));
const dateOrNull = (d) => (d ? new Date(d).toISOString() : null);

// ------------------------------------------------------------------ upsert
const previews = {};
async function upsert(route, stage, payload, key = 'slug') {
  const st = stat_(stage);
  (previews[route] ??= []).push(payload);
  if (DRY) { st.created++; return; }
  const r = await api('POST', `/admin/${route}`, { body: payload });
  if (r.status === 201) { st.created++; return; }
  if (r.status === 409) {
    // exists: find it and update
    const q = payload.title ?? payload.name ?? payload[key];
    const list = await api('GET', `/admin/${route}?locale=${payload.locale ?? LOCALE}&limit=100&q=${encodeURIComponent(String(q).slice(0, 80))}`);
    const hit = (list.json.data ?? []).find((x) => x[key] === payload[key] && x.locale === payload.locale);
    if (hit) {
      const { translationGroupId, ...rest } = payload;
      const u = await api('PATCH', `/admin/${route}/${hit.id}`, { body: rest });
      if (u.status === 200) { st.updated++; return; }
      st.failed++; st.errors.push(`${payload[key]}: update ${u.status} ${JSON.stringify(u.json).slice(0, 150)}`); return;
    }
    st.skipped++; warn(`${route}: conflict but existing row not found for ${payload[key]}`); return;
  }
  st.failed++; st.errors.push(`${payload[key] ?? payload.name}: ${r.status} ${JSON.stringify(r.json).slice(0, 200)}`);
}

async function eachEntry(type, stage, fn, { concurrency = 4 } = {}) {
  const entries = (await loadType(type)).filter(isEntry);
  await pool(entries, concurrency, async (e) => {
    try { await fn(e); } catch (err) { const st = stat_(stage); st.failed++; st.errors.push(`${e.slug}: ${err.message}`); }
  });
  return entries.length;
}

// ------------------------------------------------------------------ people lookups (listing pages hold positions)
function personCards(html) {
  const $ = cheerio.load(html);
  const out = [];
  $('.member-name').each((_, el) => {
    const name = $(el).text().trim();
    const title = $(el).nextAll('.member-title').first().text().trim() || $(el).parent().find('.member-title').first().text().trim();
    if (name) out.push({ name, title });
  });
  return out;
}
async function positionMaps() {
  const docs = [];
  for (const f of ['page/governance', 'page/about-us__secretariat', 'page/previous-board-members', 'directors/directors']) {
    const p = path.join(RAW, f + '.json');
    if (existsSync(p)) docs.push(...personCards((await readJson(p)).html ?? ''));
  }
  const map = new Map();
  for (const d of docs) if (d.title && !map.has(norm(d.name))) map.set(norm(d.name), d.title);
  const find = (name) => {
    const k = norm(name);
    if (map.has(k)) return map.get(k);
    for (const [n, t] of map) if (n.length > 6 && (n.includes(k) || k.includes(n))) return t; // titles/prefixes differ ("Dr." vs "Dr")
    return null;
  };
  return find;
}

async function countryMap() {
  const p = path.join(RAW, 'page/community__members.json');
  const pairs = [];
  if (existsSync(p)) {
    const $ = cheerio.load((await readJson(p)).html ?? '');
    $('li, p').each((_, el) => {
      const m = /^\s*([^-–—]{2,60}?)\s+[-–—]\s+([\p{L}' .,-]{2,40})\s*$/u.exec($(el).text().replace(/\s+/g, ' '));
      if (m) pairs.push([m[1].trim(), m[2].trim()]);
    });
  }
  return (title, slug) => {
    // whole-word match only (so "RIC" does not match "African")
    const tokens = new Set([...title.split(/[^\p{L}\p{N}]+/u), ...slug.split('-')].map(norm).filter(Boolean));
    for (const m of title.matchAll(/\(([^)]+)\)/g)) tokens.add(norm(m[1]));
    for (const [abbr, country] of pairs) {
      const a = norm(abbr);
      if (a.length >= 3 && tokens.has(a)) return country;
    }
    return null;
  };
}

// ------------------------------------------------------------------ stages
const STAGES = {
  media: stageMedia,
  'media-extra': stageMediaExtra,

  async taxonomy() {
    // resource categories (seeded by the API, ensure they exist), tags, newsletter issues
    const st = stat_('taxonomy');
    const cats = await loadType('resource_category');
    for (const c of cats) {
      const slug = c.slug;
      const name = stripArchive(c.title);
      if (DRY) { catIds.set(slug, 'dry:' + slug); continue; }
      const r = await api('POST', '/admin/resource-categories', { body: { slug, names: { en: name, fr: name, pt: name } } });
      if (r.status === 201) st.created++; else if (r.status === 409) st.skipped++; else { st.failed++; st.errors.push(`category ${slug}: ${r.status}`); }
    }
    if (!DRY) { const r = await api('GET', '/resource-categories?limit=200'); for (const c of r.json.data ?? []) catIds.set(c.slug, c.id); }

    for (const t of await loadType('post_tag')) {
      const name = stripArchive(t.title) || t.slug.replace(/-/g, ' ');
      if (DRY) { st.created++; continue; }
      const r = await api('POST', '/admin/tags', { body: { slug: t.slug, name, locale: LOCALE } });
      if (r.status === 201) st.created++; else if (r.status === 409) st.skipped++; else { st.failed++; st.errors.push(`tag ${t.slug}: ${r.status}`); }
    }

    // issues: year parents are only groupings; quarters ("2024-q3") are the real issues
    const slugs = new Set((await loadType('newsletter_issue')).map((i) => i.path.replace(/^\/en\/newsletters\/issue\/|\/$/g, '')));
    const used = new Set();
    for (const a of await loadType('newsletter')) for (const t of termsOf(a, 'newsletter_issue')) used.add(t);
    for (const s of new Set([...slugs, ...used])) {
      const parts = /^(\d{4})-q([1-4])$/i.exec(s.split('/').pop());
      if (!parts) continue; // year-only groupings are skipped
      const year = Number(parts[1]), q = Number(parts[2]), month = (q - 1) * 3 + 1;
      issueKey.set(`${year}-q${q}`, null);
      if (DRY) { issueKey.set(`${year}-q${q}`, `dry:${year}-q${q}`); st.created++; continue; }
      const r = await api('POST', '/admin/newsletter-issues', { body: { year, month, label: `${year} Q${q}` } });
      if (r.status === 201) st.created++; else if (r.status === 409) st.skipped++; else { st.failed++; st.errors.push(`issue ${s}: ${r.status}`); }
    }
    if (!DRY) { const r = await api('GET', '/newsletter-issues?limit=200'); for (const i of r.json.data ?? []) issueKey.set(`${i.year}-q${Math.floor((i.month - 1) / 3) + 1}`, i.id); }
  },

  async pages() {
    const sectionRoots = new Set(['ati', 'orcid-waca', 'africaconnect4', 'women-in-wacren']);
    // listing/hub pages are rebuilt as real routes in the web app; their scraped bodies are stale card lists
    const DRAFT = new Set(['contact', 'media-centre/news', 'media-centre/events', 'media-centre/resources', 'media-centre/videos', 'media-centre/photos', 'media-centre/engage-newsletter', 'newsletters']);
    const entries = [...(await loadType('page')), ...(await loadType('post'))];
    const known = new Set(entries.map((e) => e.path.replace(/^\/en\/?|\/$/g, '')));
    await pool(entries, 4, async (e) => {
      try {
        const p = e.path.replace(/^\/en\/?|\/$/g, '');
        if (!p) { stat_('pages').skipped++; return; } // home: hand-built in the web app
        const segs = p.split('/');
        const parent = segs.length > 1 && known.has(segs.slice(0, -1).join('/')) ? segs.slice(0, -1).join('/') : null;
        const body = cleanBody(e.html);
        const draft = DRAFT.has(p);
        await upsert('pages', 'pages', {
          locale: LOCALE, path: p, title: e.title.replace(/\s+[-–|]\s+WACREN$/i, '') || p,
          summary: excerptOf(body, 200), heroImageId: heroOf(e), body: { format: 'html', content: body },
          section: sectionRoots.has(segs[0]) ? segs[0] : null, parentPath: parent,
          status: draft ? 'DRAFT' : 'PUBLISHED', publishedAt: dateOrNull(e.publishedAt), legacyId: e.wpId,
        }, 'path');
      } catch (err) { const st = stat_('pages'); st.failed++; st.errors.push(`${e.path}: ${err.message}`); }
    });
  },

  async news() {
    await eachEntry('news', 'news', (e) => {
      const body = cleanBody(e.html);
      return upsert('news', 'news', { locale: LOCALE, slug: e.slug, title: e.title, excerpt: excerptOf(body), body, coverImageId: coverOf(e), status: 'PUBLISHED', publishedAt: dateOrNull(e.publishedAt), legacyId: e.wpId });
    });
  },

  async events() {
    let fallback = 0;
    await eachEntry('event', 'events', (e) => {
      const body = cleanBody(e.html);
      fallback++; // the old site never stored a separate event date; its listings showed the post date
      return upsert('events', 'events', { locale: LOCALE, slug: e.slug, title: e.title, excerpt: excerptOf(body), body, coverImageId: coverOf(e), startsAt: dateOrNull(e.publishedAt), status: 'PUBLISHED', publishedAt: dateOrNull(e.publishedAt), legacyId: e.wpId });
    });
    report.assumptions.push(`events: startsAt set to the original post date for all ${fallback} events (the old site stored no separate event date). Editors should correct real dates in the admin.`);
  },

  async newsletters() {
    let noIssue = 0;
    await eachEntry('newsletter', 'newsletters', (e) => {
      const body = cleanBody(e.html);
      const q = termsOf(e, 'newsletter_issue').find((t) => /^\d{4}-q[1-4]$/.test(t));
      if (!q) noIssue++;
      return upsert('newsletters', 'newsletters', { locale: LOCALE, slug: e.slug, title: e.title, body, coverImageId: coverOf(e), issueId: q ? issueKey.get(q) ?? null : null, status: 'PUBLISHED', publishedAt: dateOrNull(e.publishedAt), legacyId: e.wpId });
    });
    if (noIssue) warn(`newsletters: ${noIssue} articles have no issue (quarter) on the old site`);
  },

  async jobs() {
    const cutoff = Date.now() - 90 * 864e5;
    let assumed = 0;
    const departmentOf = (title) => {
      if (/accountant|finance/i.test(title)) return 'Finance & Administration';
      if (/communications|marketing|community manager|public health|women in wacren/i.test(title)) return 'Communications & Marketing';
      if (/noc|sysops|network|engineer|devops|developer|systems/i.test(title)) return 'Network & Systems Operations';
      if (/consultant|board|governance|audit|gpuhpc|modelling|ct0|chief technology/i.test(title)) return 'Governance & Consulting';
      return 'Secretariat';
    };
    await eachEntry('job', 'jobs', (e) => {
      const body = cleanBody(e.html);
      const pub = e.publishedAt ? new Date(e.publishedAt).getTime() : 0;
      // old site had no closing date; treat posts older than 90 days as closed 30 days after posting
      const closesAt = pub && pub < cutoff ? new Date(pub + 30 * 864e5).toISOString() : null;
      if (closesAt) assumed++;
      return upsert('jobs', 'jobs', { locale: LOCALE, slug: e.slug, title: e.title, department: departmentOf(e.title), body, closesAt, status: 'PUBLISHED', publishedAt: dateOrNull(e.publishedAt), legacyId: e.wpId });
    });
    report.assumptions.push(`jobs: the old site stored no closing date; ${assumed} jobs older than 90 days got closesAt = posted date + 30 days so they don't show as open. Review in admin.`);
  },

  async members() {
    const country = await countryMap();
    let withCountry = 0, total = 0;
    await eachEntry('member', 'members', (e) => {
      total++;
      const c = country(e.title, e.slug); if (c) withCountry++;
      const kind = termsOf(e, 'member_category').includes('partners') ? 'PARTNER' : 'MEMBER';
      return upsert('members', 'members', { locale: LOCALE, slug: e.slug, name: e.title, kind, country: c, logoId: coverOf(e), body: cleanBody(e.html) || null, status: 'PUBLISHED', legacyId: e.wpId });
    });
    if (withCountry < total) warn(`members: country detected for ${withCountry}/${total}; fill the rest in admin`);
  },

  async team() {
    const position = await positionMaps();
    let withPos = 0, total = 0, order = 0;
    await eachEntry('team_member', 'team', (e) => {
      total++;
      const pos = position(e.title); if (pos) withPos++;
      const cats = termsOf(e, 'team_member_category');
      const groups = ['SECRETARIAT', 'GOVERNANCE'].filter((g) => cats.includes(g.toLowerCase()));
      return upsert('team', 'team', { locale: LOCALE, slug: e.slug, name: e.title, position: pos, groups: groups.length ? groups : ['SECRETARIAT'], photoId: coverOf(e), body: cleanBody(e.html) || null, sortOrder: order++, status: 'PUBLISHED', legacyId: e.wpId });
    }, { concurrency: 1 });
    if (withPos < total) warn(`team: position found for ${withPos}/${total}; fill the rest in admin`);
  },

  async directors() {
    const position = await positionMaps();
    let withPos = 0, total = 0, order = 0;
    await eachEntry('directors', 'directors', (e) => {
      total++;
      const pos = position(e.title); if (pos) withPos++;
      return upsert('directors', 'directors', { locale: LOCALE, slug: e.slug, name: e.title, position: pos, photoId: coverOf(e), body: cleanBody(e.html) || null, current: true, sortOrder: order++, status: 'PUBLISHED', legacyId: e.wpId });
    }, { concurrency: 1 });
    if (withPos < total) warn(`directors: position found for ${withPos}/${total}; fill the rest in admin`);
  },

  async projects() {
    await eachEntry('project', 'projects', (e) => {
      const body = cleanBody(e.html);
      return upsert('projects', 'projects', { locale: LOCALE, slug: e.slug, title: e.title, summary: excerptOf(body, 200), body, coverImageId: coverOf(e), status: 'PUBLISHED', legacyId: e.wpId });
    });
  },

  async programmes() {
    await eachEntry('program', 'programmes', (e) => {
      const body = cleanBody(e.html);
      return upsert('programmes', 'programmes', { locale: LOCALE, slug: e.slug, title: e.title, summary: excerptOf(body, 200), body, coverImageId: coverOf(e), status: 'PUBLISHED', legacyId: e.wpId });
    });
  },

  async resources() {
    const files = existsSync('data/resource-files.json') ? await readJson('data/resource-files.json') : {};
    await eachEntry('resource', 'resources', (e) => {
      const f = files[e.slug];
      const media = f?.url ? lookupMedia(f.url) : null;
      const external = f?.url && !media ? f.url : null;
      const missing = !media && !external;
      if (missing) warn(`resources: no file found for "${e.title}" – imported as DRAFT`);
      const cat = termsOf(e, 'resource_category')[0];
      return upsert('resources', 'resources', {
        locale: LOCALE, slug: e.slug, title: e.title, fileId: media?.id ?? null, externalUrl: external,
        categoryId: cat ? catIds.get(cat) ?? null : null, status: missing ? 'DRAFT' : 'PUBLISHED', publishedAt: dateOrNull(e.publishedAt), legacyId: e.wpId,
      });
    });
  },

  async videos() {
    // YouTube URLs live on the /media-centre/videos listing, not on the single video pages
    const cards = new Map();
    const lp = path.join(RAW, 'page/media-centre__videos.json');
    if (existsSync(lp)) {
      const $ = cheerio.load((await readJson(lp)).html);
      $('a.media-card').each((_, a) => cards.set(norm($(a).find('h3').text()), $(a).attr('href')));
    }
    await eachEntry('video', 'videos', (e) => {
      const url = cards.get(norm(e.title));
      if (!url) warn(`videos: no video URL found for "${e.title}" – imported as DRAFT`);
      return upsert('videos', 'videos', { locale: LOCALE, slug: e.slug, title: e.title, videoUrl: url ?? 'about:blank', thumbnailId: coverOf(e), status: url ? 'PUBLISHED' : 'DRAFT', publishedAt: dateOrNull(e.publishedAt), legacyId: e.wpId });
    });
  },

  async redirects() {
    // Content URLs keep their old shape, so only archive pages that have no equivalent need a redirect.
    const st = stat_('redirects');
    const rows = [];
    for (const t of ['category', 'author']) for (const e of await loadType(t)) rows.push({ from: e.path, to: '/en/media-centre/news/' });
    for (const e of await loadType('newsletter_issue')) {
      const m = /\/issue\/(\d{4})\/?$/.exec(e.path); if (m) rows.push({ from: e.path, to: '/en/newsletters/' });
    }
    for (const e of await loadType('resource_category')) rows.push({ from: e.path, to: `/en/media-centre/resources/?category=${e.slug}` });
    for (const r of rows) {
      if (DRY) { st.created++; continue; }
      const x = await api('POST', '/admin/redirects', { body: { ...r, status: 301 } });
      if (x.status === 201) st.created++; else if (x.status === 409) st.skipped++; else { st.failed++; st.errors.push(`${r.from}: ${x.status}`); }
    }
  },
};

const catIds = new Map();
const issueKey = new Map();
const ORDER = ['media', 'media-extra', 'taxonomy', 'pages', 'news', 'events', 'newsletters', 'jobs', 'members', 'team', 'directors', 'projects', 'programmes', 'resources', 'videos', 'redirects'];

// ------------------------------------------------------------------ run
console.log(`${DRY ? '[dry-run] ' : ''}importing into ${API}`);
if (!DRY) {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL / ADMIN_PASSWORD');
  const r = await api('POST', '/auth/login', { body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } });
  if (r.status !== 200 && r.status !== 201) throw new Error(`login failed: ${r.status} ${JSON.stringify(r.json)}`);
  token = r.json.accessToken;
}

// the media registry is needed by every stage that references images, so always (re)load it
if (!want('media')) {
  if (!DRY) for (let page = 1; ; page++) {
    const r = await api('GET', `/admin/media?limit=100&page=${page}`);
    for (const m of r.json.data ?? []) if (m.legacyUrl) mediaByLegacy.set(canon(m.legacyUrl), { id: m.id, url: m.url });
    if (page >= (r.json.meta?.totalPages ?? 1)) break;
  } else for (const rel of await walk(MEDIA_DIR)) mediaByLegacy.set(canon(UPLOADS + rel.split(path.sep).join('/')), { id: 'dry:' + rel, url: `${API.replace(/\/api\/v1$/, '')}/uploads/dry/${rel}` });
}
// category ids are needed by resources even when the taxonomy stage is skipped
if (!want('taxonomy') && !DRY) { const r = await api('GET', '/resource-categories?limit=200'); for (const c of r.json.data ?? []) catIds.set(c.slug, c.id); }
if (!want('taxonomy') && DRY) for (const c of await loadType('resource_category')) catIds.set(c.slug, 'dry:' + c.slug);

for (const s of ORDER) {
  if (!want(s)) continue;
  console.log(`> ${s}`);
  const t = Date.now();
  await STAGES[s]();
  const st = report.stages[s];
  if (st) console.log(`  created ${st.created}, updated ${st.updated}, skipped ${st.skipped}, failed ${st.failed}  (${((Date.now() - t) / 1000).toFixed(1)}s)`);
}

if (unmapped.size) { warn(`${unmapped.size} upload URLs in page bodies were not found in data/media and remain pointing at wacren.net (re-run media.mjs)`); report.unmappedMedia = [...unmapped].slice(0, 200); }
report.finishedAt = new Date().toISOString();
await mkdir('data', { recursive: true });
await writeFile('data/import-report.json', JSON.stringify(report, null, 1));
if (DRY) {
  await mkdir('data/import-preview', { recursive: true });
  for (const [route, rows] of Object.entries(previews)) await writeFile(`data/import-preview/${route}.json`, JSON.stringify(rows.slice(0, 5), null, 1));
}
const failed = Object.values(report.stages).reduce((n, s) => n + s.failed, 0);
console.log(`\nDone. ${report.warnings.length} warnings, ${failed} failures. Report: data/import-report.json`);
process.exit(failed ? 1 : 0);
