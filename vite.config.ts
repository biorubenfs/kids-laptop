import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

declare const process: { env: Record<string, string | undefined> };

export default defineConfig({
  // En GitHub Pages la app vive en /<repo>/; el workflow pasa BASE_PATH.
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Mi Ordenador Mágico',
        short_name: 'Ordenador Mágico',
        description: 'Juegos de letras, sonidos y números para peques de 4 y 5 años',
        lang: 'es',
        display: 'fullscreen',
        background_color: '#E8EEFB',
        theme_color: '#2F55D4',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2,mp3,ogg,json}'] },
    }),
  ],
});
