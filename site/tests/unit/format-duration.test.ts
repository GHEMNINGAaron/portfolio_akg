import { describe, expect, it } from 'vitest';
import { formatDuration } from '../../src/lib/format-duration';

describe('formatDuration', () => {
  it('formats seconds only', () => {
    expect(formatDuration(14)).toBe('14 s');
    expect(formatDuration(0)).toBe('0 s');
  });
  it('formats minutes and seconds', () => {
    expect(formatDuration(110)).toBe('1 min 50 s');
  });
  it('drops zero seconds', () => {
    expect(formatDuration(120)).toBe('2 min');
  });
  it('clamps negative and rounds fractional input', () => {
    expect(formatDuration(-3)).toBe('0 s');
    expect(formatDuration(13.6)).toBe('14 s');
  });
});
