import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { dialectPages, PAGE_URLS } from './tools/pages.js';
import { legalPages } from './tools/legal.js';
import { topicPages, TOPIC_URLS } from './tools/topics.js';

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
      const forSearch = new Set(TOPIC_URLS.map(u => 'dist/' + new URL(u).pathname.slice(1) + 'index.html'));
      const keep = files.filter(p => !/\/sw\.js$|\/\.|^dist\/(og\.jpg|robots\.txt|sitemap\.xml)$|^dist\/email\//.test(p) && !forSearch.has(p.split('\\').join('/'))).sort();  /* not needed offline: link previews, crawler files, email images, the topic and hub pages */
      const hash = createHash('sha1');
      for (const p of keep) hash.update(p).update(readFileSync(p));
      const list = [], audio = {};   /* recordings: {voice: {clip: start of its sha1}}, so a deploy only downloads clips that changed */
      for (const p of keep) {
        const f = '/' + relative(dist, p).split('\\').join('/'), m = /^\/audio\/([^/]+)\/([^/]+)\.m4a$/.exec(f);
        if (m) (audio[m[1]] = audio[m[1]] || {})[m[2]] = createHash('sha1').update(readFileSync(p)).digest('hex').slice(0, 8);
        else list.push(f);
      }
      const sw = readFileSync('src/pwa/sw.js', 'utf8')
        .replace("'__VERSION__'", JSON.stringify(hash.digest('hex').slice(0, 12)))
        .replace('__FILES__', JSON.stringify(list))
        .replace('__AUDIO__', JSON.stringify(audio));
      writeFileSync(join(dist, 'sw.js'), sw);
    },
  };
}

/* The dialect, topic and hub pages for search engines (tools/pages.js, tools/topics.js) and the privacy and account deletion pages (tools/legal.js):
   written into the build, and served on the dev server */
const allPages = async () => [...await dialectPages(), ...await topicPages(), ...legalPages()];
function pages() {
  return {
    name: 'hala-dialect-pages',
    async generateBundle() {
      for (const [fileName, source] of await allPages()) this.emitFile({ type: 'asset', fileName, source });
      /* the sitemap: the homepage, the hub, the dialect pages and the topic pages, so a new page is listed without editing it by hand */
      const urls = ['https://learnkhaleeji.com/', ...TOPIC_URLS.slice(0, 1), ...PAGE_URLS, ...TOPIC_URLS.slice(1)];
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n` });
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const m = /^\/([a-z-]+)\/?(index\.html)?$/.exec((req.url || '').split('?')[0]);
        if (!m) return next();
        const all = await allPages(), p = all.find(([f]) => f === m[1] + '/index.html');
        if (!p) return next();
        if (!req.url.split('?')[0].endsWith('/') && !m[2]) { res.statusCode = 301; res.setHeader('Location', '/' + m[1] + '/'); return res.end(); }
        res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(p[1]);
      });
    },
  };
}

// index.html at the project root is the entry, with units.html beside it; public/ is copied as-is into dist/.
export default defineConfig({
  plugins: [pages(), serviceWorker()],
  /* units.html: the unit preview, live at /units.html so people can check lessons (not linked, not listed by search engines) */
  build: { outDir: 'dist', emptyOutDir: true, rollupOptions: { input: { main: 'index.html', units: 'units.html' } } },
  server: { port: 8080 },
  preview: { port: 8080 },   // same port as dev, so the API key's website list covers both
});
