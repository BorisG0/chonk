import type { Breed } from "./dog";
import { FOOD, KINDS, type FoodKind } from "./food";

interface Saved {
  breed: number;
  points: number;
  eaten: Record<FoodKind, number>;
  pops: number;
}

const noFood = () => Object.fromEntries(KINDS.map((k) => [k, 0])) as Record<FoodKind, number>;

/** Which dog is being fed, how full it is, and the running totals. `saved` is an earlier `serialize()` result. */
export class Feeding {
  private state: Saved = { breed: 0, points: 0, eaten: noFood(), pops: 0 };

  constructor(private breeds: Breed[], saved: string | null = null) {
    if (!saved) return;
    this.state = JSON.parse(saved);
    // Foods may have been added since. Ones that were removed still count towards the total.
    this.state.eaten = { ...noFood(), ...this.state.eaten };
  }

  serialize(): string {
    return JSON.stringify(this.state);
  }

  get breed(): Breed {
    return this.breeds[this.state.breed] ?? this.breeds[0]!;
  }
  get eaten() {
    return this.state.eaten;
  }
  get totalEaten() {
    return Object.values(this.state.eaten).reduce((a, b) => a + b, 0);
  }
  get pops() {
    return this.state.pops;
  }

  /** 0 = skinny, 1 = about to pop. */
  get fullness() {
    return Math.min(1, this.state.points / this.breed.capacity);
  }

  /** Weight in kg at a given fullness, so it can count up along with the belly. */
  weight(fullness = this.fullness) {
    return this.breed.startKg + fullness * this.breed.capacity * this.breed.kgPerPoint;
  }

  feed(kind: FoodKind) {
    this.state.eaten[kind]++;
    this.state.points = Math.min(this.breed.capacity, this.state.points + FOOD[kind].points);
  }

  /** Counts the pop and brings in the next breed, skinny again. */
  pop() {
    this.state.pops++;
    this.state.points = 0;
    this.state.breed = (this.state.breed + 1) % this.breeds.length;
  }
}
