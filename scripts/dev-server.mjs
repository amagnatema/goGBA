import { spawn } from "node:child_process";
import { rm } from "node:fs/promises";
import net from "node:net";
import { join } from "node:path";

const port = Number(process.env.PORT ?? 3000);

function assertPortAvailable(port) {
  return new Promise((resolve, reject) => {
    const server = net.createServer();

    server.once("error", (error) => {
      const reason = error && typeof error === "object" && "code" in error ? ` (${error.code})` : "";
      reject(new Error(`Port ${port} is unavailable${reason}. Stop the old dev server or set PORT to another value.`));
    });

    server.once("listening", () => {
      server.close(resolve);
    });

    server.listen(port, "127.0.0.1");
  });
}

await assertPortAvailable(port);
await rm(".next/dev", { recursive: true, force: true });

const nextBin = join(process.cwd(), "node_modules", ".bin", "next");
const child = spawn(nextBin, ["dev", "--port", String(port), "--hostname", "127.0.0.1"], {
  stdio: "inherit",
  env: {
    ...process.env,
    NODE_ENV: "development",
  },
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 0);
});
