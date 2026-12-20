# Roadmap für psychotherapeutische Praxen

**Stand 20. Dezember 2026** · Ergänzung zur [Roadmap](../ROADMAP.md#was-nach-100-vorrang-hat) und zu den [Zielen 11 bis 15](roadmap-10-20.md). Die Reihenfolge beschreibt den Nutzen für eine Privatpraxis. Externe Prüfwege für Kassenpraxen können parallel beginnen. Die bisherige Freigabeplanung für Physiotherapie bleibt eigenständig.

**Laborstand nach Paket 23** · Auf [Leistungsprüfung, Kostenzusagen und Rechnungslauf](#pakete-11-bis-13) folgen [Zahlungsabgleich, Mahnlauf, Übergaben und Vertragsakte](privatpraxis-14-16.md). Die Übergaben und der [Praxiswechsel mit Stichtag](https://docs.openhealth.whatifthis.works/start/migration/) wurden lokal mit synthetischen Fällen geprüft. Die [Testdiagnostik](testdiagnostik-privatpraxis.md) umfasst zwei feste Fassungen, getrennte Verläufe und die Freigabe in einen Zwischenbericht. Die [Videosprechstunde in der Privatakte](video.md#privatpraxis-mit-terminserie) verbindet den Termin mit der vertraulichen Sitzung, dem Versandstatus und der getrennten Leistungsprüfung. Die [Betriebsprobe](betriebsprobe-privatpraxis.md) umfasst drei Musterfälle über einen Leistungsmonat mit Modulupdate, Rechteentzug, Wiederherstellung und unabhängigem Archivabgleich. Neu sind [Tagesabschluss, datierte Gebührenregeln und Antragsmappe vor der Zusage](privatpraxis-21-23.md). Der [Vergleich mit anderer Praxissoftware](#vergleich-nach-paket-10) dokumentiert den Ausgangspunkt.

**Nächste Schritte** · [Pakete 24 bis 26](#pakete-24-bis-30) behandeln abweichende Rechnungsempfänger, Kürzungen je Position und Zahlungswege. Danach folgen Gruppen, Diagnostik, Schreibassistenz und betreuter Betrieb. Die [offenen Nachweise bis Paket 20](#offene-nachweise-nach-paket-20) und die Fachprüfung der [Pakete 21 bis 23](#pakete-21-bis-23) laufen parallel.

Die Paketnummern gelten nur für diese Fachroadmap. Die Versionsziele 11.0 bis 20.0 der Gesamtroadmap laufen separat. **1 bis 23** beschreiben den Laborstand. **24 bis 30** sind geplant. Für alle Proben ausschließlich synthetische Daten verwenden. Eine Freigabe für echte Patientendaten steht aus.

## Die ersten drei Pakete für Privatpraxen

Die [Anleitung zur Privatpraxis](privatpraxis.md) beschreibt den Laborumfang. Nur mit synthetischen Fällen arbeiten. Eine fachliche Abnahme und die Freigabe für echte Daten stehen aus.

| Paket | Umfang der ersten Umsetzung | Vor einer Praxisfreigabe offen |
| --- | --- | --- |
| 1 · Vom Erstkontakt zur Rechnung | Einen Privatfall in der Akte anlegen, bestehende Kalendertermine gemeinsam zuordnen, eine Sitzung samt Kontingentverbrauch und geprüfter Privatleistung buchen. Aus der Leistung einen Rechnungsentwurf erstellen und den Beleg bis zur Zahlung verfolgen. | Mit Empfang, Behandlung und Abrechnung getrennte Rechte durchspielen. Warteliste, Probatorik, Gruppen, Ausfälle, Video und Abbruch anhand vollständiger Tagesabläufe prüfen. |
| 2 · Anträge und Kontingente | PKV, Beihilfe, Kombination und Selbstzahlung unterscheiden. Antragsblatt, Einreichung, Ablehnung, Teilbewilligung, Folgeverfahren, Nachweis, Frist, Warnschwelle, Verbrauch und reservierte Termine zusammenführen. | Vorlagen und unterschiedliche Vorgaben der Kostenträger fachlich abnehmen. Befristete Kostenanteile mit dem Verbrauch je Zusage, Verlängerungen und den tatsächlichen Erstattungen abgleichen. |
| 3 · Privatabrechnung und Mahnwesen | GOP- oder GOÄ-Leistung, Rechnungsentwurf, Freigabe, Teilzahlung, Zahlungserinnerung und zwei Mahnstufen mit eigenem Zahlungsziel und PDF. Bezahlte oder stornierte Forderungen ausschließen. | Gebührenkatalog, Analogansätze und Sondertarife unabhängig prüfen. Die ergänzten Laborfunktionen für Ausfälle, Bankabgleich, Raten, Mahnsperren, Postfach und Export im [Monatsablauf](#pakete-11-bis-13) zusammenführen und mit externen Empfängern prüfen. |

### Technische Prüfung und offene Abnahme

Die Markierungen beziehen sich auf die Serverproben (`server/modules/private-therapy.test.ts`) und die Browserprobe (`scripts/private-therapy-browser.mjs`) in einer isolierten Testkopie. Der vollständige aktuelle Projektstand muss vor der Abnahme erneut geprüft werden.

- [x] Zwei gleichzeitig offene Kontingente derselben Person getrennt führen. Zwölf Termine buchen, einen verschieben und die Sitzung genau einmal verbrauchen und abrechnen. Ein Konflikt in einer Terminfolge lässt die gesamte Auswahl unverändert.
- [x] Teilbewilligung, Verbrauch, Reservierungen und frei planbare Einheiten abgleichen. Eine Absage gibt nur die Reservierung frei.
- [x] Nach einer Teilzahlung nur den Rest anmahnen. Zahlung, Gegenbuchung, Storno oder zwischenzeitliche Mahnung vor dem Speichern erkennen. Historische Schreiben unverändert erneut abrufen.
- [x] Im Browser vom Erstkontakt bis zur Zahlungserinnerung und zum Ausgleich durchgehen. Die Fallansicht auch bei 390 Pixeln Breite prüfen.
- [ ] Aktenkopie, Rechteentzug, Vertretung, Wiederherstellung und Ausstieg mit allen Formularen prüfen. Den Ablauf mit getrennten Zuständigkeiten und extern geprüften Musterbelegen abnehmen.

## Pakete 4 bis 6 für Privatpraxen

**Privatpraxis 1.1.0** enthält die folgenden Laborabläufe. Die [Anleitung mit Wechseldatei und Testnachweis](privatpraxis.md#praxiswechsel) beschreibt die Einrichtung. Kassenfunktionen und TI werden getrennt zugeschaltet.

| Paket | Umgesetzt und mit synthetischen Fällen geprüft | Vor einer Praxisfreigabe offen |
| --- | --- | --- |
| 4 · Praxiswechsel | Vorschau für eine vorhandene Testakte, normalisierte Quelldaten, Verlustbericht, Schein- oder Vertragsbezug, vertrauliche Dokumente, Diagnosen, Kostenzusage, Altverbrauch, offene Termine und Altrechnungen. Konflikte rollen den gesamten Fall zurück. Wiederholungen erzeugen keine zweite Buchung. | Native Leser und Vergleichsexporte für Elefant, psyprax, EPIKUR und RED medical sowie die [Archiv- und Wechselschnittstelle](https://www.kbv.de/praxis/digitalisierung/praxisverwaltungssystem/pvs-wechsel). Die ergänzte Stapelprobe mit Sitzungshistorie auf mehrere Zusagen, vollständige Dokumenthistorie, Forderungen und einen ganzen Praxisbestand erweitern. |
| 5 · Behandlungsverlauf und optionale Kassenpraxis | Frühe Schritte schon am Privatantrag, danach Verlauf mit Sprechstunde, Probatorik, Akutbehandlung, KZT, Umwandlung, LZT, Gutachterbezug, PTV-Arbeitsblättern, Aufgaben, Bericht und Abschluss. Getrennter Quartalsabgleich für Privatfälle und GKV mit Prüfung vor dem Speichern, Nachzüglern und begründeten Korrekturen. | Vollständigen Regelumfang der Richtlinientherapie, Berichtspflichten und [PTV-Vordrucke](https://www.kbv.de/psychotherapie) abnehmen. Blankodruck, gepflegte EBM- und ICD-Stände, Abrechnungsregeln, KVDT, Prüfmodul und [Zertifizierung](https://www.kbv.de/praxis/digitalisierung/praxisverwaltungssystem) bleiben offen. BG und Selektivverträge getrennt planen. |
| 6 · Telematikinfrastruktur | FHIR-Testnachweis mit Stammdatenabgleich, Einzelauftrag, Freigabe und Widerruf, signierte Testausgabe für ePA und KIM, Testverzeichnis, eArztbrief, Ausfall und Wiederholung mit zwei Laborinstanzen. Separates Prüfprogramm (`scripts/private-transfer-verify.mjs`) für die signierte Ausgabe. | Geräte und echte Versichertenkarte, VSDM, TI-Verzeichnis, KIM-Fachdienst, qualifizierte Signatur, ePA-Zugriff und Prüfung mit unabhängigen externen Gegenstellen. |

### Weitere Abnahmepunkte

- [x] Vorhandenen 1.0.0-Fall beim Update erhalten. Eine fremde Vorversion und unberechtigte Empfangskonten zurückweisen.
- [x] Bei zwei gleichzeitigen Übernahmen eine einzige Zuordnung, eine Anlage und einen Termin erzeugen. Fremde Personalien und zwischenzeitlich geänderte Daten zurückweisen.
- [x] Probatorik vor Bewilligung ohne Verbrauch übernehmen. Prüfstand nach Teilzahlung verwerfen und neue Leistungen im Folgeprüflauf erkennen.
- [x] Bei Ausfall und Wiederholung keine doppelte lokale KIM-Zustellung erzeugen. Transportwechsel, Widerruf und veränderte Testdatei prüfen.
- [ ] Die vollständige Anwendung mit allen aktuellen Modulen, unabhängigen Import- und TI-Gegenstellen und fachlicher Abnahme prüfen.

## Entwicklungspakete 7 bis 9 für Privatpraxen

**Laborstand 1.2.0** · [Einrichtung und Testfälle](privatpraxis.md#testbatterien). Ein technisch erfolgreicher Test gibt weder ein Verfahren noch einen externen Dienst für den Praxiseinsatz frei.

| Paket | Mit synthetischen Fällen erprobbar | Offene Abnahme |
| --- | --- | --- |
| 7 · Testdiagnostik | Die sechs Rohwertskalen unterstützen eigene Bogenfassungen, Lizenznachweis, Altersbänder und Kontrollwerte. Eine Batterie lässt sich ausgeben, einmalig zurückgeben, prüfen, wiederholen und je identischer Fassung im Verlauf vergleichen. | Nutzungsrechte für Originalmaterial, repräsentative Normen und unabhängige Prüfung der Auswertungen je Fassung und Zielgruppe beschaffen. |
| 8 · Patientenkontakt und Gruppen | Zeitlich begrenzte Zugänge mit Einwilligung, direkte Buchung mit Kontingentprüfung, Wartewunsch, Erinnerung in der App, Absage, Nachrichten und Videoeinladungen. MeetOne-Raum mit getrennten Zutritten, Abbruch und Wiederholungsversuch gegen eine simulierte Gegenstelle. Gruppentermine mit Raum, Leitung, bis zu sechs Plätzen, Warteliste und individueller GOP- oder GOÄ-Vormerkung. | Anbieterzugang und Zertifikatsprüfung, Abbruch mit echter Testgegenstelle, Zustellung außerhalb der App, Schutzprüfung und Abnahme der Gruppenabrechnung. |
| 9 · Dokumentation | Terminbezogene persönliche Entwürfe, Diktat, Transkription, Stift und lokale Gliederung. Quellen und Freigabe bei Privatberichten, Vorlagen, Zeitmessung und Wortänderungen. | Modellqualität für Sprache und Handschrift sowie Fehler und Zeitaufwand in einer verblindeten Vergleichsprobe mit Fachpersonal auf Zielhardware prüfen. |

### Abnahme im Labor

- [x] Überlappende Altersbänder und falsche Kontrollwerte ablehnen. Beim Geburtstag die zutreffende Norm wählen und bei einer wiederholten Übernahme keine zweite Messung anlegen.
- [x] Gebuchten Zeitraum sperren, Wartewunsch speichern, Nachrichteneinwilligung prüfen und nach Absage den Zeitraum neu vergeben. Zurückgezogene Videoeinladung aus der App entfernen.
- [x] Raum, Belegung und Nachrücken prüfen. Bei einer fehlerhaften Leistung alle Rückmeldungen der Gruppe zurückrollen.
- [x] Persönlichen Entwurf erneut öffnen, veraltete Fassung abweisen, Bericht anhand der Sitzungsquelle korrigieren und die Berichtsübergabe getrennt bestätigen.

## Paket 10 · Praxissteuerung

Die [Praxissteuerung](privatpraxis.md#praxissteuerung) nutzt die vorhandenen Formulare der Privatpraxis und die Praxisübersicht. Die Auswertung ist im Labor mit synthetischen Daten geprüft.

- [x] Honorare und Quartalsbudgets pro Behandlungsperson vergleichen. Ausgestellte, bezahlte, offene und noch abzurechnende Nettohonorare unterscheiden.
- [x] Kostenträger, GOP- und GOÄ-Ziffern, Bewilligungen, Selbstzahlungsvereinbarungen, Restkontingente und fällige Abschlussberichte für die gesamte Praxis und einzelne Behandlungspersonen anzeigen.
- [x] Erwartete Werte aus zwei festen Quartalen einschließlich Teilzahlung, Storno und Behandlerwechsel automatisch abgleichen (`server/modules/private-figures.test.ts`). Die Budgetbearbeitung und den Referenzwechsel im Browser prüfen.

Vor der Praxisfreigabe die Stichtage, Behandlerzuordnung und anteilige Zahlungszuordnung mit einer Privatpraxis fachlich abnehmen. Paket 12 ergänzt die [getrennte Erstattungsübersicht](monatsabschluss-privatpraxis.md) für PKV und Beihilfe.

## Vergleich nach Paket 10

Die folgende Bestandsaufnahme beschreibt den damaligen Stand. Die [Abnahmepunkte für 11 bis 13](#pakete-11-bis-13) und [Pakete 14 bis 20](#pakete-14-bis-20) dokumentieren die anschließende Umsetzung. Für die weitere Planung gilt der [Vergleich nach Paket 20](#vergleich-nach-paket-20).

Stand 19. Dezember 2026 für deutsche Privatpraxen mit PKV, Beihilfe und Selbstzahlung. Die Links führen zu Herstellerangaben und Hilfeseiten. Der Vergleich berücksichtigt auch optionale Module. Preise, Vertragsumfang und praktische Bedienzeiten wurden nicht verglichen. Eine dokumentierte Funktion beim Anbieter belegt keine vollständige Abdeckung aller Sonderfälle.

| Bereich | Öffentlich dokumentierter Vergleich | Was bei OpenHealth noch fehlt |
| --- | --- | --- |
| Leistungsprüfung | [Elefant](https://www.elefant-praxissoftware.de/praxissoftware/abrechnung) bietet GOÄ-Katalog und Rechnungsvorlagen. [psyprax](https://www.psyprax.de/pvs/gop-analogziffern-so-koennen-sie-die-ziffern-abrechnen/) unterscheidet mehrere Analogleistungen zur selben Bezugsziffer. | Der Sitzungsabschluss (`shared/private-therapy.ts`) übernimmt eine Ziffer mit Menge. Die [Privatrechnung](gebuehren.md) unterstützt mehrere Positionen und manuelle Analogangaben. Dazwischen fehlen eine gemeinsame Prüfung mehrerer Leistungen, gepflegte Analogvarianten und ein Abgleich über Rechnungsgrenzen hinweg. **11** |
| Monatsabrechnung | [RED medical](https://software-psychotherapie.de/funktionen/) prüft den gewählten Abrechnungszeitraum und listet die auszustellenden Privatrechnungen auf. [Elefant](https://hasomed.de/produkte/elefant/) und [psyprax](https://hilfe.psyprax.de/hilfe/abrechnung-privatpatienten/) dokumentieren PAD. | [Rechnungsausgang](privatabrechnung.md#rechnungsausgang-und-csv), Entwürfe und Rechnungsfreigabe im Postfach (`server/modules/therapy-companion.ts`) sind vorhanden. Es fehlen eine praxisweite Liste noch abzurechnender Leistungen, die gemeinsame Freigabe und eine von der Verrechnungsstelle bestätigte Übergabe. **13, 15** |
| Zahlungsverkehr | lemniscus beschreibt [Kontoumsätze per Bankzugang oder CSV](https://helpdesk.lemniscus.de/docs/kontoums%C3%A4tze-einlesen-und-verbuchen), [Sammelüberweisungen](https://helpdesk.lemniscus.de/docs/sammel%C3%BCberweisung-verbuchen-eine-zahlung-auf-mehrere-rechnungen-aufteilen) und [DATEV-Exporte](https://helpdesk.lemniscus.de/docs/finanzdaten-exportieren-csv-datev-und-steuerpr%C3%BCfung). | Der Abgleich (`server/modules/therapy-actions.ts`) prüft eine feste CSV gegen Rechnungen einer Akte. Raten und Mahnsperren sind erfasst. Für die ganze Praxis fehlen Zuordnung, Klärung und Rückabwicklung. Die DATEV- und PAD-Zuordnungsdateien (`shared/therapy-work.ts`) belegen bislang keinen erfolgreichen Fremdimport. **14, 15** |
| Vereinbarungen | [lemniscus mit Xodo Sign](https://helpdesk.lemniscus.de/docs/xodo-sign-mit-lemniscus) verbindet Dokumentvorlage, elektronische Unterschrift und Ablage in der Akte. | Die [Aufnahme](patientenaufnahme.md) erfasst gezeichnete Unterschriften. Honorarvereinbarung und Ausfallnachweis verweisen auf eine Fundstelle. Die konkrete Fassung muss mit Unterzeichnenden, Gültigkeit, Termin und Forderung verbunden werden. **16** |
| Praxiswechsel | [RED medical](https://software-psychotherapie.de/datenmigration-wechsel-praxissoftware/) beschreibt Testmigration, Quellformate und Überprüfung der übernommenen Daten. | Die Stapelprobe (`server/modules/therapy-work.test.ts`) verarbeitet Sitzungshistorien im OpenHealth-Testformat (`shared/private-migration.ts`). Der Quellenname „Elefant“ allein belegt keine Importfähigkeit für einen Elefant-Export. **17** |
| Diagnostik und Video | [Elefant](https://hasomed.de/produkte/elefant/) bindet Hogrefe Online und webPRAX ein. [EPIKUR](https://www.epikur.de/online-module/) beschreibt Testverfahren mit Zielgruppen, Übernahme in Berichte und Video mit Geräteprüfung. | Testbatterien, Wiederholungen, Video mit Wiederaufnahme, neutrale Erinnerungen und eine einmalige Privatleistung sind lokal geprüft. Für GAD-7 und SNAP-IV sind feste Referenzen und Kontrollfälle hinterlegt. Praxisrechte, fachliche Abnahme und externer Videodienst bleiben offen. **18, 19** |
| Dokumentation und Betrieb | [Elefant](https://www.elefant-praxissoftware.de/praxissoftware/ki-doku-assistent) integriert Transkription und Zusammenfassung. HASOMED beschreibt [Updates und Support](https://shop.hasomed.de/das-starke-abo/). | Die lokale Assistenz hat einen Prüfablauf. Der unabhängige Qualitäts- und Zeitvergleich auf Zielhardware und eine betreute Betriebsprobe für Privatpraxen stehen aus. **20** |

**Eigener Bedarf der Privatpraxis** · Die Finanzprobe (`server/modules/therapy-work.test.ts`) erlaubt beispielsweise 70 % Beihilfe und 30 % PKV und weist zusammen mehr als 100 % zurück. Die Praxissteuerung (`server/modules/private-figures.ts`) wertet den gemeinsamen Fall weiterhin als eine Gruppe aus. Paket 12 schließt diese Lücke. Ob einzelne Vergleichsprodukte sämtliche Varianten von Zusage, Kürzung und Erstattung unterstützen, bleibt offen.

## Pakete 11 bis 13

Der [Monatsabschluss für Privatpraxen](monatsabschluss-privatpraxis.md) führt vom dokumentierten Termin bis zum Abruf im Postfach. Der Integrationstest (`server/modules/private-therapy.test.ts`) verwendet synthetische Fälle. Fachliche Freigabe und unabhängige Nachrechnung der Gebühren stehen noch aus.

### 11 · Mehrere Leistungen je Sitzung und geprüfte Analogziffern

**Ziel** · Die Behandlung erfasst beim Sitzungsabschluss alle erbrachten Leistungen. Für Einzel-, Gruppen- und Bezugspersonentermine stehen änderbare Vorschläge bereit. Ziffer, Leistungsbezeichnung, Analogbezug, Faktor, Begründung, Menge und Regelstand bleiben bis zur Rechnung nachvollziehbar.

**Umfang** · Den [Gebührenkatalog](../shared/fees.ts) um datierte, fachlich geprüfte Varianten erweitern. Die [Hinweise der BPtK zu den gemeinsamen Abrechnungsempfehlungen](https://www.bptk.de/neuigkeiten/faq-zu-abrechnungsempfehlungen-in-der-privatpsychotherapeutischen-versorgung/) als Prüfgrundlage versionieren. Dauer, Häufigkeit und Kombinationen auch gegen bereits berechnete Leistungen desselben Falls prüfen. Die Praxis entscheidet über gekennzeichnete Zweifelsfälle.

**Abnahme**

- [x] Eine Sitzung mit zwei freigegebenen Testpositionen verbraucht die dokumentierten Therapieeinheiten genau einmal. Erneutes Speichern erzeugt keine weiteren Positionen. Einzelpositionen aus älteren Fällen bleiben lesbar.
- [x] Zwei Varianten derselben Bezugsziffer ergeben die jeweils richtige Leistungsbezeichnung im Entwurf und PDF. Eine bereits abgerechnete problematische Kombination löst einen Hinweis mit Fundstelle aus. Eine Katalogänderung lässt ausgestellte Belege unverändert.
- [ ] Eine Abrechnungsfachkraft rechnet die Musterfälle unabhängig nach. Rechnung, Leistungsliste und Praxissteuerung stimmen centgenau überein. Die Zahl der Sitzungen bleibt von der Zahl der Positionen unabhängig.

### 12 · PKV, Beihilfe und Erstattungsbescheide

**Ziel** · Die Praxis sieht vor einer Sitzung, welche Zusage noch gilt und welche Rückfrage offen ist. Nach der Rechnung kann sie eine Kürzung oder einen fehlenden Bescheid nachvollziehen.

**Umfang** · Je Fall mehrere zeitlich gültige Zusagen mit Dokument, Einheiten, Anteil, Höchstbetrag und Verlängerung führen. Bei abweichenden Laufzeiten und Teilbewilligung die jeweils betroffenen Termine markieren. Die Antragsmappe übernimmt freigegebene Angaben in die Vorlage des jeweiligen Trägers und zeigt fehlende Anlagen, Empfänger und Wiedervorlage. Vereinbartes Honorar, erwartete Erstattung, tatsächliche Erstattung an die versicherte Person und Zahlung an die Praxis getrennt führen.

**Abnahme**

- [x] Für zwölf Termine zu je einer Einheit liegen zwei Zusagen über zwölf und acht Einheiten vor. Vor dem neunten Termin wird der auslaufende Anteil sichtbar. Die Verlängerung gilt erst ab ihrem Stichtag. Frühere Zuordnungen bleiben erhalten.
- [x] Bei 100,00 € Testhonorar und 70/30-Aufteilung werden 70,00 € und 30,00 € erwartet. Bei Bescheiden über 60,00 € und 30,00 € bleiben 10,00 € zur Klärung. Hat die Praxis 100,00 € erhalten, bleibt ihr offener Posten bei 0,00 € und es entsteht keine Mahnung.
- [x] Ohne Zahlung an die Praxis bleiben im selben Beispiel 100,00 € offen. Die Praxissteuerung zeigt beide Anteile und zählt das Honorar und die Sitzung je einmal. Eine Selbstzahlung ohne Zusage bleibt unverändert abrechenbar.

### 13 · Monatlicher Rechnungslauf mit Einzelprüfung und Zustellung

**Ziel** · Die Abrechnung wählt Zeitraum und Behandlungsperson. Eine Vorschau trennt abrechenbare Leistungen, vorhandene Entwürfe und Klärfälle. Aus jeder Zeile ist der Grund für eine Rückstellung ersichtlich.

**Umfang** · Positionen pro Fall und Rechnungsempfänger bündeln. Vorlagen, Nummernkreise und Zahlungsziele zuordnen. Auswahl vor Ausstellung erneut prüfen. Ausstellung, Druck oder Postfachfreigabe und tatsächlichen Abruf getrennt protokollieren. Für Storno und Neuausstellung den Vorgänger verknüpfen. Die Abrechnungsrolle benötigt dafür keinen Zugriff auf Sitzungsnotizen.

**Abnahme**

- [x] Zehn synthetische Fälle ergeben sieben freigabefähige Rechnungen, zwei Klärfälle und einen bereits vorhandenen Entwurf. Nur die sieben ausgewählten Rechnungen werden ausgestellt. Status und Summen im Rechnungsausgang stimmen mit der Vorschau überein.
- [x] Bei Abbruch nach drei Belegen entstehen beim Fortsetzen genau vier weitere. Eine parallele Einzelabrechnung wird erkannt. Keine Leistung wird doppelt berechnet.
- [x] Bei widerrufenem Zugang bleibt der Beleg ausgestellt und die Zustellung offen. Ein erneuter Zustellversuch behält die Rechnungsnummer. Zwei gleichnamige Personen erhalten ausschließlich ihre eigenen freigegebenen Belege.

## Pakete 14 bis 20

Der [Leitfaden zu 14 bis 16](privatpraxis-14-16.md) beschreibt die Bedienung und die geprüften Grenzen. Die synthetischen Tests (`server/modules/therapy-work.test.ts`) decken die Aufteilung und Rückbuchung, den Mahnlauf, die lokale Prüfung beider Dateiformate sowie die Zugriffs- und Ausfallregeln ab. Der Monatslauf (`server/modules/private-therapy.test.ts`) berücksichtigt Vertragswechsel. Der direkte Bankzugang bleibt optional. Testimporte bei Verrechnungsstelle und Kanzlei stehen aus. Bei einer Bestandsübernahme die Testdateien für Paket 17 frühzeitig beschaffen.

| Paket und Voraussetzung | Nächster nutzbarer Schritt | Abnahme mit synthetischen Fällen |
| --- | --- | --- |
| **14 · Praxisweiter Bankabgleich und Mahnlauf** · lokal geprüft | Kontoauszüge mit unterschiedlichen Spaltenbelegungen für die ganze Praxis importieren. Sammelzahlungen aufteilen, unklare Beträge zurückstellen, Ratenfortschritt, Widerspruch und Mahnsperre vor jeder Freigabe prüfen. Eine direkte Bankanbindung als optionale zweite Stufe erproben. | 180,00 € auf zwei Rechnungen über 100,00 € und 80,00 € verteilen. Wiederholter Import bucht 0,00 €. Eine Rückbuchung öffnet nur den betroffenen Betrag. Eine gesperrte Rechnung und eine zwischen Vorschau und Versand bezahlte Rate bleiben aus dem Mahnlauf. |
| **15 · Verrechnungsstelle und Steuerkanzlei** · lokal geprüft, externe Abnahme offen | Zwei getrennte Übergaben entwickeln. Das vereinbarte PAD- oder PADneXt-Format mit Freigabe, Rückweisung und Korrektur an einer Verrechnungsstelle testen. Für die Kanzlei einen DATEV-Buchungsstapel mit Belegzuordnung erstellen. | Die Teststelle nimmt zwei Fälle an und weist einen zurück. Nur der korrigierte Fall wird erneut angeboten. Ein erfolgreich eingereichter Fall wird nicht parallel selbst angemahnt. Die Kanzlei importiert Rechnung, Teilzahlung, Storno und Erstattung mit identischen Summen und ohne Therapietexte. Je Übergabe die getestete Version festhalten. |
| **16 · Verträge, Bezugspersonen und Ausfälle** · lokal geprüft | Aus [Aufnahme](patientenaufnahme.md), Bezugspersonen und Einwilligungen (`shared/therapy-work.ts`) und Honorarvereinbarung eine versionierte Vertragsakte bilden. Vertragspartner, Rechnungsempfänger und Zugriffsrechte separat festlegen. Ausfallhonorar anhand von Vereinbarung, Absagezeit und Ersatzbelegung zur Prüfung vorlegen. | Zwei Sorgeberechtigte mit unterschiedlichen Freigaben erhalten nur die vorgesehenen Dokumente. Einen Widerruf unmittelbar berücksichtigen. Nach Vertragswechsel bleibt die frühere Fassung nachweisbar. Ein neu belegter Termin erzeugt keine automatische Forderung. Ein bestätigter Ausfall verbraucht keine Therapieeinheit. |
| **17 · Nachgewiesener Praxiswechsel** · [lokale Probe bestanden](https://docs.openhealth.whatifthis.works/start/migration/), Herstellerprüfung offen | Zwei Akten mit drei Zusagen, historischem Verlauf, Dokument, Altbelegen und Terminen in zwei Proben und einem Nachimport geprüft. Der unabhängige Abgleich (`scripts/check-private-switch.py`) kontrolliert den Rückexport. Mit einer vereinbarten Quellversion und einem vom Fremdsystem erzeugten Testexport die [Wechselprobe](https://docs.openhealth.whatifthis.works/start/migration/) durchführen. Sitzungen, Dokumente, mehrere Zusagen, Altforderungen, offene Termine und Änderungen bis zum Stichtag abgleichen. Danach psyprax, EPIKUR und RED medical je nach verfügbaren Exporten prüfen. | Zwei Durchläufe und ein Nachimport mit geänderten Daten. Fallzahlen, Restkontingente, Dateiprüfsummen und offene Beträge abgleichen. Jede Abweichung landet im Verlustbericht. Dubletten und Doppelmahnungen ausschließen. Rückweg und lesbaren Ausstieg testen. |
| **18 · Testdiagnostik mit geprüften Fassungen** · [lokal geprüft](testdiagnostik-privatpraxis.md), erweitert 7 | GAD-7 mit deutschen Altersreferenzen und SNAP-IV mit US-Vergleichswerten für Eltern und Lehrkräfte. Pro Fassung ist ein Nutzungsnachweis erforderlich. Ergebnisse mit Normstand, Zielgruppe und Quelle getrennt im Verlauf anzeigen und einzeln als Zwischenbericht freigeben. | Unabhängig berechnete Kontrollfälle einschließlich Altersgrenze, fehlender Antwort und verschiedener Beurteilungspersonen stimmen überein. Eine fehlende Lizenz oder unpassende Norm verhindert die betroffene Ausgabe. |
| **19 · Video und Benachrichtigungen im Praxisablauf** · [lokal geprüft](video.md#privatpraxis-mit-terminserie), erweitert 8 | Eigener Serientermin, Geräteprüfung, Warteraum, neutrale Erinnerung und dokumentierter Ersatzweg. Die [externe Probe](video.md#externe-probe-für-paket-19) mit Testmandant, zwei Geräten und den vorgesehenen Nachweisen steht aus. | Umbuchung und Widerruf sperren den bisherigen Zugang. Nach Unterbrechung und erneutem Einlass entstehen genau eine bestätigte Sitzung und nach Einzelprüfung eine abrechenbare Privatleistung. Versandfehler bleiben bis zur Klärung sichtbar. |
| **20 · Betriebsprobe einer Privatpraxis** · [lokal geprüft](betriebsprobe-privatpraxis.md), Standortprobe offen | Praxisleitung, Behandlung, Empfang, Abrechnung und IT durchlaufen einen Leistungsmonat mit Vertretung, Rechteentzug, Modulupdate, Wiederanlauf und Ausstieg. Zuständigkeiten für Katalogpflege, Support und Störungen sind beschrieben. | Nach [Wiederherstellung](wiederanlauf.md) stimmen Belege, Zahlungen, Aufgaben, Kontingente und Freigaben mit der Ausgangsliste überein. Entzogene Rechte bleiben gesperrt. Drei [Aktenkopien](aktenkopie.md) und der Export wurden unabhängig abgeglichen. Das [Prüfprotokoll](roadmap-stand.md#betriebsprobe-der-privatpraxis) enthält Versionen, Abweichungen und die Entscheidung für den Laborbetrieb. |

### Durchgehende Prüfungen und optionale Erweiterungen

- **Ab dem ersten Paket** mit getrennten Konten für Empfang, Behandlung, Abrechnung und Praxisleitung prüfen. Fachprüfung, Datenschutz, Sicherung und Wiederanlauf begleiten jedes Paket. Eine lokale Testdatei ersetzt keine dokumentierte Prüfung mit dem Zielsystem.
- **Lokale Schreibassistenz** parallel nach [Paket 9](#entwicklungspakete-7-bis-9-für-privatpraxen) weiterprüfen. Für eine Aufnahme in die Betriebsprobe die [zwanzig Fallpaare](session-protocol.md) auf Zielhardware mit und ohne Assistenz bewerten. Zeit einschließlich Korrekturen, ausgelassene Inhalte und unbelegte Aussagen festhalten. Die manuelle Dokumentation bleibt verfügbar.
- **Kassen- und Mischpraxen** führen PTV, EBM, KVDT, TI und regionale Qualitätssicherung in den [jeweiligen Prüfwegen](roadmap-10-20.md) weiter. Sie bestimmen die Reihenfolge der Privatabrechnung nur bei entsprechendem Praxisprofil.

## Vergleich nach Paket 20

Die Tabelle hält den Ausgangspunkt vor Paket 21 fest. Den aktuellen Stand der ersten drei Zeilen zeigen die [Abnahmekriterien für 21 bis 23](#pakete-21-bis-23).

**Stand 20. Dezember 2026** · Die Reihenfolge orientiert sich an einer deutschen Einzel- oder kleinen Gemeinschaftspraxis mit PKV, Beihilfe und Selbstzahlung. Grundlage sind die verlinkten Herstellerangaben einschließlich optionaler Module, der Quellstand und die synthetischen Prüfprotokolle. Ein Praxistest der Fremdprodukte, ein Preisvergleich und eine Bewertung ihrer fachlichen Richtigkeit stehen aus. Die Abnahmekriterien unten sind eigene Ziele für OpenHealth.

**Was bereits funktioniert** · Für die im [Elefant-Praxiskalender](https://www.elefant-praxissoftware.de/praxissoftware/praxiskalender) beschriebenen Terminserien und Konfliktprüfungen gibt es in OpenHealth bereits die [Planung von Dauerplätzen und Ersatzterminen](psychotherapie-praxis.md#4-terminplanung). Vom Kalender aus lässt sich eine Sitzung dokumentieren und mit mehreren Leistungen verknüpfen. Die Praxis kann Kontingente, Erstattungen, Rechnungen, Zahlungen und Mahnungen getrennt führen.

**Warum der Tagesabschluss zuerst kommt** · In der [Monatsprobe](roadmap-stand.md#betriebsprobe-der-privatpraxis) blieben neun Sitzungen, 904,95 € Rechnungsvolumen und 402,75 € offene Forderungen nach dem Wiederanlauf erhalten. Vor der Abrechnung waren alle Sitzungen vollständig zugeordnet. Fehlt bei einem Termin die Leistungsbuchung, kann der Monatslauf ihn übersehen. Paket 21 prüft deshalb vom Kalender aus, ob jeder Termin geklärt ist.

| Arbeitsablauf | Was die Anbieter beschreiben | Verbleibende Lücke bei OpenHealth |
| --- | --- | --- |
| Vom Terminkalender zum Tagesabschluss | [Elefant](https://hasomed.de/produkte/elefant/) erfasst Leistungen im Kalender. [psyluna](https://psyluna.de/) weist auf Termine ohne Abrechnungsziffer hin. | Der Kalendereinstieg (`web/src/PrivateTherapy.tsx`) ist vorhanden. Die [Tagesliste](../shared/today.ts) und der Monatslauf (`server/modules/private-run.ts`) gleichen noch nicht alle fälligen Privattermine mit Sitzungen und Leistungen ab. **21** |
| Honorar und Leistungsplanung | [Elefant](https://www.elefant-praxissoftware.de/praxissoftware/abrechnung) bietet GOÄ-Katalog und Rechnungsvorlagen. [psyprax](https://www.psyprax.de/pvs/gop-analogziffern-so-koennen-sie-die-ziffern-abrechnen/) unterscheidet Analogvarianten. [psychodat](https://ergosoft.info/produkte/praxissoftware-psychotherapie-funktionen/) verknüpft Termine mit Ziffernvorschlägen. | Die [Katalogauswahl](../shared/fees.ts) enthält vier Varianten zu 812. Die Prüfung (`shared/private-fees.ts`) zählt dafür im Kalenderjahr und zieht bereits berechnete Positionen desselben Kontingents heran. Es fehlen eine breitere, fachlich betreute Regelsammlung und wiederverwendbare Leistungsketten mit Prüfung über Kontingentgrenzen hinweg. **22** |
| Antrag und Kostenplan | [Elefant](https://hasomed.de/produkte/elefant/) und [EPIKUR](https://www.epikur.de/fachrichtungen/psychotherapeutische-praxis/) unterstützen das Ausfüllen von Anträgen. Der konkrete Privatbedarf ergibt sich etwa aus den [getrennten Vordrucken für Antrag und Gutachterbericht in Baden-Württemberg](https://lbv.landbw.de/de/vordrucke). | Der Privatantrag kann vor der Zusage beginnen. Die Antragsmappe (`server/modules/therapy-actions.ts`) verlangt bereits ein bestätigtes Kontingent und erzeugt ein allgemeines Anschreiben (`shared/private-funding.ts`). Trägerspezifische Unterlagen vor der Bewilligung und die spätere Prüfung einzelner Kürzungen fehlen. **23, 25** |
| Rechnung an die richtige Person | [Tymia](https://www.tymia.de/) beschreibt einen verifizierten Zugang für die Dokumentzustellung. [psyluna](https://psyluna.de/) führt Bezugspersonen und Rechnungsanschriften und warnt bei abweichenden E-Mail-Adressen. | Vertragsakte (`shared/private-contract.ts`) und Einzelfreigabe (`server/modules/therapy-companion.ts`) unterscheiden Rechte. Der Monatslauf bietet für den Versand nur den persönlichen Kontakt bei übereinstimmender eigener Anschrift an. Für abweichende Rechnungsempfänger fehlt die durchgängige Empfängerprüfung im Stapel. **24** |
| Rechnungsgestaltung und Zahlung | [RED medical](https://software-psychotherapie.de/funktionen/) bietet eigene Rechnungsvorlagen, [EPIKUR](https://www.epikur.de/files/changelogs/Informationen_zum_Quartalsupdate_3_2024.pdf#page=4) einen GiroCode und [lemniscus](https://helpdesk.lemniscus.de/docs/kontoums%C3%A4tze-einlesen-und-verbuchen) den direkten Abruf von Kontoumsätzen. | Der Monatslauf (`shared/private-run.ts`) übernimmt Kopf- und Zahlungsangaben. Der Bankabgleich (`shared/private-accounts.ts`) liest CSV-Dateien. Es fehlen versionierte Ausgabeprofile, maschinenlesbare Zahlungsdaten und ein optionaler Kontoumsatzabruf. **26** |
| Gruppen und Testverfahren | [psychodat](https://ergosoft.info/produkte/praxissoftware-psychotherapie-funktionen/) bietet eine sitzungsübergreifende Gruppenverwaltung. [Elefant](https://hasomed.de/produkte/elefant/) bindet Hogrefe Online ein. [EPIKUR](https://www.epikur.de/online-module/) beschreibt Online-Tests mit Ergebnisübernahme in Berichte. | Gruppenprotokolle (`shared/therapy-group.ts`) sind auf sechs Personen und eine Ziffer je Person ausgelegt. Für die [beiden festen Testfassungen](testdiagnostik-privatpraxis.md) werden Antworten vom externen Bogen übertragen. Es fehlen flexible Abrechnung je Gruppenmitglied und ein geprüfter Rückkanal zu einem Testanbieter. **27, 28** |
| Dokumentation, Wechsel und Betrieb | [Elefant](https://www.elefant-praxissoftware.de/praxissoftware/ki-doku-assistent) verbindet Transkription und Dokumentation. HASOMED beschreibt [Support und Updates](https://shop.hasomed.de/das-starke-abo/), RED medical eine [Testmigration](https://software-psychotherapie.de/datenmigration-wechsel-praxissoftware/). | Der [lokale Modellvergleich](psychotherapie-modellvergleich.md) zeigt verbleibende Bedeutungsverschiebungen. Es fehlen die unabhängige Messung des Korrekturaufwands und der betreute Betrieb am Zielstandort. Der Herstellernachweis für einen Praxiswechsel bleibt bei **17**. **29, 30** |

### Offene Nachweise nach Paket 20

Die Praxisleitung legt zu Beginn fest, welche Funktionen der Standort einsetzen will. Für jeden benötigten Nachweis Version, Testfall, Ergebnis, Abweichung, verantwortliche Person und Entscheidung im [Prüfprotokoll](roadmap-stand.md) festhalten. Bei einem fehlenden Nachweis bleibt der betroffene Weg offen. Ein ungenutzter optionaler Dienst kann ausgeschaltet bleiben.

| Paket | Nächster Nachweis | Zuständig |
| --- | --- | --- |
| 11–14 und 16 | Gebühren, Bescheide, Vertragswechsel und Mahnsperren unabhängig nachrechnen und mit den tatsächlich vorgesehenen Vorlagen abgleichen. | Abrechnung und fachliche Leitung |
| 15 | PAD bzw. PADneXt bei der gewählten Verrechnungsstelle und DATEV bei der Kanzlei getrennt importieren. Rückweisung und Korrektur belegen. | Abrechnung mit der jeweiligen Gegenstelle |
| 17 | [Wechselprobe](https://docs.openhealth.whatifthis.works/start/migration/) mit einem **vom Quellsystem erzeugten** synthetischen Export samt Versionsangabe wiederholen. Ein solcher Elefant-Export fehlt bislang. | IT und abgebende Testpraxis |
| 18 und 19 | Je Testfassung Rechte und Auswertung abnehmen. Für [MeetOne](video.md#externe-probe-für-paket-19) die externe Probe mit zwei Geräten, Wiederaufnahme und gültigem Anbieternachweis protokollieren. | Fachliche Leitung für Tests, IT und Behandlung für Video |
| 20 | [Standortprobe](betriebsprobe-privatpraxis.md) mit tatsächlichen Rolleninhabern, Identitätsdienst, vollständigem Installationsupdate, externer Sicherung und Schlüsselrückgabe durchführen. | Praxisleitung und IT |

## Pakete 21 bis 23

**Laborstand vom 20. Dezember 2026** · [Bedienung und Grenzen](privatpraxis-21-23.md) · [Prüfprotokoll](roadmap-stand.md#privatpraxis-pakete-21-bis-23). Die Markierungen beziehen sich auf die synthetischen Testfälle. Die unabhängige Gebührenprüfung und die fachliche Abnahme der Vorlagen stehen aus.

### 21 · Tagesabschluss für Privatbehandlungen

**Ziel** · Die Behandlung sieht vor Feierabend, welche Termine noch zu klären sind. Die Abrechnung erkennt vor dem Monatslauf, ob Leistungen fehlen oder doppelt erfasst wurden.

**Umfang** · In der Tagesliste jeden fälligen Termin einzeln abgleichen (`server/modules/private-closing.ts`). Für einen wählbaren Zeitraum und eine Behandlungsperson die fälligen Termine mit Zuordnung, Sitzungsabschluss, Kontingentverbrauch, Leistungspositionen und Belegstatus verbinden. Eine offene Position führt direkt zum zuständigen Arbeitsschritt. Mehrere Positionen je Sitzung, noch nicht zugeordnete Termine und separat erfasste Leistungen berücksichtigen. Absage, Ausfallprüfung und begründeter Abschluss ohne Berechnung bleiben getrennt. Der Kalenderstatus löst keine Buchung aus.

**Abnahme**

- [x] Acht fällige Termine ergeben drei vollständig gebuchte Sitzungen, eine Sitzung ohne Leistung, einen ungeklärten Termin, eine Absage, einen zu prüfenden Ausfall und einen begründeten Abschluss ohne Berechnung. Genau drei Vorgänge erfordern eine Aktion. Eine Sitzung mit zwei Ziffern zählt einmal.
- [x] Die Behandlung kann einen fehlenden Eintrag nachtragen. Eine zweite, veraltete Bearbeitung erzeugt weder eine Doppelbuchung noch einen weiteren Kontingentverbrauch. Nach Aktualisierung bleiben zwei Klärfälle. Der Monatslauf zeigt die neue Leistung genau einmal.
- [x] Empfang, Behandlung und Abrechnung sehen nur die jeweils zulässigen Angaben. Die Abrechnung sieht keine Verlaufsnotizen. Nach Entzug der Vertretung ist auch ein zuvor geöffneter Direktlink gesperrt.

### 22 · Gebührenregeln und wiederverwendbare Leistungsketten

**Ziel** · Für typische Sitzungen, Diagnostik und Berichte kann die Praxis passende Positionen vorschlagen und jeden Hinweis auf seine Quelle zurückführen.

**Umfang** · Den Gebührenkatalog (`shared/private-rules.ts`) um datierte Fassungen mit Quelle, Gültigkeit, Änderungsvergleich und fachlicher Freigabe ergänzen. Die [BPtK-Hinweise](https://www.bptk.de/neuigkeiten/faq-zu-abrechnungsempfehlungen-in-der-privatpsychotherapeutischen-versorgung/) als Ausgangspunkt für weitere Analogleistungen wie den Gutachterbericht heranziehen. Je Regel Bezugszeitraum, Fallbezug, Mindestzeit, Kombination und Begründung festlegen. Pro Anlass änderbare Ziffernfolgen anbieten. Eine Person bestätigt die tatsächlich erbrachten Leistungen. Ungeklärte Regeln als Prüfbedarf ausweisen.

**Abnahme**

- [x] Eine synthetische Regel mit gleitendem Zeitraum erkennt relevante Positionen über den Jahreswechsel und zwei Kontingente hinweg. Offene Vormerkung, Entwurf und Rechnung derselben Leistung zählen zusammen einmal. Ein Storno mit Neuausstellung verdoppelt den Zähler nicht.
- [x] Zwei Varianten derselben Bezugsziffer sowie eine weitere Analogleistung sind bis zum PDF unterscheidbar. Ein Wechsel des Regelstands gilt nach Leistungsdatum. Bereits ausgestellte Belege bleiben unverändert.
- [ ] Eine Abrechnungsfachkraft prüft Referenzfälle mit Einzel-, Gruppen- und Bezugspersonentermin, Test, Bericht und Faktoränderung. Einzelentwurf und Monatslauf liefern dieselben Hinweise und Centbeträge. Nur unabhängig geprüfte Fassungen erhalten den entsprechenden Status.

### 23 · Erstantrag und Kostenplan vor der Zusage

**Ziel** · Bereits nach dem Erstgespräch kann die Praxis für PKV und Beihilfe getrennte Unterlagen vorbereiten und den voraussichtlichen Eigenanteil erläutern.

**Umfang** · Die Antragsmappe (`shared/private-application.ts`) zuerst an den Antrag binden. Erst bei Bewilligung die passende Zusage verknüpfen. Pro Träger Vorlage, Fassung, Pflichtangaben, Anlagen, Empfänger und Rückfragefrist führen. Einen Kostenplan aus 22 mit getrennten Spalten für Honorar, erwartete Erstattung und ungeklärte Anteile erstellen. Als erste Beispiele einen synthetischen PKV-Tarif und die Vordrucke 325 und 328 des [LBV Baden-Württemberg](https://lbv.landbw.de/de/vordrucke) fachlich prüfen. Die Praxis gibt Anschreiben und vertraulichen Bericht getrennt frei.

**Abnahme**

- [x] Ohne bewilligte Einheiten entstehen zwei adressierte Entwürfe. Eine fehlende Pflichtanlage blockiert nur die betroffene Ausgabe. Das Anschreiben an die Verwaltung enthält keinen Gutachtertext. Es entstehen weder reservierte Einheiten noch Rechnungen.
- [x] Bei zwölf geplanten Sitzungen zu je 100 € deckt die erste synthetische Zusage 70 % für zwölf, die zweite 30 % für acht Sitzungen. Von 1.200 € Honorar sind 1.080 € voraussichtlich gedeckt und 120 € ungeklärt. Eine spätere Verlängerung erhält die frühere Fassung des Plans.
- [x] Ablehnung, Teilbewilligung, Nachreichung und Fortführung bleiben derselben Antragsgeschichte zugeordnet. Eine Selbstzahlung kann direkt mit Kostenplan und Vereinbarung beginnen. Eine Kostenschätzung verändert weder Forderung noch Zahlungseingang.
- [ ] Die PKV-Muster und LBV-Vordrucke mit Originalen fachlich abgleichen und Pflichtfelder, Empfänger, Anlagen und den getrennten Bericht mit der Praxis freigeben. Die aktuelle Ausgabe ist eine Textarbeitsfassung.

## Pakete 24 bis 30

**24 bis 26** schließen Lücken bei Rechnung, Erstattung und Zahlung. Für Praxen mit abweichenden Rechnungsempfängern hat **24** bereits vor der ersten digitalen Zustellung Vorrang. **27 bis 29** lassen sich je nach Angebot der Praxis vorziehen oder auslassen. Die Vorbereitung für **30** beginnt mit der Auswahl des Pilotstandorts.

### 24 · Rechnungen an abweichende Empfänger zustellen

**Umfang** · Die Einzelfreigabe (`server/modules/therapy-companion.ts`) und den Monatslauf (`server/modules/private-run.ts`) auf dieselbe Empfängerprüfung umstellen. Rechnungsempfänger zum Leistungszeitpunkt, heutige Berechtigung und bestätigten Zustellweg einzeln prüfen. Eine abweichende Anschrift erfordert eine Klärung. Für ein reines Rechnungspostfach nur die freigegebenen Belege anzeigen. Papierausgabe als eigenen Weg nachhalten.

**Abnahme**

- [ ] Bei einer minderjährigen Testperson erhalten zwei Sorgeberechtigte unterschiedliche Rechte. Nur die für die Rechnung bestimmte und aktuell berechtigte Person darf sie abrufen. Eine reine Terminfreigabe reicht nicht. Beide Postfächer bleiben frei von Sitzungsnotizen.
- [ ] Ein Widerruf zwischen Vorschau und Versand verhindert die Freigabe. Ein späterer Widerruf sperrt den nächsten Abruf. Bei Empfängerwechsel bleiben die früher ausgestellte Rechnung und das Abrufprotokoll unverändert. Ein erneuter Zustellversuch erzeugt keine neue Rechnung.

### 25 · Kürzungen je Rechnungsposition klären

**Umfang** · Den bisherigen Bescheid pro Rechnung und Zusage (`shared/private-funding.ts`) um die Zuordnung zu einzelnen Leistungen erweitern. Ein geprüftes Original mit den betroffenen Positionen verbinden. Teilbescheide, Kürzungsgrund, Rückfrage, Frist, Antwort und Berichtigung verfolgen. Aus freigegebenen Angaben ein Schreiben an den gewählten Empfänger vorbereiten.

**Abnahme**

- [ ] Zwei Positionen zu 100 € und 50 € ergeben im Test bei 70/30-Aufteilung 105 € und 45 € erwartete Erstattung. Bei 95 € und 45 € ordnet die Praxis die fehlenden 10 € ausschließlich der zweiten Position zu. Eine Nachzahlung von 10 € schließt die Rückfrage genau einmal.
- [ ] Die Praxisforderung bleibt bei vollständiger Zahlung 0 € und ohne Zahlung 150 €. Weder ein neuer Bescheid noch die Rückfrage löst automatisch eine Mahnung oder eine Zahlung aus. Ein geänderter Beleg verlangt einen erneuten Abgleich.

### 26 · Rechnungsvorlagen, GiroCode und optionaler Bankabruf

**Umfang** · Je abrechnender Praxis ein versioniertes Profil mit Briefkopf, Zahlungsziel, Bankverbindung und Nummernkreis führen. Auf Wunsch einen GiroCode mit Betrag und neutraler Rechnungsreferenz ausgeben. Als getrennte zweite Stufe Kontoumsätze über einen vereinbarten Anbieter lesend in die bestehende Abgleichsvorschau (`shared/private-accounts.ts`) übernehmen. Der CSV-Weg bleibt eigenständig nutzbar.

**Abnahme**

- [ ] Zwei Profile mit unterschiedlichen Konten liefern je einen Beleg. Ein unabhängiger Leser bestätigt Empfänger, IBAN, Centbetrag und Referenz. Der Code enthält weder Diagnose noch Patientennamen oder Sitzungstext. Ein Profilwechsel verändert alte PDFs nicht.
- [ ] Derselbe synthetische Umsatz aus CSV und Bankabruf wird einmal verbucht. Bei unklarer Zuordnung ist eine Entscheidung erforderlich. Abgelaufene Zustimmung stoppt weitere Abrufe. Für den direkten Abruf die Anbieterprobe mit Kontotrennung, Wiederholung und Widerruf gesondert dokumentieren.

### 27 · Gruppen über eine Behandlungsserie führen

**Umfang** · Die Gruppentermine (`shared/therapy-group.ts`) um eine fortlaufende Mitgliederliste mit Ein- und Austrittsdaten und eine Anwesenheitsübersicht ergänzen. Gruppengröße nach Raum, Konfiguration und freigegebenem Leistungsprofil begrenzen. Je Person eigene Zusage, Teilnahme, Einzelnotiz und mehrere geprüfte Positionen aus 22 ermöglichen. Mit dem Tagesabgleich aus 21 verbinden.

**Abnahme**

- [ ] Eine Serie mit sechs Plätzen enthält ab dem dritten Termin eine nachgerückte Person. Frühere Protokolle bleiben unverändert. Bei fünf Anwesenden entstehen fünf individuelle Sitzungsabschlüsse. Eine zweite Position für eine Person erhöht die Zahl der Sitzungen nicht.
- [ ] Bei einem synthetischen Profil mit acht Plätzen und geeignetem Raum lässt sich Platz acht vergeben. Ein neunter Platz oder ein zu kleiner Raum wird zurückgewiesen. Die Aktenkopie enthält keine Namen, Antworten oder Einzelnotizen anderer Gruppenmitglieder.

### 28 · Externe Testaufträge und Ergebnisübernahme

**Umfang** · Die [Testdiagnostik](testdiagnostik-privatpraxis.md) um einen dokumentierten Importweg für einen ausgewählten Anbieter ergänzen. Auftrag, pseudonyme Fallkennung, Fassung, Beurteilungsperson, Erhebungstag, Normstand und Ergebnis abgleichen. Angebote anhand zugänglicher Testschnittstelle und Nutzungsrechten auswählen. Die manuelle Übertragung bleibt möglich.

**Abnahme**

- [ ] Ein synthetischer Auftrag liefert genau einen geprüften Befund. Doppelte Rückgabe, fremde Kennung, unzulässige Norm oder abgelaufene Berechtigung erzeugen keinen weiteren Befund. Ergebnisse von Eltern und Lehrkräften bleiben getrennt. Nur ausdrücklich freigegebene Werte gelangen in den Bericht.
- [ ] Für die ausgewählte Anbieterversion eine dort erzeugte Rückgabe unabhängig nachrechnen und die zulässige Nutzung belegen. Bis dahin den lokalen Test ausdrücklich als Simulation kennzeichnen.

### 29 · Schreibassistenz mit überprüfbaren Korrekturen

**Umfang** · Die vorhandenen [Entwürfe](psychotherapie-praxis.md#8-lokaler-assistent) um eine Gegenüberstellung von Quelle, Vorschlag und übernommener Fassung erweitern. Verwechslungen von Personen, Zeitpunkten, Verneinungen und Vermutungen in der Prüfung markieren können. Übernahme oder Verwerfen je Abschnitt ermöglichen. Modellstand und Korrekturzeit ohne Gesprächsinhalte auswerten.

**Abnahme**

- [ ] Die Behandlung kann in einem synthetischen Entwurf zwei vertauschte Personen und eine ausgelassene Verneinung direkt an der Quelle prüfen und korrigieren. Verworfene Aussagen gelangen weder in die Akte noch in den Bericht. Bei Modellausfall bleibt die manuelle Dokumentation möglich.
- [ ] Die [20 Fallpaare](session-protocol.md) auf Zielhardware mit und ohne Assistenz bearbeiten. Vorher mit der Praxis Qualitätsgrenzen und die angestrebte Zeitersparnis festlegen. Unabhängige Beurteilende bewerten die Ergebnisse verblindet. Medianzeit einschließlich Korrekturen, Auslassungen und unbelegte Aussagen getrennt ausweisen. Bei verfehlten Kriterien bleibt die Assistenz ausgeschaltet.

### 30 · Betreuter Probebetrieb und Freigabe je Standort

**Umfang** · Auf Basis der [Betriebsprobe](betriebsprobe-privatpraxis.md) eine Übersicht der eingesetzten Module, ihrer Versionen, der zuständigen Personen und der verknüpften Nachweise bereitstellen. Zwischen lokal geprüft, extern bestätigt, abgelaufen, gesperrt und nicht eingesetzt unterscheiden. Für betroffene Änderungen die erneute Prüfung anzeigen. Für den Support eine Vorschau der freizugebenden technischen Angaben bereitstellen.

**Abnahme**

- [ ] Zwei Standortprofile verwenden unterschiedliche Dienste. Ein abgelaufener Videonachweis sperrt den betreffenden Videoablauf. Präsenztermine im zweiten Profil bleiben nutzbar. Eine lokale Simulation kann keine externe Bestätigung erzeugen. Das Supportpaket enthält weder Akteninhalte noch Kontaktangaben oder Zugangsdaten.
- [ ] Ein Team am Zielstandort bearbeitet einen vollständigen Monat mit synthetischen Fällen einschließlich Update, Ausfall, Rückkehr zur vorherigen Version und erneuter Wiederherstellung. Es gleicht Belege, Salden, Kontingente und entzogene Rechte ab. Für jeden eingesetzten Dienst werden offene Punkte, Verantwortliche und Entscheidung dokumentiert. Die Software erteilt keine automatische Freigabe für echte Daten.

## Regionale und betriebliche Aufgaben

| Reihenfolge | Ziel und Abnahmekriterium |
| --- | --- |
| Regional · QS ambulante Psychotherapie | Für betroffene Praxen in [Nordrhein und Westfalen-Lippe](https://www.kvno.de/praxis/qualitaet/qs/ambulante-psychotherapie) Fallauswahl, Bögen, quartalsweisen DeQS-Export und Rückmeldung prüfen. Vor einem betroffenen Pilotstandort einplanen. |
| Durchgehend · Betrieb | Externe Fachprüfung, Pilotstandort, Datenschutzprüfung, Schulung, Support, Verantwortliche für Quartalsupdates, Korrekturverfahren und dokumentierten Wiederanlauf organisieren. |
