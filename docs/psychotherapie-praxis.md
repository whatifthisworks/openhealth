# Psychotherapie im Praxisalltag

Für synthetische Testfälle in OpenHealth. Die Anleitung zur [Privatpraxis](privatpraxis.md) beschreibt die Modulaktivierung. Die Oberfläche zeigt die neuen Aktionen in der Patientenakte unter **Privatpraxis → Praxis und Behandlung**. Die Praxisleitung erreicht Stapelimport und Kapazitätsplanung zusätzlich über **Praxisübersicht → Praxissteuerung**.

Die zusätzliche Fallchronik liegt verschlüsselt in `extension_records` mit dem Merkmal `therapy-work`. Die Datenbankmigration ergänzt die erlaubten Merkmale. Die Berechtigungen der bestehenden Module gelten weiterhin. Die Praxis muss insbesondere die Lese- und Schreibrechte für Behandlungsverlauf und die betroffenen Fachformulare prüfen. Die Serverprüfung steht in therapy-actions.ts. Ältere Module aktualisieren, bevor die neuen Abläufe genutzt werden.

## 1. Von der Aufnahme bis zur Nachsorge

1. Im Modul [Patientenaufnahme](patientenaufnahme.md) die psychotherapeutische Vorlage verwenden. Nach Eingang den Bogen prüfen und die gewünschte Akte auswählen.
2. **Fall mit Antrag und Behandlungsplan eröffnen** wählen. Kostenträger, Methode, beantragte Einheiten und den Vorschlag aus der ersten Antwort prüfen. Erfolgskriterium und Vorgehen ergänzen. Für privat Versicherte entsteht ein Privatfall, für GKV ein vorbereiteter Antrag im Modul Psychotherapie.
3. Im Antrag die Einreichung und die Zusage dokumentieren. Mit dem Kontingent werden die zuvor gebuchten Termine in zeitlicher Reihenfolge reserviert, sofern die benötigten Kalender- und Formularrechte vorliegen. Bereits gelöste Zuordnungen bleiben gelöst. Überzählige Termine und Termine außerhalb der Laufzeit bleiben unzugeordnet. Erst der Sitzungsabschluss verbraucht eine Einheit.
4. Über den Fortschritt offene Schritte prüfen. Bei knappen Einheiten einen Folgeantrag mit Vorserie beginnen. Im Abschlussdialog lässt sich aus Datumsbereich und Sitzungszahl eine Gliederung erzeugen. Einen Nachsorgetermin unter **Terminplanung** buchen.

## 2. Honorar, Rechnung und Zahlung

**Finanzen** führt mehrere Zusagen mit Nachweis, Laufzeit, Einheiten und Prozentanteil je Kontingent. Überschneidungen über 100 Prozent werden abgewiesen. Die angezeigten Nettoanteile beziehen sich auf verknüpfte Leistungen und deren Datum. Ob der Träger einzelne Einheiten erstattet, bleibt zu prüfen.

Für individuelle Preise die Fundstelle der unterschriebenen Vereinbarung erfassen. Für ein Ausfallhonorar zusätzlich den Ausfallnachweis angeben. Eigene Ziffern und Analogbezüge dienen als Vorlagen der jeweiligen Akte. Die fachliche Prüfung der Gebührenpositionen erfolgt im Rechnungseditor. Der Monatsentwurf fasst bis zu 50 freie Leistungen einer Akte zusammen. Für Korrekturen die vorhandene Storno-, Erstattungs- und Neuausstellungsfunktion verwenden. Ein Ratenplan verteilt Centreste auf die ersten Raten. Die explizite Mahnsperre endet einschließlich des angegebenen Tages.

Unter **Rechnungen → Monatslauf** lassen sich die geprüften Leistungen mehrerer Akten auswählen und als Entwürfe speichern. Die Ausstellung und die Freigabe für ein persönliches Postfach sind getrennte Schritte. Der Lauf prüft Empfänger, Gebühren und Bearbeitungsstand pro Fall erneut. Bei einem Abbruch bleiben bereits gespeicherte Fälle erhalten.

Unter **Rechnungen → Bankabgleich über mehrere Akten** kann die Praxisleitung eine UTF-8-Datei mit bis zu 250 Eingängen und Semikolon als Trennzeichen prüfen. Die Vorschau zeigt Rechnung, Empfänger, Betrag und Konflikte. Erst der zweite Schritt bucht die geprüften Eingänge gemeinsam. Ungeklärte Beträge, bereits verwendete Buchungs-IDs oder eine zwischenzeitliche Änderung der betreffenden Buchungen verhindern die Übernahme des Stapels. Der Einzelabgleich in der Akte bleibt verfügbar.

```csv
Datum;Rechnungsnummer;Betrag;Buchungs-ID
2026-01-15;RE-2026-000001;75,00;TEST-001
```

Für die Praxisleitung mit Exportrecht stehen im Rechnungsausgang zwei lokale Testformate zur Verfügung. Die einzelne Akte bietet weiterhin die Zuordnungs-CSV.

- **DATEV · Buchungsstapel** erzeugt für den gewählten Kalendermonat [EXTF 700, Formatversion 13](https://developer.datev.de/de/file-formats/details/datev-format) mit 125 Datenspalten, Windows-1252 und vierstelligen Sachkonten. Sammeldebitor und Gegenkonten vorgeben. Die Ausgabe enthält Rechnungen, Stornos, Zahlungen und Korrekturen ohne Namen. Das Profil unterstützt ein Kalenderwirtschaftsjahr und steuerfreie Rechnungen. Bei anderen Steuersätzen bricht es ab.
- **PAD · Privatrechnungen** erzeugt eine lokale DAT-Datei mit 128-Byte-Sätzen in CP850 gemäß der [PAD-Beschreibung der PVS](https://www.pvs.de/fileadmin/Downloads/PAD/PAD-Schnittstellenbeschreibung.pdf). Unterstützt werden offene, ungebuchte ambulante Privatrechnungen mit regulären bewerteten GOÄ- oder GOP-Positionen ohne Sachkosten. Straße und PLZ mit Ort auf getrennten Zeilen oder durch Komma trennen. Bei abweichendem Empfänger Nachname und Vorname durch Komma trennen. Die letzten sechs Ziffern bilden die PAD-Rechnungsnummer. Vor Übergabe prüfen. Teilzahlungen, Analogziffern, Begründungen und unpassende Adressen stoppen den Export.

Es erfolgt keine Übertragung an Verrechnungsstellen oder Steuerkanzleien. Die Kompatibilität mit deren konkreter Software ist offen. Die Praxis kann einzelne Rechnungen ausdrücklich in ein persönliches Postfach stellen. Ein Storno entfernt sie aus der aktiven Ansicht.

## 3. Zwölf-Wochen-Ausblick

Die Kapazität ergibt sich aus Öffnungszeiten, bundesweiten Feiertagen und eingetragenen Abwesenheiten. Die Wochen laufen ab heute. Freie Plätze sind verfügbare Minuten geteilt durch die angenommene Dauer. Sie können auf mehrere Lücken verteilt sein. Die Simulation nutzt Dauer, Erlös, Arbeitszeitgrenze und Ziel der jeweiligen Ansicht. Für den Quartalsvergleich mit verknüpften Leistungen und festen Budgets die bestehende Praxissteuerung verwenden.

Für Zahlungen und offene Beträge zählen zuerst die ausdrücklich auf der Rechnung verteilten Anteile. Der Rest folgt den Leistungspositionen und den verknüpften Behandlungsterminen. Die Berechnung verteilt Rundungsdifferenzen centgenau. Restkontingente zählen zur Behandlungsperson, wenn die verknüpften Leistungen genau einer Person zugeordnet sind. Beträge und Stunden ohne eindeutigen Bezug erscheinen separat in der Gesamtansicht. Die Wartezeit umfasst die derzeit wartenden Therapieanfragen. Offene vergangene Termine sind Hinweise zur Prüfung der Dokumentation.

## 4. Terminplanung

**Dauerplatz** erzeugt bis zu 52 Termine. Feiertage und Abwesenheiten verschieben die Folge um ganze Wochen. Regionale Schließtage als Abwesenheit oder als ISO-Datum unter **Auslassen** eintragen. Das Angebot **Freie Ersatztermine suchen** prüft die gewählte Kombination aus Raum, Uhrzeit und Behandlungsperson. Die gesamte Serie wird beim Buchen erneut geprüft. Bei Konflikten bleibt die Serie unverändert.

Unter **Serie ab Stichtag ändern** die betroffenen offenen Termine auswählen und den neuen Beginn angeben. Bei einer Verschiebung bleibt die Zuordnung an der Termin-ID. Die Absage gibt reservierte Einheiten wieder frei. **Nachrücken freigeben** in der Patientenaufnahme wählt für einen Einzelplatz die erste passende Anfrage mit aktuellem Interesse und Versandfreigabe. Die Person muss das Angebot annehmen.

## 5. Patienten-App

Im Privatfall einen Terminkontakt ausstellen. Die zusätzliche persönliche Freigabe erlaubt den Zugriff auf künftige Termine des Kontingents, Umbuchung auf angebotene Alternativen, Tagebuch und ein widerrufbares Kalenderabo. Die Praxis kann Buchungs- und Absagefristen in Stunden setzen. Der Kalender enthält Belegtzeiten. Den geheimen Link wie einen Zugangscode schützen. Ein neuer Link ersetzt den alten.

Unter **Patienten-App** den konkreten Kontakt auswählen. Übungen, Einwilligungstexte, Nachsorge, Dokumente, Rechnungen und Fragebögen lassen sich einzeln freigeben und zurückziehen. Version und Antworten bleiben getrennt nachvollziehbar. PDF, PNG, JPEG oder MP3 mit ID3-Kopf sind bis 120 KB vorgesehen. Die Freitextantwort ersetzt keine geprüfte Unterschrift. Die Freigabe gilt höchstens 365 Tage. Bei Änderungen der Stammdaten oder nach einer Wiederherstellung ist eine erneute Freigabe erforderlich.

- E-Mail und SMS verwenden die Versandkonfiguration der Patientenaufnahme. Für Erinnerungen muss ein bestätigter Versandweg der übernommenen Aufnahme existieren. Stunden und Einwilligungsnachweis pro Akte festlegen. Null Stunden stellen zukünftige Erinnerungen ab. Änderungen und Absagen aktualisieren die Warteschlange.
- Web Push ist standardmäßig aus. Für den Server sind ein privater P-256-Schlüssel als JWK in `OPENHEALTH_PUSH_JWK` und eine Kontaktadresse in `OPENHEALTH_PUSH_CONTACT` vorgesehen. Die Browserfreigabe erfolgt gesondert. Bei Terminen am selben oder nächsten Tag, neuen Praxisnachrichten und veröffentlichten Materialien erhält der Browserdienst einen leeren Push. Der lokale Service Worker zeigt einen neutralen Hinweis an. Bei Zeitüberschreitungen, Überlastung und vorübergehenden Serverfehlern wiederholt der Dienst den Versuch nach mindestens einer, fünf und 25 Minuten. Vor jedem Versuch prüft er die Freigabe erneut. Nach endgültiger Ablehnung oder ausgeschöpften Versuchen die Anmeldung erneuern. In den automatisierten Tests wird kein Push-Anbieter kontaktiert.

## 6. Praxiswechsel

Der Stapelimport verarbeitet bis zu 100 synthetische Fälle pro Vorschau innerhalb der Größenbegrenzung des API-Aufrufs. JSON akzeptiert eine einzelne Datei im Format `openhealth-praxiswechsel/1` oder ein Array. Bei CSV, TSV, XML und XLSX die Herkunft auswählen. Unter **Spalten zuordnen und Profil speichern** die vorgeschlagenen Zielfelder prüfen. Die Zuordnung kann getrennt je Quelle als JSON ohne Falldaten gespeichert und für Tabellen mit denselben Überschriften wieder geladen werden. Die Spaltenreihenfolge darf sich ändern.

Auch deutsche Datumsangaben wie `12.07.1978` und die Verfahrenskürzel VT, TP, AP und ST werden erkannt. Für jede Zeile bleibt die ausdrückliche Kennzeichnung als Testfall erforderlich. Die Profile für Elefant, psyprax, EPIKUR und RED medical verarbeiten offene Tabellen. Geschlossene Herstellersicherungen werden nicht geöffnet.

```csv
synthetic;external;firstName;lastName;birthDate;payer;provider;reference;method;date;approved;used
true;TEST-001;Robin;Migrationstest;1978-07-12;PKV;Testkasse;TEST-V1;Verhaltenstherapie;2026-01-05;12;2
```

Für XLSX das erste Tabellenblatt ohne Formeln mit ISO-Daten als Text verwenden. XML erwartet je Akte ein Element `fall`, `patient`, `datensatz` oder `row` mit den Spaltennamen als Kindelementen. Die optionalen Spalten `history`, `invoices`, `diagnoses`, `documents` und `appointments` enthalten JSON-Arrays nach Importschema (`shared/private-migration.ts`). Historische Sitzungen werden im Archiv sichtbar und verbrauchen keine weiteren Einheiten. Die ursprüngliche Zeit einer Anlage kann als `originalAt` mit Zeitzone mitgegeben werden. Altbelege dokumentieren offene Salden getrennt von laufenden Rechnungen.

Der Probelauf führt die Änderungen in einer zurückgerollten Transaktion aus. Bei Dubletten oder Konflikten bleibt der gesamte Stapel unverändert. Verlustbericht herunterladen und prüfen. Erst die zweite Aktion übernimmt den geprüften Stapel. Eine nachträgliche Massenlöschung bestätigter Importe ist nicht vorgesehen.

## 7. Kinder und Jugendliche

Bezugspersonen, Vertretungsrecht und Auskunftsgrenzen getrennt erfassen. Für einen eigenen Portalzugang ist eine dokumentierte und gültige Einwilligung erforderlich. Im Terminkontakt die Bezugsperson auswählen und nur die vorgesehenen Materialien oder Fragen freigeben. Diese Kontakte sehen weder die Terminserie noch das persönliche Tagebuch. Eine neue Einwilligung belebt einen widerrufenen Zugang nicht wieder. Für Bezugspersonengespräche gibt es ein separates Stundenkonto. Entwicklungsanamnese und Übergabeplanung stehen im selben Bereich zur Verfügung.

## 8. Lokaler Assistent

Bis zu zwölf freigegebene Sitzungen wählen und Aufgabe, Frage oder Stil ergänzen. Die Aktion verwendet den lokalen Ollama-Dienst der bestehenden KI-Konfiguration. Der Server prüft die Fallzugehörigkeit und zeigt bei Textaufgaben nur Passagen mit einem in der Quelle vorkommenden Zitat. Die Belege werden direkt aus den markierten Quellen entnommen. Die Suche verwendet die Frage ausschließlich als Suchanfrage und verwirft Treffer ohne gemeinsame Suchbegriffe. Dadurch können Synonyme fehlen. Beim Vergleich werden gemeinsame Themen der ersten und letzten Sitzung bevorzugt. Organisatorische Aufgaben und Suchtreffer erscheinen im Originalwortlaut. Kurze Zusammenfassungen fallen bei abweichenden Ziffern oder veränderter Verneinung auf den Beleg zurück. Für eine wörtliche Suche die gewünschten Begriffe in Anführungszeichen setzen. Ohne passenden Beleg bleibt die Liste leer. Bei mehreren Sitzungen sortiert der Assistent nach Datum. Für Verlauf, Gutachterentwurf und Supervision wählt das Modell pro berücksichtigter Quelle einen Beleg. Bei langen Texten sieht es eine Vorauswahl aus verschiedenen Abschnitten jeder Sitzung. Die Vorschau weist auf eine gekürzte Auswahl hin.

Der Aufgabenfilter erkennt einfache deutschsprachige Erledigungsvermerke und neu datierte, ansonsten gleich formulierte Aufgaben. Gleichartige Aufgaben, umformulierte Fristen oder indirekte Angaben können zu Auslassungen und falschen Zuordnungen führen. Bitte immer mit der Akte abgleichen. Die Regeln ersetzen keine inhaltliche Prüfung. Namen und Kontaktdaten werden für Supervisionsentwürfe nach einfachen Regeln maskiert. Indirekte Identifikatoren manuell prüfen. Fremdbefunde erfordern ein lokales Bildmodell und ein JPEG oder PNG bis 120 KB. Der Entwurf bleibt in der Vorschau.

Für **Gutachterberichte** verwendet der Assistent standardmäßig das lokale Modell `qwen3.5:9b`. [Einrichtung und Modellvergleich](psychotherapie-modellvergleich.md#einrichtung) beschreiben die Vorbereitung und die separate Einstellung `OLLAMA_THERAPY_REPORT_MODEL`. Die Entwürfe fassen die ausgewählten Angaben thematisch zusammen. Vor der Übernahme jeden Satz mit der Quelle abgleichen, insbesondere wer etwas getan hat, zu welchem Zeitpunkt und ob es sich um eine Befürchtung oder ein Ereignis handelt.

## 9. Verlauf und Nachsorge

Ziel und Bewertungsabstand festlegen. Die Ansicht zeigt die nächste Bewertung, Messwerte, Testwerte, Tagebucheinträge und Rückmeldungen auf gemeinsamer Zeitachse mit eigener Skala je Reihe. Wiederholte Fragen können ab einem Datum oder nach dokumentiertem Abschluss erscheinen. Das Portal zeigt die jeweils letzte fällige Fassung während der Freigabe. Bei der Rückfallprophylaxe Warnzeichen, vereinbarte Schritte und Nachsorgedatum festhalten.

## 10. Team und Supervision

Die Praxisleitung vergibt Zuordnungen und Vertretungszeiten über die vorhandenen eingeschränkten Konten. Eine Übergabenotiz erweitert keine Rechte. Für den Nachweis einen Supervisionstermin mit Pseudonym anlegen und die geleisteten Minuten einreichen. Nur die zugeordnete andere Person kann den Nachweis freigeben oder zurückgeben. Die Stundenübersicht zählt freigegebene Nachweise. Für die Verteilung je Rechnung die Nettoanteile und Raumkosten erfassen. Die Zuordnung ersetzt keine Finanzbuchhaltung.

## Tests

Die Serverproben (`server/modules/therapy-work.test.ts`), Aufnahmeproben (`server/intake.test.ts`) und Browserprobe (`scripts/therapy-work-browser.mjs`) verwenden ausschließlich synthetische Testdaten und ein separates PostgreSQL-Schema. Die Browserprobe setzt einen gebauten Webclient und Playwright voraus. Die automatischen Serverproben verwenden kontrollierte Testgegenstellen. Die Push-Probe prüft zusätzlich die VAPID-Signatur und das Verhalten bei Überlastung.

### Reproduzierbarer Modelltest

Für die lokale Modellprobe (`scripts/therapy-assistant-local.mjs`) wird eine eigene Testdatenbank in `TEST_DATABASE_URL` und ein laufender lokaler Ollama-Dienst mit bereits installierten Modellen benötigt. Das Skript lädt keine Modelle nach. Es erzeugt zwei synthetische Sitzungen und einen Testscan und prüft neun Aufgaben über den echten Serverendpunkt.

```sh
OLLAMA_URL=http://127.0.0.1:11434 \
OLLAMA_MODEL=qwen2.5:1.5b \
OLLAMA_THERAPY_REPORT_MODEL=qwen2.5:1.5b \
OLLAMA_VISION_MODEL=qwen3-vl:2b-instruct \
node --import tsx --test scripts/therapy-assistant-local.mjs
```

Die Probe oben setzt das frühere Berichtsmodell ausdrücklich. Alternativ für alle drei Einstellungen `qwen3-vl:2b-instruct` setzen. Beide Kombinationen bestanden je neun Prüffälle. Mit `qwen3-vl:2b` war die Ausgabe im Test häufig vor der eigentlichen Antwort abgeschnitten. Die spezifische Modellvariante ist wichtig. Die kleine Stichprobe prüft die technische Funktion und einzelne erwartete Angaben. Sie misst keine klinische Güte oder allgemeine Erkennungsrate.

Der [Modelltest mit öffentlichen synthetischen Fällen](psychotherapie-ki-test.md) ergänzt diese Probe um fünfteilige Verläufe und längere Befunde. Er beschreibt die Herkunft der Daten, die Prüfkriterien und die gemessenen Grenzen.
