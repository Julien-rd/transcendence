# apps/web/src/game

Nachschlage-Datei: Was passiert im Spiel-Teil des Browsers?

---

## Was ist src/game?

Das ist der Teil des Spiels, der **im Browser des Spielers** läuft: **Fernseher und Controller**.

- Er **zeigt** das Spielfeld an (Canvas).
- Er **liest** die Tasten.
- Er **spielt** Sounds ab.
- Er **redet** mit dem Game-Server.

Er **entscheidet nichts**. Was im Spiel wirklich passiert, entscheidet allein der Game-Server (`apps/server`) mit den Regeln aus `packages/game-core`.

**Nicht verwechseln:**

| Ordner | Was |
|---|---|
| `src/app/game/[id]/` | die **Seite** mit der Adresse `/game/17`, nur die Hülle |
| `src/game/` (hier) | der **Inhalt**: Canvas, Tasten, Sound, Verbindung |
| `apps/server/` | der **Schiedsrichter** auf dem Server |
| `packages/game-core/` | das **Regelbuch** |

---

## Die wichtigste Regel

> **Im Browser wird nie entschieden, nur angezeigt.**

Aus dem Projektplan: Die Spiellogik darf nie im Browser entschieden werden, sonst kann jeder über die Browser-Konsole schummeln.

| Der Browser darf | Der Browser darf **nicht** |
|---|---|
| Tasten an den Server schicken | selbst entscheiden, ob eine Bombe gelegt wird |
| den Spielstand vom Server zeichnen | Position oder Spieler-ID an den Server schicken |
| Sounds und Animationen bei Events abspielen | Treffer, Items oder Sieg selbst berechnen |

---

## Was liegt in welchem Ordner?

```
src/game/
├── rendering/    zeichnet das Spielfeld auf den Canvas
├── input/        liest die Tastatur
├── audio/        spielt Sounds ab
└── network/      Verbindung zum Game-Server (Socket.IO)
```

---

## Der Kreislauf

```
        ┌──────────── du drückst eine Taste ────────────┐
        ▼                                                │
   input/                                                │
   "Leertaste = Bombe legen"                             │
        │                                                │
        ▼                                                │
   network/                                              │
   schickt { type: "bomb", seq: 57 }  ──────▶  Game-Server (apps/server)
                                               prüft, rechnet mit game-core
   network/                                              │
   empfängt Spielstand (Tick 1203) + Events  ◀───────────┘
        │
        ├──────────────▶ rendering/   zeichnet den neuen Spielstand
        │
        └──────────────▶ audio/       "BOMB_PLACED" → Sound abspielen
```

---

## input/: Tastatur lesen

Hier liegt der **InputManager**. Er übersetzt Tasten in zwei Arten von Absichten:

| Art | Beispiel | Verhalten |
|---|---|---|
| **Bewegungsabsicht** | Pfeiltaste gedrückt halten | gilt, **solange** die Taste gedrückt ist |
| **einmalige Aktion** | Leertaste = Bombe | gilt **einmal** pro Tastendruck |

Er schickt nur, **was der Spieler tun will**, nicht, was passiert ist.

**C-Vergleich:** wie eine Event-Schleife, die Tastatur-Events (`keydown`, `keyup`) liest und in eigene Befehls-Structs übersetzt.

---

## network/: mit dem Server reden

Benutzt **`socket.io-client`** und die Event-Namen aus **`@bomberman/shared`**.

| Richtung | Was | Extra |
|---|---|---|
| Browser → Server | Eingaben (`move`, `bomb`) | jede mit **Sequenznummer** (`seq`), damit nichts doppelt ausgeführt wird |
| Server → Browser | **Snapshots** (der ganze Spielstand) | jeder mit **Ticknummer**, damit klar ist, welcher neuer ist |
| Server → Browser | **Events** (`BOMB_EXPLODED` …) | für Sound und Animation |

Weitere Aufgaben laut Plan (Phase 2):
- **Snapshots puffern** und **andere Spieler interpolieren**: zwischen zwei Spielständen weich übergehen, damit es flüssig aussieht, obwohl nur 30 Spielstände pro Sekunde kommen.
- **Ping anzeigen**
- **Reconnect**: Bei Verbindungsabbruch neu verbinden. Der Server schickt dann den kompletten Spielstand neu, und die Eingaben werden zurückgesetzt.
- *Optional, erst nach stabilem MVP:* **Client-Side Prediction**. Die eigene Figur bewegt sich sofort, und der Server korrigiert. Der Server bleibt aber immer verbindlich.

---

## rendering/: zeichnen

Zeichnet den **Spielstand vom Server** auf ein `<canvas>`.

Laut Plan:
- **Phase 1:** Einfache Grafik reicht: farbige Rechtecke, Kreise für Bomben.
- **Phase 2:** Sprites und Animationen.

| Begriff | Bedeutung |
|---|---|
| **SpriteManager** | lädt alle Bilder aus `public/assets/sprites/` |
| **Sprite-Sheet** | ein Bild mit vielen kleinen Einzelbildern auf einem Raster (Vorschlag 32 × 32 Pixel) |
| **`animations.json`** | sagt, welche Einzelbilder zu welcher Animation gehören: Idle, Laufen in 4 Richtungen, Tod. Mit Dauer und Loop |
| **ohne Glättung** | Pixel-Grafik bleibt scharf (`imageSmoothingEnabled = false`) |

**Regel:** **Keine Spielregeln im Renderer.** Wo Feuer ist, steht im Spielstand vom Server, nicht in der Animation.

**C-Vergleich:** wie eine Render-Funktion, die jedes Frame einen `struct game_state` bekommt und nur zeichnet, ohne ihn zu verändern.

---

## audio/: Sounds

Spielt Sounds aus `public/assets/sounds/` ab, **ausgelöst durch Events** vom Server:

| Event | Sound |
|---|---|
| `BOMB_PLACED` | Bombe hinlegen |
| `BOMB_EXPLODED` | Explosion |
| `ITEM_COLLECTED` | Power-up einsammeln |
| `PLAYER_DIED` | Spieler scheidet aus |
| `ROUND_ENDED` | Rundenende |

---

## Wo die Bilder und Sounds liegen

**Nicht** in `src/game/`, sondern in **`apps/web/public/assets/`**:

```
apps/web/public/assets/
├── sprites/       Spielfiguren (6 Farben), Tiles, Bomben, Feuer, Items, UI
├── animations/    animations.json
└── sounds/        Soundeffekte
```

Alles in `public/` ist im Browser direkt erreichbar, z. B. `/assets/sprites/player.png`.

Laut Plan: **Nutzungsrechte der Originalsprites** vor einer Veröffentlichung klären.

---

## Client Component

Alles hier braucht den Browser (Canvas, Tastatur, Sound, WebSocket). Die Komponente, die das Spielfeld einbindet, ist deshalb eine **Client Component** mit `"use client";` als erster Zeile. Sie wird von `src/app/game/[id]/page.tsx` eingebunden.

---

## Wer ist zuständig?

| Person | Was |
|---|---|
| **B** | Canvas-Integration, Asset-Aufbereitung, Sprites, Animationen (zusammen mit A) |
| **A** | Abstimmung mit der Simulation: was der Server schickt und was gezeichnet wird |
| **C** | Socket-Validierung (auf der Serverseite) |
| **D** | Session-Prüfung beim Verbinden, Rate Limiting (auf der Serverseite) |

---

## Testen laut Plan

- vier Browser gleichzeitig, mit Latenz, Reload und Disconnect
- Power-up-Limits und Events prüfen
- **keine Fehler** in der Chrome-Konsole
