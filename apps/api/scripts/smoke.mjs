// End-to-end smoke test: node scripts/smoke.mjs  (API must be running; uses ADMIN_EMAIL/ADMIN_PASSWORD from .env)
import { readFileSync } from 'node:fs';
const env = Object.fromEntries(readFileSync(new URL('../.env', import.meta.url), 'utf8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const BASE = process.env.API || `http://localhost:${env.PORT || 4000}/api/v1`;
let pass = 0, fail = 0, token = '';
const sfx = Date.now().toString(36);

async function call(method, path, { body, auth = true, form, expect = [200, 201], raw } = {}) {
  const headers = {};
  if (auth && token) headers.authorization = `Bearer ${token}`;
  if (body) headers['content-type'] = 'application/json';
  const r = await fetch(BASE + path, { method, headers, body: form ?? (body ? JSON.stringify(body) : undefined) });
  const text = await r.text();
  let json; try { json = JSON.parse(text); } catch {}
  const ok = [].concat(expect).includes(r.status);
  ok ? pass++ : fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${method.padEnd(6)} ${path.padEnd(52)} ${r.status}${ok ? '' : '  ' + text.slice(0, 200)}`);
  return raw ? text : json;
}

// ---- auth
await call('GET', '/health', { auth: false });
await call('POST', '/auth/login', { auth: false, body: { email: env.ADMIN_EMAIL, password: 'wrong-password' }, expect: 401 });
token = (await call('POST', '/auth/login', { auth: false, body: { email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD } })).accessToken;
await call('GET', '/auth/me');
await call('GET', '/admin/news', { auth: false, expect: 401 });

// ---- users + roles
const u = await call('POST', '/admin/users', { body: { email: `author-${sfx}@test.dev`, name: 'Author', password: 'Author#12345', role: 'AUTHOR' } });
await call('GET', '/admin/users');
await call('GET', `/admin/users/${u.id}`);
const authorTok = (await call('POST', '/auth/login', { auth: false, body: { email: u.email, password: 'Author#12345' } })).accessToken;
const saved = token; token = authorTok;
await call('GET', '/admin/users', { expect: 403 });
const authorNews = await call('POST', '/admin/news', { body: { locale: 'en', title: `Author draft ${sfx}`, body: '<p>x</p>', status: 'PUBLISHED' } });
console.log(authorNews.status === 'DRAFT' ? 'PASS author cannot publish (forced DRAFT)' : 'FAIL author published!'); authorNews.status === 'DRAFT' ? pass++ : fail++;
await call('DELETE', `/admin/news/${authorNews.id}`, { expect: 403 });
token = saved;
await call('DELETE', `/admin/news/${authorNews.id}`);
await call('PATCH', `/admin/users/${u.id}`, { body: { active: false } });
await call('POST', '/auth/login', { auth: false, body: { email: u.email, password: 'Author#12345' }, expect: 401 });
await call('DELETE', `/admin/users/${u.id}`);

// ---- taxonomy
const cats = await call('GET', '/resource-categories');
const cat = cats.data[0];

// ---- generic content: [route, create payload, public key]
const now = new Date().toISOString();
const future = new Date(Date.now() + 864e5 * 30).toISOString();
const past = new Date(Date.now() - 864e5 * 30).toISOString();
const types = [
  ['news', { locale: 'en', title: `Smoke News ${sfx}`, body: '<p>Hello <script>alert(1)</script><b>world</b></p>', excerpt: 'ex', status: 'PUBLISHED', tags: ['Open Science', 'Africa'] }, `/news?tag=africa`],
  ['events', { locale: 'en', title: `Smoke Event ${sfx}`, body: '<p>e</p>', status: 'PUBLISHED', startsAt: future, location: 'Accra', tags: ['Workshop'] }, '/events?when=upcoming'],
  ['jobs', { locale: 'en', title: `Smoke Job ${sfx}`, body: '<p>j</p>', status: 'PUBLISHED', closesAt: future }, '/jobs?open=true'],
  ['members', { locale: 'en', name: `Smoke NREN ${sfx}`, kind: 'MEMBER', country: 'Ghana', status: 'PUBLISHED' }, '/members?kind=member'],
  ['team', { locale: 'en', name: `Smoke Person ${sfx}`, group: 'SECRETARIAT', position: 'Officer', status: 'PUBLISHED' }, '/team?group=secretariat'],
  ['directors', { locale: 'en', name: `Smoke Director ${sfx}`, current: true, status: 'PUBLISHED' }, '/directors?current=true'],
  ['projects', { locale: 'en', title: `Smoke Project ${sfx}`, body: '<p>p</p>', status: 'PUBLISHED' }, '/projects'],
  ['programmes', { locale: 'en', title: `Smoke Programme ${sfx}`, body: '<p>p</p>', status: 'PUBLISHED' }, '/programmes'],
  ['resources', { locale: 'en', title: `Smoke Resource ${sfx}`, status: 'PUBLISHED', categoryId: cat.id, externalUrl: 'https://example.org/a.pdf' }, `/resources?category=${cat.slug}`],
  ['videos', { locale: 'en', title: `Smoke Video ${sfx}`, videoUrl: 'https://youtu.be/xyz', status: 'PUBLISHED' }, '/videos'],
  ['pages', { locale: 'en', path: `smoke/${sfx}`, title: `Smoke Page ${sfx}`, body: { format: 'html', content: '<p>page</p><script>x</script>' }, section: 'ati', status: 'PUBLISHED' }, '/pages?section=ati'],
];

const ISSUE_YEAR = 3000 + Math.floor(Math.random() * 6000);
const issue = await call('POST', '/admin/newsletter-issues', { body: { year: ISSUE_YEAR, month: 1, label: `Jan ${ISSUE_YEAR} ${sfx}` } });
types.push(['newsletters', { locale: 'en', title: `Smoke Newsletter ${sfx}`, body: '<p>n</p>', status: 'PUBLISHED', issueId: issue.id }, `/newsletters?year=${ISSUE_YEAR}`]);

const made = {};
for (const [route, payload, listPath] of types) {
  console.log(`\n--- ${route}`);
  const c = await call('POST', `/admin/${route}`, { body: payload });
  made[route] = c;
  await call('GET', `/admin/${route}`);
  await call('GET', `/admin/${route}?status=published&locale=en&q=smoke`);
  await call('GET', `/admin/${route}/${c.id}`);
  const upd = await call('PATCH', `/admin/${route}/${c.id}`, { body: { ...(c.title ? { title: c.title + ' (edited)' } : { name: c.name + ' (edited)' }) } });
  const list = await call('GET', listPath);
  const found = list.data.find((x) => x.id === c.id);
  console.log(found ? '     PASS public list contains new item' : '     FAIL not in public list'); found ? pass++ : fail++;
  if (route === 'pages') {
    const d = await call('GET', `/pages/by-path?path=/smoke/${sfx}/`);
    const clean = !JSON.stringify(d.body).includes('<script');
    console.log(clean ? '     PASS html sanitized' : '     FAIL script not stripped'); clean ? pass++ : fail++;
  } else {
    const d = await call('GET', `/${route}/${c.slug}`);
    if (route === 'news') { const clean = !d.body.includes('<script'); console.log(clean ? '     PASS html sanitized' : '     FAIL script not stripped'); clean ? pass++ : fail++; }
  }
  await call('GET', `/${route}?q=smoke&page=1&limit=5`);
}
await call('GET', '/events?when=past');
await call('GET', '/news/does-not-exist', { expect: 404 });
await call('GET', '/news?locale=xx', { expect: 400 });
await call('GET', '/pages/by-path?path=nope/nope', { expect: 404 });

// ---- tags / tag update
await call('GET', '/tags');
await call('PATCH', `/admin/news/${made.news.id}`, { body: { tags: ['Replaced Tag'] } });
await call('GET', '/news?tag=replaced-tag');
await call('POST', '/admin/news', { body: { locale: 'en', title: `Dup ${sfx}`, body: '<p>d</p>', slug: made.news.slug }, expect: 409 });
await call('POST', '/admin/news', { body: { locale: 'en', title: 'x', body: 'x', bogusField: 1 }, expect: 400 });
await call('POST', '/admin/news', { body: { locale: 'zz', title: 'x', body: 'x' }, expect: 400 });

// ---- scheduled content visibility
const sched = await call('POST', '/admin/news', { body: { locale: 'en', title: `Scheduled ${sfx}`, status: 'SCHEDULED', publishedAt: future, body: '<p>s</p>' } });
const sched2 = await call('POST', '/admin/news', { body: { locale: 'en', title: `Scheduled due ${sfx}`, status: 'SCHEDULED', publishedAt: past, body: '<p>s</p>' } });
const pubList = await call('GET', `/news?q=Scheduled&limit=50`);
const okS = !pubList.data.some((x) => x.id === sched.id) && pubList.data.some((x) => x.id === sched2.id);
console.log(okS ? 'PASS future-scheduled hidden, due-scheduled shown' : 'FAIL scheduling'); okS ? pass++ : fail++;
await call('GET', `/news/${sched.slug}`, { expect: 404 });
for (const s of [sched, sched2]) await call('DELETE', `/admin/news/${s.id}`);

// ---- publishing always stamps a date, even when the client sends publishedAt: null (blank admin form field)
const pn = await call('POST', '/admin/news', { body: { locale: 'en', title: `Null date ${sfx}`, body: '<p>n</p>', status: 'PUBLISHED', publishedAt: null } });
console.log(pn.publishedAt ? 'PASS create PUBLISHED with null date gets a date' : 'FAIL no publish date on create'); pn.publishedAt ? pass++ : fail++;
const dr = await call('POST', '/admin/news', { body: { locale: 'en', title: `Draft then publish ${sfx}`, body: '<p>n</p>' } });
const pub = await call('PATCH', `/admin/news/${dr.id}`, { body: { status: 'PUBLISHED', publishedAt: null } });
console.log(pub.publishedAt ? 'PASS publishing a draft with null date gets a date' : 'FAIL no publish date on publish'); pub.publishedAt ? pass++ : fail++;
const keep = await call('PATCH', `/admin/news/${dr.id}`, { body: { status: 'PUBLISHED', publishedAt: null } });
console.log(keep.publishedAt === pub.publishedAt ? 'PASS existing publish date is kept' : 'FAIL publish date overwritten'); keep.publishedAt === pub.publishedAt ? pass++ : fail++;
for (const x of [pn, dr]) await call('DELETE', `/admin/news/${x.id}`);

// ---- translations (fr/pt) + fallback
const grp = made.news.translationGroupId;
const fr = await call('POST', '/admin/news', { body: { locale: 'fr', translationGroupId: grp, title: `Actualité ${sfx}`, body: '<p>fr</p>', status: 'PUBLISHED' } });
const pt = await call('POST', '/admin/news', { body: { locale: 'pt', translationGroupId: grp, title: `Notícia ${sfx}`, body: '<p>pt</p>', status: 'PUBLISHED' } });
const viaEn = await call('GET', `/news/${made.news.slug}?locale=fr`);
console.log(viaEn.locale === 'fr' && viaEn.translations.length === 3 ? 'PASS en slug resolves to fr sibling, 3 translations listed' : 'FAIL translation resolve ' + JSON.stringify(viaEn.translations)); viaEn.locale === 'fr' && viaEn.translations.length === 3 ? pass++ : fail++;
const ptList = await call('GET', '/news?locale=pt&limit=100');
const hasPt = ptList.data.some((x) => x.id === pt.id) && !ptList.data.some((x) => x.id === made.news.id);
console.log(hasPt ? 'PASS pt list has pt item, en sibling not duplicated' : 'FAIL pt fallback list'); hasPt ? pass++ : fail++;
const frList = await call('GET', '/news?locale=fr&fallback=false&limit=100');
console.log(frList.data.every((x) => x.locale === 'fr') ? 'PASS fallback=false only fr' : 'FAIL fallback=false'); frList.data.every((x) => x.locale === 'fr') ? pass++ : fail++;
await call('GET', `/admin/news/${made.news.id}`);

// ---- search
const s = await call('GET', `/search?q=Smoke`);
console.log(s.results.length >= 8 ? `PASS search returned ${s.results.length} results across types` : 'FAIL search'); s.results.length >= 8 ? pass++ : fail++;
await call('GET', '/search?q=a');

// ---- site settings (hero carousel)
const st0 = await call('GET', '/settings', { auth: false });
const defOk = st0.hero && typeof st0.hero.autoplay === 'boolean' && st0.hero.intervalSeconds >= 3;
console.log(defOk ? 'PASS public settings expose hero defaults' : 'FAIL settings defaults ' + JSON.stringify(st0)); defOk ? pass++ : fail++;
const before = await call('GET', '/admin/settings/hero');
const put = await call('PUT', '/admin/settings/hero', { body: { intervalSeconds: 11, transition: 'slide', showDots: false } });
const putOk = put.intervalSeconds === 11 && put.transition === 'slide' && put.showDots === false && put.autoplay === before.autoplay && put.height === before.height;
console.log(putOk ? 'PASS partial update changes only the given keys' : 'FAIL partial update ' + JSON.stringify(put)); putOk ? pass++ : fail++;
const st1 = await call('GET', '/settings', { auth: false });
console.log(st1.hero.intervalSeconds === 11 && st1.hero.transition === 'slide' ? 'PASS public settings reflect the change' : 'FAIL public settings stale'); st1.hero.intervalSeconds === 11 ? pass++ : fail++;
await call('PUT', '/admin/settings/hero', { body: { intervalSeconds: 2 }, expect: 400 });
await call('PUT', '/admin/settings/hero', { body: { intervalSeconds: 31 }, expect: 400 });
await call('PUT', '/admin/settings/hero', { body: { transition: 'spin' }, expect: 400 });
await call('PUT', '/admin/settings/hero', { body: { autoplay: 'yes' }, expect: 400 });
await call('PUT', '/admin/settings/hero', { body: [1], expect: 400 });
await call('PUT', '/admin/settings/nope', { body: {}, expect: 404 });
await call('GET', '/admin/settings/nope', { expect: 404 });
await call('PUT', '/admin/settings/hero', { auth: false, body: { autoplay: false }, expect: 401 });
const stAfterBad = await call('GET', '/settings', { auth: false });
console.log(stAfterBad.hero.intervalSeconds === 11 ? 'PASS rejected values were not saved' : 'FAIL invalid value was stored'); stAfterBad.hero.intervalSeconds === 11 ? pass++ : fail++;
const authorSet = (await call('POST', '/admin/users', { body: { email: `set-author-${sfx}@test.dev`, name: 'A', password: 'Author#12345', role: 'AUTHOR' } }));
const aTok = (await call('POST', '/auth/login', { auth: false, body: { email: authorSet.email, password: 'Author#12345' } })).accessToken;
const adminTok = token; token = aTok; await call('PUT', '/admin/settings/hero', { body: { autoplay: false }, expect: 403 }); token = adminTok;
await call('DELETE', `/admin/users/${authorSet.id}`);
await call('PUT', '/admin/settings/hero', { body: before }); // restore
const restored = await call('GET', '/settings', { auth: false });
console.log(JSON.stringify(restored.hero) === JSON.stringify(before) ? 'PASS settings restored' : 'FAIL restore'); JSON.stringify(restored.hero) === JSON.stringify(before) ? pass++ : fail++;

// ---- site settings (social links)
const soc0 = await call('GET', '/settings', { auth: false });
const want = { facebook: 'facebook.com/WACRENinfo', x: 'twitter.com/wacren', linkedin: 'linkedin.com/company/west-and-central', bluesky: 'bsky.app/profile/wacren.bsky.social', mastodon: 'mastodon.social/@WACREN', photos: 'photos.wacren.net', video: 'video.wacren.net' };
const socDef = Object.keys(soc0.social ?? {}).join() === Object.keys(want).join() && Object.entries(want).every(([k, v]) => soc0.social[k].includes(v));
console.log(socDef ? 'PASS public settings expose exactly the 7 WACREN social links' : 'FAIL social defaults ' + JSON.stringify(soc0.social)); socDef ? pass++ : fail++;
const socBefore = await call('GET', '/admin/settings/social');
const socPut = await call('PUT', '/admin/settings/social', { body: { video: ' https://video.wacren.net/c/example ', mastodon: '' } });
console.log(socPut.video === 'https://video.wacren.net/c/example' && socPut.mastodon === '' && socPut.facebook === socBefore.facebook ? 'PASS social update trims, can clear a link, keeps the others' : 'FAIL social update ' + JSON.stringify(socPut)); socPut.video === 'https://video.wacren.net/c/example' ? pass++ : fail++;
for (const bad of [{ facebook: 'javascript:alert(1)' }, { x: 'not a link' }, { linkedin: 5 }, { photos: 'https://a b.com' }, { bluesky: 'https://x.com/' + 'a'.repeat(300) }]) await call('PUT', '/admin/settings/social', { body: bad, expect: 400 });
const socUnknown = await call('PUT', '/admin/settings/social', { body: { flickr: 'https://flickr.com/x' } });
console.log(!('flickr' in socUnknown) ? 'PASS unknown networks are ignored, not stored' : 'FAIL unknown network kept'); !('flickr' in socUnknown) ? pass++ : fail++;
await call('PUT', '/admin/settings/social', { body: socBefore }); // restore

// ---- redirects, tags admin, categories, issues
const rd = await call('POST', '/admin/redirects', { body: { from: `/en/old-${sfx}/`, to: '/new/' } });
await call('GET', '/redirects');
await call('PATCH', `/admin/redirects/${rd.id}`, { body: { to: '/newer/' } });
await call('DELETE', `/admin/redirects/${rd.id}`);
await call('GET', '/tags?locale=en'); await call('GET', '/admin/tags');
const rc = await call('POST', '/admin/resource-categories', { body: { slug: `cat-${sfx}`, names: { en: 'C', fr: 'C', pt: 'C' } } });
await call('PATCH', `/admin/resource-categories/${rc.id}`, { body: { names: { en: 'C2', fr: 'C2', pt: 'C2' } } });
await call('DELETE', `/admin/resource-categories/${rc.id}`);
await call('GET', '/newsletter-issues'); await call('GET', `/newsletter-issues?year=${ISSUE_YEAR}`);
await call('GET', '/admin/newsletter-issues');

// ---- media
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const fd = new FormData(); fd.append('file', new Blob([png], { type: 'image/png' }), 'pixel.png'); fd.append('alt', 'pixel');
const media = await call('POST', '/admin/media', { form: fd });
// public responses embed the resolved media next to each id column (the website has no other way to get the URL)
const mn = await call('POST', '/admin/news', { body: { locale: 'en', title: `Media link ${sfx}`, body: '<p>m</p>', status: 'PUBLISHED', coverImageId: media.id } });
const mnDetail = await call('GET', `/news/${mn.slug}`);
const mnList = await call('GET', `/news?q=${encodeURIComponent('Media link ' + sfx)}`);
const embedOk = mnDetail.coverImage?.url === media.url && mnList.data[0]?.coverImage?.url === media.url;
console.log(embedOk ? 'PASS public detail + list embed coverImage {url}' : 'FAIL coverImage not embedded ' + JSON.stringify(mnDetail.coverImage)); embedOk ? pass++ : fail++;
await call('DELETE', `/admin/news/${mn.id}`);
// ---- hero slides (home carousel)
const slide = await call('POST', '/admin/hero-slides', { body: { locale: 'en', title: `Slide ${sfx}`, text: 'Tagline & more', imageId: media.id, ctaLabel: 'Go', ctaUrl: '/services', sortOrder: -5, status: 'PUBLISHED' } });
const slideDraft = await call('POST', '/admin/hero-slides', { body: { locale: 'en', title: `Draft slide ${sfx}`, sortOrder: -4 } });
const slideFr = await call('POST', '/admin/hero-slides', { body: { locale: 'fr', translationGroupId: slide.translationGroupId, title: `Diapo ${sfx}`, sortOrder: -5, status: 'PUBLISHED' } });
const sl = await call('GET', '/hero-slides?locale=en');
const first = sl.data.find((x) => x.id === slide.id);
const slOk = first?.image?.url === media.url && first.text === 'Tagline & more' && !sl.data.some((x) => x.id === slideDraft.id) && sl.data[0].id === slide.id;
console.log(slOk ? 'PASS hero slides: published only, ordered, image embedded, & not escaped' : 'FAIL hero slides ' + JSON.stringify(sl.data.slice(0, 2))); slOk ? pass++ : fail++;
const slFr = await call('GET', '/hero-slides?locale=fr');
const frOk = slFr.data.some((x) => x.id === slideFr.id) && !slFr.data.some((x) => x.id === slide.id);
console.log(frOk ? 'PASS hero slides: French version replaces the English one for the same group' : 'FAIL hero slide translation fallback'); frOk ? pass++ : fail++;
await call('GET', '/admin/hero-slides'); await call('PATCH', `/admin/hero-slides/${slide.id}`, { body: { title: `Slide ${sfx} (edited)` } });
for (const x of [slideFr, slideDraft, slide]) await call('DELETE', `/admin/hero-slides/${x.id}`);
const fetched = await fetch(media.url);
console.log(fetched.status === 200 && fetched.headers.get('content-type') === 'image/png' ? 'PASS uploaded file served at ' + media.url : 'FAIL static serve ' + fetched.status); fetched.status === 200 ? pass++ : fail++;
const bad = new FormData(); bad.append('file', new Blob(['MZ'], { type: 'application/x-msdownload' }), 'evil.exe');
await call('POST', '/admin/media', { form: bad, expect: 400 });
await call('GET', '/media?mime=image'); await call('GET', '/admin/media'); await call('GET', `/admin/media/${media.id}`);
await call('PATCH', `/admin/media/${media.id}`, { body: { alt: 'new alt' } });
await call('DELETE', `/admin/media/${media.id}`);
const gone = await fetch(media.url);
console.log(gone.status === 404 ? 'PASS file removed from disk' : 'FAIL file still served'); gone.status === 404 ? pass++ : fail++;

// ---- forms
await call('POST', '/contact', { auth: false, body: { name: 'T', email: `t-${sfx}@x.dev`, subject: 's', message: 'hello' } });
await call('POST', '/contact', { auth: false, body: { name: 'Bot', email: 'b@x.dev', message: 'spam', website: 'http://spam' } });
await call('POST', '/contact', { auth: false, body: { name: 'T', email: 'not-an-email', message: 'm' }, expect: 400 });
await call('POST', '/subscribe', { auth: false, body: { email: `sub-${sfx}@x.dev`, locale: 'fr' } });
await call('POST', '/subscribe', { auth: false, body: { email: `sub-${sfx}@x.dev` } });
const msgs = await call('GET', '/admin/contact-messages');
console.log(msgs.data.some((m) => m.message === 'spam') ? 'FAIL honeypot stored spam' : 'PASS honeypot message not stored'); msgs.data.some((m) => m.message === 'spam') ? fail++ : pass++;
await call('PATCH', `/admin/contact-messages/${msgs.data[0].id}`, { body: { handled: true } });
await call('GET', '/admin/contact-messages?handled=true');
await call('DELETE', `/admin/contact-messages/${msgs.data[0].id}`);
await call('POST', '/admin/contact-messages', { body: {}, expect: 405 });
const subs = await call('GET', '/admin/subscribers?q=sub-' + sfx);
await call('GET', '/admin/export/subscribers.csv', { raw: true });
await call('DELETE', `/admin/subscribers/${subs.data[0].id}`);
await call('GET', '/contact-messages', { auth: false, expect: 404 });
await call('GET', '/subscribers', { auth: false, expect: 404 });

// ---- cleanup
for (const [route, c] of Object.entries(made)) await call('DELETE', `/admin/${route}/${c.id}`);
for (const g of [fr, pt]) await call('DELETE', `/admin/news/${g.id}`);
await call('DELETE', `/admin/newsletter-issues/${issue.id}`);
await call('POST', '/auth/change-password', { body: { current: env.ADMIN_PASSWORD, next: env.ADMIN_PASSWORD } });

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
