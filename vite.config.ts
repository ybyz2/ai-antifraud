import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { videoManifest } from './scripts/video-manifest-plugin.ts';

export default defineConfig({
  base: './',
  plugins: [react(), videoManifest()],
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{ts,tsx}'],
    exclude: ['node_modules/**', 'dist/**'],
  },
});
