import fs from "node:fs";

const args = process.argv.slice(2);
const limitArg = args.find((arg) => arg.startsWith("--limit="));
const urlArg = args.find((arg) => arg.startsWith("--url="));
const limit = limitArg?.split("=")[1] ?? "100";
const env = readEnvFile(".env.local");
const secret = process.env.CRON_SECRET ?? env.CRON_SECRET;
const baseUrl = urlArg?.split("=")[1] ?? process.env.SYNC_URL ?? "http://127.0.0.1:3001";

if (!secret) {
  console.error("Missing CRON_SECRET. Add it to .env.local or export it before running this script.");
  process.exit(1);
}

const endpoint = new URL("/api/admin/sync-gba-games", baseUrl);
endpoint.searchParams.set("limit", limit);

const response = await fetch(endpoint, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${secret}`,
  },
});
const body = await response.text();

console.log(body);

if (!response.ok) {
  process.exit(1);
}

function readEnvFile(path) {
  if (!fs.existsSync(path)) {
    return {};
  }

  return Object.fromEntries(
    fs
      .readFileSync(path, "utf8")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const index = line.indexOf("=");
        return [line.slice(0, index), line.slice(index + 1)];
      }),
  );
}
