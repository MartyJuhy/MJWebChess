import type { Move } from 'chess.js';
import { VALUE } from './comments';
import { replay, type Color } from './rules';

/** Výraz ve tváři počítačového soupeře. */
export type Mood =
  | 'neutral'
  | 'happy' // sebral vzácnou figuru nebo bere víckrát po sobě
  | 'angry' // přišel o pěšce
  | 'sad' // přišel o figuru
  | 'think' // dostal šach, remíza
  | 'win'
  | 'shock'; // dostal mat

/** Reakce na tah hráče. */
function toPlayerMove(move: Move, previous: Move | undefined): Mood {
  // Výměna, ve které počítač nic neztratil.
  const evenTrade =
    !!move.captured && !!previous?.captured && previous.to === move.to && VALUE[previous.captured] >= VALUE[move.captured];
  if (move.promotion) return 'sad';
  if (move.captured && !evenTrade) return VALUE[move.captured] >= 3 ? 'sad' : 'angry';
  return /[+#]$/.test(move.san) ? 'think' : 'neutral';
}

/**
 * Nálada po posledním tahu. Reakce na tah hráče vydrží i přes odpověď počítače,
 * s dalším tahem hráče zmizí.
 */
export function moodFor(moves: string[], player: Color): Mood {
  if (moves.length === 0) return 'neutral';
  const chess = replay(moves);
  const history = chess.history({ verbose: true });
  const last = history[history.length - 1];
  const previous = history[history.length - 2];
  const beforePrevious = history[history.length - 3];

  if (chess.isCheckmate()) return last.color === player ? 'shock' : 'win';
  if (chess.isGameOver()) return 'think';
  if (last.color === player) return toPlayerMove(last, previous);

  if (last.promotion) return 'happy';
  if (last.captured) {
    if (previous?.captured && previous.to === last.to) {
      // oplácí: raduje se jen, když na výměně vydělal
      const gain = VALUE[last.captured] - VALUE[previous.captured];
      if (gain > 0) return 'happy';
      if (gain === 0) return 'neutral';
    } else if (VALUE[last.captured] >= 3 || beforePrevious?.captured) {
      return 'happy';
    }
  }
  return previous ? toPlayerMove(previous, beforePrevious) : 'neutral';
}
