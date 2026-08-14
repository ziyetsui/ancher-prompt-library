import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const CONFIG_PATH = resolve(ROOT, 'wrangler.jsonc');
const EXPECTED_NAME = 'ancher-us-site';
const REQUIRED_ASSET_DIRECTORY = './prototype';

function fail(message) {
  console.error(`worker config validation failed: ${message}`);
  process.exitCode = 1;
}

function readJsonc(path) {
  const input = readFileSync(path, 'utf8');
  const withoutBlockComments = input.replace(/\/\*[\s\S]*?\*\//g, '');
  const withoutLineComments = withoutBlockComments.replace(/^\s*\/\/.*$/gm, '');
  const withoutTrailingCommas = withoutLineComments.replace(/,\s*([}\]])/g, '$1');

  return JSON.parse(withoutTrailingCommas);
}

if (!existsSync(CONFIG_PATH)) {
  fail('wrangler.jsonc is missing');
} else {
  try {
    const config = readJsonc(CONFIG_PATH);
    const assetDirectory = config.assets?.directory;

    if (config.name !== EXPECTED_NAME) {
      fail(`name must be ${EXPECTED_NAME}`);
    }

    if (assetDirectory !== REQUIRED_ASSET_DIRECTORY) {
      fail(`assets.directory must be ${REQUIRED_ASSET_DIRECTORY} until apps/web owns a built output directory`);
    }

    if (config.assets?.binding !== 'ASSETS' || config.assets?.run_worker_first !== true) {
      fail('assets must expose ASSETS and invoke the Worker first for canonical redirects and release headers');
    }

    if (config.assets?.not_found_handling !== '404-page') {
      fail('assets.not_found_handling must be 404-page so invalid SEO routes cannot soft-404 to the home page');
    }

    if (config.assets?.html_handling !== 'drop-trailing-slash') {
      fail('assets.html_handling must match the no-trailing-slash canonical URL contract');
    }

    if (typeof config.main !== 'string' || !existsSync(resolve(ROOT, config.main))) {
      fail('main must reference an existing Worker entry module');
    }

    const workerEntry = readFileSync(resolve(ROOT, config.main), 'utf8');
    if (!workerEntry.includes("import { RELEASE_ID } from './release-id.mjs'")) {
      fail('Worker entry must use build-injected release metadata rather than a runtime secret or unversioned constant');
    }

    if (config.observability?.enabled !== true) {
      fail('observability.enabled must be true');
    }

    if (config.workers_dev !== false) {
      fail('workers_dev must stay disabled so the public library has one canonical production host');
    }
  } catch (error) {
    fail(error instanceof Error ? error.message : String(error));
  }
}

if (!process.exitCode) {
  console.log('worker config validation passed');
}
