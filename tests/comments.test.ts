import { describe, expect, it } from 'vitest';
import { remarkFor } from '../src/game/comments';
import { remarkText } from '../src/game/phrases';

const kind = (moves: string[], player: 'w' | 'b' = 'w') => remarkFor(moves, player, () => 0)?.kind ?? null;

describe('hlášky soupeře', () => {
  it('po obyčejném tahu mlčí', () => {
    expect(kind(['e4'])).toBeNull();
    expect(kind(['e4', 'e5'])).toBeNull();
  });

  it('upozorní na nehlídanou figuru se správným pádem', () => {
    const remark = remarkFor(['e4', 'e5', 'Qh5', 'Nc6', 'Qxe5+', 'Nxe5'], 'w', () => 0)!;
    expect(remark).toMatchObject({ kind: 'lostPiece', piece: 'q' });
    expect(remarkText(remark, 'cs')).toBe('Tu dámu sis nehlídal.');
    expect(remarkText(remark, 'en')).toContain('queen');
  });

  it('pojmenuje vždy tu figuru, o kterou hráč přišel', () => {
    const text = (piece: 'p' | 'n' | 'b' | 'r' | 'q', seed = 0) => remarkText({ kind: 'lostPiece', piece, seed }, 'cs');
    expect(text('p')).toBe('Toho pěšce sis nehlídal.');
    expect(text('n')).toBe('Toho koně sis nehlídal.');
    expect(text('b')).toBe('Toho střelce sis nehlídal.');
    expect(text('r')).toBe('Tu věž sis nehlídal.');
    expect(text('q')).toBe('Tu dámu sis nehlídal.');
    expect(text('n', 3)).toBe('Iááááh! A kůň je pryč.');
    expect(text('q', 3)).not.toContain('kůň');
  });

  it('pozná ztrátu dámy, i když ji hráč může oplatit', () => {
    // 4...Jxg4 bere dámu za jezdce a bílý může jezdce vzít zpět
    const moves = ['e4', 'Nf6', 'Qg4', 'Nxg4'];
    expect(remarkFor(moves, 'w', () => 0)).toMatchObject({ kind: 'lostPiece', piece: 'q' });
  });

  it('obyčejnou výměnu nekomentuje', () => {
    expect(kind(['e4', 'd5', 'exd5', 'Qxd5'])).toBeNull();
  });

  it('diví se, když přijde o figuru', () => {
    expect(kind(['e4', 'e5', 'Nf3', 'Qg5', 'Nxg5'])).toBe('surprised');
  });

  it('ohlásí garde, jen když počítač nově napadne dámu', () => {
    const garde = (moves: string[]) => remarkFor(moves, 'w', () => 0, true)?.kind ?? null;
    const attack = ['e4', 'e5', 'Qg4', 'Nf6'];
    expect(garde(attack)).toBe('garde');
    expect(kind(attack)).toBeNull();
    // dáma zůstala napadená, podruhé se nehlásí
    expect(garde([...attack, 'a3', 'a6'])).toBeNull();
    // hráč napadne dámu počítače
    expect(garde(['e4', 'd5', 'exd5', 'Qxd5', 'Nc3'])).toBeNull();
  });

  it('pozná konec partie z pohledu obou stran', () => {
    const mate = ['f3', 'e5', 'g4', 'Qh4#'];
    expect(kind(mate, 'w')).toBe('won');
    expect(kind(mate, 'b')).toBe('lost');
  });
});
