import { defineConfig } from 'vite';

// index.html at the project root is the entry; public/ is copied as-is into dist/.
export default defineConfig({
  build: { outDir: 'dist', emptyOutDir: true },
  server: { port: 8080 },
});
