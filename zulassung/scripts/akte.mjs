import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dossierCsv, spreadsheet } from '../lib/akte.mjs'

const read = (slug) => readFileSync('content/docs/' + slug + '.mdx', 'utf8')

// The MDX tables are also indexed by Fumadocs and included in the offline handbook.
function rows(slug, header, key = 'ID') {
  const source = read(slug)
  const start = source.indexOf('| ' + key + ' | ' + header + ' |')
  assert.ok(start >= 0, 'Tabelle fehlt in ' + slug)
  const table = source.slice(start).split('\n\n')[0].split('\n')
  const split = (line) =>
    line
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim())
  const width = split(table[0]).length
  return table.slice(2).map((line) => {
    const row = split(line)
    assert.ok(row.length === width && row.every(Boolean), line)
    return row
  })
}

export function dossier() {
  const records = rows('zulassungsakte', 'Profil').map(([id, profile, link, owner, proof]) => {
    assert.match(id, /^[A-Z]\d\d$/)
    const target = link.match(/^\[([^\]]+)\]\((\/[\w/-]+\/)\)$/)
    assert.ok(target, link)
    return { id, profile, title: target[1], url: target[2], owner, proof }
  })
  assert.equal(new Set(records.map((r) => r.id)).size, records.length)
  return records
}

export function workingFiles() {
  const quality = rows('qms', 'Prozess')
  assert.deepEqual(
    quality.map(([id]) => id),
    Array.from('abcdefghijklm', (char) => 'Q-' + char),
  )
  const kbv = rows('germany/kbv', 'Thema und Anlass', 'Nr.')
  assert.deepEqual(
    kbv.map(([id]) => id),
    Array.from({ length: 15 }, (_, i) => String(i + 1)),
  )
  const forms = read('vorlagen').replace(/^---[\s\S]*?\n---\n[\s\S]*?\n\n/, '')
  assert.equal(forms.match(/^## \d{2} · /gm)?.length, 13)
  return {
    'zulassungsakte.csv': dossierCsv(dossier()),
    'kbv-themen.csv': spreadsheet(
      [
        'KBV § 1 Abs. 2 Nr.',
        'Thema und Anlass',
        'Stand',
        'Funktion und Version',
        'Anwendbarkeit und Begründung',
        'Trägersystem und Abhängigkeit',
        'Prüfart',
        'Antrag und Quartal',
        'Prüfpaket und Korrekturstand',
        'Aktenzeichen',
        'Frist',
        'Beleg',
        'Prüfnummer und Gültigkeit',
        'Verantwortlich',
        'Wiedervorlage',
      ],
      kbv.map(([id, title]) => [id, title, 'Ungeklärt']),
    ),
    'qms-abgleich.csv': spreadsheet(
      [
        'MDR Art. 10 Abs. 9',
        'Prozess',
        'Federführung',
        'Erwarteter Beleg',
        'Stand',
        'Geltungsbereich',
        'Verfahrensdokument und Fassung',
        'Stichprobe und Datum',
        'Feststellung',
        'Risiko und Sperre',
        'Maßnahme',
        'Verantwortlich',
        'Fälligkeit',
        'Wirksamkeitsprüfung',
        'Freigabe',
      ],
      quality.map((row) => [...row, 'Ungeklärt']),
    ),
    'nachweismatrix.csv': spreadsheet(
      [
        'ID',
        'Variante und Build',
        'Akte-ID',
        'Prüfpunkt',
        'Originalquelle, Fassung und Abschnitt',
        'Anforderungs-ID',
        'Pflichtart und Auslöser',
        'Anwendbarkeit und Grund',
        'Risiko-ID',
        'Maßnahme',
        'Umsetzung und Review',
        'Test-ID',
        'Umgebung und Prüfdaten',
        'Soll',
        'Ist',
        'Status',
        'Beleg und SHA-256',
        'Abweichung oder CAPA',
        'Nachtest',
        'Prüfer und Datum',
        'Gegenprüfung',
        'Entscheidung',
        'Frist',
      ],
      [['N-001']],
    ),
    'arbeitsblaetter.md': '# OpenHealth · Arbeitsblätter\n\n' + forms,
  }
}
