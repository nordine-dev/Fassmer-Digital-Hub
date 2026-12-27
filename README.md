# Bootsprüfung

Prototyp einer Webanwendung für die Prüfung und Instandhaltung von Rettungsbooten und Sicherheitsausrüstung.

Dies ist kein offizielles Fassmer-Produkt.

## Aktueller Stand

| Phase | Umfang | Stand |
|---|---|---|
| 2 | Grundgerüst mit React und Express | Fertig |
| 3 | Anbindung an MongoDB Atlas, Datenmodelle und Beispieldaten | Fertig |
| 4 | Registrierung, Anmeldung und Bootsverwaltung | Fertig |
| 5 | Bootsprüfungen, Prüfhistorie, Übersicht und responsive Darstellung | Fertig |
| 6 | KI-Assistent mit Google Gemini oder festen Regeln, Behebung von Wartungsmängeln | Fertig |
| 7 | PDF-Prüfberichte, Benutzerverwaltung, Rollen, Einstellungen und Änderungsprotokoll | Fertig |
| 8 | Abschlusstest | Noch nicht umgesetzt |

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

6. Beispieldaten einmalig anlegen:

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

## Beispielkonten

| E-Mail-Adresse | Rolle | Passwort |
|---|---|---|
| admin@example.com | Administrator/-in | `SEED_ADMIN_PASSWORD` in `server/.env` |
| inspector@example.com | Prüfer/-in | `SEED_INSPECTOR_PASSWORD` in `server/.env` |

Eine spätere Änderung dieser Variablen ändert die Passwörter bestehender Konten nicht.

## Verknüpfte Demo-Daten in der Testdatenbank

`npm run seed:showcase` legt 6 fiktive Benutzer, 8 Boote, 10 Prüfungen und 11 Wartungsmängel an, die miteinander verknüpft sind. Der Befehl schreibt immer in `boat_inspection_test`, nie in die Datenbank aus `MONGODB_URI`. Er ergänzt nur, was fehlt, und kann beliebig oft laufen. Die Inhalte stehen in `server/src/seed/showcaseData.js`.

`npm run dev:showcase` startet die API mit dieser Testdatenbank, anstelle von `npm run dev`.

| Konto | Rolle | Passwort |
|---|---|---|
| katharina.brandt@example.com | Administrator/-in | `SEED_ADMIN_PASSWORD` |
| jonas.petersen@example.com, miriam.albrecht@example.com | Prüfer/-in | `SEED_INSPECTOR_PASSWORD` |
| emre.aydin@example.com, lena.hoffmann@example.com | Techniker/-in | `SEED_INSPECTOR_PASSWORD` |
| tobias.kranz@example.com | Techniker/-in, deaktiviert | keine Anmeldung möglich |

## Rollen und Berechtigungen

| Aktion | Prüfer/-in | Techniker/-in | Administrator/-in |
|---|---|---|---|
| Boote ansehen, suchen, anlegen und bearbeiten | Ja, siehe Zuweisung | Nein | Ja |
| Boote ohne Prüfungen und Mängel löschen, Prüfer zuweisen | Nein | Nein | Ja |
| Prüfungen ansehen, PDF-Bericht herunterladen | Ja, siehe Zuweisung | Nein | Ja |
| Übersicht ansehen | Eigene Arbeit und sichtbare Boote | Eigene Aufträge | Alles, mit Benutzerzahlen |
| Prüfung beginnen | Ja | Nein | Ja |
| Laufende Prüfung ändern, abschließen oder verwerfen | Nur eigene | Nein | Ja |
| Abgeschlossene Prüfung ändern | Nein | Nein | Nein |
| Mängel ansehen | Ja, siehe Zuweisung | Nur zugewiesene | Ja |
| KI-Assistenten nutzen | Ja | Nein | Ja |
| Mangel bearbeiten: Notiz, Bearbeitung beginnen, als behoben markieren | Nur selbst gemeldete | Nur zugewiesene | Ja |
| Techniker zuweisen, behobenen Mangel wieder öffnen | Nein | Nein | Ja |
| Eigenes Profil und Passwort ändern | Ja | Ja | Ja |
| Benutzer, Rollen, Systemeinstellungen, Änderungsprotokoll | Nein | Nein | Ja |

**Fotos von Booten:** Beim Anlegen und Bearbeiten lässt sich ein eigenes Foto auswählen. Der Browser verkleinert es vor dem Senden auf höchstens 300 KB. Ohne eigenes Foto erscheint ein Beispielfoto für den Bootstyp. Listen und Seiten von Prüfungen und Mängeln zeigen immer das Beispielfoto.

**Zuweisung von Booten:** Ein Boot ohne Zuweisung sehen alle Prüfer. Sobald jemand zugewiesen ist, sehen es nur noch diese Personen und die Administration. Das gilt auch für Prüfungen und Mängel des Bootes. Eigene Prüfungen und selbst gemeldete Mängel bleiben immer sichtbar.

Die Regeln stehen an drei Stellen: je Adresse in `server/src/routes/index.js`, je Datensatz in `server/src/services/accessService.js` und für die Anzeige in `client/src/utils/permissions.js`. Entscheidend ist immer der Server.

Neue Registrierungen erhalten immer die Rolle Prüfer/-in. Administrationsrechte kann nur ein Administrator vergeben, und niemand kann die eigene Rolle ändern.

## Benutzerverwaltung

- **Anlegen und Passwort zurücksetzen:** Die Anwendung erzeugt ein temporäres Passwort und zeigt es genau einmal an. Es muss bei der nächsten Anmeldung geändert werden. Diese Passwörter werden nicht per E-Mail verschickt.
- **Passwort vergessen:** Über den Link auf der Anmeldeseite fordern Benutzer selbst eine E-Mail an. Der Link darin gilt 60 Minuten und nur einmal. Dafür müssen `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` und `SMTP_PASSWORD` gesetzt sein, lokal in `server/.env` und auf Vercel im Server-Projekt. Fehlen sie lokal, erscheint der Link im Terminal des Servers.
- **Deaktivieren:** Das Konto wird sofort überall abgemeldet. Konten werden nicht gelöscht, damit alle Datensätze ihren Verfasser behalten.
- **Schutz vor Aussperren:** Administratoren können ihre eigene Rolle und ihren eigenen Status nicht ändern. Es bleibt immer mindestens ein aktiver Administrator.
- **Änderungsprotokoll:** Änderungen an Benutzern, Rollen und Einstellungen werden mit Person und Zeitpunkt gespeichert. Passwörter erscheinen dort nie.

## Einstellungen

| Bereich | Inhalt | Zugriff |
|---|---|---|
| Mein Profil | Name, Position, Telefon | Alle |
| Passwort und Sicherheit | Passwort ändern, andere Geräte abmelden | Alle |
| Unternehmen | Firmendaten und Logo (PNG oder JPEG, höchstens 300 KB) | Administration |
| Prüfberichte | Titel, Fußzeile, Logo, Bemerkungen, Unterschriftenfeld | Administration |
| Allgemein und Sprache | Name der Anwendung, Einträge je Seite, Ansprechpartner, Sprache (nur Deutsch) | Administration |
| Zugang | Registrierung öffnen oder schließen, Sitzungsdauer | Administration |
| Änderungsprotokoll | Alle protokollierten Änderungen | Administration |

Solange nichts gespeichert wurde, gelten die Vorgaben aus `server/src/models/Setting.js`. Bleibt die Sitzungsdauer leer, gilt `JWT_EXPIRES_IN` aus `server/.env`.

Bestehende Daten müssen nicht umgestellt werden. Beim ersten Serverstart nach der Aktualisierung entstehen die Sammlungen `auditlogs` und `settings` sowie neue Indizes.

## Ablauf einer Prüfung

1. Prüfung auf der Seite eines Bootes oder unter **Bootsprüfungen** beginnen. Je Boot ist nur eine laufende Prüfung möglich. Ausgemusterte Boote können nicht geprüft werden.
2. Die 19 Prüfpunkte mit „In Ordnung“, „Mangel“ oder „Nicht geprüft“ bewerten. Änderungen werden automatisch gespeichert.
3. Prüfung abschließen. Jeder Mangel braucht eine Beschreibung, jeder nicht geprüfte Punkt eine Begründung.
4. Danach ist das Protokoll gesperrt, und jeder Mangel wird als Wartungsmangel gespeichert.
5. Den Prüfbericht über **PDF herunterladen** auf der Seite der Prüfung speichern.

Die Checkliste in `server/src/config/checklistTemplate.js` ist ein allgemeines Beispiel und keine offizielle Prüfanweisung. Eine abgeschlossene Prüfung gibt die erfassten Ergebnisse wieder. Sie bestätigt nicht, dass ein Boot sicher betrieben werden kann.

## Behebung von Mängeln

1. Die Administration weist den Mangel auf seiner Seite einem Techniker zu.
2. Der Techniker trägt einen Vermerk ein und beginnt die Bearbeitung. Weitere Notizen sind jederzeit möglich.
3. Mit dem Vermerk zur Behebung wird der Mangel als behoben markiert.

Wer einen Mangel gemeldet hat, kann ihn auch ohne Techniker bearbeiten. Gespeichert werden jeweils Vermerk, Datum und Person.

Der Verlauf bleibt vollständig erhalten. Öffnet die Administration einen Mangel wieder, bleibt der frühere Behebungsvermerk sichtbar.

## KI-Assistent

`AI_PROVIDER` in `server/.env` bestimmt, woher die Antworten kommen. Der Assistent versteht deutsche und englische Beschreibungen und antwortet auf Deutsch.

| Wert | Verhalten |
|---|---|
| `demo` (Vorgabe) | Feste Regeln in `server/src/services/ai/demoProvider.js`. Kein KI-Modell, keine Daten verlassen den Server. |
| `gemini` | Google Gemini, mit `GEMINI_API_KEY` in `server/.env`. Modell: `gemini-3.5-flash-lite`, änderbar mit `GEMINI_MODEL`. Nennt zusätzlich mögliche Ursachen. |

Fehlt der Schlüssel, ist Gemini nicht erreichbar oder ist eine Antwort unbrauchbar, antworten die festen Regeln. Die Oberfläche kennzeichnet, woher eine Antwort stammt.

**Datenschutz bei `gemini`:** Mangelbeschreibungen, Kategorien und Schweregrade gehen an Google. Namen von Booten und Konten sendet die Anwendung nicht mit. Sie können aber in einer Beschreibung stehen. Vor der Nutzung mit echten Firmendaten die Bedingungen von Google prüfen, besonders im kostenlosen Tarif.

| Ort | Funktion |
|---|---|
| Chat unten rechts auf jeder Seite | Schlägt zu einer Beschreibung Kategorie und erste Prüfschritte vor oder fragt nach. Es wird nichts gespeichert. |
| Seite eines Mangels | Schlägt erste Prüfschritte vor und speichert sie beim Mangel |
| Seite Wartungsmängel | Fasst die offenen Mängel zusammen |

Der Server setzt für jeden Anbieter diese Grenzen durch:

- Jede Antwort trägt den Hinweis, dass sie eine Empfehlung und keine offizielle Sicherheitsanweisung ist.
- Antworten, die beurteilen, ob ein Boot sicher betrieben werden kann, werden abgelehnt.
- Die KI kann weder Status und Schweregrad eines Mangels noch ein Prüfergebnis ändern.

Der Wortfilter ist eine zusätzliche Absicherung und erkennt nicht jede denkbare Formulierung. Alle sicherheitsrelevanten Entscheidungen trifft qualifiziertes Fachpersonal.

Um einen weiteren Anbieter anzubinden: `analyze()` und `summarize()` umsetzen, den Anbieter in `createAiFromEnv()` in `server/src/services/ai/index.js` eintragen und seinen Namen für `AI_PROVIDER` in `server/src/config/env.js` zulassen.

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

Danach http://localhost:5173 öffnen und mit einem Beispielkonto anmelden. Die Seite **Systemstatus** zeigt, ob API und Atlas tatsächlich verbunden sind. Sie ist auch ohne Anmeldung erreichbar.

Falls PowerShell `npm` blockiert, stattdessen `npm.cmd` verwenden.

## Testen und bauen

```
cd server
npm test
```

| Befehl | Umfang |
|---|---|
| `npm run test:unit` | Prüfungen ohne Datenbank, einschließlich KI-Regeln, PDF-Bericht und Logodateien |
| `npm run test:db` | Anmeldung, alle Rollen und Berechtigungen, Benutzer, Einstellungen, Boote, Prüfungen, Mängel, Übersicht und Beispieldaten auf Atlas (etwa zwei Minuten) |
| `npm test` | Beides nacheinander |

Die Testdateien laufen gleichzeitig, jede mit eigenen Sammlungen (`worker1_...` usw.).

Die Datenbanktests verwenden ausschließlich `boat_inspection_test` und **leeren diese Datenbank** vor und nach jedem Lauf. Mit jeder anderen Datenbank verweigern sie den Start. Der Atlas-Benutzer braucht dort Lese- und Schreibrechte. Die Datenbanktests nicht zweimal gleichzeitig starten.

Oberfläche testen (ohne Server und Datenbank) und bauen:

```
cd client
npm test
npm run build
```

Meldet Vitest unter Windows `failed to find the runner`, den Ordner mit großem Laufwerksbuchstaben öffnen (`C:` statt `c:`).

## Sprache

Die Oberfläche und alle Meldungen sind deutsch, Datumsangaben haben das Format TT.MM.JJJJ. In MongoDB stehen weiterhin feste englische Werte wie `In service`. Die deutschen Bezeichnungen dazu stehen in `client/src/utils/labels.js`.

## Aufbau

```
client/src/api          API-Aufrufe
client/src/components   Wiederverwendbare Oberflächenbausteine
client/src/context      Angemeldete Person und öffentliche Einstellungen
client/src/pages        Eine Komponente je Seite
client/src/utils        Formulare, Eingabeprüfung, Bezeichnungen und Formate
server/src/config       Konfiguration, Datenbankverbindung und Checkliste
server/src/models       User, Boat, Inspection, MaintenanceIssue, Setting, AuditLog
server/src/controllers  Bearbeitung der Anfragen
server/src/routes       Adressen der API
server/src/middleware   Anmeldung, Eingabeprüfung, Anfragelimits, Fehlerbehandlung
server/src/services     Fachregeln, Sichtbarkeit je Rolle, PDF-Bericht und Änderungsprotokoll
server/src/services/ai  KI-Anbieter und Sicherheitsprüfungen
server/src/validators   Prüfung der Anfragen
server/src/seed         Fiktive Beispieldaten
server/tests            Automatische Tests des Servers
client/tests            Automatische Tests der Oberfläche
```

## Sicherheit

- Passwörter werden nur als bcrypt-Hash gespeichert.
- Jede Berechtigung prüft der Server. Rolle und Status werden bei jeder Anfrage neu aus der Datenbank gelesen.
- Links zum Zurücksetzen werden nur als Hash gespeichert. Die Antwort verrät nicht, ob ein Konto besteht.
- Ein neues Passwort, ein Zurücksetzen oder eine Deaktivierung beendet alle früheren Sitzungen.
- Nach 10 fehlgeschlagenen Anmeldungen ist eine Adresse bis zu 15 Minuten gesperrt. Ein Neustart des Servers hebt die Sperre auf.
- Das Anmeldetoken liegt im localStorage. Für einen Prototyp ist das vertretbar, im Produktivbetrieb sind httpOnly-Cookies vorzuziehen.
- Zugangsdaten gehören ausschließlich in `server/.env`. Git ignoriert diese Datei.
- Alles in `client/.env` ist im Browser sichtbar. Dort dürfen keine Geheimnisse stehen.
