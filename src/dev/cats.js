/* The cat gallery (cats.html, dev server only): every cat in every pose, and each place a cat appears,
   drawn with the app's own styles and the same markup as the real screens. */
import '../styles/base.css';
import '../styles/learn.css';
import '../styles/lesson.css';
import '../styles/profile.css';
import '../styles/home.css';
import {FLAG,LM,LMS,SCC} from '../data/art.js';
import {CATS,CAT_IDS,RUG_OF} from '../data/cats.js';
import {DESIGNS,RUGS,setRug} from './catStyles.js';
import {petCats} from '../ui/pet.js';
import {FLAT} from '../data/units.js';
import {IC} from '../ui/icons.js';
import {pat} from '../ui/patterns.js';

const $=id=>document.getElementById(id);
/* a cat in the design being looked at (catStyles.js) */
const C=(id,p,o)=>DESIGNS.find(d=>d[0]===design)[3](id,p,o);
let cat='kw',design='drawn',rugC=null,dark=matchMedia('(prefers-color-scheme: dark)').matches;

/* home.js: the landmark tiles, the rug with Gattu napping on it, the six cats on their mats */
const VBX={kw:40,bh:40,qa:30,ae:40,om:20,sa:32};
const tile=c=>`<svg class="hl-lm" viewBox="${VBX[c]} -6 160 116" preserveAspectRatio="xMidYMax meet" style="background:${SCC[c]};color:${SCC[c]}">${LM[c]}</svg>`;
const rug=()=>`<div class="hl-rug"><span class="hl-rcat">${C('kw','nap')}</span><div class="sadu"></div><div class="hl-tiles">${CAT_IDS.map(tile).join('')}</div><div class="sadu"></div><div class="hl-fringe"></div></div>`;
const catsArt=()=>`<div class="hl-cats">${CAT_IDS.map((c,i)=>`<figure class="hl-cat"><div class="hl-mat" style="--pat:${pat(FLAT[i*2])}">${C(c,'sit')}</div><figcaption><b>${CATS[c].nm} <span class="ar" lang="ar">${CATS[c].ar}</span></b><small>${LMS[c][0]}</small></figcaption></figure>`).join('')}</div>`;

/* learn.js: three bands, the middle one woven next */
const row=(s,st)=>`<button class="rw${st==='dn'?' dn':''}${st==='cur'?' cur':st==='lk'?' lk':''}" style="--pat:${pat(s)}"><span class="sw">${st==='lk'?IC.lock:''}</span><span class="rt"><b>${s.n}</b><small>Band</small></span><span class="re">${st==='dn'?[1,2,3].map(()=>IC.dia(1,'#e9a21b')).join(''):st==='cur'?'<em>Weave next</em>':''}</span></button>`;
const foot=(ok,note)=>`<div class="foot ${ok?'ok':'bad'}"><div class="fin"><div class="fb"><span class="fcat">${C(cat,ok?'happy':'oops')}</span>${note}</div><button class="btn" type="button">Continue</button></div></div>`;
const tiles=(a,b,c)=>`<div class="tiles"><div><b>${a}</b><small>XP earned</small></div><div><b>${b}</b><small>Accuracy</small></div><div><b>${c}</b><small>Day streak</small></div></div>`;

function draw(){
  const c=CATS[cat];
  document.documentElement.dataset.theme=dark?'dark':'light';
  $('bar').innerHTML=CAT_IDS.map(k=>`<button type="button" data-cat="${k}" aria-pressed="${k===cat}"><svg viewBox="0 0 30 20" width="20" height="13" aria-hidden="true">${FLAG[k]}</svg> ${CATS[k].nm}</button>`).join('')
    +`<button type="button" data-dark aria-pressed="${dark}">Dark mode</button>`;
  const dr=DESIGNS.find(d=>d[0]==='drawn')[3];
  $('rugs').innerHTML=RUGS.map(([k,n])=>`<button type="button" class="rz${k===rugC?' on':''}" data-rug="${k}"><span>${dr(cat,'sit',k)}${dr(cat,'nap',k)}</span><b>${n}</b><small>${CAT_IDS.filter(i=>RUG_OF[i]===k).map(i=>CATS[i].nm).join(', ')||'&nbsp;'}</small></button>`).join('');
  $('poses').innerHTML=['sit','happy','oops','sleep','lie','nap'].map(p=>`<figure>${C(cat,p)}<figcaption>${p}</figcaption></figure>`).join('');
  $('learn').innerHTML=`<div class="uw peeked"><span class="lpeek">${C(cat,'sit',{crop:'peek'})}</span><div class="rug"><div class="sadu"></div>${row(FLAT[0],'dn')}${row(FLAT[1],'cur')}${row(FLAT[2],'lk')}<div class="sadu"></div></div><div class="fringe"></div></div>`;
  $('feet').innerHTML=foot(1,'<b>Shaatir!</b>')+foot(0,'<b>Not quite</b>Correct answer: <span class="ar" style="font-size:22px">شلونك</span>');
  $('end').innerHTML=`<div class="qw end anim"><p class="qp">Stage complete</p><p class="qs">A new band for your rug: ${FLAT[1].n}</p><div class="ecat onrug">${C(cat,'happy')}</div><div class="woven" style="--pat:${pat(FLAT[1])}"></div><div class="bigstars">${[1,2,3].map(i=>IC.dia(i<=3,'#e9a21b')).join('')}</div>${tiles('+16','100%','4')}<p class="qs">Perfect run. Yalla, on to the next stage.</p></div>`;
  $('tests').innerHTML=`<div class="box"><div class="qw end"><p class="qp">Test passed</p><p class="qs">Unit test</p><div class="ecat">${C(cat,'happy')}</div><div class="score ok"><b>94%</b><small>17 of 18 right · 80% to pass</small></div></div></div>
  <div class="box"><div class="qw end"><p class="qp">Not quite yet</p><p class="qs">Unit test</p><div class="ecat">${C(cat,'oops')}</div><div class="score"><b>61%</b><small>11 of 18 right · 80% to pass</small></div></div></div>
  <div class="box"><div class="qw end out"><p class="qp">Out of lives</p><div class="ecat">${C(cat,'oops')}</div><p class="qs">No problem. Every mistake teaches you something.</p></div></div>`;
  $('prof').innerHTML=[1,0].map(on=>`<section class="psec pcat"><h2>Your cat</h2><div class="pcatin">${C(cat,on?'sit':'sleep')}<p><b>${c.nm} <span class="ar" lang="ar">${c.ar}</span></b>${c.about[0].toUpperCase()+c.about.slice(1)}. ${on?'Keeps you company while you learn.':'Asleep until your next lesson.'}</p></div></section>`).join('<br>');
  $('home').innerHTML=`<section class="hl-hero">${rug()}</section>${catsArt()}`;
}
document.addEventListener('click',e=>{
  const r=e.target.closest('button[data-rug]');if(r){rugC=rugC===r.dataset.rug?null:r.dataset.rug;setRug(rugC);draw();return}
  const b=e.target.closest('[data-cat]');if(b){cat=b.dataset.cat;draw();return}
  if(e.target.closest('[data-dark]')){dark=!dark;draw()}
});
draw();
petCats((id,p,el)=>C(id,p,{rug:el.dataset.rug,crop:el.dataset.crop}));
