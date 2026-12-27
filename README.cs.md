# mjchess

[English](README.md) | Čeština

Webové šachy: Vite + React + TypeScript, `chess.js`, Stockfish WASM ve Web Workeru,
volitelně Firebase Auth + Firestore. Původní zadání je v [chess-first-notes.md](chess-first-notes.md),
architektura v [docs/architecture.cs.md](docs/architecture.cs.md).

## Spuštění

```bash
npm install
npm run dev      # http://localhost:5173
npm test
npm run build    # výstup v dist/
```

## Firebase (volitelné)

1. Ve [Firebase Console](https://console.firebase.google.com) vytvoř projekt a webovou aplikaci.
2. Zapni **Authentication** (E-mail/Password a Google) a **Cloud Firestore**.
3. Zkopíruj `.env.example` do `.env.local` a doplň hodnoty.
4. Pokud má projekt jiné ID než `mjchess`, uprav `.firebaserc`.
5. Nasazení: `npx firebase login` a `npm run deploy`.

## Licence

Šachový engine je [Stockfish.js](https://github.com/nmrugg/stockfish.js), šířený pod **GPL-3.0**.
Stockfish.js 19 © 2026 Chess.com, LLC; Stockfish © T. Romstad, M. Costalba, J. Kiiski, G. Linscott and other contributors.

Zdrojový kód použité verze (19.0.2): https://github.com/nmrugg/stockfish.js/tree/v19.0.2

Při aktualizaci balíčku `stockfish` uprav tento odkaz i odkaz v patičce aplikace.
