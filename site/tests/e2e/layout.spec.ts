import { expect, test } from '@playwright/test';

test('language switch, SEO alternates and skip link', async ({ page }) => {
  await page.goto('/fr/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /aller au contenu|skip to content/i })).toBeFocused();

  await expect(page.locator('link[rel=alternate][hreflang=fr]')).toHaveAttribute('href', /\/fr\/$/);
  await expect(page.locator('link[rel=alternate][hreflang=x-default]')).toHaveCount(1);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    /^https?:\/\/.+\/fr\/$/,
  );

  await page.getByRole('link', { name: 'EN', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('link', { name: 'EN', exact: true })).toHaveAttribute(
    'aria-current',
    'true',
  );
});

test('root fallback page redirects to /fr/', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/fr\/$/);
});
