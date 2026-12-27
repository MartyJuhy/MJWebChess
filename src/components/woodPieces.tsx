// Vlastní sada dřevěných figur (viewBox 45x45): javor proti ořechu.
import { useId, type JSX } from 'react';
import type { PieceSymbol } from 'chess.js';
import type { Color } from '../game/rules';

const WOOD = {
  w: { stops: ['#dcb47a', '#fff6da', '#fbe0ae', '#c59459'], line: '#6b4620', grain: '#bb8a4e' },
  b: { stops: ['#1f0e06', '#65381c', '#44210f', '#120702'], line: '#000000', grain: '#000000' },
};

const base = (
  <>
    <path d="M9.500 42.500v-2q0-1.800 2.500-2.200h21q2.500.400 2.500 2.200v2q-13 1.600-26 0z" />
    <path d="M12.500 38.300q0-2.800 2.500-3.300h15q2.500.500 2.500 3.300-10 1.200-20 0z" />
  </>
);

const collar = (y: number, rx: number) => (
  <>
    <ellipse cx="22.5" cy={y + 1.6} rx={rx - 1.5} ry="1.400" />
    <ellipse cx="22.5" cy={y} rx={rx} ry="1.700" />
  </>
);

const shapes: Record<PieceSymbol, JSX.Element> = {
  p: (
    <>
      <path d="M15.500 35.500c4-3.500 5-8 4.500-13h5c-.500 5 .500 9.500 4.500 13z" />
      {collar(21, 6.5)}
      <circle cx="22.5" cy="14" r="6.200" />
    </>
  ),
  r: (
    <>
      <path d="M14.500 35.500c2-4 2.500-10 2-17h12c-.500 7 0 13 2 17z" />
      {collar(18.5, 8.5)}
      <path d="M13 17V7.500h4.500V11h2.800V7.500h4.400V11h2.800V7.500H32V17q-9.500 1.500-19 0z" />
    </>
  ),
  n: (
    <path d="M14 35.500c-.500-6 4-9 7.500-13-2 .800-4.500 1.500-5.500 4l-3.500 1.500-3.500-3.500c.500-2.500 3-4 5-7.500l2.500-5.500 1.500-6 3.500 4.500C31 11 35 19 33 27c-1 4-1.500 6-1 8.500z" />
  ),
  b: (
    <>
      <path d="M15.500 35.500c4-3 5-7 4.500-11.500h5c-.500 4.500.500 8.500 4.500 11.500z" />
      {collar(23.5, 7)}
      <path d="M22.500 6c5 3.500 8 7.500 7.500 11.500-.400 2.500-2 4-3.500 5h-8c-1.500-1-3.100-2.500-3.500-5C14.500 13.500 17.500 9.500 22.500 6z" />
      <circle cx="22.5" cy="4.800" r="2.200" />
    </>
  ),
  q: (
    <>
      <path d="M14.500 35.500c3.500-4 5-10 4.500-16h7c-.500 6 1 12 4.500 16z" />
      {collar(20, 7.5)}
      <path d="M17 18.500L11.500 8.500l6 4.500 1.500-8 3.500 8 3.500-8 1.500 8 6-4.500-5.500 10q-5.500 1.200-11 0z" />
      <circle cx="11.500" cy="8" r="2" />
      <circle cx="19" cy="4.800" r="2" />
      <circle cx="26" cy="4.800" r="2" />
      <circle cx="33.500" cy="8" r="2" />
    </>
  ),
  k: (
    <>
      <path d="M14.500 35.500c3.500-4 5-10 4.500-16h7c-.500 6 1 12 4.500 16z" />
      {collar(20, 7.5)}
      <path d="M17 18.500c-2-3-4-7-2-8.500 3-2 12-2 15 0 2 1.500 0 5.500-2 8.500q-5.500 1.200-11 0z" />
      <path d="M20.800 9V6.500h-3v-3h3V1h3.400v2.500h3v3h-3V9z" />
    </>
  ),
};

const details: Partial<Record<PieceSymbol, (line: string) => JSX.Element>> = {
  n: (line) => (
    <>
      <circle cx="19.500" cy="14.500" r="1.300" fill={line} stroke="none" />
      <circle cx="11.800" cy="23.500" r="0.700" fill={line} stroke="none" />
      <path d="M25 11c4 4 5.500 9 4.500 15M23.500 14c3 3 3.500 6 3 9M13 26l3-2" fill="none" />
    </>
  ),
  b: () => <path d="M25.500 10l-4.500 7" fill="none" strokeWidth="1.600" />,
  r: () => <path d="M15 16h15" fill="none" />,
};

export function WoodPiece({ type, color }: { type: PieceSymbol; color: Color }) {
  const id = useId();
  const wood = WOOD[color];
  const detail = color === 'w' ? wood.line : '#c79a6b';
  const shade = `${id}shade`;
  const grain = `${id}grain`;
  return (
    <svg className="piece wood" viewBox="0 0 45 45" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <defs>
        {/* stínování zleva doprava dělá z plochého tvaru oblý */}
        <linearGradient id={shade} gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="35" y2="0">
          {wood.stops.map((stop, i) => (
            <stop key={i} offset={[0, 0.32, 0.6, 1][i]} stopColor={stop} />
          ))}
        </linearGradient>
        <pattern id={grain} patternUnits="userSpaceOnUse" width="45" height="9">
          <path
            d="M0 2q11-2.500 22 0t23 0M0 5.500q9 2 20 .500t25 .500M0 7.800q15-1 28 .200t17-.200"
            fill="none"
            stroke={wood.grain}
            strokeWidth="0.500"
            opacity="0.55"
          />
        </pattern>
      </defs>
      <g fill={`url(#${shade})`} stroke={wood.line} strokeWidth="1">
        {shapes[type]}
        {base}
      </g>
      <g fill={`url(#${grain})`} stroke="none">
        {shapes[type]}
        {base}
      </g>
      <g stroke={detail} strokeWidth="1">
        {details[type]?.(detail)}
      </g>
    </svg>
  );
}
