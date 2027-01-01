import { areas } from '../../shared/hmv/model'
import { euro } from '../../shared/billing'
import type { ExampleId, examplesByModule } from './demo-examples'

// The other modules already have dedicated pages. A new catalog entry must have one of the two.
export type WorkflowId = Exclude<ExampleId, keyof typeof examplesByModule>
export type Reading = { value: number; total: number }
export type Sign = { room: string; time: string; status: string }
type Row = [string, string | Reading | Sign]
export interface Scene {
  title: string
  detail: string
  rows: Row[]
  actions: Record<string, () => Scene>
}
type Workflow = { reference: string; phases: [string, string]; start: Scene }

function scene(title: string, detail: string, rows: Row[], actions: Scene['actions'] = {}): Scene {
  return { title, detail, rows, actions }
}

const count = (value: number, total: number) => ({ value, total })

function payment(amount: number) {
  const total = 10500
  const balance = total - amount
  const paid: Row = ['Eingang', euro(amount)]
  return scene(
    'Passt die Zahlung zur Rechnung?',
    'Auf dem Testbeleg steht RE-0183. Prüfe, wie sich die Zuordnung auf den offenen Betrag auswirkt.',
    [['Rechnung', euro(total)], paid, ['Rest bei Zuordnung', euro(balance)]],
    {
      'Zahlung zuordnen': () =>
        scene(
          balance ? 'Teilzahlung erfasst' : 'Rechnung ausgeglichen',
          balance
            ? 'Die Rechnung bleibt mit dem Restbetrag in der Liste der offenen Posten.'
            : 'Die Rechnung verschwindet aus den offenen Posten.',
          [['Rechnung', euro(total)], paid, ['Noch offen', euro(balance)]],
        ),
      'Zuordnung verwerfen': () =>
        scene(
          'Zahlung zur Klärung vorgemerkt',
          'Der Eingang bleibt ungeklärt. Die Rechnung ist weiterhin in voller Höhe offen.',
          [
            ['Ungeklärt', euro(amount)],
            ['Angerechnet', euro(0)],
            ['Noch offen', euro(total)],
          ],
        ),
    },
  )
}

function appointment(slot: string) {
  const date: Row = ['Platzangebot', slot]
  return scene(
    'Wie reagiert die Person?',
    'Der Empfang hat ein Zeitfenster ausgewählt. Spiele die Rückmeldung zum Angebot durch.',
    [date, ['Warteliste', 'Platz angeboten'], ['Aufnahmebogen', 'Vertraulich']],
    {
      'Zusage ansehen': () =>
        scene(
          'Termin reserviert',
          'Der Empfang muss den Bogen persönlich prüfen, bevor Angaben in eine Akte gelangen.',
          [
            date,
            ['Warteliste', 'Angebot angenommen'],
            ['Bogen', 'Prüfung ausstehend'],
            ['Übernommen', 'Keine Angaben'],
          ],
        ),
      'Absage ansehen': () =>
        scene(
          'Platz wieder frei',
          'Die Anfrage bleibt auf der Warteliste. Das Team kann einen anderen Vormittag anbieten.',
          [
            ['Freier Termin', slot],
            ['Warteliste', 'Neues Angebot offen'],
            ['Akte', 'Keine Akte angelegt'],
          ],
        ),
    },
  )
}

function display(room: string, time: string, planned: string) {
  const sign = (status: string): Row => ['Türschild', { room, time, status }]
  return scene(
    'Was soll auf dem Schild stehen?',
    'Der Kalender liefert nur die Belegung. Wähle die Anzeige für den E-Paper-Rahmen.',
    [sign(planned), ['Quelle', 'Raumkalender'], ['Freigabe', 'Offen']],
    {
      'Belegung mit Uhrzeit': () =>
        scene(
          'Zeitfenster in der Vorschau',
          'Das Schild enthält Raum, Uhrzeit und Belegung. Es bleibt lokal.',
          [sign(planned), ['Personendaten', 'Keine'], ['Cloud', 'Keine Übertragung']],
        ),
      'Nur die Raumnummer': () =>
        scene(
          'Neutrales Türschild',
          'Das Zeitfenster und die Belegung sind ausgeblendet. Das Schild bleibt lokal.',
          [
            ['Türschild', { room, time: '', status: '' }],
            ['Personendaten', 'Keine'],
            ['Cloud', 'Keine Übertragung'],
          ],
        ),
    },
  )
}

function message(subject: string, attachment: string) {
  const header: Row[] = [
    ['Empfänger', 'labor@test.invalid'],
    ['Betreff', subject],
  ]
  const draft = (file: string) =>
    scene(
      'Lokaler Nachrichtenentwurf',
      'Der Entwurf ist zur manuellen Prüfung vorbereitet. Die Demo versendet keine Nachrichten.',
      [...header, ['Anhang', file], ['Versand', 'Deaktiviert']],
    )
  return scene(
    'Soll der Beleg in den Entwurf?',
    'Kontrolliere Empfänger und Betreff und entscheide, ob die Beispieldatei dazugehört.',
    [...header, ['Verfügbar', attachment]],
    {
      'Beleg hinzufügen': () => draft(attachment),
      'Ohne Anhang fortfahren': () => draft('Kein Anhang'),
    },
  )
}

function order(area: string) {
  const draft: Row[] = [
    ['Formular', 'Muster 13 · Test'],
    ['Heilmittelbereich', area],
    ['Menge', '6 Einheiten'],
  ]
  const preview = (value: string) =>
    scene(
      'Vorschau der Testverordnung',
      'Der Hinweis zum Therapiebericht erscheint im Entwurf. Die Demo führt keine Verordnungsprüfung durch und druckt nichts.',
      [...draft, ['Therapiebericht', value]],
    )
  return scene(
    'Wird ein Therapiebericht angefordert?',
    'Vergleiche, wie die Auswahl im Muster 13 erscheint.',
    draft,
    { 'Bericht anfordern': () => preview('Angefordert'), 'Ohne Bericht': () => preview('Nicht angefordert') },
  )
}

function audit(homeVisit: boolean) {
  const total = 6 * 2500 + (homeVisit ? 1500 : 0)
  const items: Row[] = [
    ['Leistungen', '6 × ' + euro(2500)],
    ['Hausbesuch', homeVisit ? '1 × ' + euro(1500) : 'Keiner'],
    ['Gesamt', euro(total)],
  ]
  return scene(
    'Ein Nachweis fehlt',
    'Fünf der sechs Termine sind bestätigt. Wähle aus, wie der lokale Prüflauf mit dem letzten Termin umgeht.',
    items,
    {
      'Sechsten Nachweis zuordnen': () =>
        scene(
          'Sechs Termine abgeglichen',
          'Die Beispielrechnung teilt den Gesamtbetrag auf. Die Zuzahlung ist für den Testfall vorgegeben. Es erfolgt kein Kassenversand.',
          [
            ['Bestätigt', count(6, 6)],
            ['Gesamt', euro(total)],
            ['Zuzahlung', euro(2000)],
            ['Kassenanteil', euro(total - 2000)],
          ],
        ),
      'Zur Korrektur zurückstellen': () =>
        scene(
          'Prüflauf unterbrochen',
          'Der sechste Termin bleibt offen. Der Vorgang erscheint mit einem Korrekturhinweis.',
          [
            ['Bestätigt', count(5, 6)],
            ['Vorläufig', euro(total)],
            ['Rückfrage', 'Leistungsnachweis Nr. 6'],
          ],
        ),
    },
  )
}

function proof(current: boolean) {
  const evidence: Row = ['Nachweis', current ? 'TEST-02 · April bis Juni' : 'TEST-01 · Januar bis März']
  if (!current)
    return scene(
      'Der Nachweis gilt für das Vorquartal',
      'Für den Termin im Mai fehlt ein aktueller Nachweis. Die Berichtsfreigabe bleibt gesperrt.',
      [evidence, ['Prüfung', 'Quartal nicht abgedeckt'], ['Bericht B-14', 'Gesperrt']],
      {
        'Rückfrage vormerken': () =>
          scene(
            'Nachweis angefragt',
            'Der Empfang sieht die offene Aufgabe im Beispiel. Es wird keine Anfrage verschickt.',
            [evidence, ['Zuständig', 'Empfang'], ['Bericht B-14', 'Gesperrt']],
          ),
        'Ersatznachweis prüfen': () =>
          scene(
            'Ersatznachweis passt',
            'Der Ersatznachweis deckt den Termin ab. Für den Bericht ist eine eigene Entscheidung erforderlich.',
            [
              ['Nachweis', 'TEST-03 · April bis Juni'],
              ['Prüfung', 'Quartal abgedeckt'],
              ['Bericht B-14', 'Freigabe offen'],
            ],
          ),
      },
    )
  return scene(
    'Welcher Freigabestand gilt für B-14?',
    'Der Nachweis deckt den Termin ab. Die Prüfung des einzelnen Berichts erfolgt getrennt.',
    [evidence, ['Prüfung', 'Quartal abgedeckt'], ['Bericht B-14', 'Freigabe offen']],
    {
      'Freigabe im Test zeigen': () =>
        scene(
          'B-14 einzeln freigegeben',
          'Die Freigabe bezieht sich nur auf diesen Bericht. Es besteht keine Verbindung zur TI.',
          [evidence, ['Bericht B-14', 'Freigegeben'], ['Bericht B-15', 'Freigabe offen']],
        ),
      'Freigabe zurückstellen': () =>
        scene(
          'Bericht zurückgestellt',
          'Der Versicherungsstatus bleibt geprüft. Der Bericht ist zur Durchsicht vorgemerkt.',
          [evidence, ['Bericht B-14', 'Zurückgestellt'], ['Versand', 'Keiner']],
        ),
    },
  )
}

function checkup(test: string, older: string, recent: string) {
  const values: Row[] = [
    ['Parameter', test],
    ['12. März', older],
    ['9. April', recent],
  ]
  return scene(
    'Wohin gehört der Messwert?',
    'Vergleiche die beiden Laborblätter. Lege fest, wo der neue Wert bei der Vorsorge erscheinen soll.',
    values,
    {
      'Zum Laborverlauf': () =>
        scene(
          'Laborverlauf ergänzt',
          'Die Akte zeigt beide Messungen in zeitlicher Reihenfolge. Der Vorwert bleibt erhalten.',
          [...values, ['Aktenbereich', 'Laborverlauf · 2 Messungen']],
        ),
      'Für Folgetermin markieren': () =>
        scene(
          'Gesprächspunkt vorgemerkt',
          'Der aktuelle Messwert steht mit Datum und Quelle in der Terminvorbereitung.',
          [
            ['Termin', '16. April · Vorsorge'],
            ['Quelle', 'Laborblatt vom 9. April'],
            [test, recent],
          ],
        ),
    },
  )
}

function followUp(source: string, finding: string) {
  const record: Row[] = [
    ['Quelle', source],
    ['Verlauf', finding],
  ]
  return scene(
    'Wer übernimmt die Rückmeldung?',
    'Ein Eintrag aus der Verlaufskontrolle ist noch offen. Wähle die passende Wiedervorlage.',
    [...record, ['Stand', 'Gesehen · Rückmeldung offen']],
    {
      'Telefontermin vormerken': () =>
        scene(
          'Rückruf auf der Aufgabenliste',
          'Der Empfang stimmt einen Telefontermin ab. Das Team sieht den Bezug zum ursprünglichen Eintrag.',
          [...record, ['Zuständig', 'Empfang'], ['Fällig', 'Montag · 09:00 Uhr']],
        ),
      'Beim Kontrolltermin besprechen': () =>
        scene(
          'Kontrolltermin ergänzt',
          'Die offene Frage steht bei der Verlaufskontrolle zur Besprechung bereit.',
          [...record, ['Zuständig', 'Ärztliches Team'], ['Fällig', 'Donnerstag · 11:15 Uhr']],
        ),
    },
  )
}

function measurement(side: string, original: string, repeat: string) {
  const series: Row[] = [
    ['Auge', side],
    ['Messpunkt 1', original + ' · unruhig'],
    ['Messpunkt 2', repeat + ' · stabil'],
  ]
  return scene(
    'Welcher Messpunkt gehört in den Entwurf?',
    'Das Testgerät V-02 meldet unterschiedliche Messqualität. Vergleiche die beiden Werte derselben Seite.',
    series,
    {
      'Stabile Messung übernehmen': () =>
        scene(
          'Messpunkt 2 zugeordnet',
          'Der Befundentwurf verweist auf die stabile Messung. Die erste Messung bleibt im Verlauf sichtbar.',
          [
            ['Auge', side],
            ['Visus', repeat],
            ['Qualität', 'Stabil'],
            ['Gerät', 'V-02 · Version 3.1'],
          ],
        ),
      'Weitere Messung vormerken': () =>
        scene(
          'Messreihe bleibt offen',
          'Der Befund wartet auf einen weiteren Messpunkt. Kein Gerät wird angesteuert.',
          [...series, ['Befund', 'Zurückgestellt']],
        ),
    },
  )
}

function study(room: string, time: string, code: string) {
  const plan: Row[] = [
    ['Raum', room + ' · ' + time],
    ['Studienverweis', code],
  ]
  return scene(
    'Befundentwurf prüfen',
    'Im Beispiel ist die Untersuchung abgeschlossen. Der Befund verweist auf die Studie. Wie geht die ärztliche Prüfung aus?',
    [...plan, ['Auftrag', 'MR-04 · abgeschlossen'], ['Befund', 'Entwurf 1']],
    {
      'Freigabe nachvollziehen': () =>
        scene(
          'Befund freigegeben',
          'Die Testakte zeigt die geprüfte Fassung mit ihrem Studienverweis. Es werden keine Bilder abgerufen.',
          [...plan, ['Befund', 'Fassung 1 · freigegeben'], ['Übermittlung', 'Keine']],
        ),
      'Korrektur anfordern': () =>
        scene(
          'Befund zurückgegeben',
          'Der Entwurf bleibt intern. Das Team soll den Vergleich mit der Voruntersuchung ergänzen.',
          [...plan, ['Befund', 'Korrektur offen'], ['Aufgabe', 'Vorbefund ergänzen']],
        ),
    },
  )
}

function letter(goal: string, observation: string) {
  const progress: Row[] = [
    ['Vereinbartes Ziel', goal],
    ['Rückmeldung', observation],
  ]
  return scene(
    'Was übernimmt der Briefentwurf?',
    'Beim zweiten Gespräch liegt eine persönliche Rückmeldung vor. Bestimme den Umfang des Entwurfs.',
    progress,
    {
      'Ziel und Verlauf aufnehmen': () =>
        scene(
          'Verlaufsbrief vorbereitet',
          'Beide Einträge sind im Entwurf sichtbar. Die Praxis prüft den Brief vor jeder Weitergabe.',
          [...progress, ['Briefprüfung', 'Offen']],
        ),
      'Nur das Ziel aufnehmen': () =>
        scene(
          'Kurzbrief vorbereitet',
          'Die persönliche Rückmeldung bleibt ausschließlich in der Verlaufsnotiz.',
          [
            ['Briefinhalt', goal],
            ['Verlaufsnotiz', 'Ausgelassen'],
            ['Briefprüfung', 'Offen'],
          ],
        ),
    },
  )
}

function series(attended: boolean) {
  const done = attended ? 5 : 4
  const visit: Row = ['Termin 5', attended ? 'Sitzung dokumentiert' : 'Abgesagt · kein Nachweis']
  const completed: Row = ['Dokumentiert', count(done, 6)]
  const remaining = 6 - done
  return scene(
    'Wie geht die Serie weiter?',
    attended
      ? 'Die fünfte Sitzung ist der Verordnung zugeordnet. Ein Termin ist noch reserviert.'
      : 'Der ausgefallene Termin zählt nicht als Einheit. Ein Ersatztermin fehlt.',
    [visit, completed, ['Reserviert', '1 Termin']],
    {
      [attended ? 'Letzten Termin bestätigen' : 'Ersatztermin einplanen']: () =>
        scene(
          'Terminplan vollständig',
          'Alle offenen Einheiten haben einen Termin. Erst die Dokumentation zählt als erbrachte Sitzung.',
          [
            completed,
            ['Im Kalender', attended ? 'Fr · 09:30 Uhr' : 'Mi · 10:00 und Fr · 09:30 Uhr'],
            ['Ohne Termin', '0 Einheiten'],
          ],
        ),
      'Zwischenbericht ansehen': () =>
        scene(
          'Zwischenstand im Bericht',
          'Der Zwischenbericht zählt nur dokumentierte Sitzungen. Reservierte Termine bleiben offen.',
          [visit, completed, ['Offen', remaining === 1 ? '1 Einheit' : '2 Einheiten']],
        ),
    },
  )
}

function everyday(tool: string, observed: number) {
  const goal = 'Schraubglas in drei Versuchen dreimal selbst öffnen'
  const test: Row[] = [
    ['Hilfsmittel', tool],
    ['Gelungen', count(observed, 3)],
  ]
  return scene(
    'Wie entwickelt sich das Alltagsziel?',
    'Das bisherige Ziel lautet „' + goal + '“. Wähle aus, wie der Zielabgleich dokumentiert wird.',
    test,
    {
      'Ergebnis im Bericht zeigen': () =>
        scene(
          observed === 3 ? 'Ziel erreicht' : 'Ziel teilweise erreicht',
          'Der Bericht verknüpft die Beobachtung der dritten Einheit mit der ursprünglichen Vereinbarung.',
          [['Ziel', goal], ...test],
        ),
      'Folgeziel vereinbaren': () =>
        scene(
          'Neues Ziel mit Bezug zum bisherigen Ziel',
          'Die ursprüngliche Vereinbarung bleibt für den späteren Vergleich erhalten.',
          [
            ['Bisher', goal],
            ...test,
            [
              'Folgeziel',
              observed === 3 ? 'Zwei verschiedene Deckelgrößen öffnen' : 'Hilfsmittel selbstständig anlegen',
            ],
          ],
        ),
    },
  )
}

function speech(exercise: string, correct: number) {
  const result: Row[] = [
    ['Übung', exercise],
    ['Selbstständig', count(correct, 8)],
  ]
  return scene(
    'Eine Bezugsperson fragt nach der Übung',
    'Die dritte Einheit ist dokumentiert. Prüfe, wie sich die Freigabe auf die Auskunft auswirkt.',
    [...result, ['Anfrage', 'Übung für zu Hause']],
    {
      'Freigabe nur für Übungsplan': () =>
        scene(
          'Auskunft auf Übung begrenzt',
          'Die Vorschau enthält nur den vereinbarten Übungsplan. Der interne Bericht bleibt ausgeblendet.',
          [
            ['Freigegeben', exercise],
            ['Umfang', 'Acht Bildkarten'],
            ['Verlauf', 'Intern'],
            ['Versand', 'Keiner'],
          ],
        ),
      'Keine Freigabe hinterlegt': () =>
        scene(
          'Auskunft zurückgestellt',
          'Die Praxis klärt die Freigabe mit der betroffenen Person. Die Rückmeldung bleibt intern.',
          [...result, ['Auskunft', 'Gesperrt'], ['Aufgabe', 'Freigabe klären']],
        ),
    },
  )
}

function coverage(approved: boolean) {
  const grant: Row[] = [
    ['Zusage', 'PV-08 · 8 Sitzungen'],
    ['Angefragt', approved ? 'Sitzung 8' : 'Sitzung 9'],
  ]
  if (approved)
    return scene(
      'Die Sitzung liegt innerhalb der Zusage',
      'Die achte Sitzung ist dokumentiert. Die Bestätigung für die Verlängerung fehlt weiterhin.',
      grant,
      {
        'Leistung der Zusage zuordnen': () =>
          scene(
            'Kontingent ausgeschöpft',
            'Die achte Leistung ist PV-08 zugeordnet. Die Verlängerung bleibt ein eigener Vorgang.',
            [...grant, ['Zugeordnet', count(8, 8)], ['Verlängerung', 'Beleg fehlt']],
          ),
        'Abgleich offen lassen': () =>
          scene(
            'Zuordnung vorgemerkt',
            'Die neue Sitzung bleibt bis zum Quartalsabgleich ohne Leistungszuordnung.',
            [...grant, ['Zugeordnet', count(7, 8)], ['Abgleich', '1 Leistung offen']],
          ),
      },
    )
  return scene(
    'Die Sitzung liegt außerhalb der Zusage',
    'Für die neunte Sitzung fehlt die schriftliche Verlängerung. Das bisherige Kontingent ist ausgeschöpft.',
    grant,
    {
      'Verlängerungsbeleg prüfen': () =>
        scene(
          'Anschlusszusage gefunden',
          'Der Beispielbeleg PV-09 enthält vier weitere Einheiten. Die neunte Sitzung gehört zur neuen Zusage.',
          [
            ['Bisher', count(8, 8)],
            ['Neue Zusage', 'PV-09'],
            ['Zugeordnet', count(1, 4)],
          ],
        ),
      'Rückfrage vormerken': () =>
        scene(
          'Kostenzusage offen',
          'Sitzung 9 bleibt ungeklärt. Für die Abrechnung wird keine Leistung vorgemerkt.',
          [...grant, ['Aufgabe', 'Beleg nachfordern']],
        ),
    },
  )
}

function answers(name: string, before: number[], after: number[]) {
  const sum = (values: number[]) => values.reduce((total, x) => total + x, 0)
  const rows: Row[] = [
    ['Fragebogen', name],
    ['Erste Erhebung', count(sum(before), 12)],
    ['Zweite Erhebung', count(sum(after), 12)],
  ]
  return scene(
    'Wie möchtest du die Antworten vergleichen?',
    'Der fiktive Fragebogen enthält drei Fragen mit jeweils 0 bis 4 Punkten. Die Summen sind reine Beispielwerte.',
    rows,
    {
      'Einzelantworten vergleichen': () =>
        scene(
          'Antworten im Vergleich',
          'Links steht jeweils die erste, rechts die zweite Antwort. Die Werte werden nicht medizinisch bewertet.',
          [['Fragebogen', name], ...before.map((v, i): Row => ['Frage ' + (i + 1), v + ' → ' + after[i]])],
        ),
      'Wiederholung einplanen': () =>
        scene(
          'Aufgabe zur Wiederholung',
          'Der gleiche Bogen liegt beim nächsten Termin wieder vor. Vorherige Antworten bleiben zum Vergleich sichtbar.',
          [...rows, ['Wiedervorlage', 'In 14 Tagen']],
        ),
    },
  )
}

function quota(held: boolean) {
  const used = held ? 10 : 9
  const logged: Row = ['Dokumentiert', count(used, 12)]
  const available = 12 - used - 1
  const plan = (extra: number) =>
    scene(
      extra ? 'Folgetermin vorgemerkt' : 'Kontingent geprüft',
      'Geplante Termine reservieren einen Platz im Kontingent. Nur dokumentierte Sitzungen zählen als verbraucht.',
      [
        logged,
        ['Geplant', String(1 + extra)],
        ['Noch frei', String(available - extra)],
        ['Bewilligt', '12 Einheiten'],
      ],
    )
  return scene(
    'Soll ein weiterer Termin in die Planung?',
    held
      ? 'Eine der zwei geplanten Sitzungen wurde durchgeführt und verbraucht eine Einheit.'
      : 'Eine der zwei geplanten Sitzungen ist ausgefallen. Sie verbraucht im Beispiel keine Einheit.',
    [logged, ['Geplant', '1'], ['Noch frei', String(available)]],
    {
      'Eine Sitzung vormerken': () => plan(1),
      'Planung unverändert lassen': () => plan(0),
    },
  )
}

function treatment(goal: string, result: string, next: string) {
  const concept: Row[] = [
    ['Ziel', goal],
    ['Rückblick', result],
  ]
  const draft = (phase: string, agenda: string, date: string) =>
    scene(
      phase + ' geplant',
      'Der Zwischenbericht hält den bisherigen Stand fest. Die nächste Prüfung steht als eigene Aufgabe im Plan.',
      [...concept, ['Nächste Sitzung', agenda], ['Wiedervorlage', date]],
    )
  return scene(
    'Welche Phase folgt im Beispiel?',
    'Das Team bespricht den Zwischenstand. Vergleiche die Auswirkungen auf Sitzungsplanung und Wiedervorlage.',
    concept,
    {
      'Arbeitsphase fortsetzen': () => draft('Arbeitsphase', next, 'In einer Woche'),
      'Transfer vorbereiten': () =>
        draft('Transfer', 'Erfahrungen aus dem Alltag besprechen', 'In vier Wochen'),
    },
  )
}

export const workflows: Record<WorkflowId, Workflow> = {
  billing: {
    reference: 'Rechnung RE-0183',
    phases: ['Eingang', 'Abgleich'],
    start: scene(
      'Welche Zahlung ist eingegangen?',
      'Zwei Privattermine stehen auf der Rechnung. Spiele eine Teilzahlung oder den vollständigen Ausgleich durch.',
      [
        ['Leistungen', '2 × ' + euro(5250)],
        ['Offen', euro(10500)],
        ['Zahlungsziel', '30. April'],
      ],
      {
        'Teilbetrag · 52,50 €': () => payment(5250),
        'Gesamtbetrag · 105,00 €': () => payment(10500),
      },
    ),
  },
  'patient-intake': {
    reference: 'Erstkontakt A-12',
    phases: ['Angebot', 'Antwort'],
    start: scene(
      'Welchen Platz bietest du an?',
      'Eine Person auf der Warteliste sucht einen Termin am Vormittag. Der Aufnahmebogen liegt bereits vertraulich vor.',
      [
        ['Wunsch', 'Vormittags'],
        ['Dauer', '30 Minuten'],
        ['Akte', 'Noch nicht angelegt'],
      ],
      {
        'Dienstag · 09:00 Uhr': () => appointment('Dienstag · 09:00 Uhr'),
        'Freitag · 11:15 Uhr': () => appointment('Freitag · 11:15 Uhr'),
      },
    ),
  },
  paperlesspaper: {
    reference: 'E-Paper im Praxisflur',
    phases: ['Raum', 'Anzeige'],
    start: scene(
      'Welches Türschild möchtest du gestalten?',
      'Sieh dir an, wie aus einem Kalendereintrag ein anonymes Türschild wird.',
      [
        ['Raum 2', '09:00–09:45 Uhr · belegt'],
        ['Raum 3', '09:00–10:30 Uhr · frei'],
        ['Rahmen', 'Lokale Vorschau'],
      ],
      {
        'Raum 2 · belegt': () => display('Raum 2', '09:00–09:45 Uhr', 'Belegt'),
        'Raum 3 · frei': () => display('Raum 3', '09:00–10:30 Uhr', 'Frei'),
      },
    ),
  },
  kim: {
    reference: 'KIM · Laborpost',
    phases: ['Anliegen', 'Anhang'],
    start: scene(
      'Was benötigt die Praxis vom Labor?',
      'Wähle die offene Anfrage aus. Der Entwurf bleibt in der Demo.',
      [
        ['Labor', 'Testlabor Nord'],
        ['Auftrag L-18', 'Befund fehlt'],
        ['Auftrag L-24', 'Rückfrage zur Probe'],
      ],
      {
        'Befund L-18 anfragen': () => message('Fehlender Befund zu L-18', 'Auftrag-L18.pdf'),
        'Probe L-24 klären': () => message('Probenkennung zu L-24 prüfen', 'Begleitschein-L24.pdf'),
      },
    ),
  },
  hmv: {
    reference: 'Muster 13 · Entwurf',
    phases: ['Bereich', 'Bericht'],
    start: scene(
      'Für welchen Bereich ist die Testverordnung?',
      'Wähle einen der fünf Heilmittelbereiche. Im nächsten Schritt legst du fest, ob der Entwurf einen Bericht anfordert.',
      [
        ['Menge', '6 Einheiten'],
        ['Status', 'Testentwurf'],
        ['Ausgabe', 'Nur Vorschau'],
      ],
      Object.fromEntries(areas.map((area) => [area, () => order(area)])),
    ),
  },
  remedies: {
    reference: 'Prüfblatt HM-06',
    phases: ['Leistungen', 'Nachweis'],
    start: scene(
      'Ist ein Hausbesuch dabei?',
      'Im Testfall sind sechs Einheiten dokumentiert. Vergleiche die Beispielbeträge mit und ohne Hausbesuch.',
      [
        ['Je Einheit', euro(2500)],
        ['Hausbesuch', euro(1500)],
        ['Nachweise', count(5, 6)],
      ],
      {
        'Alle Termine in der Praxis': () => audit(false),
        'Ein Termin als Hausbesuch': () => audit(true),
      },
    ),
  },
  'therapy-insurance': {
    reference: 'Kassenfall KF-14',
    phases: ['Nachweis', 'Prüfung'],
    start: scene(
      'Welchen Nachweis möchtest du prüfen?',
      'Ein Bericht vom 14. Mai liegt zur Prüfung vor. Im Testfall stehen zwei Versicherungsnachweise zur Auswahl.',
      [
        ['Termin', '14. Mai · 2. Quartal'],
        ['Kasse', 'Testkasse Nord'],
        ['Bericht', 'B-14'],
      ],
      {
        'TEST-02 · April bis Juni': () => proof(true),
        'TEST-01 · Januar bis März': () => proof(false),
      },
    ),
  },
  'general-practice': {
    reference: 'Vorsorge V-23',
    phases: ['Messwert', 'Zuordnung'],
    start: scene(
      'Welchen Laborwert möchtest du vergleichen?',
      'Zur Vorsorge sind zwei Befundblätter eingegangen. Wähle einen Parameter für die Aktenansicht.',
      [
        ['Vorwert', '12. März'],
        ['Aktuell', '9. April'],
        ['Folgetermin', '16. April'],
      ],
      {
        Hämoglobin: () => checkup('Hämoglobin', '14,2 g/dl', '14,4 g/dl'),
        Natrium: () => checkup('Natrium', '139 mmol/l', '140 mmol/l'),
      },
    ),
  },
  'family-care': {
    reference: 'Verlauf VK-17',
    phases: ['Eintrag', 'Aufgabe'],
    start: scene(
      'Welcher Eintrag ist noch zu besprechen?',
      'Bei der Verlaufskontrolle sind zwei Angaben aus unterschiedlichen Quellen offen. Ordne einer davon eine Wiedervorlage zu.',
      [
        ['Messprotokoll', 'Drei Wochen'],
        ['Medikationsplan', 'Zwei Fassungen'],
        ['Rückmeldung', 'Offen'],
      ],
      {
        'Heimmessungen ansehen': () => followUp('Messprotokoll', 'Eintrag vom Montag fehlt'),
        'Medikationspläne vergleichen': () =>
          followUp('Plan vom 4. und 8. Mai', 'Testpräparat B nur im neueren Plan'),
      },
    ),
  },
  ophthalmology: {
    reference: 'Sehtest V-02',
    phases: ['Auge', 'Qualität'],
    start: scene(
      'Welche Messreihe möchtest du prüfen?',
      'Für jedes Auge liegen zwei manuell übernommene Messpunkte vor. Prüfe die Qualität vor der Zuordnung.',
      [
        ['Messgröße', 'Visus · dezimal'],
        ['Gerät', 'V-02'],
        ['Messpunkte', '2 je Auge'],
      ],
      {
        'Rechtes Auge': () => measurement('Rechts', '0,7', '0,9'),
        'Linkes Auge': () => measurement('Links', '0,6', '0,8'),
      },
    ),
  },
  radiology: {
    reference: 'MRT-Auftrag MR-04',
    phases: ['Termin', 'Befund'],
    start: scene(
      'Welchen MRT-Termin wählst du?',
      'Wähle ein freies Zeitfenster und verfolge den Auftrag über den Studienverweis bis zur Befundprüfung.',
      [
        ['Überweisung', 'Knie · links'],
        ['Dauer', '30 Minuten'],
        ['Geräte', 'Zwei freie Termine'],
      ],
      {
        'MR 1 · 09:00 Uhr': () => study('MR 1', '09:00 Uhr', 'TEST-MR1-04'),
        'MR 2 · 14:30 Uhr': () => study('MR 2', '14:30 Uhr', 'TEST-MR2-04'),
      },
    ),
  },
  naturopathy: {
    reference: 'Erstgespräch H-06',
    phases: ['Anliegen', 'Kurzbrief'],
    start: scene(
      'Welches persönliche Ziel steht im Vordergrund?',
      'Wähle ein Anliegen aus dem Erstgespräch und vergleiche die spätere Rückmeldung mit dem vereinbarten Ziel.',
      [
        ['Erstgespräch', '3. Juni'],
        ['Privatvereinbarung', 'Gespräch und Verlauf'],
        ['Rückblick', '17. Juni'],
      ],
      {
        'Pausen im Arbeitsalltag': () =>
          letter('Mittagspause fest einplanen', 'An vier Tagen gelang eine ungestörte Pause.'),
        Abendroutine: () => letter('Zeit zum Lesen finden', 'An zwei Abenden blieb Zeit zum Lesen.'),
      },
    ),
  },
  physiotherapy: {
    reference: 'Therapieserie PT-06',
    phases: ['Sitzung', 'Planung'],
    start: scene(
      'Was ist beim fünften Termin passiert?',
      'Vier von sechs Einheiten sind dokumentiert, zwei Termine sind reserviert. Verfolge, wie sich die Serie verändert.',
      [
        ['Dokumentiert', count(4, 6)],
        ['Termin 5', 'Mo · 10:00 Uhr'],
        ['Termin 6', 'Fr · 09:30 Uhr'],
      ],
      {
        'Sitzung durchgeführt': () => series(true),
        'Termin abgesagt': () => series(false),
      },
    ),
  },
  'occupational-therapy': {
    reference: 'Alltagstraining ET-03',
    phases: ['Hilfsmittel', 'Zielabgleich'],
    start: scene(
      'Womit wird das Schraubglas geöffnet?',
      'Das Alltagsziel ist, ein Glas in drei von drei Versuchen selbst zu öffnen. Vergleiche die Beobachtungen aus der dritten Einheit.',
      [
        ['Ausgangslage', count(1, 3)],
        ['Ziel', count(3, 3)],
        ['Einheit', count(3, 6)],
      ],
      {
        'Rutschfeste Matte': () => everyday('Rutschfeste Matte', 2),
        Deckelöffner: () => everyday('Deckelöffner', 3),
      },
    ),
  },
  'speech-therapy': {
    reference: 'Übungsplan LOG-03',
    phases: ['Übung', 'Auskunft'],
    start: scene(
      'Welche Übung steht im Verlauf?',
      'Für die dritte Einheit sind zwei Übungen mit Bildkarten dokumentiert. Öffne eine Übung und prüfe anschließend die Auskunft an eine Bezugsperson.',
      [
        ['Ziel', 'Alltagsgespräche'],
        ['Material', '8 Bildkarten'],
        ['Einheit', count(3, 6)],
      ],
      {
        'Gegenstände benennen': () => speech('Gegenstände benennen', 6),
        'Sätze zu Bildern bilden': () => speech('Sätze zu Bildern bilden', 4),
      },
    ),
  },
  'private-therapy': {
    reference: 'Privatfall PV-08',
    phases: ['Sitzung', 'Zusage'],
    start: scene(
      'Welche Sitzung prüfst du gegen die Kostenzusage?',
      'Die schriftliche Zusage umfasst acht Einheiten. Vergleiche die letzte gedeckte Sitzung mit der ersten Sitzung der Verlängerung.',
      [
        ['Kostenzusage', '8 Sitzungen'],
        ['Bisher zugeordnet', count(7, 8)],
        ['Verlängerung', 'Beleg offen'],
      ],
      {
        'Sitzung 8 prüfen': () => coverage(true),
        'Sitzung 9 prüfen': () => coverage(false),
      },
    ),
  },
  psychometry: {
    reference: 'Eigene Fragebögen',
    phases: ['Bogen', 'Verlauf'],
    start: scene(
      'Welche Erhebungen möchtest du vergleichen?',
      'Zwei eigene Fragebögen wurden jeweils zweimal beantwortet. Öffne die Auswertung eines Bogens.',
      [
        ['Antwortskala', '0 bis 4 Punkte'],
        ['Fragen', '3 je Bogen'],
        ['Abstand', '14 Tage'],
      ],
      {
        Tagesstruktur: () => answers('Tagesstruktur', [1, 2, 1], [2, 3, 2]),
        Freizeitgestaltung: () => answers('Freizeitgestaltung', [3, 1, 2], [2, 2, 1]),
      },
    ),
  },
  psychotherapy: {
    reference: 'Einzeltherapie PS-12',
    phases: ['Sitzung', 'Kontingent'],
    start: scene(
      'Wie verlief die zehnte Sitzung?',
      'Zwölf Einheiten sind bewilligt. Prüfe, wie sich eine durchgeführte oder ausgefallene Sitzung auf die Planung auswirkt.',
      [
        ['Dokumentiert', count(9, 12)],
        ['Geplant', '2'],
        ['Noch frei', '1'],
      ],
      {
        '50 Minuten Einzelgespräch': () => quota(true),
        'Sitzung ausgefallen': () => quota(false),
      },
    ),
  },
  'psychotherapy-care': {
    reference: 'Zwischenbericht BP-02',
    phases: ['Ziel', 'Phase'],
    start: scene(
      'Welches Ziel steht beim Rückblick im Fokus?',
      'Im Behandlungsplan stehen zwei persönliche Ziele. Öffne den Rückblick und plane die nächste Phase.',
      [
        ['Phase', 'Arbeitsphase'],
        ['Termin', 'Sitzung 6'],
        ['Bericht', 'Zwischenstand'],
      ],
      {
        Wochenstruktur: () =>
          treatment('Woche im Voraus planen', 'Zwei Wochenpläne erprobt', 'Dritten Wochenplan besprechen'),
        'Soziale Kontakte': () =>
          treatment(
            'Treffen selbst vereinbaren',
            'Ein Treffen verabredet',
            'Planung des nächsten Treffens besprechen',
          ),
      },
    ),
  },
}

export function hasWorkflow(id: ExampleId): id is WorkflowId {
  return Object.hasOwn(workflows, id)
}
