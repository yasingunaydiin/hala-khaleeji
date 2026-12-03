import { defineConfig } from 'vite';

// index.html at the project root is the entry; public/ is copied as-is into dist/.
export default defineConfig({
  build: { outDir: 'dist', emptyOutDir: true },
  server: { port: 8080 },
  preview: { port: 8080 },   // same port as dev, so the API key's website list covers both
});
