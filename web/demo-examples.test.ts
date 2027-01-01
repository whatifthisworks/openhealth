import test from 'node:test'
import assert from 'node:assert/strict'
import { createDemo } from './src/demo'
import { demoTarget, clinicAreas, examples, examplesByModule } from './src/demo-examples'
import { hasWorkflow, workflows } from './src/demo-workflows'
import { specialtyFrom } from './src/demo-cases'
import { stays } from './src/demo-clinic'
import type { DemoCase } from './src/demo-admin'

test('Der Lesekatalog verlinkt alle 32 Beispiele und 190 Formulare eindeutig', () => {
  assert.equal(examples.length, 32)
  assert.equal(new Set(examples.map((m) => m.slug)).size, 32)
  assert.equal(examples.flatMap((m) => m.forms).length, 190)
  for (const item of examples) {
    const route = demoTarget('?modul=' + item.slug)
    if (hasWorkflow(item.id)) {
      assert.equal(route.page, 'extensions')
      assert.equal(route.item, item.id)
    } else {
      assert.ok(examplesByModule[item.id].every(Boolean))
      assert.ok(route.page && route.page !== 'extensions')
    }
  }
  assert.deepEqual(demoTarget('?ansicht=module'), { page: 'extensions' })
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

test('19 interaktive Fälle · jeder Weg hat zwei Entscheidungen und ein eigenes Ergebnis', () => {
  assert.equal(Object.keys(workflows).length, 19)
  for (const [id, { start }] of Object.entries(workflows)) {
    const first = Object.values(start.actions)
    assert.equal(first.length, id === 'hmv' ? 5 : 2, id)
    const outcomes = new Set()
    for (const open of first) {
      const current = open()
      assert.notDeepEqual(current.rows, start.rows, id)
      assert.equal(Object.keys(current.actions).length, 2, id)
      for (const finish of Object.values(current.actions)) {
        const result = finish()
        assert.ok(result.title && result.detail && result.rows.length, id)
        assert.deepEqual(result.actions, {}, id)
        assert.notDeepEqual(result.rows, current.rows, id)
        assert.equal(new Set(result.rows.map(([key]) => key)).size, result.rows.length, id)
        outcomes.add(JSON.stringify(result))
      }
    }
    assert.equal(outcomes.size, first.length * 2, id)
  }
})

test('Teilzahlung, Kontingent, fehlender Nachweis und private Antworten bleiben getrennt', () => {
  const balance = workflows.billing.start.actions['Teilbetrag · 52,50 €']()
  assert.match(
    Object.fromEntries(balance.actions['Zahlung zuordnen']().rows)['Noch offen'].toString(),
    /^52,50/,
  )
  assert.match(
    Object.fromEntries(balance.actions['Zuordnung verwerfen']().rows)['Noch offen'].toString(),
    /^105,00/,
  )
  const quota =
    workflows.psychotherapy.start.actions['Sitzung ausgefallen']().actions['Eine Sitzung vormerken']()
  assert.equal(Object.fromEntries(quota.rows)['Noch frei'], '1')
  const expired = workflows['therapy-insurance'].start.actions['TEST-01 · Januar bis März']()
  assert.equal(Object.fromEntries(expired.rows)['Bericht B-14'], 'Gesperrt')
  assert.ok(!Object.hasOwn(expired.actions, 'Freigabe im Test zeigen'))
  const intake =
    workflows['patient-intake'].start.actions['Dienstag · 09:00 Uhr']().actions['Zusage ansehen']()
  assert.equal(Object.fromEntries(intake.rows)['Übernommen'], 'Keine Angaben')
})
