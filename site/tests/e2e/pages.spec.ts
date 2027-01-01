import { expect, test } from '@playwright/test';

const PAGES = ['', 'parcours/', 'projets/', 'certifications/', 'contact/'];

for (const lang of ['fr', 'en']) {
  for (const p of PAGES) {
    test(`/${lang}/${p} renders with a single h1`, async ({ page }) => {
      const res = await page.goto(`/${lang}/${p}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
    });
  }
}

test('home shows the tagline and a CV download link', async ({ page }) => {
  await page.goto('/fr/');
  await expect(page.getByText('Livrer le vendredi. Dormir le vendredi.')).toBeVisible();
  // The hero and the closing band both offer the CV.
  const cvLinks = page.getByRole('link', { name: /CV/ });
  await expect(cvLinks).toHaveCount(2);
  for (const cv of await cvLinks.all()) {
    await expect(cv).toHaveAttribute('href', /\/cv\/.+\.pdf$/);
    await expect(cv).toHaveAttribute('download', '');
  }
  await expect(page.locator('body')).not.toContainText(/septembre 2026|september 2026/i);
});

test('projects page never skips a heading level', async ({ page }) => {
  await page.goto('/fr/projets/');
  const levels = await page
    .locator('h1, h2, h3, h4, h5, h6')
    .evaluateAll((els) => els.map((el) => Number(el.tagName.slice(1))));
  expect(levels[0]).toBe(1);
  levels.slice(1).forEach((level, i) => expect(level - (levels[i] ?? 0)).toBeLessThanOrEqual(1));
});

test('journey lists experiences without publishing a phone number', async ({ page }) => {
  await page.goto('/en/parcours/');
  await expect(page.getByText('BWA Solutions')).toBeVisible();
  await expect(page.locator('body')).not.toContainText('+33');
  await expect(page.locator('time[datetime="2025-05"]')).toHaveText('May 2025');
  await expect(page.locator('time[datetime="2026-09"]')).toHaveText([
    'September 2026',
    'September 2026',
  ]);
  await expect(page.getByText('FairFare · Remote')).toBeVisible();
});

test('journey formats dates in the page language', async ({ page }) => {
  await page.goto('/fr/parcours/');
  await expect(page.locator('time[datetime="2025-05"]')).toHaveText('mai 2025');
});

test('active nav link is marked with aria-current', async ({ page }) => {
  await page.goto('/fr/projets/');
  await expect(page.locator('nav a[aria-current="page"]')).toHaveText('Projets');
  await expect(page.locator('nav a[aria-current="page"]')).toHaveCount(1);
});

test('contact exposes mailto, LinkedIn and GitHub', async ({ page }) => {
  await page.goto('/en/contact/');
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(1);
  await expect(page.locator('a[href*="linkedin.com"]')).toHaveCount(1);
  await expect(page.locator('a[href*="github.com/GHEMNINGAaron"]').first()).toBeVisible();
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
});

test('404 page is bilingual', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('[lang="en"]').getByText('Page not found')).toBeVisible();
  await expect(page.getByText('Page introuvable')).toBeVisible();
  await expect(page.locator('main a[href="/fr/"]')).toHaveCount(1);
  await expect(page.locator('main a[href="/en/"]')).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel=canonical]')).toHaveCount(0);
  await expect(page.locator('link[rel=alternate][hreflang]')).toHaveCount(0);
});

test('contact rows are a description list with accessible action names', async ({ page }) => {
  await page.goto('/fr/contact/');
  await expect(page.locator('dl dt')).toHaveText(['E-mail', 'LinkedIn', 'GitHub']);
  await expect(page.getByRole('link', { name: 'E-mail Écrire' })).toHaveAttribute(
    'href',
    /^mailto:/,
  );
  await expect(page.locator('dl')).not.toContainText(' : ');
});

test('journey marks the ongoing entry and the education entries', async ({ page }) => {
  await page.goto('/fr/parcours/');
  await expect(page.locator('.log > li.edu')).toHaveCount(2);
  await expect(page.locator('main li.now')).toHaveCount(1);
});

test('certifications shows the earned badge and the empty next slot', async ({ page }) => {
  await page.goto('/fr/certifications/');
  await expect(page.getByRole('heading', { name: /Solutions Architect/ })).toBeVisible();
  await expect(page.getByText('obtenue juin 2026')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Prochaine certification' })).toBeVisible();
});

test('blog filter chips link to tag pages and mark the active tag', async ({ page }) => {
  await page.goto('/fr/blog/tags/ci-cd/');
  const filters = page.getByRole('navigation', { name: 'Filtrer par tag' });
  await expect(filters.locator('a[aria-current="page"]')).toHaveText('CI/CD');
  await expect(page.locator('h1')).toHaveText('Blog');
  await filters.getByRole('link', { name: 'Tous les tags' }).click();
  await expect(page).toHaveURL(/\/fr\/blog\/$/);
});
