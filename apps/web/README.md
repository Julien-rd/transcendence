# apps/web

Nachschlage-Datei: Die Website des Projekts.

---

## Was ist apps/web?

apps/web ist die **Website**. Alles, was der Besucher im Browser sieht, kommt von hier:

- alle **Seiten**: Startseite, Login, Lobby, Profil, Rangliste, Privacy, Terms …
- die **API**: Registrierung, Login, Profile, Freunde, Matches
- das **Spielfeld im Browser**: zeichnen, Tasten, Sound, Verbindung zum Game-Server

**Technik:** Next.js 16 (App Router) + React + TypeScript + Tailwind CSS, läuft auf **Port 3000**.

Next.js ist ein **Full-Stack-Framework**: Es liefert die Seiten (Frontend) **und** die API (Backend) aus demselben Projekt. Laut Subject zählt das als Major-Modul, wenn beide Seiten genutzt werden.

**Zuständig laut Plan:** **B** (Seiten, Design, Profile, Stats), **D** (Login-Logik, 2FA, OAuth), **C** (Prisma-Schema).

---

## Ordnerstruktur

```
apps/web/
├── src/
│   ├── app/              Seiten und API             → eigene README dort
│   └── game/             Spielfeld im Browser       → eigene README dort
├── prisma/
│   └── schema.prisma     Datenbank-Schema (EIN Schema für web UND server)
├── public/
│   └── assets/           Bilder, Animationen, Sounds (im Browser direkt erreichbar)
├── next.config.ts        Einstellungen für Next.js
├── tsconfig.json         Einstellungen für TypeScript
├── eslint.config.mjs     Regeln für den Code-Stil
└── package.json          Pakete und Skripte der Website
```

Es gibt **kein eigenes `node_modules`** in diesem Ordner. Das Projekt nutzt **npm Workspaces**, und alle Pakete liegen gemeinsam im `node_modules` im **Projekt-Root**.

---

## Starten

Alle Befehle vom **Projekt-Root** aus (dort, wo die Root-`package.json` liegt):

```bash
npm install                   # einmal nach git clone oder wenn sich package.json ändert
npm run dev -w apps/web       # Entwicklungsserver starten
```

Dann **http://localhost:3000** im Browser öffnen.

Die Seite **aktualisiert sich automatisch**, sobald eine Datei gespeichert wird (Hot Reload).

| Befehl | Was passiert |
|---|---|
| `npm run dev -w apps/web` | Entwicklungsserver mit Hot Reload |
| `npm run build -w apps/web` | fertige Version bauen, **prüft dabei alle Typen** |
| `npm run start -w apps/web` | fertige Version starten (vorher `build`) |
| `npm run lint -w apps/web` | Code-Stil prüfen (ESLint) |
| `npm install paket -w apps/web` | Paket nur für die Website hinzufügen |

**Voraussetzung:** Node.js 26 (siehe `.nvmrc` im Root, `nvm use`).

---

## Wo fange ich an?

| Ich will … | Datei |
|---|---|
| die **Startseite** ändern | `src/app/page.tsx` |
| **Navigation oder Footer** ändern (auf allen Seiten) | `src/app/layout.tsx` |
| eine **neue Seite** anlegen, z. B. `/lobby` | `src/app/lobby/page.tsx` |
| eine **API-Route** anlegen | `src/app/api/…/route.ts` |
| **CSS für alle Seiten** | `src/app/globals.css` |
| am **Spielfeld** arbeiten | `src/game/` |
| ein **Bild oder einen Sound** hinzufügen | `public/assets/` |
| eine **Tabelle** in der Datenbank ändern | `prisma/schema.prisma` (mit C absprechen) |

Wir nutzen den Ordner **`src/`**. Deshalb liegt `app/` unter `src/app/` und nicht direkt in `apps/web/app/`, wie im Projektplan gezeichnet. `public/` und `prisma/` bleiben direkt in `apps/web/`.

---

## Schriftart

`create-next-app` hat die Schriftart **Geist** über `next/font` eingebunden (in `src/app/layout.tsx`). Next.js lädt sie beim Bauen herunter und liefert sie selbst aus.

**Achtung für Docker:** Beim `npm run build` braucht Next.js dafür **Internet**. Ohne Internet schlägt der Build fehl. Alternative: eine Schriftart lokal in `public/` ablegen oder eine Systemschrift benutzen.

---

## Gemeinsame Pakete

Die Website benutzt Code aus `packages/`:

```ts
import type { Player } from "@bomberman/shared";
```

Damit Next.js das rohe TypeScript aus diesen Paketen versteht, steht in `next.config.ts`:

```ts
transpilePackages: ["@bomberman/shared"],
```

Kommt ein weiteres Paket dazu, muss es hier ergänzt werden.

---

## Wie die Website mit dem Rest zusammenhängt

```
           Browser
              │ https://
              ▼
        nginx (HTTPS + WAF)
              │  /  und  /api/*
              ▼
     ┌──────────────────┐        wss:// (über nginx)       ┌──────────────┐
     │  apps/web :3000  │ ◀── Browser-Spielfeld ─────────▶ │ apps/server  │
     └────────┬─────────┘                                  │    :4000     │
              │ Prisma                                     └──────┬───────┘
              ▼                                                   │ Prisma
         db Postgres  ◀───────────────────────────────────────────┘
```

Im fertigen Projekt läuft die Website in einem **Docker-Container**, und nginx leitet Anfragen von außen an Port 3000 weiter. `localhost:3000` direkt gilt nur beim Entwickeln.

---

## Weiterlernen

- [Next.js Dokumentation](https://nextjs.org/docs): alle Funktionen von Next.js
- [Learn Next.js](https://nextjs.org/learn): interaktives Tutorial (empfohlen zum Einstieg)
- [App Router: Ordner und Dateien](https://nextjs.org/docs/app/getting-started/project-structure): welche Dateinamen Next.js erkennt

Die Seite zum Hosten bei Vercel aus der Original-README gilt für uns **nicht**. Laut Subject wird das Projekt mit Docker gestartet.
