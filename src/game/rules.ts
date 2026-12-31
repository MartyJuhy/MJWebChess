import { Chess, type PieceSymbol } from 'chess.js';
import type { Messages } from '../i18n';

export type Color = 'w' | 'b';

/** Přehraje tahy v SAN. Celá historie je nutná kvůli trojímu opakování a PGN. */
export function replay(moves: string[]): Chess {
  const chess = new Chess();
  for (const san of moves) chess.move(san);
  return chess;
}

export function movesFromPgn(pgn: string): string[] {
  const chess = new Chess();
  chess.loadPgn(pgn);
  return chess.history();
}

/** Figury, které každá strana soupeři sebrala, v pořadí braní. */
export function capturedBy(chess: Chess): Record<Color, PieceSymbol[]> {
  const taken: Record<Color, PieceSymbol[]> = { w: [], b: [] };
  for (const move of chess.history({ verbose: true })) {
    if (move.captured) taken[move.color].push(move.captured);
  }
  return taken;
}

export function status(chess: Chess): keyof Messages['status'] {
  const side = chess.turn() === 'w' ? 'W' : 'B';
  if (chess.isCheckmate()) return side === 'W' ? 'mateB' : 'mateW';
  if (chess.isStalemate()) return 'stalemate';
  if (chess.isInsufficientMaterial()) return 'material';
  if (chess.isThreefoldRepetition()) return 'repetition';
  if (chess.isDraw()) return 'fifty';
  return chess.inCheck() ? `check${side}` : `turn${side}`;
}

/** Náhodný legální tah v zápisu UCI (např. "e7e8q"). `random` vrací číslo z <0, 1). */
export function randomMove(chess: Chess, random: () => number = Math.random): string {
  const moves = chess.moves({ verbose: true });
  return moves[Math.floor(random() * moves.length)].lan;
}

export function result(chess: Chess): string {
  if (chess.isCheckmate()) return chess.turn() === 'w' ? '0-1' : '1-0';
  return chess.isGameOver() ? '1/2-1/2' : '*';
}

/** Kolik půltahů vrátit proti počítači, aby byl na tahu znovu hráč (0 = nelze). */
export function undoCount(moves: number, player: Color): number {
  const playerMovedFirst = player === 'w';
  for (let n = 1; n <= moves; n++) {
    const index = moves - n;
    if ((index % 2 === 0) === playerMovedFirst) return n;
  }
  return 0;
}
