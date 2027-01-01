import { useState } from 'react'
import { ArrowRight, CheckCircle2, MessageSquareText, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Disclosure, DisclosureTrigger } from '@/components/ui/disclosure'
import { NativeSelect } from '@/components/ui/native-select'
import { fullName, Loading, useQuery } from './common'
import { Choices, DemoSheet, ExampleForms, Facts } from './DemoCatalog'
import type { DemoCase } from './demo-admin'
import type { PreviewProps } from './workspace-navigation'

const contacts = [
  {
    kind: 'Rückruf',
    channel: 'Telefon',
    question: 'Ich habe eine Frage zu den Unterlagen. Kann mich jemand nach 15 Uhr zurückrufen?',
    reply: 'Ich notiere den Rückrufwunsch für den Empfang.',
    next: 'Unterlagen prüfen und nach 15 Uhr zurückrufen.',
    team: 'Empfang',
  },
  {
    kind: 'Termin',
    channel: 'Chat',
    question: 'Kann ich meinen nächsten Termin auf Mittwochvormittag verschieben?',
    reply: 'Ich gebe den Terminwunsch weiter. Der bisherige Termin bleibt bestehen.',
    next: 'Verfügbarkeit prüfen und einen Ersatztermin anbieten.',
    team: 'Terminplanung',
  },
  {
    kind: 'Erstanfrage',
    channel: 'Telefon',
    question: 'Ich war noch nie bei Ihnen. Gibt es einen freien Platz am Nachmittag?',
    reply: 'Ich habe die Anfrage aufgenommen. Das Team meldet sich zur Aufnahme.',
    next: 'Stammdaten abgleichen und Platzangebot prüfen.',
    team: 'Patientenaufnahme',
  },
]

export function DemoReception({ openPatient }: PreviewProps) {
  const [index, choose] = useState(0)
  const { data, error } = useQuery<DemoCase[]>('/demo/cases')
  if (!data) return <Loading error={error} />
  const contact = contacts[index]
  const patient = index === 2 ? undefined : data[index].patient
  return (
    <DemoSheet
      title="Eingang am Empfang"
      subtitle="Drei simulierte Anliegen · Ohne Telefonverbindung, Aufnahme oder Buchung"
    >
      <Choices label="Anliegen" items={contacts.map((c) => c.kind)} selected={index} change={choose} />
      <div className="example-columns">
        <section className="example-panel">
          <h3>
            <MessageSquareText size={18} />
            {contact.channel} · {patient ? fullName(patient) : 'Erstkontakt'}
          </h3>
          <div className="example-bubble">{contact.question}</div>
          <div className="example-bubble reply">
            <strong>Praxisassistenz</strong>
            {contact.reply}
          </div>
        </section>
        <section className="example-panel">
          <h3>Zur Prüfung</h3>
          <Facts
            rows={[
              ['Zuständig', contact.team],
              ['Nächster Schritt', contact.next],
              ['Zuordnung', patient ? 'Akte vorhanden' : 'Neue Anfrage · keine Akte angelegt'],
            ]}
          />
          {patient && (
            <Button variant="link" onPress={() => openPatient(patient.id)}>
              Patientenakte öffnen <ArrowRight size={15} />
            </Button>
          )}
        </section>
      </div>
      <ExampleForms id="ai-reception" />
    </DemoSheet>
  )
}

export function DemoAssistant({ openPatient }: PreviewProps) {
  const [index, choose] = useState(0)
  const [sentence, select] = useState(0)
  const { data, error } = useQuery<DemoCase[]>('/demo/cases')
  if (!data) return <Loading error={error} />
  const row = data[index]
  const lines = [
    {
      label: 'Verlauf',
      source: row.progress,
      proposal: row.progress,
      result: 'Der Wortlaut stimmt mit der Quelle überein.',
    },
    {
      label: 'Termin',
      source: 'Den nächsten Termin müssen wir noch abstimmen.',
      proposal: 'Der Folgetermin wurde für Montag bestätigt.',
      result:
        'Der Wochentag und die Bestätigung fehlen in der Quelle. Diesen Satz vor der Übernahme korrigieren.',
    },
    {
      label: 'Vereinbarung',
      source: 'Ich bringe die Unterlagen zum nächsten Termin mit.',
      proposal: 'Unterlagen werden zum Folgetermin mitgebracht.',
      result: 'Die Vereinbarung ist im Gespräch belegt.',
    },
  ]
  const line = lines[sentence]
  return (
    <DemoSheet
      title="Satzprüfung"
      subtitle="Beispiel für einen lokalen KI-Entwurf · Ohne Aufnahme, Modellaufruf oder Übernahme in die Akte"
    >
      <div className="example-patient">
        <NativeSelect
          aria-label="Gespräch auswählen"
          value={index}
          onChange={(e) => {
            choose(Number(e.currentTarget.value))
            select(0)
          }}
        >
          {data.map((d, i) => (
            <option value={i} key={d.patient.id}>
              {fullName(d.patient)} · {d.topic}
            </option>
          ))}
        </NativeSelect>
        <Button variant="link" onPress={() => openPatient(row.patient.id)}>
          Patientenakte öffnen <ArrowRight size={15} />
        </Button>
      </div>
      <Choices label="Satz auswählen" items={lines.map((l) => l.label)} selected={sentence} change={select} />
      <div className="example-columns">
        <section className="example-panel">
          <h3>Original</h3>
          <p>„{line.source}“</p>
        </section>
        <section className="example-panel">
          <h3>KI-Vorschlag</h3>
          <p>{line.proposal}</p>
        </section>
      </div>
      <div className={'example-note' + (sentence === 1 ? ' warning' : '')} role="status">
        <strong>
          {sentence === 1 ? (
            <>
              <TriangleAlert size={18} />
              Nicht belegt
            </>
          ) : (
            <>
              <CheckCircle2 size={18} />
              Belegt
            </>
          )}
        </strong>
        {line.result}
      </div>
      <Disclosure className="example-panel">
        <DisclosureTrigger>KI-Modelle und Datenschutz</DisclosureTrigger>
        <Facts
          rows={[
            ['Transkription', 'Lokales Sprachmodell · Beispieltext vorgegeben'],
            ['Formulierung', 'Lokales Textmodell · Entwurf vorgegeben'],
            ['Freigabe', 'Das Behandlungsteam prüft jeden Vorschlag. Die Demo speichert keine Eingaben.'],
          ]}
        />
      </Disclosure>
      <ExampleForms id="gespraech" />
    </DemoSheet>
  )
}

const stages = [
  ['Verordnung', 'Entwurf', 'Testpräparat A ist als Entwurf erfasst.'],
  ['Ausstellung', 'Ausgestellt', 'Für das Testrezept R-17 liegt ein lokaler Einlösecode vor.'],
  ['Einlösung', 'Eingelöst', 'Die Testapotheke hat die Abgabe bestätigt. Der Code ist verbraucht.'],
  ['Freigabe', 'Freigegeben', 'Die Abgabe erscheint in der lokalen Medikationsliste.'],
  ['Widerruf', 'Widerrufen', 'Die Freigabe wurde zurückgezogen. Die Einlösung bleibt dokumentiert.'],
]
export function DemoMedication({ openPatient }: PreviewProps) {
  const [index, select] = useState(0)
  const { data, error } = useQuery<DemoCase[]>('/demo/cases')
  if (!data) return <Loading error={error} />
  const patient = data[0].patient
  return (
    <DemoSheet
      title="Medikationslabor"
      subtitle="E-Rezept und ePA · Fünf Momentaufnahmen ohne TI-Verbindung oder echte Verordnung"
    >
      <div className="example-patient">
        <strong>{fullName(patient)} · R-17</strong>
        <Button variant="link" onPress={() => openPatient(patient.id)}>
          Patientenakte öffnen <ArrowRight size={15} />
        </Button>
      </div>
      <Choices
        label="Rezeptverlauf"
        items={stages.map(([label], i) => i + 1 + '. ' + label)}
        selected={index}
        change={select}
      />
      <section className="example-panel">
        <div className="example-note" role="status">
          <strong>{stages[index][1]}</strong>
          {stages[index][2]}
        </div>
        <Facts
          rows={[
            ['Testverordnung', 'Testpräparat A · 1 Packung'],
            [
              'Einlösecode',
              index === 0
                ? 'Noch nicht erstellt'
                : index === 1
                  ? 'Einmalig verfügbar'
                  : 'Verbraucht · zweite Einlösung gesperrt',
            ],
            ['Testapotheke', index >= 2 ? 'Abgabe bestätigt' : 'Keine Abgabe'],
            [
              'Lokale Medikationsliste',
              index === 3
                ? 'Testpräparat A · sichtbar'
                : index === 4
                  ? 'Freigabe widerrufen · ausgeblendet'
                  : 'Keine Freigabe',
            ],
          ]}
        />
      </section>
      <ExampleForms id="medication-exchange" />
    </DemoSheet>
  )
}
