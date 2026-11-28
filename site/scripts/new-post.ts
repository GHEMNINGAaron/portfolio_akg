import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildPost } from './lib/new-post';

const BLOG_DIR = join(import.meta.dirname, '..', 'src', 'content', 'blog');

try {
  const post = buildPost(process.argv[2] ?? '', new Date());
  const dir = join(BLOG_DIR, post.folder);
  if (existsSync(dir)) throw new Error(`Folder already exists, not overwriting: ${dir}`);
  mkdirSync(join(dir, 'images'), { recursive: true });
  writeFileSync(join(dir, 'fr.md'), post.fr);
  writeFileSync(join(dir, 'en.md'), post.en);
  writeFileSync(join(dir, 'images', '.gitkeep'), '');
  console.log(`Created ${dir}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
