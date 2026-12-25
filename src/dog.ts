export interface Breed {
  name: string;
  /** Weight at its skinniest, and what each food point adds (kg). */
  startKg: number;
  kgPerPoint: number;
  /** Food points needed to pop. */
  capacity: number;
  coat: string;
  shade: string;
  belly: string;
}

export const BREEDS: Breed[] = [
  { name: "Chihuahua", startKg: 1.2, kgPerPoint: 0.4, capacity: 20, coat: "#d99a5b", shade: "#bd7c40", belly: "#f7dfbd" },
];

export interface Pose {
  fat: number; // 0 skinny .. 1 full
  puff: number; // extra balloon inflation before the pop
  mouth: number; // 0 closed .. 1 open
  lookX: number; // -1 .. 1
  lookY: number;
  blink: boolean;
  chewing: boolean;
  time: number;
}

const INK = "#3a2430";
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Local space: x grows right, the ground is y = 0, up is negative. */
export function shape(fat: number, puff: number) {
  const k = fat + puff * 0.4;
  const rx = lerp(56, 118, k);
  const ry = lerp(21, 100, k);
  const leg = lerp(68, 24, Math.min(k, 1));
  const by = -(leg + ry * 0.85);
  const r = 47 + 8 * k;
  const hx = rx * 0.72 + 20;
  const hy = by - ry * 0.62 - lerp(46, 26, k);
  return { rx, ry, leg, by, r, hx, hy, mouthX: hx + r * 0.75, mouthY: hy + r * 0.45 };
}

export function drawDog(c: CanvasRenderingContext2D, b: Breed, p: Pose) {
  const s = shape(p.fat, p.puff);
  const { rx, ry, by, r, hx, hy } = s;
  const oval = (x: number, y: number, a: number, d: number, fill: string, rot = 0) => {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, a, d, rot, 0, Math.PI * 2);
    c.fill();
  };
  c.lineCap = c.lineJoin = "round";

  // Tail
  const wag = Math.sin(p.time * (p.mouth > 0.3 || p.chewing ? 22 : 9)) * 13;
  c.strokeStyle = b.coat;
  c.lineWidth = 9 + p.fat * 7;
  c.beginPath();
  c.moveTo(-rx * 0.85, by - ry * 0.2);
  c.quadraticCurveTo(-rx - 26, by - ry * 0.2, -rx - 24 + wag, by - ry * 0.2 - 48);
  c.stroke();

  // Legs: far pair darker
  const legW = 9 + p.fat * 13;
  const leg = (x: number, color: string) => {
    c.strokeStyle = color;
    c.lineWidth = legW;
    c.beginPath();
    c.moveTo(x, by);
    c.lineTo(x, -legW / 2);
    c.stroke();
    oval(x + 4, -legW * 0.36, legW * 0.72, legW * 0.36, color);
  };
  leg(-rx * 0.45, b.shade);
  leg(rx * 0.72, b.shade);
  leg(-rx * 0.7, b.coat);
  leg(rx * 0.48, b.coat);

  // Neck
  c.strokeStyle = b.coat;
  c.lineWidth = 26 + p.fat * 30;
  c.beginPath();
  c.moveTo(rx * 0.6, by - ry * 0.1);
  c.lineTo(hx - 6, hy + 10);
  c.stroke();

  // Body with a pale belly
  oval(0, by, rx, ry, b.coat);
  c.save();
  c.beginPath();
  c.ellipse(0, by, rx, ry, 0, 0, Math.PI * 2);
  c.clip();
  oval(rx * 0.12, by + ry * 0.72, rx * 0.85, ry * 0.75, b.belly);
  c.restore();

  // Ribs show while skinny
  const ribs = Math.max(0, 1 - p.fat * 3.5);
  if (ribs > 0) {
    c.globalAlpha = ribs;
    c.strokeStyle = b.shade;
    c.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const x = 28 - i * 14;
      c.beginPath();
      c.moveTo(x, by - 12);
      c.quadraticCurveTo(x - 7, by, x - 1, by + 11);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  // Belly button once it is properly round
  if (p.fat > 0.6) {
    c.strokeStyle = b.shade;
    c.lineWidth = 4;
    c.beginPath();
    c.arc(rx * 0.1, by + ry * 0.5, 6, 0.3, Math.PI - 0.3);
    c.stroke();
  }

  // Head
  c.save();
  c.translate(hx, hy + (p.chewing ? Math.sin(p.time * 44) * 3 : 0));
  const ear = (x: number, lean: number, coat: string, inner: string) => {
    c.save();
    c.translate(x, -r * 0.5);
    c.rotate(lean + Math.sin(p.time * 3 + x) * 0.03);
    for (const [k, fill] of [[1, coat], [0.62, inner]] as const) {
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(-r * 0.42 * k, 0);
      c.quadraticCurveTo(-r * 0.5 * k, -r * 0.8 * k, 0, -r * 1.35 * k);
      c.quadraticCurveTo(r * 0.5 * k, -r * 0.8 * k, r * 0.42 * k, 0);
      c.fill();
    }
    c.restore();
  };
  ear(r * 0.42, 0.42, b.shade, "#d98b87");
  ear(-r * 0.5, -0.5, b.coat, "#f0aaa2");

  // Lower jaw, tongue, then the skull over the top
  const open = p.mouth * r * 0.42;
  oval(r * 0.66, r * 0.48 + open, r * 0.36, r * 0.2, b.shade);
  if (open > 2) {
    oval(r * 0.68, r * 0.42 + open * 0.55, r * 0.34, r * 0.1 + open * 0.55, "#6b2436");
    oval(r * 0.66, r * 0.46 + open * 0.85, r * 0.22, r * 0.08 + open * 0.2, "#f27d8d");
  }
  oval(0, 0, r, r * 0.93, b.coat);
  const cheek = p.fat * 0.22 + p.puff * 0.35 + (p.chewing ? 0.12 : 0);
  oval(r * 0.1, r * 0.42, r * (0.62 + cheek), r * (0.42 + cheek), b.coat);
  oval(r * 0.74, r * 0.3, r * 0.48, r * 0.27, b.belly);
  oval(r * 1.08, r * 0.16, r * 0.15, r * 0.11, INK);

  // Eyes bulge as it fills up
  const er = r * 0.25 * (1 + p.fat * 0.3 + p.puff * 0.5);
  for (const [x, y] of [[-r * 0.08, -r * 0.14], [r * 0.52, -r * 0.18]] as const) {
    if (p.blink) {
      c.strokeStyle = INK;
      c.lineWidth = 4;
      c.beginPath();
      c.arc(x, y - 4, er * 0.7, 0.35, Math.PI - 0.35);
      c.stroke();
      continue;
    }
    oval(x, y, er, er * 1.06, "#fff");
    const pr = er * (0.74 - p.puff * 0.45);
    const px = x + p.lookX * (er - pr);
    const py = y + p.lookY * (er - pr);
    oval(px, py, pr, pr, INK);
    oval(px - pr * 0.3, py - pr * 0.35, pr * 0.3, pr * 0.3, "#fff");
  }
  c.restore();
}
