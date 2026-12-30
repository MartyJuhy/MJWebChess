import { describe, expect, it } from 'vitest';
import { moodFor } from '../src/game/mood';

const mood = (moves: string, player: 'w' | 'b' = 'w') => moodFor(moves ? moves.split(' ') : [], player);

describe('nálada soupeře', () => {
  it('na začátku a po obyčejném tahu má původní podobu', () => {
    expect(mood('')).toBe('neutral');
    expect(mood('e4 e5')).toBe('neutral');
  });

  it('usměje se, když sebere figuru, a dalším tahem se vrátí', () => {
    const moves = 'e4 e5 Qg4 Nf6 a3 Nxg4';
    expect(mood(moves)).toBe('happy');
    expect(mood(`${moves} a4`)).toBe('neutral');
  });

  it('usměje se, když bere dvakrát po sobě, i kdyby to byli pěšci', () => {
    expect(mood('e4 d5 a3 dxe4')).toBe('neutral');
    expect(mood('e4 d5 a3 dxe4 d3 exd3')).toBe('happy');
  });

  it('posmutní po ztrátě figury a vydrží to i přes svou odpověď', () => {
    expect(mood('e4 e5 Nf3 Qg5 Nxg5')).toBe('sad');
    expect(mood('e4 e5 Nf3 Qg5 Nxg5 a6')).toBe('sad');
    expect(mood('e4 e5 Nf3 Qg5 Nxg5 a6 a3')).toBe('neutral');
  });

  it('zamračí se po ztrátě pěšce', () => {
    expect(mood('e4 d5 exd5')).toBe('angry');
  });

  it('obyčejná výměna ho nerozhodí', () => {
    expect(mood('e4 d5 exd5 Qxd5')).toBe('neutral');
  });

  it('zamyslí se, když dostane šach', () => {
    expect(mood('e4 f6 Qh5+')).toBe('think');
  });

  it('po matu se raduje, nebo vykulí oči', () => {
    expect(mood('f3 e5 g4 Qh4#', 'w')).toBe('win');
    expect(mood('f3 e5 g4 Qh4#', 'b')).toBe('shock');
  });
});
