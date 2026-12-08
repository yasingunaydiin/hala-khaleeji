/* The dialect pages for search engines: one plain page per Gulf dialect (/emirati-arabic/ and so on),
   made from the course itself when the site is built, so the words, recordings and numbers always match the app.
   vite.config.js adds them to the build and serves them on the dev server. The app doesn't use these pages;
   their buttons open it with ?d=<dialect>, which the dialect question then offers first (src/ui/dialAsk.js). */
import {existsSync} from 'node:fs';

globalThis.window ??= globalThis;
globalThis.Audio ??= function () {};

const SITE = 'https://learnkhaleeji.com';
const ORDER = ['kw', 'bh', 'qa', 'ae', 'om', 'sa'];
const D = {
  kw: {slug: 'kuwaiti-arabic', nm: 'Kuwaiti', land: 'Kuwait', in: 'in Kuwait', ar: 'اللهجة الكويتية',
    intro: [`Kuwaiti Arabic is the dialect of Kuwait, at the top of the Gulf. Decades of Kuwaiti TV series and plays have made it one of the best-known accents in the region, so it is understood far beyond Kuwait.`,
      `It shares a great deal with Bahraini and Qatari, and a few words with southern Iraq, such as ماكو (maaku, there isn’t). Listen for شلونك؟ (shlonak?) for “how are you?” and وايد (waayid) for “very”.`]},
  bh: {slug: 'bahraini-arabic', nm: 'Bahraini', land: 'Bahrain', in: 'in Bahrain', ar: 'اللهجة البحرينية',
    intro: [`Bahraini Arabic is spoken across the islands of Bahrain. Two main varieties grew up side by side there, the Arabic of the old town families and the Baharna Arabic of the villages, each with its own sounds and words.`,
      `Hala teaches everyday forms most Bahrainis will know: شخبارك؟ (shakhbaarak?) for “how are you?”, ويش؟ (waish?) for “what?” and حيل (ḥail) for “very”.`]},
  qa: {slug: 'qatari-arabic', nm: 'Qatari', land: 'Qatar', in: 'in Qatar', ar: 'اللهجة القطرية',
    intro: [`Qatari Arabic sits between its neighbours: close to Bahraini and Emirati, with a lot in common with the Najdi Arabic of Saudi Arabia.`,
      `Where a Kuwaiti says وايد (waayid) for “very”, a Qatari says واجد (waajid), and “yes” is هيه (hee).`]},
  ae: {slug: 'emirati-arabic', nm: 'Emirati', land: 'the UAE', in: 'in the UAE', ar: 'اللهجة الإماراتية',
    intro: [`Emirati Arabic is the dialect of the UAE’s own people, heard at home, in the majlis and on local TV. In Dubai and Abu Dhabi you hear many kinds of Arabic, so Emirati forms mark you out as someone who learned the local way of speaking.`,
      `Start with شحالك؟ (shḥaalak?) for “how are you?”, شو؟ (shu?) for “what?” and هيه (hee) for “yes”.`]},
  om: {slug: 'omani-arabic', nm: 'Omani', land: 'Oman', in: 'in Oman', ar: 'اللهجة العمانية',
    intro: [`Omani Arabic changes from place to place more than any other Gulf dialect: the coast, the mountains and Dhofar in the south all sound different.`,
      `Hala follows the Arabic of northern Oman, around Muscat and the interior, with forms like مو؟ (mu?) for “what?”, باغي (baaghi) for “I want” and تو (taw) for “now”.`]},
  sa: {slug: 'saudi-arabic', nm: 'Saudi', full: 'Saudi (Najdi)', land: 'Saudi Arabia', in: 'in central Saudi Arabia', ar: 'اللهجة النجدية',
    intro: [`Najdi Arabic is the Arabic of central Saudi Arabia: Riyadh, Al-Qassim and Ha’il. It is the accent most people mean by “Saudi”, heard in the capital and across Saudi TV.`,
      `Many Gulf families trace their roots to Najd, so it shares a lot with its neighbours, but it has its own signatures: وش؟ (wesh?) for “what?”, كيفك؟ (kaifak?) for “how are you?” and مرة (marra) for “very”.`]},
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* the recording's file name, as audioId() in src/core/audio.js */
const audioId = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
/* a recording of t in that country's voices, if there is one */
const clip = (d, t) => { for (const v of [d + '-f', d + '-m']) { const f = `audio/${v}/${audioId(t)}.m4a`; if (existsSync('public/' + f)) return '/' + f; } return null; };
const play = (d, t) => { const a = clip(d, t); return a ? `<button type="button" class="pl" data-a="${a}" aria-label="Listen">${SPK}</button>` : ''; };
const SPK = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';

async function loadCourse() {
  const {FLAT, UNITS} = await import('../src/data/units.js');
  const {LEVELS} = await import('../src/data/levels.js');
  const {VARS} = await import('../src/data/variants.js');
  const {FLAG, SCC} = await import('../src/data/art.js');
  const {SCN} = await import('../src/data/scenes.js');
  return {FLAT, UNITS, LEVELS, VARS, FLAG, SCC, SCN};
}

/* the landmark drawings as a small rug of three */
const art = (C, d) => `<div class="tiles">${C.SCN[d].slice(0, 3).map(l => `<svg viewBox="30 -6 170 116" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${esc(l.t)}">${l.s}</svg>`).join('')}</div>`;

function page(C, d) {
  const P = D[d], nm = P.nm, full = P.full || nm, url = `${SITE}/${P.slug}/`, go = `/?d=${d}#signup`;
  const six = C.FLAT.filter(s => s.six).flatMap(s => s.six);
  const sixEn = new Set(six.map(r => r.en.toLowerCase()));
  /* more of this dialect's own words: lines the course gives it that differ from at least one other dialect */
  const items = new Map(); C.FLAT.forEach(s => (s.items || []).forEach(i => { if (!items.has(i.ar)) items.set(i.ar, i); }));
  const more = [];
  if (d === 'kw') { const ks = new Set(); for (const m of Object.values(C.VARS)) for (const k of m.keys()) ks.add(k); for (const k of ks) { const it = items.get(k); if (it) more.push({ar: it.ar, tr: it.tr, en: it.en}); } }
  else for (const [k, v] of C.VARS[d] || []) { const it = items.get(k); if (it && !v.full) more.push({ar: v.ar, tr: v.tr || '', en: it.en}); }
  const extra = more.filter(w => !sixEn.has(w.en.toLowerCase().replace(/ \(.*\)$/, ''))).filter(w => !/[.!،]/.test(w.en) || w.en.length < 40).slice(0, 16);
  const units = C.UNITS.filter(u => !u.lv || C.LEVELS.some(l => l.id === u.lv)), lvs = [...new Set(C.UNITS.map(u => u.lv))];
  const others = r => { const g = new Map(); for (const k of ORDER) if (k !== d) { const f = r.forms[k]; if (!f || f.ar === r.forms[d].ar) continue; if (!g.has(f.ar)) g.set(f.ar, []); g.get(f.ar).push(D[k].land.replace(/^the /, '')); } return [...g].map(([a, ls]) => `<span><bdi lang="ar" dir="rtl">${esc(a)}</bdi> ${esc(ls.join(', '))}</span>`).join(''); };
  const title = `Learn ${full} Arabic for free, with audio | Hala`;
  const desc = `Learn ${nm} Arabic, the Gulf Arabic spoken ${P.in}, for free: short lessons with recordings, from the alphabet to everyday conversation. Hear how ${nm}s say “how are you?”, “what?” and more.`;
  const ld = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'Course', name: `Learn ${full} Arabic`, description: desc, url, inLanguage: 'en', teaches: `${full} Arabic (Gulf Arabic, Khaleeji)`, isAccessibleForFree: true,
      provider: {'@type': 'Organization', name: 'Hala', url: SITE + '/'}, offers: {'@type': 'Offer', price: 0, priceCurrency: 'USD', category: 'Free'},
      hasCourseInstance: {'@type': 'CourseInstance', courseMode: 'Online', courseWorkload: 'PT5M'}},
    {'@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'Hala', item: SITE + '/'}, {'@type': 'ListItem', position: 2, name: `${full} Arabic`, item: url}]}]};
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Hala">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(`Learn ${full} Arabic for free`)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icons/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<meta name="theme-color" content="#1d1512">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600;700&family=Noto+Naskh+Arabic:wght@500;700&display=swap">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>${CSS}</style>
</head>
<body style="--c:${C.SCC[d]}">
<header class="top"><a class="brand" href="/"><img src="/logo.png" alt="" width="40" height="40"><span>Hala<small>Khaleeji Arabic</small></span></a><a class="btn sm" href="${go}">Start free</a></header>
<div class="sadu"></div>
<main>
<section class="hero">
  <div class="tx">
    <p class="kick"><svg viewBox="0 0 30 20" width="30" height="20" aria-hidden="true">${C.FLAG[d]}</svg>${esc(full)} Arabic · <span lang="ar">${P.ar}</span></p>
    <h1>Learn ${esc(full)} Arabic</h1>
    <p class="lead">Free, five-minute lessons in the Arabic people really speak ${esc(P.in)}, with a recording of every word. From your first letter to everyday conversation.</p>
    <a class="btn" href="${go}">Start learning ${esc(nm)} Arabic</a>
    <p class="fine">Free · ${C.FLAT.length} lessons in ${units.length} units, levels ${esc(lvs[0])} to ${esc(lvs[lvs.length - 1])} · on your phone or computer</p>
  </div>
  <div class="art">${art(C, d)}</div>
</section>
<section>
  <h2>What ${esc(nm)} Arabic sounds like</h2>
  ${P.intro.map(p => `<p>${esc(p).replace(/([؀-ۿ][؀-ۿً-ْ\s؟]*[؀-ۿ؟])/g, '<bdi lang="ar" dir="rtl">$1</bdi>')}</p>`).join('\n  ')}
</section>
<section>
  <h2>Everyday ${esc(nm)} words and phrases</h2>
  <p>The same everyday words are said differently across the Gulf. Here is how they sound ${esc(P.in)}, next to the other dialects. Tap to listen.</p>
  <ul class="words">${six.map(r => { const f = r.forms[d], o = others(r); return `<li><div class="w"><span class="ar" lang="ar">${esc(f.ar)}</span>${play(d, f.ar)}</div><div class="m"><b>${esc(r.en.charAt(0).toUpperCase() + r.en.slice(1))}</b><i>${esc(f.tr)}</i>${o ? `<small>Elsewhere: ${o}</small>` : '<small>The same across the Gulf</small>'}</div></li>`; }).join('')}</ul>
</section>
${extra.length >= 4 ? `<section>
  <h2>More ${esc(nm)} words from the course</h2>
  <ul class="words two">${extra.map(w => `<li><div class="w"><span class="ar" lang="ar">${esc(w.ar)}</span>${play(d, w.ar)}</div><div class="m"><b>${esc(w.en.charAt(0).toUpperCase() + w.en.slice(1))}</b><i>${esc(w.tr)}</i></div></li>`).join('')}</ul>
</section>` : ''}
<section>
  <h2>How Hala teaches ${esc(nm)} Arabic</h2>
  <ul class="how">
    <li><b>Your dialect, all the way through.</b> Choose ${esc(full)} and every lesson uses ${esc(nm)} words, read by voices ${esc(P.in.replace(/^in central /, 'from '))}.</li>
    <li><b>From the very first letter.</b> Learn the 28 letters and their shapes, with short vowels marked so you always know how a word is read.</li>
    <li><b>Five minutes a lesson.</b> Each one weaves a band into your own sadu rug. Keep a streak, earn diamonds and pass a short test at the end of every unit.</li>
    <li><b>Switch any time.</b> Want to understand the rest of the Gulf too? Switch dialect and your progress in each one is kept.</li>
  </ul>
  <a class="btn" href="${go}">Start learning ${esc(nm)} Arabic</a>
</section>
<section>
  <h2>Other Gulf dialects</h2>
  <p>${esc(nm)} is one of the six dialects of Gulf Arabic, also called Khaleeji or Khaliji. Hala teaches all six.</p>
  <ul class="dl">${ORDER.filter(k => k !== d).map(k => `<li><a href="/${D[k].slug}/"><svg viewBox="0 0 30 20" width="30" height="20" aria-hidden="true">${C.FLAG[k]}</svg>${esc(D[k].full || D[k].nm)} Arabic</a></li>`).join('')}</ul>
</section>
</main>
<footer><div class="sadu"></div><p><a href="/">Hala · learn Gulf Arabic (Khaleeji) for free</a></p></footer>
<script>document.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(b)new Audio(b.dataset.a).play().catch(function(){})})</script>
</body>
</html>
`;
}

const CSS = `*{box-sizing:border-box}body{margin:0;background:#fff;color:#22150f;font:17px/1.6 'Readex Pro',system-ui,sans-serif}
a{color:inherit}[lang=ar],.ar{font-family:'Noto Naskh Arabic',serif}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#1d1512;color:#f3eae0;padding:10px max(16px,4vw)}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;font-weight:600}.brand small{display:block;font-weight:400;font-size:13px;opacity:.75}
.sadu{height:8px;background:repeating-linear-gradient(90deg,#b3261e 0 8px,#e9a21b 8px 10px,#b3261e 10px 18px,#f6efe3 18px 20px)}
.btn{display:inline-block;background:#b3261e;color:#fff;text-decoration:none;font-weight:600;border-radius:12px;padding:12px 22px;box-shadow:0 3px 0 #8a1a14}.btn:hover{background:#9d2019}
.btn.sm{padding:7px 14px;font-size:15px;box-shadow:none}
main{max-width:1000px;margin:auto;padding:0 20px 40px}
section{margin:44px 0}h1{font-size:clamp(34px,6vw,52px);line-height:1.1;margin:8px 0 14px}h2{font-size:26px;margin:0 0 12px}
.hero{display:grid;grid-template-columns:1.1fr 1fr;gap:32px;align-items:center;margin-top:36px}
.kick{display:flex;align-items:center;gap:10px;margin:0;color:#6f5e54;font-weight:600}.kick svg{border-radius:3px;box-shadow:0 0 0 1px #e6d9c6}
.lead{font-size:19px;color:#4a3a30}.fine{font-size:14px;color:#6f5e54}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;border:6px solid #1d1512;border-radius:6px;background:#1d1512}
.tiles svg{width:100%;display:block;background:var(--c);color:var(--c);aspect-ratio:170/116}
.words{list-style:none;padding:0;margin:18px 0 0;display:grid;gap:10px}.words.two{grid-template-columns:1fr 1fr}
.words li{display:grid;grid-template-columns:minmax(150px,auto) 1fr;gap:16px;align-items:center;border:1.5px solid #e6d9c6;border-radius:14px;padding:12px 16px;background:#fff}
.w{display:flex;align-items:center;gap:8px;justify-content:flex-end}.w .ar{font-size:26px;font-weight:700;direction:rtl}
.m b{display:block}.m i{color:#6f5e54}.m small{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:4px;color:#6f5e54;font-size:14px}.m small bdi{font-family:'Noto Naskh Arabic',serif;font-size:17px;font-weight:700;color:#22150f}
p bdi{font-size:1.15em}
.pl{border:0;background:#f6efe3;color:#b3261e;border-radius:50%;width:38px;height:38px;display:grid;place-items:center;cursor:pointer;flex:none}.pl:hover{background:#ecdcc4}
.how{padding-left:20px}.how li{margin:0 0 10px}
.dl{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
.dl a{display:flex;align-items:center;gap:10px;border:1.5px solid #e6d9c6;border-radius:12px;padding:12px 14px;text-decoration:none;font-weight:600}.dl a:hover{border-color:#b3261e}.dl svg{border-radius:3px;box-shadow:0 0 0 1px #e6d9c6}
footer p{text-align:center;color:#6f5e54;font-size:14px;margin:18px}
@media(max-width:760px){.hero{grid-template-columns:1fr}.hero .art{order:-1}.words.two{grid-template-columns:1fr}.words li{grid-template-columns:minmax(0,1fr);gap:4px}.w{justify-content:flex-start}main{padding:0 16px 32px}.top .brand small{display:none}}
main,.words li,.m{min-width:0}.m small span{overflow-wrap:anywhere}`;

/* every page: [path, html] */
async function dialectPages() {
  const C = await loadCourse();
  return ORDER.map(d => [`${D[d].slug}/index.html`, page(C, d)]);
}
const PAGE_URLS = ORDER.map(d => `${SITE}/${D[d].slug}/`);
const SLUGS = Object.fromEntries(ORDER.map(d => [d, D[d].slug]));

export {dialectPages, PAGE_URLS, SLUGS};
