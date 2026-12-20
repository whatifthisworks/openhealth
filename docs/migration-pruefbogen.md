# Prüfbogen für einen Systemwechsel

[Zur Migrationsroadmap](https://docs.openhealth.whatifthis.works/start/migration/) · Für jede Richtung und Formatfassung eine eigene Kopie anlegen. Nur synthetische Testfälle verwenden. Keine Praxisexporte, Zugangsdaten oder identifizierenden Protokolle anhängen.

**Richtung** · ☐ Fremdsystem → OpenHealth · ☐ OpenHealth → Fremdsystem

**Produkt, Version und Testdatum** · …

## 1 · Vor der Entwicklung klären

| Frage an Praxis und Anbieter | Vereinbarung |
| --- | --- |
| Welche Software, Version, Module und welches Dateiformat liefert die Quelle? | … |
| Welche Version und Importvorlage erwartet das Ziel? | … |
| Wer stellt leere Vorlagen, Felddefinitionen, Wertelisten und einen synthetischen Testexport bereit? | … |
| Gibt es eine zurücksetzbare Testumgebung, ein Zeitfenster, Gebühren oder einen verpflichtenden Importservice? | … |
| Welche Kennungen bleiben bei erneutem Export stabil? Was passiert im Ziel bei gleicher Nummer? | … |
| Wie werden Korrekturen, Absagen, Löschungen und spätere Einträge erkannt? | … |
| Was muss nach dem Wechsel bearbeitbar sein? Was darf lesbar im Archiv bleiben? | … |
| Wie kontrollieren wir das Ergebnis unabhängig im Ziel? Wer entscheidet über Abbruch und Wiederanlauf? | … |

## 2 · Abdeckung vereinbaren

Je Zeile **strukturiert**, **nur lesbar**, **ausgeschlossen** oder **offen** eintragen. Kritische Lücken vor der Freigabe klären. Zeilen für einzelne Felder kopieren. Die Beispielzeile beschreibt ein erfundenes Format.

| Datenart oder Quellfeld | Ziel und Regel | Status | Verlust, Test oder offene Frage |
| --- | --- | --- | --- |
| Beispiel · GebDat | birthDate, TT.MM.JJJJ → JJJJ-MM-TT | strukturiert | Ungültiger Schalttag wird zurückgestellt. |
| Personen und Kennungen | … | offen | Doppelte Namen, führende Nullen |
| Termine und Ressourcen | … | offen | Zeitzone, Raum, Personal, Absagen |
| Einträge und Berichtigungen | … | offen | Verfasser, Zeit, Vertraulichkeit |
| Dokumente und Versionen | … | offen | Dateiprüfsumme, Aktenbezug, Leserechte |
| Verordnungen und Sitzungen | … | offen | Restmenge, Nachweise, Modulversion |
| Abrechnung und offene Vorgänge | … | offen | Unbeabsichtigte Forderungen ausschließen |

## 3 · Ergebnis je Testlauf

**Regelpaket, Testfall und verantwortliche Rollen** · …

Pro Datenart eine Zeile ausfüllen. Die Summe der fünf Entscheidungen muss der Quellenzahl entsprechen. Getrennt dokumentieren, wie viele Zielobjekte bei Aufteilung oder Zusammenführung erwartet werden.

| Datenart | Quelle | Neu | Vorhanden | Geändert | Nur Archiv | Zurückgestellt | Ziel Soll / Ist |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| … | … | … | … | … | … | … | … |

- [ ] Die Vorschau verändert keine Fachdaten. Bei veränderter Quelle, Zuordnung, Regel oder Zielauswahl verfällt die Freigabe.
- [ ] Ein zweiter Lauf erzeugt keine Dubletten. Ein ungeklärter Zielimport wird vor einem erneuten Versuch im Ziel geprüft.
- [ ] Ein unabhängiger Vergleich bestätigt Inhalte, Beziehungen, Originaldateien und Zugriffsgrenzen. Kein ausgeschlossener Wert gelangt ins Übergabepaket.
- [ ] Der lokale Lauf funktioniert ohne Modell und externe Verbindung. Es entstehen keine unbeabsichtigten Aufgaben, Nachrichten oder Buchungen.
- [ ] Das Team hat Abbruch und Wiederanlauf einschließlich eines nachträglich erfassten Vorgangs geprobt. Gemessene Ausfallzeit und vereinbarte Grenze sind dokumentiert.

**Entscheidung für diese Richtung** · ☐ offen · ☐ im Labor geprüft · ☐ im Ziel bestätigt

**Umfang, Einschränkungen, offene Punkte, zuständige Rolle und Nachtest** · …

Eine Freigabe für den Praxisbetrieb erfolgt separat. Die Gegenrichtung benötigt ihren eigenen Nachweis.
