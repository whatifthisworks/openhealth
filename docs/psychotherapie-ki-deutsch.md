# Deutsche Gesprächsprotokolle und freie Gutachterentwürfe

Der deutsche Modelltest (`scripts/therapy-assistant-german.mjs`) verwendet eine lokale Ollama-Instanz und den regulären OpenHealth-Endpunkt. Ein eigenes temporäres PostgreSQL-Schema enthält ausschließlich synthetische Testfälle. Der Test prüft bei jedem Aufruf die Zahl der Moduleinträge vor und nach der Vorschau. Die Protokollausgabe des Testskripts enthält Kennungen und Messwerte, keine Gesprächs- oder Berichtstexte.

Den aktuellen Vergleich von Qwen 3 4B und Qwen 3.5 9B mit Grammatikprüfung, Wiederholungen und Laufzeiten beschreibt der [Modellvergleich für Gutachterberichte](psychotherapie-modellvergleich.md). Die Ergebnisse weiter unten dokumentieren die frühere Testreihe.

## Verwendung in der Praxisansicht

Im lokalen Assistenten **Gutachterbericht** auswählen. Ein Protokoll sollte jede Äußerung in einer eigenen Zeile mit der bekannten Rolle enthalten, beispielsweise `Patientin:` oder `Therapeut:`. Bei nummerierten, nicht zugeordneten Sprechern zeigt die Vorschau einen Hinweis. Das Programm ordnet ihnen keine Rolle zu. Freie Sitzungsnotizen ohne Rollenkennzeichnung bleiben als Quellen möglich. Die Auswahl der Sitzungen und die gesondert eingegebenen Stichpunkte sind die Grundlage. Stilwünsche sind keine zusätzliche Quelle.

Der Server wählt aus zeitlich verteilten Abschnitten konkrete Aussagen aus. Für jede dieser Aussagen kann das Modell einen kurzen Satz formulieren und einem Thema zuordnen. Bei unklaren Bezügen darf das Textfeld leer bleiben. Erreicht das Modell bei mehreren Belegen das Ausgabelimit, verwirft der Server die unvollständige Ausgabe und fragt zwei kleinere Gruppen einzeln ab. Erst nach vollständiger Prüfung beider Gruppen werden die Ergebnisse zusammengeführt. Die Vorschau fasst die Sätze thematisch in Absätzen zusammen. Unter jedem Absatz sind die zugehörigen Originalstellen aufklappbar. Fehlende Themen und gesondert zu prüfende Stellen stehen außerhalb des Fließtexts. Nicht übernommene Belege werden in der Vorschau weiterhin angezeigt.

Der Berichtsfilter (`server/therapy-report.ts`) prüft unter anderem die Belegnummern, gemeinsame Wörter, Zahlen, Verneinungen, Zukunftsabsichten, neu eingeführte Bezugspersonen und bestimmte unbelegte Schlussfolgerungen. Widersprüchliche Zahlen oder Verneinungen können bei ähnlichem Wortlaut einen Hinweis auslösen. Erkennbare sensible Passagen, Diagnoseschlüssel und Prognoseangaben werden gesondert behandelt. Die Regeln ersetzen keine vollständige inhaltliche Prüfung oder Risikoerhebung. Fragestellungen der behandelnden Person gelten bei korrekt markierten Rollen nicht als Antworten der behandelten Person.

**Vor einer Verwendung** sind insbesondere die zeitlichen und persönlichen Bezüge und die Vollständigkeit mit der Akte abzugleichen. Die Darstellung ist ein Arbeitsentwurf. Die behandelnde Fachperson muss fallbezogene Beurteilungen, Befunde, Diagnostik, Behandlungsplanung und Prognose selbst prüfen und ergänzen. Für die endgültige Gliederung ist die jeweilige Antragsart maßgeblich. Siehe [KBV, Leitfaden PTV 3](https://www.kbv.de/media/PTV3_web.pdf).

## Daten und Prüfkriterien

- [PTV3-Bericht-LoRA-DE-300](https://huggingface.co/datasets/speed-brain-ai/ptv3-bericht-lora-de-300) von speed-brain-ai, Apache 2.0. Aus dieser synthetischen Ressource stammen die drei längsten Therapiegespräche des Trainingsanteils und die zwölf längsten des Validierungsanteils. Die Bezeichnungen der Anteile stammen vom Anbieter. Die lokalen Modelle wurden nicht nachtrainiert. Das Skript übernimmt nur die Nutzernachricht. Zeitmarken werden entfernt und die beiden in diesen Gesprächen verwendeten Sprecherrollen ausgeschrieben. Weder der mitgelieferte Systemprompt noch die maschinell erstellten Musterberichte werden an das Modell gegeben.
- [OnCoCoV1](https://huggingface.co/datasets/th-nuernberg/OnCoCoV1) der Technischen Hochschule Nürnberg, CC BY-SA 4.0. Vier der Länge nach ausgewählte deutsche Klientennachrichten aus simulierten Beratungen dienen als unabhängige Texte. Jede Nachricht wird auch als Druckbild getestet, abwechselnd als PNG und um 1,1 Grad gedrehtes JPEG. Es werden keine unabhängigen Nachrichten zu einem angeblichen Behandlungsverlauf zusammengesetzt.
- Zwei der Gesprächsfälle erhalten für die übrigen Funktionen jeweils eine synthetische frühere und spätere Sitzung sowie deutsche Praxisvermerke mit erledigtem Rückruf und korrigierter Frist. Die Eingabereihenfolge weicht absichtlich von der zeitlichen Reihenfolge ab. Diese Zusätze stehen dem Modell beim Erstellen der Gutachtertexte nicht zur Verfügung.

Für die Berichte zählen nur die neu formulierten Sätze im Fließtext. Pro Fall verlangt die Probe mindestens drei unterschiedliche Sätze aus wenigstens zwei Themenbereichen. Mindestens ein vorab festgelegter fallbezogener Begriff muss im Satz und seinem Beleg auftauchen. Jeder Satz benötigt einen wörtlichen Beleg aus der richtigen Patientenäußerung. Die Zifferngruppen müssen gleich bleiben. Der Test prüft außerdem einige unerwünschte Formulierungen. Diese Kennzahlen sind keine semantische oder fachliche Bewertung. Die Bildprüfung verwendet wie die [englischsprachige Probe](psychotherapie-ki-test.md) eine Grenze von unter acht Prozent normalisierter Zeichenabweichung je Bild und verlangt gleiche Zahlenfolgen.

## Reproduktion

Vorausgesetzt werden eine separate Testdatenbank in `TEST_DATABASE_URL`, die installierten Projektabhängigkeiten und die beiden lokalen Modelle. Im Test lief Ollama 0.40.25 mit deaktivierter Cloudfunktion. Die Modellkennungen von `ollama list` lauteten `0edcdef34593` für Qwen 3 und `68ceab7e468a` für Gemma 3. Die drei expliziten Downloads schreiben in ein temporäres Verzeichnis. Das Skript prüft vor der Auswertung die SHA-256-Prüfsummen und benötigt nur noch lokale Zugriffe.

```sh
export THERAPY_PUBLIC_DIR="$(mktemp -d)"
curl -fLsS 'https://huggingface.co/datasets/speed-brain-ai/ptv3-bericht-lora-de-300/resolve/11139f88f0b38f313bfd2c8b528ef7e98615f8fd/train.jsonl' -o "$THERAPY_PUBLIC_DIR/train.jsonl"
curl -fLsS 'https://huggingface.co/datasets/speed-brain-ai/ptv3-bericht-lora-de-300/resolve/11139f88f0b38f313bfd2c8b528ef7e98615f8fd/val.jsonl' -o "$THERAPY_PUBLIC_DIR/val.jsonl"
curl -fLsS 'https://huggingface.co/datasets/th-nuernberg/OnCoCoV1/resolve/3e139c6a2b0404da5cf3e7ffb9ca49d8af830295/oncoco-messages.jsonl' -o "$THERAPY_PUBLIC_DIR/oncoco.jsonl"
export OLLAMA_URL=http://127.0.0.1:11434
export OLLAMA_MODEL=qwen3:4b-instruct
# Die frühere Testreihe nutzte auch für Gutachterberichte 4B.
export OLLAMA_THERAPY_REPORT_MODEL=qwen3:4b-instruct
export OLLAMA_VISION_MODEL=gemma3:4b
THERAPY_SPLIT=train node --import tsx --test scripts/therapy-assistant-german.mjs
THERAPY_SPLIT=val node --import tsx --test scripts/therapy-assistant-german.mjs
```

Die Dateien bleiben bis zur Bereinigung im temporären Verzeichnis. Die öffentlichen Datensätze sind nicht Teil des Projekts. Das reguläre Testprogramm benötigt keine Modell- oder Datendownloads.


## Beobachtungen aus dem lokalen Modellvergleich

Die drei Entwicklungsfälle wurden zuerst mit der früheren allgemeinen Textfunktion verarbeitet. Mit dem ursprünglichen, nummerierten Transkript gab Qwen 2.5 (1,5 Milliarden Parameter) alle 18 ausgewählten Passagen wörtlich wieder. Bei ausgeschriebenen Sprecherrollen waren es 14 von 18, bei Gemma 3 (4 Milliarden Parameter) 10 von 18. Darunter waren auch Aussagen der behandelnden Person. Das erklärt den Wechsel zur getrennten Verarbeitung der Rollen. Die Stichprobe vergleicht verschiedene Modelle und Verarbeitungsschritte. Sie isoliert nicht den Effekt einer einzelnen Änderung.

Für die freien Berichtstexte wurde Qwen 3 mit vier Milliarden Parametern gewählt. Der Server bindet jeden formulierten Satz vorab an eine bestimmte Stelle und prüft das Ergebnis außerhalb des Modells. Die ersten acht Validierungsfälle wurden während der Optimierung wiederholt betrachtet. Die zusätzlichen vier Fälle wurden erst nach der letzten Änderung der Formulierungsanweisung geprüft. Die nachgeschaltete Prüfung auf neu eingeführte Bezugspersonen und Wertungen wurde auf die vorhandenen Ausgaben erneut angewandt.

Auch ein bestandener Fall kann sprachlich unausgereift sein. In der Sichtprüfung fielen wiederholte Satzanfänge, fehlerhafte Bezüge, grammatische Fehler und eine gelegentlich unpassende Themeneinordnung auf. Bei manchen Aussagen waren Informationen aus benachbarten Gesprächsbeiträgen für das Verständnis wichtig. Die Belegprüfung kann diese Zusammenhänge nicht verlässlich rekonstruieren. Deshalb stehen die Originalstellen zum Vergleich bereit. Die Probe belegt weder die Vollständigkeit eines Gutachterberichts noch die Eignung zur ungeprüften Übernahme.

## Ergebnisse der Messreihe

Die 15 Gespräche umfassten insgesamt 573 Redebeiträge mit 92.483 Zeichen nach der Rollenzuordnung. Die Tabelle enthält den jeweils letzten Stand der separat ausgeführten Tests für Bericht und Begleitfunktionen.

| Prüffälle | Bestanden | Messung |
| --- | ---: | --- |
| Freie Berichte aus Entwicklungsfällen | 3/3 | 21 Sätze in den Berichtstexten |
| Freie Berichte aus Validierungsfällen | 12/12 | 78 Sätze nach erneuter Belegprüfung, je Fall fünf bis neun |
| Verlauf, Vergleich, Aufgaben, Suche mit und ohne Treffer, Supervision | 12/12 | Zwei Fälle mit jeweils sechs Prüfungen |
| Stichpunkte aus OnCoCo | 4/4 | Übernommene Belege jeweils in der zugehörigen Nachricht enthalten |
| Texterkennung aus OnCoCo | 4/4 | 18 Zeichenoperationen auf 1.658 normalisierte Zeichen, alle Zahlenfolgenvergleiche bestanden |

Für den ersten Kontrolllauf mit acht Berichten galt die Qualitätsgrenze in sieben Fällen als erreicht. Im achten Fall blieben nur zwei Sätze ohne den gesuchten Themenbezug. Nach Überarbeitung der Formulierungsanweisung bestanden alle acht Fälle und vier weitere. Die letzte, zusätzliche Filterung entfernte unter anderem zwei unzureichend belegte Zuordnungen zu einer Partnerin. Es wurde keine fachliche Benotung durch unabhängige Therapeutinnen oder Therapeuten vorgenommen.

Für die vier Druckbilder mit Gemma 3 sanken die Zeichenabweichungen nach dem Hinzufügen eines weißen Randes bei breiten Vorlagen und Präzisierung der OCR-Anweisung von 104 auf 18 (6,27 % auf 1,09 %). Das entspricht pro Bild 6, 6, 1 und 5 Zeichenoperationen. Es handelt sich um kurze, synthetisch gesetzte Drucktexte. Das Ergebnis lässt keine Rückschlüsse auf Handschrift oder die allgemeine Erkennungsqualität mehrseitiger Befunde zu.
