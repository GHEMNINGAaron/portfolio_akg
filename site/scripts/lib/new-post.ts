import { stringify } from 'yaml';
import { slugifyTag } from '../../src/lib/tags';

function frontmatter(title: string, pubDate: string): string {
  const data = {
    title,
    description: 'TODO: describe the article in one sentence.',
    pubDate,
    tags: ['todo'],
    draft: true,
  };
  return `---\n${stringify(data)}---\n\nTODO\n`;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Folder name and file contents of a new article draft; pure, the CLI only writes them. */
export function buildPost(title: string, date: Date): { folder: string; fr: string; en: string } {
  const cleanTitle = title.trim();
  const slug = slugifyTag(cleanTitle);
  if (!slug) throw new Error('A title is required (it must contain letters or digits).');
  const month = `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
  const pubDate = `${month}-${pad(date.getDate())}`;
  const contents = frontmatter(cleanTitle, pubDate);
  return { folder: `${month}-${slug}`, fr: contents, en: contents };
}
