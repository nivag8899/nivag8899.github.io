import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const here = path.dirname(fileURLToPath(import.meta.url));

// Screenshots go outside the repository, next to the other private notes.
const SHOTS = path.resolve(
  process.env.SITE_SHOTS ?? path.resolve(here, '..', '..', 'nivag8899-site-notes', 'screenshots'),
);
mkdirSync(SHOTS, { recursive: true });


// Scroll through the page instantly so lazy images load before a full-page shot.
async function loadAll(page: import('@playwright/test').Page) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    await new Promise((r) => requestAnimationFrame(() => r(null)));
  });
  await page.waitForLoadState('networkidle');
}

const WIDTHS = [
  { label: 'desktop', width: 1280, height: 900 },
  { label: 'mobile', width: 390, height: 844 },
];

for (const { label, width, height } of WIDTHS) {
  test(`home screenshot (${label} ${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/', { waitUntil: 'networkidle' });
    await loadAll(page);
    await page.screenshot({ path: path.join(SHOTS, `home-${label}-${width}.png`), fullPage: true });
  });
}

test('home 404 screenshot and status', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const res = await page.goto('/this-path-does-not-exist', { waitUntil: 'networkidle' });
  // astro preview serves 404.html with a 404 status for unknown paths.
  expect(res?.status()).toBe(404);
  await page.screenshot({ path: path.join(SHOTS, 'not-found-1280.png'), fullPage: true });
});

test('photography screenshot (desktop 1280px)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/photography', { waitUntil: 'networkidle' });
  await loadAll(page);
  await page.screenshot({ path: path.join(SHOTS, 'photography-desktop-1280.png'), fullPage: true });
});

for (const route of ['/', '/projects', '/photography']) test(`${route} has no serious or critical accessibility issues`, async ({ page }) => {
  await page.goto(route, { waitUntil: 'networkidle' });
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  const summary = serious.map((v) => `${v.id} (${v.impact}): ${v.nodes.length}`).join('\n');
  expect(serious, `serious/critical a11y issues:\n${summary}`).toEqual([]);
});

test('labs respond to clicks', async ({ page }) => {
  await page.goto('/projects', { waitUntil: 'networkidle' });
  const bt = page.locator('[data-lab="btree"]');
  await bt.getByRole('button', { name: 'lookup 31' }).click();
  await expect(bt.locator('[data-status]')).toContainText('found 31 after 3 node reads', { timeout: 5000 });
  await expect(bt.locator('[data-key="31"].hit')).toHaveCount(1);
  await expect(bt.locator('[data-edge="r-i1"].on, [data-edge="i1-l3"].on')).toHaveCount(2);
  await bt.getByRole('button', { name: 'range 14–48' }).click();
  await expect(bt.locator('[data-status]')).toContainText('keys in range', { timeout: 6000 });

  const pt = page.locator('[data-lab="portal"]');
  await pt.getByRole('button', { name: 'codex → opencode' }).click();
  await expect(pt.locator('[data-status]')).toContainText('4/4 messages carried over', { timeout: 6000 });
  await expect(pt.locator('[data-msgs="right"] li')).toHaveCount(4);
  await expect(pt.locator('[data-out="fidelity"]')).toHaveText('1.00');

  const fw = page.locator('[data-lab="firmware"]');
  await fw.getByRole('button', { name: 'descramble & verify' }).click();
  await expect(fw.locator('[data-out="sections"]')).toHaveText('6/6', { timeout: 6000 });
  await fw.getByRole('button', { name: 'unpack S2 (ARM)' }).click();
  await expect(fw.locator('[data-out="chunks"]')).toHaveText('516', { timeout: 6000 });
  await fw.getByRole('button', { name: 'trace LUT tables' }).click();
  await expect(fw.locator('[data-out="lut"]')).toHaveText('S0 uITRON', { timeout: 6000 });

  const cpu = page.locator('[data-lab="cpu"]');
  await expect(cpu.locator('[data-out="cycle"]')).toHaveText('4');
  await expect(cpu.locator('[data-slot="EX"]')).toHaveText('lw');
  await cpu.getByRole('button', { name: 'run ×8' }).click();
  await expect(cpu.locator('[data-out="cycle"]')).toHaveText('12', { timeout: 6000 });
  await cpu.getByRole('button', { name: 'branch mispredict' }).click();
  await expect(cpu.locator('[data-status]')).toContainText('two bubbles inserted', { timeout: 6000 });
  await cpu.getByRole('button', { name: 'trigger IRQ' }).click();
  await expect(cpu.locator('[data-status]')).toContainText('mret returns', { timeout: 6000 });
});

test('command palette opens with Ctrl+K and runs the blueprint toggle', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press('Control+k');
  await expect(page.locator('[data-kbar]')).toBeVisible();
  await page.keyboard.type('blueprint');
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveClass(/blueprint/);
});

test('command palette handles no matches and navigates to /projects', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press('Control+k');
  const input = page.locator('[data-kbar-input]');
  await input.fill('zzzz');
  await expect(page.locator('[data-kbar-empty]')).toBeVisible();
  for (const key of ['ArrowDown', 'ArrowUp', 'Enter']) await page.keyboard.press(key);
  await expect(page.locator('[data-kbar]')).toBeVisible();
  await input.fill('go to projects');
  await expect(page.locator('[data-kbar-empty]')).toBeHidden();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.locator('nav[aria-label="Primary"] a[aria-current="page"]')).toHaveText('Projects');
  expect(errors).toEqual([]);
});

test('projects screenshots (desktop 1280px & mobile 390px)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/projects', { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '.reveal{animation:none!important;opacity:1!important;transform:none!important}' });
  await page.screenshot({ path: path.join(SHOTS, 'projects-desktop-1280.png'), fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/projects', { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '.reveal{animation:none!important;opacity:1!important;transform:none!important}' });
  await page.screenshot({ path: path.join(SHOTS, 'projects-mobile-390.png'), fullPage: true });
});

test('home filmstrip step buttons advance frames and copy button shows toast', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.locator('.hero [data-copy-email]').click();
  await expect(page.locator('[data-toast]')).toBeVisible();
  const nextBtn = page.locator('[data-strip-next]');
  await nextBtn.scrollIntoViewIfNeeded();
  await expect(page.locator('[data-strip-pos]')).toHaveText('01 / 10');
  await nextBtn.click();
  await expect(page.locator('[data-strip-pos]')).toHaveText('02 / 10', { timeout: 4000 });
});

test('photography contact sheet toggles', async ({ page }) => {
  await page.goto('/photography', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Contact sheet' }).click();
  await expect(page.locator('[data-panel="sheet"]')).toBeVisible();
  const total = await page.locator('[data-panel="gallery"] .tile').count();
  expect(total).toBeGreaterThan(40);
  await expect(page.locator('.sheet .frame')).toHaveCount(total);
  const third = page.locator('.sheet .frame').nth(2);
  const title = await third.locator('img').getAttribute('alt');
  await third.click();
  const lb = page.locator('dialog.lightbox');
  await expect(lb).toBeVisible();
  await expect(lb.locator('.lb-cap')).toHaveText(title!);
  await expect(lb.locator('.lb-count')).toHaveText(`03 / ${String(total).padStart(2, '0')}`);
  await page.keyboard.press('Escape');
  await expect(lb).toBeHidden();
  await expect(page.locator('[data-panel="sheet"]')).toBeVisible();
  expect(new URL(page.url()).hash).toBe('');
});

test('home filmstrip scrolls with a mouse drag and does not open a link', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  const strip = page.locator('.filmstrip');
  await strip.scrollIntoViewIfNeeded();
  const box = (await strip.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * 0.6, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.6 - 420, y, { steps: 12 });
  await page.mouse.up();
  await expect.poll(() => strip.evaluate((el) => el.scrollLeft)).toBeGreaterThan(150);
  await page.waitForTimeout(300);
  expect(new URL(page.url()).pathname).toBe('/');
});

for (const width of [360, 390]) for (const route of ['/', '/projects', '/photography']) {
  test(`${route} has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(route, { waitUntil: 'networkidle' });
    const [client, scroll] = await page.evaluate(() => [document.documentElement.clientWidth, document.documentElement.scrollWidth]);
    expect(scroll).toBeLessThanOrEqual(client);
  });
}

for (const width of [360, 390]) {
  test(`topbar links fit without hidden overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/', { waitUntil: 'networkidle' });
    const [client, scroll] = await page.locator('nav[aria-label="Primary"]').evaluate((el) => [el.clientWidth, el.scrollWidth]);
    expect(scroll).toBeLessThanOrEqual(client);
    await expect(page.locator('.kbar-btn')).toBeHidden();
  });
}

test('album links and album commands work from the contact sheet', async ({ page }) => {
  await page.goto('/photography', { waitUntil: 'networkidle' });
  const gallery = page.locator('[data-panel="gallery"]');
  const sheet = page.locator('[data-panel="sheet"]');
  await page.getByRole('button', { name: 'Contact sheet' }).click();
  const link = page.locator('.album-nav a').nth(2);
  const id = (await link.getAttribute('href'))!.slice(1);
  await link.click();
  await expect(gallery).toBeVisible();
  await expect(sheet).toBeHidden();
  await expect(page.locator(`#${id}`)).toBeInViewport();

  await page.getByRole('button', { name: 'Contact sheet' }).click();
  await page.keyboard.press('Control+k');
  await page.locator('[data-kbar-input]').fill('album: california');
  await page.keyboard.press('Enter');
  await expect(gallery).toBeVisible();
  await expect(page.locator('#california')).toBeInViewport();
});

test('lightbox closes when clicking the dark area around the photo', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/photography', { waitUntil: 'networkidle' });
  await page.locator('.tile a[data-full]').first().click();
  const lb = page.locator('dialog.lightbox');
  await expect(lb).toBeVisible();
  await page.mouse.click(640, 20);
  await expect(lb).toBeHidden();
});
