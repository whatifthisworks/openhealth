# Psychotherapeutische Privatpraxis

**Nur für synthetische Testfälle.** Die Arbeitsblätter und Gebührenvorschläge brauchen eine fachliche Prüfung. Der Austausch ist auf Testdateien und Laborpostfächer begrenzt.

Die [Anleitung für Praxis und Behandlung](psychotherapie-praxis.md) beschreibt die Aufnahme, Terminserien, Zahlungsabgleich und die persönliche Begleitung bis zur Nachsorge.

Der [Monatsabschluss](monatsabschluss-privatpraxis.md) führt durch mehrere Gebührenpositionen je Sitzung, getrennte PKV- und Beihilfezusagen, Erstattungsbescheide und den Rechnungslauf mit Einzelprüfung und Postfachabruf.

## Einrichten

Als Praxisleitung unter **Module** zuerst **Psychotherapie** 1.2.0, **Therapieplanung** 1.0.0 und **Privatabrechnung** 1.2.0 installieren und aktivieren. Dann Privatpraxis (`modules/private-therapy/manifest.json`) 1.2.0 installieren und aktivieren. Bei einer vorhandenen Originalversion 1.0.0 oder 1.1.0 unter **Module** die Aktualisierung bestätigen. Alte Einträge bleiben erhalten. In einer Testakte den Reiter **Privatpraxis** öffnen.

Für den Versicherungsabgleich, die Berichtsübergabe und die optionale GKV-Probe zusätzlich **Kassenfall und TI** 1.0.0 aktivieren. Die übrigen Funktionen kommen ohne diese Erweiterung aus.

Im Modul **Privatpraxis** werden die zwölf Formulare getrennt freigegeben. Unter **Einstellungen → Rollen & Rechte** auch die Rechte der beteiligten Module beachten. Die folgende Übersicht nennt die zusätzlichen Rechte zum Lesen der Akte. Zum Speichern braucht es Schreibzugriff auf die Akte sowie Lese- und Schreibrechte an den betroffenen Formularen.

| Arbeitsschritt | Benötigte Freigaben |
| --- | --- |
| Erstkontakt | Privatfall, Antragsverlauf und Therapiephase |
| Antrag und Zusage | Privatfall lesen, Antragsverlauf und Entscheidung. Für die Zusage zusätzlich Nachweis und Kontingent |
| Terminplanung | Privatfall, Zusage und vollständiger Kontingentverlauf lesbar. Kalender lesen und verwalten, Terminzuordnung schreiben |
| Sitzung und Leistung | Wie Terminplanung, zusätzlich Sitzung, Leistungsvormerkung, Leistungszuordnung und Leistung in der Privatabrechnung |
| Rechnung und Zahlung | Formularrechte der bestehenden Privatabrechnung entsprechend dem Arbeitsschritt |
| Mahnwesen | Abrechnung einsehen und Mahnungen freigeben. Für das PDF zusätzlich Exportrecht |
| Antragsblatt | Privatfall lesen und Exportrecht |
| Praxiswechsel | Praxisleitung mit Rechten für Praxisverwaltung, Kalender, vertrauliche Dokumente, Altrechnungen und alle zu übernehmenden Formulare |
| Verlauf | Behandlungsverlauf und Therapiephase. Fall und vollständigen Kontingentverlauf lesen. Für die jeweiligen Schritte auch PTV, Diagnose, Gutachterbericht, Bericht oder Abschluss freigeben |
| Testbatterien | Testdiagnostik aktivieren. Kontaktfreigabe, Testverlauf und Rohwertbogen lesen und schreiben. Export und praxisweiter Zugang für die Ausgabe |
| Terminkontakt | Wie Terminplanung, zusätzlich Kontaktfreigabe, Export und praxisweiter Zugang. Patienten-App und Terminportal aktivieren |
| Gruppen | Gruppentherapie aktivieren. Platzvergabe, Kalender und persönliche Rückmeldungen freigeben. Für Gebühren zusätzlich Rechte wie bei Sitzung und Leistung |
| Dokumentation | Wie Sitzung und Leistung, optional Handschrift und Skizzen. Für Privatberichte zusätzlich Berichtsprüfung und Bericht freigeben |
| Quartalsabgleich | Prüfstand schreiben, zugehörige Kontingente und je nach Bereich Privatabrechnung oder Kassenformulare lesen |
| Praxissteuerung | Praxisleitung ohne Team- oder Vertretungsbeschränkung. Kalender, Patienten, Akten, Privatfall, Zusage, Leistungszuordnung, Terminzuordnung, vollständigen Kontingentverlauf und Privatabrechnung lesen. Für Budgets zusätzlich Praxisdaten verwalten |
| Berichtsübergabe | Praxisleitung mit Exportrecht, Berichtsübergabe, Versicherungsnachweis und Freigabe. Bericht lesen |

Der allgemeine Formulareditor und der Praxisimport dürfen die verknüpften Formulare nicht direkt anlegen. Beim Import die Verweise in der Zielakte einzeln prüfen.

## Einstieg aus dem Kalender

Im **Kalender** einen gespeicherten Einzeltermin öffnen, Geburtsdatum prüfen und **Zur Privatsitzung** wählen. Der Einstieg setzt die Rechte zur Terminplanung voraus. Änderungen am Termin zuerst speichern und den Termin erneut öffnen. Bei einer zwischenzeitlichen Absage oder Änderung führt **Zurück zum Kalender** zur erneuten Auswahl.

Bei einem freien Termin das passende Kontingent anhand von Träger, Verfahren und Antrag auswählen. **Termin zuordnen → Termin einplanen** reserviert die angegebenen Einheiten nur für diesen Termin. Bei einer bestehenden Zuordnung erscheint direkt der zugehörige Fall. Ab dem Sitzungstag kann die Behandlung mit den nötigen Rechten **Sitzung abschließen** wählen. Die [Probe mit zwei gleichnamigen Personen](roadmap-stand.md#101--vom-kalender-zur-privatsitzung) beschreibt den Ablauf nach einer Absage.

## Eine Testperson durch den Ablauf begleiten

1. **Neuer Privatfall** anlegen. Für die Probe PKV, einen erfundenen Träger, Verhaltenstherapie, fünf Einheiten und eine Wiedervorlage eintragen. Das eröffnet einen Antrag und dokumentiert den Erstkontakt in der Therapieplanung. Unterlagen im Freitext erscheinen auf dem **Antragsblatt (PDF)**. Nur organisatorische Angaben verwenden.
2. **Einreichung erfassen** und die Wiedervorlage aktualisieren. Bei einer Ablehnung den Antragsstand entsprechend dokumentieren. Für die Probe **Zusage übernehmen** wählen, drei bewilligte Einheiten, Beleg, Warnschwelle eins und eine Laufzeit bis mindestens zwei Wochen nach heute angeben. Die Teilbewilligung ergibt drei frei planbare Einheiten.
3. Über **Terminfolge buchen** zwei wöchentliche Termine ab heute mit je einer Einheit buchen. Alternativ über **Termine zuordnen** freie Einzeltermine dieser Akte auswählen. Bei einer Überschneidung, einer veralteten Zuordnung oder zu wenigen Einheiten wird die ganze Auswahl zurückgenommen. Zwei Einheiten sind nun reserviert, eine ist frei. Die Warnung weist auf eine mögliche Fortführung hin.
4. Ab dem Termintag **Sitzung abschließen** wählen. Dauer, Gesprächsform und Sitzungsverlauf erfassen. Gebührenverzeichnis, Ziffer, Menge und Verbrauch prüfen und bestätigen. Der Terminabschluss, die Dokumentation, der Verbrauch und die Leistung werden gemeinsam gespeichert. Eine Einheit ist verbraucht, eine reserviert, eine frei. Eine Absage im Kalender gibt eine Reservierung frei. In der [Therapieplanung](https://docs.openhealth.whatifthis.works/start/practice/) lässt sich auch nur die Zuordnung lösen.
5. Über **Rechnung vorbereiten** die vorgemerkte Leistung in die Privatabrechnung übernehmen. Empfänger, Gebühren und Zahlungsziel prüfen, den Entwurf speichern und anschließend ausstellen. Eine einzelne Leistung kann nur einmal gleichzeitig belegt sein. Der Fall führt zurück zum Entwurf oder zum ausgestellten Beleg. Zahlungen und Stornos dort erfassen.
6. Unter **Mahnwesen** die überfälligen Privatrechnungen der gesamten Akte prüfen. Für eine Teilzahlung wird der Restbetrag neu berechnet. Erst nach Ablauf des Zahlungsziels ist die **Zahlungserinnerung** möglich. Nach Ablauf der jeweils neuen Frist folgen auf Wunsch die **1. Mahnung** und **2. Mahnung**. Die vorgeschlagenen 14 Tage sind änderbar. Jedes Schreiben muss einzeln bestätigt werden. Es entstehen keine Mahngebühren.
7. Bei einer inzwischen erfassten Zahlung, einem Storno oder einem weiteren Schreiben die Ansicht **Aktualisieren** und den Stand neu prüfen. Ein früheres Schreiben bleibt mit dem damaligen Restbetrag, Empfänger und Zahlungsziel als PDF abrufbar. Beim Antragsblatt werden dagegen die aktuellen Stammdaten der Testperson verwendet.

## Praxiswechsel

1. Eine Testperson **Nora Privatprobe**, geboren am 1. Februar 1999, anlegen oder die vorhandene Testakte öffnen. **Praxiswechsel** wählen und die synthetische Wechseldatei (`examples/privatpraxis-wechsel.json`) laden. Für offene Termine die zuständige Person auswählen.
2. **Übernahme prüfen** führt den gesamten Schreibvorgang probeweise aus und rollt ihn zurück. Identität, Schein oder Vertragsbezug, Diagnosen, Rechnungen, Terminbelegung und Rest prüfen. **Prüfbericht speichern** sichert die Zusammenfassung einschließlich fehlender Bereiche und unbekannter Feldnamen.
3. Nach Bestätigung **Fall übernehmen** wählen. Das Beispiel ergibt zehn bewilligte und sechs bereits verbrauchte Einheiten. Das neue Kontingent enthält die vier übrigen Einheiten. In der Privatpraxis zeigt die Übersicht auch den Altverbrauch. Die Vorpraxis behält die historische Sitzungsdokumentation. Ein erschöpftes Kontingent erzeugt keine neue Serie.
4. Die Altrechnung ist als Nachweis mit 82,00 € Rest sichtbar. Sie erzeugt weder einen zweiten Rechnungsbeleg noch eine Mahnung. Enthaltene Dokumente landen im vertraulichen Dokumenteneingang und müssen dort geprüft werden. Der Kalender übernimmt nur offene Termine. Konflikte verhindern die gesamte Übernahme.
5. Bei derselben Ausgangskennung und Quelle in der Zielakte zeigt die erneute Vorschau den bereits übernommenen Fall. Geänderte Fachdaten unter derselben Kennung führen zu einem Konflikt.

Das Eingabeformat (`shared/private-migration.ts`) heißt `openhealth-praxiswechsel/1`. Es erwartet einen synthetischen Einzelfall mit einer Zusage. Geldbeträge stehen in Cent. Dokumente enthalten `filename`, `base64` und `sha256`. Ein Termin enthält `date`, `start`, `end`, `units` und optional `room`. Die Dateiauswahl ist auf 180.000 Byte begrenzt. Die Herkunftsangaben Elefant, psyprax, EPIKUR, RED medical und Archiv- und Wechselschnittstelle setzen auf dasselbe normalisierte Format. Native Herstellerdateien und vollständige KBV-Archive benötigen noch eigene Leser und Referenztests.

## Verlauf und Quartalsabgleich

Unter **Behandlungsphase erfassen** können Sprechstunde, Probatorik, Akutbehandlung und Gutachterverfahren schon beim laufenden Privatantrag dokumentiert werden. Die spätere Kostenzusage behält diesen Verlauf. Ein Phaseneintrag verbraucht keine Einheit. Für einen Gutachtertermin den vorhandenen Gutachterbericht der Testperson verknüpfen.

Nach der Zusage die weiteren Schritte am Kontingent dokumentieren. Eine optionale Frist gehört zur aktuellen Aufgabe. Mit dem nächsten Eintrag bleibt die vorherige Aufgabe im Verlauf sichtbar. Umwandlung und Langzeittherapie ändern die Zusage nicht automatisch. Für eine geänderte Zusage einen Folgeantrag anlegen. Vor Abschluss offene Termine abgleichen. Beim Abschluss werden Bericht und Abschlussbuchung gemeinsam gespeichert. Ein Abbruch braucht eine Begründung.

Für eine weitere offene Serie aus **Psychotherapie** lässt sich bei aktivem Kassenmodul der Kassenablauf wählen. PTV-Arbeitsblätter erscheinen in der [Therapieplanung](https://docs.openhealth.whatifthis.works/start/practice/). Eine Diagnose muss aus der aktuellen Akte stammen und zur Jahresfassung passen. Der Ablauf macht keine Entscheidung über Indikation, Erstattung oder Anspruch.

**Quartalsabgleich** prüft standardmäßig die Privatfälle der geöffneten Akte. Eine fehlende Leistung, ein Entwurf, ein Storno oder ein prüfbedürftiger Nachtrag verhindern das Speichern. Im optionalen GKV-Bereich gilt die vorhandene [Quartalsprobe](https://docs.openhealth.whatifthis.works/start/practice/) mit Versicherungsnachweis, Diagnosen, EBM-Beispielen und ADT-Ausschnitt. Die Ausgabe des gesamten Testquartals bleibt in der Therapieplanung. Bei geänderten Daten neu prüfen und die Korrektur oder Nachmeldung begründen. Die bisherigen Prüfstände bleiben bestehen.

## Testübergabe eines Berichts

1. Im lokalen Testbetrieb mit `SEED_DEMO=true` die Rubrik **Versicherung und Berichtsübergabe** öffnen. Über **Nachweis abgleichen** den FHIR-Testnachweis (`examples/privatpraxis-nachweis.json`) für Nora laden. Personalien, Träger und Laufzeit vergleichen und die Übernahme bestätigen. Es gibt keinen Kartenleserzugriff.
2. **Einwilligung dokumentieren** und den Nachweis eintragen. Im Fall einen Zwischen- oder Abschlussbericht anlegen. Über **Bericht auswählen** den genauen Text und das Ziel prüfen. **Übergabe vormerken** erstellt einen einzelnen Auftrag.
3. Über **Im Labor übergeben** erneut prüfen lassen. Der ePA-Weg erzeugt eine signierte Testdatei mit einer FHIR DocumentReference. Die Datei enthält den Bericht im Klartext oder in Base64-Darstellung und gehört ausschließlich in die Testumgebung. Es erfolgt kein ePA-Upload.
4. KIM verwendet das [Testverzeichnis und die Laborpostfächer](kim.md). Im lokalen Modus landet der Brief im Zielpostfach. Bei zwei gekoppelten Laboren die KIM-Datei getrennt speichern und am zweiten System einlesen. Über die Postfachansicht kann die Empfangsquittung zurückgegeben werden. Nach einem Ausfall den vorgemerkten Auftrag erneut versuchen. Bei neuem Ziel, geändertem Aktenstand, Nachtrag oder gewechseltem Transportmodus die Freigabe neu prüfen.
5. **Zurückziehen** entfernt die Freigabe eines offenen Auftrags. **Freigabe widerrufen** sperrt weitere Ausgaben für diese Akte. Bereits übergebene Kopien bleiben bei der Gegenstelle.

Die signierte Ausgabe enthält einen Testbeleg oder die ePA-Testdatei. Den angezeigten SHA-256-Fingerabdruck getrennt aufbewahren. Der Testschlüssel wechselt bei einem Neustart des Servers. Die Datei lässt sich in einem unabhängigen Prozess ohne Datenbankzugriff prüfen.

```sh
node scripts/private-transfer-verify.mjs Uebergabe.json "$FINGERABDRUCK"
```

Diese Laborprüfung ersetzt weder eine qualifizierte elektronische Signatur noch eine Abnahme an der Telematikinfrastruktur.

## Testbatterien

1. Im offenen Privatfall **Testbatterien und Patientenkontakt → Testbatterie ausgeben** wählen. Die synthetische Batterie (`examples/privatpraxis-batterie.json`) enthält Farbfragen und fiktive Tabellen für zwei Skalenformate. Die Verfahrensnamen kennzeichnen nur die technische Form. Es sind keine Originalfragen, klinischen Normen oder Grenzwerte enthalten.
2. Quelle, Nutzungsrechte, Versionen, Altersgruppe und Einwilligung prüfen. **Zugang erstellen** zeigt den Code einmalig an. Den Testcode getrennt übergeben. Er gehört weder in eine URL noch in eine Patientenakte.
3. In einem zweiten Browser ohne Praxisanmeldung `/patienten-app/` öffnen. Unter **Meine Therapiebegleitung** den Privatpraxis-Code eingeben. Alle Antworten bestätigen und die Batterie zurückgeben. Die Praxis prüft unter **Eingänge prüfen → Rückgabe prüfen** die Einzelwerte, Rohsumme und den Prozentrang vor der gemeinsamen Übernahme.
4. Über **Testbatterie wiederholen** eine neue Einwilligung und Frist zur unveränderten Batterie erfassen. **Testverlauf** gruppiert Ergebnisse anhand der vollständigen Bogen- und Normfassung. Der Vergleich ist rein beschreibend.

Das Format `openhealth-battery/1` akzeptiert ein bis sechs unterschiedliche Skalen mit einer Antwortzeile je Frage. Die Auswahlposition ab null bestimmt die Rohpunkte. Pro Verfahren sind Quelle, Lizenzangabe, Bogen- und Normversion sowie zusammenhängende Altersbänder nötig. Jedes Band enthält eine aufsteigende oder gleichbleibende ganzzahlige Prozentrangfolge von Rohwert null bis zum erreichbaren Maximum und eine Kontrollrechnung. Das Alter bei Rückgabe zählt. Fehlt ein passendes Band, wird die Auswertung abgewiesen. Die Software prüft Struktur und Rechenweg. Die fachliche Eignung und die Nutzungsrechte muss die Praxis unabhängig prüfen.

## Terminkontakt und Gruppen

**Terminkontakt anbieten** gibt ein bis acht Zeitfenster für eine Person frei. Einwilligungsnachweis und Laufzeit ergänzen. Nachrichten, Erinnerungen und Videofreigabe sind einzeln wählbar. Bei der Buchung prüft die Anwendung Kalender und Kontingent erneut. Pro Zugang ist ein Termin gleichzeitig möglich. Eine rechtzeitige Absage gibt seine Einheit wieder frei. Eine nachträgliche Kalenderänderung verlangt Rücksprache mit der Praxis.

Ein Wartewunsch erscheint am Zugang im Privatfall. Die Praxis kann nach Freigabe eines Zeitfensters über die freigegebene Unterhaltung Bescheid geben. Die Person bucht anschließend selbst. Die App zeigt Erinnerungen beim Öffnen ab zwei Tagen vor dem Termin. Es gibt keinen automatischen Versand per SMS, E-Mail oder Push. Der Zugangscode ermöglicht bis zu seinem Ablauf den Zugriff auf genau diese Freigabe. **Zugang sperren** und **Zugang widerrufen** beenden den Zugang. Gebuchte Termine bleiben bestehen. Die Eingänge werden beim Öffnen oder manuellen Aktualisieren abgerufen.

Für einen über das Privatportal gebuchten Termin mit gesonderter Videoeinwilligung gibt es zwei Wege.

- **Manuelle Einladung**. Die genaue HTTPS-Herkunft ohne Pfad als `OPENHEALTH_PRIVATE_VIDEO_ORIGIN` konfigurieren. Gastlink und Prüfnachweis hinterlegen. Das Zurückziehen entfernt die Einladung aus dem Portal. Bereits bekannte Links und laufende Sitzungen beim Anbieter selbst sperren bzw. beenden.
- **MeetOne im Testmandanten**. Die Herkunft hat die Form `https://<testmandant>.meetone.io`. Zusätzlich das Organisations-Token ausschließlich auf dem Server als `OPENHEALTH_MEETONE_API_TOKEN` setzen. Der Testmandant muss einen Warteraum unterstützen und beide Zutrittslinks unter dieser Herkunft ausliefern. Als eingetragene Behandlungsperson die Freigabe und Gültigkeit des Nachweises prüfen. **MeetOne-Raum erstellen** übermittelt nach Bestätigung Terminzeit, Dauer, technische Kennung und Raumeinstellungen an die [Raum-API](https://help.meetone.io/developers/video-api/rooms-endpoints). Die Praxis und der Gast erhalten getrennte Links. **Video beenden**, eine Absage im Patientenzugang oder dessen Widerruf fordert die [Schließung](https://help.meetone.io/developers/video-api/room-lifecycle) an. Bei Ausfall verschwindet der Gastlink lokal. Die Praxis muss den offenen Abbruch erneut versuchen und beim Anbieter kontrollieren. Bei einer Änderung im Praxiskalender oder Ablauf des Codes den Raum explizit schließen.

Die Automatik ist nur gegen eine simulierte Gegenstelle geprüft. Es erfolgt keine automatische Prüfung des Zertifikats. Den Anbieternachweis vor einer externen Erprobung separat klären. Hinweise zur Anbieterprüfung bietet die [KBV](https://www.kbv.de/praxis/digitalisierung/anwendungen/videosprechstunde). Für den lokalen Verbindungs- und Abbruchtest gibt es das [Videolabor](video.md).

Im Modul **Gruppentherapie** einen Zeitpunkt wählen und mit **Raum und Plätze** als Leitung Raum, Ende und ein bis sechs Plätze im Kalender reservieren. Ohne diesen Schritt bleibt die reine Platzvergabe möglich. Es gibt einen Gruppentermin je Startminute. Der Kalender enthält keine Namensliste. Über **Gruppe dokumentieren** Anwesenheit, Notiz, Kontingent und optional eine Gruppenleistung je Privatfall prüfen. Eine ungeeignete Dauer oder geänderte Belegung verwirft den gemeinsamen Schreibvorgang. Jede Akte enthält nur ihre eigene Notiz und die gemeinsamen Angaben.

## Entwurf und Berichtsprüfung

**Sitzung abschließen** öffnet die Dokumentation. Über **Lokales Diktat und Handschrift** eine synthetische WAV-Probe, das Mikrofon oder die Zeichenfläche verwenden. Lokale Erkennung und Gliederung setzen die eingerichteten Modelle voraus. Vorschläge vor der Übernahme prüfen. **Entwurf sichern** speichert Text, Vereinbarungen und Stiftzeichnung verschlüsselt je Person, Konto und Terminzuordnung. Eine geänderte Entwurfsfassung blockiert den Abschluss. Die erfolgreiche Buchung hinterlegt die Zeichnung in der Therapieplanung und leert den persönlichen Entwurf. Die Abrechnung enthält keinen Sitzungstext.

Unter **Behandlungsphase erfassen** einen Zwischenbericht oder Abschluss wählen. Bei leerem Text kann eine Vorlage eingesetzt werden. **Quellenprüfung starten** zeigt die Sitzungen des Kontingents bis zum Berichtsdatum. Die verwendeten Quellen markieren und die Freigabe bestätigen. Ein Nachtrag an einer ausgewählten Sitzung sperrt die Übernahme. Die Freigabe zur Ablage ist vom späteren Versand getrennt.

Die Prüfung speichert die Zeit vom Start bis zur Bestätigung und die Anzahl eingefügter, entfernter und ersetzter Wörter gegenüber dem ersten Berichtsentwurf. Daraus folgt keine medizinische Fehlerquote. Für den Vergleich mit einer manuellen Bearbeitung die [zwanzig synthetischen Fallpaare](session-protocol.md) gesondert beurteilen.

## Praxissteuerung

1. Als Praxisleitung **Praxisübersicht → Praxissteuerung** öffnen. Quartal und früheres Referenzquartal wählen und mit **Vergleichen** übernehmen. Voreingestellt sind das laufende und das vorherige Quartal.
2. **Gesamte Praxis** zeigt die Summen und die Aufteilung nach Behandlungsperson. Eine Person auswählen, um auch Kostenträger und Leistungsziffern auf sie einzugrenzen. Die kleinere Zahl unter jedem Tabellenwert gehört zum Referenzquartal. **Aktualisieren** lädt neue Buchungen.
3. Unter **Budgets bearbeiten** für jede gewünschte Person das Nettohonorarziel des gewählten Quartals in Euro eintragen. Das Leeren eines Felds entfernt das Ziel. Der Fortschritt vergleicht die abgerechneten Nettohonorare der Personen mit Ziel mit deren Budgetsumme. Bei gleichzeitiger Bearbeitung die Auswertung vor dem nächsten Versuch aktualisieren.

Die Auswertung zeigt Summen, Namen der Behandlungspersonen und die erfassten Kostenträger. In das Anbieterfeld nur den Kostenträger eintragen. Für Selbstzahlung erscheint ausschließlich die Zahlungsart. Abrufe und Budgetänderungen werden protokolliert.

### Wie die Werte entstehen

| Kennzahl | Berechnung |
| --- | --- |
| Erwartetes Honorar | Abgerechnete Nettopositionen plus noch abzurechnende Privatleistungen aus dokumentierten Sitzungen des Quartals. Geplante Termine und Sitzungen ohne eindeutige Leistungszuordnung liefern keinen Betrag. |
| Abgerechnet, bezahlt und offen | Bis zum Quartalsende, im laufenden Quartal bis heute, zählen die datierten Rechnungen, Stornos und Zahlungen. Eine spätere Zahlung verändert den früheren Stichtag nicht. Bei gemischten Rechnungen werden Zahlungen anteilig auf Nettopositionen verteilt. Offen ist die Differenz zwischen abgerechnet und bezahlt. |
| Noch abzurechnen | Verknüpfte Leistungen ohne gültige ausgestellte Rechnung einschließlich Entwürfen und nach Storno wieder freien Leistungen. Erstattungen nach Storno separat unter **Praxisübersicht → Kalender → Offene Posten** prüfen. |
| Kostenträger und Ziffern | PKV, Beihilfe und gemeinsame Kostenzusagen werden nach Zahlungsart und erfasstem Anbieter gruppiert. Die Ziffern unterscheiden GOP und GOÄ. Die Positionsmenge kann von Sitzungszahl und verbrauchten Therapieeinheiten abweichen. |
| Zusagen und Berichte | Neue Bewilligungen, Vereinbarungen und geschriebene Berichte zählen im Quartal. Offene Anträge, aktive, abgelaufene oder ausgeschöpfte Kontingente und nutzbare Reste zählen zum Stichtag. Übernommene Serien starten mit dem Restkontingent. Ein offenes, ausgeschöpftes Kontingent ohne aktuellen Abschlussbericht erscheint als fällig. |

Für Sitzungen zählt die Person aus dem abgeglichenen Termin, ersatzweise die Person, die die Sitzung dokumentiert hat. Bei einem Wechsel gehört das Kontingent zum Stichtag einmal zur zuletzt behandelnden Person. Vor der ersten Sitzung zählt die erfassende Person. Geschriebene Berichte zählen bei der Verfasserin oder dem Verfasser. Die Auswertung wird aus den datierten Einträgen neu berechnet. Rückdatierte Einträge können frühere Werte verändern.

### Synthetisches Referenzquartal

Die Rechenprobe (`server/modules/private-figures.test.ts`) verwendet zwei Behandlungspersonen. Ein PKV-Fall wechselt zum Jahresbeginn von A zu B. Eine Selbstzahlungsleistung wird im März storniert und ist wieder abrechenbar. Für den gemeinsamen PKV- und Beihilfefall sind von 125,00 € bis Ende März 50,00 € bezahlt.

| Erwartete Werte | Q4 2025 | Q1 2026 |
| --- | ---: | ---: |
| Sitzungen / Einheiten / Ziffernmenge | 2 / 3 / 3 | 3 / 3 / 4 |
| Erwartetes Nettohonorar | 170,55 € | 295,55 € |
| Abgerechnet / noch abzurechnen | 100,55 € / 70,00 € | 225,55 € / 70,00 € |
| Bezahlt / offen | 40,00 € / 60,55 € | 150,55 € / 75,00 € |
| Zusagen / Vereinbarungen | 1 / 1 | 1 / 1 |
| Nutzbare Reste / fällige Abschlussberichte | 1 / 1 | 2 / 1 |

Das erwartete Nettohonorar steigt um 125,00 €. Im ersten Quartal 2026 sind für A 125,00 € abgerechnet. Bei einem Ziel von 200,00 € fehlen 75,00 €. B hat kein Ziel und fließt deshalb nur in die Praxisumsätze ein.

## Varianten und Grenzen

- **Selbstzahlung** nutzt ein Vereinbarungsblatt. Über **Vereinbarung bestätigen** die vereinbarten Einheiten übernehmen. Der gemeinsame Antragsverlauf protokolliert dafür die Vorlage und Bestätigung der Vereinbarung mit einem Vermerk. Es erfolgt keine Einreichung bei einer Versicherung.
- **PKV und Beihilfe** erfasst den gemeinsamen Fall. Unter **Finanzen** lassen sich befristete Kostenanteile (`shared/therapy-work.ts`) zu einem Kontingent erfassen. Die Praxissteuerung zeigt den Fall weiterhin gemeinsam. Die Akte berechnet Nettoanteile für verknüpfte Leistungen nach Leistungsdatum. Die Prüfung einzelner Erstattungsgrenzen und der Vergleich mit den Erstattungsbescheiden sind für [Paket 12](roadmap-privatpraxis.md#12--pkv-beihilfe-und-erstattungsbescheide) geplant.
- **Zahlungsabgleich** prüft im Labor eine CSV für die geöffnete Akte oder über den Rechnungsausgang für mehrere Akten. Dort stehen auch die [lokalen Testexporte für DATEV und PAD](psychotherapie-praxis.md#2-honorar-rechnung-und-zahlung) bereit. Ein erfolgreicher Import bei einer Verrechnungsstelle oder Steuerkanzlei ist noch offen. Die [Pakete 14 und 15](roadmap-privatpraxis.md#pakete-14-bis-20) beschreiben die Prüfungen.
- **Folgeantrag** legt eine Fortführung oder Umwandlung mit Verweis auf die Vorserie an. Die alte Serie und ihre Restmenge bleiben erhalten. Im [Antragsverlauf](psychotherapie.md) lassen sich Bearbeitungsstände, Berichte und Abschlüsse einsehen.
- Die Laufzeit wird im Ablauf der Privatpraxis bei Planung und Abschluss geprüft. Für außerhalb dieses Ablaufs angelegte Serien, verschobene Termine und nachträgliche Kontingentänderungen die Zuordnung selbst abgleichen.
- Bei fachlich unpassender Gebührenziffer den gemeinsamen Abschluss abbrechen und die Sitzung über die Therapieplanung getrennt dokumentieren. Der Gebührenkatalog ist eine Auswahl für das Labor.
- Der [Vergleich mit anderer Praxissoftware](roadmap-privatpraxis.md#vergleich-nach-paket-10) und die [nächsten Entwicklungspakete](roadmap-privatpraxis.md#pakete-11-bis-13) beschreiben die offenen Aufgaben und Abnahmekriterien.

## Automatisierte Proben

Mit einer getrennten PostgreSQL-Testdatenbank in `TEST_DATABASE_URL` laufen die Serverproben (`server/modules/private-therapy.test.ts`) und das Referenzquartal über `node --import tsx --test server/modules/private-*.test.ts`. Die Browserprobe (`scripts/private-therapy-browser.mjs`) benötigt zusätzlich den gebauten Webclient, Playwright und Chromium. Sie startet über `node --import tsx --test scripts/private-therapy-browser.mjs` und legt Bildschirmfotos unter `output/playwright` ab.
