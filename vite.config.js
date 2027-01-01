import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Pull our custom push + notificationclick handlers into the
      // Workbox-generated service worker. Keeps generateSW (precache,
      // auto-update) intact while adding Web Push support. push-sw.js
      // lives in public/ so it's served at the site root.
      workbox: {
        importScripts: ['push-sw.js'],
      },
      manifest: {
        name: 'PlantSaathi',
        short_name: 'PlantSaathi',
        description: 'AI plant care app for Indian plant lovers',
        theme_color: '#1D9E75',
        background_color: '#FAFAF7',
        display: 'standalone',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
    }),
  ],
  server: {
    port: 5174,
    strictPort: true,
    // Forward /api/* to the live production PHP proxies on Hostinger
    // during local dev. Keeps weather, geocode, and claude-proxy
    // working at localhost without needing a local PHP server.
    // Production uses same-origin /api/* — no proxy needed there.
    proxy: {
      '/api': {
        target: 'https://plantsaathi.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
