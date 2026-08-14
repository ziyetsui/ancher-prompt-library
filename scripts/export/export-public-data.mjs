/**
 * Private-runtime export entrypoint.
 *
 * ANCHER_EXPORT_INPUT must point to a private JSON read model produced after
 * Payload's approved-for-export query. The file is never copied to Git. This
 * command writes only the filtered, deterministic projection under data/public
 * (or ANCHER_EXPORT_OUTPUT) and deliberately leaves Git branch/PR creation to
 * the protected release workflow.
 */
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import { exportApprovedProjection, readManifest, writeProjection } from '../../packages/content-exporter/src/index.mjs'

const inputPath = process.env.ANCHER_EXPORT_INPUT
const outputDirectory = resolve(process.env.ANCHER_EXPORT_OUTPUT ?? 'data/public')

if (!inputPath) {
  console.error('ANCHER_EXPORT_INPUT is required and must reference a private approved-export read model')
  process.exitCode = 1
} else {
  try {
    const input = JSON.parse(await readFile(resolve(inputPath), 'utf8'))
    const previousManifest = await readManifest(outputDirectory)
    const projection = exportApprovedProjection(input)
    const result = await writeProjection(outputDirectory, projection, { previousManifest })
    console.log(`public projection prepared: ${projection.manifest.itemCount} prompt(s), ${projection.manifest.indexCount} index shard(s), ${result.removedPaths.length} targeted removal(s)`)
  } catch (error) {
    console.error(`public projection failed: ${error instanceof Error ? error.message : String(error)}`)
    process.exitCode = 1
  }
}
