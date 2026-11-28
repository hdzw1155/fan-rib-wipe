import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    lib: {
      entry: {
        'fan-rib-wipe': resolve(__dirname, 'src/index.ts'),
        react: resolve(__dirname, 'src/adapters/react.tsx'),
        vue: resolve(__dirname, 'src/adapters/vue.ts'),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: ['react', 'react/jsx-runtime', 'vue'],
      output: {
        assetFileNames: (assetInfo) =>
          assetInfo.name?.endsWith('.css') || assetInfo.names?.some((n) => n.endsWith('.css'))
            ? 'style.css'
            : 'assets/[name][extname]',
      },
    },
    sourcemap: true,
    emptyOutDir: false,
  },
});
