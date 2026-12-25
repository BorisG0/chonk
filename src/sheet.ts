// Dev only: every breed and food side by side at http://localhost:3001/dogs, for tuning the drawings.
import { BREEDS, drawDog, shape } from "./dog";
import { drawFood, KINDS } from "./food";

const canvas = document.getElementById("sheet") as HTMLCanvasElement;
const c = canvas.getContext("2d")!;
const poses = [[0, 0, 0], [0.5, 0, 1], [1, 0, 0], [1, 1, 0]] as const; // fat, puff, mouth
const cw = 290, ch = 235, k = 0.46;
canvas.width = cw * poses.length * 2;
const dogRows = Math.ceil(BREEDS.length / 2);
canvas.height = ch * (dogRows + 1);
BREEDS.forEach((b, i) => poses.forEach(([fat, puff, mouth], j) => {
  const s = shape(b, fat, puff);
  c.save();
  c.translate((j + (i % 2) * poses.length + 0.5) * cw, (Math.floor(i / 2) + 1) * ch - 14);
  c.scale(k * b.size, k * b.size);
  c.translate(-(s.left + s.right) / 2, 0);
  drawDog(c, b, { fat, puff, mouth, lookX: 0.4, lookY: 0, blink: false, chewing: false, time: 1 });
  c.restore();
}));
KINDS.forEach((kind, i) => {
  c.save();
  c.translate((i + 0.5) * cw, ch * (dogRows + 0.5));
  c.scale(2.2, 2.2);
  drawFood(c, kind);
  c.restore();
});
