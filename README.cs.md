# MJWebChess

[English](README.md) | Čeština

Šachy proti Stockfishi nebo proti kamarádovi přímo v prohlížeči. Bez serveru a bez účtu.

![Screenshot MJWebChess](docs/screenshot.png)

## Co umí

- Hra proti počítači v pěti obtížnostech, nebo dva hráči na jednom zařízení
- Tahy klikáním i přetažením, nápověda možných tahů, proměna pěšce, zpět a otočení šachovnice
- Tři barvy šachovnice a dvě sady figur, včetně opičí
- Rozhraní v angličtině (výchozí) a češtině
- Volitelné přihlášení a ukládání partií přes Firebase (vypnuté, dokud se nenastaví)

## Spuštění

Potřebuješ [Node.js](https://nodejs.org).

```bash
npm install
npm run dev
```

Pak otevři http://localhost:5173.

| Příkaz | Co dělá |
| --- | --- |
| `npm run dev` | Vývojový server |
| `npm test` | Testy |
| `npm run build` | Kontrola typů a produkční build do `dist/` |
| `npm run preview` | Lokální spuštění produkčního buildu |
| `npm run deploy` | Build a nasazení Hostingu a pravidel Firestore |

## Nasazení

Firebase projekt je `mjwebchess` (viz `.firebaserc`).

Bez přihlašování (jen Hosting):

```bash
npx firebase login
npm run build
npx firebase deploy --only hosting
```

S přihlášením a ukládáním partií:

1. Ve [Firebase Console](https://console.firebase.google.com) přidej webovou aplikaci.
2. Zapni **Authentication** (E-mail/Password a Google) a **Cloud Firestore**.
3. Zkopíruj `.env.example` do `.env.local` a doplň hodnoty.
4. `npm run deploy`

## Použité technologie

React, TypeScript, Vite, [chess.js](https://github.com/jhlywa/chess.js),
[Stockfish.js](https://github.com/nmrugg/stockfish.js) (WebAssembly ve Web Workeru) a Firebase.
Více v [docs/architecture.cs.md](docs/architecture.cs.md).

## Licence

Šachový engine je [Stockfish.js](https://github.com/nmrugg/stockfish.js), šířený pod **GPL-3.0**.
Stockfish.js 19 © 2026 Chess.com, LLC; Stockfish © T. Romstad, M. Costalba, J. Kiiski, G. Linscott and other contributors.

Zdrojový kód použité verze (19.0.2): https://github.com/nmrugg/stockfish.js/tree/v19.0.2

Při aktualizaci balíčku `stockfish` uprav tento odkaz i odkaz v patičce aplikace.

Licence zabalených knihoven se při buildu generují do `dist/licenses.md`.
