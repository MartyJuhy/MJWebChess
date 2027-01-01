import type { PieceSymbol } from 'chess.js';
import type { Color } from '../game/rules';
import type { Messages } from '../i18n';
import { Piece, type PieceSet } from './pieces';

interface Props {
  pieces: PieceSymbol[];
  /** Barva sebraných figur, tedy opačná než barva toho, kdo je sebral. */
  color: Color;
  pieceSet: PieceSet;
  t: Messages;
}

/** Řádek zmenšených sebraných figur. Má stálou výšku, aby šachovnice neposkakovala. */
export function Captured({ pieces, color, pieceSet, t }: Props) {
  const label = `${t.captured} ${pieces.map((type) => t.pieces[type]).join(', ')}`;
  return (
    <div className="captured">
      {pieces.length > 0 && (
        <div role="img" aria-label={label}>
          {pieces.map((type, i) => (
            <span key={i}>
              <Piece type={type} color={color} set={pieceSet} />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
