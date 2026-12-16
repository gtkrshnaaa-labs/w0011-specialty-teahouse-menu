const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const CONFIG = {
  "routes": [
    "index.html",
    "pages/menu.html",
    "pages/menu/hojicha-roast.html",
    "pages/menu/white-peony.html",
    "pages/menu/yunnan-gold.html",
    "pages/menu/sencha-morning.html",
    "pages/menu/oolong-mountain.html",
    "pages/menu/jasmine-cloud.html",
    "pages/menu/aged-puer.html",
    "pages/menu/rooibos-spice.html",
    "pages/journal.html",
    "pages/journal/why-we-roast-hojicha.html",
    "pages/journal/brewing-green-tea-gently.html",
    "pages/journal/a-flight-at-the-bar.html",
    "pages/journal/storing-tea-at-home.html",
    "pages/brewing.html",
    "pages/visit.html"
  ],
  "catalogHref": "pages/menu.html",
  "firstCategory": "Roasted",
  "firstItem": {
    "id": "hojicha-roast",
    "name": "Hojicha Roast",
    "href": "pages/menu/hojicha-roast.html"
  },
  "itemCount": 8,
  "categoryCount": 8,
  "journal": true,
  "postCount": 4,
  "firstPost": "pages/journal/why-we-roast-hojicha.html",
  "infoHeadings": {
    "pages/brewing.html": "Ratios and times for quiet cups.",
    "pages/visit.html": "Hours, counter notes, and tasting flights."
  },
  "checklist": null,
  "trayDoneMessage": "Tasting flight saved. We will set up your cups at the bar.",
  "searchPlaceholder": "Search teas, origins, or tasting notes"
};
const ROOT = path.resolve(__dirname, '../..');

function routeUrl(route) {
  return route === 'index.html' ? '/' : '/' + route;
}

async function imagesLoaded(page) {
  await page.evaluate(() => {
    document.querySelectorAll('img').forEach((image) => { image.loading = 'eager'; });
  });
  await expect
    .poll(
      () => page.$$eval('img', (images) => images.every((image) => image.complete && image.naturalWidth > 0)),
      { timeout: 6000 }
    )
    .toBe(true);
}

test('home page renders hero, featured items, and loaded images', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('#featured-grid .item-card')).toHaveCount(3);
  await expect(page.locator('.site-footer__credit')).toContainText('gtkrshnaaa');
  await imagesLoaded(page);
  expect(errors).toEqual([]);
});

test('catalog search, filters, and empty state reset work', async ({ page }) => {
  await page.goto(routeUrl(CONFIG.catalogHref));
  await expect(page.locator('#catalog-results .item-card')).toHaveCount(CONFIG.itemCount);
  const search = page.locator('#catalog-search');
  await search.fill('zzz-no-such-item-zzz');
  await expect(page.locator('.empty-state')).toBeVisible();
  await expect(page.locator('[data-result-count]')).toContainText('Showing 0 of');
  await page.locator('[data-reset-filters]').click();
  await expect(page.locator('#catalog-results .item-card')).toHaveCount(CONFIG.itemCount);
  await page.getByRole('button', { name: CONFIG.firstCategory, exact: true }).click();
  await expect(page.locator('[data-result-count]')).not.toContainText('Showing ' + CONFIG.itemCount + ' of');
  const count = await page.locator('#catalog-results .item-card').count();
  expect(count).toBeGreaterThan(0);
  expect(count).toBeLessThanOrEqual(CONFIG.itemCount);
});

test('quick look modal manages focus and links to detail', async ({ page }) => {
  await page.goto(routeUrl(CONFIG.catalogHref));
  const trigger = page.locator('[data-quick-view]').first();
  await trigger.click();
  await expect(page.locator('.modal-dialog')).toBeVisible();
  await expect(page.locator('[data-close-modal]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.modal-dialog')).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.locator('.modal-actions a.btn--primary').click();
  await expect(page).toHaveURL(new RegExp(CONFIG.firstItem.href.replace('.', '\\.')));
  await expect(page.locator('h1')).toHaveText(CONFIG.firstItem.name);
});

test('detail page renders facts and sections and adds to tray', async ({ page }) => {
  await page.goto(routeUrl(CONFIG.firstItem.href));
  await expect(page.locator('h1')).toHaveText(CONFIG.firstItem.name);
  await expect(page.locator('.fact-grid > div')).toHaveCount(4);
  await expect(page.locator('.prose-card')).toHaveCount(3);
  await expect(page.locator('.related-section .item-card')).toHaveCount(3);
  await page.locator('[data-detail-add]').click();
  await expect(page.locator('[data-tray-count]')).toHaveText('1');
  await page.locator('[data-detail-add]').click();
  await expect(page.locator('[data-tray-count]')).toHaveText('2');
});

test('favorites persist across reload', async ({ page }) => {
  await page.goto(routeUrl(CONFIG.catalogHref));
  const button = page.locator('[data-favorite]').first();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('[data-favorite]').first()).toHaveAttribute('aria-pressed', 'true');
});

test('tray drawer updates, persists, clears, and completes', async ({ page }) => {
  await page.goto(routeUrl(CONFIG.catalogHref));
  await page.locator('[data-quick-view]').first().click();
  await page.locator('[data-modal-add]').click();
  await page.locator('[data-close-modal]').click();
  await page.locator('[data-open-tray]').click();
  await expect(page.locator('.tray-drawer')).toBeVisible();
  await expect(page.locator('.tray-item')).toHaveCount(1);
  await page.locator('[data-tray-inc]').click();
  await expect(page.locator('.tray-qty__val')).toContainText('2');
  await page.reload();
  await page.locator('[data-open-tray]').click();
  await expect(page.locator('.tray-qty__val')).toContainText('2');
  await page.locator('[data-clear-tray]').click();
  await expect(page.locator('.tray-empty')).toBeVisible();
  await page.locator('[data-close-tray]').click();
  await page.locator('[data-open-tray]').click();
  await page.locator('[data-browse-catalog]').click();
  await page.locator('[data-quick-view]').first().click();
  await page.locator('[data-modal-add]').click();
  await page.locator('[data-close-modal]').click();
  await page.locator('[data-open-tray]').click();
  await page.locator('[data-complete-tray]').click();
  await expect(page.locator('#live-toast')).toContainText(CONFIG.trayDoneMessage);
  await expect(page.locator('[data-tray-count]')).toHaveText('0');
});

test('all routes render and internal links resolve', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const route of CONFIG.routes) {
    await page.goto(routeUrl(route));
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.title()).not.toBe('');
    await expect(page.locator('#site-header .brand')).toBeVisible();
    await expect(page.locator('.site-footer__credit')).toContainText('gtkrshnaaa');
    if (CONFIG.infoHeadings[route]) {
      await expect(page.locator('h1')).toHaveText(CONFIG.infoHeadings[route]);
    }
    const links = await page.$$eval('a[href]', (nodes) => nodes.map((node) => ({ raw: node.getAttribute('href'), absolute: node.href })));
    for (const link of links) {
      if (!link.raw || link.raw.startsWith('#') || link.raw.startsWith('mailto:')) continue;
      const resolved = new URL(link.absolute);
      if (resolved.origin !== new URL(page.url()).origin) continue;
      const local = path.join(ROOT, decodeURIComponent(resolved.pathname));
      expect(fs.existsSync(local), `broken link ${link.raw} on ${route}`).toBe(true);
    }
  }
  expect(errors).toEqual([]);
});

test('journal index and post pages render complete content', async ({ page }) => {
  if (!CONFIG.journal) return;
  await page.goto('/pages/journal.html');
  await expect(page.locator('.journal-card')).toHaveCount(CONFIG.postCount);
  await page.goto('/' + CONFIG.firstPost);
  await expect(page.locator('h1')).not.toHaveText('');
  await expect(page.locator('.article-prose p')).toHaveCount(2);
  await expect(page.locator('.article-quote')).toBeVisible();
  await expect(page.locator('.article-aside .item-card')).toHaveCount(1);
});

test('checklist state persists across reload and resets', async ({ page }) => {
  if (!CONFIG.checklist) return;
  await page.goto('/' + CONFIG.checklist.route);
  const first = page.locator('.checklist__item input').first();
  await expect(first).not.toBeChecked();
  await first.check();
  await expect(page.locator('[data-check-status]')).toContainText('1 /');
  await page.reload();
  await expect(page.locator('.checklist__item input').first()).toBeChecked();
  await page.locator('[data-check-reset]').click();
  await expect(page.locator('[data-check-status]')).toContainText('0 /');
});

test('responsive layouts avoid overflow and load images', async ({ page }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1280, height: 900 }]) {
    await page.setViewportSize(viewport);
    for (const route of ['/', routeUrl(CONFIG.catalogHref), routeUrl(CONFIG.firstItem.href)]) {
      await page.goto(route);
      await imagesLoaded(page);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `overflow on ${route} at ${viewport.width}px`).toBeLessThanOrEqual(1);
    }
  }
});

test('axe accessibility checks pass on key states', async ({ page }) => {
  const routes = ['/', routeUrl(CONFIG.catalogHref), routeUrl(CONFIG.firstItem.href), routeUrl(Object.keys(CONFIG.infoHeadings)[0])];
  if (CONFIG.journal) routes.push('/pages/journal.html', '/' + CONFIG.firstPost);
  for (const route of routes) {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
    expect(results.violations, `axe violations on ${route}: ${JSON.stringify(results.violations.map((v) => v.id))}`).toEqual([]);
  }
  await page.goto(routeUrl(CONFIG.catalogHref));
  await page.locator('[data-quick-view]').first().click();
  let results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
  expect(results.violations, `axe modal: ${JSON.stringify(results.violations.map((v) => v.id))}`).toEqual([]);
  await page.keyboard.press('Escape');
  await page.locator('[data-open-tray]').click();
  results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
  expect(results.violations, `axe drawer: ${JSON.stringify(results.violations.map((v) => v.id))}`).toEqual([]);
});
