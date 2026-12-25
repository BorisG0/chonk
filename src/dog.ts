type Range = [skinny: number, fat: number];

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
  /** How big the whole dog is drawn. */
  size: number;
  /** Body half width, half height and leg length. */
  rx: Range;
  ry: Range;
  leg: Range;
  /** Head radius, how far it sits above the body, and how far forward along it (0-1). */
  head: Range;
  lift: Range;
  headAt: number;
  /** Snout half length and half height, in head radii. */
  snout: Range;
  snoutH: number;
  snoutColor?: string;
  ears: "tall" | "pointy" | "flop" | "fold";
  earColor?: string;
  tail: "whip" | "curl" | "plume" | "none";
  /** Pitch of its bark. */
  voice: number;
  snorts?: boolean;
  trembles?: boolean;
  tongueOut?: boolean;
  wrinkles?: boolean;
  spots?: boolean;
  /** White or cream face, for the corgi and doge. */
  face?: "blaze" | "cheeks";
  bigButt?: boolean;
  fluffy?: boolean;
  /** Glances sideways and thinks out loud. */
  doge?: boolean;
}

export const BREEDS: Breed[] = [
  {
    name: "Chihuahua", startKg: 1.2, kgPerPoint: 0.4, capacity: 20, size: 0.9, voice: 1,
    coat: "#d99a5b", shade: "#bd7c40", belly: "#f7dfbd",
    rx: [56, 118], ry: [21, 100], leg: [68, 24], head: [47, 55], lift: [46, 26], headAt: 0.72,
    snout: [0.48, 0.48], snoutH: 0.27, ears: "tall", tail: "whip", trembles: true,
  },
  {
    name: "Wiener dog", startKg: 4, kgPerPoint: 0.8, capacity: 20, size: 0.92, voice: 0.85,
    coat: "#96532f", shade: "#743c1f", belly: "#d08a52",
    rx: [72, 196], ry: [19, 62], leg: [32, 3], head: [38, 43], lift: [38, 30], headAt: 0.88,
    snout: [0.68, 0.68], snoutH: 0.25, ears: "flop", earColor: "#6a351b", tail: "whip",
  },
  {
    name: "Pug", startKg: 5, kgPerPoint: 1, capacity: 21, size: 0.97, voice: 0.7,
    coat: "#e6c594", shade: "#cda771", belly: "#f6e3c2",
    rx: [54, 124], ry: [24, 122], leg: [46, 10], head: [52, 60], lift: [36, 2], headAt: 0.6,
    snout: [0.36, 0.36], snoutH: 0.36, snoutColor: "#55423f", ears: "fold", earColor: "#4a3937", tail: "curl",
    snorts: true, tongueOut: true, wrinkles: true,
  },
  {
    name: "Corgi", startKg: 9, kgPerPoint: 1.3, capacity: 22, size: 1, voice: 0.9,
    coat: "#e2914a", shade: "#c67632", belly: "#fff6e6",
    rx: [70, 142], ry: [24, 90], leg: [28, 0], head: [46, 52], lift: [44, 28], headAt: 0.78,
    snout: [0.52, 0.52], snoutH: 0.26, ears: "tall", tail: "none", face: "blaze", bigButt: true,
  },
  {
    name: "Doge", startKg: 7, kgPerPoint: 1.6, capacity: 23, size: 1.02, voice: 0.8,
    coat: "#dfa757", shade: "#c1893c", belly: "#fdf0d8",
    rx: [60, 126], ry: [25, 106], leg: [66, 22], head: [50, 60], lift: [44, 20], headAt: 0.7,
    snout: [0.44, 0.44], snoutH: 0.27, ears: "pointy", tail: "curl", face: "cheeks", doge: true,
  },
  {
    name: "Dalmatian", startKg: 15, kgPerPoint: 2.2, capacity: 24, size: 1.05, voice: 0.62,
    coat: "#fbf8f2", shade: "#dcd5cb", belly: "#fffdf8",
    rx: [66, 132], ry: [24, 102], leg: [84, 26], head: [42, 50], lift: [54, 32], headAt: 0.74,
    snout: [0.6, 0.6], snoutH: 0.28, ears: "flop", earColor: "#33292e", tail: "whip", spots: true,
  },
  {
    name: "Borzoi", startKg: 25, kgPerPoint: 2.8, capacity: 25, size: 1.05, voice: 0.7,
    coat: "#f3e6d2", shade: "#d8c3a4", belly: "#fffaf0",
    rx: [66, 116], ry: [21, 92], leg: [100, 34], head: [33, 38], lift: [62, 40], headAt: 0.72,
    snout: [0.95, 2.6], snoutH: 0.27, ears: "fold", earColor: "#c99a63", tail: "plume",
  },
  {
    name: "Tibetan mastiff", startKg: 45, kgPerPoint: 5, capacity: 28, size: 1.12, voice: 0.4,
    coat: "#5a3b31", shade: "#432a23", belly: "#c0803f",
    rx: [72, 158], ry: [30, 122], leg: [68, 18], head: [48, 60], lift: [44, 12], headAt: 0.66,
    snout: [0.48, 0.48], snoutH: 0.33, ears: "flop", tail: "plume", fluffy: true,
  },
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
const EAR_TOP = { tall: 1.85, pointy: 1.42, flop: 1, fold: 1.05 };
const TAIL_ROOM = { whip: 40, curl: 26, plume: 58, none: 22 };
const SPOTS = [
  [-0.72, -0.25, 0.13], [-0.45, 0.3, 0.1], [-0.35, -0.62, 0.12], [-0.12, -0.12, 0.15], [0.4, 0.68, 0.1],
  [0.18, -0.68, 0.1], [0.38, -0.05, 0.12], [0.62, 0.38, 0.11], [0.66, -0.42, 0.09], [-0.68, 0.5, 0.08],
] as const;
const lerp = ([a, b]: Range, t: number) => a + (b - a) * t;

/** Local space: x grows right, the ground is y = 0, up is negative. */
export function shape(b: Breed, fat: number, puff: number) {
  const k = fat + puff * 0.4;
  const rx = lerp(b.rx, k);
  const ry = lerp(b.ry, k);
  const leg = Math.max(0, lerp(b.leg, Math.min(k, 1)));
  const by = -(leg + ry * (leg < 8 ? 0.97 : 0.85));
  const r = lerp(b.head, k);
  const hx = rx * b.headAt + 20;
  const hy = by - ry * 0.62 - lerp(b.lift, k);
  const snout = lerp(b.snout, Math.min(k, 1.15)); // half length
  const mane = b.fluffy ? 1.5 : 0;
  return {
    rx, ry, leg, by, r, hx, hy, snout,
    mouthX: hx + r * (0.26 + snout),
    mouthY: hy + r * 0.45,
    left: -rx - TAIL_ROOM[b.tail] - (b.bigButt ? ry * 0.1 : 0),
    right: Math.max(rx, hx + r * Math.max(1, 0.26 + snout * 2, mane)),
    top: Math.min(by - ry, hy - r * Math.max(EAR_TOP[b.ears], mane)),
  };
}

export function drawDog(c: CanvasRenderingContext2D, b: Breed, p: Pose) {
  const s = shape(b, p.fat, p.puff);
  const { rx, ry, by, r, hx, hy } = s;
  const oval = (x: number, y: number, a: number, d: number, fill: string, rot = 0) => {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, a, d, rot, 0, Math.PI * 2);
    c.fill();
  };
  /** A line through the points, curving when there are three. */
  const line = (width: number, color: string, ...pts: [number, number][]) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(...pts[0]!);
    if (pts.length === 3) c.quadraticCurveTo(...pts[1]!, ...pts[2]!);
    else c.lineTo(...pts[1]!);
    c.stroke();
  };
  /** An oval with a scalloped, furry edge. */
  const fluff = (x: number, y: number, a: number, d: number, tuft: number, fill: string) => {
    oval(x, y, a, d, fill);
    const n = 18;
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      oval(x + Math.cos(t) * a * 0.95, y + Math.sin(t) * d * 0.95, tuft + Math.sin(p.time * 4 + i * 2), tuft, fill);
    }
  };
  c.lineCap = c.lineJoin = "round";

  // Tail
  const wag = Math.sin(p.time * (p.mouth > 0.3 || p.chewing ? 22 : 9)) * 13;
  if (b.tail === "whip") {
    line(9 + p.fat * 7, b.coat, [-rx * 0.85, by - ry * 0.2], [-rx - 26, by - ry * 0.2], [-rx - 24 + wag, by - ry * 0.2 - 48]);
  } else if (b.tail === "curl") {
    c.strokeStyle = b.coat;
    c.lineWidth = 15 + p.fat * 7;
    c.beginPath();
    c.arc(-rx * 0.82, by - ry * 0.55 - 20, 17, 1.6, 6.6 + wag * 0.03);
    c.stroke();
  } else if (b.tail === "plume") {
    const color = b.fluffy ? b.coat : b.shade;
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      oval(-rx * 0.88 - t * 42, by - ry * 0.25 - Math.sin(t * 2.4) * 34 + wag * t, 12 + Math.sin(t * 3) * 10, 12 + Math.sin(t * 3) * 10, color);
    }
  }

  // Legs: far pair darker
  const legW = 9 + p.fat * 13 + (b.fluffy ? 7 : 0);
  const leg = (x: number, color: string) => {
    line(legW, color, [x, by], [x, -legW / 2]);
    oval(x + 4, -legW * 0.36, legW * 0.72, legW * 0.36, b.face === "blaze" ? b.belly : color);
  };
  leg(-rx * 0.45, b.shade);
  leg(rx * 0.72, b.shade);
  leg(-rx * 0.7, b.coat);
  leg(rx * 0.48, b.coat);

  // Neck
  line((b.ears === "fold" && b.snout[1] > 1 ? 20 : 26) + p.fat * 30, b.coat, [rx * (b.headAt - 0.12), by - ry * 0.1], [hx - 6, hy + 10]);

  // Body with a pale belly
  if (b.fluffy) fluff(0, by, rx, ry, 13 + p.fat * 13, b.coat);
  else oval(0, by, rx, ry, b.coat);
  c.save();
  c.beginPath();
  c.ellipse(0, by, rx, ry, 0, 0, Math.PI * 2);
  c.clip();
  oval(rx * 0.12, by + ry * 0.72, rx * 0.85, ry * (b.fluffy ? 0.5 : 0.75), b.belly);
  if (b.face) oval(rx * 0.95, by + ry * 0.1, rx * 0.38, ry * 0.95, b.belly); // chest
  if (b.spots) for (const [x, y, z] of SPOTS) oval(x * rx, by + y * ry, z * rx, z * ry * 1.25 + 2, "#33292e", x);
  c.restore();
  if (b.bigButt) {
    const q = ry * (0.62 + p.fat * 0.22);
    oval(-rx * 0.72, by + ry * 0.12, q, q, b.coat);
    oval(-rx * 0.72 - q * 0.42, by + ry * 0.2, q * 0.5, q * 0.68, b.belly, 0.15);
    oval(-rx * 0.72 - q * 0.3, by - q * 0.72, q * 0.24, q * 0.2, b.coat, -0.4);
  }

  // Ribs show while skinny
  const ribs = b.fluffy ? 0 : Math.max(0, 1 - p.fat * 3.5);
  if (ribs > 0) {
    c.globalAlpha = ribs;
    for (let i = 0; i < 4; i++) {
      const x = 28 - i * 14;
      line(3, b.shade, [x, by - 12], [x - 7, by], [x - 1, by + 11]);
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
  if (b.fluffy) fluff(-r * 0.1, r * 0.12, r * 1.15, r * 1.12, r * 0.24, b.shade);

  else {
    // Shadow behind the head, so it stands out from a round body of the same colour
    c.globalAlpha = p.fat * 0.75;
    oval(-r * 0.1, r * 0.16, r * (1.04 + p.puff * 0.1), r * (0.98 + p.puff * 0.1), b.shade);
    c.globalAlpha = 1;
  }

  const upright = (x: number, lean: number, h: number, coat: string, inner: string) => {
    c.save();
    c.translate(x, -r * 0.5);
    c.rotate(lean + Math.sin(p.time * 3 + x) * 0.03);
    for (const [k, fill] of [[1, coat], [0.62, inner]] as const) {
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(-r * 0.42 * k, 0);
      c.quadraticCurveTo(-r * 0.5 * k, -r * 0.6 * h * k, 0, -r * h * k);
      c.quadraticCurveTo(r * 0.5 * k, -r * 0.6 * h * k, r * 0.42 * k, 0);
      c.fill();
    }
    c.restore();
  };
  if (b.ears === "tall" || b.ears === "pointy") {
    const h = b.ears === "tall" ? 1.35 : 0.92;
    upright(r * 0.42, 0.42, h, b.shade, "#d98b87");
    upright(-r * 0.5, -0.5, h, b.coat, "#f0aaa2");
  }

  // Lower jaw, tongue, then the skull over the top
  const sn = s.snout;
  const mid = r * (0.26 + sn);
  const open = p.mouth * r * (sn > 0.9 ? 0.55 : 0.42);
  const jaw = b.snoutColor ?? b.shade;
  oval(mid - r * 0.08, r * 0.48 + open, r * sn * 0.75, r * (sn > 0.9 ? 0.14 : 0.2), jaw);
  if (open > 2) {
    oval(mid - r * 0.06, r * 0.42 + open * 0.55, r * sn * 0.71, r * 0.1 + open * 0.55, "#6b2436");
    oval(mid - r * 0.08, r * 0.46 + open * 0.85, r * sn * 0.46, r * 0.08 + open * 0.2, "#f27d8d");
  }
  oval(0, 0, r, r * 0.93, b.coat);
  const cheek = p.fat * 0.22 + p.puff * 0.35 + (p.chewing ? 0.12 : 0);
  oval(r * 0.1, r * 0.42, r * (0.62 + cheek), r * (0.42 + cheek), b.coat);
  if (b.face === "cheeks") oval(r * 0.22, r * 0.5, r * (0.46 + cheek), r * (0.3 + cheek * 0.8), b.belly);
  if (b.face === "blaze") oval(r * 0.26, -r * 0.3, r * 0.13, r * 0.55, b.belly, 0.1);
  if (b.tongueOut && open <= 2) oval(mid + r * 0.05, r * 0.72, r * 0.14, r * 0.24, "#f27d8d");
  if (sn > 0.9) {
    // A long nose that tapers and droops a little
    const tip = r * (0.26 + sn * 2);
    c.fillStyle = b.belly;
    c.beginPath();
    c.moveTo(r * 0.3, -r * 0.22);
    c.quadraticCurveTo(tip * 0.6, -r * 0.16, tip - r * 0.1, r * 0.12);
    c.quadraticCurveTo(tip + r * 0.14, r * 0.34, tip - r * 0.16, r * 0.46);
    c.quadraticCurveTo(tip * 0.5, r * 0.62, r * 0.2, r * 0.6);
    c.fill();
    oval(tip - r * 0.06, r * 0.17, r * 0.18, r * 0.14, INK);
  } else {
    oval(mid, r * 0.3, r * sn, r * b.snoutH, b.snoutColor ?? b.belly);
    oval(r * (0.12 + sn * 2), r * (0.43 - b.snoutH), r * 0.15, r * 0.11, b.snoutColor ? "#1f1518" : INK);
  }
  if (b.face === "cheeks") line(3, b.shade, [mid - r * 0.3, r * 0.42], [mid, r * 0.62], [mid + r * 0.3, r * 0.4]); // smirk
  if (b.spots) {
    oval(-r * 0.45, -r * 0.5, r * 0.14, r * 0.11, "#33292e", 0.5);
    oval(r * 0.2, -r * 0.68, r * 0.1, r * 0.08, "#33292e");
    oval(-r * 0.3, r * 0.45, r * 0.09, r * 0.09, "#33292e");
  }
  if (b.wrinkles) for (const y of [-0.62, -0.75]) line(3, b.shade, [r * 0.02, r * y], [r * 0.24, r * (y - 0.12)], [r * 0.46, r * y]);

  // Eyes bulge as it fills up
  const er = r * (sn > 0.9 ? 0.23 : 0.25) * (1 + p.fat * 0.3 + p.puff * 0.5);
  for (const [x, y] of [[-r * 0.08, -r * 0.14], [r * 0.52, -r * 0.18]] as const) {
    if (p.blink) {
      c.strokeStyle = b.fluffy ? b.belly : INK;
      c.lineWidth = 4;
      c.beginPath();
      c.arc(x, y - 4, er * 0.7, 0.35, Math.PI - 0.35);
      c.stroke();
    } else {
      if (b.snoutColor) oval(x, y, er * 1.18, er * 1.22, b.snoutColor);
      oval(x, y, er, er * 1.06, "#fff");
      c.strokeStyle = b.shade;
      c.lineWidth = 2;
      c.stroke();
      const pr = er * ((b.doge ? 0.6 : 0.74) - p.puff * 0.4);
      const px = x + p.lookX * (er - pr);
      const py = y + p.lookY * (er - pr);
      oval(px, py, pr, pr, INK);
      oval(px - pr * 0.3, py - pr * 0.35, pr * 0.3, pr * 0.3, "#fff");
    }
    if (b.doge || b.fluffy) oval(x, y - er * 1.45, er * 0.5, er * 0.24, b.belly, x < 0 ? -0.35 : 0.25);
  }

  // Ears that hang go on top of the head
  const earColor = b.earColor ?? b.shade;
  const flap = Math.sin(p.time * 3) * 0.05 + (p.chewing ? Math.sin(p.time * 30) * 0.12 : 0);
  if (b.ears === "flop") oval(-r * 0.68, r * 0.16, r * 0.3, r * 0.66, earColor, 0.22 + flap);
  if (b.ears === "fold") {
    c.fillStyle = earColor;
    for (const [x, dir] of b.snoutColor ? [[-0.62, -1], [0.72, 1]] as const : [[-0.5, -1]] as const) {
      c.beginPath();
      c.moveTo(r * (x - 0.26), -r * 0.62);
      c.lineTo(r * (x + 0.26), -r * 0.82);
      c.quadraticCurveTo(r * (x + dir * 0.55), -r * 0.7, r * (x + dir * 0.34), -r * (0.12 + flap));
      c.closePath();
      c.fill();
    }
  }
  c.restore();
}
