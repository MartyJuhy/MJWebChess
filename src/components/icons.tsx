// Vlastní barevné ikonky pro výběr soupeře a obtížnosti (viewBox 48x48).
import type { JSX, ReactNode } from 'react';
import type { Mood } from '../game/mood';

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 48 48" stroke="#3a2a1a" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {children}
    </svg>
  );
}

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

// ---- Výrazy soupeřů. 'neutral' je základní podoba použitá i ve výběru obtížnosti. ----

const happyMood = (mood: Mood) => mood === 'happy' || mood === 'win';

/** Oči: základní tečky, spokojené obloučky, nebo vykulené. */
function Eyes({ mood, x, y }: { mood: Mood; x: number[]; y: number }) {
  return (
    <>
      {x.map((cx) =>
        happyMood(mood) ? (
          <path key={cx} d={`M${cx - 2.8} ${y + 1}q2.8-4 5.6 0`} fill="none" stroke="#222" strokeWidth="2" />
        ) : mood === 'shock' ? (
          <g key={cx}>
            <circle cx={cx} cy={y} r="4.2" fill="#fff" strokeWidth="1" />
            <circle cx={cx} cy={y} r="1.3" fill="#222" stroke="none" />
          </g>
        ) : (
          <circle key={cx} cx={cx} cy={mood === 'think' ? y - 1 : y} r="2" fill="#222" stroke="none" />
        ),
      )}
    </>
  );
}

/** Obočí. `x` je střed levého a pravého oka, `y` výška obočí. */
function Brows({ mood, x, y }: { mood: Mood; x: number[]; y: number }) {
  // [vnější konec, vnitřní konec] jako posun od y
  const shapes: Partial<Record<Mood, [number, number][]>> = {
    angry: [[-2, 2], [-2, 2]],
    sad: [[2, -1.5], [2, -1.5]],
    think: [[1, 1], [-2.5, -1.5]],
    shock: [[-1.5, -2.5], [-1.5, -2.5]],
  };
  const shape = shapes[mood];
  if (!shape) return null;
  return (
    <g fill="none" stroke="#2a1a0a" strokeWidth="2">
      {x.map((cx, i) => {
        // bez druhého oka (husa z profilu) se použije "zvednuté" obočí
        const [outer, inner] = shape[x.length === 1 ? 1 : i];
        const side = i === 0 ? -1 : 1;
        return <path key={cx} d={`M${cx + side * 3.5} ${y + outer}L${cx - side * 3} ${y + inner}`} />;
      })}
    </g>
  );
}

/** Pusa pro tváře, které ji mají (dítě, opice, lev, král). */
function Mouth({ mood, y, w }: { mood: Mood; y: number; w: number }) {
  const left = 24 - w;
  switch (mood) {
    case 'happy':
      return <path d={`M${left} ${y - 1}q${w} ${w} ${2 * w} 0`} fill="none" strokeWidth="2" />;
    case 'win':
      return <path d={`M${left} ${y - 1}h${2 * w}q-1 ${w + 1}-${w} ${w + 1}t-${w}-${w + 1}z`} fill="#7a1f1f" />;
    case 'sad':
      return <path d={`M${left} ${y + 3}q${w}-${w} ${2 * w} 0`} fill="none" strokeWidth="2" />;
    case 'angry':
      return <path d={`M${left} ${y + 2}q${w}-${w / 2} ${2 * w} 0`} fill="none" strokeWidth="2.5" />;
    case 'think':
      return <path d={`M22 ${y + 1.5}l${w} -1.5`} fill="none" strokeWidth="2" />;
    case 'shock':
      return <ellipse cx="24" cy={y + 1.5} rx="3" ry="3.5" fill="#4a1414" />;
    default:
      return <path d={`M${left} ${y}q${w} ${w * 0.7} ${2 * w} 0`} fill="none" />;
  }
}

/** Doplňky kolem hlavy: bublina s otazníkem, slza, jiskry. */
function Extras({ mood, tear }: { mood: Mood; tear: [number, number] }) {
  if (mood === 'think') {
    return (
      <g>
        <circle cx="41" cy="8" r="6.5" fill="#fff" />
        <text x="41" y="11.5" textAnchor="middle" fontSize="10" fontWeight="800" fill="#222" stroke="none">
          ?
        </text>
      </g>
    );
  }
  if (mood === 'angry') {
    return <path d="M38 4q1 4-4 5M42 4q-1 4 4 5M34 13q5 0 4 5M46 13q-5 0-4 5" fill="none" stroke="#ff4438" strokeWidth="2.500" />;
  }
  if (mood === 'sad') {
    const [x, y] = tear;
    return <path d={`M${x} ${y}q4 6 0 7t0-7z`} fill="#6cc4ee" strokeWidth="1" />;
  }
  if (mood === 'win') {
    return (
      <g fill="#ffe14d" strokeWidth="0.8">
        {[[5, 8], [43, 9], [44, 38]].map(([x, y]) => (
          <path key={x} d={`M${x} ${y - 5}l1.5 3.500 3.500 1.500-3.500 1.500-1.500 3.500-1.500-3.500-3.500-1.500 3.500-1.500z`} />
        ))}
      </g>
    );
  }
  return null;
}

const baby = (mood: Mood) => (
  <Icon>
    <circle cx="9" cy="27" r="4" fill="#f6cfae" />
    <circle cx="39" cy="27" r="4" fill="#f6cfae" />
    <circle cx="24" cy="26" r="16" fill="#f9dcc0" />
    <path d="M24 10c-4-2-2-8 3-6 3 2 1 6-2 4" fill="none" />
    <Eyes mood={mood} x={[19, 29]} y={24} />
    <Brows mood={mood} x={[19, 29]} y={18} />
    <g fill={mood === 'angry' ? '#e8605a' : '#f29b9b'} stroke="none">
      <circle cx="14" cy="30" r="3" />
      <circle cx="34" cy="30" r="3" />
    </g>
    {mood === 'neutral' ? (
      // dudlík
      <>
        <ellipse cx="24" cy="34" rx="8" ry="4.5" fill="#6cc4ee" />
        <circle cx="24" cy="36" r="3.5" fill="none" />
      </>
    ) : (
      <Mouth mood={mood} y={33} w={6} />
    )}
    <Extras mood={mood} tear={[15, 27]} />
  </Icon>
);

const goose = (mood: Mood) => (
  <Icon>
    <path d="M6 44c0-9 7-14 15-13 3-4 2-9 1-13-2-8 3-14 10-14 6 0 10 4 10 9 0 4-3 7-7 7-2 0-3 1-3 3 1 8 5 9 5 13 0 5-4 8-9 8z" fill="#fbfbf7" />
    {mood === 'win' || mood === 'shock' ? (
      // otevřený zobák
      <path d="M40 9l8 0c-2 3-4 3-8 3zM40 14l6 5c-3 1-6 0-8-3z" fill="#f59a23" />
    ) : mood === 'sad' ? (
      <path d="M40 11l5 9c-4 0-6-2-7-5z" fill="#f59a23" />
    ) : (
      <path d="M40 10l7 4c-2 3-5 4-9 3z" fill="#f59a23" />
    )}
    <Eyes mood={mood} x={[34]} y={11} />
    <Brows mood={mood} x={[34]} y={6} />
    <path d="M13 37c4 4 10 4 15 0" fill="none" />
    <Extras mood={mood === 'think' ? 'neutral' : mood} tear={[32, 13]} />
    {mood === 'think' && (
      <text x="11" y="20" textAnchor="middle" fontSize="18" fontWeight="800" fill="#ffd95a">
        ?
      </text>
    )}
  </Icon>
);

const monkey = (mood: Mood) => (
  <Icon>
    <circle cx="8" cy="23" r="7" fill="#8a5a33" />
    <circle cx="40" cy="23" r="7" fill="#8a5a33" />
    <circle cx="8" cy="23" r="3" fill="#e8b98a" />
    <circle cx="40" cy="23" r="3" fill="#e8b98a" />
    <circle cx="24" cy="25" r="16" fill="#8a5a33" />
    <path d="M24 19c-4-7-15-3-10 6-4 8 2 15 10 15s14-7 10-15c5-9-6-13-10-6z" fill="#f0cfa5" />
    <Eyes mood={mood} x={[19, 29]} y={24} />
    <Brows mood={mood} x={[19, 29]} y={18} />
    <Mouth mood={mood} y={33} w={7} />
    <Extras mood={mood} tear={[15, 27]} />
  </Icon>
);

const lion = (mood: Mood) => (
  <Icon>
    {/* hříva */}
    <path d="M24 3l6 4 7-1 2 7 6 5-3 6 3 7-6 4-2 7-7 0-6 4-6-4-7 0-2-7-6-4 3-7-3-6 6-5 2-7 7 1z" fill="#b5651d" />
    <circle cx="14" cy="14" r="4" fill="#f2b84b" />
    <circle cx="34" cy="14" r="4" fill="#f2b84b" />
    <circle cx="24" cy="25" r="13" fill="#f2b84b" />
    <Eyes mood={mood} x={[19, 29]} y={22} />
    <Brows mood={mood} x={[19, 29]} y={17} />
    <ellipse cx="24" cy="32" rx="8" ry="6" fill="#fbe3b0" />
    <path d="M21 27h6l-3 3.500z" fill="#5a3418" />
    {mood === 'neutral' ? (
      <path d="M24 30.500V32M20 32q2 3 4 0q2 3 4 0" fill="none" />
    ) : (
      <Mouth mood={mood} y={33} w={5} />
    )}
    <Extras mood={mood} tear={[15, 25]} />
  </Icon>
);

const ROBOT_MOUTH: Record<Mood, ReactNode> = {
  neutral: (
    <>
      <rect x="16" y="33" width="16" height="5" rx="1.500" fill="#fbfbf7" />
      <path d="M20 33v5M24 33v5M28 33v5" fill="none" />
    </>
  ),
  happy: <path d="M15 33q9 9 18 0z" fill="#fbfbf7" />,
  win: (
    <>
      <path d="M14 32h20q-2 10-10 10t-10-10z" fill="#fbfbf7" />
      <path d="M15 36h18M20 32v9M28 32v9" fill="none" />
    </>
  ),
  sad: <path d="M16 39q8-8 16 0" fill="none" strokeWidth="2.500" />,
  angry: <path d="M15 37l3-3 3 3 3-3 3 3 3-3 3 3" fill="none" strokeWidth="2" />,
  think: (
    <g fill="#222" stroke="none">
      <circle cx="18" cy="36" r="1.800" />
      <circle cx="24" cy="36" r="1.800" />
      <circle cx="30" cy="36" r="1.800" />
    </g>
  ),
  shock: <rect x="19" y="32" width="10" height="9" rx="4" fill="#222" />,
};

const robot = (mood: Mood) => (
  <Icon>
    <path d="M24 12V6" fill="none" />
    {/* anténa svítí podle nálady */}
    <circle cx="24" cy="5" r="3" fill={happyMood(mood) ? '#5ef27a' : mood === 'sad' ? '#4a90d9' : '#d8453a'} />
    <rect x="4" y="22" width="5" height="10" rx="2" fill="#8593a3" />
    <rect x="39" y="22" width="5" height="10" rx="2" fill="#8593a3" />
    <rect x="9" y="12" width="30" height="31" rx="7" fill="#b9c6d4" />
    <circle cx="18" cy="24" r={mood === 'shock' ? 6 : 5} fill={mood === 'angry' ? '#ff6a4d' : '#ffd95a'} />
    <circle cx="30" cy="24" r={mood === 'shock' ? 6 : 5} fill={mood === 'angry' ? '#ff6a4d' : '#ffd95a'} />
    {happyMood(mood) ? (
      <Eyes mood={mood} x={[18, 30]} y={24} />
    ) : (
      <g fill="#222" stroke="none">
        <circle cx="18" cy="24" r={mood === 'shock' ? 1.2 : 2} />
        <circle cx="30" cy="24" r={mood === 'shock' ? 1.2 : 2} />
      </g>
    )}
    <Brows mood={mood} x={[18, 30]} y={16.5} />
    {ROBOT_MOUTH[mood]}
    <Extras mood={mood} tear={[14, 29]} />
  </Icon>
);

const owl = (mood: Mood) => (
  <Icon>
    <path d="M9 7l8 5q7-3 14 0l8-5-2 12c4 5 4 14 0 19-3 5-8 7-13 7s-10-2-13-7c-4-5-4-14 0-19z" fill="#8b6a4a" />
    <ellipse cx="24" cy="35" rx="9" ry="8" fill="#e9d3ad" />
    <path d="M19 32l2 2 2-2M25 32l2 2 2-2M22 37l2 2 2-2" fill="none" />
    <circle cx="17" cy="21" r="7" fill="#fbfbf7" />
    <circle cx="31" cy="21" r="7" fill="#fbfbf7" />
    {happyMood(mood) ? (
      <Eyes mood={mood} x={[17, 31]} y={21} />
    ) : (
      [17, 31].map((x) => (
        <g key={x}>
          <circle cx={x} cy="21" r={mood === 'shock' ? 6 : 4} fill="#ffb627" />
          <circle cx={x} cy={mood === 'think' ? 19.5 : mood === 'sad' ? 22.5 : 21} r={mood === 'shock' ? 1.2 : 2} fill="#222" stroke="none" />
        </g>
      ))
    )}
    <Brows mood={mood} x={[17, 31]} y={13} />
    {mood === 'win' || mood === 'shock' ? (
      <path d="M21 26h6l-3 3zM22 31h4l-2 3z" fill="#f59a23" />
    ) : (
      <path d="M21 26h6l-3 5z" fill="#f59a23" />
    )}
    <path d="M17 44v2M21 44v2M27 44v2M31 44v2" fill="none" />
    <Extras mood={mood} tear={[12, 26]} />
  </Icon>
);

// Mistr Martin: král s plnovousem.
const king = (mood: Mood) => (
  <Icon>
    <circle cx="24" cy="24" r="12" fill="#f2c9a0" />
    <path d="M10 23c-2 14 6 23 14 23s16-9 14-23c-4 7-8 6-14 4-6 2-10 3-14-4z" fill="#b4b8bd" />
    {mood === 'neutral' ? <path d="M20 32q4 3 8 0" fill="none" /> : <Mouth mood={mood} y={32} w={5} />}
    {happyMood(mood) || mood === 'shock' ? (
      <Eyes mood={mood} x={[19, 29]} y={23} />
    ) : (
      // oči: bělmo, modrá duhovka, zornička a odlesk
      [19, 29].map((x) => (
        <g key={x} stroke="none">
          <ellipse cx={x} cy="23" rx="3" ry="2" fill="#fff" />
          <circle cx={x} cy="23.100" r="1.700" fill="#4a90d9" />
          <circle cx={x} cy="23.100" r="0.800" fill="#1d2b3a" />
          <circle cx={x + 0.6} cy="22.500" r="0.450" fill="#fff" />
          <path d={`M${x - 3} 22.600q3-2.600 6 0`} fill="none" stroke="#6b4a36" strokeWidth="0.900" />
          {mood === 'neutral' && (
            // šedé obočí
            <path d={`M${x - 3.200} 19.800q3.200-1.800 6.400 0`} fill="none" stroke="#8f949b" strokeWidth="1.400" />
          )}
        </g>
      ))
    )}
    <Brows mood={mood} x={[19, 29]} y={18.5} />
    <path d="M24 24v3.500q-1 1-2 .400" fill="none" stroke="#c08a63" strokeWidth="1.100" />
    <path d="M10 17L8 4l9 6 7-8 7 8 9-6-2 13z" fill="#ffcc33" />
    <circle cx="24" cy="12" r="2.500" fill="#d8453a" />
    <Extras mood={mood} tear={[15, 26]} />
  </Icon>
);

/** Pořadí odpovídá LEVELS v engine/stockfish.ts. */
export const levelFaces: ((mood: Mood) => JSX.Element)[] = [baby, goose, monkey, lion, robot, owl, king];
export const levelIcons: JSX.Element[] = levelFaces.map((face) => face('neutral'));
