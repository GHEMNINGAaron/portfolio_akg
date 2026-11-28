import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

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

/**
 * Writes the "last deploy" data read by the home page strip and returns the JSON written.
 * The target is `src/data/last-deploy.json` unless DEPLOY_INFO_PATH overrides it (tests).
 */
export function writeDeployInfo(input: DeployInfoInput): string {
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
