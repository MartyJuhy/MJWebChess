# mjchess

English | [Čeština](README.cs.md)

Web chess: Vite + React + TypeScript, `chess.js`, Stockfish WASM in a Web Worker,
optionally Firebase Auth + Firestore. The UI is available in English (default) and Czech.
See [docs/architecture.md](docs/architecture.md); the original notes (in Czech) are in
[chess-first-notes.md](chess-first-notes.md).

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm test
npm run build    # output in dist/
```

## Firebase (optional)

1. Create a project and a web app in the [Firebase Console](https://console.firebase.google.com).
2. Enable **Authentication** (E-mail/Password and Google) and **Cloud Firestore**.
3. Copy `.env.example` to `.env.local` and fill in the values.
4. If the project ID is not `mjchess`, update `.firebaserc`.
5. Deploy: `npx firebase login` and `npm run deploy`.

## License

The chess engine is [Stockfish.js](https://github.com/nmrugg/stockfish.js), distributed under **GPL-3.0**.
Stockfish.js 19 © 2026 Chess.com, LLC; Stockfish © T. Romstad, M. Costalba, J. Kiiski, G. Linscott and other contributors.

Source code of the shipped version (19.0.2): https://github.com/nmrugg/stockfish.js/tree/v19.0.2

When upgrading the `stockfish` package, update this link and the one in the app footer.
