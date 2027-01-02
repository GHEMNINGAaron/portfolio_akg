import { expect, test } from '@playwright/test';

test('blog list shows articles', async ({ page }) => {
  await page.goto('/fr/blog/');
  await expect(page.getByRole('article')).not.toHaveCount(0);
});

test('article renders an optimized image, a code block and switches language', async ({ page }) => {
  await page.goto('/fr/blog/bienvenue/');
  const img = page.locator('article img').first();
  await expect(img).toHaveAttribute('alt', /.+/);
  await expect(img).toHaveAttribute('src', /\.(webp|avif)/);
  await expect(page.locator('article time').first()).toHaveAttribute('datetime', '2026-12');
  await page.getByRole('link', { name: 'EN', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/blog\/bienvenue\/$/);
});

test('copy button is added to the code block header and is keyboard accessible', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/en/blog/bienvenue/');
  const button = page.locator('article .s-code').first().getByRole('button', { name: 'Copy' });
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toContainText('Copied');
  await expect(page.getByRole('status')).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    'aws_s3_bucket_public_access_block',
  );
});

test('tag page lists the articles of a slugified tag', async ({ page }) => {
  await page.goto('/fr/blog/tags/ci-cd/');
  await expect(page.getByRole('article')).not.toHaveCount(0);
  await page.goto('/en/blog/tags/aws/');
  await expect(page.getByRole('article')).not.toHaveCount(0);
});

test('unknown tag has no page', async ({ page }) => {
  const res = await page.goto('/fr/blog/tags/inconnu/');
  expect(res?.status()).toBe(404);
});

test('an article missing in the requested language falls back with a banner', async ({ page }) => {
  await page.goto('/fr/blog/only-en/');
  await expect(page.getByText(/disponible qu'en anglais/)).toBeVisible();
  // WCAG 3.1.2: the article stays in the page language, only the post's own text is marked `en`.
  await expect(page.locator('article')).not.toHaveAttribute('lang', /.*/);
  await expect(page.locator('article h1')).toHaveAttribute('lang', 'en');
  await expect(page.locator('article .content')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('navigation', { name: 'Sommaire' })).not.toHaveAttribute(
    'lang',
    /.*/,
  );
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    /\/en\/blog\/only-en\/$/,
  );
  await expect(page.locator('link[hreflang]')).toHaveCount(0);
  await page.getByRole('link', { name: 'EN', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/blog\/only-en\/$/);
  await expect(page.locator('link[hreflang=fr]')).toHaveCount(0);
  await expect(page.locator('link[hreflang=x-default]')).toHaveCount(0);
  await expect(page.getByText(/only available in French/)).toHaveCount(0);
});

test('a two-language article keeps both hreflang and x-default', async ({ page }) => {
  await page.goto('/fr/blog/bienvenue/');
  await expect(page.locator('link[hreflang=fr]')).toHaveCount(1);
  await expect(page.locator('link[hreflang=en]')).toHaveCount(1);
  await expect(page.locator('link[hreflang=x-default]')).toHaveAttribute(
    'href',
    /\/fr\/blog\/bienvenue\/$/,
  );
});

test('a tag that only exists on the English version shows the empty state in French', async ({
  page,
}) => {
  await page.goto('/fr/blog/tags/divergent/');
  await expect(page.getByRole('article')).toHaveCount(0);
  await expect(page.getByText("Aucun article pour l'instant.")).toBeVisible();
  await page.goto('/en/blog/tags/divergent/');
  await expect(page.getByRole('article')).toHaveCount(1);
});

test('an empty tag page is noindex and declares no hreflang', async ({ page, request }) => {
  await page.goto('/fr/blog/tags/divergent/');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[hreflang]')).toHaveCount(0);
  await page.goto('/en/blog/tags/divergent/');
  await expect(page.locator('meta[name=robots]')).toHaveCount(0);
  await expect(page.locator('link[hreflang=fr]')).toHaveCount(1);
  const sm = await (await request.get('/sitemap-0.xml')).text();
  expect(sm).not.toContain('/fr/blog/tags/divergent/');
  expect(sm).toContain('/en/blog/tags/divergent/');
});

test('code blocks show the file name or the language, and the live region is server-rendered', async ({
  page,
}) => {
  await page.goto('/en/blog/bienvenue/');
  await expect(page.locator('article .s-code-name').first()).toHaveText('hcl');
  await page.goto('/fr/blog/only-en/');
  await expect(page.locator('article .s-code-name')).toHaveText('scripts/deploy.sh');
  const html = await (await page.request.get('/fr/blog/only-en/')).text();
  expect(html).toContain('role="status"');
});

test('article lists its h2/h3 headings in a table of contents', async ({ page }) => {
  await page.goto('/fr/blog/only-en/');
  const toc = page.getByRole('navigation', { name: 'Sommaire' });
  await expect(toc.getByRole('link')).toHaveText(['Titled code block', 'Second section']);
  await expect(toc.getByRole('link').first()).toHaveAttribute('href', '#titled-code-block');
  await expect(toc.locator('..').locator('nav')).toHaveCSS('position', 'sticky');
});

test('a fallback article declares the shown language to social networks', async ({ page }) => {
  await page.goto('/fr/blog/only-en/');
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'en_US');
  await page.goto('/fr/blog/bienvenue/');
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'fr_FR');
});

test('several tags can be selected and show the posts carrying any of them', async ({ page }) => {
  await page.goto('/fr/blog/');
  const filters = page.getByRole('navigation', { name: 'Filtrer par tag' });
  const chips = filters.locator('li[data-slug]:not([data-slug=""])');
  const [first, second] = await chips.evaluateAll((els) =>
    els.map((el) => el.getAttribute('data-slug')!),
  );
  const matching = await page.locator('article').evaluateAll(
    (els, tags) =>
      els.filter((el) =>
        el
          .getAttribute('data-tags')!
          .split(' ')
          .some((t) => tags.includes(t)),
      ).length,
    [first, second],
  );
  await chips.nth(0).locator('a').click();
  await chips.nth(1).locator('a').click();
  await expect(filters.locator('a[aria-current]')).toHaveCount(2);
  await expect(page).toHaveURL(`/fr/blog/?tags=${first},${second}`);
  await expect(page.locator('article:visible')).toHaveCount(matching);
  await page.reload();
  await expect(filters.locator('a[aria-current]')).toHaveCount(2);
  await filters.getByRole('link', { name: 'Tous les tags' }).click();
  await expect(page).toHaveURL('/fr/blog/');
  await expect(page.locator('article:visible')).toHaveCount(await page.locator('article').count());
});

test('picking a second tag from a tag page combines both on the blog index', async ({ page }) => {
  await page.goto('/fr/blog/tags/ci-cd/');
  const filters = page.getByRole('navigation', { name: 'Filtrer par tag' });
  await filters.locator('li:not([data-slug="ci-cd"]):not([data-slug=""]) a').first().click();
  await expect(page).toHaveURL(/\/fr\/blog\/\?tags=ci-cd,/);
  await expect(filters.locator('a[aria-current]')).toHaveCount(2);
});

test('on narrow screens the table of contents sits above the text', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/fr/blog/bienvenue/');
  const toc = (await page.locator('nav.toc').boundingBox())!;
  const body = (await page.locator('.layout .body').boundingBox())!;
  expect(toc.y + toc.height).toBeLessThanOrEqual(body.y);
});
