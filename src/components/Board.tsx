import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Chess, PieceSymbol, Square } from 'chess.js';
import type { Color } from '../game/rules';
import { playMoveSound } from '../game/sound';
import type { Messages } from '../i18n';
import { Piece, type PieceSet } from './pieces';

const FILES = 'abcdefgh';
const PROMOTIONS: PieceSymbol[] = ['q', 'r', 'b', 'n'];
// Délka posunu figurky, musí odpovídat animaci .moving ve styles.css.
const MOVE_ANIMATION_MS = 600;
interface Props {
  chess: Chess;
  orientation: Color;
  pieceSet: PieceSet;
  disabled: boolean;
  sound: boolean;
  t: Messages;
  onMove: (from: Square, to: Square, promotion?: PieceSymbol) => void;
}

export function Board({ chess, orientation, pieceSet, disabled, sound, t, onMove }: Props) {
  const [selected, setSelected] = useState<Square | null>(null);
  const [promotion, setPromotion] = useState<{ from: Square; to: Square } | null>(null);

  const fen = chess.fen();
  useEffect(() => {
    setSelected(null);
    setPromotion(null);
  }, [fen, disabled]);

  const targets = selected && !disabled ? chess.moves({ square: selected, verbose: true }) : [];
  const history = chess.history({ verbose: true });
  const last = history.at(-1);
  // Po "Zpět" se předchozí tah znovu nepřehrává (bez posunu i klepnutí).
  const [seen, setSeen] = useState({ length: history.length, takenBack: false });
  if (seen.length !== history.length) {
    setSeen({ length: history.length, takenBack: history.length < seen.length });
  }
  // Tah přetažený myší už hráč "posunul" sám, znovu se neanimuje.
  const dragged = useRef('');
  const wasDragged = !!last && dragged.current === last.from + last.to;

  // Klepnutí ve chvíli, kdy figurka dojede na pole.
  useEffect(() => {
    if (!sound || history.length === 0 || seen.takenBack) return;
    const timer = setTimeout(playMoveSound, wasDragged ? 0 : MOVE_ANIMATION_MS);
    return () => clearTimeout(timer);
    // jen po novém tahu, ne po změně nastavení
  }, [history.length]);
  const ranks = orientation === 'w' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = orientation === 'w' ? [...FILES] : [...FILES].reverse();

  // odkud figurka přijíždí, v násobcích velikosti pole
  function slideFrom(from: Square, to: Square): CSSProperties {
    const dx = files.indexOf(from[0]) - files.indexOf(to[0]);
    const dy = ranks.indexOf(Number(from[1])) - ranks.indexOf(Number(to[1]));
    return { '--dx': `${dx * 100}%`, '--dy': `${dy * 100}%` } as CSSProperties;
  }

  const isOwn = (square: Square) => chess.get(square)?.color === chess.turn();

  function tryMove(from: Square, to: Square): boolean {
    const matches = chess.moves({ square: from, verbose: true }).filter((m) => m.to === to);
    if (matches.length === 0) return false;
    if (matches[0].promotion) setPromotion({ from, to });
    else onMove(from, to);
    setSelected(null);
    return true;
  }

  function click(square: Square) {
    if (disabled) return;
    dragged.current = '';
    if (selected && tryMove(selected, square)) return;
    setSelected(isOwn(square) && square !== selected ? square : null);
  }

  return (
    <div className="board-wrap">
      <div className="board">
        {ranks.flatMap((rank, row) =>
          files.map((file, col) => {
            const square = `${file}${rank}` as Square;
            const piece = chess.get(square);
            const target = targets.some((m) => m.to === square);
            const classes = [
              'square',
              (FILES.indexOf(file) + rank) % 2 === 0 ? 'light' : 'dark',
              square === selected && 'selected',
              (last?.from === square || last?.to === square) && 'last',
              chess.inCheck() && piece?.type === 'k' && piece.color === chess.turn() && 'check',
              target && (piece ? 'capture' : 'target'),
            ];
            return (
              <button
                key={square}
                type="button"
                className={classes.filter(Boolean).join(' ')}
                aria-label={
                  piece
                    ? `${square} ${t.colors[piece.color]} ${t.pieces[piece.type]}`
                    : square
                }
                onClick={() => click(square)}
                draggable={!disabled && !!piece && isOwn(square)}
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', square);
                  setSelected(square);
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const from = e.dataTransfer.getData('text/plain') as Square;
                  if (disabled || !FILES.includes(from[0])) return;
                  dragged.current = from + square;
                  tryMove(from, square);
                }}
              >
                {piece &&
                  (last?.to === square && !wasDragged && !seen.takenBack ? (
                    <span key={history.length} className="moving" style={slideFrom(last.from, last.to)}>
                      <Piece type={piece.type} color={piece.color} set={pieceSet} />
                    </span>
                  ) : (
                    <Piece type={piece.type} color={piece.color} set={pieceSet} />
                  ))}
                {col === 0 && <span className="coord rank">{rank}</span>}
                {row === 7 && <span className="coord file">{file}</span>}
              </button>
            );
          }),
        )}
      </div>

      {promotion && (
        <div className="promotion" role="dialog" aria-label={t.promotion}>
          {PROMOTIONS.map((type) => (
            <button
              key={type}
              type="button"
              aria-label={t.pieces[type]}
              onClick={() => {
                onMove(promotion.from, promotion.to, type);
                setPromotion(null);
              }}
            >
              <Piece type={type} color={chess.turn()} set={pieceSet} />
            </button>
          ))}
          <button type="button" onClick={() => setPromotion(null)}>
            {t.cancel}
          </button>
        </div>
      )}
    </div>
  );
}
