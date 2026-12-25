export type FoodKind = "apple" | "donut" | "meat";
export const FOOD: Record<FoodKind, { points: number; icon: string; crumbs: string[] }> = {
  apple: { points: 1, icon: "🍎", crumbs: ["#e23b43", "#fff3d6"] },
  donut: { points: 2, icon: "🍩", crumbs: ["#f58fb4", "#d9954e"] },
  meat: { points: 3, icon: "🍖", crumbs: ["#a8483b", "#d9705a"] },
};
export const KINDS = Object.keys(FOOD) as FoodKind[];

/** Draws a food about 70 units wide, centred on the origin. */
export function drawFood(c: CanvasRenderingContext2D, kind: FoodKind) {
  const oval = (x: number, y: number, a: number, b: number, fill: string, rot = 0) => {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, a, b, rot, 0, Math.PI * 2);
    c.fill();
  };
  c.lineCap = "round";
  if (kind === "apple") {
    c.strokeStyle = "#6b4226";
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(0, -18);
    c.quadraticCurveTo(1, -30, 7, -36);
    c.stroke();
    oval(15, -30, 11, 6, "#5da345", -0.4);
    oval(-11, 3, 20, 26, "#e23b43");
    oval(11, 3, 20, 26, "#e23b43");
    oval(-17, -6, 5, 9, "#ff8f8a", 0.35);
  } else if (kind === "donut") {
    const ring = (r: number, w: number, color: string, y = 0) => {
      c.strokeStyle = color;
      c.lineWidth = w;
      c.beginPath();
      c.arc(0, y, r, 0, Math.PI * 2);
      c.stroke();
    };
    ring(22, 24, "#d9954e", 2);
    ring(22, 18, "#f58fb4", -1);
    c.lineWidth = 4;
    ["#fff", "#ffd84d", "#5cc4c9", "#fff", "#ffd84d", "#5cc4c9", "#fff", "#ffd84d"].forEach((color, i) => {
      const a = i * 0.785 + 0.2;
      const x = Math.cos(a) * 22, y = Math.sin(a) * 22 - 1;
      c.strokeStyle = color;
      c.beginPath();
      c.moveTo(x - Math.cos(i * 2) * 3, y - Math.sin(i * 2) * 3);
      c.lineTo(x + Math.cos(i * 2) * 3, y + Math.sin(i * 2) * 3);
      c.stroke();
    });
  } else {
    c.strokeStyle = "#fff6e3";
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(8, 8);
    c.lineTo(30, 28);
    c.stroke();
    oval(35, 26, 7, 7, "#fff6e3");
    oval(29, 34, 7, 7, "#fff6e3");
    oval(-7, -6, 31, 24, "#a8483b", 0.6);
    oval(-10, -10, 23, 15, "#c9604d", 0.6);
    oval(-18, -17, 7, 4, "#eb9a83", 0.6);
  }
}
