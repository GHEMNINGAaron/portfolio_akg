import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { writeDeployInfo } from '../../scripts/write-deploy-info';

const input = {
  sha: 'a3f9c1e8d2',
  durationsSec: { lint: 14, tests: 48, build: 22, plan: 9, deploy: 17 },
  deployedAt: '2026-12-05T17:04:00Z',
};

describe('writeDeployInfo', () => {
  let dir: string;
  let outFile: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'deploy-info-'));
    outFile = join(dir, 'last-deploy.json');
    process.env.DEPLOY_INFO_PATH = outFile;
  });

  afterEach(() => {
    delete process.env.DEPLOY_INFO_PATH;
    rmSync(dir, { recursive: true, force: true });
  });

  it('shortens the sha, sums the durations and lists the five steps', () => {
    const info = JSON.parse(writeDeployInfo(input));
    expect(info.sha).toBe('a3f9c1e');
    expect(info.totalSec).toBe(110);
    expect(info.steps).toHaveLength(5);
    expect(info.lighthouse).toBeNull();
    expect(info.deployedAt).toBe('2026-12-05T17:04:00Z');
  });

  it('localizes every step label and keeps the pipeline order', () => {
    const info = JSON.parse(writeDeployInfo(input));
    expect(info.steps.map((s: { id: string }) => s.id)).toEqual([
      'lint',
      'tests',
      'build',
      'plan',
      'deploy',
    ]);
    for (const step of info.steps) {
      expect(step.label.fr).not.toBe('');
      expect(step.label.en).not.toBe('');
    }
    expect(info.steps.map((s: { sec: number }) => s.sec)).toEqual([14, 48, 22, 9, 17]);
  });

  it('records the Lighthouse score when given', () => {
    expect(JSON.parse(writeDeployInfo({ ...input, lighthouse: 100 })).lighthouse).toBe(100);
  });

  it('writes the returned JSON to the target file', () => {
    const json = writeDeployInfo(input);
    expect(readFileSync(outFile, 'utf8')).toBe(json);
  });

  describe('input validation', () => {
    it('rejects a missing duration', () => {
      const partial: Partial<typeof input.durationsSec> = { ...input.durationsSec };
      delete partial.plan;
      expect(() =>
        writeDeployInfo({ ...input, durationsSec: partial as typeof input.durationsSec }),
      ).toThrow(/durationsSec\.plan/);
    });

    it.each([Number.NaN, -1, Number.POSITIVE_INFINITY])('rejects the duration %s', (bad) => {
      expect(() =>
        writeDeployInfo({ ...input, durationsSec: { ...input.durationsSec, build: bad } }),
      ).toThrow(/durationsSec\.build/);
    });

    it.each(['', 'xyz1234', 'a3f9c1', 'not a sha'])('rejects the sha %j', (sha) => {
      expect(() => writeDeployInfo({ ...input, sha })).toThrow(/sha/);
    });

    it('accepts a full 40-character sha and writes nothing when invalid', () => {
      const full = 'a3f9c1e8d2'.repeat(4);
      expect(JSON.parse(writeDeployInfo({ ...input, sha: full })).sha).toBe('a3f9c1e');
      rmSync(outFile);
      expect(() => writeDeployInfo({ ...input, sha: 'zzzzzzz' })).toThrow();
      expect(() => readFileSync(outFile)).toThrow();
    });
  });
});
