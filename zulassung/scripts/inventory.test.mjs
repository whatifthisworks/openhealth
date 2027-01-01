import assert from 'node:assert/strict'
import { test } from 'node:test'
import { csv, inventory } from './inventory.mjs'

const manifest = {
  name: 'beispiel',
  version: '1.0.0',
  license: 'AGPL-3.0-only',
  dependencies: { '@test/modul': '^2.0.0' },
  devDependencies: { werkzeug: '1.2.3' },
}
const packages = {
  '': manifest,
  'node_modules/@test/modul': { version: '2.1.1', license: 'MIT', resolved: 'https://intern.invalid/' },
  'node_modules/werkzeug': { version: '1.2.3', license: 'ISC', dev: true },
  'node_modules/werkzeug/node_modules/@test/modul': { version: '2.1.1', license: 'MIT', dev: true },
  'node_modules/plattform': { version: '3.0.0', devOptional: true },
}
const lockfile = JSON.stringify({ packages })

test('Jeder Installationspfad behält Version, Lizenz und Verwendungsbereich', () => {
  const { entries } = inventory(manifest, lockfile)
  assert.equal(entries.length, 4)
  const [direct, nested] = entries.filter((row) => row.name === '@test/modul')
  assert.equal(direct.version, '2.1.1')
  assert.equal(direct.license, 'MIT')
  assert.ok(direct.direct && direct.runtime)
  assert.ok(!nested.direct && !nested.runtime && nested.development)
  const platform = entries.find((row) => row.name === 'plattform')
  assert.ok(platform.development && platform.runtime && platform.optional)
  assert.equal(platform.license, 'Angabe fehlt')
  assert.ok(!JSON.stringify(entries).includes('intern.invalid'))
})

test('Unvollständige oder abweichende Lockdateien stoppen den Export', () => {
  assert.throws(() => inventory({ ...manifest, version: '2.0.0' }, lockfile), /Abweichung/)
  assert.throws(() => inventory(manifest, JSON.stringify({ packages: { '': manifest } })), /fehlt/)
})

test('CSV erhält die Pfade und maskiert Formeln, Anführungszeichen und Trennzeichen', () => {
  const data = inventory(manifest, lockfile)
  data.entries[0].license = '="Text";0'
  const report = csv(data)
  assert.ok(report.startsWith('\uFEFF"Paket";'))
  assert.equal(report.trimEnd().split('\r\n').length, 5)
  assert.ok(report.includes(`"@test/modul";"2.1.1";"'=""Text"";0"`))
  assert.ok(report.includes('node_modules/werkzeug/node_modules/@test/modul'))
  assert.ok(report.includes(data.lockSha256))
  assert.ok(!report.includes('intern.invalid'))
})
