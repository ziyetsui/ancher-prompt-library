import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

import { materializePublicWeb } from './materialize-public-web.mjs'
import { validatePublicProjectionDirectory } from './validate-public-projection.mjs'

const root = resolve(import.meta.dirname, '../..')
const projection = validatePublicProjectionDirectory(resolve(root, 'data/public'))
const hasPriorReleasedWeb = existsSync(resolve(root, 'prototype/public-web-manifest.json'))

// A pending update must leave the previously released static pages byte-for-byte
// intact. Fixture SEO generation is safe before the first release, or when an
// empty/released projection deliberately rebuilds the web tree.
if (!(projection.state === 'pending' && hasPriorReleasedWeb)) {
  await import('../build-seo-pages.mjs')
}

const result = await materializePublicWeb(root)
console.log(`public web build passed: ${result.state}, ${result.generated} public release file(s)`)
