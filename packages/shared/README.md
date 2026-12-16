# packages/shared

Nachschlage-Datei: Was liegt im Paket shared?

---

## Was ist shared?

shared ist das **gemeinsame Wörterbuch** des Projekts. Hier steht **einmal** festgelegt, wie Daten aussehen, die zwischen den Teilen hin- und hergeschickt werden:

- Wie sieht ein **Spieler** aus? Wie ein **Spielstand**?
- Wie heißen die **Nachrichten** zwischen Browser und Server?
- Welche Eingaben sind **erlaubt** (z. B. beim Registrieren)?

shared enthält **keine Spiellogik** und **keine Seiten**, nur Beschreibungen und Prüfregeln.

**Wer benutzt shared?**

| Wer | Wofür |
|---|---|
| `apps/web` (Website) | Typen für Anzeige, Schemas für Formulare, Event-Namen zum Senden |
| `apps/server` (Game-Server) | Typen, Event-Namen, Schemas zum Prüfen jeder eingehenden Nachricht |
| `packages/game-core` | bei Bedarf gemeinsame Typen |

**C-Vergleich:** shared ist wie eine **gemeinsame Header-Datei** (`protocol.h`), die Client und Server beide `#include`n. Ändert jemand ein `struct`, merken es beide Seiten beim Kompilieren.

```ts
import type { Player, GameState } from "@bomberman/shared";
import { registerSchema, EVENTS } from "@bomberman/shared";
```

---

## Warum gibt es shared?

Ohne shared würde jeder seine eigenen Typen schreiben:

```
web:     interface Player { name: string; x: number; y: number }
server:  interface Player { username: string; posX: number; posY: number }
```

Beide meinen dasselbe, aber die Felder heißen anders, und **nichts passt zusammen**.

Mit shared gibt es den Typ **nur einmal**. Ändert jemand ein Feld, meldet TypeScript **sofort an allen Stellen** im ganzen Projekt, was angepasst werden muss.

---

## Was liegt in welcher Datei?

Laut Projektplan, Seite 5:

```
packages/shared/
├── package.json      Name: @bomberman/shared
└── src/
    ├── index.ts      Eingangstür: exportiert alles aus den drei Dateien
    ├── types.ts      wie Daten AUSSEHEN (nur zur Kompilierzeit)
    ├── protocol.ts   wie die Nachrichten zwischen Browser und Server HEISSEN
    └── schemas.ts    wie Daten GEPRÜFT werden (zur Laufzeit)
```

---

## types.ts: wie Daten aussehen

Hier stehen die Typen, die überall gebraucht werden. Erste Typen laut Plan (Phase 0): **`Tile`**, **`Player`** und **`GameState`**.

```ts
export type Tile = "floor" | "wall" | "box";

export interface Player {
  id: number;
  name: string;
  x: number;
  y: number;
  alive: boolean;
}

export interface GameState {
  tick: number;
  tiles: Tile[][];
  players: Player[];
}
```

(Das ist nur ein Beispiel. Die echten Felder legt ihr gemeinsam fest.)

**Wichtig:** Typen gibt es **nur beim Kompilieren**. Im fertigen JavaScript sind sie komplett verschwunden. Sie helfen dir beim Schreiben, prüfen aber **nichts**, wenn das Programm läuft.

---

## protocol.ts: wie die Nachrichten heißen

Browser und Server schicken sich über Socket.IO Nachrichten mit einem Namen. Diese Namen stehen **nur hier**, damit sich niemand vertippt.

```ts
export const EVENTS = {
  // Browser → Server
  MOVE: "move",
  BOMB: "bomb",
  CHAT_SEND: "chat:send",
  LOBBY_SEARCH: "lobby:search",

  // Server → Browser
  STATE: "state",
  GAME_EVENT: "game:event",
  CHAT_MESSAGE: "chat:message",
} as const;
```

Dazu kommen die Typen, **was** in jeder Nachricht steht:

```ts
export interface MoveCommand {
  seq: number;                              // Sequenznummer gegen Doppelungen
  dir: "up" | "down" | "left" | "right";
}
```

**Regel aus dem Plan:** Der Browser schickt nur **Eingaben** (`move`, `bomb`), nie Position oder Spieler-ID. Der Server schickt den **Spielstand** mit **Ticknummer**.

**C-Vergleich:** wie `#define MSG_MOVE 1` und ein `struct move_msg { ... }` in einer gemeinsamen Protokoll-Header-Datei.

---

## schemas.ts: wie Daten geprüft werden

Hier stehen **Laufzeit-Schemas**, z. B. mit **zod**. Im Gegensatz zu Typen gibt es sie **auch, wenn das Programm läuft**. Damit lassen sich Daten prüfen, die von außen kommen und denen man nicht trauen darf.

```ts
import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(20),
  password: z.string().min(8),
});

export const moveSchema = z.object({
  seq: z.number().int(),
  dir: z.enum(["up", "down", "left", "right"]),
});
```

### Typ oder Schema, was ist der Unterschied?

| | Typ (`types.ts`) | Schema (`schemas.ts`) |
|---|---|---|
| existiert wann? | nur beim Kompilieren | auch beim Ausführen |
| prüft was? | **deinen eigenen Code** | **Daten von außen** (Formulare, Socket-Nachrichten) |
| schützt vor | Tippfehlern im Code | Angriffen, kaputten Eingaben |

**C-Vergleich:** Ein Typ ist wie ein `struct`. Der Compiler prüft, dass **dein** Code ihn richtig benutzt. Ein Schema ist wie eine Prüf-Funktion, die **zur Laufzeit** jedes Byte kontrolliert, das über `recv()` ankommt, denn einem Netzwerk-Paket glaubt man nie einfach so.

### Wer benutzt die Schemas wo?

| Schema | Frontend (web) | Backend (web-API / server) | Laut Plan |
|---|---|---|---|
| `registerSchema`, `loginSchema` | Formular zeigt Fehler sofort an | API prüft nochmal | D, Phase 1 |
| Socket-Schemas (`move`, `bomb`, Chat …) | – | Server prüft **jede** Nachricht | C, Phase 1 |

**Pflicht laut Subject:** Eingaben werden **im Frontend und im Backend** geprüft. Durch shared ist es **dasselbe** Schema an beiden Stellen.

Tipp: Aus einem zod-Schema lässt sich der passende Typ automatisch erzeugen, dann muss man ihn nicht doppelt schreiben:

```ts
export type RegisterInput = z.infer<typeof registerSchema>;
```

---

## index.ts: die Eingangstür

Sammelt alles, damit andere nur **einen** Import brauchen:

```ts
export * from "./types";
export * from "./protocol";
export * from "./schemas";
```

---

## Regeln für dieses Paket

| Erlaubt | Nicht erlaubt |
|---|---|
| Typen, Interfaces, Konstanten | Spiellogik (die gehört nach `game-core`) |
| Event-Namen | Seiten, React-Komponenten (gehören nach `web`) |
| Laufzeit-Schemas (zod) | Datenbank (Prisma), Socket.IO, Browser-Zeug |
| kleine Hilfsfunktionen ohne Seiteneffekte | Abhängigkeit von `apps/` |

shared hängt von **keinem** anderen Teil des Projekts ab. Alle anderen dürfen shared benutzen, aber nicht umgekehrt.

---

## Wer ist zuständig?

| Person | Was | Phase |
|---|---|---|
| **A** | Paket anlegen, erste Typen (`Tile`, `Player`, `GameState`) und Event-Namen | 0 |
| **D** | zod-Schemas für Registrierung und Login | 1 |
| **C** | Laufzeit-Schemas für Socket-Nachrichten | 1 |

Änderungen an shared betreffen **alle**. Deshalb gilt: vorher kurz im Team absprechen.

---

## Technische Hinweise

**Damit Next.js shared versteht**, steht in `apps/web/next.config.ts`:

```ts
transpilePackages: ["@bomberman/shared"],
```

**Neues Paket für shared installieren** (z. B. zod), vom Projekt-Root aus:

```shell
npm install zod -w packages/shared
```

**Für den Game-Server im Docker-Container** muss shared vorher zu JavaScript übersetzt werden, weil Node kein rohes TypeScript aus einem anderen Paket ausführt. Das wird geklärt, wenn Docker eingerichtet wird.
