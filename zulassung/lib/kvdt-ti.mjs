// Isolated P2-67 exercise for 2027-Q1. The input is a synthetic daily snapshot,
// never a patient record. Only the 0225/0226 pairs of one site are represented.
const labels = {
  1: 'eRezept',
  3: 'NFDM',
  4: 'eMP',
  5: 'KIM',
  6: 'eAU',
  7: 'eArztbrief',
  8: 'Kartenterminal',
  9: 'SMC-B',
  10: 'eHBA',
  11: 'ePA Stufe 3',
  12: 'eVDGA',
  13: 'TIM',
}
// Presentation order of the examples on pp. 20–21. Rule 858 requires
// uniqueness and completeness, not a particular order among intact pairs.
const codes = [11, 1, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13]

function validate(values, complete = false) {
  if (!values || Object.getPrototypeOf(values) !== Object.prototype)
    throw Error('Tabelle für FK 0225 und 0226 erwartet.')
  for (const [code, value] of Object.entries(values)) {
    if (!Object.hasOwn(labels, code)) throw Error('Unzulässige Kennung in FK 0225.')
    if (value !== 0 && value !== 1) throw Error('FK 0226 erlaubt nur 0 oder 1.')
  }
  if (complete && codes.some((code) => !Object.hasOwn(values, code)))
    throw Error('Alle zwölf TI-Merkmale angeben. Unbekannt ist kein Nein.')
}

// "previous" refers to the values actually sent, including any corrections.
// "seen" records the exact values actively reviewed by the user for this day.
export function evaluateTi({ site, date, daily, previous, corrections = {}, seen }) {
  if (typeof site !== 'string' || !/^TEST-(BSNR|IK)-[0-9]{2}$/.test(site))
    throw Error('Synthetische Betriebsstätte oder Krankenhaus-IK erwartet.')
  if (
    typeof date !== 'string' ||
    !/^2027-0[123]-(0[1-9]|[12]\d|3[01])$/.test(date) ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    throw Error('Gültigen Prüftag im ersten Quartal 2027 wählen.')
  if (daily?.site !== site || daily.date !== date) throw Error('Tagesstand oder Betriebsstätte passt nicht.')
  validate(daily.values, true)
  validate(corrections)
  const prior = previous?.site === site && previous.quarter === '2026-Q4' ? previous.values : {}
  const reviewed = seen?.site === site && seen.date === date ? seen.values : {}
  validate(prior)
  validate(reviewed)

  const rows = codes.map((code) => {
    const current = daily.values[code]
    const before = prior[code]
    const preset = current === 1 || before === 1 ? 1 : 0
    const correction = corrections[code]
    const value = correction ?? preset
    return { code, name: labels[code], current, before, preset, correction, value }
  })
  const changes = rows.filter((row) => row.before !== undefined && row.before !== row.value)
  return {
    rows,
    values: Object.fromEntries(rows.map(({ code, value }) => [code, value])),
    changes,
    notices: changes.filter((row) => reviewed[row.code] !== row.value),
    unconfirmed: rows.filter((row) => row.before === undefined),
  }
}

function field(key, value) {
  // Only ASCII digits. Count three length bytes, the key, the value and CRLF.
  return String(9 + String(value).length).padStart(3, '0') + key + value + '\r\n'
}

export function encodeTi(values) {
  validate(values, true)
  return codes.map((code) => field('0225', code) + field('0226', values[code])).join('')
}

export function parseTi(text) {
  if (typeof text !== 'string' || text.length > 24 * 11 || !text.endsWith('\r\n'))
    throw Error('Länge oder CRLF-Abschluss des Ausschnitts prüfen.')
  const lines = text.slice(0, -2).split('\r\n')
  if (lines.length !== codes.length * 2) throw Error('Genau zwölf Feldpaare erwartet.')
  function read(line, key) {
    if (!/^\d{8,9}$/.test(line) || Number(line.slice(0, 3)) !== line.length + 2)
      throw Error('Feldlänge oder Zeichen ungültig.')
    if (line.slice(3, 7) !== key) throw Error('Feldfolge falsch. Erwartet wird FK ' + key + '.')
    return line.slice(7)
  }
  const values = {}
  for (let i = 0; i < lines.length; i += 2) {
    const code = read(lines[i], '0225')
    if (!Object.hasOwn(labels, code)) throw Error('Unzulässige Kennung in FK 0225.')
    if (Object.hasOwn(values, code)) throw Error('Doppelte Kennung in FK 0225.')
    const value = read(lines[i + 1], '0226')
    if (!/^[01]$/.test(value)) throw Error('FK 0226 erlaubt nur 0 oder 1.')
    values[code] = Number(value)
  }
  return values
}

export function demonstration() {
  const site = 'TEST-BSNR-01'
  const date = '2027-01-01'
  const input = {
    site,
    date,
    daily: {
      site,
      date,
      values: { 1: 1, 3: 0, 4: 0, 5: 1, 6: 1, 7: 0, 8: 1, 9: 1, 10: 1, 11: 0, 12: 0, 13: 0 },
    },
    previous: {
      site,
      quarter: '2026-Q4',
      values: { 1: 0, 3: 1, 4: 0, 5: 1, 6: 0, 7: 0, 8: 1, 9: 1, 10: 1, 11: 1, 12: 0 },
    },
    corrections: { 3: 0 },
    seen: { site, date, values: { 3: 0, 6: 1 } },
  }
  const result = evaluateTi(input)
  const encoded = encodeTi(result.values)
  const decoded = parseTi(encoded)
  if (result.rows.some((row) => decoded[row.code] !== row.value)) throw Error('Rücklesefehler.')
  let failure
  try {
    parseTi(encoded.replace('01002251\r\n', '01002252\r\n'))
  } catch (error) {
    failure = error.message
  }
  if (!failure) throw Error('Negativprobe unerwartet angenommen.')
  const names = (rows) => rows.map((row) => row.name).join(', ') || 'keine'
  return [
    '# OpenHealth · KVDT 2027-Q1 · TI-Nachweis P2-67',
    '',
    'Synthetische Eigenprüfung. Der Ausschnitt enthält nur die Felder 0225 und 0226 einer Betriebsstätte. Er ist weder eine vollständige Abrechnungsdatei noch ein amtlicher Test oder ein Nachweis der KBV.',
    '',
    '## Vorbelegung und Korrektur',
    '',
    'Prüftag ' + date + ' · Standort ' + site + ' · Vorquartal ' + input.previous.quarter,
    '',
    '1 bedeutet Ja, 0 bedeutet Nein. Bei einem Tageswert 0 bleibt ein übermitteltes Ja desselben Standorts aus dem direkten Vorquartal vorbelegt. Ein Strich bezeichnet fehlende Vorwerte oder eine ausgebliebene Korrektur. Nur FK 0226 lässt sich ändern.',
    '',
    '| FK 0225 | Merkmal | Tageswert | Vorquartal | Vorbelegt | Korrektur | FK 0226 zurückgelesen |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...result.rows.map(
      ({ code, name, current, before, preset, correction }) =>
        '| ' +
        [code, name, current, before ?? '–', preset, correction ?? '–', decoded[code]].join(' | ') +
        ' |',
    ),
    '',
    '## Vor einer Übertragung',
    '',
    '- Geändert gegenüber dem Vorquartal · ' + names(result.changes),
    '- Aktiv zur Kenntnis genommen · ' + names(result.changes.filter((row) => !result.notices.includes(row))),
    '- Auf noch ungesehene Änderungen hinweisen · ' + names(result.notices),
    '- Ohne Vergleichswert gesondert prüfen · ' + names(result.unconfirmed),
    '',
    '## Feldprobe',
    '',
    'Alle zwölf Paare wurden geschrieben und zurückgelesen. Die ersten drei Ziffern zählen die Bytes einschließlich CRLF. Das Markdown zeigt die Zeilen zur Ansicht. Die exakten Zeilenenden erzeugt die Funktion `encodeTi`.',
    '',
    '```text',
    encoded.slice(0, -2).replaceAll('\r\n', '\n'),
    '```',
    '',
    '**Fehlerprobe** · Die Kennung 1 wurde bei gleicher Länge durch 2 ersetzt. Der Parser wies die Eingabe zurück. Meldung „' +
      failure +
      '“',
    '',
    '## Geltungsbereich',
    '',
    'Das Labor erhält Tagesstände und Kenntnisnahmen als Testeingaben. Offen bleiben die automatische Ermittlung am Praxisstandort, die Anzeige und Bestätigung im PVS, die vollständige ADT-Datei und die externe Prüfung.',
    '',
    'Die [Vorgaben P2-67, Version 6.11, S. 18–21](https://update.kbv.de/ita-update/Abrechnung/KBV_ITA_VGEX_Anforderungskatalog_KVDT.pdf#page=18) und die [Datensatzbeschreibung 6.10, S. 30 und 33–34](https://update.kbv.de/ita-update/Abrechnung/KBV_ITA_VGEX_Datensatzbeschreibung_KVDT.pdf#page=30) bilden die Grundlage. Im [Prüfpaket TI-Pauschale 1.5, S. 8–9](https://update.kbv.de/ita-update/Abrechnung/Pruefverfahren/KBV_ITA_AHEX_Pruefpaket_KVDT_TI-Pauschale.pdf#page=8) stehen auch frühere ePA-Stufen und es fehlen Vorgaben für eVDGA und TIM. Die Zuordnung vor einer Einreichung mit der Prüfstelle klären.',
    '',
  ].join('\n')
}
