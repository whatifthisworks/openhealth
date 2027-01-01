import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Keep install paths as in scripts/release_bundle.py. A nested copy can have a
// different scope from the top-level dependency, even for the same version.
export function inventory(manifest, lockfile) {
  const { packages } = JSON.parse(lockfile)
  const root = packages['']
  const groups = ['dependencies', 'devDependencies', 'optionalDependencies']
  for (const key of ['name', 'version', 'license', ...groups]) {
    assert.deepEqual(root[key], manifest[key], `Abweichung bei ${key} in package-lock.json`)
  }
  const direct = new Set(groups.flatMap((group) => Object.keys(manifest[group] ?? {})))
  for (const name of direct) {
    assert.ok(packages['node_modules/' + name], `Lockfile-Eintrag fehlt für ${name}`)
  }

  const entries = []
  for (const [path, item] of Object.entries(packages)) {
    if (!path) continue
    const name = path.split('node_modules/').at(-1)
    assert.ok(path.startsWith('node_modules/') && name && item.version, `Paket unvollständig in ${path}`)
    entries.push({
      path,
      name: item.name ?? name,
      version: item.version,
      license: item.license?.trim() || 'Angabe fehlt',
      direct: path === 'node_modules/' + name && direct.has(name),
      development: !!(item.dev || item.devOptional),
      runtime: !item.dev,
      optional: !!(item.optional || item.devOptional),
    })
  }
  entries.sort(
    (a, b) =>
      Number(b.direct) - Number(a.direct) ||
      Number(a.development) - Number(b.development) ||
      a.name.localeCompare(b.name, 'de') ||
      a.path.localeCompare(b.path, 'de'),
  )
  return {
    version: manifest.version,
    license: manifest.license,
    lockSha256: createHash('sha256').update(lockfile).digest('hex'),
    entries,
  }
}

function cell(value) {
  // Preserve ordinary scoped npm names, but never export spreadsheet formulas.
  const unsafe = /^\s*[=+@-]/.test(value) && !/^@[\w.-]+\/[\w.-]+$/.test(value)
  return '"' + (unsafe ? "'" : '') + value.replaceAll('"', '""') + '"'
}

export function csv({ version, lockSha256, entries }) {
  const rows = [
    [
      'Paket',
      'Version',
      'Lizenz',
      'Abhängigkeit',
      'Einsatz',
      'Optional',
      'Installationspfad',
      'OpenHealth',
      'SHA-256 package-lock.json',
    ],
    ...entries.map((item) => [
      item.name,
      item.version,
      item.license,
      item.direct ? 'Direkt' : 'Transitiv',
      item.development ? 'Entwicklung' : 'Laufzeit',
      item.development && item.runtime ? 'Zusätzlich zur Laufzeit' : item.optional ? 'Ja' : 'Nein',
      item.path,
      version,
      lockSha256,
    ]),
  ]
  return '\uFEFF' + rows.map((row) => row.map(cell).join(';')).join('\r\n') + '\r\n'
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const portal = (file) => new URL('../' + file, import.meta.url)
  const manifest = JSON.parse(readFileSync(portal('../package.json'), 'utf8'))
  const data = inventory(manifest, readFileSync(portal('../package-lock.json'), 'utf8'))
  mkdirSync(portal('generated'), { recursive: true })
  mkdirSync(portal('public/downloads'), { recursive: true })
  writeFileSync(portal('generated/inventory.json'), JSON.stringify(data) + '\n')
  writeFileSync(portal('public/downloads/abhaengigkeiten.csv'), csv(data))
  console.log(`OpenHealth ${data.version} · ${data.entries.length} npm-Einträge`)
}
