# packages/game-core

Nachschlage-Datei: Was passiert in diesem Paket?

---

## Was ist game-core?

game-core ist das **Regelbuch** von Bomberman. Hier steht, was im Spiel passiert:

- Wie bewegt sich ein Spieler?
- Was passiert, wenn eine Bombe explodiert?
- Wann ist ein Spieler raus, wer gewinnt?

game-core **entscheidet** alles, **zeigt** aber nichts an. Es ist wie ein Schiedsrichter mit verbundenen Augen, der nur mit Zahlen rechnet: Er bekommt den Spielstand und die Tasten der Spieler und rechnet daraus den nächsten Spielstand aus.

**Wer benutzt game-core?**

| Wer | Wofür |
|---|---|
| `apps/game` (Game-Server) | führt die Regeln aus, 30-mal pro Sekunde |
| `tests/` | prüft automatisch, ob die Regeln stimmen |
| `apps/web` (Browser) | **nicht** zum Entscheiden, zeigt nur an, was der Server schickt |

**C-Vergleich:** game-core ist eine eigene Bibliothek, wie eine `libgame.a` mit Header `game_core.h`. Die Datei `src/index.ts` ist dieser Header: Sie sammelt alles, was andere benutzen dürfen.

```ts
import { createState, tick } from "@bomberman/game-core";
```

---

## Die wichtigsten Regeln für dieses Paket

Aus dem Projektplan, Seite 5 und 8.

| Verboten | Stattdessen |
|---|---|
| Browser-Zeug (DOM, Canvas, `window`, `document`) | – |
| Netzwerk (Socket.IO, `fetch`) | – |
| Datenbank (Prisma) | – |
| Systemzeit (`Date.now()`, `setTimeout`) | Zeit in **Ticks** zählen (30 Ticks = 1 Sekunde) |
| echter Zufall (`Math.random()`) | Zufall aus einem **Seed** im State |
| Abhängigkeit von `apps/` | game-core kennt `web` und `game` nicht |

**Warum so streng?** Dann gilt: **gleicher State + gleiche Eingaben = immer gleiches Ergebnis.** Das nennt man *deterministisch*. Dadurch lässt sich alles automatisch testen, ohne Browser und ohne Server.

**C-Vergleich:** wie eine reine Mathe-Funktion `int add(int a, int b)`: Sie liefert bei gleichen Werten immer dasselbe und fasst nichts außerhalb an.

---

## Der Ablauf: ein „Tick“

Das Herzstück ist **eine** Funktion:

```ts
tick(state, inputs) → { state: neuerState, events: [...] }
```

Der Game-Server ruft sie **30-mal pro Sekunde** auf:

```
┌───────────────┐   Tasten der Spieler   ┌──────────┐
│  alter State  │ ─────────────────────▶ │   tick   │
└───────────────┘                        └────┬─────┘
                                              │
                    ┌─────────────────────────┴──────────┐
                    ▼                                    ▼
             ┌──────────────┐                  ┌──────────────────┐
             │  neuer State │                  │  Events          │
             │  (Spielstand)│                  │  (was passiert   │
             └──────────────┘                  │   ist)           │
                                               └──────────────────┘
```

In jedem Tick laufen die **Systeme immer in dieser Reihenfolge**. Die Reihenfolge ist wichtig, damit alles deterministisch bleibt.

| # | System | Was passiert |
|---|---|---|
| 1 | Commands | Tasten auswerten (bewegen, Bombe legen) |
| 2 | Bewegung + Kollision | Spieler laufen, aber nicht durch Wände, Kisten, Bomben |
| 3 | Bomben + Explosionen | Zünder runterzählen, explodieren, Feuer als Kreuz, Kettenreaktionen |
| 4 | Zerstörung | Kisten im Feuer kaputt machen |
| 5 | Items | Power-ups einsammeln |
| 6 | Schaden | Spieler im Feuer scheiden aus |
| 7 | Rundenende | Ist nur noch einer übrig? Unentschieden? |

---

## Was liegt in welcher Datei?

```
packages/game-core/
├── src/
│   ├── index.ts        Eingangstür, exportiert alles nach außen
│   ├── state.ts        wie der Spielstand aussieht (Spielfeld, Spieler,
│   │                   Bomben, Feuer, Items, Tick-Nummer, Seed)
│   ├── tick.ts         die Funktion tick(): ruft alle Systeme der Reihe nach auf
│   ├── commands.ts     was ein Spieler tun will ("hoch", "Bombe legen")
│   ├── events.ts       was passiert ist (BOMB_PLACED, PLAYER_DIED, ...)
│   │
│   ├── systems/        je eine Datei pro Regel-Bereich
│   │   ├── movement      Bewegung
│   │   ├── collision     Zusammenstöße
│   │   ├── bombs         Bomben legen und Zünder
│   │   ├── explosions    Feuer-Kreuz und Kettenreaktion
│   │   ├── destruction   Kisten zerstören
│   │   ├── items         Power-ups einsammeln
│   │   ├── abilities     Fähigkeiten (z. B. Bomb Kick)
│   │   ├── damage        Spieler im Feuer
│   │   └── rounds        Rundenende, Sieg, Unentschieden
│   │
│   ├── config/         ZAHLEN statt Code: alle Spielwerte an EINER Stelle
│   │   ├── rules.json    Zündzeit, Feuerdauer, Rundendauer, Drop-Chance
│   │   ├── items.json    welche Power-ups es gibt und was sie bewirken
│   │   ├── bombs.json    Bomben-Eigenschaften
│   │   └── tiles.json    Feld-Arten (Boden, Wand, Kiste)
│   │
│   └── maps/           Spielfelder
│       └── classic.json  13 × 11, Wände im Schachbrettmuster, 4 Startecken
│
└── tests/              automatische Tests (ohne Browser und Netzwerk)
```

**Warum JSON-Dateien in `config/`?** Wenn ihr z. B. die Zündzeit von 3 auf 2,5 Sekunden ändern wollt, ändert ihr **eine Zahl** in `rules.json`, ohne im Code zu suchen.

**C-Vergleich:** wie `#define`-Konstanten in einer eigenen Konfigurations-Header-Datei.

---

## Events: was passiert ist

Nach jedem Tick meldet game-core, was passiert ist. Der Browser nutzt das z. B. für Sounds und Animationen.

| Event | Bedeutung |
|---|---|
| `BOMB_PLACED` | eine Bombe wurde gelegt |
| `BOMB_EXPLODED` | eine Bombe ist explodiert |
| `BLOCK_DESTROYED` | eine Kiste wurde zerstört |
| `ITEM_COLLECTED` | ein Power-up wurde eingesammelt |
| `PLAYER_DIED` | ein Spieler ist ausgeschieden |
| `ROUND_ENDED` | die Runde ist vorbei |

---

## Was die Tests prüfen müssen

Laut Projektplan, Phase 1, ist das Pflicht:

- Bewegung gegen Wand, Kiste und Bombe
- Bombenkapazität, Zündzeit, Reichweite
- Kettenreaktion und Blockzerstörung
- gleichzeitiger Tod und Unentschieden
- gleiche Inputs + gleicher Seed → gleicher State
- zwei Rooms beeinflussen einander nicht
- ungültige oder fremde Commands werden abgelehnt
