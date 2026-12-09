import { execSync } from "node:child_process";
import path from "node:path";
import dotenv from "dotenv";

export function setup() {
  const serverDir = path.resolve(__dirname, "..");
  dotenv.config({ path: path.resolve(serverDir, ".env.test"), override: true });

  const testDbUrl = process.env.DATABASE_URL || "file:./test.db";
  if (testDbUrl.includes("dev.db")) {
    throw new Error("Refusing to run tests against dev.db! Check server/.env.test.");
  }

  execSync("npx --no-install prisma migrate deploy", {
    cwd: serverDir,
    env: {
      ...process.env,
      DATABASE_URL: testDbUrl,
      npm_config_update_notifier: "false",
    },
    stdio: "ignore",
  });
}
