import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Dev only: scan every source file for dependencies at startup. Routes are
  // lazy-loaded, so without this Vite discovers a page's packages the first
  // time you open it, re-bundles them and force-reloads the whole page
  // ("first click hard-refreshes, second click is fine").
  optimizeDeps: {
    entries: ["index.html", "src/**/*.{js,jsx}"],
  },
  server: {
    // Pre-transform all pages when the dev server starts so the first visit to
    // any route is already warm.
    warmup: {
      clientFiles: ["./src/pages/**/*.jsx", "./src/components/**/*.jsx"],
    },
    // Proxy /api to the backend so the browser sees a single origin in dev.
    // Same-origin keeps the session cookie first-party → survives refresh.
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4173,
    host: "0.0.0.0",
    // App runs behind Coolify's trusted reverse proxy, so the host check adds
    // no security — allow all hosts to avoid per-domain whitelist breakage.
    allowedHosts: true,
  },
});
