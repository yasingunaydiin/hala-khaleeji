import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

/* After the build, write dist/sw.js: the service worker (src/pwa/sw.js) with the list of
   every built file and a version made from their contents, so the app works offline. */
function serviceWorker() {
  return {
    name: 'hala-service-worker',
    apply: 'build',
    closeBundle() {
      const dist = 'dist', files = [];
      const walk = d => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : files.push(p); } };
      walk(dist);
      const keep = files.filter(p => !/\/sw\.js$|\/\.|^dist\/(og\.jpg|robots\.txt|sitemap\.xml)$|^dist\/email\//.test(p)).sort();  /* not needed offline: link previews, crawler files, email images */
      const hash = createHash('sha1');
      for (const p of keep) hash.update(p).update(readFileSync(p));
      const list = keep.map(p => "/" + relative(dist, p).split("\\").join("/"));
      const sw = readFileSync('src/pwa/sw.js', 'utf8')
        .replace("'__VERSION__'", JSON.stringify(hash.digest('hex').slice(0, 12)))
        .replace('__FILES__', JSON.stringify(list));
      writeFileSync(join(dist, 'sw.js'), sw);
    },
  };
}

// index.html at the project root is the entry; public/ is copied as-is into dist/.
export default defineConfig({
  plugins: [serviceWorker()],
  build: { outDir: 'dist', emptyOutDir: true },
  server: { port: 8080 },
  preview: { port: 8080 },   // same port as dev, so the API key's website list covers both
});
