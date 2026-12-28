// Klepnutí figurky o desku, generované přes Web Audio, takže není potřeba zvukový soubor.
let context: AudioContext | null = null;

export function playMoveSound() {
  try {
    context ??= new AudioContext();
    void context.resume();
    const start = context.currentTime;
    const length = Math.floor(context.sampleRate * 0.08);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const samples = buffer.getChannelData(0);
    // krátký šum, který rychle dozní
    for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length / 8));
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900;
    const gain = context.createGain();
    gain.gain.value = 1.2;
    source.connect(filter).connect(gain).connect(context.destination);
    source.start(start);
  } catch {
    // prohlížeč bez zvuku: hra pokračuje potichu
  }
}
