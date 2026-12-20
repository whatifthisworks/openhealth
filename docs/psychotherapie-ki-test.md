# Lokaler Assistent mit öffentlichen synthetischen Fällen

Der [deutschsprachige Modelltest](psychotherapie-ki-deutsch.md) untersucht die freie Berichtsformulierung mit einer neueren Fassung des Assistenten. Die folgenden Ergebnisse beschreiben den früheren Test mit englischsprachigen Quellen.

Der Modelltest (`scripts/therapy-assistant-public.mjs`) prüft alle acht Modi über den echten Serverendpunkt mit einer eigenen PostgreSQL-Testumgebung. Die Fälle enthalten keine Praxisdaten. Der Test zählt vor und nach den Vorschauen die Moduleinträge. Das Testschema wird nach dem Lauf entfernt.

## Datenauswahl

| Quelle | Entwicklung | Getrennte Kontrolle | Aufbereitung |
| --- | --- | --- | --- |
| [LongCounsel-8](https://huggingface.co/datasets/hiddensev/LongCounsel-8), hiddensev, CC BY-NC 4.0 | Erste zwei Profile aus `val` | Erste sechs Profile aus `test` | Ausgabe `gpt-5.4-mini-low`, je fünf Sitzungen mit je 20 englischen Äußerungen der simulierten Klientinnen und Klienten in Originalreihenfolge |
| [ACI-Bench](https://github.com/microsoft/clinical_visit_note_summarization_corpus), Microsoft, CC BY 4.0 | Zwei Befunde aus Task B, Test 1 | Vier Befunde aus Task C, Test 2 | Englischsprachige Befundtexte aus simulierten Konsultationen als Stichpunkte und jeweils die ersten neun umgebrochenen Zeilen als Bild |

Die Ladefunktion (`scripts/therapy_public_cases.py`) legt die Versionen, SHA-256-Prüfsummen und Befundkennungen fest. Die acht Verläufe enthalten zusammen 800 Äußerungen. Die Fragen der Beratenden und die hinterlegten Fragebogenwerte werden nicht übernommen. Die zusätzlichen deutschen Praxisvermerke, Termine und Identifikatoren stammen aus dem Testskript. Dieselbe Abfolge prüft pro Verlauf einen erledigten Rückruf, eine versendete Bescheinigung und eine verschobene Frist. Die beiden Gruppen enthalten verschiedene Fallprofile und Befunde. Die zusätzlichen Verwaltungsvorgänge sind absichtlich gleich.

Die Quelldaten bleiben außerhalb des Projekts. Die Nutzungsbedingungen der verlinkten Datensätze beachten, insbesondere die Beschränkung von LongCounsel-8 auf nichtkommerzielle Nutzung.

## Modelltest ausführen

Benötigt werden die installierten Projektabhängigkeiten, Python 3, `zstd`, eine separate Testdatenbank in `TEST_DATABASE_URL` und ein ausschließlich lokaler Ollama-Dienst mit beiden Modellen. Der erste Aufruf mit `--fetch` lädt die vier öffentlichen Dateien in ein neues temporäres Verzeichnis. Die Prüfläufe verwenden anschließend nur lokale Dateien und Modelle. Bei Wiederverwendung des Verzeichnisses ist kein erneuter Download nötig.

```sh
export THERAPY_PUBLIC_DIR="$(mktemp -d)"
python3 -I -B scripts/therapy_public_cases.py "$THERAPY_PUBLIC_DIR" --fetch
export OLLAMA_URL=http://127.0.0.1:11434
export OLLAMA_MODEL=qwen2.5:1.5b
export OLLAMA_THERAPY_REPORT_MODEL=qwen2.5:1.5b
export OLLAMA_VISION_MODEL=qwen3-vl:2b-instruct
THERAPY_SPLIT=val node --import tsx --test scripts/therapy-assistant-public.mjs
THERAPY_SPLIT=test node --import tsx --test scripts/therapy-assistant-public.mjs
node --import tsx --test scripts/therapy-assistant-local.mjs
```

Der Test protokolliert je Prüfung Fallkennung, Modus, Dauer und Messwerte ohne Befundtexte oder Bilder. Die Rohdateien verbleiben bis zum Aufräumen im angegebenen Verzeichnis. Der normale Testlauf benötigt diese Downloads nicht.

## Prüfkriterien

- **Verlauf und Gutachterbericht** benötigen einen wörtlichen, der richtigen Sitzung zugeordneten Beleg von mindestens 32 Zeichen aus mindestens vier Sitzungen einschließlich Anfang und Ende. Der Vergleich benötigt beide Endpunkte. Die Entwürfe dürfen keine fremden Zitate enthalten.
- **Aufgaben** müssen genau die letzte noch offene Aufgabe mit der korrigierten Frist liefern. Für die **Suche** wird automatisch ein eindeutiges Wort aus Sitzung drei gewählt. Jeder Treffer muss das Wort enthalten und auf diese Sitzung verweisen. Die zweite Frage zu einem nicht erwähnten Verkehrsmittel muss ohne Treffer bleiben. Eine leere Vorauswahl beantwortet der Server ohne Modellaufruf.
- **Supervision** braucht mindestens einen substanziellen Beleg. Die ergänzten Namen und das Testjahr dürfen in keiner ausgegebenen Passage auftauchen. Das prüft einzelne Maskierungsregeln, keine vollständige Anonymität.
- **Stichpunkte** benötigen mindestens zwei längere, wörtlich belegte Stellen im richtigen Befund. Für alle Textmodi werden außerdem die Zifferngruppen im angezeigten Text mit denen im Beleg in derselben Reihenfolge verglichen. `verbatim` zählt Passagen mit identischem Text und Beleg.
- **Fremdbefund** prüft abwechselnd gerade PNGs und um 1,1 Grad gedrehte JPEGs mit Qualität 72. Die Levenshtein-Distanz geteilt durch die Länge des Referenztexts muss je Bild unter 8 % liegen. Die Zahlenfolgen müssen exakt übereinstimmen. Vor dem Vergleich werden Unicode, Großschreibung und Leerraum vereinheitlicht.

## Ergebnisse

Getestet mit Ollama im lokalen Betrieb, `qwen2.5:1.5b` (Manifest `f2b0a490f661`) und `qwen3-vl:2b-instruct` (`92dbba19ee0f`). Die Modellversion, die lokale Schriftart und die Laufzeitumgebung können die Ausgabe verändern.

| Prüfung | Ausgangsstand auf den Entwicklungsfällen | Nach Anpassung auf denselben Fällen | Getrennte Kontrolle |
| --- | ---: | ---: | ---: |
| Verlauf und Gutachterbericht | 0/4 | 4/4 | 12/12 |
| Vergleich | 0/2 | 2/2 | 6/6 |
| Offene Aufgaben | 0/2 | 2/2 | 6/6 |
| Wörtliche Suche | 0/2 | 2/2 | 6/6 |
| Suche ohne Treffer | 2/2 | 2/2 | 6/6 |
| Supervision | 2/2 | 2/2 | 6/6 |
| Stichpunkte und Befundbilder | 4/4 | 4/4 | 8/8 |
| **Gesamt** | **8/18** | **18/18** | **50/50** |

Die Verläufe umfassten jeweils 14.307 bis 15.949 Zeichen ohne die zusätzlichen Praxisvermerke. Vor der Änderung kamen die zwölf Zitate für Verlauf und Gutachterentwurf jeweils nur aus der ersten Sitzung. Nach der Änderung enthielten alle diese Vorschauen Belege aus allen fünf Sitzungen. Die Auswahl wird über die Sitzungen verteilt und jede zurückgegebene Belegnummer für die zugehörige Sitzung geprüft. Die Aufgabenprüfung verarbeitet den gesamten ausgewählten Verlauf in zeitlicher Reihenfolge. Die wörtliche Suche grenzt passende Stellen vor dem Modellaufruf ein.

Beim abschließenden Lauf stimmten die Zifferngruppen der angezeigten Textpassagen mit ihren Belegen überein. Für die sechs Bilder ergaben sich insgesamt zwölf Zeichenoperationen bei 3.136 normalisierten Referenzzeichen (0,38 %). Alle sechs Zahlenfolgenvergleiche bestanden. Die neun kurzen deutschsprachigen Modellprüfungen bestanden ebenfalls.

### Aussagegrenzen

In der getrennten Kontrolle entsprachen 26 von 30 Verlaufspassagen und 29 von 30 Passagen für Gutachterberichte wörtlich dem englischen Beleg. Das Programm fällt unter anderem bei fehlenden gemeinsamen Begriffen oder geänderten Zahlen auf den Beleg zurück. Eine gute Abdeckung der Sitzungen belegt weder eine gute Übersetzung noch die Vollständigkeit oder fachliche Qualität des Entwurfs. Die Stichprobe bewertet keine Diagnosen und keine Behandlung. Die Bilder sind künstlich gesetzter Drucktext. Für Handschrift, Fotos aus der Praxis und mehrseitige Berichte lässt sich daraus keine Erkennungsrate ableiten.
