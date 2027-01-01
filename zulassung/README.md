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

## Veröffentlichen

Nur den Inhalt von `out/` am Stamm eines eigenen HTTPS-Hosts veröffentlichen. Die [Gateway-Anleitung](../deploy/README.md#zulassungsportal) beschreibt DNS, Weiterleitungen und Gegenproben. Bei einem Hostwechsel [lib/site.mjs](lib/site.mjs), Gateway, CI und `OPENHEALTH_ZULASSUNG_URL` für die [Entwicklerdokumentation](../developer-docs/README.md) gemeinsam aktualisieren. Die [CI](../.github/workflows/developer-docs.yml) baut beide Websites getrennt.
