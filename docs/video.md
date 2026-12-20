# Videosprechstunde im Testbetrieb

Für [Ziel 14.0](roadmap-10-20.md#140--videosprechstunde-aus-dem-kalender) können zwei Browser Bild und Ton per WebRTC austauschen. Alternativ unterstützt der Kalender den vorhandenen MeetOne-Adapter für einen separat freigegebenen Testmandanten. Der Kalender bleibt ohne Videodienst nutzbar. Nur erfundene Fälle verwenden. Die [Laborprobe](roadmap-stand.md#131-bis-136--videoprobe) ersetzt keine Anbieterprüfung oder Freigabe für den Praxisbetrieb.

## Einen Testtermin durchführen

1. In einer getrennten Testinstallation mit `SEED_DEMO=true` als Praxisleitung unter **Kalender → Videosprechstunde** den Testdienst aktivieren. Während eines aktiven oder pausierten Piloten ist der Videotest gesperrt.
2. Einen offenen Einzeltermin für die eigene Person wählen. Die zuständige Fachkraft braucht Schreibrechte für Kalender und Akte. Die Uhrzeit und Terminart kommen aus dem Kalender. Termine aus Verordnungsserien bleiben in ihrem eigenen Ablauf.
3. **Einladung erstellen** und den nur einmal angezeigten Link direkt an die Testperson weitergeben. Bei Verlust die Einladung zurückziehen und neu erstellen. Eine Umbuchung, eine Absage oder eine andere Änderung am Termin sperrt den bisherigen Link automatisch.
4. Die Testperson öffnet den Link in einem eigenen Browserfenster. Beide Seiten prüfen Bild und Ton. Erst nach **Im Wartezimmer anmelden** erhält der Gast einen Prüfcode. Die Fachkraft prüft Identität und Termin über einen getrennt vereinbarten Weg, gibt den Code ein und lässt den Gast ein. Der Code allein belegt keine Identität.
5. Für die Abbruchprobe **Verbindung unterbrechen** wählen. Beide Seiten prüfen erneut Kamera und Mikrofon und wiederholen die Anmeldung mit neuem Code. Bei geöffnetem Dialog bleibt der Protokollentwurf erhalten. Nach dem erneuten Einlass muss die Fachkraft den Abschluss erneut bestätigen. Für einen Rückruf oder eine Umbuchung zuerst den ungespeicherten Entwurf verwerfen. Rückruf und Terminvereinbarung führt das Team selbst durch.
6. Nach einer erfolgreichen Verbindung Gesprächsform, tatsächliche Dauer, Verlauf und Abrechnungsweg eintragen. **Protokoll bestätigen** speichert einen verschlüsselten Akteneintrag, schließt den Termin und sperrt die Einladung. Der allgemeine Kalender bucht keine Leistung oder Kontingenteinheit.
7. Unter **Videoaufgaben** prüft die Praxisleitung die Dauer und den Abrechnungsweg. Bei **Noch offen** zuerst KV oder Privat wählen. Eine bestätigte Freigabe oder der Abschluss ohne Leistung gilt einmal für diesen Vorgang. Die Testfreigabe dokumentiert die Entscheidung. Sie stellt keine Rechnung aus und sendet nichts an eine Abrechnungsstelle.

## Optionaler Anbieterzugang

Für den externen Vergleich mit dem Anbieter vorab Testmandant, Testidentitäten, Schnittstelle, Gültigkeit des Nachweises, erlaubte Daten, Löschung, Ausfallweg und Kündigung vereinbaren. Anbieterstatus und fachliche Eignung unabhängig prüfen. Die Software überprüft die eingegebene Referenz nicht bei einer Zertifizierungsstelle.

1. Nur für den vereinbarten Testmandanten `OPENHEALTH_PRIVATE_VIDEO_ORIGIN` und `OPENHEALTH_MEETONE_API_TOKEN` am Server hinterlegen. Der Adapter teilt diese Einstellungen mit dem Privatportal. Für den Kalender zusätzlich `OPENHEALTH_VIDEO_MEETONE_TEST=true` setzen. Das Token bleibt auf dem Server. Die automatisierten Tests verwenden ausschließlich eine simulierte Gegenstelle.
2. Als Praxisleitung einen eventuell aktiven lokalen Dienst zuerst abschalten. Unter **MeetOne-Testmandant freigeben** die Referenz und das Ablaufdatum eintragen. Den geprüften Umfang bestätigen. Ohne diese Freigabe legt der Kalender keinen Anbieterraum an.
3. Die Einladung öffnet das lokale Wartezimmer. Erst nach Einlass übermittelt der Server den Beginn, die geplante Dauer, einen festen Raumnamen, technische Optionen und eine aus dem Einlass erzeugte Referenz. Namen, Aktenkennung, Diagnose, Terminnotiz und Protokoll gehören nicht zur Anfrage.
4. Beide Seiten öffnen ihren eigenen Anbieterzugang. Bild und Ton laufen dort im separaten Fenster. Anschließend kehren beide zu OpenHealth zurück und bestätigen ihre Teilnahme manuell. OpenHealth kennt die Medienverbindung des Anbieters nicht. Bei einer Störung **Verbindung unterbrechen** wählen, die Sperre prüfen und bei Fortsetzung erneut einlassen.
5. Bei Umbuchung, Absage, Unterbrechung und Abschluss erlischt der lokale Zugang zur bisherigen Verbindung. Bereits geöffnete Anbieterfenster benötigen zusätzlich die Bestätigung der Gegenstelle. Unter **Videoaufgaben** fehlgeschlagene Sperren erneut versuchen. Bei unklarer Raumerstellung zuerst den Bestand im Testmandanten prüfen und den Raum dort gegebenenfalls schließen. Erst dann die externe Sperre bestätigen. Bis zur Klärung wird für denselben Termin kein zweiter Anbieterraum angelegt.
6. Zum Beenden **Testdienst abschalten** und offene Sperren abgleichen. Danach die Kalenderoption entfernen, den vereinbarten Zugang beim Anbieter widerrufen und die Kündigung dokumentieren. Eine weitere Verwendung des gemeinsamen Tokens im Privatportal vorher prüfen. Das Abschalten des Kalendertests kündigt keinen Vertrag.

Die verschlüsselten Videoaufgaben ab Schema 25 erhalten die Auswahl des Ersatzwegs und die Abrechnungsentscheidung. Die Abrechnungsaufgabe enthält keinen Gesprächsverlauf. Der Ausstieg entfernt Anbieterzugänge. Nach einer Wiederherstellung vor erneuter Aktivierung die noch offenen Aufgaben prüfen.

## Video mit Therapiekontingent

Für einen bereits unter [Therapieplanung](https://docs.openhealth.whatifthis.works/start/practice/) zugeordneten
Einzeltermin dort **Videotermin öffnen** wählen. Einladung und Wartezimmer
funktionieren wie oben. In Schritt 6 legt **Protokoll bestätigen** die Sitzung
im zugriffsbeschränkten Modul Psychotherapie ab, bucht die vorgemerkten
Einheiten und schließt den Termin gemeinsam ab. Die allgemeine Akte erhält
keine Kopie. Der Abschluss über den allgemeinen Kalender ist bei offener
Therapiezuordnung gesperrt. Die Leistung danach gesondert vormerken.

## Privatpraxis mit Terminserie

1. Einen synthetischen PKV-, Beihilfe- oder Selbstzahlerfall mit gültiger Zusage oder Vereinbarung öffnen. Der eigenen Behandlungsperson einen Einzeltermin im Kontingent zuordnen. In der Privatakte **Privatvideo öffnen** wählen. Der Dienst muss zuvor im Kalender aktiviert sein.
2. Für Hinweise unter **Testbatterien und Patientenkontakt** einen persönlichen Terminkontakt mit Erinnerungen und Einwilligung für Video anlegen. Die Testperson aktiviert Push separat in der Patienten-App. Der Server benötigt die vorhandene Push-Konfiguration. Der Web-Push enthält keine Nutzdaten. Der angezeigte Hinweis nennt weder Termin noch Fachrichtung, Namen oder Link. Den Einladungslink getrennt weitergeben.
3. Die App markiert bevorstehende Termine und aktive Einladungen der Serie. Der Versand berücksichtigt Termine für heute und morgen, aktuelle Einladungen und Änderungen an bereits angekündigten Terminen. Bei Umbuchung den alten Link prüfen und neu einladen. Für die Widerrufsprobe **Einladung zurückziehen** wählen. Beide alten Links müssen unbrauchbar sein.
4. Geräteprüfung, Warteraum und Wiederaufnahme wie oben durchführen. Bei endgültigem Abbruch **Rückruf vereinbaren** oder **Ersatztermin planen** wählen und die offene Aufgabe im Kalender bearbeiten. Dabei entstehen weder Sitzung noch Leistung.
5. Bei erfolgreichem Gespräch das Protokoll mit tatsächlicher Dauer bestätigen. Der Verlauf bleibt in Psychotherapie. Offene Entwürfe vorher klären. Die Praxisleitung kann die Privatabrechnung in den Videoaufgaben vorab freigeben oder ohne Leistung abschließen. Alternativ kann sie bei vorhandenen Rechten direkt in der Privatakte freigeben und vormerken.
6. In der zugehörigen Serie Gebührenordnung und eine passende Einzelleistung manuell auswählen. Dauer, Vereinbarung, Videoeignung und Abrechnungshinweise prüfen. Die Vormerkung verwendet den Katalogpreis. Sie bleibt auch bei zwei gleichzeitigen Bestätigungen einmalig. Der Rechnungslauf erfolgt separat. Die Ziffernauswahl ist keine fachliche Empfehlung.

**Versand prüfen** · Die Privatakte zeigt einen offenen Fehler beim Laden oder über **Aktualisieren**. Unter **Testbatterien und Patientenkontakt → Eingänge prüfen** stehen Annahme durch den Push-Dienst, erneuter Versuch oder endgültiger Fehler. Die Annahme bestätigt keinen Empfang. Bei vorübergehenden Fehlern erfolgen höchstens vier Versuche mit Wartezeiten von mindestens einer, fünf und 25 Minuten. Längere Wartezeiten des Dienstes haben Vorrang. Nach endgültigem Ausfall ist das Abonnement deaktiviert. Die Praxis klärt den Ersatzweg außerhalb der App und dokumentiert ihn. Eine erneute Anmeldung alleine schließt die Aufgabe nicht.

## Externe Probe für Paket 19

Die lokale Gegenstelle simuliert die [MeetOne-Raumschnittstelle](https://help.meetone.io/developers/video-api/rooms-endpoints). Die externe Probe erfordert die [Adresse des Testmandanten und einen dafür ausgestellten API-Zugang](https://help.meetone.io/developers/getting-started/api-overview). Token, Prüfnachweis und Gültigkeit müssen vom vorgesehenen Anbieter beziehungsweise der verantwortlichen Prüfstelle stammen.

In einer separaten Testumgebung die folgenden Variablen setzen. Alternativ die von Git ignorierte Datei `.env.meetone-test` mit Leserechten nur für das eigene Konto verwenden. Bereits gesetzte Prozessvariablen haben Vorrang.

```dotenv
OPENHEALTH_VIDEO_MEETONE_TEST=true
OPENHEALTH_PRIVATE_VIDEO_ORIGIN=
OPENHEALTH_MEETONE_API_TOKEN=
OPENHEALTH_VIDEO_TEST_CERTIFICATE=
OPENHEALTH_VIDEO_TEST_VALID_UNTIL=
```

Die Adresse enthält ausschließlich den HTTPS-Ursprung des freigegebenen Mandanten. Als Nachweis eine Referenz und als Ablaufdatum das Format JJJJ-MM-TT verwenden. Die letzten beiden Variablen gelten nur für das Prüfprogramm. Die Freigabe im Kalender bleibt ein eigener Schritt.

- `npm run check:private-video` prüft die lokale Konfiguration ohne Netzwerkzugriff. `configured` bestätigt nur die Vollständigkeit und das Datum.
- `npm run check:private-video -- --run` legt genau einen synthetischen Raum für 50 Minuten an, prüft die getrennten Zugänge, den Warteraum und die deaktivierten Anbietereinladungen, schließt den Raum und liest den Endstatus zurück. Der Bericht enthält die technische Referenz, keine Zugangsdaten. Bei unklarer Erstellung oder Sperre den Bestand anhand der Referenz beim Anbieter prüfen und vor einer Wiederholung den Raum schließen.
- `verified` gilt ausschließlich für die Schnittstellenprobe. Mit zwei Geräten zusätzlich die Schritte der Privatpraxis samt echter Medienverbindung und neutralem Push durchlaufen. Testdatum, Nachweisstand, Ergebnis der Sperrung, Zahl der Sitzungen und Leistungen sowie offene Abweichungen protokollieren. Die externe Abnahme und der Einsatz mit realen Daten bleiben bis zur gesonderten Prüfung offen.

## Testgrenzen und Fehlerfälle

- Die Browser benötigen einen sicheren Kontext. Für zwei Fenster auf demselben Rechner genügt localhost. Für ein zweites Gerät im Praxisnetz brauchen beide eine erreichbare HTTPS-Adresse der Testinstallation. Die Browser müssen sich direkt erreichen können. OpenHealth betreibt in dieser Probe keinen Relay-Dienst und verwendet keine externen ICE-Server. Wie bei direkten WebRTC-Verbindungen können Netzadressen für die Gegenseite sichtbar sein.
- Der Link enthält einen zufälligen, auf 24 Stunden begrenzten Zugang im URL-Fragment. Der Gastzugang entfernt das Fragment nach dem Laden. Das Gastfenster sendet keine Praxis-Cookies und erhält weder Namen noch Akten- oder Kalenderdaten. Die Datenbank enthält nur den Hash des Zugangscodes. Pro Termin gilt höchstens eine Einladung, pro Einlass genau ein Gastfenster und ein zugehöriges Behandlungsfenster.
- Im lokalen Modus übermittelt der Praxisserver die Verbindungsbeschreibungen über den separaten Videokanal. Er hält sie höchstens eine Minute im Arbeitsspeicher eines einzelnen Serverprozesses. Nach dem Einlass übertragen die Browser Bild und Ton direkt. OpenHealth zeichnet keine Medien auf und übergibt keine Gesprächsdaten an die KI.
- Beide Fenster prüfen die Berechtigung regelmäßig. Eine abgewiesene Anfrage oder ein Zeitablauf stoppt lokal Bild und Ton. Bei unsicherem Sperrstatus den Zugang nach Wiederkehr des Praxisservers erneut prüfen und die Einladung zurückziehen. Bei einem Ausfall bleiben unbestätigte Sitzungen ohne Akteneintrag. Die Praxisleitung kann über **Testdienst verwalten** sämtliche Einladungen der Installation sperren. Nach einer Wiederherstellung wird der Testdienst deaktiviert.

## Wiederholbare Tests

Die Tests brauchen eine separate PostgreSQL-Testdatenbank in `TEST_DATABASE_URL`. Der Browsertest setzt zusätzlich den aktuellen Web-Build und Playwright mit Chromium voraus. Er nutzt zwei getrennte Browserkontexte sowie künstliche Kamera- und Mikrofonspuren. Die mobile Ansicht simuliert einen 375 Pixel breiten Bildschirm.

```sh
npm run build
node --import tsx --test server/video.test.ts server/video-v13.test.ts server/meetone-check.test.ts
node --import tsx --test scripts/video-browser.mjs
```

Die Tests prüfen unter anderem doppelte Einladungen, Terminwechsel, die Trennung zweier Räume, fehlende Rechte, eine unterbrochene und wiederaufgenommene Verbindung sowie die einmalige Zuordnung des Protokolls zur richtigen Akte. Ein Versuch mit zwei physischen Geräten und der unabhängigen Gegenstelle bleibt offen.
