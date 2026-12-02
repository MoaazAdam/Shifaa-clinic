import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { spawn } from "node:child_process";

function readEnvDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return "";
  const content = fs.readFileSync(envPath, "utf8");
  const match = content.match(/^DATABASE_URL=["']?([^"'\r\n]+)["']?/m);
  return match?.[1] ?? "";
}

function isPortOpen(host, port, timeoutMs = 400) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(timeoutMs);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, host);
  });
}

async function waitForPort(host, port, maxWaitMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    if (await isPortOpen(host, port)) return true;
    await new Promise((r) => setTimeout(r, 350));
  }
  return false;
}

async function main() {
  const dbUrl = readEnvDatabaseUrl();
  let dbProc = null;

  if (dbUrl.includes("localhost:51214") || dbUrl.includes("127.0.0.1:51214")) {
    const alreadyRunning = await isPortOpen("127.0.0.1", 51214);
    if (!alreadyRunning) {
      console.log("Starting local Prisma Postgres server (shifaa) on port 51214...");
      const prismaBin = path.join(process.cwd(), "node_modules", "prisma", "build", "index.js");
      dbProc = spawn(process.execPath, [prismaBin, "dev", "-n", "shifaa"], {
        stdio: "ignore",
      });
      const ready = await waitForPort("127.0.0.1", 51214, 25000);
      if (!ready) {
        console.error("Failed to start local Prisma Postgres on port 51214.");
        dbProc.kill();
        process.exit(1);
      }
      console.log("Local PostgreSQL is ready.");
    }
  }

  const nextBin = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
  const nextProc = spawn(process.execPath, [nextBin, "dev", "--turbopack"], {
    stdio: "inherit",
  });

  const shutdown = () => {
    if (nextProc && !nextProc.killed) nextProc.kill("SIGINT");
    if (dbProc && !dbProc.killed) dbProc.kill("SIGINT");
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  nextProc.on("exit", (code) => {
    if (dbProc && !dbProc.killed) dbProc.kill("SIGTERM");
    process.exit(code ?? 0);
  });
}

main();
