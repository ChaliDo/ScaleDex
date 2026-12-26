import {
  defineConfig,
} from "vite";

import react from "@vitejs/plugin-react";

import {
  VitePWA,
} from "vite-plugin-pwa";


export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType:
        "autoUpdate",

      injectRegister:
        "auto",

      includeAssets: [
        "images/icons/scaledex-icon-32.png",
        "images/icons/scaledex-icon-64.png",
        "images/icons/scaledex-icon-192.png",
        "images/icons/scaledex-icon-512.png",
        "images/branding/scaledex-logo.png",
      ],

      manifest: {
        name:
          "ScaleDex - Pokémon Scale World Collection Tracker",

        short_name:
          "ScaleDex",

        description:
          "Track your Pokémon Scale World figures, packages, sets and collection progress.",

        start_url:
          "/",

        scope:
          "/",

        display:
          "standalone",

        orientation:
          "any",

        background_color:
          "#f7f2ee",

        theme_color:
          "#e7351c",

        lang:
          "en",

        categories: [
          "utilities",
          "lifestyle",
        ],

        icons: [
          {
            src:
              "/images/icons/scaledex-icon-192.png",

            sizes:
              "192x192",

            type:
              "image/png",

            purpose:
              "any",
          },

          {
            src:
              "/images/icons/scaledex-icon-512.png",

            sizes:
              "512x512",

            type:
              "image/png",

            purpose:
              "any",
          },
        ],
      },

      workbox: {
        cleanupOutdatedCaches:
          true,

        clientsClaim:
          true,

        skipWaiting:
          true,

        maximumFileSizeToCacheInBytes:
          5 * 1024 * 1024,

        navigateFallback:
          "/index.html",

        globPatterns: [
          "**/*.{js,css,html,png,jpg,jpeg,webp,svg,json}",
        ],

        runtimeCaching: [
          {
            urlPattern: /^https:\/\/ik\.imagekit\.io\/[^/]+\/scaledex\/(?:boxes|figures|packages)\//,
            handler: "CacheFirst",
            options: {
              cacheName: "scaledex-imagekit-catalog-v1",
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 250, maxAgeSeconds: 60 * 60 * 24 * 30, purgeOnQuotaError: true },
            },
          },
          {
            urlPattern: /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/(?:v[0-9]+\/)?scaledex\/(?:boxes|figures|packages)\//,
            handler: "CacheFirst",
            options: {
              cacheName: "scaledex-catalog-images-v1",
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 250, maxAgeSeconds: 60 * 60 * 24 * 30, purgeOnQuotaError: true },
            },
          },
          {
            urlPattern:
              /^https:\/\/firestore\.googleapis\.com\/.*/i,

            handler:
              "NetworkFirst",

            options: {
              cacheName:
                "scaledex-firestore",

              networkTimeoutSeconds:
                10,

              expiration: {
                maxEntries:
                  50,

                maxAgeSeconds:
                  60 * 60 * 24,
              },
            },
          },

          {
            urlPattern:
              /^https:\/\/www\.googleapis\.com\/.*/i,

            handler:
              "NetworkFirst",

            options: {
              cacheName:
                "scaledex-google-apis",

              networkTimeoutSeconds:
                10,

              expiration: {
                maxEntries:
                  30,

                maxAgeSeconds:
                  60 * 60 * 24,
              },
            },
          },
        ],
      },
    }),
  ],
});
