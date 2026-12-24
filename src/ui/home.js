/* The homepage for visitors who are not signed in: what Hala is, with "Get started" and "I already have an account". */
import {setMode} from '../account/authView.js';
import {track} from '../core/analytics.js';
import {say,spk} from '../core/audio.js';
import {$} from '../core/dom.js';
import {FLAG,LM,LMS,SCC} from '../data/art.js';
import {CATS,catSvg} from '../data/cats.js';
import {LEVELS} from '../data/levels.js';
import {FLAT} from '../data/units.js';
import {cookieLink} from './cookies.js';
import {pat} from './patterns.js';

const GULF=['kw','bh','qa','ae','om','sa'];
/* each country's dialect page (tools/pages.js) */
const PAGE={kw:'kuwaiti-arabic',bh:'bahraini-arabic',qa:'qatari-arabic',ae:'emirati-arabic',om:'omani-arabic',sa:'saudi-arabic'};
/* the landmark drawings are wide scenery made for the Learn page; frame each one on its landmark */
const VBX={kw:40,bh:40,qa:30,ae:40,om:20,sa:32};
const tile=c=>`<svg class="hl-lm" viewBox="${VBX[c]} -6 160 116" preserveAspectRatio="xMidYMax meet" style="background:${SCC[c]};color:${SCC[c]}" role="img" aria-label="${LMS[c][1]}, ${LMS[c][0]}">${LM[c]}</svg>`;
const flag=c=>`<svg class="hl-flag" viewBox="0 0 30 20" role="img" aria-label="Flag of ${LMS[c][0]==='UAE'?'the UAE':LMS[c][0]}">${FLAG[c]}</svg>`;

/* phrases from the course, so each one has a recording */
const CHAT=[
  ['شلونك؟','shlonak?','How are you?'],
  ['الحمد لله','al-ḥamdu lillaah','Good, thank God.'],
  ['وانت شلونك؟','w-inta shlonak?','And how are you?'],
];
const MARKS=[['بَ','ba','fatha'],['بُ','bu','damma'],['بِ','bi','kasra']];

/* the rug of six landmarks, also shown beside the sign-in form. Three cats play hide-and-seek behind it, each pulling itself up over an edge, paws first:
   the right side, the top on the left, the left side */
const seek=(id,spot)=>`<span class="hl-seek ${spot}">${catSvg(id,'sit',{crop:'peek'})}</span>`;
const rug=()=>`<div class="hl-rugw">${seek('bh','sk-r')}${seek('qa','sk-t')}${seek('ae','sk-l')}<div class="hl-rug"><div class="sadu"></div><div class="hl-tiles">${GULF.map(tile).join('')}</div><div class="sadu"></div><div class="hl-fringe"></div></div></div>`;
function renderAuthArt(){const a=$('#au-art');if(a&&!a.firstChild)a.innerHTML=rug()}

/* the six cats, each sitting on a little rug of its own */
const catsArt=()=>`<div class="hl-cats">${GULF.map((c,i)=>`<figure class="hl-cat"><div class="hl-mat" style="--pat:${pat(FLAT[i*2])}">${catSvg(c,'sit')}</div><figcaption><b>${CATS[c].nm} <span class="ar" lang="ar">${CATS[c].ar}</span></b><small>${LMS[c][0]}</small></figcaption></figure>`).join('')}</div>`;

const cta=(where)=>`<div class="hl-cta"><button class="btn" type="button" data-home="start" data-where="${where}">Get started</button>${where==='hero'?'<button class="btn ghost" type="button" data-home="signin">I already have an account</button>':''}</div>`;

const feature=(i,title,text,art)=>`<section class="hl-ft${i%2?' flip':''}"><div class="hl-tx"><h2>${title}</h2><p>${text}</p></div><div class="hl-art">${art}</div></section>`;

function renderHome(){
  const v=$('#v-home');if(v.dataset.built)return;v.dataset.built='1';
  const bands=FLAT.slice(0,7).map(s=>`<i style="--pat:${pat(s)}"></i>`).join('');
  const lv=LEVELS.length;
  v.innerHTML=`
<section class="hl-hero">
  ${rug()}
  <div class="hl-intro">
    <p class="hl-hi ar" lang="ar" dir="rtl">هلا!</p>
    <h1>Speak Arabic the way the Gulf does</h1>
    <p class="hl-sub">Free lessons in the Khaleeji spoken across Kuwait, Bahrain, Qatar, the UAE, Oman and Saudi Arabia.</p>
    ${cta('hero')}
  </div>
</section>
<div class="hl-strip"><ul aria-label="Spoken in">${GULF.map(c=>`<li><a href="/${PAGE[c]}/">${flag(c)}<span>${LMS[c][0]}</span></a></li>`).join('')}</ul></div>
${feature(0,'Weave your way to fluency','Learning with Hala is free. Every lesson you finish weaves a new band into your own sadu rug. Earn diamonds, keep your streak going and watch your rug grow, one short lesson at a time.',
  `<div class="hl-loom" aria-hidden="true"><span class="hl-beam"></span><div class="hl-bands">${bands}<i class="hl-next"></i></div><span class="hl-beam"></span></div>`)}
${feature(1,'Real Gulf Arabic','Hala teaches the Arabic people actually speak in the Gulf, not textbook Arabic. Every word and phrase comes with a recording. Tap one to hear it.',
  `<div class="hl-chat">${CHAT.map(([a,t,e],i)=>`<div class="hl-bub${i%2?' r':''}"><div><span class="ar" lang="ar" dir="rtl">${a}</span><small>${t} · ${e}</small></div>${spk(a)}</div>`).join('')}</div>`)}
${feature(2,'From your very first letter','Start with the 28 letters and the shapes they take in a word. Short vowels are always marked in red, so you can see exactly how each word is read.',
  `<div class="hl-marks">${MARKS.map(([a,t,n])=>`<button type="button" class="hl-mk" data-say="${a}" aria-label="${n}: ${t}"><span class="ar" lang="ar">${a}</span><small>${t}</small><em>${n}</em></button>`).join('')}</div>`)}
${feature(3,'Your level, your pace',`Climb from A0 to C2 at your own speed. Every unit ends with a short test, and if you already know some Arabic, jump ahead to where you belong.`,
  `<div class="hl-steps" aria-hidden="true">${LEVELS.map((l,i)=>`<div class="hl-st${i?'':' on'}" style="--h:${28+i*(72/(lv-1))}%"><b>${l.id}</b></div>`).join('')}<span class="hl-here">You start here</span></div>`)}
${feature(4,'Six countries, six cats',`Every country in the Gulf has its own dialect, and in Hala each one has its own cat. Pick a dialect and its cat keeps you company, cheering when you get it right and keeping you going when you don't.`,
  catsArt())}
<section class="hl-end"><div class="sadu"></div><div class="hl-endin"><p class="ar" lang="ar" dir="rtl">يلا!</p><h2>Your first lesson takes five minutes</h2>${cta('end')}</div></section>
<footer class="hl-foot">© Hala · <a href="/khaleeji-arabic/">Khaleeji Arabic</a> · <a class="hl-ig" href="https://www.instagram.com/learnkhaleeji/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>Instagram</a> · <a href="/privacy/">Privacy</a>${cookieLink()}</footer>`;
}

/* Get started: everyone makes an account before the first lesson */
function getStarted(where){
  track('get_started',{from:where});
  setMode('up');location.hash='#signup';scrollTo(0,0);
}

document.addEventListener('click',e=>{
  if(!e.target.closest('#v-home'))return;
  const b=e.target.closest('[data-home]');
  if(b){if(b.dataset.home==='start')getStarted(b.dataset.where);else{setMode('in');location.hash='#signin';scrollTo(0,0)}return}
  const s=e.target.closest('[data-say]');if(s)say(s.dataset.say);
});

export {renderAuthArt,renderHome};
