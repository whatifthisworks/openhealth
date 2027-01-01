// Run from the repository root with node --import tsx zulassung/scripts/kvdt-abgleich.mjs.
// Use the actual OpenHealth encoder with a closed synthetic input, never a patient's file.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { encodeFragment, parseFragment, profile } from '../../shared/interfaces/kvdt.ts'
import { readFields } from '../../shared/interfaces/fields.ts'
import { positions } from '../lib/kvdt.mjs'

const input = {
  patientId: 'TEST-ADT-01',
  days: [
    { date: '2027-01-05', fees: ['00001', '00002', '00001'] },
    { date: '2027-01-06', fees: ['00003'] },
  ],
}
const text = encodeFragment(input)
assert.deepEqual(parseFragment(text), input)
assert.deepEqual(
  readFields(text).map(({ code, value }) => [code, value]),
  [
    ['8000', '0101'],
    ['3000', 'TEST-ADT-01'],
    ['5000', '20270105'],
    ['5001', '00001'],
    ['5001', '00002'],
    ['5001', '00001'],
    ['5000', '20270106'],
    ['5001', '00003'],
  ],
)
assert.throws(() => encodeFragment({ ...input, days: input.days.toReversed() }))
assert.throws(() => parseFragment(text.replace('017500020270105\r\n', '')))
const present = new Set(readFields(text).map(({ code }) => code))
const required = positions.filter((row) => row.record === '0101' && row.kind === 'M')
const missing = required.map((row) => row.id).filter((id) => !present.has(id))
console.log(
  JSON.stringify(
    {
      profile,
      synthetic: true,
      sha256: createHash('sha256').update(text).digest('hex'),
      days: input.days.length,
      fees: input.days.flatMap((d) => d.fees).length,
      present: [...present],
      mandatory: required.length,
      missing,
    },
    null,
    2,
  ),
)
// Keep the published gap report honest if the codec or the DSB changes.
assert.deepEqual(missing, [
  '3101',
  '3102',
  '3103',
  '3108',
  '3110',
  '4101',
  '4104',
  '4106',
  '4111',
  '4131',
  '4132',
  '4121',
  '4122',
  '4239',
])
