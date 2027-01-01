import assert from 'node:assert/strict'
import { test } from 'node:test'
import { functions, positions } from '../lib/kvdt.mjs'
import { kvdtFiles } from './kvdt.mjs'

test('KVDT 6.11 · Präfixe, abweichende IDs und Querverweise korrekt abgrenzen', () => {
  assert.equal(new Set(functions.map((row) => row.id)).size, 240)
  assert.equal(new Set(functions.map((row) => row.topic)).size, 52)
  assert.deepEqual(
    ['Pflicht', 'Konditionale Pflicht', 'Optional'].map(
      (kind) => functions.filter((r) => r.kind === kind).length,
    ),
    [118, 85, 37],
  )
  for (const [id, page] of [
    ['P2-67', 18],
    ['KP2-185', 39],
    ['KP2-505', 69],
    ['K2-512', 70],
    ['KP2-512', 70],
    ['P2-600', 85],
    ['KP2-966', 119],
    ['P2.6-10', 138],
    ['K8-06', 146],
    ['P5-20', 149],
    ['KP6-872', 165],
  ]) {
    assert.ok(functions.find((r) => r.id === id)?.url.endsWith('#page=' + page), id)
  }
})
test('Datensatzbeschreibung 6.10 · Feldreihenfolge und Zweige über Seitengrenzen erhalten', () => {
  const counts = {
    con0: 4,
    con9: 1,
    besa: 52,
    rvsa: 8,
    adt0: 25,
    adt9: 1,
    '0101': 125,
    '0102': 143,
    '0103': 113,
    '0104': 110,
  }
  assert.equal(positions.length, 582)
  for (const [record, count] of Object.entries(counts)) {
    const list = positions.filter((p) => p.record === record)
    assert.equal(list.length, count)
    assert.equal(list[0].id, '8000')
    assert.ok(list.every((r, i) => r.position === i + 1 && r.path.split(' › ').length === Number(r.depth)))
  }
  assert.deepEqual(
    positions.filter((r) => r.id === '0226').map((r) => r.path),
    ['0201 › 0225 › 0226', '0213 › 0225 › 0226'],
  )
  const adt = positions.filter((p) => p.record === '0101')
  assert.equal(adt.filter((r) => r.kind === 'M').length, 16)
  assert.equal(adt.find((r) => r.id === '4254').path, '4234 › 4235 › 4253 › 4254')
  assert.equal(adt.find((r) => r.id === '5001').path, '5000 › 5001')
  assert.equal(adt.find((r) => r.id === '3677').path, '3673 › 3677')
})
test('Antrag, Register und Generalprobe bleiben als offene Arbeitskopien verwendbar', () => {
  const files = kvdtFiles()
  for (const [name, count] of [
    ['antrag', 16],
    ['funktionen', 240],
    ['felder', 582],
    ['quellen', 5],
  ]) {
    const text = files['kvdt-' + name + '.csv']
    assert.equal(text.trim().split('\r\n').length, count + 1)
    if (name !== 'quellen') assert.equal(text.match(/"Offen"/g)?.length, count)
  }
  assert.ok(files['kvdt-voranfrage.md'].endsWith('[Name und Organisation ergänzen]\n'))
  assert.doesNotMatch(files['kvdt-generalprobe.md'], /\]\(\//)
  assert.match(files['kvdt-quellen.csv'], /94aa793765f0406884a0154d7296de26e7f03c09a925b6257a9ea5ee83641f1c/)
})
