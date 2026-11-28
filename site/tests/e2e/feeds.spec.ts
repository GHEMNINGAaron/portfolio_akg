import { expect, test } from '@playwright/test';

test('French feed lists only articles written in French, newest first', async ({ request }) => {
  const fr = await (await request.get('/fr/rss.xml')).text();
  expect(fr).toContain('<title>Bienvenue');
  expect(fr).toContain('http://localhost:4321/fr/blog/bienvenue/');
  expect(fr).not.toContain('only-en');
  expect(fr).not.toContain('brouillon');
  const dates = [...fr.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)].map((m) => Date.parse(m[1] ?? ''));
  expect(dates.length).toBeGreaterThan(1);
  expect(dates).toEqual([...dates].sort((a, b) => b - a));
});

test('English feed includes English-only articles', async ({ request }) => {
  const en = await (await request.get('/en/rss.xml')).text();
  expect(en).toContain('/en/blog/only-en/');
  expect(en).not.toContain('brouillon');
});

test('pages advertise the feed of their own language', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute(
    'href',
    'http://localhost:4321/en/rss.xml',
  );
});

test('sitemap carries hreflang alternates, without fallback pages or drafts', async ({
  request,
}) => {
  const index = await (await request.get('/sitemap-index.xml')).text();
  expect(index).toContain('sitemap-0.xml');
  const sm = await (await request.get('/sitemap-0.xml')).text();
  expect(sm).toContain('hreflang="en-US"');
  expect(sm).toContain('hreflang="fr-FR"');
  expect(sm).toContain('/en/blog/only-en/');
  expect(sm).not.toContain('/fr/blog/only-en/');
  expect(sm).not.toContain('brouillon');
  expect(sm).not.toContain('<loc>http://localhost:4321/</loc>');
  expect(sm).not.toContain('hreflang="fr-FR" href="http://localhost:4321/"');
});

test('robots.txt points to the sitemap index', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap: http://localhost:4321/sitemap-index.xml');
});
