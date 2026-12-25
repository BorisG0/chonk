export type FoodKind = "donut" | "wing" | "watermelon" | "twinkie" | "boba" | "pizza" | "hotdog" | "sushi";

export const FOOD: Record<FoodKind, { points: number; crumbs: string[]; slurp?: boolean }> = {
  donut: { points: 2, crumbs: ["#f58fb4", "#d9954e"] },
  wing: { points: 2, crumbs: ["#d4622a", "#f0954f"] },
  watermelon: { points: 1, crumbs: ["#f0525f", "#2e2226", "#5da345"] },
  twinkie: { points: 2, crumbs: ["#f4bf55", "#fffaf0"] },
  boba: { points: 2, crumbs: ["#3b2420", "#d6a77a"], slurp: true },
  pizza: { points: 3, crumbs: ["#ffcf5c", "#c93f33"] },
  hotdog: { points: 3, crumbs: ["#e0a05a", "#c4472f", "#ffd23f"] },
  sushi: { points: 1, crumbs: ["#fffdf6", "#ff8a5c"] },
};
export const KINDS = Object.keys(FOOD) as FoodKind[];

type Painter = (c: CanvasRenderingContext2D, t: ReturnType<typeof tools>) => void;

function tools(c: CanvasRenderingContext2D) {
  return {
    oval(x: number, y: number, a: number, b: number, fill: string, rot = 0) {
      c.fillStyle = fill;
      c.beginPath();
      c.ellipse(x, y, a, b, rot, 0, Math.PI * 2);
      c.fill();
    },
    line(width: number, color: string, ...pts: [number, number][]) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
    },
    box(x: number, y: number, w: number, h: number, r: number | number[], fill: string) {
      c.fillStyle = fill;
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
    },
    shape(fill: string, ...pts: [number, number][]) {
      c.fillStyle = fill;
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fill();
    },
  };
}

const PAINT: Record<FoodKind, Painter> = {
  donut(c, { line }) {
    const ring = (w: number, color: string, y: number) => {
      c.strokeStyle = color;
      c.lineWidth = w;
      c.beginPath();
      c.arc(0, y, 22, 0, Math.PI * 2);
      c.stroke();
    };
    ring(24, "#d9954e", 2);
    ring(18, "#f58fb4", -1);
    ["#fff", "#ffd84d", "#5cc4c9", "#fff", "#ffd84d", "#5cc4c9", "#fff", "#ffd84d"].forEach((color, i) => {
      const a = i * 0.785 + 0.2;
      const x = Math.cos(a) * 22, y = Math.sin(a) * 22 - 1;
      const dx = Math.cos(i * 2) * 3, dy = Math.sin(i * 2) * 3;
      line(4, color, [x - dx, y - dy], [x + dx, y + dy]);
    });
  },
  wing(_, { oval, line }) {
    // Bent like a flexed arm: bone, drumette, flat, tip
    line(8, "#fff6e3", [-26, 20], [-35, 29]);
    oval(-38, 26, 5, 5, "#fff6e3");
    oval(-32, 33, 5, 5, "#fff6e3");
    line(27, "#b84d1e", [-17, 10], [0, -16]);
    line(21, "#b84d1e", [2, -17], [26, 8]);
    line(10, "#b84d1e", [27, 10], [35, -5]);
    line(20, "#dd6d2e", [-17, 7], [-1, -18]);
    line(14, "#dd6d2e", [3, -19], [25, 5]);
    line(5, "#ffb27a", [-20, 1], [-9, -15]);
    line(4, "#ffb27a", [12, -13], [20, -4]);
    for (const [x, y] of [[-10, 8], [2, -8], [16, 3]] as const) oval(x, y, 3, 1.8, "#fff0cf", x);
  },
  watermelon(c, { oval }) {
    c.save();
    c.rotate(-0.16);
    c.translate(0, -16);
    for (const [r, color] of [[38, "#3f8f3f"], [33, "#d9f0b8"], [29, "#f0525f"]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI);
      c.fill();
    }
    for (const [x, y] of [[-17, 7], [-6, 13], [6, 7], [17, 10], [2, 21]] as const) oval(x, y, 2.2, 3.6, "#2e2226", -x * 0.03);
    c.restore();
  },
  twinkie(c, { oval, box }) {
    c.save();
    c.rotate(-0.35);
    box(-36, -13, 72, 30, 15, "#d9982f");
    box(-36, -16, 72, 29, 15, "#f4bf55");
    box(-26, -11, 44, 6, 3, "#ffe09a");
    for (const x of [-19, 0, 19]) oval(x, 7, 5, 4, "#fffaf0");
    oval(37, 0, 6, 8, "#fffaf0"); // cream coming out
    oval(39, 6, 4, 5, "#fffaf0");
    c.restore();
  },
  boba(_, { oval, line, box, shape }) {
    line(8, "#e8505b", [3, -12], [11, -42]);
    shape("#d6a77a", [-22, -16], [22, -16], [16, 34], [-16, 34]);
    shape("#ecd0ae", [-22, -16], [22, -16], [20.8, -6], [-20.8, -6]);
    for (const [x, y] of [[-10, 29], [0, 30], [10, 29], [-12, 20], [-3, 21], [7, 20], [13, 22], [-6, 12]] as const) oval(x, y, 4.6, 4.6, "#3b2420");
    line(4, "#f8ead8", [-15, -8], [-12, 12]);
    box(-26, -22, 52, 8, 4, "#fffaf0");
  },
  pizza(c, { oval, line, shape }) {
    c.save();
    c.rotate(0.2);
    shape("#ffcf5c", [-28, -20], [28, -20], [0, 38]);
    line(7, "#ffcf5c", [-12, 8], [-12, 19]);
    line(7, "#ffcf5c", [9, 14], [9, 26]);
    line(14, "#c9853f", [-28, -23], [28, -23]);
    line(5, "#e6ab66", [-24, -26], [20, -26]);
    for (const [x, y, r] of [[-10, -8, 7.5], [11, -5, 7.5], [0, 14, 6.5]] as const) {
      oval(x, y, r, r, "#c93f33");
      oval(x - 2, y - 2, r * 0.35, r * 0.35, "#e8796b");
    }
    line(3, "#5da345", [-1, 1], [3, 4]);
    line(3, "#5da345", [-18, -13], [-20, -9]);
    c.restore();
  },
  hotdog(c, { line, box }) {
    c.save();
    c.rotate(-0.3);
    box(-31, -18, 62, 20, 10, "#c98643");
    line(18, "#c4472f", [-31, 0], [31, 0]);
    line(4, "#e8806a", [-29, -4], [-14, -4]);
    box(-31, 3, 62, 17, [5, 5, 12, 12], "#e0a05a");
    line(4.5, "#ffd23f", ...Array.from({ length: 9 }, (_, i): [number, number] => [-26 + i * 6.5, i % 2 ? -6 : 2]));
    c.restore();
  },
  sushi(c, { line, box }) {
    c.save();
    c.rotate(-0.12);
    box(-29, -2, 58, 26, 12, "#fffdf6");
    line(2.5, "#ddd5c6", [-18, 13], [-14, 15]);
    line(2.5, "#ddd5c6", [17, 11], [21, 13]);
    c.fillStyle = "#ff8a5c";
    c.beginPath();
    c.moveTo(-37, 8);
    c.quadraticCurveTo(-32, -21, 0, -21);
    c.quadraticCurveTo(32, -21, 37, 8);
    c.quadraticCurveTo(0, -5, -37, 8);
    c.fill();
    for (const x of [-21, 19]) line(3, "#ffd0b8", [x, -11], [x + 6, -2]);
    box(-6, -22, 12, 46, 2, "#25382f");
    c.restore();
  },
};

/** Draws a food about 75 units wide, centred on the origin. */
export function drawFood(c: CanvasRenderingContext2D, kind: FoodKind) {
  c.lineCap = c.lineJoin = "round";
  PAINT[kind](c, tools(c));
}

/** The same drawing as a small image, for the stats. */
export function foodIcon(kind: FoodKind): HTMLImageElement {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 60;
  const c = canvas.getContext("2d")!;
  c.translate(30, 31);
  c.scale(0.68, 0.68);
  drawFood(c, kind);
  const img = new Image(20, 20);
  img.src = canvas.toDataURL();
  img.alt = kind;
  return img;
}
