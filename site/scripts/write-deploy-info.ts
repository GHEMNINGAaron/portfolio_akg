import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

type StepId = 'lint' | 'tests' | 'build' | 'plan' | 'deploy';

export interface DeployInfoInput {
  sha: string;
  durationsSec: Record<StepId, number>;
  lighthouse?: number;
  deployedAt: string;
}

const STEPS: { id: StepId; label: { fr: string; en: string } }[] = [
  { id: 'lint', label: { fr: 'lint · astro check', en: 'lint · astro check' } },
  { id: 'tests', label: { fr: 'tests', en: 'tests' } },
  { id: 'build', label: { fr: 'build', en: 'build' } },
  { id: 'plan', label: { fr: 'terraform plan', en: 'terraform plan' } },
  { id: 'deploy', label: { fr: 's3 + cloudfront', en: 's3 + cloudfront' } },
];

const DEFAULT_PATH = fileURLToPath(new URL('../src/data/last-deploy.json', import.meta.url));

function assertValid(input: DeployInfoInput): void {
  if (!/^[0-9a-f]{7,40}$/i.test(input.sha ?? '')) {
    throw new Error(
      `Invalid sha ${JSON.stringify(input.sha)}: expected 7 to 40 hexadecimal characters.`,
    );
  }
  for (const { id } of STEPS) {
    const sec = input.durationsSec?.[id];
    if (typeof sec !== 'number' || !Number.isFinite(sec) || sec < 0) {
      throw new Error(
        `Invalid durationsSec.${id} ${JSON.stringify(sec)}: expected a finite number of seconds >= 0.`,
      );
    }
  }
}

/**
 * Writes the "last deploy" data read by the home page strip and returns the JSON written.
 * Throws before writing anything when the sha or a duration is invalid.
 * The target is `src/data/last-deploy.json` unless the DEPLOY_INFO_PATH environment variable
 * overrides it (test hook: unit tests write to a temporary file instead of the repository).
 */
export function writeDeployInfo(input: DeployInfoInput): string {
  assertValid(input);
  const steps = STEPS.map(({ id, label }) => ({ id, label, sec: input.durationsSec[id] }));
  const info = {
    sha: input.sha.slice(0, 7),
    totalSec: steps.reduce((sum, step) => sum + step.sec, 0),
    lighthouse: input.lighthouse ?? null,
    deployedAt: input.deployedAt,
    steps,
  };
  const json = `${JSON.stringify(info, null, 2)}\n`;
  const target = process.env.DEPLOY_INFO_PATH ?? DEFAULT_PATH;
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, json);
  return json;
}

/**
 * CLI used by the deploy workflow: `tsx scripts/write-deploy-info.ts`.
 * Reads GITHUB_SHA, DURATION_{LINT,TESTS,BUILD,PLAN,DEPLOY} (seconds), optional LIGHTHOUSE and DEPLOYED_AT.
 */
function main(): void {
  const env = process.env;
  const duration = (id: StepId): number => {
    const raw = env[`DURATION_${id.toUpperCase()}`];
    return raw === undefined || raw.trim() === '' ? Number.NaN : Number(raw);
  };
  writeDeployInfo({
    sha: env.GITHUB_SHA ?? '',
    durationsSec: {
      lint: duration('lint'),
      tests: duration('tests'),
      build: duration('build'),
      plan: duration('plan'),
      deploy: duration('deploy'),
    },
    lighthouse: env.LIGHTHOUSE ? Number(env.LIGHTHOUSE) : undefined,
    deployedAt: env.DEPLOYED_AT ?? new Date().toISOString(),
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
