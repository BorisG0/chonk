import { setMuted, sfx, unlockAudio } from "./audio";
import { BREEDS, drawDog, shape } from "./dog";
import { Feeding } from "./feeding";
import { drawFood, FOOD, foodIcon, KINDS, type FoodKind } from "./food";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = $<HTMLCanvasElement>("game");
const c = canvas.getContext("2d")!;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const rand = (a: number, b: number) => a + Math.random() * (b - a);

interface Food {
  kind: FoodKind;
  x: number; y: number;
  homeX: number; homeY: number; // where it goes back to if it can't be eaten
  held: number | null; // pointer id
  grabX: number; grabY: number; // where the pointer went down
  offX: number; offY: number; // from the pointer to the food at that moment
  moved: number; // furthest the pointer got from there
  flying: number; // 0 = no, otherwise progress towards the mouth
  flight: number; // seconds the trip to the mouth takes
  age: number;
}
interface Bit {
  x: number; y: number; vx: number; vy: number;
  spin: number; size: number; color: string; life: number; drag: number; round?: boolean;
}
interface Word { text: string; x: number; y: number; tilt: number; color: string; life: number }

let W = 0, H = 0, S = 1, groundY = 0;
let time = 0;
let foods: Food[] = [];
let bits: Bit[] = [];
let words: Word[] = [];
const respawns: number[] = [];

const SAVE_KEY = "chonk";
const feeding = new Feeding(BREEDS, localStorage.getItem(SAVE_KEY));
const save = () => localStorage.setItem(SAVE_KEY, feeding.serialize());

// "drop" -> "eat" -> "inflate" -> "gone" -> next dog drops
let phase: "drop" | "eat" | "inflate" | "gone" = "drop";
let phaseT = 0;
let breed = feeding.breed; // stays the popped dog until the next one drops in
let fat = feeding.fullness, puff = 0, mouth = 0, chew = 0;
let squash = 0, squashV = 0; // jelly spring
let dropY = 0, dropV = 0;
let lookX = 0, lookY = 0;
let shake = 0;

// ---------- layout ----------
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  S = Math.min(W / 520, H / 640, 1.5);
  groundY = H * 0.74;
  const n = W < 600 ? 6 : 9;
  foods = Array.from({ length: n }, (_, i) => foods[i] ?? newFood());
  for (const f of foods) if (f.held === null && !f.flying) place(f);
}

/** Screen pixels per dog unit. */
const scale = () => S * breed.size;

/** One generous oval around the dog, sized for when it is full: drop food anywhere in it to feed. */
function nearDog(x: number, y: number) {
  const full = shape(breed, 1, 0);
  const high = -full.top * scale();
  const dx = (x - W / 2) / (((full.right - full.left) / 2) * scale() + 45 * S);
  const dy = (y - (groundY - high / 2)) / (high / 2 + 70 * S);
  return dx * dx + dy * dy < 1;
}

/** Keeps new food clear of the weight label at any fatness. */
function nearWeight(x: number, y: number) {
  const highest = groundY + shape(breed, 1, 1).top * scale() - 100 * S;
  return Math.abs(x - W / 2) < 48 + 85 * Math.max(S, 0.65) && y > highest && y < groundY;
}
const blocked = (x: number, y: number) => nearDog(x, y) || nearWeight(x, y);

function newFood(): Food {
  return { kind: KINDS[Math.floor(Math.random() * KINDS.length)]!, x: 0, y: 0, homeX: 0, homeY: 0, held: null, grabX: 0, grabY: 0, offX: 0, offY: 0, moved: 0, flying: 0, flight: 0, age: 0 };
}

function place(f: Food) {
  let best = -1;
  for (let i = 0; i < 60; i++) {
    const x = rand(44, W - 44), y = rand(Math.min(150, H * 0.3), H - 44);
    if (blocked(x, y)) continue;
    let gap = 9999;
    for (const o of foods) if (o && o !== f) gap = Math.min(gap, Math.hypot(o.x - x, o.y - y));
    if (gap > best) { best = gap; f.x = f.homeX = x; f.y = f.homeY = y; }
    if (gap > 110) break;
  }
  f.age = 0;
}

/** Where the dog's origin goes so that it stays centred as it grows. */
function dogX() {
  const d = shape(breed, fat, puff);
  return W / 2 - ((d.left + d.right) / 2) * scale();
}

function mouthAt() {
  const d = shape(breed, fat, puff);
  return { x: dogX() + d.mouthX * scale(), y: groundY + dropY + d.mouthY * scale() };
}

// ---------- input ----------
const GRAB = 75; // generous, so you never have to aim
const TAP = 12; // moving less than this counts as a click

/** The closest food within reach. */
function foodAt(x: number, y: number) {
  let hit: Food | undefined, best = GRAB;
  for (const f of foods) {
    const d = Math.hypot(f.x - x, f.y - y);
    if (f.held === null && !f.flying && d < best) { best = d; hit = f; }
  }
  return hit;
}

/** Food keeps its distance to the pointer at first, then slides under it. */
function follow(f: Food, e: PointerEvent) {
  f.moved = Math.max(f.moved, Math.hypot(e.clientX - f.grabX, e.clientY - f.grabY));
  const slack = Math.max(0, 1 - f.moved / 80);
  f.x = clamp(e.clientX + f.offX * slack, 10, W - 10);
  f.y = clamp(e.clientY + f.offY * slack, 10, H - 10);
}

canvas.addEventListener("pointerdown", (e) => {
  const hit = foodAt(e.clientX, e.clientY);
  if (!hit) return;
  hit.held = e.pointerId;
  hit.homeX = hit.x;
  hit.homeY = hit.y;
  hit.grabX = e.clientX;
  hit.grabY = e.clientY;
  hit.offX = hit.x - e.clientX;
  hit.offY = hit.y - e.clientY;
  hit.moved = 0;
  sfx.pick();
});
addEventListener("pointermove", (e) => {
  const f = foods.find((f) => f.held === e.pointerId);
  if (!f) {
    if (e.pointerType === "mouse") canvas.style.cursor = foodAt(e.clientX, e.clientY) ? "pointer" : "";
    return;
  }
  canvas.style.cursor = "grabbing";
  follow(f, e);
  const m = mouthAt();
  if (phase === "eat" && Math.hypot(f.x - m.x, f.y - m.y) < 34 * S + 14) feed(f);
});
function release(e: PointerEvent) {
  const f = foods.find((f) => f.held === e.pointerId);
  if (!f) return;
  if (e.type === "pointerup") follow(f, e);
  f.held = null;
  canvas.style.cursor = "";
  if (e.type === "pointerup" && f.moved < TAP) {
    if (phase === "eat") feed(f);
    else { f.x = f.homeX; f.y = f.homeY; }
  } else if (!nearDog(f.x, f.y)) {
    f.y = Math.max(f.y, Math.min(150, H * 0.3)); // never hide food under the stats
  } else if (phase === "eat") feed(f);
  else { f.x = f.homeX; f.y = f.homeY; f.age = 0; }
}
addEventListener("pointerup", release);
addEventListener("pointercancel", release);

/** Sends food to the mouth, wherever it is. */
function feed(f: Food) {
  const m = mouthAt();
  f.held = null;
  f.flight = clamp(Math.hypot(f.x - m.x, f.y - m.y) / 1500, 0.14, 0.42);
  f.flying = 0.001;
  f.homeX = f.x;
  f.homeY = f.y;
  canvas.style.cursor = "";
}

// ---------- game events ----------
function setPhase(p: typeof phase) { phase = p; phaseT = 0; }

function eat(f: Food) {
  foods.splice(foods.indexOf(f), 1);
  respawns.push(0.45);
  feeding.feed(f.kind);
  save();
  chew = 0.45;
  squashV += 3.2;
  if (FOOD[f.kind].slurp) sfx.slurp();
  else sfx.chomp(feeding.fullness);
  const m = mouthAt();
  for (let i = 0; i < 10; i++) addBit(m.x, m.y, 170, FOOD[f.kind].crumbs, rand(3, 6), 0.7);
  if (feeding.fullness >= 1 && phase === "eat") setPhase("inflate");
  if (breed.doge) sayWow(f.kind);
  updateHud();
}

function sayWow(kind: FoodKind) {
  const lines = [`such ${kind}`, `very ${kind}`, `much ${kind}`, "wow", "so round", feeding.fullness > 0.6 ? "very chonk" : "much hungry"];
  const side = (words.at(-1)?.x ?? W) < W / 2 ? 1 : -1; // take turns so they don't pile up
  words.push({
    text: lines[Math.floor(Math.random() * lines.length)]!,
    x: clamp(W / 2 + side * rand(190, 250) * S, 75, W - 75),
    y: groundY - rand(150, 330) * S,
    tilt: rand(-0.2, 0.2),
    color: ["#d6336c", "#1864ab", "#5f3dc4", "#a61e1e", "#0b6e4f"][Math.floor(Math.random() * 5)]!,
    life: 1.8,
  });
}

function pop() {
  setPhase("gone");
  feeding.pop();
  save();
  shake = calm ? 0 : 1;
  sfx.pop();
  const d = shape(breed, 1, 1);
  const y = groundY + d.by * scale();
  const wide = d.rx * 0.6 * scale();
  const colors = ["#e8505b", "#ffd84d", "#3f8fd0", "#f58fb4", "#5da345", "#fffaf0", breed.coat];
  for (let i = 0; i < (calm ? 70 : 190); i++) addBit(W / 2 + rand(-wide, wide), y + rand(-60, 60) * S, 900 * Math.max(S, 0.7), colors, rand(7, 14), rand(1.8, 3.2));
  // The dalmatian's spots come off
  if (breed.spots) for (let i = 0; i < 45; i++) {
    addBit(W / 2 + rand(-wide, wide), y + rand(-60, 60) * S, 800 * Math.max(S, 0.7), ["#33292e"], rand(12, 28) * Math.max(S, 0.7), rand(2, 3.2));
    bits.at(-1)!.round = true;
  }
  updateHud();
}

function addBit(x: number, y: number, speed: number, colors: string[], size: number, life: number) {
  const a = rand(0, Math.PI * 2), v = speed * Math.sqrt(Math.random());
  bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.35, spin: rand(0, 6), size, color: colors[Math.floor(Math.random() * colors.length)]!, life, drag: rand(1.2, 2.4) });
}

function nextDog() {
  breed = feeding.breed;
  fat = puff = chew = squash = squashV = 0;
  dropY = -groundY - 40;
  dropV = 0;
  for (const f of foods) if (f.held === null && !f.flying && blocked(f.x, f.y)) place(f);
  setPhase("drop");
  updateHud();
}

// ---------- stats ----------
const counts = KINDS.map((kind) => {
  const n = document.createElement("span");
  const cell = document.createElement("div");
  cell.append(foodIcon(kind), n);
  $("foods").append(cell);
  return { kind, n };
});
const STAGES = ["Skinny", "Healthy-ish", "Chubby", "Chonky", "Mega chonk"];
function updateHud() {
  const full = phase === "gone" ? 1 : feeding.fullness;
  $("dogName").textContent = breed.name;
  $("eaten").textContent = String(feeding.totalEaten);
  for (const { kind, n } of counts) n.textContent = String(feeding.eaten[kind]);
  $("pops").textContent = String(feeding.pops);
  $("stage").textContent = full >= 1 ? "Uh oh…" : STAGES[Math.floor(full * STAGES.length)]!;
}

// ---------- loop ----------
function update(dt: number) {
  time += dt;
  phaseT += dt;
  const full = phase === "gone" ? 1 : feeding.fullness;
  fat += (full - fat) * Math.min(1, dt * 7);
  chew = Math.max(0, chew - dt);
  shake = Math.max(0, shake - dt * 3);
  squashV += (-squash * 260 - squashV * 9) * dt;
  squash += squashV * dt;

  if (phase === "drop") {
    dropV += 3200 * dt;
    dropY += dropV * dt;
    if (dropY >= 0) {
      dropY = 0;
      squashV += 5;
      sfx.land();
      sfx.yip(breed.voice, breed.snorts);
      setPhase(feeding.fullness >= 1 ? "inflate" : "eat"); // a save can be full already
    }
  } else if (phase === "inflate") {
    // Swell, hold for a beat, pop.
    puff = Math.min(1, Math.max(0, phaseT - 0.5) / 0.95) ** 2;
    if (phaseT - dt < 0.5 && phaseT >= 0.5) sfx.inflate();
    if (phaseT > 1.75) pop();
  } else if (phase === "gone" && phaseT > 1.1) nextDog();

  const m = mouthAt();
  for (const f of [...foods]) {
    f.age += dt;
    if (!f.flying) continue;
    if (phase !== "eat") { // the dog is busy popping: put it down again
      f.flying = 0;
      place(f);
      continue;
    }
    f.flying = Math.min(1, f.flying + dt / f.flight);
    f.x = f.homeX + (m.x - f.homeX) * f.flying;
    f.y = f.homeY + (m.y - f.homeY) * f.flying - Math.sin(f.flying * Math.PI) * f.flight * 330; // tossed in an arc
    if (f.flying >= 1) eat(f);
  }
  for (let i = respawns.length - 1; i >= 0; i--) {
    if ((respawns[i]! -= dt) > 0) continue;
    respawns.splice(i, 1);
    const f = newFood();
    foods.push(f);
    place(f);
  }

  for (const w of words) { w.life -= dt; w.y -= 26 * dt; }
  words = words.filter((w) => w.life > 0);

  // Watch the food being dragged, and open wide when it comes close.
  const target = foods.find((f) => f.held !== null || f.flying);
  let wantMouth = 0, lx = Math.sin(time * 0.7) * 0.5, ly = 0.1;
  if (breed.doge) lx = -0.95; // side-eye
  if (target) {
    const dx = target.x - m.x, dy = target.y - m.y, d = Math.hypot(dx, dy) || 1;
    lx = dx / d;
    ly = dy / d;
    wantMouth = clamp(1.5 - d / (230 * S), 0, 1);
  }
  if (chew > 0) wantMouth = Math.abs(Math.sin(chew * 22)) * 0.6;
  if (phase === "inflate") wantMouth = 0;
  mouth += (wantMouth - mouth) * Math.min(1, dt * 22);
  lookX += (lx - lookX) * Math.min(1, dt * 12);
  lookY += (ly - lookY) * Math.min(1, dt * 12);

  for (const b of bits) {
    b.life -= dt;
    b.vx -= b.vx * b.drag * dt;
    b.vy += (900 - b.vy * b.drag) * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.spin += dt * 9;
  }
  bits = bits.filter((b) => b.life > 0 && b.y < H + 30);
}

/** White label centred just above the ears, rising as the dog grows. */
function drawWeight(text: string) {
  const s = shape(breed, fat, puff);
  const size = Math.max(26, 40 * S);
  c.font = `800 ${size}px ui-rounded, Nunito, "Trebuchet MS", system-ui, sans-serif`;
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.lineJoin = "round";
  c.lineWidth = size * 0.2;
  c.strokeStyle = "#3a2430";
  c.fillStyle = "#fff";
  const y = groundY + dropY + s.top * scale() - 22 * S;
  c.strokeText(text, W / 2, y);
  c.fillText(text, W / 2, y);
}

function draw() {
  c.save();
  if (shake) c.translate(rand(-9, 9) * shake, rand(-9, 9) * shake);
  c.fillStyle = "#a9dcd3";
  c.fillRect(-20, -20, W + 40, H + 40);
  const floor = groundY - 34 * S;
  c.fillStyle = "#f2c48d";
  c.fillRect(-20, floor, W + 40, H - floor + 40);
  c.fillStyle = "#fffaf0";
  c.fillRect(-20, floor - 12, W + 40, 12);

  // Rug
  c.fillStyle = "#d9705a";
  c.beginPath();
  c.ellipse(W / 2, groundY + 4 * S, 210 * S, 36 * S, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = "#f7dfbd";
  c.lineWidth = 4 * S;
  c.beginPath();
  c.ellipse(W / 2, groundY + 4 * S, 192 * S, 29 * S, 0, 0, Math.PI * 2);
  c.stroke();

  if (phase !== "gone") {
    const s = shape(breed, fat, puff);
    const k = scale();
    const high = clamp(1 + dropY / 500, 0.2, 1);
    c.fillStyle = `rgba(58,36,48,${0.25 * high})`;
    c.beginPath();
    c.ellipse(dogX(), groundY + 2, s.rx * k * high, 13 * S * high, 0, 0, Math.PI * 2);
    c.fill();

    // Chihuahuas never stop trembling. Everyone does when about to pop.
    const amp = calm ? 0 : phase === "inflate" ? 1 + puff * 4 : breed.trembles ? 0.9 : 0;
    const breathe = Math.sin(time * 3) * 0.008;
    c.save();
    c.translate(dogX() + Math.sin(time * 70) * amp * S, groundY + dropY);
    c.scale(k * (1 + squash + breathe), k * (1 - squash - breathe));
    drawDog(c, breed, {
      fat, puff, mouth, lookX, lookY, time,
      blink: phase === "eat" && time % 3.4 < 0.12,
      chewing: chew > 0,
    });
    c.restore();
  }

  const size = clamp(S, 0.72, 1.1);
  for (const f of foods) {
    const grow = Math.min(1, f.age / 0.22);
    const pop = grow < 1 ? grow * (1 + Math.sin(grow * Math.PI) * 0.3) : 1;
    const k = size * pop * (f.held !== null ? 1.18 : 1) * (f.flying ? 1 - f.flying * 0.5 : 1);
    const bob = f.held !== null || f.flying ? 0 : Math.sin(time * 2 + f.homeX) * 3;
    c.fillStyle = "rgba(58,36,48,.14)";
    if (!f.flying) {
      c.beginPath();
      c.ellipse(f.x, f.y + 38 * k, 24 * k, 5 * k, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.save();
    c.translate(f.x, f.y + bob);
    c.rotate(f.flying * f.flight * 12);
    c.scale(k, k);
    drawFood(c, f.kind);
    c.restore();
  }
  // Weight counts up smoothly along with the belly
  const shown = phase === "gone" || fat > 0.995 ? 1 : fat;
  if (phase !== "gone") drawWeight(`${feeding.weight(shown).toFixed(1)} kg`);

  for (const w of words) {
    c.save();
    c.globalAlpha = Math.min(1, w.life * 2);
    c.translate(w.x, w.y);
    c.rotate(w.tilt);
    c.font = `700 ${Math.max(20, 27 * S)}px "Comic Sans MS", "Comic Neue", "Chalkboard SE", ui-rounded, Nunito, Ubuntu, system-ui, sans-serif`;
    c.textAlign = "center";
    c.fillStyle = w.color;
    c.fillText(w.text, 0, 0);
    c.restore();
  }

  for (const b of bits) {
    c.save();
    c.globalAlpha = Math.min(1, b.life * 3);
    c.translate(b.x, b.y);
    c.rotate(b.spin);
    c.scale(1, Math.cos(b.spin * 1.7));
    c.fillStyle = b.color;
    if (b.round) {
      c.beginPath();
      c.arc(0, 0, b.size / 2, 0, Math.PI * 2);
      c.fill();
    } else c.fillRect(-b.size / 2, -b.size / 3, b.size, b.size * 0.66);
    c.restore();
  }
  c.restore();

  $("fill").style.width = `${shown * 100}%`;
}

let last = performance.now();
function frame(now: number) {
  // Small fixed-ish steps keep the springs stable on slow frames.
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  while (dt > 0) { update(Math.min(dt, 1 / 60)); dt -= 1 / 60; }
  draw();
  requestAnimationFrame(frame);
}

// Browsers only allow sound after a first click or tap.
for (const type of ["pointerdown", "pointerup", "keydown"]) addEventListener(type, unlockAudio, { capture: true });

let muted = false;
$("mute").addEventListener("click", () => {
  muted = !muted;
  setMuted(muted);
  $("mute").textContent = muted ? "🔇" : "🔊";
  $("mute").setAttribute("aria-pressed", String(muted));
});

addEventListener("resize", resize);
resize();
dropY = -groundY - 40;
updateHud();
requestAnimationFrame(frame);
