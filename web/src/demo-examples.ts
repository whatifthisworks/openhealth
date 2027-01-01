import catalog from './demo-modules.json'
import type { Specialty } from './demo-cases'

// Snapshot of the public website catalog. These labels never install a module or grant access.
export type ExampleId = keyof typeof catalog
export const examples = (Object.keys(catalog) as ExampleId[]).map((id) => ({ id, ...catalog[id] }))
export const clinicAreas = [
  ['inpatient', 'Station und Pflege'],
  ['patient-chart', 'Patientenkurve'],
  ['clinical-orders', 'Aufträge'],
  ['hospital-pharmacy', 'Apotheke'],
  ['surgery', 'OP und Anästhesie'],
  ['hospital-stock', 'Materialwirtschaft'],
  ['hospital-billing', 'Klinikabrechnung'],
] as const satisfies readonly (readonly [ExampleId, string])[]
export type ClinicArea = (typeof clinicAreas)[number][0]

export function demoTarget(query: string) {
  const params = new URLSearchParams(query)
  const value = params.get('modul')
  const item = examples.find((m) => m.slug === value || m.id === value)
  if (!item) return {}
  const clinic = clinicAreas.find(([id]) => id === item.id)
  if (clinic) return { specialty: 'klinik', page: 'demoClinic', area: clinic[0] } as const
  if (item.id === 'therapy-group') return { specialty: 'psychotherapie', page: 'demoGroup' } as const
  if (item.id === 'dentistry' || item.id === 'dental-lab')
    return {
      specialty: 'zahnarztpraxis',
      page: 'treatmentPlans',
      dentalLab: item.id === 'dental-lab',
    } as const
  if (item.id === 'ai-reception') return { page: 'demoReception' } as const
  if (item.id === 'gespraech') return { page: 'demoAssistant' } as const
  if (item.id === 'medication-exchange')
    return { specialty: 'hausarztpraxis', page: 'demoMedication' } as const
  const profile: Record<string, Specialty> = {
    Psychotherapie: 'psychotherapie',
    Zahnmedizin: 'zahnarztpraxis',
    Hausarztmedizin: 'hausarztpraxis',
    Physiotherapie: 'physiotherapie',
    Radiologie: 'hausarztpraxis',
  }
  return { specialty: profile[item.area], page: 'extensions', item: item.id } as const
}

export const target = demoTarget(globalThis.location?.search ?? '')

export const examplesByModule = {
  'ai-reception': [
    'Rückruf erbeten',
    'Terminverschiebung',
    'Zeitfenster für den Rückruf und Zuständigkeit am Empfang prüfen.',
  ],
  billing: [
    'Rechnung RE-0183',
    '105,00 € berechnet',
    '52,50 € sind eingegangen. Der offene Betrag beträgt 52,50 €.',
  ],
  'clinical-orders': [
    'Kontrollaufnahme',
    'Befund eingegangen',
    'Der Stationsdienst prüft die Rückmeldung zum Auftrag.',
  ],
  'dental-lab': [
    'Laborauftrag Z-26',
    'Anprobe',
    'Die Keramikkrone liegt mit dem Materialnachweis in der Praxis.',
  ],
  dentistry: ['Zahn 26', 'Kronenanprobe', 'Befund und Behandlungsplan sind mit dem Laborauftrag verknüpft.'],
  'family-care': [
    'Verlaufskontrolle',
    'Messreihe liegt vor',
    'Drei Wochen mit Heimmessungen sind für den Termin zusammengefasst.',
  ],
  'general-practice': [
    'Vorsorge',
    'Laborbefund zugeordnet',
    'Die Rückmeldung aus dem Labor liegt in der Akte. Der Folgetermin ist vorgemerkt.',
  ],
  gespraech: [
    'Gesprächsassistenz',
    'Vorschlag prüfen',
    'Original und Entwurf lassen sich Satz für Satz vergleichen.',
  ],
  hmv: [
    'Muster 13',
    'Entwurf',
    'Die Verordnung enthält sechs Einheiten. Die Vorschau löst keinen Druck aus.',
  ],
  'hospital-billing': [
    'Fall K-03',
    'Kodierprüfung',
    'Der entlassene Fall steht für die Testrechnung bereit.',
  ],
  'hospital-pharmacy': [
    'Einzeldosis',
    'Ausgegeben',
    'Die Station gleicht die Kennung der Testdosis mit dem Armband ab.',
  ],
  'hospital-stock': [
    'OP-Lager',
    'Charge OP-17',
    'Die Reservierung für Saal 2 ist in der Bestandsansicht berücksichtigt.',
  ],
  inpatient: [
    'Station Süd',
    'Schichtwechsel',
    'Das Team sieht die noch ausstehenden Rückmeldungen zur Übergabe.',
  ],
  kim: ['Laboranfrage', 'Lokaler Entwurf', 'Betreff und Anhang stehen fest. Der Entwurf bleibt in der Demo.'],
  'medication-exchange': [
    'Testrezept R-17',
    'Eingelöst',
    'Die Abgabe ist für die lokale Medikationsliste freigegeben.',
  ],
  naturopathy: [
    'Erstanamnese',
    'Dokumentiert',
    'Die Akte enthält ein persönliches Ziel und eine Wiedervorlage zum nächsten Gespräch.',
  ],
  'occupational-therapy': [
    'Alltagstraining',
    'Einheit 3 von 6',
    'Das Öffnen eines Schraubglases ist als Ziel hinterlegt. Die Rückmeldung fließt in den Bericht ein.',
  ],
  ophthalmology: [
    'Sehtest',
    'Verlauf',
    'Die Messungen für das linke und rechte Auge sind getrennt dokumentiert.',
  ],
  paperlesspaper: [
    'Türschild · Raum 2',
    'Vorschau',
    '09:00–09:45 Uhr · Belegt. Auf dem Display erscheinen keine Patientennamen.',
  ],
  'patient-chart': [
    'Vitalwerte',
    'Frühdienst',
    'Puls und Temperatur lassen sich über fünf Zeitpunkte vergleichen.',
  ],
  'patient-intake': [
    'Erstkontakt',
    'Warteliste',
    'Vormittag bevorzugt. Für das Platzangebot fehlt noch die Rückmeldung zum Termin.',
  ],
  physiotherapy: [
    'Therapieserie',
    '4 von 6 Einheiten',
    'Vier Termine sind abgeschlossen. Zwei weitere sind im Kalender reserviert.',
  ],
  'private-therapy': [
    'Kostenzusage',
    'Rückfrage offen',
    'Die bewilligten Sitzungen sind dem Vertrag zugeordnet. Ein Dokument zur Verlängerung fehlt.',
  ],
  psychometry: [
    'Fragebogen',
    'Verlauf',
    'Zwei Erhebungen sind erfasst. Der Besprechungstermin ist vorgemerkt.',
  ],
  psychotherapy: [
    'Einzeltherapie',
    'Kontingent',
    'Von zwölf bewilligten Sitzungen sind neun dokumentiert und zwei geplant. Eine ist noch frei.',
  ],
  'psychotherapy-care': [
    'Behandlungsplan',
    'Zwischenbericht',
    'Ziele und Rückblick sind zugeordnet. Die nächste Überprüfung steht im Aufgabenplan.',
  ],
  radiology: [
    'MRT · Auftrag MR-04',
    'Befundentwurf',
    'Die Untersuchung ist abgeschlossen. Die ärztliche Freigabe steht aus.',
  ],
  remedies: [
    'Verordnung',
    'Terminabgleich',
    'Die Serie umfasst sechs Einheiten. Die letzte Bestätigung fehlt noch.',
  ],
  'speech-therapy': [
    'Sprachtraining',
    'Verlauf',
    'Die Übungen der dritten Einheit sind im Bericht für den Folgetermin vermerkt.',
  ],
  surgery: ['Saal 2', 'Übergabe', 'OP-Bericht und Verbrauch liegen für die Übergabe an Station Süd vor.'],
  'therapy-group': [
    'Gruppe am Dienstag',
    '6 von 8 Plätzen',
    'Sechs Zusagen und zwei offene Platzangebote. Die Teilnahme wird je Person dokumentiert.',
  ],
  'therapy-insurance': [
    'Kassenfall',
    'Prüfung offen',
    'Die Unterlagen sind zugeordnet. Die lokale Vorschau sendet keine Daten an die TI.',
  ],
} satisfies Record<ExampleId, [string, string, string]>
