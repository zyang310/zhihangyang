// The piano's sound. Nothing is downloaded for it: the notes are worked out one by one while the visitor looks at the
// piano, a few milliseconds each, and kept until they step away.

const RATE = 24_000;
/** What can still be heard of a note once its key is let go, in seconds. Longer than on a real piano, so that a quick click still sings. */
const LINGER = 0.45;

const pitchOf = (note: number) => 440 * 2 ** ((note - 69) / 12);

/** The sound of one string being struck: its overtones, each fading at its own speed, and the knock of the hammer. */
export function string(note: number, rate = RATE): Float32Array {
  const pitch = pitchOf(note);
  // 0 for the lowest key, 1 for the highest
  const high = Math.min(1, Math.max(0, (note - 36) / 48));
  const seconds = 4.2 - 2 * high;
  const out = new Float32Array(Math.floor(rate * seconds));
  // A stiff string's overtones are a little sharp, more so for short ones
  const stiff = 0.00012 * 2 ** ((note - 48) / 14);
  for (let n = 1; n <= 28; n++) {
    const f = n * pitch * Math.sqrt((1 + stiff * n * n) / (1 + stiff));
    if (f > rate * 0.42) break;
    // The hammer hits an eighth of the way along, so every eighth overtone is missing. High ones are quieter.
    const loud = (Math.abs(Math.sin((n * Math.PI) / 8)) * Math.exp(-n * (0.16 + 0.3 * high))) / n ** 0.55;
    const fade = (0.55 + 1.5 * high) * (1 + 0.32 * (n - 1));
    // Two strings for each note, not quite in tune with each other
    for (const [detune, share, slow] of [[-0.00018, 0.6, 1.9], [0.0002, 0.4, 0.55]]) {
      const w = (2 * Math.PI * f * (1 + detune)) / rate;
      const turn = 2 * Math.cos(w);
      const drop = Math.exp((-fade * slow) / rate);
      // Until it's too quiet to hear
      const last = Math.min(out.length, Math.ceil((Math.log(0.0002 / (loud * share + 1e-9)) / (-fade * slow)) * rate));
      let a = 0;
      let b = Math.sin(w);
      let level = loud * share;
      for (let i = 0; i < last; i++) {
        out[i] += a * level;
        const next = turn * b - a;
        a = b;
        b = next;
        level *= drop;
      }
    }
  }
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  let knock = 0;
  const [rise, end] = [rate * 0.003, rate * 0.25];
  for (let i = 0; i < out.length; i++) {
    out[i] /= peak;
    if (i < rate * 0.05) {
      knock += (Math.random() * 2 - 1 - knock) * 0.16;
      out[i] += knock * 0.14 * Math.exp(-i / (rate * 0.009));
    }
    out[i] *= Math.min(1, i / rise, (out.length - i) / end);
  }
  return out;
}

/** A piano to play on. Close it when the visitor leaves, and everything it took is given back. */
export class Sound {
  private ctx?: AudioContext;
  private out?: AudioNode;
  private closed = false;
  private notes = new Map<number, AudioBuffer>();

  /** Browsers only allow sound once the visitor has clicked something, so call this from a click too. */
  wake() {
    if (!this.ctx) {
      this.ctx = new AudioContext({ latencyHint: 'interactive' });
      // Keeps a handful of notes at once from crackling
      const squeeze = new DynamicsCompressorNode(this.ctx, { threshold: -16, ratio: 5, attack: 0.004, release: 0.2 });
      squeeze.connect(this.ctx.destination);
      this.out = squeeze;
    }
    if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  /** The note, worked out now if it wasn't already. */
  private ready(note: number) {
    let sound = this.notes.get(note);
    if (!sound) {
      const wave = string(note);
      sound = new AudioBuffer({ length: wave.length, sampleRate: RATE });
      sound.getChannelData(0).set(wave);
      this.notes.set(note, sound);
    }
    return sound;
  }

  /** Works the notes out in this order whenever the page has nothing else to do. */
  warmUp(notes: number[]) {
    // Safari doesn't say when it's idle
    const soon = window.requestIdleCallback ?? ((next: () => void) => window.setTimeout(next, 30));
    const next = () => {
      if (this.closed || !notes.length) return;
      this.ready(notes[0]);
      notes = notes.slice(1);
      soon(next);
    };
    soon(next);
  }

  /** Strikes a key, and hands back what to call when it's let go. */
  strike(note: number): () => void {
    const ctx = this.wake();
    const level = new GainNode(ctx, { gain: 0.42 });
    const source = new AudioBufferSourceNode(ctx, { buffer: this.ready(note) });
    source.connect(level).connect(this.out!);
    source.start();
    return () => {
      const now = ctx.currentTime + 0.08;
      level.gain.setTargetAtTime(0, now, LINGER);
      source.stop(now + LINGER * 7);
    };
  }

  close() {
    this.closed = true;
    void this.ctx?.close().catch(() => {});
    this.ctx = this.out = undefined;
    this.notes.clear();
  }
}
