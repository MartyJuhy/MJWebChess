import { describe, expect, it } from 'vitest';
import { LEVELS, Stockfish, type EngineWorker } from '../src/engine/stockfish';
import { capturedBy, movesFromPgn, randomMove, replay, result, status, undoCount } from '../src/game/rules';

describe('pravidla', () => {
  it('pozná mat', () => {
    const chess = replay(['f3', 'e5', 'g4', 'Qh4#']);
    expect(result(chess)).toBe('0-1');
    expect(status(chess)).toBe('mateB');
  });

  it('pozná trojí opakování', () => {
    const cycle = ['Nf3', 'Nf6', 'Ng1', 'Ng8'];
    expect(status(replay([...cycle, ...cycle]))).toBe('repetition');
  });

  it('načte PGN', () => {
    expect(movesFromPgn('1. e4 e5 2. Nf3 *')).toEqual(['e4', 'e5', 'Nf3']);
  });

  it('vybírá náhodný tah jen z legálních', () => {
    const chess = replay(['e4']);
    const legal = chess.moves({ verbose: true }).map((m) => m.lan);
    expect(randomMove(chess, () => 0)).toBe(legal[0]);
    expect(randomMove(chess, () => 0.999)).toBe(legal.at(-1));
  });

  it('vrací tahy tak, aby byl na tahu hráč', () => {
    expect(undoCount(2, 'w')).toBe(2);
    expect(undoCount(1, 'w')).toBe(1);
    expect(undoCount(1, 'b')).toBe(0);
    expect(undoCount(2, 'b')).toBe(1);
    expect(undoCount(3, 'b')).toBe(2);
  });
});

function fakeWorker() {
  const sent: string[] = [];
  const worker: EngineWorker = {
    postMessage: (m) => sent.push(m),
    onmessage: null,
    onerror: null,
    terminate: () => {},
  };
  const reply = (data: string) => worker.onmessage!({ data } as MessageEvent);
  return { worker, sent, reply };
}

describe('Stockfish klient', () => {
  it('vrátí tah enginu', async () => {
    const { worker, reply } = fakeWorker();
    const move = new Stockfish(worker).bestMove('fen', LEVELS[0]);
    reply('uciok');
    reply('readyok');
    reply('bestmove e2e4 ponder e7e5');
    expect(await move).toBe('e2e4');
  });

  it('zahodí zastaralý výsledek a spustí novější hledání', async () => {
    const { worker, sent, reply } = fakeWorker();
    const engine = new Stockfish(worker);
    reply('uciok');
    reply('readyok');
    const first = engine.bestMove('a', LEVELS[0]);
    const second = engine.bestMove('b', LEVELS[0]);
    expect(sent).toContain('stop');
    expect(sent).not.toContain('position fen b');
    reply('bestmove a2a3');
    expect(await first).toBeNull();
    expect(sent).toContain('position fen b');
    reply('bestmove b2b3');
    expect(await second).toBe('b2b3');
  });
});

describe('sebrané figury', () => {
  it('přiřadí je tomu, kdo bral, v pořadí braní', () => {
    const chess = replay(['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qxg2', 'Bxg2']);
    expect(capturedBy(chess)).toEqual({ w: ['p', 'q'], b: ['p', 'p'] });
  });

  it('počítá i braní mimochodem', () => {
    const chess = replay(['e4', 'a6', 'e5', 'd5', 'exd6']);
    expect(capturedBy(chess)).toEqual({ w: ['p'], b: [] });
  });
});
