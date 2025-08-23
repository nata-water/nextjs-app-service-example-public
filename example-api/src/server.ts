import Fastify from "fastify";
import pino from "pino";
import app from "./app";

const streams = [
  { stream: pino.destination({ sync: true }) }, // stdout（Log Stream）
];

const server = Fastify({
  logger: {
    level: process.env.FASTIFY_LOG_LEVEL ?? "debug",
    stream: pino.multistream(streams), // ← streamを直接渡す
  },
});

console.log("BOOT: top of server.ts");
server.get("/health", () => ({ ok: true }));

// アプリ読み込み
server.register(app);

const PORT = Number(process.env.PORT ?? 8080);
server
  .listen({ port: PORT, host: "0.0.0.0" })
  .then(() => console.log(`BOOT: listening ${PORT}`))
  .catch((err) => {
    console.error("FATAL listen", err);
    process.exit(1);
  });
