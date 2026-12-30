/** Minimální rozhraní Workeru, aby šel engine testovat bez prohlížeče. */
export interface EngineWorker {
  postMessage(message: string): void;
  onmessage: ((event: MessageEvent) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  terminate(): void;
}

export interface Level {
  skill: number; // UCI "Skill Level" 0-20
  moveTime: number; // ms
  depth?: number; // strop hloubky hledání v půltazích
  randomness: number; // pravděpodobnost náhodného tahu místo tahu enginu (0-1)
}

export const LEVELS: Level[] = [
  { skill: 0, moveTime: 100, depth: 1, randomness: 0.6 },
  { skill: 2, moveTime: 200, depth: 4, randomness: 0.2 },
  { skill: 3, moveTime: 200, depth: 4, randomness: 0.12 },
  { skill: 4, moveTime: 250, depth: 4, randomness: 0.08 },
  { skill: 4, moveTime: 300, depth: 4, randomness: 0.05 },
  { skill: 7, moveTime: 500, depth: 6, randomness: 0 },
  { skill: 20, moveTime: 1500, randomness: 0 },
];

interface Search {
  fen: string;
  level: Level;
  resolve: (uci: string | null) => void;
  reject: (error: Error) => void;
}

/**
 * UCI klient. Vždy běží nejvýše jedno hledání; novější požadavek ukončí to
 * starší (jeho promise vrátí null) a spustí se až po jeho "bestmove".
 */
export class Stockfish {
  private current: Search | null = null;
  private queued: Search | null = null;
  private ready = false;
  private failed: Error | null = null;

  constructor(private worker: EngineWorker) {
    worker.onmessage = (e) => this.onLine(String(e.data));
    worker.onerror = () => this.fail(new Error('Stockfish worker failed'));
    worker.postMessage('uci');
  }

  bestMove(fen: string, level: Level): Promise<string | null> {
    if (this.failed) return Promise.reject(this.failed);
    return new Promise((resolve, reject) => {
      this.queued?.resolve(null);
      this.queued = { fen, level, resolve, reject };
      if (this.current) this.worker.postMessage('stop');
      else this.startNext();
    });
  }

  /** Zahodí rozpracované hledání. */
  cancel(): void {
    this.queued?.resolve(null);
    this.queued = null;
    if (this.current) {
      this.current.resolve(null);
      this.worker.postMessage('stop');
    }
  }

  dispose(): void {
    this.cancel();
    this.worker.terminate();
  }

  private startNext(): void {
    if (!this.ready || this.current || !this.queued) return;
    const search = (this.current = this.queued);
    this.queued = null;
    this.worker.postMessage(`setoption name Skill Level value ${search.level.skill}`);
    this.worker.postMessage(`position fen ${search.fen}`);
    const { moveTime, depth } = search.level;
    this.worker.postMessage(`go movetime ${moveTime}${depth ? ` depth ${depth}` : ''}`);
  }

  private onLine(line: string): void {
    if (line === 'uciok') {
      this.worker.postMessage('isready');
    } else if (line === 'readyok') {
      this.ready = true;
      this.startNext();
    } else if (line.startsWith('bestmove')) {
      const move = line.split(' ')[1];
      // Pokud už čeká novější požadavek, je tento výsledek zastaralý.
      this.current?.resolve(this.queued || move === '(none)' ? null : move);
      this.current = null;
      this.startNext();
    }
  }

  private fail(error: Error): void {
    this.failed = error;
    this.current?.reject(error);
    this.queued?.reject(error);
    this.current = this.queued = null;
  }
}

export function createStockfish(): Stockfish {
  return new Stockfish(new Worker(`${import.meta.env.BASE_URL}engine/stockfish.js`));
}
