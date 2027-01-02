# Bootsprüfung

Prototyp einer Webanwendung für die Prüfung und Instandhaltung von Rettungsbooten. Kein offizielles Fassmer-Produkt.

## Voraussetzungen

- Node.js 24
- Ein Cluster bei MongoDB Atlas (lokale MongoDB-Adressen werden abgelehnt)

## Installation

1. Abhängigkeiten installieren:

   ```
   cd server
   npm install
   cd ../client
   npm install
   ```

2. In Atlas einen Datenbankbenutzer anlegen (**Database Access**), die eigene IP-Adresse freigeben (**Network Access**) und die Verbindungszeichenfolge kopieren (**Connect > Drivers**).

3. `server/.env.example` nach `server/.env` kopieren und diese Werte setzen:

   | Variable | Wert |
   |---|---|
   | `MONGODB_URI` | `mongodb+srv://<Benutzer>:<Passwort>@<Cluster>.mongodb.net/boat_inspection`, Sonderzeichen im Passwort URL-kodiert |
   | `JWT_SECRET` | Mindestens 32 Zeichen, Befehl zum Erzeugen steht in der Beispieldatei |
   | `SEED_ADMIN_PASSWORD` | 12 bis 72 Zeichen |
   | `SEED_INSPECTOR_PASSWORD` | 12 bis 72 Zeichen, anders als das Admin-Passwort |

4. Beispieldaten einmalig anlegen:

   ```
   cd server
   npm run seed
   ```

## Starten

In zwei Terminals, jeweils im Projektordner:

```
cd server
npm run dev
```

```
cd client
npm run dev
```

Danach http://localhost:5173 öffnen und anmelden:

| E-Mail-Adresse | Passwort |
|---|---|
| admin@example.com | Wert von `SEED_ADMIN_PASSWORD` |
| inspector@example.com | Wert von `SEED_INSPECTOR_PASSWORD` |

Falls PowerShell `npm` blockiert, stattdessen `npm.cmd` verwenden.
