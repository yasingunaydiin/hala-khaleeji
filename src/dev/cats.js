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
}
document.addEventListener('click',e=>{
  const r=e.target.closest('button[data-rug]');if(r){rugC=rugC===r.dataset.rug?null:r.dataset.rug;setRug(rugC);draw();return}
  const b=e.target.closest('[data-cat]');if(b){cat=b.dataset.cat;draw();return}
  if(e.target.closest('[data-dark]')){dark=!dark;draw()}
});
draw();
petCats((id,p,el)=>C(id,p,{rug:el.dataset.rug,crop:el.dataset.crop}));

/* the real homepage (the app at /?home, dev server only), with the places a cat could go marked by number */
const SPOTS=`
.num{position:absolute;z-index:5;width:24px;height:24px;border-radius:50%;background:#b3261e;color:#fff;font:700 14px/24px sans-serif;text-align:center;box-shadow:0 0 0 2px var(--bg)}
.c svg{width:100%;height:100%;display:block}
.c1{width:30px;height:23px;display:inline-block}
.hl-strip li:first-child a{position:relative}
.hl-loom{position:relative}
.c2{position:absolute;z-index:2;top:-50px;right:18%;width:62px;height:54px}
.c3row{display:flex;align-items:flex-end;gap:8px;max-width:100%}
.c3row .hl-bub{max-width:none}
.c3row.l{justify-self:start}.c3row.r{justify-self:end}
.c3{flex:none;width:44px;height:33px}
.hl-st:first-child{position:relative}
.c4{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);width:38px;height:51px}
.hl-end{position:relative}
.c5{position:absolute;top:-33px;left:50%;transform:translateX(-50%);display:flex;gap:14px;z-index:1}
.c5 .c{width:44px;height:33px}`;
function spots(d){
  const hv=d.getElementById('v-home');if(!hv||!hv.querySelector('.hl-strip')||hv.dataset.spots)return false;
  hv.dataset.spots='1';
  d.head.insertAdjacentHTML('beforeend',`<style>${SPOTS}</style>`);
  const num=(el,n,css)=>{const b=d.createElement('span');b.className='num';b.textContent=n;b.style.cssText=css;el.appendChild(b)};
  const head=(id,cls)=>`<span class="c ${cls}">${C(id,'sit',{crop:'head'})}</span>`;
  /* 1: each country's cat beside its flag in the strip */
  hv.querySelectorAll('.hl-strip li a').forEach((a,i)=>{const id=CAT_IDS[i];if(id)a.querySelector('.hl-flag').insertAdjacentHTML('afterend',head(id,'c1'))});
  num(hv.querySelector('.hl-strip li:first-child a'),1,'left:-30px;top:-2px');
  /* 2: a cat peeking over the top of the loom, paws on the edge */
  const loom=hv.querySelector('.hl-loom');loom.insertAdjacentHTML('afterbegin',`<span class="c c2">${C('kw','sit',{crop:'peek'})}</span>`);num(loom,2,'right:4%;top:-48px');
  /* 3: two cats talking in the chat */
  hv.querySelectorAll('.hl-bub').forEach(b=>{const r=b.classList.contains('r'),w=d.createElement('div');w.className='c3row '+(r?'r':'l');b.replaceWith(w);w.appendChild(b);
    w.insertAdjacentHTML(r?'beforeend':'afterbegin',head(r?'bh':'kw','c3'))});
  const chat=hv.querySelector('.hl-chat');chat.style.position='relative';num(chat,3,'left:-30px;top:0');
  /* 4: a cat sitting on the first step */
  const st=hv.querySelector('.hl-st');st.insertAdjacentHTML('beforeend',`<span class="c c4">${C('kw','sit','none')}</span>`);num(st,4,'left:calc(100% + 2px);top:-40px');
  /* 5: all six peeking over the final section */
  const end=hv.querySelector('.hl-end');end.insertAdjacentHTML('afterbegin',`<div class="c5">${CAT_IDS.map(id=>head(id,'')).join('')}</div>`);num(end,5,'left:calc(50% + 200px);top:-30px');
  return true;
}
{
  const f=$('homef');
  const tick=()=>{try{const d=f.contentDocument;if(d&&spots(d)){setTimeout(()=>{f.style.height=d.documentElement.scrollHeight+'px'},300);return}}catch{}setTimeout(tick,300)};
  f.addEventListener('load',tick);
}
