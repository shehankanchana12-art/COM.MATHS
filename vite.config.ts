import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base: './'` keeps assets relative, so the same build works on
// https://<user>.github.io/COM.MATHS/ and on a local dev server.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', chunkSizeWarningLimit: 1600 },
});
