import { defineConfig, type PluginOption } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

async function loadOptionalPlugin(
  spec: string,
  factoryName?: string,
): Promise<PluginOption | null> {
  try {
    const mod: any = await import(spec);
    const factory =
      (factoryName && typeof mod?.[factoryName] === "function" && mod[factoryName]) ||
      (typeof mod?.default === "function" && mod.default) ||
      null;
    return factory ? (factory() as PluginOption) : null;
  } catch (err: any) {
    console.warn(
      `[vite.config] Optional plugin "${spec}" not loaded: ${err?.message ?? err}`,
    );
    return null;
  }
}

const runtimeErrorPlugin = await loadOptionalPlugin(
  "@replit/vite-plugin-runtime-error-modal",
);

const replitDevPlugins =
  process.env.NODE_ENV !== "production" && process.env.REPL_ID !== undefined
    ? (
        await Promise.all([
          loadOptionalPlugin("@replit/vite-plugin-cartographer", "cartographer"),
          loadOptionalPlugin("@replit/vite-plugin-dev-banner", "devBanner"),
        ])
      ).filter((p): p is PluginOption => p !== null)
    : [];

export default defineConfig({
  plugins: [
    react(),
    ...(runtimeErrorPlugin ? [runtimeErrorPlugin] : []),
    ...replitDevPlugins,
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    // Bundle size optimizations
    rollupOptions: {
      output: {
        // Manual chunk splitting for better caching and parallel loading
        manualChunks: (id) => {
          // Vendor chunks - separate large dependencies
          if (id.includes("node_modules")) {
            // React ecosystem
            if (
              id.includes("react") ||
              id.includes("react-dom") ||
              id.includes("react-router") ||
              id.includes("wouter")
            ) {
              return "vendor-react";
            }
            // Tanstack Query (formerly React Query)
            if (id.includes("@tanstack")) {
              return "vendor-tanstack";
            }
            // UI libraries (Radix UI components)
            if (id.includes("@radix-ui")) {
              return "vendor-ui";
            }
            // Chart libraries
            if (id.includes("recharts") || id.includes("d3-")) {
              return "vendor-charts";
            }
            // Date libraries
            if (id.includes("date-fns")) {
              return "vendor-date";
            }
            // Diff library
            if (id.includes("diff")) {
              return "vendor-diff";
            }
            // PDF/document libraries
            if (id.includes("docx") || id.includes("pdfkit") || id.includes("pdf")) {
              return "vendor-documents";
            }
            // All other node_modules
            return "vendor";
          }

          // Application code chunking by feature
          // Crypto/blockchain pages
          if (
            id.includes("/pages/") &&
            (id.includes("Crypto") ||
              id.includes("Chain") ||
              id.includes("Blockchain") ||
              id.includes("VASP") ||
              id.includes("Travel"))
          ) {
            return "app-crypto";
          }

          // Audit/compliance pages
          if (
            id.includes("/pages/") &&
            (id.includes("Audit") ||
              id.includes("Compliance") ||
              id.includes("DPIA") ||
              id.includes("Assessment"))
          ) {
            return "app-audit";
          }

          // Policy management pages
          if (id.includes("/pages/") && (id.includes("Policy") || id.includes("Template"))) {
            return "app-policies";
          }

          // Incident management pages
          if (id.includes("/pages/") && (id.includes("Incident") || id.includes("Breach"))) {
            return "app-incidents";
          }

          // Training pages
          if (id.includes("/pages/") && id.includes("Training")) {
            return "app-training";
          }

          // Privacy/consent pages
          if (
            id.includes("/pages/") &&
            (id.includes("Privacy") ||
              id.includes("Consent") ||
              id.includes("DSAR") ||
              id.includes("DataSubject") ||
              id.includes("DataMap") ||
              id.includes("RoPA"))
          ) {
            return "app-privacy";
          }

          // Security pages
          if (
            id.includes("/pages/") &&
            (id.includes("Security") ||
              id.includes("KMS") ||
              id.includes("Encryption") ||
              id.includes("Vendor") ||
              id.includes("ThirdParty"))
          ) {
            return "app-security";
          }

          // Risk/governance pages
          if (
            id.includes("/pages/") &&
            (id.includes("Risk") ||
              id.includes("Governance") ||
              id.includes("Control") ||
              id.includes("Maturity") ||
              id.includes("SOC"))
          ) {
            return "app-risk";
          }

          // Evidence/certification pages
          if (
            id.includes("/pages/") &&
            (id.includes("Evidence") ||
              id.includes("Certification") ||
              id.includes("ReadinessPath"))
          ) {
            return "app-evidence";
          }

          // Admin/partner portal pages
          if (
            id.includes("/pages/") &&
            (id.includes("Admin") || id.includes("Partner") || id.includes("Halogate"))
          ) {
            return "app-portals";
          }

          // Automation/workflow pages
          if (
            id.includes("/pages/") &&
            (id.includes("Automation") || id.includes("Workflow") || id.includes("Playbook"))
          ) {
            return "app-automation";
          }

          // AI/analytics pages
          if (
            id.includes("/pages/") &&
            (id.includes("/ai/") ||
              id.includes("AIAgent") ||
              id.includes("AIAssistant") ||
              id.includes("AIGovernance") ||
              id.includes("AIMonitoring") ||
              id.includes("AIRecommendation") ||
              id.includes("AITrust"))
          ) {
            return "app-ai";
          }

          // Analytics pages
          if (id.includes("/pages/analytics/")) {
            return "app-analytics";
          }

          // Healthcare/regulatory pages
          if (
            id.includes("/pages/") &&
            (id.includes("Healthcare") || id.includes("/regulatory/"))
          ) {
            return "app-regulatory";
          }

          // Onboarding/guides/guidance pages
          if (
            id.includes("/pages/") &&
            (id.includes("/onboarding/") ||
              id.includes("/guides/") ||
              id.includes("/guidance/") ||
              id.includes("/demos/"))
          ) {
            return "app-onboarding";
          }

          // Public/marketing pages
          if (id.includes("/pages/public/")) {
            return "app-public";
          }

          // Settings/integrations pages
          if (
            id.includes("/pages/") &&
            (id.includes("/settings/") || id.includes("/integrations/"))
          ) {
            return "app-settings";
          }

          // Shared UI components
          if (id.includes("/components/ui/")) {
            return "app-ui";
          }

          // Shared non-UI components
          if (id.includes("/components/") && !id.includes("/components/ui/")) {
            return "app-components";
          }
        },
      },
    },
    // Enable minification
    minify: "terser",
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.log in production
        drop_debugger: true,
        pure_funcs: ["console.log", "console.info", "console.debug", "console.trace"], // Remove specific console methods
      },
    },
    // Warn on chunks larger than 1MB
    chunkSizeWarningLimit: 1500,
    // Source maps for production debugging (can be disabled for smaller builds)
    sourcemap: false,
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
  optimizeDeps: {
    // Pre-bundle the libraries every page touches. This makes the first
    // request deterministic and — critically — prevents Vite from doing a
    // mid-session "optimized dependencies changed. reloading" pass that
    // can leave a page holding two different React instances and throw
    // "Invalid hook call" (e.g. CustomerHealthDashboard crash on 2026-04-20).
    include: [
      "react",
      "react-dom",
      "react-dom/client",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "@tanstack/react-query",
      "wouter",
      "lucide-react",
    ],
    // Tailwind plugins are consumed by tailwind.config.ts at CSS build time
    // only; they are never imported by app JS. Excluding them stops Vite
    // from speculatively bundling them as JS deps and triggering reloads.
    exclude: ["tailwindcss-animate", "@tailwindcss/typography"],
  },
});
