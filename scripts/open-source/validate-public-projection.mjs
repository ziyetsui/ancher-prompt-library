import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { relative, resolve, sep } from 'node:path'

import { validateProjection } from '../../packages/content-exporter/src/index.mjs'

const ROOT = resolve(import.meta.dirname, '../..')
const PUBLIC_DATA_DIRECTORY = resolve(ROOT, 'data/public')

/**
 * Validates the actual on-disk public release as one cross-file unit. A lone,
 * empty .gitkeep is the only fixture/pre-export state that does not require a
 * manifest. Once any release file exists, manifest/schema/hash/path failures
 * are fatal.
 */
export function validatePublicProjectionDirectory(directory = PUBLIC_DATA_DIRECTORY) {
  const root = resolve(directory)
  if (!existsSync(root)) return { state: 'empty', fileCount: 0, manifest: null }

  const files = walk(root)
  const relativePaths = files.map((file) => projectPath(root, file)).sort((left, right) => left.localeCompare(right, 'en'))
  if (relativePaths.length === 0) return { state: 'empty', fileCount: 0, manifest: null }
  if (relativePaths.length === 1 && relativePaths[0] === '.gitkeep') {
    if (statSync(files[0]).size !== 0) throw new Error('data/public/.gitkeep must be empty')
    return { state: 'empty', fileCount: 1, manifest: null }
  }
  if (relativePaths.includes('.gitkeep')) throw new Error('data/public/.gitkeep is allowed only when no release files exist')
  if (!relativePaths.includes('manifest.json')) throw new Error('non-empty data/public requires manifest.json')

  const entries = relativePaths
    .filter((path) => path !== 'manifest.json')
    .concat('manifest.json')
    .map((path) => ({ path, content: readFileSync(resolvePublicPath(root, path), 'utf8') }))
  const manifest = validateProjection({ files: entries })
  return { state: manifest.release.state, fileCount: entries.length, manifest }
}

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name)
    if (entry.isSymbolicLink()) throw new Error(`symbolic links are forbidden in data/public: ${projectPath(directory, path)}`)
    if (entry.isDirectory()) return walk(path)
    if (entry.isFile()) return [path]
    throw new Error(`unsupported filesystem entry in data/public: ${path}`)
  })
}

function projectPath(root, file) {
  return relative(root, file).split(sep).join('/')
}

function resolvePublicPath(root, path) {
  const target = resolve(root, path)
  const child = relative(root, target)
  if (child === '..' || child.startsWith(`..${sep}`)) throw new Error(`public projection path escapes data/public: ${path}`)
  return target
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = validatePublicProjectionDirectory()
    console.log(`public projection validation passed: ${result.state} state, ${result.fileCount} file(s)`)
  } catch (error) {
    console.error(`public projection validation failed: ${error instanceof Error ? error.message : String(error)}`)
    process.exitCode = 1
  }
}
