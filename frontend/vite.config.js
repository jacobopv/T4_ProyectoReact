import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  // El núcleo de React + MUI pesa ~570 kB (180 kB gzip); los módulos se cargan aparte (lazy)
  build: { chunkSizeWarningLimit: 700 },
  // Pruebas con Vitest: simulan el navegador con jsdom
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    css: false,
  },
});