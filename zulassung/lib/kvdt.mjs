import index from './data/kvdt-index.json' with { type: 'json' }
import sources from './data/kvdt-quellen.json' with { type: 'json' }

// Each work area starts at this ID in document order. These exercises are
// editorial suggestions for the group, not substitutes for individual criteria.
const areas = {
  'P2-05': [
    'ICD und Formulardruck',
    'Je einen Kodier- und Druckfall gegen den referenzierten Fachkatalog prüfen.',
  ],
  'P2-10': [
    'Erfassung, Datum und Ersatzwerte',
    'Eingabepfade, Systemdatum, Zukunftsdatum und Vorbelegung mit Gegenproben kontrollieren.',
  ],
  'P2-51': [
    'Berechtigungen und Standorte',
    'An zwei Betriebsstätten Rollen, Abrechnungsumfang und Zuordnung der Arztnummer abgleichen.',
  ],
  'P2-66': [
    'Konnektordaten',
    'Bei zwei Geräten die automatisch gewählte Version und deren Herkunft kontrollieren.',
  ],
  'P2-67': ['TI-Pauschale', 'Zwölf Paare je Standort prüfen. Eine Änderung ohne Kenntnisnahme auslösen.'],
  'P2-68': [
    'Zertifikat und Konnektorname',
    'Gerätewechsel und fehlende Geräteauskunft mit der Ausgabe vergleichen.',
  ],
  'P2-70': [
    'Standort und Arztkennung',
    'Eine doppelte Zuordnung provozieren und die Kennungen im Export prüfen.',
  ],
  'P2-80': ['AMV-Prüfnummer', 'Verordnungsmodul, zugehörige Nummer und Eintrag im Paketkopf abgleichen.'],
  'P2-95': [
    'Datei und 1ClickAbrechnung',
    'Dateipfad und KIM-Versand mit Rückmeldung in der Testumgebung nachweisen.',
  ],
  'P2-98': ['Datumsformat und Gebührenordnung', 'Fehldatum und Wechsel der Gebührenordnung erproben.'],
  'KP2-100': [
    'Karten und VSDM',
    'Erfolgreiches Einlesen und Ausfall mit dem vorgesehenen Ersatzweg gegenüberstellen.',
  ],
  'P2-120': [
    'Versicherungsdaten',
    'Einlesen, Anzeige, Übernahme und abweichenden Anspruch an zwei Terminen vergleichen.',
  ],
  'P2-180': [
    'Mobilgerät und Prüfnachweis',
    'Kartenleser und VSDM-Wege bis zu den tatsächlich übertragenen Feldern verfolgen.',
  ],
  'KP2-190': [
    'Befreiung und Falltrennung',
    'Jahreswechsel, Altersgrenze und Trennung ambulanter von stationären Daten erproben.',
  ],
  'P2-200': [
    'Kostenträger und IK',
    'Fusion, Auflösung und unbekannte Kennung mit getrennten Sollwerten für Anzeige und Abrechnung testen.',
  ],
  'KP2-300': [
    'Stammdatenabgleich',
    'Versicherungswechsel und geänderte Personengruppe mit der bisherigen Akte vergleichen.',
  ],
  'P2-400': [
    'Ersatzverfahren und eEB',
    'Manuelle Erfassung und eingegangene Ersatzbescheinigung mit den Vorbelegungen vergleichen.',
  ],
  'P2-410': [
    'Sonderfälle der Versichertendaten',
    'Trägersuche und Grenzfälle von Geburtsdatum, PLZ, Person und Kartenart prüfen.',
  ],
  'KP2-500': [
    'Satzart und Schein',
    'Zweiten Fall derselben Person im Quartal anlegen und Scheinuntergruppe prüfen.',
  ],
  'KP2-503': [
    'Terminvermittlung und TSS',
    'Manuelle und angebundene Vermittlung auf Kennzeichen, Datenübernahme und Zuschläge prüfen.',
  ],
  'K2-506': ['Kollegensuche', 'Auswahl, Übernahme und gespeicherte Favoriten getrennt prüfen.'],
  'P2-510': [
    'Quartal und Nachzügler',
    'Verspätete Leistung auf den richtigen Quartalsfall buchen und doppelte Abgabe ausschließen.',
  ],
  'P2-530': [
    'Änderungen im Quartal',
    'Bei Kassen- und Adresswechsel Unterschiede vor und nach der Änderung sichern.',
  ],
  'KP2-560': [
    'Auftrag und Überweisung',
    'Zwei Aufträge für dieselbe Person nach Datum und Überweisung auseinanderhalten.',
  ],
  'P2-600': [
    'Leistungstag und Gebührennummer',
    'Zwei Tage und mehrere GNR je Tag mit der Reihenfolge von FK 5000 und 5001 vergleichen.',
  ],
  'P2-610': [
    'Begründung und Kosten',
    'Begründungen, Herstellerangabe und Betrag der auslösenden Leistung zuordnen.',
  ],
  'KP2-621': [
    'Genetik und Diagnosebezug',
    'GOP mit und ohne geforderte Gen- oder Diagnosedaten vergleichen.',
  ],
  'KP2-625': [
    'Besuch und Leistungsregeln',
    'Begründung, Tageswechsel und Kennzeichen in einer Leistungskette kontrollieren.',
  ],
  'KP2-651': [
    'Impfleistungen',
    'Charge und Zusatzangabe bei einer einschlägigen und einer anderen GOP prüfen.',
  ],
  'P2-790': ['Privatversicherte', 'Privatversichertendaten von der vertragsärztlichen Abrechnung abgrenzen.'],
  'P2-820': [
    'Patientenquittung',
    'Leistungsdaten, Berechnung und Ausdruck gegen die Einzelpositionen prüfen.',
  ],
  'K2-900': [
    'Operation und Betreuung',
    'OPS, ICD, Begründung und zeitlichen Bezug zur Operation an einem Grenzfall prüfen.',
  ],
  'KP2-941': [
    'Psychotherapie und Kombination',
    'Bewilligung, Einzel- und Gruppenanteil sowie beteiligte Personen abgleichen.',
  ],
  'K2-947': ['Tagesprofil', 'Zeitsumme gegen die einzelnen abgerechneten Leistungen prüfen.'],
  'KP2-960': [
    'Psychotherapie und PTV',
    'Vorgesehenes Formular öffnen und Druck mit der gewählten Fassung vergleichen.',
  ],
  'KP2-964': [
    'Psychotherapie und Kontingent',
    'Restkontingent, Hinweis und Beendigung über Quartalsgrenzen mit und ohne Kontakt erproben.',
  ],
  'KP2-945': ['Europäische Krankenversicherung', 'Erklärung aufrufen und Ausdruck gegen die Vorlage prüfen.'],
  'P2-948': ['Patientensuche', 'Zwei ähnliche Testakten gezielt unterscheiden.'],
  'KP2-950': ['Pseudo-Behandlungsfall', 'Zulässigen Anlass und Ausschluss weiterer Leistungen prüfen.'],
  'P20-010': ['Ringversuche und RVSA', 'Prüfpflicht, Zertifikatsstand und Export je Standort abgleichen.'],
  'P21-001': ['ASV', 'Teamnummer und zugehörige Leistungen pro Fall kontrollieren.'],
  'K26-01': [
    'Digitales Muster 6',
    'Auftrag erzeugen, gesichert übertragen und beim Empfänger mit der Quelle vergleichen.',
  ],
  'P2.6-10': ['KADT', 'Separates Verfahren und KV-Regeln für die kurärztliche Abrechnung klären.'],
  'K4-10': ['SADT', 'Separaten Prüfumfang, zulässige Satzarten und Datenschutz prüfen.'],
  'KP8-01': ['Hybrid-DRG', 'Spezielle Regeln, Diagnosen, Export und Übertragungsweg getrennt nachweisen.'],
  'P5-10': [
    'Prüfmodul und Kryptomodul',
    'Quartalsstand, Kommunikationssatz und Übergabe an XKM am selben Dateistand belegen.',
  ],
  'P6-20': [
    'KT-Stammdatei',
    'Gültigen, veralteten und temporären Kostenträger bei Update und Rückkehr prüfen.',
  ],
  'P6-100': ['KV-Spezifika', 'Erlaubte und ausgeschlossene Kombinationen gegen die zuständige KV prüfen.'],
  'P6-200': ['Arzt- und PLZ-Stamm', 'Version, Gültigkeit und unveränderte Herkunft der Daten prüfen.'],
  'P6-700': [
    'EBM-Stammdatei',
    'Gültigkeitsquartal, KV-Ergänzungen und Leistung gegen den gültigen EBM-Stand prüfen.',
  ],
  'P6-810': [
    'Leistungsänderungen',
    'Änderung, Rücknahme und begründete Abweichung im Protokoll nachvollziehen.',
  ],
  'KP6-840': [
    'OPS-Stammdatei',
    'Gültigkeit, OPS-Schlüssel und Seitenangabe einschließlich Sonderfällen prüfen.',
  ],
}

// Specific subjects with a reproducible probe or an external dependency.
const preparation = {
  'P2-20': ['Systemzeit nur auf dem isolierten Testbetriebssystem vorbereiten.', '/kvdt-sichtpruefung/'],
  'P2-67': ['Feldprobe vorhanden. Automatische Ermittlung und vollständiger Export offen.', '/kvdt-ti/'],
  'P2-97': ['Bestätigung für KIM und 1Click-Verfahren einplanen.', '/germany/kvdt/'],
  'KP2-185': ['Originalbestätigung für den VSDM-Funktionsumfang zuordnen.', '/kvdt-zugaenge/'],
  'KP2-186': ['Pilotumfang und Nachweiswechsel beim Kassenwechsel prüfen.', '/kvdt-zugaenge/'],
  'KP2-187': [
    'Zeitpunkt des Rollouts und Bestätigung der Clientsystem-Schnittstelle klären.',
    '/kvdt-zugaenge/',
  ],
  'KP2-505': [
    'APK und Personalienfelddruck gemeinsam prüfen. Audit für den Vermittlungscode vorsehen.',
    '/kvdt-zugaenge/',
  ],
  'K2-512': ['Automatischen Abruf gesondert bewerten.', '/kvdt-zugaenge/'],
  'KP2-512': ['Manuelle Erfassung bei APK unabhängig vom Abruf erproben.', '/kvdt-zugaenge/'],
  'P2-600': ['0101-Teilprobe vorhanden. Die vollständige ADT-Datei bleibt offen.', '/kvdt-katalog/'],
  'KP2-966': ['Vorquartal ohne Restkontingent erproben.', '/kvdt-sichtpruefung/'],
  'KP2-967': ['Restkontingent und zwei Quartale ohne Kontakt erproben.', '/kvdt-sichtpruefung/'],
  'K8-06': ['Abweichende Überschrift im Katalog beachten. Verbindlichkeit klären.', '/kvdt-katalog/'],
  'P5-10': ['Nutzungsbedingungen, Quartalsversionen und Updateweg klären.', '/kvdt-antrag/'],
  'P5-20': ['Kommunikationssatz vor ADT-Testverschlüsselung anhängen.', '/kvdt-sichtpruefung/'],
}
export const functions = []
let area
for (const [id, page] of Object.entries(index.requirements)) {
  if (areas[id]) area = areas[id]
  const [topic, exercise] = area
  const kind = id.startsWith('KP') ? 'Konditionale Pflicht' : id.startsWith('P') ? 'Pflicht' : 'Optional'
  const [note, guide] = preparation[id] ?? ['', '']
  functions.push({ id, page, topic, exercise, kind, note, guide, url: sources.katalog.url + '#page=' + page })
}

export const fieldTypes = { M: 'Muss', m: 'Bedingtes Muss', K: 'Kann', k: 'Bedingtes Kann' }
export const positions = []
for (const [record, pages] of Object.entries(index.fields)) {
  const path = []
  let position = 0
  for (const [page, tokens] of Object.entries(pages)) {
    for (const token of tokens.split(' ')) {
      const match = /^(\d{4})([MmKk])([1n])([1-5])$/.exec(token)
      if (!match || Number(match[4]) > path.length + 1) throw Error('Ungültige Feldposition ' + token)
      const [, id, kind, count, depth] = match
      path.length = Number(depth) - 1
      path.push(id)
      positions.push({
        record,
        position: ++position,
        id,
        kind,
        count,
        depth,
        path: path.join(' › '),
        page,
        url: sources.satz.url + '#page=' + page,
      })
    }
  }
}
