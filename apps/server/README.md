# apps/server

Nachschlage-Datei: Was passiert im Game-Server?

---

## Was ist apps/server?

apps/server ist der **Game-Server**, der **Schiedsrichter** auf dem Spielfeld. Er läuft auf dem Server (nicht im Browser) und:

- nimmt die Verbindungen aller Spieler an
- verwaltet **Lobby**, **Matches** und **Chat**
- lässt das Spiel **30-mal pro Sekunde** weiterlaufen
- **entscheidet**, was wirklich passiert, mit den Regeln aus `packages/server-core`
- schickt den aktuellen Spielstand an alle Spieler
- speichert Ergebnisse und Chat-Nachrichten in der Datenbank

**Technik:** Node.js + TypeScript + Socket.IO, lauscht auf **Port 4000**.

**C-Vergleich:** Das ist wie ein C-Server mit `socket()`, `bind()`, `listen()` und einer `poll()`-Schleife, nur dass Socket.IO das Verbindungs-Handling übernimmt. Du schreibst nur noch: „Wenn Nachricht X kommt, mach Y.“

---

## Wer ist zuständig?

| Person | Aufgabe im Game-Server |
|---|---|
| **A** (Game) | Spielschleife, Rooms, Matches, Reconnect, 4 Spieler |
| **C** (Chat & Infrastruktur) | Lobby, Chat, Socket-Validierung (Schemas, Rooms), Speichern per Prisma |
| **D** (Security & Auth) | Socket-Auth (Session + Origin prüfen), Rate Limiting |

---

## Die wichtigste Regel

**Der Server entscheidet, der Browser zeigt nur an.**

| Der Browser schickt | Der Server schickt |
|---|---|
| nur **Eingaben**: `move:up`, `bomb` | den **Spielstand** (Snapshot) und **Events** |
| **nie** Position, Spieler-ID oder „ich habe gewonnen“ | alles, was wirklich passiert ist |

Sonst könnte jeder über die Browser-Konsole schummeln.

```
Browser                                   Game-Server
───────                                   ───────────
Leertaste gedrückt
→ schickt "bomb"           ────────▶      Ist der Spieler eingeloggt?
                                          Ist er in diesem Room?
                                          Ist die Nachricht gültig?
                                          → game-core: tick(state, inputs)
zeichnet die Bombe         ◀────────      schickt neuen Spielstand an ALLE im Room
```

---

## Was liegt in welcher Datei?

```
apps/server/
├── package.json      Pakete (socket.io, ...) und Skripte (dev, build, start)
├── tsconfig.json     Einstellungen für den Übersetzer
├── Dockerfile        Bauplan für den Container
└── src/
    ├── index.ts      Start: Server auf Port 4000, Socket.IO einrichten,
    │                 Verbindungen annehmen und prüfen
    ├── lobby.ts      Lobby: wer wartet, "Spiel suchen", Match starten
    ├── room.ts       Room-Klasse: EIN Match mit eigenem Spielstand und
    │                 eigener Spielschleife (30 Ticks/s)
    └── chat/         Lobby-Chat, Spiel-Chat, Direktnachrichten
```

**C-Vergleich:** `index.ts` ist wie `main()`, und `room.ts` ist wie ein `struct` mit zugehörigen Funktionen, das für jedes laufende Match einmal angelegt wird.

---

## Rooms: getrennte Räume

Socket.IO kann Verbindungen in **Rooms** sortieren. Eine Nachricht an einen Room geht nur an die Spieler darin.

| Room | Wer ist drin | Wofür |
|---|---|---|
| `lobby` | alle, die auf ein Spiel warten | Warteliste, Lobby-Chat |
| `match:<id>` | die 2–4 Spieler eines Matches | Spielstand, Spiel-Chat |
| `dm:<idA>:<idB>` | genau zwei User | Direktnachrichten |

**Wichtig:** Jeder Room hat seinen **eigenen** Spielstand. Zwei Matches dürfen sich nie gegenseitig beeinflussen, und kein Spieler bekommt Daten aus einem fremden Match.

---

## Ablauf eines Matches

| # | Schritt | Datei |
|---|---|---|
| 1 | Spieler verbindet sich, Server prüft Session-Token und Origin | `index.ts` |
| 2 | Spieler landet in der Lobby und klickt „Spiel suchen“ | `lobby.ts` |
| 3 | Genug Spieler (2–4), Countdown läuft, ein neuer Room entsteht | `lobby.ts` → `room.ts` |
| 4 | Spielschleife: 30-mal pro Sekunde `tick()` aus game-core | `room.ts` |
| 5 | Nach jedem Tick den Spielstand an alle im Room schicken | `room.ts` |
| 6 | Runde vorbei: Ergebnis **einmal** per Prisma speichern | `room.ts` |

---

## Sicherheit (Pflicht ab Phase 1)

| Was | Wie | Wer |
|---|---|---|
| **Nur eingeloggte Spieler** | Session-Token und Origin beim Verbindungsaufbau prüfen; läuft die Session ab, wird getrennt | D |
| **Nachrichten prüfen** | jede Socket-Nachricht mit Laufzeit-Schemas (aus `packages/shared`) prüfen, Größenlimit, Room-Mitgliedschaft | C |
| **Nicht fluten** | Rate Limiting pro Verbindung für Eingaben und Chat: drosseln, bei Wiederholung trennen | D |
| **Keine fremden IDs** | Commands an die eingeloggte Verbindung binden, nie Spieler-ID oder Position vom Client übernehmen | A + C |
| **Chat sauber** | Länge prüfen, leere Nachrichten ablehnen, HTML escapen | C |
| **Secrets** | nur über `getSecret()` lesen, nie direkt aus `process.env` | alle |

---

## Netzwerk-Details

| Begriff | Bedeutung |
|---|---|
| **Sequenznummer** | jede Eingabe vom Browser bekommt eine Nummer, so wird eine Bombe nie doppelt gelegt |
| **Ticknummer** | jeder Spielstand vom Server bekommt eine Nummer, so weiß der Browser, was neuer ist |
| **Disconnect** | Bewegung sofort stoppen |
| **Reconnect** | 10 Sekunden warten (Figur bleibt stehen), danach ist der Spieler raus. Zurückkommen darf **nur dieselbe Session** desselben Users |
| **Online-Status** | der Game-Server meldet, wer gerade verbunden ist (für die Freundesliste) |

---

## Was in die Datenbank kommt

Der Game-Server benutzt **Prisma**. Das Schema liegt in `apps/web/prisma/schema.prisma` und wird von beiden Apps genutzt.

| Tabelle | Was | Wann |
|---|---|---|
| `Match` | id, startedAt, endedAt, winnerId | am Matchende, einmal |
| `MatchPlayer` | matchId, userId, placement | am Matchende, einmal |
| `Message` | id, senderId, roomKey, content, createdAt | bei jeder Chat-Nachricht |

---

## Wie er mit den anderen Teilen zusammenhängt

```
                 Browser (apps/web)
                        │ wss://
                        ▼
                 nginx (HTTPS + WAF)
                        │ /socket.io/*
                        ▼
              ┌─────────────────────┐
              │   apps/server  :4000  │
              └──┬──────┬───────┬───┘
                 │      │       │
     benutzt     │      │       │ liest Secrets
                 ▼      ▼       ▼
     packages/   packages/    vault
     game-core   shared
     (Regeln)    (Typen,
                  Schemas)
                 │
                 ▼ Prisma
            db Postgres
```

---

## Befehle

Alle vom **Projekt-Root** aus:

| Befehl | Was passiert |
|---|---|
| `npm run dev -w apps/server` | Server zum Entwickeln starten, startet bei Änderungen neu |
| `npm run build -w apps/server` | TypeScript nach `dist/` übersetzen |
| `npm run start -w apps/server` | fertige Version aus `dist/` starten |
| `npm install paket -w apps/server` | Paket nur für den Game-Server hinzufügen |

---

## Was die Tests prüfen müssen

Laut Projektplan, Phase 1 (Socket-Integrationstest, getrennt von den game-core-Tests):

- Socket ohne gültige Session wird abgelehnt
- das Rate Limit greift
- ungültige oder fremde Commands werden abgelehnt
- zwei Rooms beeinflussen einander nicht
- zwei echte Browser spielen ein komplettes Match
