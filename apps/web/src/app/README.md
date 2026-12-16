# apps/web/src/app

Nachschlage-Datei: Was liegt im Ordner app der Website?

---

## Was ist src/app?

Hier liegen **alle Seiten** der Website und die **API** (die Schnittstelle, über die der Browser Daten holt und speichert). Next.js baut daraus automatisch die Adressen im Browser.

Das System heißt **App Router**, und es hat eine einfache Grundregel:

> **Ordner = Adresse, `page.tsx` = die Seite.**

**C-Vergleich:** Stell dir eine große `switch`-Anweisung vor, die je nach URL eine andere Funktion aufruft. Next.js baut diese `switch`-Anweisung selbst, anhand eurer Ordner.

---

## Die besonderen Dateinamen

Next.js erkennt nur Dateien mit **bestimmten Namen**. Alle anderen Dateien (z. B. Hilfsfunktionen oder diese README) ignoriert es beim Bauen der Adressen.

| Datei | Wofür |
|---|---|
| `page.tsx` | **eine Seite**: was der Besucher sieht |
| `layout.tsx` | **der Rahmen** um alle Seiten darunter (Navigation, Footer) |
| `route.ts` | **eine API-Route**: liefert Daten statt einer Seite (nur in `api/`) |
| `loading.tsx` | wird angezeigt, während eine Seite lädt |
| `error.tsx` | wird angezeigt, wenn auf einer Seite ein Fehler passiert |
| `not-found.tsx` | die „Seite nicht gefunden“-Seite (404) |
| `globals.css` | CSS für die ganze Website (hier wird Tailwind eingebunden) |
| `favicon.ico` | das kleine Symbol im Browser-Tab |

---

## Die Seiten laut Projektplan

| Ordner / Datei | Adresse | Was | Wer |
|---|---|---|---|
| `page.tsx` | `/` | Startseite | B |
| `login/page.tsx` | `/login` | Login-Formular | B (Oberfläche), D (Logik) |
| `register/page.tsx` | `/register` | Registrieren | B (Oberfläche), D (Logik) |
| `lobby/page.tsx` | `/lobby` | warten, Spiel suchen, Lobby-Chat | B + C |
| `game/[id]/page.tsx` | `/game/17` | das Spielfeld eines Matches | A + B |
| `profile/[id]/page.tsx` | `/profile/42` | Profil, Avatar, Stats, Freunde | B |
| `leaderboard/page.tsx` | `/leaderboard` | Rangliste | B |
| `privacy/page.tsx` | `/privacy` | Datenschutzerklärung (**Pflicht**) | B |
| `terms/page.tsx` | `/terms` | Nutzungsbedingungen (**Pflicht**) | B |

Ein Ordner **ohne** `page.tsx` ist **keine** Seite. Die Ordner existieren also erst dann als Adresse, wenn eine `page.tsx` darin liegt.

---

## Sonderzeichen in Ordnernamen

| Schreibweise | Bedeutung | Beispiel |
|---|---|---|
| `[id]` | **Platzhalter**: passt auf jeden Wert | `profile/[id]` → `/profile/42`, `/profile/7` |
| `(name)` | **Gruppe**: ordnet Ordner, taucht **nicht** in der Adresse auf | `(auth)/login` → `/login` |

### Achtung bei `(login)` und `(register)`

Eine `page.tsx` **direkt** in `(login)/` hätte die Adresse `/`, genau wie die Startseite. Das gibt einen Fehler.

Richtig ist entweder:

```
(login)/login/page.tsx        → /login
(register)/register/page.tsx  → /register
```

oder einfacher ohne Gruppe:

```
login/page.tsx     → /login
register/page.tsx  → /register
```

Gruppen lohnen sich nur, wenn mehrere Seiten ein **eigenes gemeinsames Layout** bekommen sollen, z. B. alle Login-Seiten ohne die normale Navigation.

---

## layout.tsx: der Rahmen

`layout.tsx` umschließt **jede** Seite. Was hier steht, sieht man überall.

Laut Plan (Phase 0) gehört hier hinein:
- **Navigation oben**
- **Footer unten** mit Links zu **Privacy** und **Terms**. Das ist Pflicht laut Subject: Die Seiten müssen leicht erreichbar sein.

```tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>
        <nav>…</nav>
        {children}           {/* hier erscheint die jeweilige page.tsx */}
        <footer>
          <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a>
        </footer>
      </body>
    </html>
  );
}
```

---

## Server Components und Client Components

Das ist **der** wichtigste Begriff in Next.js.

| | Server Component | Client Component |
|---|---|---|
| Standard? | **ja**, jede Datei ist das automatisch | nur mit `"use client";` als **erster** Zeile |
| läuft wo? | auf dem **Server** | im **Browser** |
| darf | Datenbank lesen, Secrets benutzen | Klicks, Tastatur, Canvas, `useState`, Socket.IO |
| darf nicht | auf Klicks reagieren, `window` benutzen | Datenbank, Secrets |

**Faustregel:**
- Seite zeigt nur Daten an (Profil, Rangliste) → **Server Component**
- Seite reagiert auf Eingaben (Formular, Chat, Spiel) → **Client Component**, oder eine Server-Seite, die eine kleine Client-Komponente einbindet

**C-Vergleich:** Server Component = Code, der auf dem Server läuft und fertiges HTML schickt (wie ein CGI-Programm). Client Component = Code, der zum Browser geschickt wird und dort läuft.

---

## api/: die Schnittstelle

Im Ordner `api/` liegen keine Seiten, sondern **API-Routen**. Sie heißen `route.ts` und antworten mit Daten (JSON), nicht mit HTML.

| Ordner | Adresse | Wofür | Wer |
|---|---|---|---|
| `api/health/route.ts` | `GET /api/health` | `{ ok: true }` + DB-Check (Phase 0) | B |
| `api/auth/register/route.ts` | `POST /api/auth/register` | registrieren | D |
| `api/auth/login/route.ts` | `POST /api/auth/login` | einloggen | D |
| `api/auth/logout/route.ts` | `POST /api/auth/logout` | ausloggen | D |
| `api/users/…` | | Profile lesen und bearbeiten, Avatar | B |
| `api/friends/…` | | Freundschaftsanfragen, Freundesliste | B |
| `api/matches/…` | | Match-Historie, Stats | B |

In `route.ts` heißen die Funktionen wie die HTTP-Methode:

```ts
export async function GET() {
  return Response.json({ ok: true });
}

export async function POST(request: Request) {
  const body = await request.json();
  // mit zod-Schema aus @bomberman/shared prüfen ...
}
```

**C-Vergleich:** Jede `route.ts` ist wie eine Handler-Funktion in einem HTTP-Server: Anfrage rein, Antwort raus.

---

## Regeln aus dem Plan

| Regel | Wo |
|---|---|
| **Eingaben prüfen** im Formular **und** in der API, mit **demselben** zod-Schema aus `@bomberman/shared` | Formulare + `api/` |
| **Geschützte Seiten**: ohne Login → Weiterleitung zu `/login` | z. B. `lobby`, `game`, `profile` |
| **Geschützte API**: ohne Login → Antwort `401` | `api/` außer `auth` und `health` |
| **Passwörter** mit bcrypt hashen, **Session** als httpOnly-, Secure- und SameSite-Cookie | `api/auth/` (D) |
| **Secrets** nur über `getSecret()`, nie direkt aus `process.env` | überall auf dem Server |
| **Keine Fehler** in der Chrome-Konsole | alle Seiten |
| **Privacy und Terms** mit echtem Inhalt, passend zu euren Daten (E-Mail, Avatar, Chat, Stats, 2FA) | `privacy/`, `terms/` |

---

## Spielfeld: Zusammenspiel mit src/game

Die Seite `app/game/[id]/page.tsx` ist nur die **Hülle**: Sie liefert die Adresse `/game/17` und bindet das Spielfeld ein.

Was im Spielfeld passiert (zeichnen, Tasten, Sound, Verbindung zum Server), liegt **nicht** hier, sondern in **`src/game/`**. Siehe die README dort.

```
src/app/game/[id]/page.tsx   →  Adresse + Rahmen der Spielseite
src/game/                    →  Canvas, Tasten, Sound, Socket-Verbindung
```

---

## Befehle

Vom Projekt-Root aus:

| Befehl | Was passiert |
|---|---|
| `npm run dev -w apps/web` | Website starten, `http://localhost:3000`, aktualisiert sich bei Änderungen |
| `npm run build -w apps/web` | fertig bauen und **alle Typen prüfen** |
| `npm run lint -w apps/web` | Code-Stil prüfen (ESLint) |
