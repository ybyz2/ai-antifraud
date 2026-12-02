import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { videoManifest } from './scripts/video-manifest-plugin.ts';
import { woff2OnlyFontsource } from './scripts/fontsource-woff2-only-plugin.ts';

export default defineConfig({
  base: './',
  plugins: [woff2OnlyFontsource(), react(), videoManifest()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('react-dom') || id.includes('react-router') || /[/\\]react[/\\]/.test(id)) {
            return 'vendor-react';
          }
          if (id.includes('motion') || id.includes('framer-motion')) {
            return 'vendor-motion';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{ts,tsx}'],
    exclude: ['node_modules/**', 'dist/**'],
  },
});
