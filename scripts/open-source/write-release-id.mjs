import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const OUTPUT = resolve(ROOT, 'workers/release-id.mjs');
const buildSha = process.env.WORKERS_CI_COMMIT_SHA;
const workersBuild = process.env.WORKERS_CI === '1';

if (!workersBuild) {
  console.log('release metadata unchanged outside Workers Builds');
} else if (!/^[0-9a-f]{40}$/i.test(buildSha ?? '')) {
  console.error('Workers Builds did not provide a valid WORKERS_CI_COMMIT_SHA; refusing an untraceable deployment');
  process.exitCode = 1;
} else {
  writeFileSync(
    OUTPUT,
    `// Generated in the ephemeral Workers Builds checkout. Do not hand-edit.\nexport const RELEASE_ID = '${buildSha}';\n`,
  );
  console.log(`release metadata prepared for ${buildSha}`);
}
