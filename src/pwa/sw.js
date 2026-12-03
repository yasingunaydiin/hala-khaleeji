/* Hala's service worker: keeps the whole app and every recording on the device, so it
   works offline once installed. The build (vite.config.js) fills in FILES and VERSION;
   a new deploy changes VERSION, which downloads the new files and drops the old ones. */
const VERSION='__VERSION__';
const FILES=__FILES__;
const CACHE='hala-'+VERSION,FONTS='hala-fonts';
const AUDIO=FILES.filter(f=>f.startsWith('/audio/')),SHELL=FILES.filter(f=>!f.startsWith('/audio/'));

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await c.addAll(SHELL);
    /* recordings: a few at a time, and one that fails to download doesn't stop the rest */
    for(let i=0;i<AUDIO.length;i+=24)await Promise.allSettled(AUDIO.slice(i,i+24).map(f=>c.add(f)));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys())if(k.startsWith('hala-')&&k!==CACHE&&k!==FONTS)await caches.delete(k);
    await self.clients.claim();
  })());
});

/* audio players ask for byte ranges (Safari always does): answer from the saved file */
async function ranged(req,res){
  const m=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||'');if(!m)return res;
  const buf=await res.arrayBuffer(),n=buf.byteLength;
  let a=m[1]===''?Math.max(0,n-(+m[2])):+m[1],b=m[1]!==''&&m[2]!==''?Math.min(+m[2],n-1):n-1;
  if(a>=n)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${n}`}});
  return new Response(buf.slice(a,b+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mp4','Content-Range':`bytes ${a}-${b}/${n}`,'Content-Length':String(b-a+1),'Accept-Ranges':'bytes'}});
}

self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  /* fonts: use the saved copy, refresh it in the background */
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(FONTS).then(async c=>{const hit=await c.match(req);
      const net=fetch(req).then(r=>{if(r.ok||r.type==='opaque')c.put(req,r.clone());return r}).catch(()=>hit);
      return hit||net}));
    return;
  }
  /* only this site's own files; Firebase's /__/ pages always go to the network */
  if(u.origin!==location.origin||u.pathname.startsWith('/__/'))return;
  if(req.mode==='navigate'){
    /* the page: the saved copy straight away, so it opens offline too */
    e.respondWith(caches.match('/index.html',{cacheName:CACHE}).then(r=>r||fetch(req)));
    return;
  }
  e.respondWith((async()=>{
    const hit=await caches.match(u.pathname,{cacheName:CACHE});
    if(hit)return req.headers.has('range')?ranged(req,hit):hit;
    return fetch(req);
  })());
});

/* the profile asks how much is saved for offline use */
self.addEventListener('message',e=>{
  if(!e.data||e.data.q!=='status'||!e.ports[0])return;
  caches.open(CACHE).then(c=>c.keys()).then(ks=>{const have=new Set(ks.map(k=>new URL(k.url).pathname));
    e.ports[0].postMessage({audio:AUDIO.filter(f=>have.has(f)).length,total:AUDIO.length,shell:SHELL.every(f=>have.has(f))})});
});
