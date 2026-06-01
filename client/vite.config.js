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
  server: {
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
