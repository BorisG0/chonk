import index from "./index.html";
import dogs from "./dogs.html";

const server = Bun.serve({
  hostname: "localhost",
  port: Number(process.env.PORT ?? 3001),
  routes: { "/": index, "/dogs": dogs },
  development: true,
});

console.log(`chonk running at ${server.url}`);
