const { execSync } = require("child_process");
const { rm } = require("fs/promises");

console.log("Ensuring all dependencies are installed...");
try {
  execSync("npm install --include=dev --ignore-scripts --no-audit --no-fund", { stdio: "inherit" });
} catch (e) {
  console.warn("npm install warning (non-fatal):", e.message);
}

const { build: esbuild } = require("esbuild");
const { build: viteBuild } = require("vite");

const nativeExternals = [
  "path",
  "fs",
  "fs/promises",
  "crypto",
  "http",
  "https",
  "net",
  "tls",
  "os",
  "stream",
  "stream/web",
  "util",
  "events",
  "buffer",
  "url",
  "querystring",
  "zlib",
  "child_process",
  "worker_threads",
  "cluster",
  "dns",
  "dgram",
  "readline",
  "tty",
  "v8",
  "vm",
  "assert",
  "async_hooks",
  "perf_hooks",
  "string_decoder",
  "timers",
  "console",
  "process",
  "module",
  "pg-native",
  "bufferutil",
  "utf-8-validate",
  "cpu-features",
  "ssh2",
  "fsevents",
  "@sentry/node",
  "@sentry/profiling-node",
  "@sentry-internal/*",
  "@node-rs/argon2",
  "argon2",
];

async function buildAll() {
  await rm("dist", { recursive: true, force: true });

  console.log("building client...");
  await viteBuild({
    build: {
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            if (id.includes('node_modules')) {
              if (id.includes('recharts') || id.includes('d3-')) {
                return 'vendor-charts';
              }
              if (id.includes('date-fns')) {
                return 'vendor-date';
              }
              if (id.includes('docx') || id.includes('pdfkit') || id.includes('pdf')) {
                return 'vendor-documents';
              }
            }
          },
        },
      },
    },
  });

  console.log("building server...");
  await esbuild({
    entryPoints: ["server/index.ts"],
    platform: "node",
    bundle: true,
    format: "cjs",
    outfile: "dist/index.cjs",
    define: {
      "process.env.NODE_ENV": '"production"',
    },
    minify: true,
    sourcemap: false,
    external: nativeExternals,
    logLevel: "info",
  });

  console.log("Build completed successfully!");
}

buildAll().catch((err) => {
  console.error("Build failed:", err);
  process.exit(1);
});
