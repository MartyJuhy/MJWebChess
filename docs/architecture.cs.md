# Architektura MJWebChess

[English](architecture.md) | Čeština

MJWebChess je statická SPA (Vite, React, TypeScript). Vlastní server nemá: pravidla i šachový engine
běží v prohlížeči, Firebase slouží jen pro přihlášení, data uživatele a hosting.

## Přehled

```mermaid
flowchart LR
  subgraph Prohlizec[Prohlížeč]
    App[App.tsx<br/>stav partie]
    Board[Board.tsx<br/>šachovnice]
    Account[Account.tsx<br/>účet a partie]
    Rules[game/rules.ts<br/>chess.js]
    Client[engine/stockfish.ts<br/>UCI klient]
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

## Moduly

| Soubor | Odpovědnost |
| --- | --- |
| `src/App.tsx` | Drží stav partie a nastavení, spouští hledání tahu |
| `src/components/Board.tsx` | Vykreslení šachovnice, klikání, přetahování, proměna pěšce |
| `src/components/pieces.tsx` | SVG sady figur `classic`, `monkey` a `wood` (`woodPieces.tsx`) |
| `src/components/icons.tsx`, `IconChoice.tsx` | Ikonky soupeře a obtížnosti a výběr pomocí dlaždic |
| `src/components/Account.tsx` | Přihlášení, synchronizace nastavení, uložené partie |
| `src/game/rules.ts` | Přehrání tahů, PGN, stav a výsledek partie, logika „Zpět“ |
| `src/game/comments.ts`, `phrases.ts` | Kdy soupeř mluví a co říká (česky a anglicky) |
| `src/components/OpponentTalk.tsx` | Ikonka soupeře s bublinou |
| `src/game/preferences.ts` | Výchozí nastavení a jejich uložení v `localStorage` |
| `src/engine/stockfish.ts` | Komunikace s enginem a úrovně obtížnosti |
| `src/i18n.ts` | Texty rozhraní v češtině (výchozí) a angličtině |
| `src/cloud/config.ts` | Čtení proměnných `VITE_FIREBASE_*`, příznak `cloudEnabled` |
| `src/cloud/firebase.ts` | Jediné místo, které volá Firebase SDK |
| `scripts/copy-engine.mjs` | Kopíruje engine z `node_modules` do `public/engine/` |

## Stav partie

Jediným zdrojem pravdy je pole tahů v notaci SAN (`moves`) v `App.tsx`. Objekt `Chess`
se z něj při každé změně znovu sestaví funkcí `replay`. Díky tomu:

- funguje detekce trojího opakování a export PGN (mají celou historii),
- „Zpět“ je jen zkrácení pole,
- React nemusí hlídat měnitelný objekt.

Cenou je přehrání celé partie po každém tahu, což je při běžných délkách partií zanedbatelné.

## Tah počítače

```mermaid
sequenceDiagram
  participant H as Hráč
  participant A as App
  participant C as Stockfish klient
  participant W as Web Worker
  H->>A: tah na šachovnici
  A->>A: moves + 1, na tahu je počítač
  A->>C: bestMove(FEN, úroveň)
  C->>W: setoption, position, go movetime
  W-->>C: bestmove
  C-->>A: tah (UCI)
  A->>A: převod na SAN, moves + 1
```

Klient pouští nejvýše jedno hledání. Když se pozice změní (nová hra, „Zpět“), pošle `stop`,
počká na `bestmove` starého hledání a jeho výsledek zahodí. Další hledání začne až potom.

Šest nejnižších úrovní je oslabených víc: mají omezenou hloubku hledání a všechny kromě nejsilnější z nich občas místo dotazu na engine
zahrají náhodný legální tah (`randomness` v `LEVELS`).

Engine je varianta `lite-single` (jednovláknová, malá), takže hosting nepotřebuje
hlavičky COOP/COEP.

## Data a cloud

Firebase je volitelný. Bez proměnných `VITE_FIREBASE_*` se modul `cloud/firebase.ts`
vůbec nenačte; jinak se načte dynamicky jako samostatný balík.

| Cesta ve Firestore | Obsah |
| --- | --- |
| `users/{uid}` | `preferences`: `theme`, `pieceSet`, `language` |
| `users/{uid}/games/{id}` | `pgn`, `result`, `createdAt` |

- Nastavení se vždy ukládá do `localStorage`. Po přihlášení se nejdřív načte nastavení z cloudu
  (má přednost) a teprve pak se změny zapisují zpět.
- `firestore.rules` povolují uživateli přístup jen k jeho datům; PGN musí být kratší než 20 000 znaků.
- Zobrazuje se posledních 20 partií. Načtená partie se otevře v režimu dvou hráčů.

## Vývoj

### Zveřejnění změny

```bash
git add -A
git commit -m "popis změny"
git push
npm run build
npx firebase deploy --only hosting
```

- Push na GitHub **nic nenasadí**; web se změní až po spuštění `firebase deploy`.
- Nasazuje se lokální složka `dist/`, ne kód z GitHubu. Vždy nejdřív spusť `npm run build` a commitni,
  aby GitHub odpovídal webu.
- `npm run build` zkopíruje engine, zkontroluje typy a vytvoří `dist/`. Testy nespouští, na ty je `npm test`.
- `--only hosting` nasadí jen web. `npm run deploy` nasadí i pravidla Firestore, takže ho použij, až bude
  Firestore zapnutý.

## Testy

`tests/game.test.ts` pokrývá pravidla v `rules.ts` a UCI klienta s falešným workerem.
Komponenty a Firebase automatické testy nemají.

## Licence

Stockfish je pod GPL-3.0, což je potřeba zohlednit při zveřejnění aplikace.
