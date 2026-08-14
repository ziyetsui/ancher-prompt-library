import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const REQUIRED_FILES = [
  'LICENSE',
  'DATA-LICENSE.md',
  'CONTRIBUTING.md',
  'CODE_OF_CONDUCT.md',
  'SECURITY.md',
  'DATA-POLICY.md',
  '.github/CODEOWNERS',
  '.github/pull_request_template.md',
  '.github/dependabot.yml',
  '.github/WORKERS-BUILDS.md',
  '.github/ISSUE_TEMPLATE/prompt-submission.yml',
  '.github/ISSUE_TEMPLATE/correction.yml',
  '.github/ISSUE_TEMPLATE/takedown.yml',
  '.github/ISSUE_TEMPLATE/new-model.yml',
  '.github/ISSUE_TEMPLATE/config.yml',
  '.github/workflows/ci.yml',
  '.github/workflows/data-projection.yml',
  'scripts/open-source/build-public-web.mjs',
  'scripts/open-source/materialize-public-web.mjs',
  'scripts/open-source/validate-public-projection.mjs',
  'scripts/open-source/write-release-id.mjs',
  'workers/release-id.mjs',
];
const ACTION_REFERENCE = /uses:\s*[^\s@]+@([^\s#]+)/g;

function fail(message) {
  console.error(`open-source foundation validation failed: ${message}`);
  process.exitCode = 1;
}

for (const file of REQUIRED_FILES) {
  if (!existsSync(resolve(ROOT, file))) fail(`missing ${file}`);
}

const workflowsDirectory = resolve(ROOT, '.github/workflows');
if (existsSync(workflowsDirectory)) {
  for (const file of readdirSync(workflowsDirectory).filter((name) => /\.ya?ml$/i.test(name))) {
    const workflowPath = resolve(workflowsDirectory, file);
    const workflow = readFileSync(workflowPath, 'utf8');

    for (const match of workflow.matchAll(ACTION_REFERENCE)) {
      if (!/^[0-9a-f]{40}$/i.test(match[1])) {
        fail(`${file} uses an Action without a full commit SHA: ${match[0]}`);
      }
    }

    if (/pull_request_target\s*:/i.test(workflow)) {
      fail(`${file} must not use pull_request_target`);
    }
  }
}

if (!process.exitCode) {
  console.log('open-source foundation validation passed');
}
