import { useEffect, useRef, useState, type JSX, type ReactNode } from 'react';
import { remarkFor, type Remark } from '../game/comments';
import { moodFor, type Mood } from '../game/mood';
import { remarkText } from '../game/phrases';
import { replay, type Color } from '../game/rules';
import type { Language } from '../i18n';

const GREETING: Remark = { kind: 'greeting', seed: 0 };
const VISIBLE_MS = 8000;
const IDLE_MS = 25000;
const GREETING_MOVES = 3;
// "Garde!" hlásí jen soupeři do úrovně opice (index v LEVELS).
const GARDE_MAX_LEVEL = 2;

interface Props {
  face: (mood: Mood) => JSX.Element;
  level: number;
  player: Color;
  moves: string[];
  language: Language;
  /** Co soupeř sebral; zobrazí se pod ikonkou. */
  children?: ReactNode;
}

/** Ikonka soupeře s bublinou, ve které komentuje partii. */
export function OpponentTalk({ face, level, player, moves, language, children }: Props) {
  const [remark, setRemark] = useState<Remark | null>(moves.length === 0 ? GREETING : null);

  const length = useRef(moves.length);

  // Pozdrav patří jen na prázdnou šachovnici (načtení stránky, "Nová hra").
  // Když se změní soupeř během partie nebo po ní, nový nemá co dopovídat po starém.
  useEffect(() => {
    if (moves.length > 0) setRemark(null);
  }, [level]);

  useEffect(() => {
    const takenBack = moves.length < length.current;
    length.current = moves.length;
    if (moves.length === 0) {
      setRemark(GREETING);
      return;
    }
    // po "Zpět" poznámka k vrácenému tahu neplatí
    if (takenBack) {
      setRemark(null);
      return;
    }
    const next = remarkFor(moves, player, Math.random, level <= GARDE_MAX_LEVEL);
    const playerMoves = replay(moves).history({ verbose: true }).filter((m) => m.color === player).length;
    setRemark((current) =>
      next ?? (current?.kind === 'greeting' && playerMoves >= GREETING_MOVES ? null : current),
    );
  }, [moves, player]);

  // hráč dlouho netáhne
  useEffect(() => {
    const chess = replay(moves);
    if (chess.isGameOver() || chess.turn() !== player) return;
    const timer = setTimeout(() => setRemark({ kind: 'idle', seed: Math.floor(Math.random() * 1000) }), IDLE_MS);
    return () => clearTimeout(timer);
  }, [moves, player, level]);

  // poznámky po chvíli zmizí; pozdrav a konec partie zůstávají
  useEffect(() => {
    if (!remark || ['greeting', 'won', 'lost', 'draw'].includes(remark.kind)) return;
    const timer = setTimeout(() => setRemark(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [remark]);

  const mood = moodFor(moves, player);

  return (
    <div className="talk">
      {/* key: při změně nálady se znovu spustí "poskočení" */}
      <div key={mood} className={mood === 'neutral' ? 'talk-icon' : 'talk-icon react'}>
        {face(mood)}
      </div>
      <p className="bubble" aria-live="polite" hidden={!remark}>
        {remark && remarkText(remark, language)}
      </p>
      {children}
    </div>
  );
}
