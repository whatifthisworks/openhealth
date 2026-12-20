# Radiologie · MRT vom Auftrag bis zur Freigabe

**Laborversion 1.0.0. Ausschließlich synthetische Fälle in einer getrennten Testinstallation verwenden.**
Das Modul dokumentiert die Schritte einer MRT-Untersuchung. Mit dem optionalen Orthanc-Testarchiv lassen sich synthetische Bildserien direkt neben dem Befund in OHIF betrachten. Es gibt keine Geräteansteuerung, medizinische Prüfung oder rechtsverbindliche Signatur. Der Viewer ist ausschließlich für Übungen vorgesehen.

## Einrichten

1. Als Praxisleitung unter **Module → Radiologie** die Version prüfen, installieren und aktivieren. Der reguläre Demostart aktiviert das Modul nicht automatisch.
2. Unter **Einstellungen** bei Bedarf eigene Testrollen anlegen. Nur die Praxisleitung erhält automatisch alle Rechte. Die Praxis muss das Recht für die ärztliche Freigabe gezielt vergeben. OpenHealth prüft die Berechtigung des Kontos und keine berufliche Qualifikation.
3. Eine Testperson im Verzeichnis anlegen. Für den nachfolgenden Fall die Angaben aus der synthetischen Vorlage (`examples/radiology.json`) verwenden. Die Vorlage ist Eingabehilfe für den Ablauf und automatisierte Tests. Der allgemeine Datenumzug akzeptiert keine Radiologie-Einträge.

| Tätigkeit | Erforderliche Rechte im Modul |
| --- | --- |
| Überweisung anlegen | MRT-Überweisung schreiben |
| Arbeitsliste öffnen | MRT-Überweisung, MRT-Termin und Terminabsage lesen |
| Planen und absagen | MRT-Termin und Terminabsage schreiben |
| Vorbereitung und Durchführung | Aufnahme und Vorbereitung sowie MRT-Durchführung schreiben |
| Bilder ansehen | Die vollständige MRT-Akte einschließlich Befund und Freigabe lesen |
| Befunden | Befundentwurf schreiben |
| Freigeben | Ärztliche Freigabe schreiben |

Die Rollenverwaltung ergänzt die benötigten Leserechte automatisch beim Zuweisen der Schreibrechte. Das Terminteam mit MRT-Überweisungsrecht kann auch Fragestellung und Vorbefunde lesen. Nur dafür berechtigten Testkonten zuweisen. Für Kalenderänderungen ist zusätzlich die Kalenderverwaltung erforderlich. Für Befund und Freigabe ist der vollständige Lesekontext erforderlich. Die Arbeitsliste ist auf zugängliche Akten begrenzt. Eine Teilansicht zeigt den Stand der jeweils sichtbaren Schritte.

## Orthanc und OHIF einrichten

Für eine lokale Testinstallation zuerst das reguläre Setup abschließen. Ein eigenes zufälliges Testpasswort mit `openssl rand -hex 32` erzeugen und als `OPENHEALTH_ORTHANC_PASSWORD` in der privaten Compose-Umgebung hinterlegen. Bei jedem Start mit Bildarchiv beide Compose-Dateien verwenden.

```sh
docker compose -f compose.yaml -f compose.radiology.yaml up -d --build
```

Das zusätzliche interne Docker-Netz verbindet nur die App und Orthanc. Die [OHIF-Erweiterung von Orthanc](https://orthanc.uclouvain.be/book/plugins/ohif.html) liefert den Viewer. OpenHealth stellt dessen statische Dateien unter der eigenen Herkunft bereit. Deshalb nur einen vertrauenswürdigen, administrativ kontrollierten Server einsetzen. Das Overlay bindet eine feste Image-Version ein. Bei separatem Betrieb benötigt der **Serverprozess** die Variable `OPENHEALTH_ORTHANC_URL` mit der Basisadresse ohne Pfad und das Passwort für den Benutzer `openhealth`. Außerhalb des lokalen Testrechners und des internen Docker-Diensts HTTPS verwenden. Das Passwort gehört ausschließlich in die Serverkonfiguration.

Die Bilder liegen im separaten Volume `radiology-archive`. Die Sicherung der OpenHealth-Datenbank enthält sie nicht. Das Testarchiv enthält unverschlüsselte DICOM-Dateien. Es veröffentlicht weder REST- noch DICOM-Ports auf dem Host. Ohne Archiv bleibt der bisherige Textablauf verfügbar.

### Testserie importieren

Für die unten angelegte Testperson nach der Terminplanung die **Akten-ID für Orthanc** aus dem Auftrag kopieren. Die Platzhalter für die UUID und den gebuchten Untersuchungstag ersetzen. Der Import erzeugt zwölf synthetische Schnittbilder eines geometrischen Testkörpers mit der Studienkennung aus der Vorlage. Diese Serie nur einmal pro Testarchiv importieren.

```sh
docker compose -f compose.yaml -f compose.radiology.yaml exec -T app \
  node --input-type=module - --upload AKTEN-UUID JJJJ-MM-TT 2.25.123456789012345678901234567890123456 \
  < scripts/radiology-phantom.mjs
```

Alternativ legt `node scripts/radiology-phantom.mjs AKTEN-UUID JJJJ-MM-TT NEUER-ORDNER` die DICOM-Dateien zum separaten Import lokal ab.

### Zuordnung und Grenzen

Nach der dokumentierten Durchführung öffnet **Bilder ansehen** das verknüpfte MRT. Bei **Befund erstellen**, Überarbeitung, Berichtigung und **Freigabe prüfen** erscheint OHIF neben dem Formular. Per Mausrad durch die Schichten blättern und bei Bedarf **Vollbild** wählen. Änderungen am Bild und Messungen in OHIF werden nicht als Teil des Befunds gespeichert. Die schriftliche Beurteilung im Formular erfassen und separat freigeben.

Der Server prüft jede Instanz über [DICOMweb](https://docs.ohif.org/configuration/datasources/dicom-web/). Study Instance UID, Patient ID (Akten-UUID), Issuer of Patient ID (`OPENHEALTH`), Geburtsdatum und Study Date (Termin) müssen übereinstimmen. Unterstützt werden reine Studien aus klassischen MR-Image-Storage-Einzelbildern, höchstens 4.000 Bilder und 24 MiB Metadaten pro Studie. Enhanced MR, gemischte Studien oder fehlende Zuordnungsdaten sperren die Anzeige. Den manuellen Abgleich von Person, Seite, Untersuchungsregion und Auftrag weiterhin durchführen.

Das Öffnen wird als `radiology.images.opened` protokolliert. Der Lesezugriff ist an Sitzung, Akte, Aktenstand und Untersuchung gebunden. Der Server hält die geprüften Metadaten bis zu 30 Minuten im Arbeitsspeicher. Bei einem Neustart, einer Änderung der Akte oder nach Ablauf den Viewer erneut öffnen. Die Testinstallation ist für eine einzelne App-Instanz ausgelegt. Bei einem Fehler **Erneut versuchen** wählen. Ein fehlgeschlagener Abruf ersetzt keine Bildprüfung und blockiert die manuelle Dokumentation nicht.

## Einen Fall durchspielen

1. In der Testakte **Nora Musterbogen** (16.03.1992) unter **Radiologie → Überweisung erfassen** den Auftrag für **Knie rechts** mit heutigem Datum, überweisender Praxis, Fragestellung und Hinweisen auf Voruntersuchungen speichern.
2. **Termin planen** wählen. Für die Probe heute von 09:00 bis 09:30 Uhr oder ein anderes freies Zeitfenster buchen. Als Gerät den Raum **MRT 1** eintragen. Das Modul nutzt den Raum als Gerätenamen und den Kalendertyp **Behandlung**. Bei mehreren Standorten die Raumnamen der Praxis verwenden. Einheitliche Namen sind wichtig, damit die Kalenderprüfung Doppelbelegungen erkennt. Für eine Umbuchung im Auftrag den Termin absagen und einen neuen Termin buchen. Der alte Termin bleibt verknüpft.
3. In der Hauptnavigation **Radiologie** öffnen. Nach Name, Körperregion, Gerät oder der ersten achtstelligen Auftragskennung suchen. Die Zeile führt zum zugehörigen Auftrag der Testakte.
4. Über **Aufnahme vorbereiten** den Abgleich von Identität und Auftrag, die bereits erfolgte Sicherheitsprüfung, Aufklärung, Einwilligung und Kontrastmittelplanung dokumentieren. Für die Gegenprobe zunächst einen Punkt offen lassen. **Klärung offen** verhindert die Durchführung. Über **Vorbereitung aktualisieren** die geklärte Fassung ergänzen. Nach einer Absage muss die Vorbereitung für den neuen Termin erneut erfolgen.
5. Über **Durchführung dokumentieren** das Testprotokoll und die synthetische Study Instance UID aus der Vorlage eintragen. Person, Auftrag und Studie manuell abgleichen und bestätigen. Die Kennung kann nur einmal zugeordnet werden. Bei geplanter Kontrastmittelgabe die Gabe oder die Abweichung dokumentieren. Der zugehörige Termin wird als abgeschlossen markiert.
6. Unter **Befund erstellen** Technik prüfen und Befund und Beurteilung erfassen. Bei eingerichteter [lokaler Transkription](ai.md) und KI-Recht kann das Konto ein synthetisches Diktat an das Befundfeld anhängen. Text vor dem Speichern kontrollieren. **Entwurf überarbeiten** legt eine weitere Fassung an.
7. Über **Freigabe prüfen** Person, Auftrag, Studienkennung und vollständige Fassung prüfen. Die Prüfbestätigung wählen und **Befund freigeben**. Ein zwischenzeitlich geänderter Stand erfordert ein erneutes Laden und Prüfen. Freigabekonto, Zeitpunkt und freigegebene Fassung bleiben im Verlauf erhalten.
8. Über **Berichtigung anlegen** einen begründeten neuen Entwurf speichern. Bis zur erneuten Freigabe bleibt die bisher freigegebene Fassung neben dem Entwurf sichtbar. Den vollständigen Verlauf über **Auftragsverlauf** aufklappen. Alle Freigaben bleiben intern. Es erfolgt kein Versand an Zuweiser oder Patienten.

## Technische Probe

Die Servertests (`server/modules/radiology.test.ts`) verwenden eine eigene Testdatenbank gemäß [Entwicklungsanleitung](entwicklung.md). Der Browsertest (`scripts/radiology-browser.mjs`) spielt den Fall mit Playwright in einem frischen Testschema durch. Er benötigt den gebauten Client und einen installierten Testbrowser.

```sh
npm run build
node --import tsx --test server/modules/radiology.test.ts scripts/radiology-browser.mjs
```

Der Server bindet den nächsten Schritt an Auftrag, Akte und zuletzt geprüfte Eintragskennung. Die Kalenderverknüpfungen verwenden die vorhandenen Fremdschlüssel für Auftrag und Durchführung. Die Änderungen an Kalender und Modul erfolgen gemeinsam. Die Dublettenprüfung vergleicht momentan bei jeder Durchführung die verschlüsselten Studienreferenzen nach dem Entschlüsseln im Server. Für große Archive ist ein eigener, bei Schlüsselwechseln aktualisierter Index einzuplanen.

Für die Probe mit realem Viewer zusätzlich `OPENHEALTH_TEST_ORTHANC=1`, `OPENHEALTH_ORTHANC_URL=http://127.0.0.1:PORT` und `OPENHEALTH_ORTHANC_PASSWORD` für ein eigenes, lokales Wegwerfarchiv mit denselben Plugins setzen. Der Browsertest importiert pro Lauf eine neue synthetische Studie. Die selbstständigen Archivtests laufen mit `node --import tsx --test server/modules/orthanc.test.ts`.

Offen bleiben eine Gerätearbeitsliste, die diagnostische Validierung, weitere Modalitäten, Abrechnung und Befundversand.
