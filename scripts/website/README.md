# Öffentliche Produktdaten

Die [Website](https://github.com/whatifthisworks/openhealth-website) wird separat gebaut. Im OpenHealth-Hauptverzeichnis erzeugt `node scripts/website/export.mjs` die öffentlichen Daten in `output/website/`. Dafür sind weder die Website noch eine Datenbank erforderlich.

- `sync-roadmap.mjs` liest die Projektversion, `ROADMAP.md`, `docs/roadmap-10-20.md` und `docs/roadmap-stand.md`. Es prüft die Etappen und den Entwicklungsstand vor dem Export nach `roadmap.json`.
- `sync-modules.mjs` verarbeitet `shared/module-catalog.json` und die Modulmanifeste. Es prüft Abhängigkeiten, Adressen und Berechtigungen. Fehlt der gemeinsame Katalog im Quellstand, lässt der Export `modules.json` aus. Die Website behält dann ihren veröffentlichten Stand. Fehler in einem vorhandenen Katalog brechen den Abgleich ab.

Beide Einzelskripte unterstützen `--check` zum Vergleich mit einem vorhandenen Export. Der [Website-Workflow](https://github.com/whatifthisworks/openhealth-website/actions/workflows/sync.yml) liest den Hauptzweig täglich oder auf manuellen Aufruf. Er synchronisiert auch die Offline-Anleitung für die Browserprüfung. Der Hauptzweig benötigt keinen Schreibzugriff auf das Website-Repository.
