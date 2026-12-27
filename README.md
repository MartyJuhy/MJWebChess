# MJWebChess

English | [Čeština](README.cs.md)

Play chess against Stockfish or a friend, right in the browser. No server and no account needed.

![MJWebChess screenshot](docs/screenshot.png)

## Features

- Play against the computer on five difficulty levels, or two players on one device
- Move by clicking or dragging, with legal-move hints, promotion, undo and board flip
- Three board themes and two piece sets, including a monkey one
- English (default) and Czech interface
- Optional sign-in and saved games via Firebase (off until configured)

## Getting started

Requires [Node.js](https://nodejs.org).

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm test` | Tests |
| `npm run build` | Type check and production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run deploy` | Build and deploy Hosting and Firestore rules |

## Deployment

The Firebase project is `mjwebchess` (see `.firebaserc`).

Without sign-in (Hosting only):

```bash
npx firebase login
npm run build
npx firebase deploy --only hosting
```

With sign-in and saved games:

1. Add a web app in the [Firebase Console](https://console.firebase.google.com).
2. Enable **Authentication** (E-mail/Password and Google) and **Cloud Firestore**.
3. Copy `.env.example` to `.env.local` and fill in the values.
4. `npm run deploy`

## Built with

React, TypeScript, Vite, [chess.js](https://github.com/jhlywa/chess.js),
[Stockfish.js](https://github.com/nmrugg/stockfish.js) (WebAssembly, in a Web Worker) and Firebase.
More in [docs/architecture.md](docs/architecture.md).

## Licenses

The chess engine is [Stockfish.js](https://github.com/nmrugg/stockfish.js), distributed under **GPL-3.0**.
Stockfish.js 19 © 2026 Chess.com, LLC; Stockfish © T. Romstad, M. Costalba, J. Kiiski, G. Linscott and other contributors.

Source code of the shipped version (19.0.2): https://github.com/nmrugg/stockfish.js/tree/v19.0.2

When upgrading the `stockfish` package, update this link and the one in the app footer.

Licenses of the bundled libraries are generated into `dist/licenses.md` during the build.
