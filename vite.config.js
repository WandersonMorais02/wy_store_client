import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
      strategies: "generateSW",

      manifest: {
        name: "Wy Store",
        short_name: "WyStore",
        description: "Wy Store - Sua loja online!",
        theme_color: "#ffcc00",
        background_color: "#ffffff",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "/vite.svg",
            sizes: "192x192",
            type: "image/svg",
          },
          {
            src: "/vite.svg",
            sizes: "512x512",
            type: "image/svg",
          },
        ],
      },

      workbox: {
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,

        runtimeCaching: [
          // 🔹 Cache de páginas (igual CRA)
          {
            urlPattern: ({ request }) => request.destination === "document",
            handler: "NetworkFirst",
          },

          // 🔹 Cache de JS/CSS
          {
            urlPattern: ({ request }) =>
              request.destination === "script" ||
              request.destination === "style",
            handler: "StaleWhileRevalidate",
          },

          // 🔹 Cache de imagens
          {
            urlPattern: ({ request }) => request.destination === "image",
            handler: "CacheFirst",
            options: {
              cacheName: "images",
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },

          // 🔹 Cache de API (offline parcial)
          {
            urlPattern: ({ url }) =>
              url.origin === "https://sua-api.com",
            handler: "NetworkFirst",
            options: {
              cacheName: "api-cache",
              networkTimeoutSeconds: 5,
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60,
              },
            },
          },
        ],
      },
    }),
  ],
});
