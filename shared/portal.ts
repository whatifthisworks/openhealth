import { z } from 'zod'
import { clock, minutes, plusDays, weekday } from './dates.js'
import { appointmentTypes, type AppointmentType, type PatientSummary } from './types.js'

export const portalHorizon = 180
export const receiptDays = 14
export interface PortalTime {
  date: string
  start: string
  end: string
}
// The name of the visit reason is public. Slots released one by one have none.
export interface PublicSlot extends PortalTime {
  id: string
  reason?: string
}
export interface PortalSlot extends PublicSlot {
  revision: number
  userId: string
  type: AppointmentType
  room: string
  site?: string
  state: 'open' | 'closed' | 'booked'
  available: boolean
  hoursId?: string
}
export interface PortalContact {
  firstName: string
  lastName: string
  birthDate: string
  phone: string
}
export type RequestState = 'requested' | 'offered' | 'agreed' | 'booked' | 'declined' | 'withdrawn'
export interface Receipt {
  revision: number
  slot: PortalTime
  move?: { slot: PortalTime; agreed: boolean; available: boolean }
  review?: true
  status: RequestState | 'conflict' | 'changed' | 'cancelled'
}
export const portalLabels: Record<Receipt['status'], string> = {
  requested: 'Angefragt',
  offered: 'Gegenvorschlag',
  agreed: 'Vorschlag angenommen',
  booked: 'Bestätigt',
  declined: 'Abgelehnt',
  withdrawn: 'Vorschlag abgelehnt',
  conflict: 'Platz nicht mehr frei',
  changed: 'Termin geändert',
  cancelled: 'Termin entfällt',
}
export interface PortalRequest {
  id: string
  revision: number
  channel: 'web' | 'phone'
  contact: PortalContact
  createdAt: string
  slotId: string
  originalId: string
  status: RequestState
  conflict: boolean
  wish?: PortalTime
}
export interface PortalBooking {
  id: string
  revision: number
  channel: PortalRequest['channel']
  contact: PortalContact
  appointmentRevision: number
  patientRevision: number
  slotId: string
  move?: { slotId: string; agreed: boolean; available: boolean }
}

const text = z
  .string()
  .trim()
  .min(1, 'Bitte ausfüllen.')
  .max(100)
  .regex(/^[^\p{Cc}\p{Cf}]+$/u, 'Bitte ohne Sonderzeichen eingeben.')
const time = z.iso.time({ precision: -1, error: 'Bitte eine Uhrzeit eingeben.' })
const day = z.iso.date('Bitte ein Datum wählen.').refine((value) => value >= '0001-01-01')
export const reasonInput = z.strictObject({
  name: text,
  type: z.enum(appointmentTypes),
  minutes: z
    .int('Bitte ganze Minuten eingeben.')
    .min(5, 'Mindestens 5 Minuten.')
    .max(240, 'Höchstens 240 Minuten.'),
})
export type ReasonInput = z.infer<typeof reasonInput>
// Weekdays start with Monday as 0, like the opening hours of the practice.
export const hoursInput = z
  .strictObject({
    reasonId: z.uuid('Bitte einen Besuchsgrund wählen.'),
    userId: z.uuid('Bitte eine Behandlungsperson wählen.'),
    room: text.or(z.literal('')),
    weekdays: z
      .array(z.int().min(0).max(6))
      .min(1, 'Bitte mindestens einen Wochentag wählen.')
      .max(7)
      .refine((days) => new Set(days).size === days.length),
    start: time,
    end: time,
    from: day,
    until: day.optional(),
    weeks: z
      .int('Bitte ganze Wochen eingeben.')
      .min(1, 'Mindestens eine Woche.')
      .max(25, 'Höchstens 25 Wochen.'),
  })
  .refine((h) => h.start < h.end, { path: ['end'], error: 'Das Ende muss nach dem Beginn liegen.' })
  .refine((h) => !h.until || h.until >= h.from, {
    path: ['until'],
    error: 'Das Ende muss nach dem ersten Tag liegen.',
  })
export type HoursInput = z.infer<typeof hoursInput>
export interface VisitReason extends ReasonInput {
  id: string
  revision: number
}
export interface OfficeHours extends HoursInput {
  id: string
  revision: number
}
export interface PortalBoard {
  slots: PortalSlot[]
  requests: PortalRequest[]
  reasons: VisitReason[]
  hours: OfficeHours[]
}

// Upper limit for the times offered through all active office hours.
export const maxOffered = 2000
type Pattern = Pick<HoursInput, 'weekdays' | 'start' | 'end' | 'from' | 'until' | 'weeks'>
const perDay = (h: Pattern, duration: number) => Math.floor((minutes(h.end) - minutes(h.start)) / duration)
export const offered = (h: Pattern, duration: number) => perDay(h, duration) * h.weekdays.length * h.weeks
// Local wall-clock times. A change to or from summer time never moves them.
export function occurrences(h: Pattern, duration: number, today: string): PortalTime[] {
  const times = Array.from({ length: perDay(h, duration) }, (_, i) => minutes(h.start) + i * duration)
  return Array.from({ length: h.weeks * 7 }, (_, i) => plusDays(today, i))
    .filter((date) => date >= h.from && (!h.until || date <= h.until) && h.weekdays.includes(weekday(date)))
    .flatMap((date) => times.map((start) => ({ date, start: clock(start), end: clock(start + duration) })))
}
export function matchesContact(person: PatientSummary, contact: PortalContact) {
  const clean = (s: string) => s.normalize('NFC').trim().replace(/\s+/gu, ' ').toLowerCase()
  return (
    person.birthDate === contact.birthDate &&
    clean(person.firstName) === clean(contact.firstName) &&
    clean(person.lastName) === clean(contact.lastName)
  )
}
