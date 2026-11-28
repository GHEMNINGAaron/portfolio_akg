import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import {
  findFoldersWithoutArticle,
  findHeavyImages,
  findImagesWithoutAlt,
} from './lib/content-checks';

const ROOT = join(import.meta.dirname, '..');
const BLOG_DIR = join(ROOT, 'src', 'content', 'blog');
const inCI = process.env.GITHUB_ACTIONS === 'true';
const rel = (path: string) => relative(ROOT, path).split(sep).join('/');

let errors = 0;
const fail = (message: string) => {
  errors++;
  console.error(`error: ${message}`);
};

if (existsSync(BLOG_DIR)) {
  for (const folder of findFoldersWithoutArticle(BLOG_DIR)) {
    fail(`${rel(folder)} has neither fr.md nor en.md`);
  }
  for (const folder of readdirSync(BLOG_DIR, { withFileTypes: true })) {
    if (!folder.isDirectory()) continue;
    for (const lang of ['fr', 'en']) {
      const file = join(BLOG_DIR, folder.name, `${lang}.md`);
      if (!existsSync(file)) continue;
      for (const src of findImagesWithoutAlt(readFileSync(file, 'utf8'))) {
        fail(`${rel(file)}: image without alt text (${src})`);
      }
    }
  }
  for (const { file, bytes } of findHeavyImages(BLOG_DIR)) {
    const message = `${(bytes / 1024 / 1024).toFixed(1)} MiB exceeds the 2 MiB image budget`;
    console.warn(
      inCI ? `::warning file=site/${rel(file)}::${message}` : `warning: ${rel(file)}: ${message}`,
    );
  }
}

if (errors > 0) process.exit(1);
console.log('Content checks passed.');
