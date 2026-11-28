import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'mobile', width: 390, height: 844 },
];

for (const { name, width, height } of VIEWPORTS) {
  test.describe(`/fr/ at ${name} (${width}x${height})`, () => {
    test.use({ viewport: { width, height } });

    test('h1 uses Anybody', async ({ page }) => {
      await page.goto('/fr/');
      const family = await page.locator('h1').evaluate((h1) => getComputedStyle(h1).fontFamily);
      expect(family).toContain('Anybody');
    });

    test('has no horizontal overflow', async ({ page }) => {
      await page.goto('/fr/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

test.describe('inner pages stay inside the viewport on mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  for (const path of [
    '/fr/parcours/',
    '/fr/projets/',
    '/fr/certifications/',
    '/fr/blog/',
    '/fr/blog/bienvenue/',
    '/fr/contact/',
    '/404.html',
  ]) {
    test(path, async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test('reduced motion leaves no running animation', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('http://localhost:4321/fr/');
  await page.waitForLoadState('load');
  const running = await page.evaluate(() => document.getAnimations().length);
  expect(running).toBe(0);
  await context.close();
});
