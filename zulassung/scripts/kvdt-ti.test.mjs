import assert from 'node:assert/strict'
import { test } from 'node:test'
import { demonstration, encodeTi, evaluateTi, parseTi } from '../lib/kvdt-ti.mjs'

// P2-67, Anforderungskatalog KVDT 6.11, S. 20–21. These are current
// examples, not the three older submissions from the TI-Pauschale kit.
const ids = [11, 1, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13]
const values = (digits) => Object.fromEntries(ids.map((id, i) => [id, Number(digits[i])]))
const site = 'TEST-BSNR-01'
const date = '2027-01-01'
const daily = { site, date, values: values('000000000000') }
const previous = { site, quarter: '2026-Q4', values: values('111111111111') }
const input = { site, date, daily }

for (const [i, digits] of ['111111111111', '001010111100', '101011011111'].entries()) {
  test('P2-67 · Aktuelles Katalogbeispiel ' + (i + 1) + ' mit zwölf Paaren', () => {
    const example = values(digits)
    const result = evaluateTi({ ...input, daily: { ...daily, values: example } })
    assert.deepEqual(result.values, example)
    const fields = ids.map(
      (id, index) => (id >= 10 ? '011' : '010') + '0225' + id + '\r\n0100226' + digits[index] + '\r\n',
    )
    assert.equal(encodeTi(result.values), fields.join(''))
    assert.equal(Buffer.byteLength(encodeTi(result.values)), 244)
    assert.deepEqual(parseTi(fields.join('')), example)
    assert.deepEqual(parseTi(fields.reverse().join('')), example)
  })
}

test('Nur das direkte Vorquartal derselben Betriebsstätte bzw. Krankenhaus-IK zählt', () => {
  assert.deepEqual(evaluateTi({ ...input, previous }).values, previous.values)
  for (const other of [
    { ...previous, quarter: '2026-Q3' },
    { ...previous, quarter: '2027-Q1' },
    { ...previous, site: 'TEST-BSNR-02' },
    { ...previous, site: 'TEST-IK-01' },
  ]) {
    const result = evaluateTi({ ...input, previous: other })
    assert.deepEqual(result.values, daily.values)
    assert.equal(result.unconfirmed.length, 12)
  }
  const ik = 'TEST-IK-01'
  const result = evaluateTi({
    site: ik,
    date,
    daily: { ...daily, site: ik },
    previous: { ...previous, site: ik, values: { 11: 1, 13: 0 } },
  })
  assert.equal(result.values[11], 1)
  assert.equal(result.values[13], 0)
  assert.equal(result.unconfirmed.length, 10)
})

test('Aktuelles Ja, ePA-Vorbelegung, manuelle Änderungen und Kenntnisnahme bleiben getrennt', () => {
  const args = {
    ...input,
    daily: { ...daily, values: { ...daily.values, 5: 1 } },
    previous: { ...previous, values: { 11: 1, 5: 0, 13: 0 } },
    corrections: { 11: 0, 13: 1 },
  }
  const result = evaluateTi(args)
  assert.equal(result.rows.find((row) => row.code === 11).preset, 1)
  assert.deepEqual(result.values, { ...daily.values, 5: 1, 13: 1 })
  assert.deepEqual(
    result.notices.map((row) => row.code),
    [11, 5, 13],
  )
  const seen = { site, date, values: { 11: 0, 5: 0, 13: 1 } }
  const reviewed = evaluateTi({ ...args, seen })
  assert.deepEqual(reviewed.changes, result.changes)
  assert.deepEqual(
    reviewed.notices.map((row) => row.code),
    [5],
  )
  assert.equal(evaluateTi({ ...args, seen: { ...seen, values: result.values } }).notices.length, 0)
  assert.equal(evaluateTi({ ...args, seen: { ...seen, site: 'TEST-IK-01' } }).notices.length, 3)
  assert.equal(evaluateTi({ ...args, seen: { ...seen, date: '2026-12-31' } }).notices.length, 3)
  assert.equal(evaluateTi({ ...input, previous }).notices.length, 0)
})

test('Abweichender Tagesstand, unbekannte Ausprägungen und fremde Kennungen scheitern', () => {
  const on = (date) => evaluateTi({ ...input, date, daily: { ...daily, date } })
  assert.doesNotThrow(() => on('2027-03-31'))
  for (const date of ['2026-12-31', '2027-02-29', '2027-04-01']) assert.throws(() => on(date))
  assert.throws(() => evaluateTi({ ...input, date: '2027-01-02' }))
  assert.throws(() => evaluateTi({ ...input, site: 'TEST-IK-01' }))
  assert.throws(() => evaluateTi({ ...input, daily: { ...daily, values: { 11: 1 } } }))
  assert.throws(() => encodeTi({ 11: 0 }))
  for (const invalid of [{ 2: 1 }, { 11: 2 }, { 13: '1' }, { 1: null }, { '01': 0 }, { 14: 0 }]) {
    assert.throws(() => evaluateTi({ ...input, corrections: invalid }))
    assert.throws(() => evaluateTi({ ...input, previous: { ...previous, values: invalid } }))
    assert.throws(() => encodeTi({ ...daily.values, ...invalid }))
  }
})

test('Unvollständige, doppelte, verkehrte oder fehlerhaft kodierte Feldpaare werden abgewiesen', () => {
  const valid = encodeTi(daily.values)
  const first = '011022511\r\n01002260\r\n'
  for (const invalid of [
    valid.slice(first.length),
    valid + first,
    valid.slice(0, -2),
    valid.replaceAll('\r\n', '\n'),
    valid.replace('011022511', '010022511'),
    valid.replace('011022511', '011022510'),
    valid.replace('011022511', '011022501'),
    valid.replace('01002251', '01002252'),
    valid.replace('01002260', '01002262'),
    valid.replace('01002260', '011022600'),
    valid.replace('01002260', '0100225ä'),
    valid.replace('01002260', '01002251'),
    valid.replace(first, '01002260\r\n011022511\r\n'),
  ])
    assert.throws(() => parseTi(invalid))
})

test('Das reproduzierbare Arbeitsblatt enthält lesbare Feldwerte und die echte Fehlerprobe', () => {
  const report = demonstration()
  assert.equal(demonstration(), report)
  assert.match(report, /Unzulässige Kennung in FK 0225/)
  assert.match(report, /auf noch ungesehene Änderungen hinweisen · eRezept/i)
  const excerpt = report.match(/```text\n([\s\S]+?)```/)[1].replaceAll('\n', '\r\n')
  assert.deepEqual(parseTi(excerpt), values('110011011100'))
})
