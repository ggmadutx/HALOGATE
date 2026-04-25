import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["server/tests/**/*.test.ts", "server/compliance-controls/**/*.test.ts"],
    exclude: ["node_modules", "client"],
    setupFiles: ["./server/tests/setup.ts"],
    testTimeout: 10000, // 10 seconds for integration tests
    hookTimeout: 10000,
  },
  resolve: {
    alias: {
      "@shared": path.resolve(__dirname, "./shared"),
    },
  },
});
