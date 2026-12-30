# MJWebChess architecture

English | [Čeština](architecture.cs.md)

MJWebChess is a static SPA (Vite, React, TypeScript). It has no server of its own: the rules and the
chess engine run in the browser; Firebase is used only for sign-in, user data and hosting.

## Overview

```mermaid
flowchart LR
  subgraph Browser
    App[App.tsx<br/>game state]
    Board[Board.tsx<br/>board]
    Account[Account.tsx<br/>account and games]
    Rules[game/rules.ts<br/>chess.js]
    Client[engine/stockfish.ts<br/>UCI client]
    Worker[Web Worker<br/>Stockfish WASM]
    Local[(localStorage)]
  end
  subgraph Firebase
    Auth[Authentication]
    DB[(Firestore)]
  end
  App --> Board
  Board -- onMove --> App
  App --> Account
  App --> Rules
  App --> Client
  Client <-- UCI --> Worker
  App --> Local
  Account -- cloud/firebase.ts --> Auth
  Account -- cloud/firebase.ts --> DB
```

## Modules

| File | Responsibility |
| --- | --- |
| `src/App.tsx` | Holds game state and settings, starts the move search |
| `src/components/Board.tsx` | Board rendering, clicking, dragging, pawn promotion |
| `src/components/pieces.tsx` | SVG piece sets `classic`, `monkey` and `wood` (`woodPieces.tsx`) |
| `src/components/icons.tsx`, `IconChoice.tsx` | Opponent and difficulty icons and the tile picker |
| `src/components/Account.tsx` | Sign-in, settings sync, saved games |
| `src/game/rules.ts` | Move replay, PGN, game status and result, undo logic |
| `src/game/comments.ts`, `phrases.ts` | When the opponent speaks and what it says (Czech and English) |
| `src/components/OpponentTalk.tsx` | Opponent icon with a speech bubble |
| `src/game/preferences.ts` | Default settings and their `localStorage` persistence |
| `src/engine/stockfish.ts` | Engine communication and difficulty levels |
| `src/i18n.ts` | UI texts in Czech (default) and English |
| `src/cloud/config.ts` | Reads `VITE_FIREBASE_*` variables, `cloudEnabled` flag |
| `src/cloud/firebase.ts` | The only place that calls the Firebase SDK |
| `scripts/copy-engine.mjs` | Copies the engine from `node_modules` to `public/engine/` |

## Game state

The single source of truth is the array of SAN moves (`moves`) in `App.tsx`. The `Chess` object is
rebuilt from it by `replay` on every change. As a result:

- threefold repetition detection and PGN export work (they have the full history),
- undo is just shortening the array,
- React does not have to track a mutable object.

The cost is replaying the whole game after each move, which is negligible for typical game lengths.

## Computer move

```mermaid
sequenceDiagram
  participant P as Player
  participant A as App
  participant C as Stockfish client
  participant W as Web Worker
  P->>A: move on the board
  A->>A: moves + 1, computer's turn
  A->>C: bestMove(FEN, level)
  C->>W: setoption, position, go movetime
  W-->>C: bestmove
  C-->>A: move (UCI)
  A->>A: convert to SAN, moves + 1
```

The client runs at most one search. When the position changes (new game, undo), it sends `stop`,
waits for the old search's `bestmove` and discards the result. Only then does the next search start.

The six lowest levels are weakened further: they limit search depth, and all but the strongest of them sometimes play a random
legal move instead of asking the engine (`randomness` in `LEVELS`).

The engine is the `lite-single` build (single-threaded, small), so hosting needs no COOP/COEP
headers.

## Data and cloud

Firebase is optional. Without the `VITE_FIREBASE_*` variables, `cloud/firebase.ts` is never loaded;
otherwise it is loaded dynamically as a separate chunk.

| Firestore path | Content |
| --- | --- |
| `users/{uid}` | `preferences`: `theme`, `pieceSet`, `language` |
| `users/{uid}/games/{id}` | `pgn`, `result`, `createdAt` |

- Settings are always stored in `localStorage`. After sign-in the cloud settings are loaded first
  (they take precedence), and only then are changes written back.
- `firestore.rules` restrict each user to their own data; PGN must be shorter than 20,000 characters.
- The last 20 games are listed. A loaded game opens in two-player mode.

## Development

### Publishing a change

```bash
git add -A
git commit -m "description of the change"
git push
npm run build
npx firebase deploy --only hosting
```

- Pushing to GitHub does **not** deploy anything; the website changes only when you run `firebase deploy`.
- The deploy uploads your local `dist/`, not the code on GitHub. Always run `npm run build` first, and
  commit first so that GitHub matches the website.
- `npm run build` copies the engine, type-checks and produces `dist/`. It does not run tests; use `npm test`.
- `--only hosting` deploys just the website. `npm run deploy` also deploys the Firestore rules, so use it
  once Firestore is enabled.

## Tests

`tests/game.test.ts` covers the rules in `rules.ts` and the UCI client with a fake worker.
Components and Firebase have no automated tests.

## License

Stockfish is under GPL-3.0, which has to be taken into account when publishing the app.
