import { describe, expect, it } from 'vitest';
import { slugifyTag } from '../../src/lib/tags';

describe('slugifyTag', () => {
  it('replaces non-alphanumerics with hyphens', () => {
    expect(slugifyTag('CI/CD')).toBe('ci-cd');
  });

  it('strips accents and trims', () => {
    expect(slugifyTag('Sécurité ')).toBe('securite');
  });

  it('is case-insensitive', () => {
    expect(slugifyTag('AWS')).toBe(slugifyTag('aws'));
  });

  it('merges and trims hyphens', () => {
    expect(slugifyTag(' --Infra  as // Code-- ')).toBe('infra-as-code');
  });
});
