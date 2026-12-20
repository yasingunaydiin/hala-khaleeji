/* The dialect pages for search engines: one plain page per Gulf dialect (/emirati-arabic/ and so on),
   made from the course itself when the site is built, so the words, recordings and numbers always match the app.
   vite.config.js adds them to the build and serves them on the dev server. The app doesn't use these pages;
   their buttons open it with ?d=<dialect>, which the dialect question then offers first (src/ui/dialAsk.js). */
import {existsSync, readFileSync} from 'node:fs';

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
  /* searches say "najdi arabic" far more than "saudi arabic", so the title and heading lead with Najdi; the address stays /saudi-arabic/ */
  sa: {slug: 'saudi-arabic', nm: 'Najdi', full: 'Saudi (Najdi)', head: 'Najdi Arabic', alt: '(Saudi Arabic)', land: 'Saudi Arabia', in: 'in central Saudi Arabia', ar: 'اللهجة النجدية',
    desc: `Learn Najdi Arabic, the Saudi Arabic of Riyadh and central Saudi Arabia, for free: short lessons with recordings, from the alphabet to everyday conversation. Hear how Najdis say “how are you?”, “what?” and more.`,
    intro: [`Najdi Arabic is the Arabic of central Saudi Arabia: Riyadh, Al-Qassim and Ha’il. It is the accent most people mean by “Saudi”, heard in the capital and across Saudi TV.`,
      `Many Gulf families trace their roots to Najd, so it shares a lot with its neighbours, but it has its own signatures: وش؟ (wesh?) for “what?”, كيفك؟ (kaifak?) for “how are you?” and مرة (marra) for “very”.`]},
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* the recording's file name, as audioId() in src/core/audio.js */
const audioId = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
/* a recording of t in that country's voices, if there is one */
const clip = (d, t) => { for (const v of [d + '-f', d + '-m']) { const f = `audio/${v}/${audioId(t)}.m4a`; if (existsSync('public/' + f)) return '/' + f; } return null; };

async function loadCourse() {
  const {FLAT, UNITS} = await import('../src/data/units.js');
  const {LEVELS} = await import('../src/data/levels.js');
  const {VARS} = await import('../src/data/variants.js');
  const {FLAG, SCC} = await import('../src/data/art.js');
  const {SCN} = await import('../src/data/scenes.js');
  const {pat} = await import('../src/ui/patterns.js');
  const {IC} = await import('../src/ui/icons.js');
  /* the homepage's own styles, so the pages look like it */
  const css = ['base', 'header', 'home'].map(f => readFileSync(`src/styles/${f}.css`, 'utf8')).join('\n');
  return {FLAT, UNITS, LEVELS, VARS, FLAG, SCC, SCN, pat, IC, css};
}

const flagSvg = (C, d, cls = 'hl-flag') => `<svg class="${cls}" viewBox="0 0 30 20" aria-hidden="true">${C.FLAG[d]}</svg>`;
/* the homepage's rug, with six landmarks of this country */
const rug = (C, d) => `<div class="hl-rug"><div class="sadu"></div><div class="hl-tiles">${C.SCN[d].map(l => `<svg class="hl-lm" viewBox="30 -6 160 116" preserveAspectRatio="xMidYMax meet" style="background:${C.SCC[d]};color:${C.SCC[d]}" role="img" aria-label="${esc(l.t)}">${l.s}</svg>`).join('')}</div><div class="sadu"></div><div class="hl-fringe"></div></div>`;
const feature = (flip, title, text, art) => `<section class="hl-ft${flip ? ' flip' : ''}"><div class="hl-tx"><h2>${title}</h2>${text}</div><div class="hl-art">${art}</div></section>`;
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
/* Arabic inside English text, isolated so the line keeps its order (a single letter too: "3 is ع, 5 is خ") */
const arIn = t => esc(t).replace(/([؀-ۿ](?:[؀-ۿً-ْ\s؟]*[؀-ۿ؟])?)/g, '<bdi lang="ar" dir="rtl">$1</bdi>');

/* every page's frame: the head, the homepage's top bar and footer, and the tap-to-listen script. css: the page's own styles */
const IG = `<a class="hl-ig" href="https://www.instagram.com/learnkhaleeji/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>Instagram</a>`;
function shell(C, {title, desc, url, ogTitle, ld, body, css = ''}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Hala">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(ogTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icons/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<meta name="theme-color" content="#1d1512">
<script>/* the theme chosen on this device (src/core/prefs.js), before anything draws; and "in" when a learner is signed in on this device
   (the app's flag, src/account/session.js), so the page shows learners a way back instead of the sign-up buttons */try{var t=localStorage.getItem('hala-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;if(localStorage.getItem('hala-was-in')==='1')document.documentElement.classList.add('in')}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@500;700&display=swap">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>${C.css}
${CSS}${css ? '\n' + css : ''}</style>
</head>
<body class="homev">
<header class="top"><div class="bar"><a class="brand" href="/" aria-label="Hala, home"><img class="logo" src="/logo.png" alt="" width="42" height="42"><span>Hala<small>Khaleeji Arabic</small></span></a><div class="acct"><a class="abtn plain for-out" href="/#signin">Sign in</a><a class="abtn plain for-in" href="/#learn">Open Hala</a></div></div><div class="sadu"></div></header>
<main id="v-home">
${body}
<footer class="hl-foot"><a href="/">Hala</a> · learn Gulf Arabic (Khaleeji) for free · <a href="/khaleeji-arabic/">What is Khaleeji Arabic?</a> · ${IG}</footer>
</main>
<script>document.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(b)new Audio(b.dataset.a).play().catch(function(){})})</script>
</body>
</html>
`;
}

function page(C, d) {
  const P = D[d], nm = P.nm, full = P.full || nm, url = `${SITE}/${P.slug}/`, go = `/?d=${d}#signup`;
  const spk = t => { const a = clip(d, t); return a ? `<button type="button" class="spk" data-a="${a}" aria-label="Listen">${C.IC.spk}</button>` : ''; };
  const six = C.FLAT.filter(s => s.six).flatMap(s => s.six);
  const sixEn = new Set(six.map(r => r.en.toLowerCase()));
  const by = en => six.find(r => r.en === en);
  /* more of this dialect's own words: lines the course gives it that differ from at least one other dialect */
  const items = new Map(); C.FLAT.forEach(s => (s.items || []).forEach(i => { if (!items.has(i.ar)) items.set(i.ar, i); }));
  const more = [];
  if (d === 'kw') { const ks = new Set(); for (const m of Object.values(C.VARS)) for (const k of m.keys()) ks.add(k); for (const k of ks) { const it = items.get(k); if (it) more.push({ar: it.ar, tr: it.tr, en: it.en}); } }
  else for (const [k, v] of C.VARS[d] || []) { const it = items.get(k); if (it && !v.full) more.push({ar: v.ar, tr: v.tr || '', en: it.en}); }
  const extra = more.filter(w => !sixEn.has(w.en.toLowerCase().replace(/ \(.*\)$/, ''))).filter(w => w.en.length < 40).slice(0, 12);
  const units = C.UNITS.length, lvs = [...new Set(C.UNITS.map(u => u.lv))];
  const others = r => { const g = new Map(); for (const k of ORDER) if (k !== d) { const f = r.forms[k]; if (!f || f.ar === r.forms[d].ar) continue; if (!g.has(f.ar)) g.set(f.ar, []); g.get(f.ar).push(D[k].land.replace(/^the /, '')); } return [...g].map(([a, ls]) => `<span><bdi lang="ar" dir="rtl">${esc(a)}</bdi> ${esc(ls.join(', '))}</span>`).join(''); };
  const card = (ar, tr, en, o) => `<li class="pg-w"><div class="pg-wa">${spk(ar)}<span class="ar" lang="ar" dir="rtl">${esc(ar)}</span></div><small>${esc(tr)} · ${esc(cap(en))}</small>${o === undefined ? '' : `<p>${o ? `Elsewhere: ${o}` : 'The same across the Gulf'}</p>`}</li>`;
  const chat = ['how are you?', 'what?', 'I’m busy right now'].map(by).filter(Boolean);
  const bands = C.FLAT.slice(0, 7).map(s => `<i style="--pat:${C.pat(s)}"></i>`).join('');
  const head = P.head || `${full} Arabic`;
  const title = `Learn ${head}${P.alt ? ' ' + P.alt : ''} for free, with audio | Hala`;
  const desc = P.desc || `Learn ${nm} Arabic, the Gulf Arabic spoken ${P.in}, for free: short lessons with recordings, from the alphabet to everyday conversation. Hear how ${nm}s say “how are you?”, “what?” and more.`;
  const ld = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'Course', name: `Learn ${head}`, description: desc, url, inLanguage: 'en', teaches: `${full} Arabic (Gulf Arabic, Khaleeji)`, isAccessibleForFree: true,
      provider: {'@type': 'Organization', name: 'Hala', url: SITE + '/'}, offers: {'@type': 'Offer', price: 0, priceCurrency: 'USD', category: 'Free'},
      hasCourseInstance: {'@type': 'CourseInstance', courseMode: 'Online', courseWorkload: 'PT5M'}},
    {'@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'Hala', item: SITE + '/'}, {'@type': 'ListItem', position: 2, name: head, item: url}]}]};
  return shell(C, {title, desc, url, ogTitle: `Learn ${head} for free`, ld, body: `<section class="hl-hero">
  ${rug(C, d)}
  <div class="hl-intro">
    <p class="pg-kick">${flagSvg(C, d)}<span>${esc(full)} Arabic</span><span class="ar" lang="ar" dir="rtl">${P.ar}</span></p>
    <h1>Learn ${esc(head)}</h1>
    <p class="hl-sub">Free, five-minute lessons in the Arabic people really speak ${esc(P.in)}, with a recording of every word.</p>
    <div class="hl-cta"><a class="btn" href="${go}">Start learning ${esc(nm)}</a><a class="btn ghost" href="/#signin">I already have an account</a></div>
  </div>
</section>
<nav class="hl-strip" aria-label="Gulf dialects"><ul>${ORDER.map(k => `<li><a href="/${D[k].slug}/"${k === d ? ' aria-current="page"' : ''}>${flagSvg(C, k)}<span>${esc(D[k].land.replace(/^the /, ''))}</span></a></li>`).join('')}</ul></nav>
${feature(false, `What ${esc(nm)} Arabic sounds like`, P.intro.map(p => `<p>${arIn(p)}</p>`).join(''),
  `<div class="hl-chat">${chat.map((r, i) => `<div class="hl-bub${i % 2 ? ' r' : ''}"><div><span class="ar" lang="ar" dir="rtl">${esc(r.forms[d].ar)}</span><small>${esc(r.forms[d].tr)} · ${esc(cap(r.en))}</small></div>${spk(r.forms[d].ar)}</div>`).join('')}</div>`)}
<section class="pg-sec">
  <h2>Everyday ${esc(nm)} phrases</h2>
  <p class="pg-lead">The same everyday words are said differently across the Gulf. Here is how they sound ${esc(P.in)}, next to the other dialects. Tap one to hear it.</p>
  <ul class="pg-words">${six.map(r => card(r.forms[d].ar, r.forms[d].tr, r.en, others(r))).join('')}</ul>
</section>
${extra.length >= 4 ? `<section class="pg-sec">
  <h2>More ${esc(nm)} words</h2>
  <p class="pg-lead">A few more from the lessons, the way they are said ${esc(P.in)}.</p>
  <ul class="pg-words">${extra.map(w => card(w.ar, w.tr, w.en)).join('')}</ul>
</section>` : ''}
${feature(true, 'Weave your way to fluency', `<p>Choose ${esc(full)} and every lesson uses ${esc(nm)} words, read by voices ${esc(P.in.replace(/^in central /, 'from '))}. Start with the 28 letters, then build up to real conversations: ${C.FLAT.length} lessons in ${units} units, from ${esc(lvs[0])} to ${esc(lvs[lvs.length - 1])}. Every lesson you finish weaves a new band into your own sadu rug.</p>`,
  `<div class="hl-loom" aria-hidden="true"><span class="hl-beam"></span><div class="hl-bands">${bands}<i class="hl-next"></i></div><span class="hl-beam"></span></div>`)}
${feature(false, 'Six dialects, one app', `<p>${esc(nm)} is one of the six dialects of Gulf Arabic, also called Khaleeji or Khaliji. Want to understand the rest of the Gulf too? Switch dialect any time, and your progress in each one is kept.</p>`,
  `<ul class="pg-dl">${ORDER.filter(k => k !== d).map(k => `<li><a href="/${D[k].slug}/">${flagSvg(C, k, 'pg-fl')}<b>${esc(D[k].full || D[k].nm)}</b></a></li>`).join('')}</ul>`)}
<section class="hl-end"><div class="sadu"></div><div class="hl-endin"><p class="ar" lang="ar" dir="rtl">يلا!</p><h2>Your first ${esc(nm)} lesson takes five minutes</h2><div class="hl-cta"><a class="btn" href="${go}">Start learning ${esc(nm)}</a></div></div></section>
`});
}

/* what the pages add to the homepage's styles */
const CSS = `a.btn,a.abtn{display:inline-flex;align-items:center;justify-content:center;text-decoration:none}
html:not(.in) .for-in,html.in .for-out{display:none!important}
.pg-kick{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 10px;margin:0 0 12px;color:var(--mut);font-weight:600;font-size:15px}
.pg-kick .ar{font-size:20px;color:var(--acc)}
.hl-strip a[aria-current] span{color:var(--ink);text-decoration:underline;text-decoration-color:var(--acc);text-decoration-thickness:3px;text-underline-offset:6px}
.hl-tx p+p{margin-top:12px}.hl-tx bdi{font-family:'Noto Naskh Arabic',serif;font-weight:700;color:var(--ink);font-size:1.1em}
.spk{border:0;background:var(--red);color:#fff;border-radius:50%;width:46px;height:46px;display:inline-grid;place-items:center;flex:none;cursor:pointer}
.spk:hover{background:var(--redD)}.spk svg{width:24px;height:24px}
.pg-sec{max-width:1040px;margin:auto;padding:48px 20px}
.pg-sec h2{font-size:clamp(32px,4.2vw,46px);line-height:1.1;color:var(--acc);margin:0 0 12px;letter-spacing:-.01em}
.pg-lead{color:var(--mut);font-size:17px;max-width:620px;margin:0 0 26px}
/* one gap where two blocks meet, not both blocks' padding added up */
.pg-sec+.pg-sec,.hl-ft+.pg-sec{padding-top:0}.pg-sec+.hl-ft{padding-top:24px}
.pg-sec h2+:not(.pg-lead){margin-top:22px}
.pg-words{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.pg-w{background:var(--wool);border:2px solid var(--line);border-radius:18px 18px 18px 4px;padding:12px 16px 14px}
.pg-w:nth-child(even){background:var(--card);border-radius:18px 18px 4px 18px}
.pg-wa{display:flex;align-items:center;justify-content:space-between;gap:12px}
.pg-wa .ar{font-size:28px;line-height:1.5}
.pg-w small{display:block;color:var(--mut);font-size:14px;margin-top:2px}
.pg-w p{margin:8px 0 0;padding-top:8px;border-top:1.5px dashed var(--line);color:var(--mut);font-size:13px;display:flex;flex-wrap:wrap;gap:2px 12px}
.pg-w p bdi{font-family:'Noto Naskh Arabic',serif;font-weight:700;color:var(--ink);font-size:16px}
.pg-dl{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:12px;width:min(400px,100%)}
.pg-dl li{flex:0 0 calc(33.3% - 8px)}
.pg-dl a{display:grid;justify-items:center;gap:8px;padding:16px 8px 14px;background:var(--card);border:2px solid var(--line);border-bottom-width:5px;border-radius:14px;text-decoration:none}
.pg-dl a:hover{border-color:var(--warp)}.pg-fl{width:48px;height:32px;border-radius:4px;box-shadow:0 0 0 1px var(--line)}
.hl-foot a{color:inherit}
@media (max-width:820px){.pg-sec{padding:36px 16px;text-align:center}.pg-lead{margin-inline:auto}.pg-words{text-align:start}.pg-dl{margin:auto}}
@media (max-width:400px){.pg-words{grid-template-columns:1fr}}`;

/* every page: [path, html] */
async function dialectPages() {
  const C = await loadCourse();
  return ORDER.map(d => [`${D[d].slug}/index.html`, page(C, d)]);
}
const PAGE_URLS = ORDER.map(d => `${SITE}/${D[d].slug}/`);
const SLUGS = Object.fromEntries(ORDER.map(d => [d, D[d].slug]));

export {dialectPages, PAGE_URLS, SLUGS, SITE, ORDER, D, esc, clip, cap, arIn, flagSvg, rug, feature, shell, loadCourse};
