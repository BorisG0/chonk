// Every sound is synthesised, so there are no audio files to load.
let ctx: AudioContext | null = null;
let master: GainNode;
let muted = false;

export function unlockAudio() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
  }
  void ctx.resume();
}

export function setMuted(m: boolean) {
  muted = m;
  if (ctx) master.gain.value = m ? 0 : 0.5;
}

/** A tone that slides through the given pitches. */
function tone(type: OscillatorType, pitches: number[], dur: number, vol: number, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(pitches[0]!, t);
  pitches.slice(1).forEach((p, i) =>
    o.frequency.exponentialRampToValueAtTime(p, t + (dur * (i + 1)) / (pitches.length - 1)));
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur: number, freq: number, vol: number, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const s = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  s.buffer = buf;
  f.type = "bandpass";
  f.frequency.value = freq;
  f.Q.value = 0.8;
  g.gain.value = vol;
  s.connect(f).connect(g).connect(master);
  s.start(t);
}

export const sfx = {
  pick: () => tone("sine", [420, 640], 0.08, 0.2),
  /** Chomps get deeper as the dog gets fatter. */
  chomp(fat: number) {
    const p = 1 - fat * 0.45;
    for (let i = 0; i < 3; i++) noise(0.09, (1500 - i * 200) * p, 1.6, i * 0.14);
    tone("sine", [320 * p, 130 * p, 260 * p], 0.2, 0.5, 0.46);
  },
  slurp() {
    for (let i = 0; i < 5; i++) noise(0.1, 700 + i * 330, 1.5, i * 0.065);
    tone("sine", [240, 620], 0.34, 0.14);
    tone("sine", [300, 130, 240], 0.18, 0.5, 0.42);
  },
  /** Two barks, deeper for bigger dogs. Pugs snort instead. */
  yip(pitch: number, snorts = false) {
    if (snorts) {
      for (let i = 0; i < 3; i++) {
        noise(0.13, 380 + i * 60, 2.2, i * 0.17);
        tone("sawtooth", [95, 70, 110], 0.12, 0.2, i * 0.17);
      }
      return;
    }
    const slow = 1 / Math.sqrt(pitch);
    tone("sawtooth", [620 * pitch, 1150 * pitch, 700 * pitch], 0.11 * slow, 0.16);
    tone("sawtooth", [680 * pitch, 1250 * pitch, 720 * pitch], 0.12 * slow, 0.16, 0.17 * slow);
  },
  land: () => tone("sine", [190, 70], 0.16, 0.6),
  inflate: () => tone("triangle", [140, 260, 900], 1.05, 0.4),
  pop() {
    noise(0.28, 900, 3);
    tone("sine", [420, 45], 0.25, 0.9);
    [523, 659, 784, 1047].forEach((n, i) => tone("triangle", [n, n], 0.22, 0.3, 0.16 + i * 0.08));
  },
};
