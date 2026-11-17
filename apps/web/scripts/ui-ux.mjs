// Read-only UI regression checks; web app and API must be running.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
const site = process.env.SITE_URL ?? 'http://localhost:3000';
const shots = process.env.SHOTS ?? '/tmp/wacren-ui-ux';
mkdirSync(shots, { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
let passed = 0;
const test = async (name, run) => { await run(); console.log(`PASS ${name}`); passed++; };
const noOverflow = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Overflow: ${page.url()} at ${page.viewportSize().width}px`);
const currentSlide = () => page.locator('[aria-roledescription=slide][data-active=true]').getAttribute('aria-label');
try {
  for (const locale of ['en', 'fr', 'pt']) await test(`${locale}: responsive homepage and working quick links`, async () => {
    assert.equal((await page.goto(`${site}/${locale}`)).status(), 200);
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('html').getAttribute('lang'), locale);
    const links = page.locator('main > nav a'); assert.equal(await links.count(), 3);
    for (const href of await links.evaluateAll((els) => els.map((e) => e.getAttribute('href')))) {
      assert(href.startsWith(`/${locale}/`)); assert.equal((await context.request.get(site + href)).status(), 200);
    }
    for (const width of [320, 390, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 1000 }); await noOverflow();
      assert(await page.locator('.hero-keyboard-controls').evaluate((el) => el.getBoundingClientRect().width <= 1), 'Controls should be visually hidden without keyboard focus');
    }
  });
  await page.goto(`${site}/en`);
  await test('quiet hero: keyboard navigation, focus-only controls and no yellow label', async () => {
    const hero = page.locator('.hero-carousel');
    assert.equal(await hero.getByText('Connected by knowledge').count(), 0);
    assert.equal(await page.locator('section[aria-label="Our impact"] h2').count(), 0);
    await hero.focus();
    await page.keyboard.press('ArrowRight'); assert.match(await currentSlide(), /^2 /);
    await page.keyboard.press('ArrowLeft'); assert.match(await currentSlide(), /^1 /);
    await page.keyboard.press('End'); assert.match(await currentSlide(), /^5 /);
    await page.keyboard.press('Home'); assert.match(await currentSlide(), /^1 /);
    // A changing slide must not leave keyboard focus inside an inert slide.
    await hero.locator('[data-active=true] a').focus(); await page.keyboard.press('ArrowRight');
    assert(await hero.evaluate((el) => document.activeElement === el));
    const next = page.getByRole('button', { name: 'Next slide', exact: true });
    await next.focus();
    assert(await page.locator('.hero-keyboard-controls').evaluate((el) => el.getBoundingClientRect().width > 1));
    await page.keyboard.press('Enter'); assert.match(await currentSlide(), /^3 /);
    assert.equal(await page.locator('[aria-roledescription=slide]:not([inert])').count(), 1);
    const before = await currentSlide(); await page.mouse.move(0, 0); await page.locator('header a').first().focus();
    await page.waitForFunction(() => document.querySelector('.hero-keyboard-controls').getBoundingClientRect().width <= 1, null, { timeout: 2000 });
    await page.waitForTimeout(8000); assert.equal(await currentSlide(), before, 'Reduced-motion autoplay');
  });
  await test('services: four featured stories, link to full catalogue', async () => {
    const services = page.locator('#services');
    assert.equal(await services.locator('.service-feature').count(), 4);
    assert.equal(await services.locator('a').count(), 5); // 4 featured services + catalogue link
    for (const href of await services.locator('a').evaluateAll((els) => els.map((el) => el.getAttribute('href')))) {
      assert.equal((await context.request.get(site + href)).status(), 200, href);
    }
    await services.scrollIntoViewIfNeeded(); await page.screenshot({ path: `${shots}/services-desktop.png` });
    await page.setViewportSize({ width: 390, height: 844 }); await services.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${shots}/services-mobile.png` }); await noOverflow();
    await page.setViewportSize({ width: 1440, height: 1000 });
  });
  await test('touch: swipe changes slides, vertical scroll does not', async () => {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
    await p.goto(`${site}/en`);
    const hero = p.locator('.hero-carousel');
    await hero.dispatchEvent('touchstart', { touches: [{ identifier: 1, clientX: 300, clientY: 300 }] });
    await hero.dispatchEvent('touchend', { changedTouches: [{ identifier: 1, clientX: 290, clientY: 160 }] });
    assert.match(await p.locator('[data-active=true]').first().getAttribute('aria-label'), /^1 /);
    await hero.dispatchEvent('touchstart', { touches: [{ identifier: 1, clientX: 300, clientY: 300 }] });
    await hero.dispatchEvent('touchend', { changedTouches: [{ identifier: 1, clientX: 100, clientY: 310 }] });
    assert.match(await p.locator('[data-active=true]').first().getAttribute('aria-label'), /^2 /);
    await p.close();
  });
  await test('desktop disclosure: keyboard, Escape and hover', async () => {
    const nav = page.getByRole('navigation', { name: 'Main', exact: true });
    const toggle = nav.getByRole('button', { name: 'Services: Menu', exact: true });
    await toggle.focus(); await page.keyboard.press('Enter'); assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Tab'); assert(await nav.getByRole('link', { name: 'Capacity Building', exact: true }).evaluate((e) => e === document.activeElement));
    await page.keyboard.press('Escape'); assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    assert(await toggle.evaluate((e) => e === document.activeElement));
    await nav.getByRole('link', { name: 'Services', exact: true }).hover(); await nav.getByRole('link', { name: 'Hosting', exact: true }).hover();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    await page.mouse.move(0, 700); await page.locator('main > nav a').first().focus(); assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  });
  await test('mobile menu: focus, Escape, resize and navigation', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    const opener = page.getByRole('button', { name: 'Menu', exact: true }); await opener.click();
    const menu = page.getByRole('dialog', { name: 'Menu', exact: true }); assert(await menu.isVisible());
    await page.keyboard.press('Shift+Tab'); assert(await menu.evaluate((el) => el.contains(document.activeElement)));
    await page.keyboard.press('Escape'); await menu.waitFor({ state: 'hidden' });
    assert(await opener.evaluate((e) => e === document.activeElement)); assert.notEqual(await page.evaluate(() => document.body.style.overflow), 'hidden');
    await opener.click(); await page.setViewportSize({ width: 1440, height: 1000 }); await menu.waitFor({ state: 'hidden' });
    assert.notEqual(await page.evaluate(() => document.body.style.overflow), 'hidden');
    await page.setViewportSize({ width: 390, height: 844 }); await opener.click();
    await menu.getByRole('link', { name: 'Programmes', exact: true }).click(); await page.waitForURL('**/en/programmes'); await menu.waitFor({ state: 'hidden' });
  });
  await test('320px search: input size, query submission and focus restoration', async () => {
    await page.setViewportSize({ width: 320, height: 740 }); await page.goto(`${site}/fr`);
    const opener = page.locator('[data-topbar]').getByRole('button', { name: 'Rechercher', exact: true }); await opener.click();
    const search = page.getByRole('dialog', { name: 'Rechercher', exact: true }); const input = search.getByRole('searchbox');
    assert((await input.boundingBox()).width >= 220); await noOverflow();
    await input.fill('hosting'); await input.press('Enter'); await page.waitForURL('**/fr/search?q=hosting'); await search.waitFor({ state: 'hidden' });
    await opener.click(); await search.getByRole('searchbox').waitFor(); await page.keyboard.press('Escape'); await search.waitFor({ state: 'hidden' });
    assert(await opener.evaluate((e) => e === document.activeElement));
  });
  await test('shared components: content routes render without overflow', async () => {
    for (const route of ['/en/services', '/en/network', '/en/about-us', '/en/community', '/en/media-centre', '/en/media-centre/resources', '/en/services/hosting', '/en/community/members', '/en/community/partners', '/en/community/lists', '/en/contact', '/en/media-centre/news', '/en/media-centre/events', '/en/projects', '/fr/contact', '/pt/programmes']) {
      assert.equal((await page.goto(site + route)).status(), 200, route); assert.equal(await page.locator('h1').count(), 1, route); await noOverflow();
    }
  });
  await test('dark mode, enlarged text and screenshots', async () => {
    await page.setViewportSize({ width: 1440, height: 1000 }); await page.goto(`${site}/en`); await page.screenshot({ path: `${shots}/desktop.png` });
    await page.evaluate(() => document.documentElement.classList.add('dark')); await page.screenshot({ path: `${shots}/dark.png` }); await noOverflow();
    await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => document.documentElement.classList.remove('dark')); await page.screenshot({ path: `${shots}/mobile.png` });
    await page.evaluate(() => document.documentElement.style.fontSize = '24px'); await noOverflow(); await page.evaluate(() => document.documentElement.style.fontSize = '');
  });
  await test('newsletter errors stay visible on desktop', async () => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.route('**/api/subscribe', (route) => route.fulfill({ status: 503, body: '{}' }));
    await page.locator('footer input[type=email]').fill('ui-test@example.org');
    await page.locator('footer').getByRole('button', { name: 'Subscribe', exact: true }).click();
    await page.locator('footer [role=alert]').waitFor({ state: 'visible' });
    await page.unroute('**/api/subscribe');
  });
  await test('autoplay can be paused and resumed', async () => {
    const p = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
    await p.goto(`${site}/en`); await p.mouse.move(0, 0);
    const active = () => p.locator('[aria-roledescription=slide][data-active=true]').getAttribute('aria-label');
    const changed = (before) => p.waitForFunction((before) => document.querySelector('[aria-roledescription=slide][data-active=true]')?.getAttribute('aria-label') !== before, before, { timeout: 12000 });
    await changed(await active()); await p.getByRole('button', { name: 'Pause slideshow', exact: true }).focus(); await p.keyboard.press('Enter'); const paused = await active();
    await p.locator('header a').first().focus(); await p.mouse.move(0, 0); await p.waitForTimeout(8000); assert.equal(await active(), paused);
    await p.getByRole('button', { name: 'Play slideshow', exact: true }).focus(); await p.keyboard.press('Enter'); await p.locator('header a').first().focus(); await p.mouse.move(0, 0); await changed(paused); await p.close();
  });
  await test('no JavaScript: statistics and links remain visible', async () => {
    const p = await browser.newPage({ javaScriptEnabled: false }); await p.goto(`${site}/en`);
    const values = await p.locator('section[aria-label="Our impact"] li span[aria-hidden]').allTextContents();
    assert(values.length > 0 && values.every((v) => Number.parseInt(v, 10) > 0), JSON.stringify(values));
    assert(await p.locator('main > nav a').first().isVisible()); await p.close();
  });
  assert.deepEqual(errors, [], 'Browser runtime errors'); console.log(`${passed} checks passed. Screenshots: ${shots}`);
} finally { await browser.close(); }
