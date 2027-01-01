# OpenHealth Zulassungsportal

Die deutsche Fumadocs-Website bündelt [Planung](content/docs/planung.mdx), [Prüfliste](content/docs/germany/index.mdx), [KBV-Unterlagen](content/docs/einreichung.mdx), [Sicherheitskonzept](content/docs/sicherheitskonzept.mdx), [Datenschutz](content/docs/datenschutz.mdx), [Lizenzverzeichnis](content/docs/abhaengigkeiten.mdx), [Teststrategie](content/docs/teststrategie.mdx) und [Deployment](content/docs/deployment.mdx). Der veröffentlichte Prüfstand dokumentiert interne Arbeit mit synthetischen Fällen. Ausgefüllte Nachweise, Zugangsdaten und Daten einzelner Standorte bleiben außerhalb des Projekts.

## Lokal starten

Node.js 24 und npm im OpenHealth-Checkout verwenden. Der Build liest die Projektquellen aus dem übergeordneten Verzeichnis. Das Portal hat ein eigenes Lockfile und benötigt weder die laufende Anwendung noch eine Datenbank.

```sh
cd zulassung
npm ci
npm run dev
```

Die [Entwicklungsvorschau](http://127.0.0.1:3102/) lädt Änderungen an MDX-Dateien. Nach Änderungen an Prüfbefunden, Manifesten oder dem Lockfile der Anwendung die Vorbereitung erneut ausführen und die Vorschau neu starten.

## Export prüfen

Ebenfalls in `zulassung/` ausführen.

```sh
npm run build
npm run typecheck
npm run check
python3 -m http.server 3129 --bind 127.0.0.1 --directory out
```

Der [statische Export](http://127.0.0.1:3129/) enthält lokal ausgelieferte Schriften, einen Fumadocs-Suchindex und die Downloads. Der Test kontrolliert interne Links, Anker, Suche, Navigation, Statuszahlen und die Übereinstimmung der Belege mit den Quelldaten. Für den zusätzlichen Browsertest nach dem Build `npm run check:browser` aufrufen. Bei einer separaten Playwright-Installation `PLAYWRIGHT_MODULE` auf die absolute Moduldatei setzen. Für installiertes Chrome zusätzlich `BROWSER_CHANNEL=chrome` setzen. Der Test verwendet eine eigene lokale Vorschau.

## Inhalte und Belege pflegen

- Die [Navigation](lib/source.ts) ordnet die Hauptkapitel. Die fünf Verfahrensgruppen und die Reihenfolge der Fachkapitel stehen in [germany/meta.json](content/docs/germany/meta.json). Unter `/germany/` bleiben die bisherigen Pfade und Prüfkennungen erhalten. Überschriften der Ebene zwei ergeben auf diesen Seiten aufklappbare Abschnitte.
- Pro Kennung in der [Prüfliste](content/docs/germany/index.mdx) eine Überschrift der Ebene drei mit Projektstand, Prüffrage, Befund, nächstem Schritt und Fundstellen anlegen. Fundstellen an die geprüfte Fassung binden. Im Fachkapitel genau eine Nachweiszeile mit identischem Status, Zeitpunkt, Zuständigkeit und Beleg anlegen. Bei neuer Bewertung auch Prüftag, Versionsangaben, Kontrollsummen, Testannahmen und Berichtsstand nachziehen. Externe Entscheidungen bleiben getrennt.
- `npm run prepare:docs` erzeugt das Handbuch, das Register, die Prüfmappe zum Ausfüllen und die technischen Verzeichnisse. [germany.mjs](scripts/germany.mjs) liest die [Prüfmatrix](../docs/heilmittelverordnung-pruefmatrix.md), die [Einzelbefunde](../docs/heilmittelverordnung-abnahme.md) und die Tests für Muster 13. Die Eingabedateien unter `docs/` werden auch von der technischen Katalogprüfung verwendet. Die Seite `germany/hmv-cases.mdx` wird erzeugt.
- Die [Protokollkennungen und Prüfsummen](scripts/protocol-export.json) stammen aus dem Export des Entwicklungslabors. Bei einer neuen Prüfung zusammen mit dem Laufbericht aktualisieren. Das öffentliche Repository enthält nur einen Teil der damaligen Testwerkzeuge.
- Bei DMP-Änderungen die [Laborprüfung](../docs/dmp.md) wiederholen und die [Fallnummern und Originalseiten](../docs/dmp-prueffaelle.json) mit dem [Laufbericht](../docs/dmp-schema-bericht.json) und den Prüfsummen abgleichen. Nur leere Formulare und technische Belege veröffentlichen.
- [inventory.mjs](scripts/inventory.mjs) prüft das Root-Manifest gegen das zugehörige Lockfile. Jeder Installationspfad ergibt eine Tabellenzeile, auch für optionale Plattformen. Die Metadaten ersetzen keine Lizenzprüfung der ausgelieferten Artefakte. Die Dateien in `generated/` und `public/downloads/` werden beim Build neu erzeugt.
- Vor einer Einreichung die veröffentlichten Originalquellen fachlich gegenprüfen. Dazu gehören die Verfahrensversionen, das Zielquartal, Rechtsstand, Fristen und Gebühren.

## Zulassungsakte pflegen

Die einzige Tabelle in [zulassungsakte.mdx](content/docs/zulassungsakte.mdx) liefert die Profilansicht, die Volltextsuche, das Handbuch und beide CSV-Exporte. Kennungen stabil halten und neue Einträge mit einem internen Kapitellink versehen. Das Profil `Basis` ist in jeder Auswahl enthalten. Ohne JavaScript erscheint die vollständige Liste.

[akte.mjs](scripts/akte.mjs) liest außerdem die KBV-Themen, den QMS-Abgleich und die Arbeitsblätter aus den Fachkapiteln. Bei Änderungen der Tabellenköpfe, Spalten, Anzahlen oder Profile die Verarbeitung und die Prüfungen in `scripts/check.mjs` und `scripts/browser.mjs` anpassen. Nur leere Formulare oder synthetische Beispiele einchecken. Keine personenbezogenen oder internen Nachweise in den Export aufnehmen.

## KVDT-Nachweise aktualisieren

Das Register verwendet zehn Satztabellen und die Funktionskennungen der Katalogkapitel 2 bis 7. Die [Quellenliste](lib/data/kvdt-quellen.json) enthält die fünf geprüften PDF-Fassungen. Die Portal-Builds arbeiten offline mit dem [Index](lib/data/kvdt-index.json). Weder die PDFs noch lizenzierte Stammdateien ins Repository legen.

Zur Gegenprüfung die fünf PDF-Dateien der verzeichneten Fassung unter ihren Originalnamen lokal in einem eigenen Ordner bereithalten. Getestet mit Python 3.12, pypdf 6.21.4 und pdfplumber 0.11.9. Im Verzeichnis `zulassung` ausführen.

```sh
python3 scripts/kvdt-index.py /pfad/zum/pdf-ordner > generated/kvdt-vergleich.json
diff -u lib/data/kvdt-index.json generated/kvdt-vergleich.json
node --test scripts/kvdt*.test.mjs
```

Der Import stoppt bei geänderter Prüfsumme. Die Extraktion hängt von Seiten, Spaltenpositionen und Überschriften ab. Bei einem neuen Quartalsstand alle drei gegen die aktuelle Fassung prüfen. Feldpositionen bestehen aus vierstelliger FK, Feldart, Vorkommen und Hierarchiestufe. Mehrfach vorkommende FK müssen ihren Pfad behalten. Die in [kvdt.mjs](lib/kvdt.mjs) hinterlegte erste Kennung eines Arbeitsbereichs bestimmt die Zuordnung bis zum nächsten Bereich. IDs in Dokumentreihenfolge erhalten. Änderungen an Antragsfeldern, Prüfpaketen, Versions- und Zeitbezügen, Feldlabor, Belegen und Tests zusammen nachziehen.

Zusätzlich aus dem Projektstamm mit installierten Anwendungsabhängigkeiten `npm run test:interfaces -- kvdt` und `node --import tsx zulassung/scripts/kvdt-abgleich.mjs` ausführen. Die zweite Probe vergleicht den synthetischen 0101-Ausschnitt des tatsächlichen Encoders mit dem Feldindex. Bei Änderung der Lücke Befund und Erwartung nach fachlicher Gegenprüfung aktualisieren.

## Veröffentlichen

Nur den Inhalt von `out/` am Stamm eines eigenen HTTPS-Hosts veröffentlichen. Die [Gateway-Anleitung](../deploy/README.md#zulassungsportal) beschreibt DNS, Weiterleitungen und Gegenproben. Bei einem Hostwechsel [lib/site.mjs](lib/site.mjs), Gateway, CI und `OPENHEALTH_ZULASSUNG_URL` für die [Entwicklerdokumentation](../developer-docs/README.md) gemeinsam aktualisieren. Die [CI](../.github/workflows/developer-docs.yml) baut beide Websites getrennt.
