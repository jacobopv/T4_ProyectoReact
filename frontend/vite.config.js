import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // PWA: genera el manifiesto (manifest.webmanifest) y el Service Worker (sw.js) al hacer el build
    VitePWA({
      // 'prompt': cuando hay una versión nueva, la app pregunta antes de actualizarse
      registerType: 'prompt',
      includeAssets: ['favicon.ico', 'favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        id: '/',
        name: 'Finanzas Personales',
        short_name: 'Finanzas',
        description: 'Administra tus ingresos, gastos, categorías y presupuestos mensuales.',
        lang: 'es',
        start_url: '/dashboard',
        scope: '/',
        display: 'standalone',
        theme_color: '#2e7d32',
        background_color: '#ffffff',
        categories: ['finance', 'productivity'],
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        // Accesos directos al mantener presionado el ícono de la app instalada
        shortcuts: [
          { name: 'Dashboard', url: '/dashboard', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] },
          { name: 'Movimientos', url: '/transactions', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] },
        ],
      },
      workbox: {
        // Caché de recursos estáticos: JS, CSS, HTML, íconos y fuentes
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // Rutas de React Router (/dashboard, /transactions...) funcionan sin conexión
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        // Los datos de la API NO se guardan en caché: son privados y deben estar al día
      },
    }),
  ],
  server: { port: 5173 },
  // El núcleo de React + MUI pesa ~570 kB (180 kB gzip); los módulos se cargan aparte (lazy)
  build: { chunkSizeWarningLimit: 700 },
  // Pruebas con Vitest: simulan el navegador con jsdom
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    css: false,
    // margen para las páginas que se cargan bajo demanda (lazy) en equipos lentos
    testTimeout: 15000,
    // En las pruebas, el módulo virtual de la PWA se reemplaza por un sustituto
    alias: {
      'virtual:pwa-register/react': fileURLToPath(new URL('./src/test/mocks/pwa-register.js', import.meta.url)),
    },
  },
});
