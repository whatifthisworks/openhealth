# Freie Gutachterberichte mit Qwen 3 und Qwen 3.5

**Standard für Gutachterberichte** ist lokal `qwen3.5:9b`. Die Einstellung `OLLAMA_MODEL` bleibt für die übrigen Textaufgaben zuständig. `OLLAMA_VISION_MODEL` steuert die Bilderkennung. Die [neue Sprachprobe](#weitere-deutsche-gespräche) vergleicht zwei Fassungen des Berichts mit demselben 9B-Modell.

## Einrichtung

Bei einer eigenen lokalen Ollama-Instanz das Modell vor dem Einsatz mit `ollama pull qwen3.5:9b` bereitstellen. Die Anwendung benötigt weiterhin einen eingerichteten lokalen Dienst über `OLLAMA_URL`. Der Modellaufruf löst keinen Download aus. Für einen abweichenden lokalen Berichtsstandard `OLLAMA_THERAPY_REPORT_MODEL` in der Umgebung der Anwendung setzen. Ein fehlendes Modell führt zu einer Fehlermeldung. Es gibt keinen automatischen Wechsel auf das allgemeine Modell.

Bei Docker lädt `scripts/ai-prepare.sh` das Berichtsmodell zusätzlich in das Modellvolume. Auch bestehende Installationen müssen die Vorbereitung mit ihren bisherigen Argumenten einmal wiederholen, falls das Modell fehlt. Bei der Probe belegte das Modell laut Ollama 7,6 GB. Als drittes Argument ist ein anderes Berichtsmodell möglich. Beispiel für ein kleineres Modell ohne separates Bildmodell ist `scripts/ai-prepare.sh qwen2.5:1.5b '' qwen3:4b-instruct` zusammen mit `OLLAMA_THERAPY_REPORT_MODEL=qwen3:4b-instruct` in `.env`. Nach einer Konfigurationsänderung die App mit der neuen Umgebung neu erstellen. `scripts/ai-check.sh` prüft auch die Verfügbarkeit des Berichtsmodells.

## Früherer Modellvergleich

Qwen 3.5 9B übernahm in den zwölf längeren Fällen mehr Aussagen und wiederholte seltener dieselben Satzanfänge. Die längeren Wartezeiten bei einzelnen Anfragen sprechen für 4B, wenn die Reaktionszeit entscheidend ist. Vor der Übernahme müssen die behandelnden Personen den Entwurf mit den Originalstellen vergleichen.

Das Vergleichsskript (`scripts/therapy-report-comparison.mjs`) verwendet die reguläre Belegauswahl, Modellanfrage und Satzprüfung aus therapy-report.ts. Es arbeitet ohne Praxisdatenbank und ohne Schreibzugriff auf Patientenakten. Die [deutsche Integrationstestreihe](psychotherapie-ki-deutsch.md) prüft den vollständigen API-Weg separat.

## Versuchsaufbau

Beide Modelle erhielten dieselben deutschsprachigen, vom Anbieter als synthetisch bezeichneten Gespräche aus [PTV3-Bericht-LoRA-DE-300](https://huggingface.co/datasets/speed-brain-ai/ptv3-bericht-lora-de-300/tree/11139f88f0b38f313bfd2c8b528ef7e98615f8fd). Die gemeinsame Fallauswahl (`scripts/therapy-german-cases.mjs`) prüft die SHA-256-Werte beider Dateien und ordnet die Rollen für diese Ausgabe zu. Die Musterberichte bleiben ungenutzt. Die drei längsten Trainingsgespräche dienten der Entwicklung. Die zwölf längsten Validierungsgespräche waren aus der früheren Testreihe bekannt. Drei weitere Gespräche bildeten eine getrennte Schlussprobe. Es gab kein Nachtraining.

Getestet wurden lokal unter Ollama 0.40.25 mit deaktivierten Cloudfunktionen `qwen3:4b-instruct` (`0edcdef34593`) und `qwen3.5:9b` (`d63f830f28d5`). Der direkte Modellvergleich verwendet dieselben Belegstellen, Anweisungen und Ausgabeformate. Temperatur 0, Seed 42 und deaktiviertes Thinking gelten für beide. Die Laufzeit ist der Median der Ollama-Gesamtdauer abzüglich der Ladezeit pro Fall. Getestet wurde auf einem Apple M1 Pro mit 32 GB gemeinsamem Speicher. Ollama nutzte für 4B llama.cpp und für 9B MLX. Die Laufzeiten gelten für diese Kombination aus Hardware, Modellformat und Laufzeitumgebung.

## Auswertung

Ein Fall besteht die formale Prüfung bei mindestens drei verschiedenen Berichtssätzen aus wenigstens zwei Themenbereichen, einem vorab festgelegten thematischen Treffer im Satz und seinem Beleg sowie korrekter Zuordnung zum Patiententext. Die Prüfung kontrolliert zusätzlich Ziffernfolgen und bestimmte unerwünschte Formulierungen. Nur Sätze im Fließtext zählen. Nicht übernommene Stellen bleiben als Belege zur persönlichen Prüfung verfügbar.

Ein wiederholter Satzanfang ist jede weitere Verwendung derselben ersten zwei Wörter im selben Fall, unabhängig von Großschreibung und Satzzeichen. Das misst formale Gleichförmigkeit. Inhaltliche Doppelungen und Fehler bei Bezügen, Grammatik oder Bedeutung erfordern einen Vergleich mit der Quelle.

## Direkter Vergleich

| Messung in den zwölf bekannten Fällen | Qwen 3 4B | Qwen 3.5 9B |
| --- | ---: | ---: |
| Formal bestanden nach der abschließenden Prüfung | 12/12 | 12/12 |
| Berichtssätze aus 120 ausgewählten Belegen | 67 | 79 |
| Gleiche Einstiege vor → nach der sprachlichen Bearbeitung derselben Sätze | 20 → 12 | 14 → 7 |
| Sätze mit „die Person“ oder „der Person“ | 61 | 66 |
| Median je Fall einschließlich möglicher Wiederholung | 13,0 s | 14,6 s |
| Fälle mit geteiltem Wiederholungsversuch | 0 | 1 |

Bei den drei Entwicklungsfällen kam 4B mit der früheren Fassung auf 21 übernommene Sätze und sieben wiederholte Einstiege. 9B lieferte 13 Sätze mit vier Wiederholungen und ließ in einem Fall alle Textfelder leer. Die überarbeitete Fassung erreichte je 20 übernommene Sätze in drei bestandenen Fällen mit fünf beziehungsweise drei wiederholten Einstiegen. Der Vergleich zur früheren Fassung umfasst Änderungen an der Belegauswahl, der Anweisung und der Nachbearbeitung.

**Grammatik und Belegtreue.** Bei der Durchsicht wurden Modelltext und übernommener Satz mit der einzelnen Quellstelle abgeglichen. Die Fallnummern beziehen sich auf die nullbasierte Zeile in der Validierungsdatei, die Belegnummer auf die jeweilige Auswahl. Die Beispiele zeigen beobachtete Fehler, keine geschätzte Fehlerquote.

- Fall 20, Belege 2 und 4. 9B behielt die Vergangenheitsform eines Wunsches bei und koordinierte zwei Verben im Singular. Bei 4B wurde der Wunsch gegenwärtig und das zweite Verb stand im Plural. Diese beiden 4B-Sätze wurden verworfen.
- In Fall 7 (Belege 1 und 2) wurde die Zuordnung zum Sprecher geprüft. 4B verlagerte eine Handlung von der erzählenden Person auf die Kinder und verlor ein Reflexivpronomen. 9B behielt den Singular und das Pronomen.
- Fall 20, Beleg 8. 9B machte aus einem Anruf einen persönlichen Besuch und ergänzte eine Absicht. Hier blieb 4B näher an der Quelle. Die 9B-Fassung wurde zurückgehalten.
- Fall 10, Beleg 2. 9B fügte einer Aufzählung eine kausale Schlussfolgerung hinzu. Zunächst fehlte dadurch das Kernthema in der Vorschau. Die Schlussprüfung kann jetzt den angehängten Folgesatz entfernen und prüft den verbleibenden Satz erneut gegen den vollständigen Beleg.
- Fall 26. 9B erreichte bei der gemeinsamen Verarbeitung aller zehn Stellen wiederholt das Ausgabelimit. Der abschließende Lauf mit automatischem Wiederholungsversuch dauerte 60,4 Sekunden. Die Antwort des ersten Versuchs wurde verworfen. Zwei Gruppen von je fünf Stellen ergaben vier verwendbare Sätze in drei Themenbereichen. Ohne Wiederholung konnten elf der zwölf 9B-Anfragen vollständig ausgewertet werden. Diese Zeit ist im Median berücksichtigt.

**Grenzen.** Die Belegprüfung wurde anhand der beobachteten Fehler verfeinert und auf die lokal erzeugten Antworten erneut angewendet. Veränderte sich die Auswahl der Belege, wurden die betroffenen Gespräche mit beiden Modellen neu verarbeitet. Die Zahl der übernommenen Sätze misst die Ausbeute. Ein hoher Wert belegt keine höhere sachliche Präzision. In beiden Modellen blieben unklare Verweise und sprachlich schwache Formulierungen erhalten. 4B verband zum Beispiel zwei Tätigkeiten zu einer unverständlichen Beschreibung der Planung. 9B verwendete in einem Fall eine unpassende Präposition bei Gedanken an eine Besprechung. Eine unabhängige fachliche Bewertung steht aus.

## Drei zusätzliche Gespräche

Für eine gesonderte Probe dienten die nach Länge folgenden Fälle 8, 5 und 27 aus der Validierungsdatei. Vor dieser Probe waren ihre Ausgaben ungeprüft. Für diese drei Gespräche wurde keine Themenliste festgelegt. `topic` ist daher leer. Hier zählen Belegzuordnung, unterschiedliche Sätze und die Mindestzahl an Sätzen und Themenbereichen.

| Unveränderte Fassung zu Beginn der Zusatzprobe | Qwen 3 4B | Qwen 3.5 9B |
| --- | ---: | ---: |
| Formal bestanden | 3/3 | 3/3 |
| Sätze im Fließtext | 21 | 22 |
| Wiederholte Satzanfänge | 5 | 0 |
| Aufgeteilte Anfragen | 0 | 2 |
| Median je Fall | 9,7 s | 61,8 s |

Die beiden längeren 9B-Läufe dauerten mit dem geteilten Wiederholungsversuch 61,8 und 73,3 Sekunden. In der Sichtprüfung fiel auf, dass beide Modelle aus einer stichwortartigen Tagebuchnotiz eine laufende Tätigkeit machten. 9B leitete zudem aus einem einzelnen Nebensatz eine Belastung ab. Derartige Fragmente bleiben nach der Korrektur außerhalb des Fließtexts. In Fall 8 wurde eine verneinte Aussage zum Sterben zur Umformulierung ausgewählt. Die erweiterte Prüfung hält solche Stellen schon vor der Modellanfrage für die persönliche Durchsicht zurück. Das betraf auch die Belegauswahl in Fall 21 der längeren Reihe.

Die überarbeitete Fassung wurde auf die vorhandenen Ausgaben angewendet. Fall 8 lief wegen der geänderten Belegauswahl noch einmal mit beiden Modellen. In Fall 27 verblieben bei beiden Modellen sechs belegte Beschwerdesätze in nur einem Themenbereich. Der Fall verfehlt damit die formale Prüfung. Der Vergleich behält den Fehlerstatus bei. Das Programm ergänzt keine weitere Rubrik ohne Beleg.

| Nach Korrektur der Zusatzprobe | Qwen 3 4B | Qwen 3.5 9B |
| --- | ---: | ---: |
| Formal bestanden | 2/3 | 2/3 |
| Sätze im Fließtext | 22 | 17 |
| Wiederholte Satzanfänge | 4 | 0 |
| Aufgeteilte Anfragen | 0 | 1 |
| Median je Fall | 9,7 s | 16,8 s |

Diese zweite Auswertung ist keine unabhängige Bestätigung. Sie zeigt, wie die Korrekturen die Entwürfe der drei konkreten Fälle verändern.

## Weitere deutsche Gespräche

Der Lauf mit `THERAPY_SPLIT=style` nutzt die übrigen 16 Gespräche der oben verlinkten synthetischen Validierungsdatei. Sie haben 3.577 bis 5.062 Zeichen. Die vier längsten dieser Gruppe dienten als Entwicklungsfälle. Für die zwölf anschließenden Fälle blieb die gewählte Modellanweisung gleich. Die sprachliche Nachbearbeitung und Belegprüfung wurden auch anhand dieser Ausgaben angepasst. Die Messung ist daher keine unabhängige Validierung.

Lokal lief für beide Fassungen Ollama 0.40.25 mit `qwen3.5:9b` (Kennung `d63f830f28d5`), Temperatur 0 und Seed 42. Jede Fassung bekam zehn Belege pro Gespräch. Die Musterberichte aus dem Datensatz waren kein Teil der Eingabe. Die ausgegebenen Sätze wurden den jeweiligen Belegen gegenübergestellt. Nach Änderungen an den Prüfregeln wurden die lokalen Antworten erneut ausgewertet. Für geänderte Modellanfragen wurde das Modell erneut aufgerufen. In Fall 24 fiel eine weitere mehrdeutige Äußerung unter die persönliche Prüfung, sodass sich die Auswahl dort änderte. Zwei Zeitüberschreitungen wurden separat wiederholt. Die parallelen Vergleichsläufe eignen sich nicht für eine Laufzeitmessung.

| Kennzahl | Bisher, alle 16 | Neu, alle 16 | Bisher, weitere 12 | Neu, weitere 12 |
| --- | ---: | ---: | ---: | ---: |
| Formal bestanden | 15 | 15 | 12 | 11 |
| Übernommene Sätze | 100 | 77 | 80 | 55 |
| Vorkommen von „die Person“ | 81 | 24 | 68 | 20 |
| Vorkommen pro 100 übernommene Sätze | 81,0 | 31,2 | 85,0 | 36,4 |
| Entwürfe mit mehrfacher Nennung von „Person“ | 14 | 7 | 12 | 6 |
| Wiederholte Satzanfänge | 12 | 3 | 8 | 3 |

Gezählt wird die gesamte Vorschau der frei formulierten Sätze ohne Belege und Hinweise. `diePerson` erfasst die Wendung unabhängig von Großschreibung und Position, `person` das einzelne Wort in allen Kasus und `repeatedPerson` Entwürfe mit mehr als einem solchen Vorkommen. Der formale Test verlangt mindestens drei verschiedene Sätze in wenigstens zwei Rubriken, passende Sprecherbelege und übereinstimmende Ziffernfolgen. Für diese zusätzlichen Fälle gibt es keine vorgegebene Themenliste.

In Fall 14 wurde aus „Morgens kommt die Person kaum aus dem Bett.“ die Formulierung „Morgens fällt es schwer, aus dem Bett zu kommen.“ Die neue Prüfung hielt eine aus einem Satzfragment abgeleitete Befürchtung zurück. Die verbleibenden vier Sätze gehörten alle zur selben Rubrik. Der Fall verfehlt deshalb die formale Prüfung. In der früheren Fassung blieb Fall 11 nach Erreichen des Ausgabelimits unvollständig und zählte als Fehlschlag.

In Fall 16 bestand zunächst kein einziger Satz die Prüfung. Wenn bei mindestens vier Belegen kein Satz die Prüfung besteht, versucht der Server es einmal in zwei kleineren Gruppen. Bei einem Fehler bleiben die ursprünglichen Belege sichtbar. In diesem Fall ergaben sich fünf Sätze. In den Fällen 16 und 24 kam „die Person“ weiterhin in jedem übernommenen Satz vor. Eine weitere redaktionelle Modellanfrage half in der Probe kaum und gehört nicht zum Ablauf.

**Grenzen der Messung** sind die kleinere Zahl der übernommenen Aussagen, teils schwerfällige Passivformulierungen und weiterhin mögliche Bedeutungsverschiebungen. Der Rückgang der Wiederholungen allein belegt keine höhere inhaltliche Qualität. Jeder Entwurf erfordert eine fachliche Prüfung am Original.

## Lokal wiederholen

Die beiden JSONL-Dateien nach der [Downloadanleitung](psychotherapie-ki-deutsch.md#reproduktion) in `THERAPY_PUBLIC_DIR` ablegen. Für diesen Vergleich sind nur `train.jsonl` und `val.jsonl` erforderlich. Die installierten Projektabhängigkeiten und beide Modellgewichte müssen lokal verfügbar sein. Der Test lädt keine Modelle aus dem Netz. Die in der Praxis eingestellte Modellkennung bleibt unverändert.

```sh
export OLLAMA_URL=http://127.0.0.1:11434
THERAPY_SPLIT=train node --import tsx scripts/therapy-report-comparison.mjs
THERAPY_SPLIT=val node --import tsx scripts/therapy-report-comparison.mjs
THERAPY_SPLIT=extra node --import tsx scripts/therapy-report-comparison.mjs
# Nur val.jsonl und das Standardmodell für die 16 weiteren Gespräche
THERAPY_SPLIT=style node --import tsx scripts/therapy-report-comparison.mjs
node --import tsx --test server/therapy-language.test.ts server/therapy-model.test.ts
```

Standardmäßig erscheinen nur Kennzahlen. Mit `--review` gibt das Vergleichsskript die übernommenen Sätze mit dem jeweils zugehörigen synthetischen Beleg zusätzlich auf der Standardfehlerausgabe aus. `before` zählt wiederholte Einstiege in den ursprünglichen Modellformulierungen der tatsächlich übernommenen Sätze, `repeated` in der fertigen Vorschau. Die Kennzahlen schließen die Aufwärmanfrage aus. `splitRetries` erfasst Fälle, bei denen das Modell sein Ausgabelimit erreicht hat. `emptyRetries` zählt erneute Versuche bei leerem Fließtext, `failed` unvollständige oder fehlgeschlagene Auswertungen. Besteht ein Fall die formale Prüfung nicht, endet der Vergleich mit einem Fehlerstatus. Mit dem aktuellen Code wird die heutige Fassung ausgeführt. Die bisherigen Werte dokumentieren den früheren Stand. Ausgaben und Zeitmessungen können auch bei gleicher Konfiguration variieren.
