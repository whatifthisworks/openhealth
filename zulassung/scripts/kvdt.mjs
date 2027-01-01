import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spreadsheet } from '../lib/akte.mjs'
import { demonstration } from '../lib/kvdt-ti.mjs'
import { fieldTypes, functions, positions } from '../lib/kvdt.mjs'
import sources from '../lib/data/kvdt-quellen.json' with { type: 'json' }
import { origin } from '../lib/site.mjs'

const read = (slug) => readFileSync('content/docs/' + slug + '.mdx', 'utf8')

export function kvdtFiles() {
  const letter = read('kvdt-antrag').split('**Betreff · ')[1]
  assert.ok(letter?.includes('Guten Tag,'))
  const application = read('kvdt-antrag')
    .split('| Abschnitt | Seite |')[1]
    .split('\n\n')[0]
    .split('\n')
    .slice(2)
    .map((row) =>
      row
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim()),
    )
  assert.equal(application.length, 16)
  assert.ok(application.every((row) => row.length === 4 && row.every(Boolean)))
  const rehearsal = read('kvdt-sichtpruefung')
    .replace(/^---[\s\S]*?\n---\n/, '')
    .replaceAll('](/', '](' + origin + '/')
  const evidence = [
    'Stand',
    'Produkt und Build',
    'Anwendbar und warum',
    'Umsetzung',
    'Testfall und Sollwert',
    'Istwert',
    'Beleg und SHA-256',
    'Verantwortlich',
    'Nachprüfung',
    'Termin',
  ]
  return {
    'kvdt-quellen.csv': spreadsheet(
      [
        'Unterlage',
        'Version',
        'Stand',
        'Quelle',
        'SHA-256',
        'Abgleich am',
        'Neuere Fassung',
        'Auswirkung',
        'Geprüft durch',
      ],
      Object.values(sources).map((s) => [s.title, s.version, s.date, s.url, s.sha256, '2027-01-01']),
    ),
    'kvdt-antrag.csv': spreadsheet(
      [
        'Abschnitt',
        'Seite',
        'Aufgabe',
        'Prüfbedarf',
        'Originalantrag 4.4',
        'Stand',
        'Angabe zur Variante',
        'Anlage',
        'Zuständig',
        'Gegenprüfung',
        'Frist',
      ],
      application.map((row) => [...row, sources.antrag.url + '#page=' + row[1], 'Offen']),
    ),
    'kvdt-funktionen.csv': spreadsheet(
      [
        'Kennung',
        'Präfixgruppe',
        'Arbeitsbereich',
        'Interne Probe für den Bereich',
        'Seite',
        'Katalog 6.11',
        'Hinweis für OpenHealth',
        'Anleitung',
        'Kriterium',
        'Querverweise',
        ...evidence,
      ],
      functions.map((r) => [
        r.id,
        r.kind,
        r.topic,
        r.exercise,
        String(r.page),
        r.url,
        r.note,
        r.guide ? origin + r.guide : '',
        '',
        'Offen',
      ]),
    ),
    'kvdt-felder.csv': spreadsheet(
      [
        'Satzart',
        'Position im Satz',
        'FK',
        'Pfad',
        'Ebene',
        'Vorkommen',
        'Feldart',
        'Bedeutung',
        'Seite',
        'Datensatzbeschreibung 6.10',
        'Bedingungen und Regeln',
        'Typ, Länge und Wertebereich',
        'Vorbelegung oder Ersatzwert',
        ...evidence,
      ],
      positions.map((r) => [
        r.record,
        String(r.position),
        r.id,
        r.path,
        r.depth,
        r.count,
        r.kind,
        fieldTypes[r.kind],
        r.page,
        r.url,
        '',
        '',
        '',
        'Offen',
      ]),
    ),
    'kvdt-voranfrage.md': '# Entwurf einer Voranfrage · vor Versand intern prüfen\n\n**Betreff · ' + letter,
    'kvdt-generalprobe.md': '# OpenHealth · Protokoll der internen KVDT-Generalprobe\n' + rehearsal,
    'kvdt-ti-labor.md': demonstration(),
  }
}
