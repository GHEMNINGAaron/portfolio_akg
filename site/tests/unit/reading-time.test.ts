import { describe, expect, it } from 'vitest';
import { readingTime } from '../../src/lib/reading-time';

describe('readingTime', () => {
  it('rounds up at 200 words per minute', () => {
    expect(readingTime('mot '.repeat(401))).toBe(3);
    expect(readingTime('mot '.repeat(200))).toBe(1);
    expect(readingTime('mot '.repeat(201))).toBe(2);
  });

  it('returns at least 1 minute', () => {
    expect(readingTime('')).toBe(1);
  });

  it('excludes fenced code blocks', () => {
    const md = `intro\n\n\`\`\`bash\n${'code '.repeat(1000)}\n\`\`\`\n\n~~~\n${'tilde '.repeat(1000)}\n~~~\n\nfin`;
    expect(readingTime(md)).toBe(1);
  });
});
