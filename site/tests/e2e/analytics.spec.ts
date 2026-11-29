import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

const UMAMI_SCRIPT = 'https://cloud.umami.is/script.js';

test('no analytics script without PUBLIC_ANALYTICS_ID', async ({ page }) => {
  await page.goto('/fr/');
  await expect(page.locator(`script[src="${UMAMI_SCRIPT}"]`)).toHaveCount(0);
  await expect(page.locator('script[data-website-id]')).toHaveCount(0);
});

// The served site is built without the variable, so this case builds a second copy into a
// git-ignored cache directory (same drive as the project: Astro renames files into it).
test('one deferred analytics script when PUBLIC_ANALYTICS_ID is set at build time', async () => {
  test.setTimeout(180_000);
  const cacheDir = join(process.cwd(), 'node_modules', '.cache');
  mkdirSync(cacheDir, { recursive: true });
  const outDir = mkdtempSync(join(cacheDir, 'analytics-build-'));
  try {
    execFileSync(
      process.execPath,
      [join('node_modules', 'astro', 'bin', 'astro.mjs'), 'build', '--outDir', outDir],
      {
        env: { ...process.env, PUBLIC_ANALYTICS_ID: 'test-website-id', CONTENT_FIXTURES: '' },
        stdio: 'pipe',
      },
    );
    const html = readFileSync(join(outDir, 'fr', 'index.html'), 'utf8');
    const tags = html.match(/<script\b[^>]*data-website-id[^>]*>/g) ?? [];
    expect(tags).toHaveLength(1);
    expect(tags[0]).toMatch(/\bdefer\b/);
    expect(tags[0]).toContain(`src="${UMAMI_SCRIPT}"`);
    expect(tags[0]).toContain('data-website-id="test-website-id"');
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
});
