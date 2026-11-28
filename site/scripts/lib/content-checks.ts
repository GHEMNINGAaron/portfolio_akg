import { existsSync, readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.svg']);
const WHITESPACE = new Set([' ', '\t', '\n', '\r', '\f']);

type Attrs = Record<string, string>;

const isSpace = (char: string | undefined) => char !== undefined && WHITESPACE.has(char);

/** Minimal HTML scanner: yields the attributes of every `<img>` tag found in an HTML fragment. */
function imgTagAttributes(html: string): Attrs[] {
  const tags: Attrs[] = [];
  let i = 0;
  while ((i = html.indexOf('<', i)) !== -1) {
    if (html.startsWith('<!--', i)) {
      const end = html.indexOf('-->', i);
      i = end === -1 ? html.length : end + 3;
      continue;
    }
    const name = html.slice(i + 1, i + 4).toLowerCase();
    const next = html[i + 4];
    i += 1;
    if (name !== 'img' || (next !== undefined && next !== '/' && next !== '>' && !isSpace(next))) {
      continue;
    }
    const attrs: Attrs = {};
    let pos = i + 3;
    while (pos < html.length && html[pos] !== '>') {
      while (pos < html.length && (isSpace(html[pos]) || html[pos] === '/')) pos++;
      let key = '';
      while (pos < html.length && !isSpace(html[pos]) && !'=>/'.includes(html[pos]!)) {
        key += html[pos++];
      }
      while (isSpace(html[pos])) pos++;
      let value = '';
      if (html[pos] === '=') {
        pos++;
        while (isSpace(html[pos])) pos++;
        const quote = html[pos];
        if (quote === '"' || quote === "'") {
          const end = html.indexOf(quote, pos + 1);
          value = html.slice(pos + 1, end === -1 ? html.length : end);
          pos = end === -1 ? html.length : end + 1;
        } else {
          while (pos < html.length && !isSpace(html[pos]) && html[pos] !== '>') {
            value += html[pos++];
          }
        }
      }
      if (key) attrs[key.toLowerCase()] = value;
    }
    tags.push(attrs);
    i = pos;
  }
  return tags;
}

/** Sources of the Markdown or HTML images that have no non-empty alt text. Code is ignored. */
export function findImagesWithoutAlt(markdown: string): string[] {
  const tree = unified().use(remarkParse).parse(markdown);
  const definitions = new Map<string, string>();
  visit(tree, 'definition', (node) => {
    definitions.set(node.identifier, node.url);
  });
  const missing: string[] = [];
  visit(tree, (node) => {
    if (node.type === 'imageReference') {
      if (!(node.alt ?? '').trim())
        missing.push(definitions.get(node.identifier) ?? node.identifier);
    } else if (node.type === 'image') {
      if (!(node.alt ?? '').trim()) missing.push(node.url);
    } else if (node.type === 'html') {
      for (const attrs of imgTagAttributes(node.value)) {
        if (!(attrs.alt ?? '').trim()) missing.push(attrs.src ?? '');
      }
    }
  });
  return missing;
}

/** Image files under `dir` (recursive) larger than `maxBytes`. */
export function findHeavyImages(
  dir: string,
  maxBytes = 2 * 1024 * 1024,
): { file: string; bytes: number }[] {
  if (!existsSync(dir)) return [];
  const heavy: { file: string; bytes: number }[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      heavy.push(...findHeavyImages(path, maxBytes));
    } else if (IMAGE_EXTENSIONS.has(extname(entry.name).toLowerCase())) {
      const bytes = statSync(path).size;
      if (bytes > maxBytes) heavy.push({ file: path, bytes });
    }
  }
  return heavy;
}

/** Article folders directly under `blogDir` that have neither `fr.md` nor `en.md`. */
export function findFoldersWithoutArticle(blogDir: string): string[] {
  return readdirSync(blogDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(blogDir, entry.name))
    .filter((folder) => !existsSync(join(folder, 'fr.md')) && !existsSync(join(folder, 'en.md')));
}
