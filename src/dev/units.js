/* The unit preview (units.html, on the dev server and the live site): every screen of one band's lesson, or of a unit test, side by side,
   in the dialect chosen at the top. Screens are drawn by the lessons' own code (src/lessons/screens.js), with the same
   frame, answer bar and MSA line, so they look as they do in a lesson. Nothing is saved. */
import '../styles/base.css';
import '../styles/lesson.css';
import {say} from '../core/audio.js';
import {DIALECTS} from '../data/dialects.js';
import {msaLine} from '../data/msa.js';
import {UNITS} from '../data/units.js';
import {applyDialect} from '../data/variants.js';
import {buildLesson} from '../lessons/questions.js';
import {qHtml} from '../lessons/screens.js';
import {buildTest} from '../lessons/tests.js';
import {IC} from '../ui/icons.js';
import {cpat,pat} from '../ui/patterns.js';

const $=id=>document.getElementById(id);
const P=new URLSearchParams(location.search);
let state=P.get('s')||'q',width=P.get('w')||'phone';
$('dial').innerHTML=Object.entries(DIALECTS).map(([k,d])=>`<option value="${k}">${d.nm}</option>`).join('');
$('unit').innerHTML=UNITS.map((u,i)=>`<option value="${i}">${u.lv} · ${u.t}</option>`).join('');
if(P.get('d'))$('dial').value=P.get('d');
if(P.get('u'))$('unit').value=P.get('u');
const fillBands=()=>{const u=UNITS[+$('unit').value];
  $('band').innerHTML=u.st.map((s,i)=>`<option value="${i}">${s.n}</option>`).join('')+(u.free?'':'<option value="test">Unit test</option>')};
fillBands();if(P.get('b'))$('band').value=P.get('b');
if(!$('band').value)$('band').selectedIndex=0;   /* a link to a band or test this unit doesn't have */

const PRAISE='Mumtaaz!';
/* the answer bar, as check() and show() in runtime.js set it */
function foot(q){
  if(q.y==='intro')return['','','Continue'];
  if(q.y==='match')return state==='q'?['','Tap a pair that belongs together.','Check']:['ok','<b>All pairs matched!</b>','Continue'];
  if(state==='q')return['',q.lis?'<button type="button" class="linkb nolis" data-nolis>Can\'t listen now</button>':'','Check'];
  if(state==='ok')return['ok',`<b>${PRAISE}</b>${msaLine(q)}`,'Continue'];
  const ar=/[؀-ۿ]/.test(q.show);
  return['bad',`<b>Not quite</b>Correct answer: <span class="${ar?'ar':''}" style="font-size:${ar?'22px':'inherit'}">${q.show}</span>${msaLine(q)}`,'Continue'];
}
/* one screen in its lesson frame; answered screens mark the right option, the wrong one picked, or the built sentence */
function shot(q,i,n,st,test){
  const L={st,mt:{l:null,r:null,done:0},built:[]};
  if(q.y==='build'&&state!=='q'){const used=new Set();L.built=(state==='ok'?q.ans:q.ans.slice(0,-1)).map(w=>{const j=q.bank.findIndex((b,k)=>!used.has(k)&&b.toLowerCase()===w.toLowerCase());used.add(j);return j}).filter(j=>j>=0)}
  if(q.y==='match'&&state!=='q'){L.mt.L=q.pairs.map((p,k)=>k);L.mt.R=q.pairs.map((p,k)=>k);L.mt.dn=new Set(L.mt.L)}
  let h=qHtml(q,L);
  if(q.y==='mcq'&&state!=='q'){const d=document.createElement('div');d.innerHTML=h;const bs=[...d.querySelectorAll('.opt')];
    const r=q.opts.findIndex(o=>o.k===q.ans);bs.forEach(b=>b.disabled=true);if(bs[r])bs[r].classList.add('right');
    if(state==='bad'){const w=q.opts.findIndex(o=>o.k!==q.ans);if(bs[w])bs[w].classList.add('wrong')}h=d.innerHTML}
  const[cls,note,btn]=foot(q),cc=st.mot;
  const hearts=test?`<span class="qn">${i+1} / ${n}</span>`:Array.from({length:5},(_,k)=>IC.dia(k<5)).join('');
  return`<div class="shot"><h3>${i+1} of ${n} · ${q.y==='intro'?'card':q.y}${q.rk?' · '+q.rk.split('~')[1]:''}</h3>
  <section class="lesson${cc?' country':''}" style="--pat:${cc?cpat(cc):pat(st)}"><div class="lt"><button class="ib" type="button">${IC.x}</button><span class="ltag">${cc?`<i></i><span>${st.n}</span>`:test?'<i></i><span>Unit test</span>':''}</span><div class="prog"><i style="width:${i/n*100}%"></i></div><span class="hearts">${hearts}</span><span></span></div>
  <div class="lb">${h}</div>
  <div class="foot${cls?' '+cls:''}"><div class="fin"><div class="fb">${note}</div><button class="btn" type="button">${btn}</button></div></div></section></div>`;
}
function show(){
  const d=$('dial').value;applyDialect(d);
  const u=UNITS[+$('unit').value],b=$('band').value,test=b==='test';
  const st=test?u.st[u.st.length-1]:u.st[+b];
  const qs=test?buildTest([u],15):buildLesson(st,false);
  $('stage').className=width;
  $('stage').innerHTML=qs.map((q,i)=>shot(q,i,qs.length,st,test)).join('');
  $('count').textContent=`${qs.length} screens`;
  history.replaceState(null,'',`?d=${d}&u=${$('unit').value}&b=${b}&s=${state}&w=${width}`);
}
const press=(sel,v)=>document.querySelectorAll(sel).forEach(x=>x.setAttribute('aria-pressed',x.dataset.st===v||x.dataset.w===v));
document.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{state=b.dataset.st;press('[data-st]',state);show()});
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{width=b.dataset.w;press('[data-w]',width);show()});
press('[data-st]',state);press('[data-w]',width);
$('dial').onchange=show;$('band').onchange=show;$('again').onclick=show;
$('unit').onchange=()=>{fillBands();show()};
/* tap anything with Arabic to hear it, in the voice of the dialect being previewed */
$('stage').addEventListener('click',e=>{const sp=e.target.closest('[data-say]');if(sp){say(sp.dataset.say,sp.dataset.c,sp.dataset.v||$('dial').value+'-m');return}
  const o=e.target.closest('.opt');if(o){const t=o.querySelector('.ar');if(t)say(t.textContent,'',$('dial').value+'-m')}});
show();
