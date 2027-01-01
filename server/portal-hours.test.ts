import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calendarDate, plusDays, weekday } from '../shared/dates.js'
import { hoursInput, occurrences, offered, type PublicSlot } from '../shared/portal.js'
import { fixture, contact, other, secret, route, path, pg } from './portal-fixture.js'

test('Sprechzeiten · Raster, Laufzeit, Vorlauf und Zeitumstellung', () => {
  // Sunday, 28 March 2027 starts summer time in Germany.
  const monday = '2027-03-22'
  const plan = { weekdays: [0, 6], start: '09:00', end: '10:10', from: monday, until: '2027-04-04', weeks: 4 }
  assert.equal(offered(plan, 20), 24)
  const list = occurrences(plan, 20, monday)
  assert.deepEqual([...new Set(list.map((t) => t.date))], [monday, '2027-03-28', '2027-03-29', '2027-04-04'])
  assert.deepEqual(list.slice(3, 6), [
    { date: '2027-03-28', start: '09:00', end: '09:20' },
    { date: '2027-03-28', start: '09:20', end: '09:40' },
    { date: '2027-03-28', start: '09:40', end: '10:00' },
  ])
  assert.equal(occurrences({ ...plan, from: '2027-04-05', until: undefined, weeks: 2 }, 20, monday).length, 0)
  assert.equal(occurrences({ ...plan, until: undefined, weeks: 1 }, 20, monday).at(-1)?.date, '2027-03-28')
  const id = '0a4a7f0e-6e0d-4c62-9d4e-0f8e6d1b2a3c'
  const input = { ...plan, reasonId: id, userId: id, room: '' }
  assert.ok(hoursInput.safeParse(input).success)
  for (const wrong of [
    { end: '09:00' },
    { weekdays: [] },
    { weekdays: [1, 1] },
    { weekdays: [7] },
    { weeks: 26 },
    { until: '2027-03-21' },
    { note: 'x' },
  ])
    assert.equal(hoursInput.safeParse({ ...input, ...wrong }).success, false, JSON.stringify(wrong))
})

async function office(t: Parameters<typeof fixture>[0], fields: object = {}) {
  const f = await fixture(t)
  const reason = await f.desk(path + '/reasons', { name: 'Kontrolle', type: 'Kontrolle', minutes: 20 }, 201)
  const date = f.slot.date
  const plan = {
    reasonId: reason.id,
    userId: f.slot.userId,
    room: f.slot.room,
    weekdays: [weekday(date)],
    start: '09:00',
    end: '10:00',
    from: calendarDate(),
    until: date,
    weeks: 2,
    ...fields,
  }
  const hours = await f.desk(path + '/hours', plan, 201)
  // Leave out today, whose times depend on when the test runs.
  const times = async (): Promise<PublicSlot[]> =>
    (await f.web('/portal/slots')).filter((s: PublicSlot) => s.date === date)
  return { ...f, reason, plan, hours, date, times }
}

test(
  'Sprechzeiten · Zwei Personen und ein Anruf wählen dieselbe Zeit, nur eine Buchung entsteht',
  pg,
  async (t) => {
    const { web, desk, times, load, pool, identity, second, date, reason } = await office(t)
    const count = async () =>
      (await pool.query("SELECT 1 FROM extension_records WHERE feature='portal'")).rowCount
    const list = await times()
    assert.deepEqual(
      list.map(({ id: _, ...s }) => s),
      ['09:00', '09:20', '09:40'].map((start, i) => ({
        date,
        start,
        end: ['09:20', '09:40', '10:00'][i],
        reason: 'Kontrolle',
      })),
    )
    assert.deepEqual(await times(), list)
    assert.equal(await count(), 2)
    const slotId = list[1].id,
      codes = [secret(), secret(), secret()]
    await Promise.all([
      web('/portal/requests', { slotId, contact, code: codes[0] }, 201),
      web('/portal/requests', { slotId, contact: other, code: codes[1] }, 201),
      desk(path + '/phone', { slotId, contact: other, code: codes[2] }, 201),
    ])
    // One stored time for three requests. The list and its IDs are unchanged.
    assert.equal(await count(), 6)
    assert.deepEqual(await times(), list)
    const board = await load()
    assert.equal(board.slots.filter((s) => s.id === slotId).length, 1)
    assert.equal(board.reasons[0].id, reason.id)
    const pick = (birthDate: string) => board.requests.find((r) => r.contact.birthDate === birthDate)!
    const attempts = await Promise.all([
      desk(route(pick(contact.birthDate).id) + '/accept', identity, [201, 409]),
      desk(route(pick(other.birthDate).id) + '/accept', { ...identity, patientId: second.id }, [201, 409]),
    ])
    assert.equal(attempts.filter((a) => a.id).length, 1)
    assert.equal(attempts.find((a) => a.id).type, 'Kontrolle')
    assert.equal((await pool.query('SELECT 1 FROM appointments')).rowCount, 1)
    assert.deepEqual(
      (await times()).map((s) => s.start),
      ['09:00', '09:40'],
    )
    assert.equal((await load()).requests.filter((r) => r.conflict).length, 2)
  },
)

test('Sprechzeiten · Einzelne Zeit sperren, Sprechzeit und danach Besuchsgrund beenden', pg, async (t) => {
  const { web, desk, times, load, hours, reason, plan } = await office(t)
  const [first, next, last] = await times()
  const code = secret()
  await web('/portal/requests', { slotId: next.id, contact, code }, 201)
  await desk(path + '/slots/' + first.id + '/close', { revision: 1 }, 204)
  await desk(path + '/slots/' + first.id + '/close', { revision: 2 }, 409)
  assert.deepEqual(
    (await times()).map((s) => s.id),
    [next.id, last.id],
  )
  await web('/portal/requests', { slotId: first.id, contact, code: secret() }, 409)
  // An occurrence works as a counterproposal without having been stored.
  const [request] = (await load()).requests
  await desk(route(request.id) + '/counter', { revision: 1, slotId: last.id })
  assert.equal((await web('/portal/status', { code })).slot.start, last.start)
  await desk(path + '/reasons/' + reason.id + '/close', { revision: 1 }, 409)
  await desk(path + '/hours/' + hours.id + '/close', { revision: 2 }, 409)
  await desk(path + '/hours/' + hours.id + '/close', { revision: 1 }, 204)
  assert.deepEqual(await times(), [])
  assert.equal((await web('/portal/status', { code })).status, 'conflict')
  await web('/portal/requests', { slotId: next.id, contact, code: secret() }, 409)
  assert.equal((await load()).requests.length, 1)
  await desk(path + '/reasons/' + reason.id + '/close', { revision: 1 }, 204)
  await desk(path + '/hours', plan, 409)
  const board = await load()
  assert.deepEqual([board.reasons, board.hours], [[], []])
})

test('Sprechzeiten · Gleichzeitiges Beenden und Anfragen lässt keine buchbare Zeit zurück', pg, async (t) => {
  const { web, desk, times, load, hours } = await office(t)
  const list = await times()
  const results = await Promise.all([
    ...list.map((s) => web('/portal/requests', { slotId: s.id, contact, code: secret() }, [201, 409])),
    desk(path + '/hours/' + hours.id + '/close', { revision: 1 }, 204),
  ])
  assert.deepEqual(await times(), [])
  const board = await load()
  assert.equal(board.requests.length, results.filter((r) => r?.status).length)
  assert.ok(board.requests.every((r) => r.conflict))
})

test('Sprechzeiten · Kalender, Abwesenheit, Öffnungszeiten und Einzelfreigaben gehen vor', pg, async (t) => {
  const { owner, desk, times, open, slot, identity, date, plan } = await office(t)
  const apt = await desk(
    '/appointments',
    { ...slot, patientId: identity.patientId, start: '09:10', end: '09:30' },
    201,
  )
  assert.deepEqual(
    (await times()).map((s) => s.start),
    ['09:40'],
  )
  await desk(path + '/slots', { ...slot, start: '09:45', end: '10:15' }, 409)
  await open({ start: '10:00', end: '10:30' })
  assert.deepEqual(
    (await times()).map((s) => [s.start, s.reason]),
    [
      ['09:40', 'Kontrolle'],
      ['10:00', undefined],
    ],
  )
  const settings = await owner('/practice')
  const hours = settings.hours.map((h: object) => ({ ...h, open: true, start: '10:00', end: '18:00' }))
  await owner('/practice', { ...settings, hours, enforceHours: true }, 200, 'PUT')
  assert.deepEqual(
    (await times()).map((s) => s.start),
    ['10:00'],
  )
  await desk('/appointments/' + apt.id + '/cancel', { revision: 1, reason: 'Probe' })
  await desk('/appointments/absences', { userId: slot.userId, from: date, to: date }, 201)
  assert.deepEqual(await times(), [])
  await desk(path + '/hours', { ...plan, start: '09:30', end: '11:00' }, 409)
  await desk(path + '/hours', { ...plan, start: '10:00', end: '10:10' }, 400)
  await desk(
    path + '/hours',
    { ...plan, start: '10:00', end: '11:00', from: plusDays(calendarDate(), -1) },
    400,
  )
  await desk(
    path + '/hours',
    { ...plan, weekdays: [0, 1, 2, 3, 4, 5, 6], start: '10:00', end: '23:00', until: undefined, weeks: 25 },
    400,
  )
})

test('Sprechzeiten · Nur der praxisweite Empfang verwaltet Besuchsgründe und Zeiten', pg, async (t) => {
  const { web, staff, desk, plan, reason, hours } = await office(t)
  const limited = await staff('practitioner', true)
  const reasonBody = { name: 'Beratung', type: 'Sprechstunde', minutes: 15 }
  for (const [send, status] of [
    [limited, 403],
    [web, 401],
  ] as const) {
    await send(path + '/reasons', reasonBody, status)
    await send(path + '/hours', plan, status)
    await send(path + '/reasons/' + reason.id + '/close', { revision: 1 }, status)
    await send(path + '/hours/' + hours.id + '/close', { revision: 1 }, status)
  }
  await desk(path + '/reasons', { ...reasonBody, name: ' kontrolle ' }, 409)
  await desk(path + '/reasons', { ...reasonBody, minutes: 4 }, 400)
  await desk(path + '/reasons', { ...reasonBody, type: 'Unbekannt' }, 400)
  // Settings share a table with slots but never pass as one.
  await web('/portal/requests', { slotId: hours.id, contact, code: secret() }, [404, 409])
  await desk(path + '/slots/' + reason.id + '/close', { revision: 1 }, [404, 409])
  await desk(path + '/hours/' + reason.id + '/close', { revision: 1 }, [404, 409])
})
