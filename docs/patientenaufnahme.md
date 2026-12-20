# Patientenaufnahme und Behandlungswarteliste

**Nur in der Testpraxis mit synthetischen Angaben verwenden.** Die Testpraxis legt
eine Behandlungsanfrage vor der Patientenakte an. So können Praxen verschiedener
Fachrichtungen freie Plätze anbieten und die ausführliche Anamnese später erheben.

## Einrichten

1. Unter **Module** die Patientenaufnahme (`modules/patient-intake/manifest.json`)
   installieren und aktivieren. Für die zusätzlichen psychotherapeutischen Merkmale
   und Fachvorlagen auch [Therapieplanung](https://docs.openhealth.whatifthis.works/start/practice/) aktivieren.
2. Unter **Einstellungen → Rollen & Rechte** die Zuständigkeiten prüfen.
   Der Empfang braucht Lese- und Schreibrechte für Patienten sowie Lese- und
   Verwaltungsrechte für den Kalender. Reine Team- und Vertretungszugänge sind
   ausgeschlossen. Für die fachliche Priorität und die Prüfung kommen Lese- und
   Schreibrechte für Akteneinträge und das Formular **Aufnahmebogen** hinzu.
   Für Anlagen und gezeichnete Unterschriften müssen auch Dokumente und
   vertrauliche Dokumente gelesen und geschrieben werden dürfen.
3. Unter **Einstellungen → Patientenaufnahme** mit dem Recht **Workflows verwalten**
   die Vorlagen anpassen. Die sechs Ausgangsvorlagen behandeln die allgemeine
   Aufnahme, Psychotherapie für Erwachsene, Kinder- und Jugendlichenpsychotherapie,
   Privatpatienten, Gruppentherapie und Videosprechstunde. Eigene Vorlagen können
   bis zu 20 Textfragen und Bestätigungen enthalten. Aus aktiven Modulformularen
   lassen sich Feldbezeichnungen und Pflichtangaben übernehmen.
4. Über **Zugang und Automatik** neue Online-Anfragen bei Bedarf öffnen. Der Eingang
   ist anfangs geschlossen. Ausgestellte Einladungen funktionieren unabhängig
   davon. Die öffentlichen Wege setzen das aktivierte Terminportal voraus.
   In einer laufenden Pilotsimulation ist die Aufnahme gesperrt.

## Vom Erstkontakt zum Termin

- Unter **Patienten → Aufnahmeanfragen** eine telefonische Anfrage erfassen oder
  den Online-Eingang prüfen. Die Patienten-App, das Terminportal und die
  Tablet-Aufnahme verlinken auf `/patientenaufnahme/`. Dort ausschließlich
  organisatorische Angaben und Zeitfenster erfassen. Den persönlichen Anfragecode
  sicher aufbewahren. Er zeigt den Status und ermöglicht Rückmeldungen.
- **Auf Warteliste** setzt die Person auf die Behandlungswarteliste. Die Praxis
  entscheidet über die Priorität. Innerhalb jeder Priorität zählt der Eingang.
  Unter **Verlauf und weitere Aktionen** können Berechtigte die Priorität setzen,
  Wünsche anpassen und den Anfragecode nach Identitätsprüfung ersetzen.
- Unter **Kontakt** Rückrufe und bestätigtes Interesse erfassen. Die Übersichten
  auf der Startseite und unter **Heute in der Praxis** öffnen die jeweilige
  Auswahl. Die Wiedervorlage zum fortbestehenden Interesse ist auf 90 Tage
  voreingestellt. Sie kann auf 7 bis 365 Tage eingestellt werden.
- Für abgesagte Termine der kommenden 30 Tage zeigt die Liste passende
  Zeitfenster. **Platz anbieten** gleicht zusätzlich Behandlung, Kostenträger,
  Sprache, Häufigkeit und Gesprächsform ab. Bei Psychotherapie zählen auch
  Altersgruppe, Verfahren, Einzel- oder Gruppensetting und Behandlungsphase.
  Die bisherige Terminwarteliste für Personen mit Akte bleibt erhalten.
- Bei freigegebenem Versand erhalten Interessierte automatisch einen Hinweis auf
  das Angebot. Sonst übermittelt die Praxis das Angebot persönlich.
  Die Person kann mit dem Anfragecode zusagen, ablehnen,
  Interesse bestätigen oder die Anfrage zurückziehen. Bei telefonischer Zusage
  kann der Empfang diese erfassen. Die Frist endet spätestens mit Terminbeginn.
  Nach Ablehnung eines Angebots oder Fristablauf bleibt die Person auf der Liste.

## Vertrauliche Aufnahme

1. **Aufnahmebogen freigeben** erzeugt einen getrennten, einmal nutzbaren Code
   für 1 bis 30 Tage. Der Bogen behält die bei der Ausgabe gewählte Fassung.
   Eine neue Einladung ersetzt die bisherige. Ein Widerruf verwirft auch eine
   noch nicht übernommene Rückgabe und deren Anlage. Das Verwerfen eingegangener
   Bögen erfordert die fachlichen Rechte.
2. Die eingeladene Testperson gibt den Code unter `/patientenaufnahme/` ein.
   Sie bestätigt ihre Angaben mit Namen und kann zusätzlich mit Stift oder Maus
   unterschreiben. Das Verfahren bietet keine qualifizierte elektronische Signatur.
   Je nach Vorlage ist eine Anlage als PDF, JPEG oder PNG bis 2 MiB möglich.
3. Über **Eingang prüfen** die Identität und Angaben prüfen. Eine vorhandene
   passende Akte auswählen oder nach der Dublettenprüfung eine neue anlegen.
   Bei bestehender Akte bleiben die Stammdaten unverändert. Die geprüften Angaben
   erscheinen unter **Patientenaufnahme** in der Akte. Für eine Fachvorlage können
   Berechtigte die Antworten zusätzlich in die psychotherapeutische Anamnese
   übernehmen. Anlagen und Unterschriften gehen zur gesonderten Prüfung in den
   vertraulichen Dokumenteneingang.
4. **Übernehmen und Serie buchen** trägt nach einer Zusage alle angebotenen
   Termine in derselben Transaktion wie die Aufnahme ein. Bei einem
   Einzeltermin heißt die Aktion **Übernehmen und Ersttermin buchen**.
5. Über die Auswahl **Abgeschlossen und abgelehnt** lassen sich verbleibende
   Anfragedaten löschen. Bereits übernommene Akteneinträge bleiben erhalten.

## Terminserien

Unter **Einstellungen → Patientenaufnahme → Zugang und Automatik** die
Standardanzahl einschließlich Erstgespräch festlegen. Der Ausgangswert 1
bewahrt das bisherige Verhalten. Die Praxis kann die Anzahl bei jedem Angebot
ändern. Für 2 bis 52 Termine ist ein fester Abstand von einer, zwei oder vier
Wochen nötig. Uhrzeit, Standort, Raum und Behandlungsperson bleiben gleich.
Bei **Flexibel** zunächst im Angebot einen konkreten Rhythmus wählen.

Die Vorschau zeigt alle Termine. Die Zusage gilt für die gesamte Folge.
Beim Angebot, bei der Zusage und bei der Übernahme prüft der Server die Folge
auf belegte Räume, Behandlungspersonen, Abwesenheiten und konkurrierende
Angebote. Offene Angebote verhindern andere Angebote aus dieser Warteliste.
Die endgültigen Kalendereinträge entstehen bei der geprüften Übernahme.
Kollidiert auch nur ein Folgetermin, wird die gesamte Übernahme zurückgerollt.
Dann über **Auf Warteliste** das Angebot aufheben und die geänderte Folge erneut
anbieten. Feiertage werden nicht automatisch übersprungen.

Die Serie umfasst ein Erstgespräch und danach einzelne Kalendereinträge vom
Typ **Behandlung**. Kontingente, Therapieanträge und die Teilnahme an einer
bestimmten Therapiegruppe bleiben eigenständige Entscheidungen.

## Automatische Nachrichten

Der Versand ist anfangs ausgeschaltet. Einen oder beide Wege in der
Serverumgebung einrichten und den Server neu starten. Für Versuche nur
lokale Testempfänger mit synthetischen Kontaktdaten verwenden.
`APP_ORIGIN` muss auf die erreichbare Anwendung zeigen. Für den Portallink
und das SMS-Gateway ist HTTPS vorgesehen. HTTP ist nur für die lokalen
Testadressen `127.0.0.1` und `[::1]` zugelassen.

| Einstellung | Bedeutung |
| --- | --- |
| `OPENHEALTH_INTAKE_SMTP_HOST` und `OPENHEALTH_INTAKE_SMTP_FROM` | SMTP-Server und reine Absenderadresse |
| `OPENHEALTH_INTAKE_SMTP_PORT` | Standard 587 mit STARTTLS, Port 465 mit direktem TLS. Nur der lokale Testempfänger ohne Anmeldung darf unverschlüsselt arbeiten. |
| `OPENHEALTH_INTAKE_SMTP_USER` und `OPENHEALTH_INTAKE_SMTP_PASSWORD` | Bei Bedarf gemeinsam setzen |
| `OPENHEALTH_INTAKE_SMS_URL` und `OPENHEALTH_INTAKE_SMS_TOKEN` | Ziel und Bearer-Token für ein kompatibles SMS-Gateway |

Das Gateway erhält einen HTTP-POST mit den JSON-Feldern `id`, `to` und `text`.
Die Nummer muss eine internationale Vorwahl haben. Die Nachrichtenkennung steht
auch im Header `Idempotency-Key`. Wiederholte Anfragen mit derselben Kennung
soll das Gateway nur einmal ausliefern. Ein 2xx-Status bestätigt die Übergabe.
Lange Terminlisten können mehrere SMS umfassen. Zugangsdaten ausschließlich
am Server hinterlegen.

1. In **Zugang und Automatik** den Versand für bestätigte Kontakte erlauben.
2. Unter **Patienten → Aufnahmeanfragen** die Zieladresse oder Telefonnummer
   und die Einwilligung prüfen. Für den einzelnen Vorgang **E-Mail freigeben**
   oder **SMS freigeben** wählen. Erst danach Angebote und Einladungen erstellen.
   Eine öffentliche Anfrage allein löst keinen Versand aus.
3. Der Server prüft alle 15 Sekunden die fälligen Nachrichten. Er sendet
   Angebotshinweise, Einladungen mit Einmalcode, Erinnerungen und nach der
   Buchung die Terminbestätigung mit den Daten und Uhrzeiten. Für Fristen von
   mehr als 24 Stunden ist eine Erinnerung einen Tag vor dem Ablauf vorgesehen.
   Bei fortbestehendem Wartestatus fragt der Server nach Ablauf der eingestellten
   Wartezeit einmalig nach dem Interesse. Eine erneute Bestätigung startet die Frist neu.
4. Den persönlichen Anfragecode getrennt aufbewahren. Er bleibt für Rückmeldungen
   und zum Abbestellen der Nachrichten erforderlich. Die Praxis kann den Versand
   jederzeit stoppen. Auch eine Änderung des Versandziels oder das Ausschalten
   der Praxisautomatik löscht die betreffende Freigabe und ausstehende Nachrichten.
   Ein bereits übermittelter Einmalcode kann über **Zugang widerrufen** gesperrt werden.
5. Die Übersicht **Versand prüfen** zeigt fehlgeschlagene Übergaben. Bei
   vorübergehenden Ablehnungen versucht der Server die Übergabe nach einer
   und dann nach fünf Minuten erneut. Bei unklarem Ausgang vor **Erneut versuchen**
   den Stand beim Anbieter prüfen. Eine bestätigte Übergabe belegt keinen Empfang.

Die Warteschlange liegt verschlüsselt im Aufnahmevorgang. Schema 22 ergänzt
einen Index für die Fälligkeit. Die Nachrichten enthalten weder Namen noch
Fragebogenantworten, Diagnosen oder Angaben zum Verfahren. Empfängeradresse,
Portallink, Codes und Termindaten sind für den jeweiligen Dienst sichtbar.

## Tests

Mit einer getrennten PostgreSQL-Testdatenbank in `TEST_DATABASE_URL` laufen
die fachlichen Tests über `node --import tsx --test server/intake.test.ts`.
Für den Browsertest zuerst die Web-App bauen und dann mit lokal installiertem
Playwright `node --import tsx --test scripts/intake-browser.mjs` ausführen.
Der Test nutzt separate Browsersitzungen für Praxis und Testperson.
