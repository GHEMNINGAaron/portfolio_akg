import { describe, expect, it } from 'vitest';
import { formatMonthYear, toIsoMonth } from '../../src/lib/format-date';

describe('format-date', () => {
  it('formats month and year per language in UTC', () => {
    const date = new Date('2026-06-01');
    expect(formatMonthYear(date, 'fr')).toBe('juin 2026');
    expect(formatMonthYear(date, 'en')).toBe('June 2026');
  });
  it('does not shift the month at month boundaries', () => {
    expect(formatMonthYear(new Date('2025-05-01'), 'en')).toBe('May 2025');
    expect(toIsoMonth(new Date('2025-05-01'))).toBe('2025-05');
  });
});
