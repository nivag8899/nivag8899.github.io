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

const WIDTHS = [
  { label: 'desktop', width: 1280, height: 900 },
  { label: 'mobile', width: 390, height: 844 },
];

for (const { label, width, height } of WIDTHS) {
  test(`home screenshot (${label} ${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/', { waitUntil: 'networkidle' });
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

test('home has no serious or critical accessibility issues', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  const summary = serious.map((v) => `${v.id} (${v.impact}): ${v.nodes.length}`).join('\n');
  expect(serious, `serious/critical a11y issues:\n${summary}`).toEqual([]);
});
