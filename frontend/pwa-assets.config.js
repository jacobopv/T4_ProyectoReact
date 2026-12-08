import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// Genera los íconos de la PWA a partir de public/logo.svg:  npm run generate-pwa-assets
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    // Ícono "maskable" (Android lo recorta en círculo o gota): fondo verde del tema
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: '#2e7d32' } },
    // Ícono de iPhone/iPad: no admite transparencia
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: '#2e7d32' } },
  },
  images: ['public/logo.svg'],
});
