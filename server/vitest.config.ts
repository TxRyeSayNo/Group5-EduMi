import { defineConfig } from "vitest/config";
import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.resolve(__dirname, ".env.test"), override: true });

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    fileParallelism: false,
    globalSetup: ["./tests/globalSetup.ts"],
    env: {
      DATABASE_URL: process.env.DATABASE_URL || "file:./test.db",
    },
  },
});
