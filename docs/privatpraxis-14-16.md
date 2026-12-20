# Zahlungsabgleich, Übergaben und Verträge

Laborstand vom 20. Dezember 2026 für die [Pakete 14 bis 16](roadmap-privatpraxis.md#pakete-14-bis-20). Ausschließlich synthetische Testfälle verwenden. Der [Monatsabschluss](monatsabschluss-privatpraxis.md) beschreibt die Schritte bis zur Rechnung.

## 14 · Bankabgleich und Mahnlauf

Im Rechnungsbereich unter „Bankabgleich über mehrere Akten“ eine Datei mit Kopfzeile laden. Semikolon, Komma oder Tabulator wählen. Buchungsdatum, Buchungs-ID, Rechnungsbezug, Eurobetrag und bei Bedarf Ursprungs-ID zuordnen. Die Importregeln (`shared/private-accounts.ts`) verarbeiten bis zu 250 Zeilen je Import. Jede Buchungs-ID muss praxisweit eindeutig sein. Bei mehreren Konten die jeweilige Kontokennung voranstellen.

```csv
Tag;Schlüssel;Verwendungszweck;Euro;Vorher
2026-12-01;K1-43;Sammelzahlung;180,00;
2026-12-01;K1-44;Unklar;12,00;
```

1. Nach der Prüfung für K1-43 zwei Teilbeträge mit den tatsächlichen Rechnungsnummern der Testakten eintragen. 100,00 € und 80,00 € müssen zusammen den Umsatz ergeben. K1-44 zurückstellen.
2. Erneut prüfen und die Buchungen bestätigen. Bei Wiederholung des gleichen Imports werden 0,00 € zusätzlich verbucht. Die Praxis kann ungeklärte Umsätze später ohne Datei laden und zuordnen. Die Warteliste speichert die benötigten Felder verschlüsselt.
3. Für eine Rückbuchung eine neue Buchungs-ID, den negativen Teilbetrag, die betroffene Rechnungsnummer und die ursprüngliche Buchungs-ID K1-43 angeben. Der Teilbetrag muss vollständig zu einer früheren Buchung passen. Die andere Rechnung bleibt ausgeglichen.
4. Unter „Mahnlauf für die Praxis“ die Fälligkeiten prüfen. Bei Raten zählt nur der überfällige Anteil abzüglich der seit Planbeginn geleisteten Zahlungen. Aktive Sperren, Widersprüche und laufende Übergaben bleiben ausgeschlossen. Nach Auswahl der Rechnungen und der neuen Zahlungsfrist prüft der Server die Vorschau erneut. Geänderte Fälle werden übersprungen.

Die Freigabe erstellt die Schreiben zum PDF-Abruf. Der Versand erfolgt separat. Die direkte Bankanbindung bleibt eine optionale Erweiterung.

## 15 · Übergaben getrennt prüfen

### Verrechnungsstelle

Unter „PAD · Privatrechnungen“ Monat, Mitgliedsnummer und Datenträgernamen eingeben. Das [PAD-Profil vom April 2011](https://www.pvs.de/fileadmin/Downloads/PAD/PAD-Schnittstellenbeschreibung.pdf) verwendet 128 Byte pro Satz und CP850. Die Vorschau kennzeichnet ungeeignete Positionen. Das Profil ist auf unbezahlte steuerfreie Privatrechnungen ohne Vorbuchungen und auf bewertete Ziffern ohne zusätzliche Angaben begrenzt.

- Nur geprüfte Fälle freigeben. Die Praxis speichert die Datei lokal und organisiert die Übergabe. „Eingereicht“ ist der von der Praxis bestätigte Stand. Die Anwendung lädt keine Datei zu einem Dienst hoch.
- Übergabekennung, Dateiversion und SHA-256-Prüfsumme mit der Teststelle abgleichen. Je Rechnung die Rückmeldung mit Referenz erfassen. Bei Rückweisung den Grund dokumentieren. Eine korrigierte Übermittlungsanschrift kann erneut freigegeben werden. Die Rechnung selbst bleibt unverändert. Andere Fehler erfordern eine gesonderte Prüfung.
- Die lokale Gegenprobe liest die PAD-Sätze, prüft die Beträge und simuliert zwei Annahmen und eine Rückweisung. Nur die korrigierte Übermittlung wird erneut angeboten. Eingereichte und angenommene Fälle sind für eigene Mahnungen gesperrt.

### Steuerkanzlei

Unter „DATEV · Buchungsstapel“ Monat, Beratungs- und Mandantennummer sowie die mit der Kanzlei vereinbarten Konten eintragen. Das lokale Profil für steuerfreie Belege verwendet [EXTF 700/21](https://developer.datev.de/de/file-format/details/datev-format/format-description/header) in [Version 13](https://developer.datev.de/de/file-formats/details/datev-format/format-description/booking-batch) mit Windows-1252. Die Belegnummer steht in Belegfeld 1. Das Storno nennt zusätzlich die ursprüngliche Rechnung. Die lokale Gegenprobe umfasst Rechnung, Teilzahlung, Storno und Erstattung ohne Therapietexte.

**Offene Abnahme** · Für beide Formate fehlen die Testimporte bei einer externen Verrechnungsstelle und einer Steuerkanzlei. Vor einem Einsatz Profil und Konten vereinbaren, Versionsstände und Prüfsummen festhalten und die importierten Beträge sowie Rückmeldungen vergleichen. PADneXt ist kein Bestandteil dieser Probe.

## 16 · Vertragsakte und Ausfälle

Unter „Finanzen“ das Honorar mit Ausfallbetrag und Fundstelle dokumentieren. Unter „Kinder und Jugendliche“ Bezugspersonen und Einwilligungen einzeln erfassen. Danach „Vertragsakte und Ausfälle“ öffnen.

1. Die übernommene [Aufnahme](patientenaufnahme.md) oder den Behandlungsfall und die Honorarvereinbarung auswählen. Absagefrist, Vertragsparteien, Rechnungsempfänger, Anschrift und Fundstelle der unterschriebenen Fassung hinterlegen. Die Unterschrift selbst verbleibt am angegebenen Ablageort.
2. Je Bezugsperson und Inhaltsart eine Freigabe mit gültiger Einwilligung wählen. Die Rolle als Vertragspartner oder Rechnungsempfänger allein erteilt keine Dokumentrechte. Die Rechte bei jeder neuen Fassung erneut festlegen. Beim Bereitstellen und beim Abruf werden aktuelle Vertragsrechte und Einwilligung geprüft.
3. Frühere Fassungen bleiben einsehbar. Der Monatslauf (`server/modules/private-run.ts`) verwendet den Rechnungsempfänger der am Leistungstag gültigen Fassung. Ein Wechsel entwertet die offene Vorschau.
4. Vor einer Ausfallentscheidung den tatsächlichen Absagezeitpunkt, die Frist und die Ersatzbelegung kontrollieren. Die Berechnung verwendet die Zeitzone Europe/Berlin und die vor der Absage dokumentierte Fassung. Nach Terminende kann die Praxis einen begründeten Ausfall einmal als Leistung vormerken. Dabei entsteht keine Sitzung, Therapieeinheit oder automatische Rechnung.

Die Integrationstests für die drei Pakete (`server/modules/therapy-work.test.ts`) und der Test zum Empfängerwechsel (`server/modules/private-therapy.test.ts`) verwenden ausschließlich synthetische Fälle.
