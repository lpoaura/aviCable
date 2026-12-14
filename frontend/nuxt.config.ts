import vuetify from 'vite-plugin-vuetify'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  // Keep the existing source layout with Nuxt 4.
  srcDir: '.',
  experimental: {
    defaults: {
      // Map data is mutated in place (including nested feature properties).
      useAsyncData: { deep: true },
    },
  },
  modules: ["@vite-pwa/nuxt", [
    "@pinia/nuxt",
    {
      autoImports: ["defineStore", "acceptHMRUpdate"],
    },
  ], "@nuxtjs/i18n", "@nuxt/eslint"],
  ssr: false,
  app: {
    head: {
      title: 'aviCable',
    }
  },
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Avifaune & cables aériens',
      short_name: 'aviCable',
      theme_color: '#0277bd',
      icons: [
        {
          src: 'pwa-192x192.png',
          sizes: '192x192',
          type: 'image/png',
        },
        {
          src: 'pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
        },
        {
          src: 'pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any maskable',
        },
      ],
    },
    workbox: {
      navigateFallback: "/",
      globPatterns: ["**/*.{js,css,html,json,ico,png,svg}"],
    },
    client: {
      installPrompt: true,
      // you don't need to include this: only for testing purposes
      // if enabling periodic sync for update use 1 hour or so (periodicSyncForUpdates: 3600)
      periodicSyncForUpdates: 20,
    },
    devOptions: {
      enabled: true,
      suppressWarnings: true,
      navigateFallbackAllowlist: [/^\/$/],
      type: 'module',
    },
  },

  vite: {
    plugins: [vuetify({ autoImport: true })],
    optimizeDeps: {
      // Keep overlays on the same stack in development (Vuetify 4).
      include: [
        'vuetify/components/VOverlay',
        'vuetify/components/VDialog',
        'vuetify/components/VMenu',
        'vuetify/components/VSelect',
        'vuetify/components/VTooltip',
      ],
    },
  },
  css: [
    "vuetify/styles",
    "~/assets/vuetify.css",
    "@mdi/font/css/materialdesignicons.min.css",
    "leaflet/dist/leaflet.css",
    "@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css",
    'leaflet.locatecontrol/dist/L.Control.Locate.min.css',
    "leaflet-geosearch/assets/css/leaflet.css"
  ],
  build: {
    transpile: ["vuetify", "leaflet-geoman"],
  },
  imports: {
    // Auto-import pinia stores defined in `~/stores`
    dirs: ["store"],
  },
  i18n: {
    locales: [
      { code: "en", language: "en-US", file: "en.json" },
      { code: "fr", language: "fr-FR", file: "fr.json" },
    ],

    defaultLocale: "fr",
    langDir: "locales",
  },
  runtimeConfig: {
    public: {
      baseURL: process.env.NUXT_PUBLIC_API_BASE || "http://localhost:8000",
    },
  },
  compatibilityDate: "2024-07-15",
});
