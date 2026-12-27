# mjchess

Webové šachy postavené jako statická SPA aplikace na **Firebase Hosting** (`mjchess.web.app`), s lokálním výpočtem tahů přes **Stockfish WASM** (Web Worker) a uživatelskými daty v **Firebase Auth + Firestore**.

## Architektura v kostce

- **UI a pravidla:** Vite + React/TypeScript, `chess.js` (validace tahů, FEN/PGN), vlastní SVG set ikon (včetně „opičího“ motivu).
- **Engine:** Stockfish kompilovaný do WebAssembly (`stockfish`) spuštěný ve Web Workeru (UCI protokol).
- **Backendless služby:** Firebase Authentication (e-mail / Google) + Cloud Firestore (preference motivu, uložené partie).
- **Hosting:** Firebase Hosting (statické soubory + CDN).

## Rychlý start (lokálně na Windows)

1. Nainstaluj závislosti:
   ```bash
   npm install