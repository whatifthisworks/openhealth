# FHIR R4 in OpenHealth

OpenHealth stellt die vorhandenen Akten über eine [FHIR-R4-REST-Schnittstelle](https://hl7.org/fhir/R4/http.html) bereit. Die Daten bleiben im bisherigen Praxis- und Modulmodell. Die Schnittstelle übersetzt sie beim Lesen und prüft eingehende Einzelressourcen vor der Neuanlage. Es gibt keine automatische Übertragung an andere Dienste.

## Einstieg

Für Schreibzugriffe und Profilprüfung ist der lokale HL7-Validator erforderlich. Siehe [Installation, SMART App Launch und Transaktions-Bundles](https://docs.openhealth.whatifthis.works/start/fhir/).

1. Im Praxisserver anmelden. Browser verwenden `/api/v1/fhir`. Ein Client, der die Sitzung ausdrücklich mitsendet, kann auch `/fhir` auf demselben Host verwenden. Links und `Location` verwenden den konfigurierten Praxisursprung und den kanonischen Pfad.
2. `GET /api/v1/fhir/metadata` liefert das [CapabilityStatement](https://hl7.org/fhir/R4/capabilitystatement.html) für FHIR 4.0.1. Die Angaben beschreiben die Software. Die tatsächlich nutzbaren Funktionen hängen von Rolle und Modulstand ab.
3. Für neue Diagnosen und Körpermaße im Modulkatalog **Hausarztpraxis 1.1.0** installieren und aktivieren. Bei einer installierten Version 1.0.0 das Update prüfen und bestätigen. Bisherige Formulare und Einträge bleiben erhalten. Bei eigenen Rollen die neuen Formularrechte einzeln vergeben.
4. Zum lokalen Test in einer synthetischen Akte **Export → FHIR-Paket prüfen** öffnen, den Umfang vergleichen und **FHIR-Paket speichern** wählen. Die Datei enthält ein Bundle vom Typ `collection`. Sie ist unverschlüsselt. Vor dem Download werden Daten und Sitzung erneut abgerufen. Bei Änderungen ist eine neue Prüfung nötig. Größere Pakete lädt der Dialog seitenweise. Bei Lücken, doppelten Einträgen oder abweichendem Personenbezug bricht er ab.

Das Paket enthält einen Ausschnitt der freigegebenen Akte. Die [vollständige Aktenkopie](aktenkopie.md) und der [Stammdatenaustausch](exchange.md) bleiben eigene Verfahren. Der bisherige Importdialog nimmt nur eine einzelne Patient-Ressource an.

## Vertrag

Die folgenden Pfade sind relativ zu `/api/v1/fhir`. Anfragen der Praxisoberfläche benötigen das Sitzungscookie `openhealth_session` und die zugehörige Kennung in `X-OpenHealth-Session`. Das Cookie ist auf `/api/v1` beschränkt. Es gelten die [Sitzungs- und Herkunftsregeln der API](../server/README.md). Bei aktivierter SMART-Konfiguration sind die Metadaten und die App-Erkennung öffentlich. Registrierte Apps verwenden nach Freigabe ein befristetes Bearer-Token. Die Rechte der freigebenden Person bleiben maßgeblich.

JSON mit `Accept: application/fhir+json` anfordern. Für Eingaben `Content-Type: application/fhir+json` oder `application/json` verwenden. Die maximale Anfragegröße beträgt 256 KiB. Antworten tragen `Cache-Control: no-store`. FHIR-XML ist nicht implementiert.

| Anfrage | Ergebnis |
| --- | --- |
| `GET /Patient?_count=10` | Bis zu zehn freigegebene Personen als Suchergebnis |
| `GET /Patient/{id}` | Einzelne Ressource. Dasselbe Muster gilt für alle unterstützten Typen. |
| `GET /Patient/{id}/$everything` | [Patientenbezogenes Suchergebnis](https://hl7.org/fhir/R4/patient-operation-everything.html) über die unten genannten Typen. Die erste Seite beginnt mit der Person. |
| `GET /Observation?patient=Patient/{id}` | Freigegebene Messwerte und Laborbefunde einer Person |
| `GET /MedicationStatement?_id={id}` | Suche nach der lokalen Ressourcenkennung |
| `POST /$validate` | R4-Profilprüfung für eine Ressource oder ein `Parameters`-Dokument |
| `POST /CodeSystem/$validate-code` | Code gegen eine installierte Ausgabe prüfen |
| `POST /ValueSet/$validate-code` | Zugehörigkeit zu einer lokal importierten Expansion prüfen |
| `POST /Observation/$validate?mode=create` | Profil- und lokale Eingabeprüfung ohne Anlage |
| `POST /` | Atomare Transaktion mit bis zu 50 Einträgen für POST, PUT, DELETE und GET |
| `GET /.well-known/smart-configuration` | Autorisierungs- und Token-Endpunkte bei aktivierter SMART-Konfiguration |
| `POST /Observation` | Bei Erfolg 201, `Location` und die neu angelegte Ressource |

Die [Suche](https://hl7.org/fhir/R4/search.html) liefert ein Bundle vom Typ `searchset` mit `total`, `link` und ggf. `entry`. Für alle Typen außer Patient entweder `patient` (UUID oder `Patient/UUID`) oder `_id` angeben. Beide Filter lassen sich kombinieren. Die Größe einer Seite bestimmt `_count` von 1 bis 100, voreingestellt sind 25. Für die nächste Seite dem Link mit `relation=next` folgen. Die Sortierung ist bei gleichem Datenstand stabil. Jede Seite liest einen eigenen Datenstand. Unbekannte oder wiederholte Suchparameter werden abgewiesen. Keine Namen oder medizinischen Freitexte in URLs schreiben.

### Datenquellen und Rechte

Außer für die Metadaten sind `core.patients.read`, `core.records.read` und `core.export.run` erforderlich. Vertretung und Behandlungsteam sehen nur ihre zugeordneten Personen. Suchergebnisse und Trefferzahlen berücksichtigen die Rechte vor dem Blättern. Jede ausgegebene Ressource wird mit Konto, Personenbezug und Kennung protokolliert.

| FHIR-Ressource | Ausgegebene Daten | Neuanlage |
| --- | --- | --- |
| Patient | Name, Geburtsdatum, Telefon, E-Mail, Anschrift aus den Stammdaten | Ja |
| Appointment | Terminart, Person, Status, Start und Ende in UTC, umgerechnet aus Europe/Berlin. Kalenderleserecht erforderlich. Keine internen Notizen oder Absagegründe. | Nein |
| DocumentReference | Name, Größe, MIME-Typ, Zeitpunkt und geschützter Downloadlink freigegebener allgemeiner Dokumente. Dokumentleserecht erforderlich. Vertrauliche Dateien, Quarantäne und Binärdaten bleiben ausgenommen. | Nein |
| Condition | Diagnose, Dokumentationsdatum, Diagnosesicherheit und optional ICD-10-GM mit Versionsjahr | Ja |
| Observation | Laborwerte und Körpermaße. Freitextwerte bleiben Text, wenn eine Zahl einen Informationsverlust bedeuten würde. Ein Befundeingang liefert keinen abgeleiteten Messzeitpunkt. | Körpergewicht und Körpergröße |
| MedicationStatement | Einzelne dokumentierte Medikationsstände mit Status und Datum, gegebenenfalls Dosierung. Die Historie kann mehrere Stände desselben Präparats enthalten. | Ja |
| Immunization | Dokumentierte Impfung, Datum und je nach Quelle Charge, Impfstelle oder Einordnung | Ja |

Für die vier klinischen Typen zählen aktive, bekannte Formulare aus `general-practice` und ergänzend die Labor-, Medikations- und Impfverläufe aus `family-care`. Es gilt das jeweilige Formularleserecht. Freitexteinträge, DMP-Berichte, Entwürfe und andere Fachmodule werden nicht interpretiert. Hat ein Moduleintrag einen Nachtrag oder eine Berichtigung im Freitext, wird sein bisheriger strukturierter Stand zurückgehalten. Bei der Suche weist ein zusätzlicher Eintrag mit `search.mode=outcome` darauf hin. Er zählt nicht zu `total`. Das Original und alle Ergänzungen bleiben in OpenHealth einsehbar.

### Eingaben und deutsche Profile

Einzelne Neuanlagen erwarten genau eine Ressource ohne externe ID. Keine Fremdreferenzen, zusätzlichen Felder oder Modifikatoren senden. Transaktionen am Basisendpunkt dürfen interne `urn:uuid:`-Referenzen verwenden. Das Feld `subject.reference` bzw. `patient.reference` verweist auf `Patient/{lokale UUID}`. Alle Datumsfelder erwarten einen Kalendertag in der Form `JJJJ-MM-TT`. Für einen wiederholbaren Schreibvorgang eine eindeutige UUID als `Idempotency-Key` mitsenden und bei Wiederholung in derselben Sitzung Pfad, Inhalt und Medientyp beibehalten.

- **Patient** braucht `core.patients.write`, einen Namen mit `family` und `given` sowie `birthDate`. Optional sind eine Anschrift als `address[0].text` sowie je ein Telefon und eine E-Mail in `telecom`. Ähnliche Stammdaten führen zu 409 und müssen in der Oberfläche geklärt werden.
- **Klinische Einträge** brauchen zusätzlich `core.records.write` und das Lese- und Schreibrecht des Zielformulars in `general-practice`. Das Modul prüft die Werte noch einmal. Die Neuanlage nutzt die reguläre Speicherung und erzeugt auch das reguläre Aktenereignis.
- **Condition** erwartet `code.text`, `recordedDate` und eine Kodierung in `verificationStatus.coding` mit System `http://terminology.hl7.org/CodeSystem/condition-ver-status` und Wert `provisional`, `confirmed` oder `refuted`. Optional ist ein einzelnes [ICD-10-GM-Coding](https://ig.fhir.de/basisprofile-de/stable/ig-markdown-Datentypen-ICD-10GM-Coding.html) mit System `http://fhir.de/CodeSystem/bfarm/icd-10-gm`, Code und vierstelligem Versionsjahr. Die angegebene Jahresfassung muss lokal installiert und der Code terminal sein.
- **MedicationStatement** erwartet `medicationCodeableConcept.text`, `dateAsserted`, eine Dosierung in `dosage[0].text` und den Status `active`, `on-hold` oder `stopped`. **Immunization** erwartet `patient`, `vaccineCode.text`, `occurrenceDateTime`, `lotNumber` und Status `completed`. Optional sind `site.text` bei Impfungen und eine Notiz als `note[0].text` bei beiden Typen.
- **Observation** unterstützt zwei Profile aus [Basis DE 1.6.0](https://packages.fhir.org/de.basisprofil.r4/1.6.0). Das Beispiel zeigt das [Körpergewicht](https://ig.fhir.de/basisprofile-de/stable/ig-markdown-Ressourcen-Observation-Vitalparameter-Koerpergewicht.html) mit einer Genauigkeit von einem Gramm. Für die [Körpergröße](https://ig.fhir.de/basisprofile-de/stable/ig-markdown-Ressourcen-Observation-Vitalparameter-KoerperlaengeKoerpergroese.html) auf Profilendung `koerpergroesse`, LOINC `8302-2` und UCUM `cm` mit einer Nachkommastelle wechseln. Bei Angabe eines Profils muss es zu Code und Einheit passen. Es wird nicht gerundet.

Im folgenden synthetischen Beispiel die UUID durch die Kennung der lokalen Testakte ersetzen.

```json
{
  "resourceType": "Observation",
  "meta": {"profile": ["http://fhir.de/StructureDefinition/observation-de-vitalsign-koerpergewicht"]},
  "status": "final",
  "category": [{"coding": [{"system": "http://terminology.hl7.org/CodeSystem/observation-category", "code": "vital-signs"}]}],
  "code": {"coding": [{"system": "http://loinc.org", "code": "29463-7"}]},
  "subject": {"reference": "Patient/11111111-1111-4111-8111-111111111111"},
  "effectiveDateTime": "2026-01-03",
  "valueQuantity": {"value": 71.254, "unit": "kg", "system": "http://unitsofmeasure.org", "code": "kg"}
}
```

Die Operation `$validate` prüft die R4-Ressource und die angegebenen Profile. Bei HTTP 200 auch die Schwere in `OperationOutcome.issue` auswerten. Warnungen können auf nicht verfügbare Terminologien hinweisen. Für die zusätzliche Prüfung der lokalen Neuanlage `mode=create` angeben. Sitzung, Rechte, Konflikte, unbekannte Endpunkte und fehlerhafte Anfragen liefern HTTP-Fehler mit `OperationOutcome`. Bedingte Anlage, Update und Löschen werden nicht unterstützt. Eine KBV- oder TI-Freigabe ist damit nicht verbunden.

## Tests

Nach `npm run fhir:setup` den Befehl `node --import tsx --test server/fhir.test.ts web/fhir.test.ts server/exchange.test.ts` ausführen. Für die Integrationstests eine separate PostgreSQL-Testdatenbank in `TEST_DATABASE_URL` angeben. Die Tests erzeugen ausschließlich synthetische Einträge in temporären Schemata. Die FHIR-Implementierung (`server/fhir/router.ts`) und der Integrationstest (`server/fhir.test.ts`) enthalten den ausführbaren Vertrag.
