import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PieceSymbol, Square } from 'chess.js';
import { Account } from './components/Account';
import { Board } from './components/Board';
import { Captured } from './components/Captured';
import { IconChoice } from './components/IconChoice';
import { OpponentTalk } from './components/OpponentTalk';
import { computerIcon, levelFaces, levelIcons, playersIcon } from './components/icons';
import { createStockfish, LEVELS, type Stockfish } from './engine/stockfish';
import { DEFAULTS, loadLocal, saveLocal, type Preferences } from './game/preferences';
import { capturedBy, movesFromPgn, replay, randomMove, result, status, undoCount, type Color } from './game/rules';

import { messages } from './i18n';

type Mode = 'computer' | 'human';

// Tlačítko "Otočit" je zatím skryté. Zapnutím se vrátí do UI.
const SHOW_FLIP: boolean = false;

// Nejkratší doba "přemýšlení" počítače, aby hráč stihl vnímat oba tahy.
const COMPUTER_DELAY_MS = 700;

export function App() {
  const [moves, setMoves] = useState<string[]>([]);
  const [mode, setMode] = useState<Mode>('computer');
  const [player, setPlayer] = useState<Color>('w');
  const [level, setLevel] = useState(1);
  const [flipped, setFlipped] = useState(false);
  const [preferences, setPreferences] = useState<Preferences>(loadLocal);
  const [engineError, setEngineError] = useState(false);
  // "Zpět" jde jen jednou po tahu hráče, aby se nedalo vracet až na začátek.
  const [canUndo, setCanUndo] = useState(false);
  // Po prvním tahu hráče nejde soupeře změnit, jinak by šlo rozehranou výhru "přepsat" na silnějšího.
  const [locked, setLocked] = useState(false);
  // Načtená partie nebyla celá odehraná proti zvolenému soupeři.
  const [loaded, setLoaded] = useState(false);
  const engine = useRef<Stockfish | null>(null);

  const t = messages[preferences.language] ?? messages.cs;
  const chess = useMemo(() => replay(moves), [moves]);
  const over = chess.isGameOver();
  const thinking = mode === 'computer' && !over && chess.turn() !== player;

  const updatePreferences = useCallback((change: Partial<Preferences>) => {
    setPreferences((current) => ({ ...DEFAULTS, ...current, ...change }));
  }, []);

  useEffect(() => {
    saveLocal(preferences);
    document.documentElement.dataset.theme = preferences.theme;
    document.documentElement.lang = preferences.language;
  }, [preferences]);

  useEffect(() => {
    engine.current = createStockfish();
    return () => engine.current?.dispose();
  }, []);

  useEffect(() => {
    if (!thinking) return;
    const current = engine.current!;
    let active = true;
    const settings = LEVELS[level];
    // Slabší úrovně občas táhnou náhodně.
    const search =
      Math.random() < settings.randomness
        ? Promise.resolve(randomMove(chess))
        : current.bestMove(chess.fen(), settings);
    const pause = new Promise((resolve) => setTimeout(resolve, COMPUTER_DELAY_MS));
    Promise.all([search, pause]).then(
      ([uci]) => {
        if (!active || !uci) return;
        const next = replay(moves);
        const move = next.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
        setMoves([...moves, move.san]);
      },
      () => active && setEngineError(true),
    );
    return () => {
      active = false;
      current.cancel();
    };
  }, [thinking, chess, moves, level]);

  function playMove(from: Square, to: Square, promotion?: PieceSymbol) {
    const move = replay(moves).move({ from, to, promotion });
    setMoves([...moves, move.san]);
    setCanUndo(true);
    setLocked(true);
  }

  function undo() {
    setMoves(moves.slice(0, -toUndo));
    setCanUndo(false);
  }

  function newGame(color: Color = player) {
    setPlayer(color);
    setFlipped(false);
    setMoves([]);
    setCanUndo(false);
    setLocked(false);
    setLoaded(false);
  }

  function changeMode(next: Mode) {
    setMode(next);
    setCanUndo(false);
  }

  // Proti počítači se vrací i jeho odpověď (pokud už ji zahrál).
  const toUndo = !canUndo ? 0 : mode === 'computer' ? undoCount(moves.length, player) : 1;
  const bottom: Color = mode === 'computer' ? player : 'w';
  const orientation: Color = flipped ? (bottom === 'w' ? 'b' : 'w') : bottom;

  const taken = capturedBy(chess);
  const top: Color = orientation === 'w' ? 'b' : 'w';
  // nahoře, co sebral soupeř nahoře; dole, co sebral hráč dole
  const captured = (side: Color) => (
    <Captured pieces={taken[side]} color={side === 'w' ? 'b' : 'w'} pieceSet={preferences.pieceSet} t={t} />
  );
  const talking = mode === 'computer' && !loaded;

  function pgn() {
    const game = replay(moves);
    const name = (color: Color) => {
      if (mode !== 'computer' || color === player) return t.player;
      return loaded ? 'Stockfish' : `Stockfish (${t.levels[level]})`;
    };
    game.setHeader('White', name('w'));
    game.setHeader('Black', name('b'));
    game.setHeader('Result', result(game));
    return game.pgn();
  }

  const rows = [];
  for (let i = 0; i < moves.length; i += 2) rows.push([moves[i], moves[i + 1]]);

  return (
    <main>
      <header className="author">
        {/* monogram MJ s korunkou */}
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="7" fill="var(--accent)" />
          <path d="M8 11L7 4l5 3.500L16 3l4 4.500L25 4l-1 7z" fill="#1f1b18" />
          <text x="16" y="26" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1f1b18">
            MJ
          </text>
        </svg>
        <span>© 2026 Created by Martin Juhasz</span>
      </header>

      <div>
        <div className="title-row">
          <h1>MJWebChess</h1>
          {talking && (
            <OpponentTalk
              face={levelFaces[level]}
              level={level}
              player={player}
              moves={moves}
              language={preferences.language}
            >
              {captured(top)}
            </OpponentTalk>
          )}
          {/* stále po ruce nad šachovnicí, po skončení partie zvýrazněné */}
          <button type="button" className={over ? 'new-game over' : 'new-game'} onClick={() => newGame()}>
            {t.newGame}
          </button>
        </div>
        {!talking && captured(top)}
        <Board
          chess={chess}
          orientation={orientation}
          pieceSet={preferences.pieceSet}
          disabled={over || thinking}
          sound={preferences.sound}
          t={t}
          onMove={playMove}
        />
        {captured(orientation)}
        <div className="status-row">
          <p className="status" role="status">
            {engineError ? t.engineError : t.status[status(chess)]}
            {thinking && !engineError && ` ${t.thinking}`}
          </p>
          <button type="button" disabled={toUndo === 0} onClick={undo}>
            {t.undo}
          </button>
        </div>
      </div>

      <aside>
        <section>
          <h2>{t.game}</h2>
          <IconChoice
            legend={t.opponent}
            value={mode}
            onChange={changeMode}
            disabled={locked}
            options={[
              { value: 'computer', label: t.computer, icon: computerIcon },
              { value: 'human', label: t.twoPlayers, icon: playersIcon },
            ]}
          />
          {mode === 'computer' && (
            <>
              <IconChoice
                legend={t.difficulty}
                value={level}
                onChange={setLevel}
                disabled={locked}
                options={LEVELS.map((_, i) => ({
                  value: i,
                  label: t.levels[i],
                  note: i === LEVELS.length - 1 ? t.grandmaster : undefined,
                  icon: levelIcons[i],
                }))}
              />
              <label>
                {t.playAs}
                <select value={player} onChange={(e) => newGame(e.target.value as Color)}>
                  <option value="w">{t.playWhite}</option>
                  <option value="b">{t.playBlack}</option>
                </select>
              </label>
            </>
          )}
          {locked && <p className="hint">{t.opponentLocked}</p>}
          <div className="row">
            <button type="button" onClick={() => newGame()}>
              {t.newGame}
            </button>
            {SHOW_FLIP && (
              <button type="button" onClick={() => setFlipped(!flipped)}>
                {t.flip}
              </button>
            )}
          </div>
          <ol className="moves">
            {rows.map(([white, black], i) => (
              <li key={i}>
                <span>{white}</span>
                <span>{black}</span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2>{t.appearance}</h2>
          <label>
            {t.language}
            <select value={preferences.language} onChange={(e) => updatePreferences({ language: e.target.value as Preferences['language'] })}>
              <option value="en">English</option>
              <option value="cs">Čeština</option>
            </select>
          </label>
          <label>
            {t.board}
            <select value={preferences.theme} onChange={(e) => updatePreferences({ theme: e.target.value as Preferences['theme'] })}>
              <option value="wood">{t.themes.wood}</option>
              <option value="green">{t.themes.green}</option>
              <option value="metal">{t.themes.metal}</option>
            </select>
          </label>
          <label>
            {t.sound}
            <select value={preferences.sound ? 'on' : 'off'} onChange={(e) => updatePreferences({ sound: e.target.value === 'on' })}>
              <option value="on">{t.soundOn}</option>
              <option value="off">{t.soundOff}</option>
            </select>
          </label>
          <label>
            {t.piecesLabel}
            <select value={preferences.pieceSet} onChange={(e) => updatePreferences({ pieceSet: e.target.value as Preferences['pieceSet'] })}>
              <option value="classic">{t.pieceSets.classic}</option>
              <option value="wood">{t.pieceSets.wood}</option>
              <option value="monkey">{t.pieceSets.monkey}</option>
            </select>
          </label>
        </section>

        <Account
          t={t}
          preferences={preferences}
          onPreferences={updatePreferences}
          currentGame={{ pgn: pgn(), result: result(chess), empty: moves.length === 0 }}
          onLoad={(saved) => {
            // Načtená partie se otevře v režimu dvou hráčů, aby do ní engine nezasáhl.
            changeMode('human');
            setLocked(false);
            setLoaded(true);
            setMoves(movesFromPgn(saved));
          }}
        />
      </aside>

      {/* Uvedení autorů a odkazy vyžaduje GPL-3.0. Verze v odkazu musí odpovídat package.json. */}
      <footer>
        {t.engineCredit}: Stockfish.js 19 © 2026 Chess.com, LLC; Stockfish © T. Romstad, M. Costalba, J. Kiiski,
        G. Linscott and other contributors. GPL-3.0.{' '}
        <a href={`${import.meta.env.BASE_URL}engine/COPYING.txt`} target="_blank" rel="noreferrer">
          {t.license}
        </a>
        {' · '}
        <a href="https://github.com/nmrugg/stockfish.js/tree/v19.0.2" target="_blank" rel="noreferrer">
          {t.sourceCode}
        </a>
        {' · '}
        <a href={`${import.meta.env.BASE_URL}licenses.md`} target="_blank" rel="noreferrer">
          {t.thirdParty}
        </a>
      </footer>
    </main>
  );
}
