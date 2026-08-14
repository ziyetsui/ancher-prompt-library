import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
// prototype/ includes both committed pages and deterministic SEO/public-release
// output. Keep this scan after every generator in CI so a safe source record
// cannot be rendered into an unsafe static page unnoticed.
const SCAN_TARGETS = ['.github', 'workers', 'scripts/open-source', 'wrangler.jsonc', 'data/public', 'prototype'];
const FORBIDDEN_FILENAMES = /(^|\/)\.env(?:\.|$)|(?:^|\/)(?:postgres-data|raw)(?:\/|$)/i;
const SECRET_ASSIGNMENT = /\b(?:X_BEARER_TOKEN|TWITTER_BEARER_TOKEN|DATABASE_URI|PAYLOAD_SECRET|CF_API_TOKEN|CLOUDFLARE_API_TOKEN)\s*[:=]\s*['"]?(?!\$\{)[^\s'"`]+/i;
const PRIVATE_URL = /\b(?:postgres(?:ql)?:\/\/|s3:\/\/|file:\/\/)/i;
const KNOWN_TOKEN = /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{20,})\b/;
const AUTHORIZATION_LITERAL = /\bAuthorization\s*[:=]\s*['"]?Bearer\s+[A-Za-z0-9._~-]{20,}/i;
const PRIVATE_KEY = /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/;

function walk(path) {
  if (!existsSync(path)) return [];
  const info = statSync(path);
  if (info.isFile()) return [path];

  return readdirSync(path, { withFileTypes: true }).flatMap((entry) => walk(resolve(path, entry.name)));
}

function fail(message) {
  console.error(`secret-boundary validation failed: ${message}`);
  process.exitCode = 1;
}

for (const target of SCAN_TARGETS) {
  for (const file of walk(resolve(ROOT, target))) {
    const projectPath = relative(ROOT, file);

    if (FORBIDDEN_FILENAMES.test(projectPath)) {
      fail(`forbidden private path is present: ${projectPath}`);
      continue;
    }

    const text = readFileSync(file, 'utf8');
    if (SECRET_ASSIGNMENT.test(text)) {
      fail(`literal secret assignment found in ${projectPath}`);
    }
    if (PRIVATE_URL.test(text)) {
      fail(`private storage or database URL found in ${projectPath}`);
    }
    if (KNOWN_TOKEN.test(text) || AUTHORIZATION_LITERAL.test(text) || PRIVATE_KEY.test(text)) {
      fail(`credential-shaped literal found in ${projectPath}`);
    }
  }
}

if (!process.exitCode) {
  console.log('secret-boundary validation passed');
}
