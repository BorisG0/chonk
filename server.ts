import index from "./index.html";

const server = Bun.serve({
  hostname: "localhost",
  port: Number(process.env.PORT ?? 3001),
  routes: { "/": index },
  development: true,
});

console.log(`chonk running at ${server.url}`);
