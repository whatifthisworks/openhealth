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
  if (!item && params.get('ansicht') === 'module') return { page: 'extensions' } as const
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
  gespraech: [
    'Gesprächsassistenz',
    'Vorschlag prüfen',
    'Original und Entwurf lassen sich Satz für Satz vergleichen.',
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
  'medication-exchange': [
    'Testrezept R-17',
    'Eingelöst',
    'Die Abgabe ist für die lokale Medikationsliste freigegeben.',
  ],
  'patient-chart': [
    'Vitalwerte',
    'Frühdienst',
    'Puls und Temperatur lassen sich über fünf Zeitpunkte vergleichen.',
  ],
  surgery: ['Saal 2', 'Übergabe', 'OP-Bericht und Verbrauch liegen für die Übergabe an Station Süd vor.'],
  'therapy-group': [
    'Gruppe am Dienstag',
    '6 von 8 Plätzen',
    'Sechs Zusagen und zwei offene Platzangebote. Die Teilnahme wird je Person dokumentiert.',
  ],
} satisfies Partial<Record<ExampleId, [string, string, string]>>
