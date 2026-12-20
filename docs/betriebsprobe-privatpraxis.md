# Betriebsprobe einer psychotherapeutischen Privatpraxis

[Paket 20 der Fachroadmap](roadmap-privatpraxis.md#pakete-14-bis-20) prüft einen abgeschlossenen Leistungsmonat. Der Lauf legt ausschließlich synthetische Fälle an. Rechnungsdatum und Zahlungen fallen auf den tatsächlichen Prüftag. Die Probe dauert keine vier Wochen. Für eine Betriebsfreigabe bleibt eine beobachtete Erprobung am Zielstandort erforderlich.

## Probe wiederholen

Im Projektverzeichnis mit installierten Projektabhängigkeiten als normales Benutzerkonto ausführen. Erforderlich sind Node.js, Python 3 und die PostgreSQL-Werkzeuge `initdb`, `pg_ctl`, `pg_dump` und `pg_restore` im Suchpfad. Die Probe nutzt zwei temporäre PostgreSQL-Instanzen über private Unix-Sockets. Sie benötigt weder einen laufenden Praxisserver noch eine produktive Datenbank oder ein Anbieterkonto.

```sh
npm run test:private-recovery
```

Der Befehl gibt den Pfad zu `output/privatpraxis-20-…/pruefprotokoll.json` aus. Jeder Lauf erhält ein eigenes Verzeichnis. Das Protokoll enthält Versionen, Zeitraum, Prüfschritte, Mengen, Centbeträge, Abweichungen und die Entscheidung für den Laborlauf. Die Zuordnung zu Personen, Aktenkopien und das Ausstiegsarchiv verbleiben im temporären Arbeitsbereich. Die Probe räumt ihn nach dem Abgleich auf.

**Annahme** erfordert einen erfolgreichen Testprozess, den Status „Laborprobe bestanden“, die vollständige Schrittfolge und eine leere Abweichungsliste. Bei einem Fehler den betroffenen Schritt und die Testausgabe prüfen. Nach Korrektur neu starten und beide Protokolle aufbewahren. Ein abgebrochener Lauf, ein fehlendes Protokoll oder ein ungeprüfter Stand bleibt gesperrt. `productionApproved` bleibt in jedem Laborprotokoll `false`.

## Ausgangsliste für den Monatsabschluss

Die Termine verteilen sich vom Monatsanfang bis zum letzten Kalendertag des Vormonats. Der feste Kontrollbetrag beträgt im Testkatalog 100,55 € je 50-Minuten-Sitzung mit GOP 870. Alle Beträge beziehen sich auf Praxisforderungen. Für den Musterfall sind keine Erstattungen angesetzt.

| Fall | Leistungstage | Zusage oder Vereinbarung | Verbrauch | Rest | Rechnung | Bezahlt | Offen |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| PKV | 2., 9., 16., 23. | 6 | 4 | 2 | 402,20 € | 402,20 € | 0,00 € |
| Beihilfe | 4., 11., 25. | 5 | 3 | 2 | 301,65 € | 100,00 € | 201,65 € |
| Selbstzahlung | 7. und Monatsletzter | 4 | 2 | 2 | 201,10 € | 0,00 € | 201,10 € |
| **Summe** | | **15** | **9** | **6** | **904,95 €** | **502,20 €** | **402,75 €** |

Der Empfang erhält drei Aufgaben zur Prüfung der Unterlagen. PKV und Beihilfe sind erledigt. Die Aufgabe der Selbstzahlerakte bleibt bewusst offen. Ein freigegebenes Originaldokument gehört ausschließlich zur PKV-Akte.

## Durchführung mit getrennten Konten

1. **Praxisleitung und Empfang** richten die Rollen und die Aufnahmeregel ein. Der Empfang erfasst die drei Personen, bucht die Termine und hakt zwei Aufgaben ab. Der Empfang darf das Zahlungsjournal nicht öffnen.
2. **Behandlung** erfasst die beiden Anträge und die Vereinbarung, bestätigt die Zusagen, ordnet alle Termine zu und dokumentiert die Einzelsitzungen. Die allgemeine Akte erhält keine Kopie des vertraulichen Verlaufs.
3. **IT und Praxisleitung** prüfen nach der Sitzung am 11. den Wechsel des Moduls Privatpraxis. Als Ausgangsstand dient das mitgelieferte Manifest 1.1.0 in der isolierten Testdatenbank. Nur die Praxisleitung bestätigt den Wechsel auf 1.2.0. Fehlende Bestätigung, erneutes Update und doppelter Sitzungsabschluss müssen scheitern. Alle bisherigen Eintragskennungen bleiben erhalten.
4. **Abrechnung** prüft und bestätigt drei getrennte Rechnungen im [Monatslauf](roadmap-privatpraxis.md#13--monatlicher-rechnungslauf-mit-einzelprüfung-und-zustellung). Die Vorschau enthält keine Sitzungsnotizen. Eine erneute Freigabe mit dem alten Stand muss scheitern. Nach Voll- und Teilzahlung entzieht die Leitung der Rolle das Recht zur Zahlungsbuchung. Die alte Anmeldung verfällt. Eine neue Anmeldung darf die Salden lesen und keine Zahlung buchen.
5. **Vertretung** erhält befristet nur die PKV-Akte. Nach Widerruf sind die laufende Sitzung und der Zugriff mit einer neuen Anmeldung gesperrt. Die Praxisleitung widerruft außerdem einen persönlichen App-Zugang und belässt einen zweiten für die Wiederanlaufprobe aktiv.
6. **IT** sichert den Testbestand und spielt ihn in der zweiten, leeren Instanz ein. Die Wiederanlaufroutine prüft die Ereigniskette, beendet alte Sitzungen und sperrt zusätzlich das Konto einer ausgeschiedenen Aushilfe. Die IT darf keine Patientenliste abrufen. Der zweite App-Zugang gilt nach der Wiederherstellung als abgelaufen. Auch sein zuvor funktionierender Kalenderlink darf keine Termine mehr liefern. Vor erneuter Nutzung ist eine neue Freigabe erforderlich.
7. **Praxisleitung und Abrechnung** vergleichen je Akte Belegnummer, Inhalt und Prüfsumme der Rechnung, Zahlungsbuchungen, Restbetrag, Aufgaben, Zuordnungen, Kontingent, Freigaben, Rollen und Berechtigungen. Die beabsichtigten Sperren beim Wiederanlauf werden gesondert geprüft. Eine identische Gesamtsumme reicht nicht aus.

## Unabhängige Kontrolle

Die Monatsprobe (`scripts/private-month.mjs`) erzeugt aus dem wiederhergestellten Stand drei vollständige [Aktenkopien](aktenkopie.md) und einen Praxisausstieg. Der Python-Prüfer (`scripts/check-private-month.py`) arbeitet ohne Datenbankzugang oder Anwendungscode. Er verwendet den [Offline-Leser](../scripts/exit_reader.py) für das Ausstiegsformat und prüft selbständig die Aktenarchive, lesbaren Verläufe, Zuordnungen und Kontrollbeträge. Er vergleicht auch das freigegebene Original mit der Prüfsumme vor dem Upload. Push-Endpunkte, Kalenderzugänge und Einladungsgeheimnisse dürfen im Ausstieg nicht vorkommen.

Drei Gegenproben müssen scheitern. Sie verwenden einen falschen Archivfingerabdruck, eine abweichende Rechnungsnummer und zwei vertauschte Aktenkopien mit jeweils gültigen Prüfsummen. Eine Freigabe durch eine unabhängige Person bleibt ein eigener Schritt.

## Zuständigkeiten am Standort

| Aufgabe | Federführung | Kontrolle und Vorgehen |
| --- | --- | --- |
| Katalog und Module | Abrechnung | Vor einem Wechsel Versionsstand, Quelle und Kontrollfälle vergleichen. Behandlung prüft die fachliche Zuordnung. Praxisleitung bestätigt die Änderung. IT hält Sicherung und Rückweg bereit. |
| Support | Empfang | Zeitpunkt, Version, betroffenen Arbeitsschritt und reproduzierbares Beispiel mit erfundenen Daten erfassen. Abrechnungsfragen an die Abrechnung, technische Fehler an die IT geben. |
| Störung oder Zugriff trotz Widerruf | IT | Betroffenen Zugang oder Ablauf stoppen, Spuren sichern und Praxisleitung einbeziehen. Die Leitung entscheidet über Ersatzbetrieb und Wiederaufnahme. Bei möglichem Datenschutzvorfall die zuständige Ansprechperson einbinden. |
| Wiederanlauf | IT und Praxisleitung | [Wiederanlaufplan](wiederanlauf.md) anwenden, aktuelle Sperrliste gegen die Sicherung prüfen, Aufgaben und Salden mit der Abrechnung abgleichen. Praxisleitung dokumentiert die Entscheidung. |

Vor der Standortprobe Namen, Stellvertretungen, Erreichbarkeit, vereinbarte Reaktionszeiten, Aufbewahrungsort der Sicherung und Zuständigkeit für den Notbetrieb ergänzen. Im [Prüfprotokoll](roadmap-stand.md#betriebsprobe-der-privatpraxis) die geprüften Versionen, Abweichungen, Verantwortlichen und Entscheidung festhalten.

**Grenzen** · Die lokale Probe verwendet Testidentitäten, einen temporären Datenschlüssel und ein Modulupdate. Ein vollständiger Versionswechsel der Installation, eine verschlüsselte externe Sicherung mit Schlüsselrückgabe, Keycloak, echte Geräte, Anbieterzustellung und der Ausfall des Praxisnetzes sind am Standort zu prüfen. Aus den Paketen 15, 17, 18 und 19 offene Fremdprüfungen bleiben offen. Die optionale Schreibassistenz ist nicht Teil dieses Durchlaufs.
