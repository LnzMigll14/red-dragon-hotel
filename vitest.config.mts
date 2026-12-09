import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true }, // so tests can import "@/lib/..."
  test: { include: ["tests/unit/**/*.test.ts"] },
});
