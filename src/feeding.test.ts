import { describe, expect, test } from "bun:test";
import { BREEDS, shape, type Breed } from "./dog";
import { Feeding } from "./feeding";

const dog = (name: string): Breed => ({ ...BREEDS[0]!, name, startKg: 1, kgPerPoint: 0.5, capacity: 4 });
const breeds = [dog("Small"), dog("Big")];

describe("Feeding", () => {
  test("starts skinny", () => {
    const f = new Feeding(breeds);
    expect([f.fullness, f.weight(), f.totalEaten, f.pops]).toEqual([0, 1, 0, 0]);
  });

  test("food adds weight and is counted", () => {
    const f = new Feeding(breeds);
    f.feed("sushi");
    f.feed("donut");
    expect(f.weight()).toBe(2.5);
    expect(f.eaten).toMatchObject({ sushi: 1, donut: 1, pizza: 0 });
    expect(f.totalEaten).toBe(2);
  });

  test("never gets more than full", () => {
    const f = new Feeding(breeds);
    f.feed("pizza");
    f.feed("pizza");
    expect(f.fullness).toBe(1);
    expect(f.weight()).toBe(3);
  });

  test("popping brings the next dog, then starts over, and keeps the totals", () => {
    const f = new Feeding(breeds);
    f.feed("pizza");
    f.pop();
    expect([f.breed.name, f.fullness, f.pops, f.totalEaten]).toEqual(["Big", 0, 1, 1]);
    f.pop();
    expect(f.breed.name).toBe("Small");
  });

  test("continues from a save", () => {
    const f = new Feeding(breeds);
    f.pop();
    f.feed("donut");
    const again = new Feeding(breeds, f.serialize());
    expect([again.breed.name, again.fullness, again.pops, again.totalEaten]).toEqual(["Big", 0.5, 1, 1]);
  });
});

test("an old save with foods that no longer exist keeps its total", () => {
  const f = new Feeding(breeds, '{"breed":1,"points":2,"eaten":{"apple":3,"donut":4,"meat":3},"pops":1}');
  f.feed("boba");
  expect([f.totalEaten, f.eaten.donut, f.eaten.boba, f.eaten.wing]).toEqual([11, 4, 1, 0]);
});

describe("breeds", () => {
  test("each one ends up heavier than the last", () => {
    const full = BREEDS.map((b) => b.startKg + b.capacity * b.kgPerPoint);
    expect(full).toEqual([...full].sort((a, b) => a - b));
  });

  test.each(BREEDS.map((b) => [b.name, b] as const))("%s fits on a narrow screen when full", (_, b) => {
    const s = shape(b, 1, 0);
    expect((s.right - s.left) * b.size).toBeLessThan(520); // the game scales 520 units to the screen width
    expect(-s.top * b.size).toBeLessThan(380); // leaves room for the weight and stats
  });
});
