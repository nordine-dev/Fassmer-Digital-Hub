# Bootsprüfung

Prototyp einer Webanwendung für die Prüfung und Instandhaltung von Rettungsbooten und Sicherheitsausrüstung.

Dies ist ein unabhängiges Demoprojekt und kein offizielles Fassmer-Produkt.

## Aktueller Stand

| Phase | Umfang | Stand |
|---|---|---|
| 2 | Grundgerüst mit React und Express | Fertig |
| 3 | Anbindung an MongoDB Atlas, Datenmodelle und Demodaten | Fertig |
| 4 | Registrierung, Anmeldung und Bootsverwaltung | Fertig |
| 5 | Bootsprüfungen, Prüfhistorie, Übersicht und responsive Darstellung | Fertig |
| 6 | KI-Assistent im Demomodus, Behebung von Wartungsmängeln | Fertig |
| 7 bis 8 | PDF-Berichte (auf Deutsch), Abschlusstest | Noch nicht umgesetzt |

## Voraussetzungen

- Node.js 24 (in der Entwicklung verwendete Version)
- Ein Cluster bei MongoDB Atlas. Lokale MongoDB-Adressen werden abgelehnt.

## Einrichtung

1. Abhängigkeiten installieren:

   ```
   cd server
   npm install
   cd ../client
   npm install
   ```

2. Falls `server/.env` fehlt: `server/.env.example` nach `server/.env` kopieren und `JWT_SECRET` setzen. Die Beispieldatei zeigt, wie sich ein Wert erzeugen lässt.

3. In Atlas:
   - Unter **Database Access** einen Datenbankbenutzer anlegen.
   - Unter **Network Access** die eigene IP-Adresse freigeben.
   - Unter **Connect > Drivers** die Verbindungszeichenfolge kopieren.

4. `MONGODB_URI` in `server/.env` eintragen, mit dem Datenbanknamen `boat_inspection`. Sonderzeichen im Passwort müssen URL-kodiert sein:

   ```
   MONGODB_URI=mongodb+srv://<Benutzer>:<Passwort>@<Cluster>.mongodb.net/boat_inspection
   ```

   Falls das Netzwerk `mongodb+srv://`-Adressen nicht auflöst, die `mongodb://`-Zeichenfolge verwenden, die Atlas für ältere Node.js-Treiber anbietet.

5. `SEED_ADMIN_PASSWORD` und `SEED_INSPECTOR_PASSWORD` in `server/.env` setzen: jeweils 12 bis 72 Zeichen und voneinander verschieden.

6. Demodaten einmalig anlegen:

   ```
   cd server
   npm run seed
   ```

   Der Befehl legt zwei Konten und acht fiktive Boote an. Enthält die Datenbank bereits Daten, bricht er ohne Änderung ab.

7. Optional sieben fiktive Prüfungen anlegen, damit die Übersicht Werte zeigt:

   ```
   npm run seed:inspections
   ```

   Voraussetzung sind die Konten und Boote aus Schritt 6. Gibt es bereits Prüfungen, bricht der Befehl ohne Änderung ab.

## Demokonten

| E-Mail-Adresse | Rolle | Passwort |
|---|---|---|
| admin@example.com | Administration | `SEED_ADMIN_PASSWORD` in `server/.env` |
| inspector@example.com | Prüfer/-in | `SEED_INSPECTOR_PASSWORD` in `server/.env` |

Eine spätere Änderung dieser Variablen ändert die Passwörter bestehender Konten nicht.

| Aktion | Prüfer/-in | Administration |
|---|---|---|
| Boote ansehen, suchen, anlegen und bearbeiten | Ja | Ja |
| Boote ohne Prüfungen und Mängel löschen | Nein | Ja |
| Alle Prüfungen und die Übersicht ansehen | Ja | Ja |
| Prüfung beginnen | Ja | Ja |
| Laufende Prüfung ändern, abschließen oder verwerfen | Nur eigene | Ja |
| Abgeschlossene Prüfung ändern | Nein | Nein |
| Alle Mängel ansehen und den KI-Assistenten nutzen | Ja | Ja |
| Mangel als behoben markieren oder KI-Empfehlung dazu anfordern | Nur selbst gemeldete | Ja |
| Behobenen Mangel wieder öffnen | Nein | Ja |

Neue Registrierungen erhalten immer die Rolle Prüfer/-in. Über die Anwendung lassen sich keine Administrationsrechte vergeben.

## Ablauf einer Prüfung

1. Prüfung auf der Seite eines Bootes oder unter **Bootsprüfungen** beginnen. Je Boot ist nur eine laufende Prüfung möglich. Ausgemusterte Boote können nicht geprüft werden.
2. Die 19 Prüfpunkte mit „In Ordnung“, „Mangel“ oder „Nicht geprüft“ bewerten. Änderungen werden automatisch gespeichert.
3. Prüfung abschließen. Jeder Mangel braucht eine Beschreibung, jeder nicht geprüfte Punkt eine Begründung.
4. Danach ist das Protokoll gesperrt, und jeder Mangel wird als Wartungsmangel gespeichert.

Die Checkliste in `server/src/config/checklistTemplate.js` ist ein allgemeines Beispiel und keine offizielle Prüfanweisung. Eine abgeschlossene Prüfung gibt die erfassten Ergebnisse wieder. Sie bestätigt nicht, dass ein Boot sicher betrieben werden kann.

## Behebung von Mängeln

Unter **Wartungsmängel** einen Mangel öffnen und eintragen, was durchgeführt wurde. Gespeichert werden Vermerk, Datum und Person.

Der Verlauf bleibt vollständig erhalten. Öffnet die Administration einen Mangel wieder, bleibt der frühere Behebungsvermerk sichtbar.

## KI-Assistent

**Der Assistent läuft im Demomodus.** Seine Antworten folgen festen Regeln in `server/src/services/ai/demoProvider.js`. Es wird kein KI-Modell verwendet, und keine Daten verlassen den Server. Er versteht deutsche und englische Beschreibungen und antwortet auf Deutsch.

| Ort | Funktion |
|---|---|
| Seite KI-Assistent | Schlägt zu einer Beschreibung Kategorie und erste Prüfschritte vor oder fragt nach. Es wird nichts gespeichert. |
| Seite eines Mangels | Schlägt erste Prüfschritte vor und speichert sie beim Mangel |
| Seite Wartungsmängel | Fasst die offenen Mängel zusammen |

Der Server setzt für jeden Anbieter diese Grenzen durch:

- Jede Antwort trägt den Hinweis, dass sie eine Empfehlung und keine offizielle Sicherheitsanweisung ist.
- Antworten, die beurteilen, ob ein Boot sicher betrieben werden kann, werden abgelehnt.
- Die KI kann weder Status und Schweregrad eines Mangels noch ein Prüfergebnis ändern.

Der Wortfilter ist eine zusätzliche Absicherung und erkennt nicht jede denkbare Formulierung. Alle sicherheitsrelevanten Entscheidungen trifft qualifiziertes Fachpersonal.

Um später einen echten Anbieter anzubinden: `analyze()` und `summarize()` umsetzen, den Anbieter in `server/src/services/ai/index.js` eintragen und seinen Namen für `AI_PROVIDER` in `server/src/config/env.js` zulassen.

## Starten

In zwei Terminals:

```
cd server
npm run dev
```

```
cd client
npm run dev
```

Danach http://localhost:5173 öffnen und mit einem Demokonto anmelden. Die Seite **Systemstatus** zeigt, ob API und Atlas tatsächlich verbunden sind. Sie ist auch ohne Anmeldung erreichbar.

Falls PowerShell `npm` blockiert, stattdessen `npm.cmd` verwenden.

## Testen und bauen

```
cd server
npm test
```

| Befehl | Umfang |
|---|---|
| `npm run test:unit` | Prüfungen ohne Datenbank, einschließlich der KI-Regeln |
| `npm run test:db` | Anmeldung, Boote, Prüfungen, Mängel, Übersicht und Demodaten auf Atlas (etwa eine Minute) |
| `npm test` | Beides nacheinander |

Die Testdateien laufen gleichzeitig, jede mit eigenen Sammlungen (`worker1_...` usw.).

Die Datenbanktests verwenden ausschließlich `boat_inspection_test` und **leeren diese Datenbank** vor und nach jedem Lauf. Mit jeder anderen Datenbank verweigern sie den Start. Der Atlas-Benutzer braucht dort Lese- und Schreibrechte. Die Datenbanktests nicht zweimal gleichzeitig starten.

Oberfläche bauen:

```
cd client
npm run build
```

## Sprache

Die Oberfläche und alle Meldungen sind deutsch, Datumsangaben haben das Format TT.MM.JJJJ. In MongoDB stehen weiterhin feste englische Werte wie `In service`. Die deutschen Bezeichnungen dazu stehen in `client/src/utils/labels.js`.

## Aufbau

```
client/src/api          API-Aufrufe
client/src/components   Wiederverwendbare Oberflächenbausteine
client/src/context      Angemeldete Person
client/src/pages        Eine Komponente je Seite
client/src/utils        Formulare, Eingabeprüfung, Bezeichnungen und Formate
server/src/config       Konfiguration, Datenbankverbindung und Checkliste
server/src/models       User, Boat, Inspection, MaintenanceIssue
server/src/controllers  Bearbeitung der Anfragen
server/src/routes       Adressen der API
server/src/middleware   Anmeldung, Eingabeprüfung, Anfragelimits, Fehlerbehandlung
server/src/services     Fachregeln für Anmeldung, Boote, Prüfungen, Mängel und Übersicht
server/src/services/ai  KI-Anbieter und Sicherheitsprüfungen
server/src/validators   Prüfung der Anfragen
server/src/seed         Fiktive Demodaten
server/tests            Automatische Tests
```

## Sicherheit

- Passwörter werden nur als bcrypt-Hash gespeichert.
- Nach 10 fehlgeschlagenen Anmeldungen ist eine Adresse bis zu 15 Minuten gesperrt. Ein Neustart des Servers hebt die Sperre auf.
- Das Anmeldetoken liegt im localStorage. Für einen Prototyp ist das vertretbar, im Produktivbetrieb sind httpOnly-Cookies vorzuziehen.
- Zugangsdaten gehören ausschließlich in `server/.env`. Git ignoriert diese Datei.
- Alles in `client/.env` ist im Browser sichtbar. Dort dürfen keine Geheimnisse stehen.
