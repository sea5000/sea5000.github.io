import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync, existsSync } from 'node:fs';

// Every page Astro built, from the generated sitemap.
function builtPaths(): string[] {
  const file = 'dist/sitemap-0.xml';
  if (!existsSync(file)) return ['/'];
  return [...readFileSync(file, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}

// URLs the old site served; they must keep working after the migration.
const LEGACY = [
  '/', '/about.html', '/projects.html',
  '/projects/stock-analyzer.html', '/projects/stock-emailer.html', '/projects/google-timeline.html',
  '/projects/autoViz.html', '/projects/treeequity.html', '/projects/geo-quiz.html', '/projects/datadine.html',
  '/assets/Spencer_Anderson_Resume_Aug_2026.pdf',
];

for (const path of builtPaths()) {
  for (const theme of ['light', 'dark'] as const) {
    test(`${path} (${theme}): no console errors, no axe violations`, async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto(path, { waitUntil: 'networkidle' });
      await expect(page.locator('h1')).toHaveCount(1);
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      expect(errors).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow).toBe(false);
    });
  }
}

test.describe('legacy URLs', () => {
  for (const path of LEGACY) {
    test(`${path} still resolves`, async ({ request }) => {
      expect((await request.get(path)).status()).toBe(200);
    });
  }
});

// With motion allowed, scroll reveals must show everything by the time the reader reaches the end.
test.describe('scroll reveals', () => {
  for (const path of ['/', '/projects.html', '/about.html', '/projects/stock-analyzer.html']) {
    test(`${path}: nothing stays hidden after scrolling`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto(path, { waitUntil: 'networkidle' });
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 300) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
        await page.waitForTimeout(50);
      }
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
      await expect(page.locator('.pre:not(.in)')).toHaveCount(0);
    });
  }
});
