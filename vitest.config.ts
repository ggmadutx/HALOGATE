import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["packages/guard-sdk/tests/**/*.test.ts"],
    exclude: ["node_modules", "client"],
    testTimeout: 15000,
    hookTimeout: 10000,
  },
  resolve: {
    alias: {
      "@shared": path.resolve(__dirname, "./shared"),
      "@halogate/guard": path.resolve(__dirname, "./packages/guard-sdk/src/index.ts"),
    },
  },
});
