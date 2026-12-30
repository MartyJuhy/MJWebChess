import type { Chess, Color, Move, PieceSymbol } from 'chess.js';
import { replay } from './rules';

export type RemarkKind =
  | 'greeting'
  | 'idle'
  | 'lostPiece' // hráč přišel o figuru, kterou si nehlídal
  | 'surprised' // hráč sebral figuru počítači
  | 'garde' // počítač napadl hráči dámu
  | 'gaveCheck'
  | 'gotCheck'
  | 'castled'
  | 'promoted'
  | 'winning'
  | 'losing'
  | 'banter'
  | 'won' // vyhrál počítač
  | 'lost'
  | 'draw';

export interface Remark {
  kind: RemarkKind;
  piece?: PieceSymbol;
  seed: number; // vybírá variantu hlášky, stejnou v obou jazycích
}

export const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/** Materiálový náskok dané barvy. */
function balance(chess: Chess, color: Color): number {
  let sum = 0;
  for (const piece of chess.board().flat()) {
    if (piece) sum += (piece.color === color ? 1 : -1) * VALUE[piece.type];
  }
  return sum;
}

function isBlunder(chess: Chess, last: Move, previous: Move | undefined): boolean {
  if (!last.captured) return false;
  // Obyčejná výměna: počítač si jen bere zpět za figuru stejné nebo vyšší hodnoty.
  if (previous?.captured && previous.to === last.to && VALUE[previous.captured] >= VALUE[last.captured]) {
    return false;
  }
  const canRecapture = chess.moves({ verbose: true }).some((m) => m.to === last.to);
  return !canRecapture || VALUE[last.captured] > VALUE[last.piece];
}

/** Napadl poslední tah dámu dané barvy? Trvající napadení se znovu nehlásí. */
function attacksQueen(moves: string[], chess: Chess, color: Color): boolean {
  const attacker = color === 'w' ? 'b' : 'w';
  const before = replay(moves.slice(0, -1));
  return chess
    .board()
    .flat()
    .some(
      (piece) =>
        piece?.type === 'q' &&
        piece.color === color &&
        chess.attackers(piece.square, attacker).length > 0 &&
        before.attackers(piece.square, attacker).length === 0,
    );
}

/** Co soupeř řekne po posledním tahu; null znamená, že mlčí. */
export function remarkFor(
  moves: string[],
  player: Color,
  random: () => number = Math.random,
  sayGarde = false,
): Remark | null {
  if (moves.length === 0) return null;
  const chess = replay(moves);
  const history = chess.history({ verbose: true });
  const last = history[history.length - 1];
  const previous = history[history.length - 2];
  const byPlayer = last.color === player;
  const say = (kind: RemarkKind, piece?: PieceSymbol): Remark => ({ kind, piece, seed: Math.floor(random() * 1000) });

  if (chess.isCheckmate()) return say(byPlayer ? 'lost' : 'won');
  if (chess.isGameOver()) return say('draw');

  if (byPlayer) {
    if (last.promotion) return say('promoted');
    if (chess.inCheck()) return say('gotCheck');
    const recapture = previous?.captured && previous.to === last.to;
    if (last.captured && VALUE[last.captured] >= 3 && !recapture) return say('surprised', last.captured);
    if (/^O-O/.test(last.san)) return say('castled');
    return null;
  }

  if (sayGarde && attacksQueen(moves, chess, player)) return say('garde');
  if (isBlunder(chess, last, previous)) return say('lostPiece', last.captured);
  if (chess.inCheck()) return say('gaveCheck');

  // Občasná poznámka po každém čtvrtém tahu hráče.
  const playerMoves = history.filter((m) => m.color === player).length;
  if (playerMoves === 0 || playerMoves % 4 !== 0) return null;
  const lead = balance(chess, last.color);
  return say(lead >= 3 ? 'winning' : lead <= -3 ? 'losing' : 'banter');
}
