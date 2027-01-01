import test from 'node:test'
import assert from 'node:assert/strict'
import { createDemo } from './src/demo'
import { demoTarget, clinicAreas, examples, examplesByModule } from './src/demo-examples'
import { specialtyFrom } from './src/demo-cases'
import { stays } from './src/demo-clinic'
import type { DemoCase } from './src/demo-admin'

test('Der Lesekatalog verlinkt alle 32 Beispiele und 190 Formulare eindeutig', () => {
  assert.equal(examples.length, 32)
  assert.equal(new Set(examples.map((m) => m.slug)).size, 32)
  assert.equal(examples.flatMap((m) => m.forms).length, 190)
  for (const item of examples) {
    assert.ok(examplesByModule[item.id].every(Boolean))
    assert.ok(demoTarget('?modul=' + item.slug).page)
  }
  for (const [area] of clinicAreas) {
    assert.deepEqual(demoTarget('?modul=' + area), { specialty: 'klinik', page: 'demoClinic', area })
  }
  for (const id of ['', 'constructor', '__proto__', 'unbekannt']) {
    assert.deepEqual(demoTarget('?modul=' + id), {})
    assert.equal(specialtyFrom('?fachbereich=' + id), 'physiotherapie')
  }
})

for (const specialty of ['klinik', 'zahnarztpraxis'] as const) {
  test(specialty + ' · Termine, Dokumente und Akten gehören zusammen und lassen sich nur lesen', async () => {
    const { readDemo, guest } = createDemo(specialty)
    const cases = await readDemo<DemoCase[]>('/demo/cases', 'GET')
    assert.equal(cases.length, specialty === 'klinik' ? stays.length : 10)
    assert.ok(guest.permissions?.every((p) => p.endsWith('.read')))
    for (const [i, row] of cases.entries()) {
      assert.equal(row.patient.id, row.visit.patientId)
      if (specialty === 'klinik')
        assert.equal(row.patient.firstName + ' ' + row.patient.lastName, stays[i].name)
      for (const doc of row.documents) {
        const { text } = await readDemo<{ text: string }>(
          '/patients/' + row.patient.id + '/documents/' + doc.id + '/preview',
          'GET',
        )
        assert.ok(text.includes(row.patient.lastName))
      }
    }
    for (const path of [
      '/demo/cases',
      '/reception',
      '/modules/hospital-stock/install',
      '/modules/medication-exchange',
      '/modules/inpatient',
    ]) {
      await assert.rejects(readDemo(path, 'POST', {}), /schreibgeschützt/)
    }
  })
}
