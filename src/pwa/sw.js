/* Hala's service worker: keeps the whole app and the learner's recordings on the device, so it
   works offline. The build (vite.config.js) fills in FILES, CLIPS and VERSION;
   a new deploy changes VERSION, which downloads the new app files and drops the old ones.
   Recordings have a cache of their own that stays between deploys: each is saved under its address plus the
   start of its sha1 (?h=...), so only new and re-recorded clips are downloaded. They are only downloaded once the page
   says which voice a learner uses; visitors who haven't picked a dialect download none.
   They come in one folder per voice (audio/kw-m/...); only the learner's voice is kept,
   with the country voices of their sex for words typical of a country. */
const VERSION='__VERSION__';
const SHELL=__FILES__;
const CLIPS=__AUDIO__;
const CACHE='hala-'+VERSION,FONTS='hala-fonts',PREF='hala-voice',SOUND='hala-audio';
const DEFAULT='kw-m';
/* the address a recording is saved under, or '' if there is no such recording */
const clipKey=p=>{const m=/^\/audio\/([^/]+)\/([^/]+)\.m4a$/.exec(p),h=m&&CLIPS[m[1]]&&CLIPS[m[1]][m[2]];return h?p+'?h='+h:''};

/* the recordings one voice needs: its own folder, plus clips that only exist in other countries' folders of the same sex */
function audioFor(v){
  const sx=v.split('-')[1],out=[];
  for(const d in CLIPS)if(d===v||d.endsWith('-'+sx))for(const id in CLIPS[d])if(d===v||!CLIPS[v][id])out.push(clipKey(`/audio/${d}/${id}.m4a`));
  return out;
}
/* the learner's voice, or '' while nobody on this device has picked a dialect */
const getVoice=async()=>{try{const r=await (await caches.open(PREF)).match('/learner');const v=r?await r.text():'';return CLIPS[v]?v:''}catch(e){return''}};
const saved=async c=>new Set((await c.keys()).map(k=>{const u=new URL(k.url);return u.pathname+u.search}));
/* download what is missing a few at a time (one that fails doesn't stop the rest) */
let LOADING=Promise.resolve();
const loadVoice=v=>LOADING=LOADING.then(async()=>{
  const c=await caches.open(SOUND),have=await saved(c),miss=audioFor(v).filter(f=>!have.has(f));
  for(let i=0;i<miss.length;i+=24){if(await getVoice()!==v)return;await Promise.allSettled(miss.slice(i,i+24).map(f=>c.add(f)))}
}).catch(()=>{});
/* drop other voices and old recordings. Not while a newer version is being installed: it may just have saved its own clips here */
async function prune(){
  const v=await getVoice(),r=self.registration;if(!v||r.installing||r.waiting)return;
  const c=await caches.open(SOUND),keep=new Set(audioFor(v));
  for(const f of await saved(c))if(!keep.has(f))await c.delete(f);
}
/* before December 2026 the recordings were saved with the app files, in a cache that each deploy replaced: move them over
   instead of downloading them again, but only those that are still the current recording */
async function moveOld(){
  const c=await caches.open(SOUND),have=await saved(c);
  for(const k of await caches.keys()){
    if(!k.startsWith('hala-')||[CACHE,FONTS,PREF,SOUND].includes(k))continue;
    const old=await caches.open(k),qs=(await old.keys()).filter(q=>{const f=clipKey(new URL(q.url).pathname);return f&&!have.has(f)});
    for(let i=0;i<qs.length;i+=24)await Promise.allSettled(qs.slice(i,i+24).map(async q=>{
      const res=await old.match(q),f=clipKey(new URL(q.url).pathname);
      const sum=[...new Uint8Array(await crypto.subtle.digest('SHA-1',await res.clone().arrayBuffer()))].map(b=>b.toString(16).padStart(2,'0')).join('');
      if(f.endsWith('?h='+sum.slice(0,8)))await c.put(f,res);
    }));
  }
}

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await c.addAll(SHELL);
    await moveOld().catch(()=>{});
    const v=await getVoice();if(v)await loadVoice(v);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys())if(k.startsWith('hala-')&&![CACHE,FONTS,PREF,SOUND].includes(k))await caches.delete(k);
    await self.clients.claim();
    await prune().catch(()=>{});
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
    const f=clipKey(u.pathname),hit=f?await caches.match(f,{cacheName:SOUND}):await caches.match(u.pathname,{cacheName:CACHE});
    if(hit)return req.headers.has('range')?ranged(req,hit):hit;
    return fetch(req);
  })());
});

/* the page says which voice the learner uses; the profile asks how much is saved for offline use */
self.addEventListener('message',e=>{
  const d=e.data||{};
  if(d.q==='voice'&&typeof d.v==='string'){
    const v=CLIPS[d.v]?d.v:DEFAULT;
    e.waitUntil(caches.open(PREF).then(c=>c.put('/learner',new Response(v))).then(()=>loadVoice(v)).then(prune).catch(()=>{}));
    return;
  }
  if(d.q!=='status'||!e.ports[0])return;
  Promise.all([getVoice(),caches.open(CACHE).then(saved),caches.open(SOUND).then(saved)]).then(([v,app,snd])=>{const want=audioFor(v||DEFAULT);
    e.ports[0].postMessage({audio:want.filter(f=>snd.has(f)).length,total:want.length,shell:SHELL.every(f=>app.has(f))})});
});
