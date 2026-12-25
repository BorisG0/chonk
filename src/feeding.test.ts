import { describe, expect, test } from "bun:test";
import type { Breed } from "./dog";
import { Feeding } from "./feeding";

const dog = (name: string): Breed => ({ name, startKg: 1, kgPerPoint: 0.5, capacity: 4, coat: "", shade: "", belly: "" });
const breeds = [dog("Small"), dog("Big")];

describe("Feeding", () => {
  test("starts skinny", () => {
    const f = new Feeding(breeds);
    expect([f.fullness, f.weight(), f.totalEaten, f.pops]).toEqual([0, 1, 0, 0]);
  });

  test("food adds weight and is counted", () => {
    const f = new Feeding(breeds);
    f.feed("apple");
    f.feed("donut");
    expect(f.weight()).toBe(2.5);
    expect(f.eaten).toEqual({ apple: 1, donut: 1, meat: 0 });
    expect(f.totalEaten).toBe(2);
  });

  test("never gets more than full", () => {
    const f = new Feeding(breeds);
    f.feed("meat");
    f.feed("meat");
    expect(f.fullness).toBe(1);
    expect(f.weight()).toBe(3);
  });

  test("popping brings the next dog, then starts over, and keeps the totals", () => {
    const f = new Feeding(breeds);
    f.feed("meat");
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
