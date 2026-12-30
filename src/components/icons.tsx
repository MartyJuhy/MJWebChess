// Vlastní barevné ikonky pro výběr soupeře a obtížnosti (viewBox 48x48).
import type { JSX, ReactNode } from 'react';

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 48 48" stroke="#3a2a1a" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const eyes = (y: number) => (
  <g fill="#222" stroke="none">
    <circle cx="19" cy={y} r="2" />
    <circle cx="29" cy={y} r="2" />
  </g>
);

export const computerIcon = (
  <Icon>
    <rect x="6" y="8" width="36" height="26" rx="4" fill="#9aa8b8" />
    <rect x="10" y="12" width="28" height="18" rx="2" fill="#1e3a4c" />
    <g fill="#5ef2c2" stroke="none">
      <rect x="16" y="17" width="4" height="5" rx="1" />
      <rect x="28" y="17" width="4" height="5" rx="1" />
      <rect x="18" y="25" width="12" height="2" rx="1" />
    </g>
    <path d="M20 34h8l2 6H18zM13 42h22" fill="#9aa8b8" />
  </Icon>
);

export const playersIcon = (
  <Icon>
    <circle cx="32" cy="17" r="8" fill="#8d5a3b" />
    <path d="M19 42c0-9 6-15 13-15s13 6 13 15z" fill="#4f7a3a" />
    <circle cx="16" cy="19" r="9" fill="#f2c9a0" />
    <path d="M2 43c0-10 6-16 14-16s14 6 14 16z" fill="#3b6ea8" />
  </Icon>
);

const baby = (
  <Icon>
    <circle cx="9" cy="27" r="4" fill="#f6cfae" />
    <circle cx="39" cy="27" r="4" fill="#f6cfae" />
    <circle cx="24" cy="26" r="16" fill="#f9dcc0" />
    <path d="M24 10c-4-2-2-8 3-6 3 2 1 6-2 4" fill="none" />
    {eyes(24)}
    <g fill="#f29b9b" stroke="none">
      <circle cx="14" cy="30" r="3" />
      <circle cx="34" cy="30" r="3" />
    </g>
    {/* dudlík */}
    <ellipse cx="24" cy="34" rx="8" ry="4.5" fill="#6cc4ee" />
    <circle cx="24" cy="36" r="3.5" fill="none" />
  </Icon>
);

const goose = (
  <Icon>
    <path d="M6 44c0-9 7-14 15-13 3-4 2-9 1-13-2-8 3-14 10-14 6 0 10 4 10 9 0 4-3 7-7 7-2 0-3 1-3 3 1 8 5 9 5 13 0 5-4 8-9 8z" fill="#fbfbf7" />
    <path d="M40 10l7 4c-2 3-5 4-9 3z" fill="#f59a23" />
    <circle cx="34" cy="11" r="2" fill="#222" stroke="none" />
    <path d="M13 37c4 4 10 4 15 0" fill="none" />
  </Icon>
);

const monkey = (
  <Icon>
    <circle cx="8" cy="23" r="7" fill="#8a5a33" />
    <circle cx="40" cy="23" r="7" fill="#8a5a33" />
    <circle cx="8" cy="23" r="3" fill="#e8b98a" />
    <circle cx="40" cy="23" r="3" fill="#e8b98a" />
    <circle cx="24" cy="25" r="16" fill="#8a5a33" />
    <path d="M24 19c-4-7-15-3-10 6-4 8 2 15 10 15s14-7 10-15c5-9-6-13-10-6z" fill="#f0cfa5" />
    {eyes(24)}
    <path d="M17 33q7 5 14 0" fill="none" />
  </Icon>
);

const lion = (
  <Icon>
    {/* hříva */}
    <path d="M24 3l6 4 7-1 2 7 6 5-3 6 3 7-6 4-2 7-7 0-6 4-6-4-7 0-2-7-6-4 3-7-3-6 6-5 2-7 7 1z" fill="#b5651d" />
    <circle cx="14" cy="14" r="4" fill="#f2b84b" />
    <circle cx="34" cy="14" r="4" fill="#f2b84b" />
    <circle cx="24" cy="25" r="13" fill="#f2b84b" />
    {eyes(22)}
    <ellipse cx="24" cy="31" rx="7" ry="5" fill="#fbe3b0" />
    <path d="M21 27h6l-3 3.500z" fill="#5a3418" />
    <path d="M24 30.500V32M20 32q2 3 4 0q2 3 4 0" fill="none" />
  </Icon>
);

const robot = (
  <Icon>
    <path d="M24 12V6" fill="none" />
    <circle cx="24" cy="5" r="3" fill="#d8453a" />
    <rect x="4" y="22" width="5" height="10" rx="2" fill="#8593a3" />
    <rect x="39" y="22" width="5" height="10" rx="2" fill="#8593a3" />
    <rect x="9" y="12" width="30" height="31" rx="7" fill="#b9c6d4" />
    <circle cx="18" cy="24" r="5" fill="#ffd95a" />
    <circle cx="30" cy="24" r="5" fill="#ffd95a" />
    <g fill="#222" stroke="none">
      <circle cx="18" cy="24" r="2" />
      <circle cx="30" cy="24" r="2" />
    </g>
    <rect x="16" y="33" width="16" height="5" rx="1.500" fill="#fbfbf7" />
    <path d="M20 33v5M24 33v5M28 33v5" fill="none" />
  </Icon>
);

const owl = (
  <Icon>
    <path d="M9 7l8 5q7-3 14 0l8-5-2 12c4 5 4 14 0 19-3 5-8 7-13 7s-10-2-13-7c-4-5-4-14 0-19z" fill="#8b6a4a" />
    <ellipse cx="24" cy="35" rx="9" ry="8" fill="#e9d3ad" />
    <path d="M19 32l2 2 2-2M25 32l2 2 2-2M22 37l2 2 2-2" fill="none" />
    <circle cx="17" cy="21" r="7" fill="#fbfbf7" />
    <circle cx="31" cy="21" r="7" fill="#fbfbf7" />
    <g fill="#ffb627">
      <circle cx="17" cy="21" r="4" />
      <circle cx="31" cy="21" r="4" />
    </g>
    <g fill="#222" stroke="none">
      <circle cx="17" cy="21" r="2" />
      <circle cx="31" cy="21" r="2" />
    </g>
    <path d="M21 26h6l-3 5z" fill="#f59a23" />
    <path d="M17 44v2M21 44v2M27 44v2M31 44v2" fill="none" />
  </Icon>
);

// Mistr Martin: král s plnovousem.
const king = (
  <Icon>
    <circle cx="24" cy="24" r="12" fill="#f2c9a0" />
    <path d="M10 23c-2 14 6 23 14 23s16-9 14-23c-4 7-8 6-14 4-6 2-10 3-14-4z" fill="#b4b8bd" />
    <path d="M20 32q4 3 8 0" fill="none" />
    {/* oči: bělmo, modrá duhovka, zornička, odlesk a šedé obočí */}
    {[19, 29].map((x) => (
      <g key={x} stroke="none">
        <ellipse cx={x} cy="23" rx="3" ry="2" fill="#fff" />
        <circle cx={x} cy="23.100" r="1.700" fill="#4a90d9" />
        <circle cx={x} cy="23.100" r="0.800" fill="#1d2b3a" />
        <circle cx={x + 0.6} cy="22.500" r="0.450" fill="#fff" />
        <path d={`M${x - 3} 22.600q3-2.600 6 0`} fill="none" stroke="#6b4a36" strokeWidth="0.900" />
        <path d={`M${x - 3.200} 19.800q3.200-1.800 6.400 0`} fill="none" stroke="#8f949b" strokeWidth="1.400" />
      </g>
    ))}
    <path d="M24 24v3.500q-1 1-2 .400" fill="none" stroke="#c08a63" strokeWidth="1.100" />
    <path d="M10 17L8 4l9 6 7-8 7 8 9-6-2 13z" fill="#ffcc33" />
    <circle cx="24" cy="12" r="2.500" fill="#d8453a" />
  </Icon>
);

/** Pořadí odpovídá LEVELS v engine/stockfish.ts. */
export const levelIcons: JSX.Element[] = [baby, goose, monkey, lion, robot, owl, king];
