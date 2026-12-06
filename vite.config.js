import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  root: 'frontend',
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./frontend/src', import.meta.url)),
    },
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
       '/ws': { target: 'http://localhost:3000', ws: true },
       /* Vite przechwytuje każde zapytanie zaczynające się od ścieżki /ws np. localhost:5173/ws
       i przekazuję ruch z localhost:5173/ws na http://localhost:3000/ws,
        a dzięki ws: true , obsługuję zdarzenia upgrade 
      upgrade oraz utrzymuje otwarty dwukierunkowy tunel między przeglądarką a backendem. */
    },
  },
})
