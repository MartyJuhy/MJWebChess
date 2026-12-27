// Vlastní SVG sady figur (viewBox 45x45).
import type { JSX } from 'react';
import type { PieceSymbol } from 'chess.js';
import type { Color } from '../game/rules';
import { WoodPiece } from './woodPieces';

export type PieceSet = 'classic' | 'wood' | 'monkey';

const base = <path d="M10 40h25v-4l-3-3H13l-3 3z" />;

const classic: Record<PieceSymbol, JSX.Element> = {
  p: (
    <>
      <path d="M17 33c3-5 3-9 2-13h7c-1 4-1 8 2 13z" />
      <circle cx="22.5" cy="15" r="6" />
    </>
  ),
  r: <path d="M14 33l2-16-4-3V7h5v4h3V7h5v4h3V7h5v7l-4 3 2 16z" />,
  n: (
    <>
      <path d="M15 33c0-7 8-9 8-14l-7 4-5-3 8-10 2-5 3 4c8 2 11 10 9 24z" />
      <circle cx="20" cy="14" r="1.3" />
    </>
  ),
  b: (
    <>
      <path d="M17 33l3-7c-8-5-5-13 2.5-19 7.500 6 10.500 14 2.5 19l3 7z" />
      <circle cx="22.5" cy="5.500" r="2.500" />
      <path d="M22.500 13v8M19 17h7" fill="none" />
    </>
  ),
  q: (
    <>
      <path d="M14 33L8 12l8 9 2-13 4.500 12L27 8l2 13 8-9-6 21z" />
      <circle cx="8" cy="11" r="2.500" />
      <circle cx="18" cy="7" r="2.500" />
      <circle cx="27" cy="7" r="2.500" />
      <circle cx="37" cy="11" r="2.500" />
    </>
  ),
  k: (
    <>
      <path d="M20.500 3h4v3h3v4h-3v5h-4v-5h-3V6h3z" />
      <path d="M14 33c-10-12-2-22 8.500-15C33 11 41 21 31 33z" />
    </>
  ),
};

// Opičí motiv: stejná hlava, figuru rozliší pokrývka hlavy.
const hats: Record<PieceSymbol, JSX.Element> = {
  p: <path d="M20 18c-1-4 1-7 4-8-1 2 0 3 2 3-2 1-2 3-1 5z" />,
  r: <path d="M14 18V6h4v3h3V6h3v3h3V6h4v12z" />,
  n: <path d="M14 18c0-9 6-13 17-12-3 1-4 3-3 5 3 1 4 4 3 7z" />,
  b: <path d="M16 18c-2-6 2-11 6.500-15 4.500 4 8.500 9 6.500 15zm6.500-11v7" />,
  q: <path d="M13 18L10 5l7 6 5.500-9L28 11l7-6-3 13z" />,
  k: <path d="M13 18v-8l6 3h1.500V8h-3V4h3V1h4v3h3v4h-3v5H26l6-3v8z" />,
};

function monkey(type: PieceSymbol, face: string) {
  return (
    <>
      <circle cx="10" cy="27" r="6" />
      <circle cx="35" cy="27" r="6" />
      <circle cx="10" cy="27" r="2.500" fill={face} />
      <circle cx="35" cy="27" r="2.500" fill={face} />
      <ellipse cx="22.5" cy="29" rx="12.500" ry="13" />
      <path
        d="M22.500 23c-3-5-11-2-8 4 -3 6 1 12 8 12s11-6 8-12c3-6-5-9-8-4z"
        fill={face}
      />
      <g fill="#111" stroke="none">
        <circle cx="18.500" cy="26" r="1.700" />
        <circle cx="26.500" cy="26" r="1.700" />
        <circle cx="21" cy="31" r="0.800" />
        <circle cx="24" cy="31" r="0.800" />
      </g>
      <path d="M18 34q4.500 3 9 0" fill="none" stroke="#111" />
      {hats[type]}
    </>
  );
}

export function Piece({ type, color, set }: { type: PieceSymbol; color: Color; set: PieceSet }) {
  if (set === 'wood') return <WoodPiece type={type} color={color} />;
  const white = color === 'w';
  return (
    <svg
      className="piece"
      viewBox="0 0 45 45"
      fill={white ? (set === 'monkey' ? '#e8b46a' : '#fdfbf5') : set === 'monkey' ? '#4a2c17' : '#2b2b2b'}
      stroke={white ? '#3a2a1a' : '#d9d2c4'}
      strokeWidth="1.3"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {set === 'monkey' ? (
        monkey(type, white ? '#fbe6c5' : '#c99a6b')
      ) : (
        <>
          {classic[type]}
          {base}
        </>
      )}
    </svg>
  );
}
