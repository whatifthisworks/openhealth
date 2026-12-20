// No application dependencies or runtime services are required.
import { existsSync, rmSync } from 'node:fs'

await import('./sync-roadmap.mjs')
if (process.exitCode) process.exit(process.exitCode)

if (existsSync(new URL('../../shared/module-catalog.json', import.meta.url))) {
  await import('./sync-modules.mjs')
} else {
  // Older product revisions have only 13 of the 23 published modules.
  rmSync(new URL('../../output/website/modules.json', import.meta.url), { force: true })
  console.warn('Kein gemeinsamer Modulkatalog. Der veröffentlichte Stand bleibt erhalten.')
}
