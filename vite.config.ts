import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The app lives in `app/`; the repository root is what GitHub Pages publishes
// (branch source: main / root). `scripts/publish-root.mjs` copies the built
// output to the root, so both the branch-based Pages site and the Actions
// artifact serve the same files. `base: './'` keeps every asset relative.
export default defineConfig({
  root: 'app',
  base: './',
  plugins: [react()],
  build: { outDir: '../dist', emptyOutDir: true, chunkSizeWarningLimit: 1600 },
  server: { host: '0.0.0.0', port: 3000 },
});
