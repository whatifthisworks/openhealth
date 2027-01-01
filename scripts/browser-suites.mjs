// Short names for 'npm run test:browser -- calendar team'. New files require an explicit choice.
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const standard = `
accessibility ai-report ai-review billing calendar communication community country coverage desk
devices discharge discharge-personal document-inbox exercises form-builder handover hmv-smoke home
home-network household household-office household-rides maintenance marketplace partner patient-app
physio pilot-active pilot-control planning portal portal-hours portfolio portfolio-issuer practice-overview
profiles quota quota-board records rehearsal remedies search session setup sites speech start studio
tablet team today video visits waiting workflows
`
  .trim()
  .split(/\s+/)

// Tests with their own build, fixtures or runner stay opt-in.
const separate = {
  'design-system-browser.mjs': 'Eigener Build mit npm run build:design-system',
  'discharge-transition.mjs': 'Vergleicht die entpackten Testpakete der Versionen 8 und 9',
  'dmp-browser.mjs': 'npm run test:dmp:browser braucht das gebaute Prüflabor unter output/dmp',
  'dmp-demo-browser.mjs': 'Öffentliche Demo aus npm run build:demo oder DEMO_URL',
  'germany-browser.mjs': 'Braucht die separate Prüfmappe unter output/deutschland',
  'hmv-auto.mjs': 'npm run test:hmv:updates braucht einen Testkatalog',
  'hmv-browser.mjs': 'npm run test:hmv braucht den Testkatalog und die Testpersonen',
  'household-usability.mjs': 'Eigener Offline-Lauf mit wählbarem Browser und Haushaltspaket',
  'keycloak-browser.mjs': 'Startet eine eigene Docker-Umgebung mit Keycloak',
  'pilot-browser.mjs': 'PILOT_BROWSER=1 npm run benchmark:patients erzeugt 10.000 Testpersonen',
}

function discover() {
  const root = new URL('./', import.meta.url)
  return readdirSync(root, { recursive: true }).filter((file) => {
    if (file.endsWith('-browser.mjs') || file === 'hmv-smoke.mjs') return true
    if (!/\.[cm]?[jt]s$/.test(file) || file.endsWith('browser-fixture.mjs')) return false
    // Include scripts with non-standard names that load Playwright or a shared fixture.
    const source = readFileSync(new URL(file, root), 'utf8')
    return /\bimport\([^)]*\b(?:PLAYWRIGHT_MODULE|playwright)\b|(?:from |import\()['"][^'"]*(?:playwright|browser-fixture\.mjs)['"]/.test(
      source,
    )
  })
}

export function browserFiles(requested = [], files = discover()) {
  const suite = new Map(
    standard.map((name) => [name, name === 'hmv-smoke' ? 'hmv-smoke.mjs' : name + '-browser.mjs']),
  )
  const classified = [...suite.values(), ...Object.keys(separate)]
  if (new Set(classified).size !== standard.length + Object.keys(separate).length)
    throw Error('Browser-Test doppelt eingetragen')
  const unknown = files.filter((file) => !classified.includes(file))
  const missing = classified.filter((file) => !files.includes(file))
  if (unknown.length) throw Error('Browser-Test ohne Zuordnung: ' + unknown.join(', '))
  if (missing.length) throw Error('Browser-Test fehlt: ' + missing.join(', '))
  return (requested.length ? requested : standard).map((name) => {
    if (!suite.has(name)) throw Error('Kein Standard-Browsertest: ' + name)
    return 'scripts/' + suite.get(name)
  })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  if (args.length === 1 && args[0] === '--list') console.log(browserFiles().join('\n'))
  else {
    const result = spawnSync(
      process.execPath,
      ['--import', 'tsx', '--test', '--test-reporter=tap', '--test-concurrency=2', ...browserFiles(args)],
      { stdio: 'inherit' },
    )
    if (result.error) throw result.error
    process.exitCode = result.status ?? 1
  }
}
