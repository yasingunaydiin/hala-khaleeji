/* Hala's service worker: keeps the whole app and the recordings on the device, so it
   works offline. The build (vite.config.js) fills in FILES and VERSION;
   a new deploy changes VERSION, which downloads the new files and drops the old ones.
   Recordings come in one folder per voice (audio/kw-m/...); only the learner's voice is kept,
   with the country voices of their sex for words typical of a country. The page says which voice. */
const VERSION='__VERSION__';
const FILES=__FILES__;
const CACHE='hala-'+VERSION,FONTS='hala-fonts',PREF='hala-voice';
const AUDIO=FILES.filter(f=>f.startsWith('/audio/')),SHELL=FILES.filter(f=>!f.startsWith('/audio/'));
const DEFAULT='kw-m';

/* the recordings one voice needs: its own folder, plus clips that only exist in other countries' folders of the same sex */
function audioFor(v){
  const sx=v.split('-')[1],own=new Set(AUDIO.filter(f=>f.split('/')[2]===v).map(f=>f.split('/')[3]));
  return AUDIO.filter(f=>{const[,,d,id]=f.split('/');return d===v||(d.endsWith('-'+sx)&&!own.has(id))});
}
const getVoice=async()=>{try{const r=await (await caches.open(PREF)).match('/voice');const v=r&&await r.text();return v&&AUDIO.some(f=>f.split('/')[2]===v)?v:DEFAULT}catch(e){return DEFAULT}};
/* download what is missing a few at a time (one that fails doesn't stop the rest), then drop other voices */
let LOADING=Promise.resolve();
const loadVoice=v=>LOADING=LOADING.then(async()=>{
  const c=await caches.open(CACHE),want=audioFor(v),keep=new Set(want);
  const have=new Set((await c.keys()).map(k=>new URL(k.url).pathname));
  const miss=want.filter(f=>!have.has(f));
  for(let i=0;i<miss.length;i+=24){if(await getVoice()!==v)return;await Promise.allSettled(miss.slice(i,i+24).map(f=>c.add(f)))}
  for(const f of have)if(f.startsWith('/audio/')&&!keep.has(f))await c.delete(f);
});

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await c.addAll(SHELL);
    await loadVoice(await getVoice());
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys())if(k.startsWith('hala-')&&k!==CACHE&&k!==FONTS&&k!==PREF)await caches.delete(k);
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
    /* the page: the saved copy straight away, so it opens offline too. The app is /; every other address is its own page
       (a dialect page like /emirati-arabic/, a topic page, /privacy/): its saved copy if it has one, else the network */
    const p=u.pathname,page=p==='/'?'/index.html':p.endsWith('/')?p+'index.html':p;
    e.respondWith(caches.match(page,{cacheName:CACHE}).then(r=>r||fetch(req).catch(()=>caches.match('/index.html',{cacheName:CACHE}))));
    return;
  }
  e.respondWith((async()=>{
    const hit=await caches.match(u.pathname,{cacheName:CACHE});
    if(hit)return req.headers.has('range')?ranged(req,hit):hit;
    return fetch(req);
  })());
});

/* the page says which voice the learner uses; the profile asks how much is saved for offline use */
self.addEventListener('message',e=>{
  const d=e.data||{};
  if(d.q==='voice'&&typeof d.v==='string'){
    const v=AUDIO.some(f=>f.split('/')[2]===d.v)?d.v:DEFAULT;
    e.waitUntil(caches.open(PREF).then(c=>c.put('/voice',new Response(v))).then(()=>loadVoice(v)));
    return;
  }
  if(d.q!=='status'||!e.ports[0])return;
  Promise.all([getVoice(),caches.open(CACHE).then(c=>c.keys())]).then(([v,ks])=>{const have=new Set(ks.map(k=>new URL(k.url).pathname)),want=audioFor(v);
    e.ports[0].postMessage({audio:want.filter(f=>have.has(f)).length,total:want.length,shell:SHELL.every(f=>have.has(f))})});
});
