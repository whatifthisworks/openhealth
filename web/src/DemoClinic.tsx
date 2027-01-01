import { useState } from 'react'
import { ArrowRight, BedDouble, PackageOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NativeSelect } from '@/components/ui/native-select'
import { Loading, useQuery } from './common'
import type { PreviewProps } from './workspace-navigation'
import type { DemoCase } from './demo-admin'
import { stays } from './demo-clinic'
import { clinicAreas, target, type ClinicArea } from './demo-examples'
import { Choices, DemoSheet, ExampleForms, Facts } from './DemoCatalog'
import catalog from './demo-modules.json'

type Stay = (typeof stays)[number]

function Curve({ stay }: { stay: Stay }) {
  const [parameter, select] = useState(0)
  const values = parameter === 0 ? stay.pulse : stay.temperature
  const times = ['06:00', '08:00', '10:00', '12:00', '14:00']
  const unit = parameter === 0 ? '/min' : '°C'
  const points = values.map((value, i) => [
    40 + 100 * i,
    parameter === 0 ? 125 - (value - 65) * 5 : 125 - (value - 36.4) * 120,
  ])
  return (
    <>
      <Choices label="Messreihe" items={['Puls', 'Temperatur']} selected={parameter} change={select} />
      <figure className="example-curve">
        <svg viewBox="0 0 480 166" aria-hidden="true">
          {[32, 72, 112].map((y) => (
            <path key={y} stroke="var(--line)" d={'M20 ' + y + 'h440'} />
          ))}
          <polyline
            stroke="var(--primary)"
            strokeWidth="3"
            fill="none"
            points={points.map((p) => p.join(',')).join(' ')}
          />
          {points.map(([x, y], i) => (
            <g key={times[i]} textAnchor="middle">
              <circle cx={x} cy={y} r={5} fill="white" stroke="var(--primary)" strokeWidth="3" />
              <text x={x} y={y - 14} fontWeight="600">
                {values[i].toLocaleString('de-DE')}
              </text>
              <text x={x} y={150}>
                {times[i]}
              </text>
            </g>
          ))}
        </svg>
        <figcaption>
          {parameter === 0 ? 'Puls' : 'Temperatur'} in {unit} · Fiktive Messreihe ohne Bewertung
        </figcaption>
        <ul className="sr-only">
          {values.map((value, i) => (
            <li key={times[i]}>
              {times[i]} Uhr · {value.toLocaleString('de-DE')} {unit}
            </li>
          ))}
        </ul>
      </figure>
      <Facts
        rows={[
          ['Medikation', stay.medication],
          ['Kontrollauftrag', stay.order],
        ]}
      />
    </>
  )
}

const stock = [
  { name: 'OP-Set', batch: 'OP-17', received: 24, used: 6, reserved: 4 },
  { name: 'Verbandset', batch: 'VS-23', received: 48, used: 12, reserved: 8 },
  { name: 'Abdecktuch', batch: 'AT-04', received: 36, used: 5, reserved: 3 },
]
function Stock() {
  const [index, select] = useState(0)
  const row = stock[index]
  return (
    <>
      <Choices label="Artikel" items={stock.map((item) => item.name)} selected={index} change={select} />
      <div className="example-note">
        <strong>
          <PackageOpen size={18} /> {row.received - row.used - row.reserved} frei verfügbar
        </strong>{' '}
        OP-Lager · Charge {row.batch}
      </div>
      <Facts
        rows={[
          ['Wareneingang', row.received + ' Stück'],
          ['Verbraucht', row.used + ' Stück'],
          ['Bestand', row.received - row.used + ' Stück'],
          ['Für den OP reserviert', row.reserved + ' Stück'],
        ]}
      />
    </>
  )
}

function Settlement() {
  const [step, select] = useState(0)
  return (
    <>
      <Choices
        label="Abrechnungsstand"
        items={['Kodierprüfung', 'Testrechnung', 'Zahlungsabgleich']}
        selected={step}
        change={select}
      />
      <Facts
        rows={[
          ['Fall', 'K-03 · entlassen'],
          ['Abrechnungsart', 'DRG · synthetische Kalkulation'],
          ['Prüfung', step === 0 ? 'Rückmeldung offen' : 'Freigegeben'],
          ['Testrechnung', step === 0 ? 'Noch nicht erstellt' : 'K-202 · 2.400,00 €'],
          ['Zahlung', step === 2 ? '1.800,00 € eingegangen · 600,00 € offen' : 'Kein Zahlungseingang'],
        ]}
      />
      <small>
        Beispielbeträge ohne Abrechnung oder Übermittlung. PEPP ist eine weitere Fallart im Modul.
      </small>
    </>
  )
}

function WardDetail({ area, stay }: { area: ClinicArea; stay: Stay }) {
  const [phase, select] = useState(0)
  switch (area) {
    case 'patient-chart':
      return <Curve stay={stay} />
    case 'hospital-stock':
      return <Stock />
    case 'hospital-billing':
      return <Settlement />
    case 'inpatient':
      return (
        <Facts
          rows={[
            ['Aufnahme', stay.history],
            ['Pflege und Verlauf', stay.progress],
            ['Schichtübergabe', stay.task],
          ]}
        />
      )
    case 'clinical-orders':
      return (
        <Facts
          rows={[
            ['Behandlungsplan', stay.topic],
            ['Auftrag', stay.order],
            ['Rückmeldung', stay.result],
            ['Übergabe', stay.task],
          ]}
        />
      )
    case 'hospital-pharmacy':
      return (
        <>
          <Choices
            items={['Anordnung', 'Apothekenprüfung', 'Stationsabgleich']}
            label="Einzeldosis"
            selected={phase}
            change={select}
          />
          <Facts
            rows={[
              ['Anordnung', 'Testpräparat A · Einzelgabe'],
              [
                'Prüfung',
                phase === 0
                  ? 'Angefordert'
                  : stay.medication === 'Prüfung ausstehend'
                    ? 'Ausstehend'
                    : 'Freigegeben',
              ],
              [
                'Ausgabe',
                phase === 2 && stay.medication !== 'Prüfung ausstehend'
                  ? 'Testdosis D-' + stay.bed.replace(' ', '')
                  : 'Noch keine Ausgabe',
              ],
              [
                'Armbandabgleich',
                phase === 2 && stay.medication === 'Gabe dokumentiert'
                  ? 'Kennung stimmt überein · Gabe dokumentiert'
                  : 'Noch nicht erfolgt',
              ],
            ]}
          />
        </>
      )
    case 'surgery':
      return (
        <Facts
          rows={[
            ['Planung', stay.theatre + ' · ' + stay.operation],
            ['Vorbereitung', stay.phase === 'Geplant' ? 'Bestätigung offen' : 'Abgeschlossen'],
            [
              'Anästhesieprotokoll',
              stay.phase === 'Geplant' ? 'Noch nicht begonnen' : 'Zeiten und Verlauf erfasst',
            ],
            ['OP-Bericht', stay.phase === 'Geplant' ? 'Ausstehend' : 'Freigegeben · Übergabe an Station Süd'],
            ['Verbrauch', stay.phase === 'Geplant' ? '1 OP-Set reserviert' : '1 OP-Set · Charge OP-17'],
          ]}
        />
      )
  }
}

export function DemoClinic({ openPatient, openDocument }: PreviewProps) {
  const { data, error } = useQuery<DemoCase[]>('/demo/cases')
  const [area, select] = useState<ClinicArea>(target.area ?? 'inpatient')
  const [selected, choose] = useState(0)
  if (!data) return <Loading error={error} />
  const billing = area === 'hospital-billing'
  const index = billing ? stays.findIndex((s) => s.phase === 'Entlassen') : selected
  const stay = stays[index]
  const { patient, documents } = data[index]
  return (
    <DemoSheet title="Station Süd" subtitle="Testklinik am See · Drei belegte Betten und eine Entlassung">
      <Choices
        label="Klinikmodule"
        items={clinicAreas.map(([, label]) => label)}
        selected={clinicAreas.findIndex(([id]) => id === area)}
        change={(i) => select(clinicAreas[i][0])}
      />
      {area !== 'hospital-stock' && (
        <div className="example-patient">
          <BedDouble size={22} />
          {billing ? (
            <strong>{stay.name} · Entlassen</strong>
          ) : (
            <NativeSelect
              aria-label="Klinikfall"
              value={selected}
              onChange={(e) => choose(Number(e.currentTarget.value))}
            >
              {stays.map((s, i) => (
                <option key={s.bed} value={i}>
                  {s.bed} · {s.name} · {s.phase}
                </option>
              ))}
            </NativeSelect>
          )}
          <Button variant="link" onPress={() => openPatient(patient.id)}>
            Patientenakte öffnen <ArrowRight size={15} />
          </Button>
        </div>
      )}
      <section className="example-panel">
        <h3>{catalog[area].name}</h3>
        <WardDetail key={area + index} area={area} stay={stay} />
        {area === 'inpatient' && (
          <Button variant="outline" onPress={() => openDocument(patient.id, documents[1].id)}>
            Stationsbericht ansehen
          </Button>
        )}
      </section>
      <ExampleForms key={area} id={area} />
    </DemoSheet>
  )
}
