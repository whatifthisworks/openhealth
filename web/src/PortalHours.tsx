// SPDX-License-Identifier: AGPL-3.0-only
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { FieldSet, Form, Label } from '@/components/ui/field'
import { NativeCheckbox } from '@/components/ui/input'
import { useFormDialog } from '@/components/use-form-dialog'
import { calendarDate } from '../../shared/dates'
import {
  hoursInput,
  reasonInput,
  type OfficeHours,
  type PortalSlot,
  type ReasonInput,
  type VisitReason,
} from '../../shared/portal'
import type { Practice } from '../../shared/practice'
import { appointmentTypes, type User } from '../../shared/types'
import { Actions, api, canTreat, ErrorBox, Modal, padDate, useAction } from './common'

const desk = '/portal-staff'
const weekdays = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
type Dialog = { close: () => void; update: (message: string) => void }

export function ReasonDialog({ close, update }: Dialog) {
  const action = useAction()
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: { name: '', type: 'Sprechstunde', minutes: 20 } as ReasonInput,
    resolver: zodResolver(reasonInput),
  })
  const { cancel, edited, warning } = useFormDialog(action, isDirty, close)
  return (
    <Modal title="Besuchsgrund anlegen" onClose={cancel}>
      <Form
        layout="grid"
        autoComplete="off"
        inert={action.busy}
        onChange={edited}
        noValidate
        onSubmit={handleSubmit((values) =>
          action.run(async () => {
            await api(desk + '/reasons', 'POST', values)
            update('Besuchsgrund angelegt.')
          }),
        )}
      >
        <FormField
          wide
          data-focus
          label="Bezeichnung im Portal"
          maxLength={100}
          {...register('name')}
          error={errors.name?.message}
        />
        <FormField
          as="select"
          label="Terminart im Kalender"
          {...register('type')}
          error={errors.type?.message}
        >
          {appointmentTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </FormField>
        <FormField
          type="number"
          label="Dauer in Minuten"
          min={5}
          max={240}
          {...register('minutes', { valueAsNumber: true })}
          error={errors.minutes?.message}
        />
        <small className="wide">
          Die Bezeichnung ist öffentlich. Allgemein halten, zum Beispiel „Kontrolltermin“.
        </small>
        <div className="wide">
          <ErrorBox message={warning} />
        </div>
        <Actions action={action} onClose={cancel} label="Anlegen" />
      </Form>
    </Modal>
  )
}

// Checkboxes and empty dates arrive as strings. The API schema stays strict.
const formSchema = z
  .object({
    reasonId: z.string(),
    userId: z.string(),
    room: z.string(),
    weekdays: z.array(z.coerce.number()),
    start: z.string(),
    end: z.string(),
    from: z.string(),
    until: z.string(),
    weeks: z.number(),
  })
  .transform(({ until, ...values }) => (until ? { ...values, until } : values))
  .pipe(hoursInput)

export function HoursDialog({
  close,
  update,
  reasons,
  users,
  locations,
  sites,
}: Dialog & {
  reasons: VisitReason[]
  users: User[]
  locations: Practice['locations']
  sites: boolean
}) {
  const action = useAction()
  const staff = users.filter(canTreat)
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<z.input<typeof formSchema>, unknown, z.output<typeof formSchema>>({
    defaultValues: {
      reasonId: reasons[0]?.id ?? '',
      userId: staff[0]?.id ?? '',
      room: '',
      weekdays: [],
      start: '09:00',
      end: '12:00',
      from: calendarDate(),
      until: '',
      weeks: 8,
    },
    resolver: zodResolver(formSchema),
  })
  const { cancel, edited, warning } = useFormDialog(action, isDirty, close)
  return (
    <Modal title="Sprechzeit anlegen" onClose={cancel}>
      <Form
        layout="grid"
        autoComplete="off"
        inert={action.busy}
        onChange={edited}
        noValidate
        onSubmit={handleSubmit((values) =>
          action.run(async () => {
            await api(desk + '/hours', 'POST', values)
            update('Sprechzeit angelegt.')
          }),
        )}
      >
        <FormField
          as="select"
          data-focus
          label="Besuchsgrund"
          {...register('reasonId')}
          error={errors.reasonId?.message}
        >
          {reasons.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} · {r.minutes} Min.
            </option>
          ))}
        </FormField>
        <FormField
          as="select"
          label="Behandlung durch"
          {...register('userId')}
          error={errors.userId?.message}
        >
          {staff.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </FormField>
        <FieldSet
          className="wide portal-weekdays"
          aria-describedby={errors.weekdays ? 'portal-weekdays-error' : undefined}
        >
          <legend>Wochentage</legend>
          {weekdays.map((name, i) => (
            <Label key={name}>
              <NativeCheckbox value={String(i)} {...register('weekdays')} />
              {name}
            </Label>
          ))}
          {errors.weekdays && (
            <span id="portal-weekdays-error" role="alert">
              {errors.weekdays.message}
            </span>
          )}
        </FieldSet>
        <FormField type="time" label="Von" {...register('start')} error={errors.start?.message} />
        <FormField type="time" label="Bis" {...register('end')} error={errors.end?.message} />
        {sites ? (
          <FormField
            as="select"
            wide
            label="Standort und Raum"
            {...register('room')}
            error={errors.room?.message}
          >
            <option value="">Raum wählen</option>
            {locations.map((l) => (
              <optgroup key={l.name} label={l.name}>
                {l.rooms.map((r) => (
                  <option key={r} value={r}>
                    {l.name} · {r}
                  </option>
                ))}
              </optgroup>
            ))}
          </FormField>
        ) : (
          <>
            <FormField
              wide
              label="Raum"
              list="portal-hours-rooms"
              maxLength={100}
              placeholder="Optional"
              {...register('room')}
              error={errors.room?.message}
            />
            <datalist id="portal-hours-rooms">
              {locations.flatMap((l) => l.rooms.map((r) => <option key={r}>{r}</option>))}
            </datalist>
          </>
        )}
        <FormField
          type="date"
          label="Erster Tag"
          min={calendarDate()}
          {...register('from')}
          error={errors.from?.message}
        />
        <FormField
          type="date"
          label="Letzter Tag (optional)"
          min={calendarDate()}
          {...register('until')}
          error={errors.until?.message}
        />
        <FormField
          type="number"
          wide
          label="Wochen im Voraus sichtbar"
          min={1}
          max={25}
          {...register('weeks', { valueAsNumber: true })}
          error={errors.weeks?.message}
        />
        <small className="wide">
          Belegte Zeiten, Abwesenheiten und Zeiten außerhalb aktivierter Öffnungszeiten erscheinen nicht im
          Portal.
        </small>
        <div className="wide">
          <ErrorBox message={warning} />
        </div>
        <Actions action={action} onClose={cancel} label="Anlegen" />
      </Form>
    </Modal>
  )
}

export function OfficeHoursList({
  reasons,
  hours,
  slots,
  users,
  update,
}: {
  reasons: VisitReason[]
  hours: OfficeHours[]
  slots: PortalSlot[]
  users: User[]
  update: (message: string) => void
}) {
  const action = useAction()
  const end = (path: string, revision: number, message: string) =>
    action.run(async () => {
      await api(desk + path + '/close', 'POST', { revision })
      update(message)
    })
  return (
    <>
      <p className="portal-heading">
        Aus wöchentlichen Sprechzeiten entstehen laufend freie Zeiten für das Portal. Für eine Änderung die
        Sprechzeit beenden und neu anlegen.
      </p>
      <ErrorBox message={action.error} />
      {hours.map((h) => {
        const open = slots.filter((s) => s.hoursId === h.id && s.available).length
        return (
          <Card as="article" className="portal-row" key={h.id}>
            <div>
              <h3>
                {[...h.weekdays]
                  .sort()
                  .map((d) => weekdays[d])
                  .join(', ')}{' '}
                · {h.start} – {h.end}
              </h3>
              <p>
                {[
                  reasons.find((r) => r.id === h.reasonId)?.name,
                  users.find((u) => u.id === h.userId)?.name,
                  h.room,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              <p>
                Ab {padDate(h.from)}
                {h.until ? ' bis ' + padDate(h.until) : ''} · {h.weeks} {h.weeks === 1 ? 'Woche' : 'Wochen'}{' '}
                im Voraus · {open === 1 ? '1 freie Zeit' : open + ' freie Zeiten'}
              </p>
            </div>
            <Button
              variant="outline"
              isDisabled={action.busy}
              onPress={() =>
                end(
                  '/hours/' + h.id,
                  h.revision,
                  'Sprechzeit beendet. Gebuchte Termine und offene Anfragen bleiben erhalten.',
                )
              }
            >
              Sprechzeit beenden
            </Button>
          </Card>
        )
      })}
      <h3 className="portal-heading">Besuchsgründe</h3>
      {!reasons.length && <p>Zuerst einen Besuchsgrund anlegen, danach die passende Sprechzeit.</p>}
      {reasons.map((r) => {
        const used = hours.some((h) => h.reasonId === r.id)
        return (
          <Card as="article" className="portal-row" key={r.id}>
            <div>
              <b>{r.name}</b>
              <p>
                {r.type} · {r.minutes} Minuten{used ? ' · In Sprechzeiten verwendet' : ''}
              </p>
            </div>
            <Button
              variant="outline"
              isDisabled={action.busy || used}
              onPress={() => end('/reasons/' + r.id, r.revision, 'Besuchsgrund beendet.')}
            >
              Besuchsgrund beenden
            </Button>
          </Card>
        )
      })}
    </>
  )
}
