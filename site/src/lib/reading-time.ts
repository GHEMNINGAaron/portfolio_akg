const WORDS_PER_MINUTE = 200;

const FENCED_CODE = /^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm;

export function readingTime(markdown: string): number {
  const words = markdown.replace(FENCED_CODE, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
