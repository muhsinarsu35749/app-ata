import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// In dev, the browser talks only to Vite (port 5173). Vite forwards /api/* to the API on :3000,
// so a phone on the same Wi-Fi just opens http://<laptop-ip>:5173 — no API URL to configure.
const API_TARGET = process.env.API_TARGET ?? "http://localhost:3000";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["apple-touch-icon.png"],
      manifest: {
        name: "app-ata",
        short_name: "app-ata",
        description: "ATA class messenger: channels, attendance, tasks, points",
        theme_color: "#14213D",
        background_color: "#F7F6F1",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "pwa-192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512.png", sizes: "512x512", type: "image/png" },
          { src: "pwa-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // Never cache API calls or the realtime socket in the service worker.
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  server: {
    proxy: {
      "/api/socket.io": {
        target: API_TARGET,
        ws: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
      "/api": {
        target: API_TARGET,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
