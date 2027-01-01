import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NativeSelect } from '@/components/ui/native-select'
import { fullName, Loading, useQuery } from './common'
import { Choices, DemoSheet, ExampleForms, Facts } from './DemoCatalog'
import type { DemoCase } from './demo-admin'
import { dentalScenarios } from './demo-dentistry'
import { target } from './demo-examples'
import type { PreviewProps } from './workspace-navigation'

export function DemoDental({ openPatient, openDocument }: PreviewProps) {
  const { data, error } = useQuery<DemoCase[]>('/demo/cases')
  const [index, select] = useState(0)
  const [tab, change] = useState(target.dentalLab ? 2 : 0)
  if (!data) return <Loading error={error} />
  const { patient, documents } = data[index]
  const { tooth, topic, history, measures, progress, status, work } = dentalScenarios[index]
  const milk = tooth > 48
  const side = Array.from({ length: milk ? 5 : 8 }, (_, i) => i + 1)
  return (
    <DemoSheet
      title="Zahnmedizin"
      subtitle="Vom Befund über die Behandlungsplanung bis zur Rückmeldung des Labors"
    >
      <div className="example-patient">
        <NativeSelect
          aria-label="Zahnmedizinischer Fall"
          value={index}
          onChange={(event) => select(Number(event.currentTarget.value))}
        >
          {data.map((d, i) => (
            <option key={d.patient.id} value={i}>
              {fullName(d.patient)} · {d.topic}
            </option>
          ))}
        </NativeSelect>
        <Button variant="link" onPress={() => openPatient(patient.id)}>
          Patientenakte öffnen <ArrowRight size={15} />
        </Button>
      </div>
      <Choices
        label="Zahnmedizin"
        items={['Zahnschema', 'Behandlungsplan', 'Zahntechnik']}
        selected={tab}
        change={change}
      />
      <section className="example-panel">
        <h3>
          {topic} · Zahn {tooth}
        </h3>
        {tab === 0 && (
          <>
            <figure className="example-teeth" aria-label="Zahnschema nach FDI">
              {(milk
                ? [
                    [5, 6],
                    [8, 7],
                  ]
                : [
                    [1, 2],
                    [4, 3],
                  ]
              ).map(([right, left]) => (
                <div key={right}>
                  {[...side.map((n) => right * 10 + n).reverse(), ...side.map((n) => left * 10 + n)].map(
                    (n) => (
                      <span key={n} aria-current={tooth === n ? 'true' : undefined}>
                        {n}
                      </span>
                    ),
                  )}
                </div>
              ))}
              <figcaption>
                {milk ? 'Milchgebiss' : 'Bleibendes Gebiss'} · Markiert ist der Zahn aus diesem Befund.
              </figcaption>
            </figure>
            <Facts
              rows={[
                ['Befund', status],
                ['Anlass', history],
              ]}
            />
          </>
        )}
        {tab === 1 && (
          <Facts
            rows={[
              ['Vorhaben', measures],
              ['Verlauf', progress],
            ]}
          />
        )}
        {tab === 2 &&
          (work ? (
            <Facts
              rows={[
                ['Laborarbeit', work.item],
                ['Material', work.material],
                ['Rückmeldung', work.decision],
              ]}
            />
          ) : (
            <p>
              Für diesen Fall gibt es keine Laborarbeit. Wähle die Kronenanprobe, den Farbabgleich oder die
              Nacharbeit.
            </p>
          ))}
        <Button variant="outline" onPress={() => openDocument(patient.id, documents[tab === 0 ? 0 : 1].id)}>
          {tab === 0 ? 'Zahnbefund' : 'Behandlungsplan'} ansehen
        </Button>
      </section>
      <ExampleForms key={tab} id={tab === 2 ? 'dental-lab' : 'dentistry'} />
    </DemoSheet>
  )
}

export function DemoGroup({ openPatient }: PreviewProps) {
  const { data, error } = useQuery<DemoCase[]>('/demo/cases')
  const [stage, choose] = useState(0)
  if (!data) return <Loading error={error} />
  const states = [
    [
      'Zugesagt',
      'Zugesagt',
      'Zugesagt',
      'Zugesagt',
      'Zugesagt',
      'Zugesagt',
      'Angebot offen',
      'Angebot offen',
      'Warteliste',
      'Warteliste',
    ],
    [
      'Zugesagt',
      'Abgesagt',
      'Zugesagt',
      'Zugesagt',
      'Zugesagt',
      'Zugesagt',
      'Zugesagt',
      'Zugesagt',
      'Nachgerückt',
      'Warteliste',
    ],
    [
      'Teilgenommen',
      'Abgesagt',
      'Teilgenommen',
      'Teilgenommen',
      'Teilgenommen',
      'Teilgenommen',
      'Teilgenommen',
      'Gefehlt',
      'Teilgenommen',
      'Warteliste',
    ],
  ][stage]
  const rows = data.map(({ patient }, i) => ({ patient, status: states[i] }))
  const attendance = rows.filter(({ status }) =>
    ['Zugesagt', 'Nachgerückt', 'Teilgenommen'].includes(status),
  ).length
  return (
    <DemoSheet
      title="Dienstagsgruppe"
      subtitle="Acht Plätze · Drei Zeitpunkte einer Gruppenserie mit fiktiven Personen"
    >
      <Choices
        label="Serienverlauf"
        items={['Anmeldung', 'Nachrücken', 'Sitzung']}
        selected={stage}
        change={choose}
      />
      <div className="example-note" role="status">
        <strong>
          {attendance} von 8 {stage === 2 ? 'teilgenommen' : 'Plätzen belegt'}
        </strong>
        {
          [
            'Zwei Platzangebote stehen noch aus. Zwei Personen warten auf einen Platz.',
            'Beide Angebote sind bestätigt. Nach einer Absage rückt die erste Person von der Warteliste nach.',
            'Eine Person hat gefehlt. Der Verlauf wird für jede Teilnahme einzeln festgehalten.',
          ][stage]
        }
      </div>
      <section className="example-panel">
        <h3>Teilnahmeliste</h3>
        <Facts
          rows={rows.map(({ patient, status }) => [
            fullName(patient),
            <div className="example-patient">
              {status}
              <Button
                variant="link"
                aria-label={'Akte öffnen für ' + fullName(patient)}
                onPress={() => openPatient(patient.id)}
              >
                Zur Akte <ArrowRight size={15} />
              </Button>
            </div>,
          ])}
        />
      </section>
      <ExampleForms id="therapy-group" />
    </DemoSheet>
  )
}
