import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  root: resolve(__dirname, 'demo'),
  base: './',
  build: {
    outDir: resolve(__dirname, 'demo-dist'),
    emptyOutDir: true,
  },
  resolve: {
    alias: {
      'fan-rib-wipe/style.css': resolve(__dirname, 'src/core/styles.css'),
      'fan-rib-wipe': resolve(__dirname, 'src/index.ts'),
    },
  },
});
