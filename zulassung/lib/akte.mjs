import { origin } from './site.mjs'

// These are controlled editorial fields. All fields for findings and signatures start empty.
export function spreadsheet(columns, records) {
  const quote = (value) => {
    if (/^\s*[=+@-]/.test(value)) value = "'" + value
    return '"' + value.replaceAll('"', '""') + '"'
  }
  return (
    '\uFEFF' +
    [columns, ...records]
      .map((row) => {
        if (row.length > columns.length) throw Error('Zu viele Spalten in ' + row[0])
        return columns.map((_, i) => quote(row[i] ?? '')).join(';')
      })
      .join('\r\n') +
    '\r\n'
  )
}

export function dossierCsv(rows) {
  return spreadsheet(
    [
      'ID',
      'Profil',
      'Unterlage',
      'Zuständig',
      'Prüfkriterium',
      'Anleitung',
      'Stand',
      'Variante / Build',
      'Anwendbarkeit und Begründung',
      'Vorgabe und Version',
      'Verantwortlich',
      'Frist',
      'Beleg und SHA-256',
      'Gegenprüfung',
      'Entscheidung und Datum',
      'Wiedervorlage',
    ],
    rows.map((r) => [r.id, r.profile, r.title, r.owner, r.proof, origin + r.url, 'Ungeklärt']),
  )
}
