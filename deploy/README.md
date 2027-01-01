# OpenHealth auf Dokploy

Als Docker Compose aus dem öffentlichen Git-Repository auf main mit dem Pfad
`./compose.gateway.yaml` bereitstellen. Auf dem Zielserver müssen das externe
Netz `dokploy-network`, die Traefik-Einstiegspunkte `web` und `websecure` und
der Zertifikatsresolver `letsencrypt` vorhanden sein. Die Hosts werden über
Labels konfiguriert. In Dokploy keine zusätzlichen Domain-Router erzeugen.

- [Entwicklerdokumentation](https://docs.openhealth.whatifthis.works/) mit englischen Anleitungen und API-Referenz.
- [Zulassungsportal](https://governance.openhealth.whatifthis.works/) mit deutschen Prüfunterlagen, Sicherheitskonzept und Lizenzverzeichnis.
- https://demo.openhealth.whatifthis.works/ öffnet die Startseite mit erfundenen Terminen und Aufgaben.
- https://designsystem.openhealth.whatifthis.works/ zeigt die UI-Komponenten der OpenHealth-App.

Für jeden Host einen DNS-A-Eintrag ohne Proxy auf den Dokploy-Server setzen.
Vor dem ersten Aufruf HTTPS prüfen. Designsystem und Zulassungsportal
verwenden jeweils einen eigenen TLS-Router für ihr Zertifikat.

## Zulassungsportal

Der Build in `deploy/Dockerfile` installiert die Pakete aus
`zulassung/package-lock.json`. Er erzeugt die Nachweise und die Lizenzliste
aus dem Quellstand der Anwendung. Nur der geprüfte statische Export
`zulassung/out/` wird für diesen Host nach `/srv/zulassung` kopiert.
Der Build der Entwicklerdokumentation verwendet
`OPENHEALTH_ZULASSUNG_URL=https://governance.openhealth.whatifthis.works`
für den Link zum Portal.

Vor der Umstellung den DNS-Eintrag für das Portal einrichten. Caddy leitet
bisherige Links unter `/germany/` sowie `/downloads/germany-*` auf der
Docs-Domain dauerhaft weiter. Pfad und Abfrageparameter bleiben erhalten.
Nach dem Deployment die Zieladresse im `Location`-Header, die Suche im Portal
und den CSV-Download prüfen.

```sh
curl -I 'https://docs.openhealth.whatifthis.works/germany/kbv/?probe=1'
curl -IL 'https://docs.openhealth.whatifthis.works/downloads/germany-pruefregister.csv'
```

## Website und Umfrage umziehen

Die [Projektwebsite](https://github.com/whatifthisworks/openhealth-website)
hat einen eigenen Build und ein eigenes Compose-Projekt. Vor dem Wechsel
die [Anleitung zur Übernahme des Umfragevolumes](https://github.com/whatifthisworks/openhealth-website/blob/main/deploy/README.md)
lesen. Der bisherige Pfad `./compose.dokploy.yaml` bleibt während der Umstellung
nutzbar. Er baut die Website aus einem festen Commit des neuen Repositories
und verwendet weiterhin das bestehende Volume und den bisherigen Router.

Nach der Umstellung nur `./compose.gateway.yaml` für Demo, Dokumentation,
Zulassungsportal und Designsystem verwenden. Diese Konfiguration bindet keine Umfragedaten ein.
Den alten Website-Container stoppen und das bisherige Volume erhalten.
Die Website und ihr Adminpasswort werden anschließend nur im neuen Projekt
verwaltet.

## Designsystem

Mit `npm run design-system` die lokale Vorschau auf Port 5176 starten.
`npm run build:design-system` erzeugt ausschließlich den Katalog unter
`dist/design-system/`. Caddy akzeptiert dafür GET und HEAD. Nach dem Deployment
den Link unter „Go deeper“ und im Abschnitt „Design system“ auf der Seite
`/contributing/` prüfen und in der Vorschau ein Codebeispiel öffnen.

## Online-Demo

Die Vite-Variante `public-demo` erzeugt die Beispieldaten im Browser. Es gibt
weder eine Anmeldung noch eine Praxis-API. Caddy akzeptiert nur GET und HEAD.
Die lokale Entwicklerinstallation mit `npm run demo` bleibt davon unabhängig.

Zum lokalen Testen im Hauptverzeichnis `npm run demo:public` starten und
[Port 5175](http://127.0.0.1:5175/) aufrufen. `npm run build:demo` erzeugt
den statischen Export unter `dist/public-demo/`.

Mit `?fachbereich=klinik` startet die Stationsübersicht. Über `?modul=patientenkurve`,
`?modul=ki-praxisempfang` oder einen anderen Modul-Slug öffnet sich die zugehörige
Leseansicht. Die Fallbeispiele und die KI-Vorschläge sind vorgegeben.
Über [Erweiterungen](https://demo.openhealth.whatifthis.works/?ansicht=module)
lassen sich alle 32 Beispiele öffnen. 13 Module haben eigene Ansichten. Für die
übrigen 19 enthält `web/src/demo-workflows.ts` jeweils einen fiktiven Fall
mit zwei Entscheidungen und einer Ergebnisvorschau. Zum Beispiel lässt sich
bei [Privatabrechnung](https://demo.openhealth.whatifthis.works/?modul=privatabrechnung)
eine Teilzahlung zuordnen oder zurückstellen. „Schritt zurück“ wechselt zur
vorherigen Auswahl. „Neu starten“ und das Schließen des Dialogs verwerfen
den Ablauf. Die Auswahl bleibt nur im Arbeitsspeicher des Browsers.

Der Modulkatalog zeigt außerdem die Formularfelder der Website. `web/src/demo-modules.json` enthält dafür die Felder
`name`, `slug`, `area`, `keywords`, `version`, `description` und `forms` je Modul aus
`content/modules.json` des Website-Repositorys. Ein Beispiel aktiviert keine
Erweiterung auf dem Server.

Nach dem Build prüft `node --test web/demo-examples.browser.mjs scripts/dmp-demo-browser.mjs`
die Ansichten mit Playwright. Mit `DEMO_URL=https://demo.openhealth.whatifthis.works/`
laufen dieselben Lesetests gegen die veröffentlichte Demo.

Beim Wechsel vom bisherigen Dokploy-Stack die alten Datenbank- und
Schlüsselvolumes geschützt aufbewahren und ihre Aufbewahrungsfristen prüfen.
Die statische Demo bindet sie nicht ein. Die bisherigen Dienste für Praxis,
Anmeldung und Datenbanken werden für die öffentlichen Seiten nicht mehr benötigt.

Nach dem Deployment die Website, die direkte Doku-URL
`/api/reference/pilot/previewManifest/` sowie Tagesplan, Aufgaben und Kalender auf der Demo-Domain
prüfen. Die Demo muss ohne Konto starten und darf keine Schreibaktionen anbieten. Unter `/api/v1/me`, `/admin/` und
`/realms/openhealth/` darf keine Anwendung erreichbar sein.
