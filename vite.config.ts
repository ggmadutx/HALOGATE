import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

export default defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer(),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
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
          if (id.includes('node_modules')) {
            // React ecosystem
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router') || id.includes('wouter')) {
              return 'vendor-react';
            }
            // Tanstack Query (formerly React Query)
            if (id.includes('@tanstack')) {
              return 'vendor-tanstack';
            }
            // UI libraries (Radix UI components)
            if (id.includes('@radix-ui')) {
              return 'vendor-ui';
            }
            // Chart libraries
            if (id.includes('recharts') || id.includes('d3-')) {
              return 'vendor-charts';
            }
            // Date libraries
            if (id.includes('date-fns')) {
              return 'vendor-date';
            }
            // Diff library
            if (id.includes('diff')) {
              return 'vendor-diff';
            }
            // PDF/document libraries
            if (id.includes('docx') || id.includes('pdfkit') || id.includes('pdf')) {
              return 'vendor-documents';
            }
            // All other node_modules
            return 'vendor';
          }

          // Application code chunking by feature
          // Crypto/blockchain pages
          if (id.includes('/pages/') && (
            id.includes('Crypto') ||
            id.includes('Chain') ||
            id.includes('Blockchain') ||
            id.includes('VASP') ||
            id.includes('Travel')
          )) {
            return 'app-crypto';
          }

          // Audit/compliance pages
          if (id.includes('/pages/') && (
            id.includes('Audit') ||
            id.includes('Compliance') ||
            id.includes('DPIA') ||
            id.includes('Assessment')
          )) {
            return 'app-audit';
          }

          // Policy management pages
          if (id.includes('/pages/') && (
            id.includes('Policy') ||
            id.includes('Template')
          )) {
            return 'app-policies';
          }

          // Incident management pages
          if (id.includes('/pages/') && (
            id.includes('Incident') ||
            id.includes('Breach')
          )) {
            return 'app-incidents';
          }

          // Training pages
          if (id.includes('/pages/') && id.includes('Training')) {
            return 'app-training';
          }
        },
      },
    },
    // Enable minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.log in production
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info', 'console.debug', 'console.trace'], // Remove specific console methods
      },
    },
    // Warn on chunks larger than 1MB
    chunkSizeWarningLimit: 1000,
    // Source maps for production debugging (can be disabled for smaller builds)
    sourcemap: false,
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
