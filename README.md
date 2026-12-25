# chonk

A mind-off game: click food, or drag it, to feed a skinny dog until it is so fat that it pops into confetti. You can't lose.

Stats and the current dog are kept in the browser's localStorage. There is no backend, and the graphics and sounds are all made in code.

Play it at https://borisg0.github.io/chonk/. Every push to `main` is tested and deployed there.

- `bun run dev`: start at http://localhost:3001
- `bun test`: run the tests
- `bun run build`: static site in `dist/`

To add a dog, add a breed to `BREEDS` in `src/dog.ts`. While `bun run dev` is running, http://localhost:3001/dogs shows every breed at every fatness.
