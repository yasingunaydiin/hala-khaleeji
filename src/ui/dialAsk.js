/* Asking which Gulf dialect to learn (see plans/country-dialects.md), once:
   in a popup that has to be answered: new learners right after signing up, existing learners the next time they open Hala.
   There is no standard dialect, so everyone answers it. Answering sets dlt so it isn't asked again. */
import {ME} from '../account/session.js';
import {track} from '../core/analytics.js';
import {myVoice,setVoice} from '../core/audio.js';
import {bandsIn,isDone} from '../core/progress.js';
import {S,save} from '../core/store.js';
import {FLAG} from '../data/art.js';
import {DIALECTS,pickable} from '../data/dialects.js';
import {FLAT} from '../data/units.js';
import {applyDialect} from '../data/variants.js';
import {closeSheet,openSheet,shbg} from './sheet.js';

/* switch dialect; the voice moves to that country, keeping man or woman */
function setDial(d){
  const sx=myVoice().split('-')[1];
  S.dial=d;S.dlt=Date.now();S.vc=d+'-'+sx;S.vct=Date.now();setVoice(S.vc);applyDialect(d);save();track('dialect_set',{dialect:d});
}
/* arriving from a dialect page ("Start learning Emirati" opens /?d=ae): a learner who hasn't chosen yet sees that dialect
   offered first; one who has chosen is switched to it (takeSug). Nothing is lost: each dialect keeps its own progress */
let SUG=(()=>{try{const q=new URLSearchParams(location.search).get('d');if(q&&DIALECTS[q]){sessionStorage.setItem('hala-sug',q);history.replaceState(null,'',location.pathname+location.hash)}return sessionStorage.getItem('hala-sug')}catch(e){return null}})();
const offer=()=>{const k=pickable();return SUG&&k.includes(SUG)?[SUG,...k.filter(x=>x!==SUG)]:k};
const dropSug=()=>{SUG=null;try{sessionStorage.removeItem('hala-sug')}catch(e){}};
function takeSug(){
  if(!SUG||!ME||!S.dlt)return false;
  const d=SUG;dropSug();if(S.dial===d)return false;
  setDial(d);return true;
}
const unasked=()=>!!ME&&!S.dlt;
const isNew=()=>!(+S.xp)&&!FLAT.some(isDone);
const flags=()=>`<div class="goals vcs dls" role="group" aria-label="Dialect">${offer().map(k=>`<button type="button"${k===SUG?' class="sug"':''} data-pickdial="${k}"><svg viewBox="0 0 30 20" aria-hidden="true">${FLAG[k]}</svg><b>${DIALECTS[k].land}</b></button>`).join('')}</div>`;
/* new learners: a page of its own right after signing up (the router shows it instead of the course) */
const needsPage=()=>unasked()&&isNew();
function renderDialPage(){
  const el=document.getElementById('v-dial');
  el.innerHTML=`<div class="dpage"><div class="sadu"></div><h1>Which Gulf Arabic do you want to learn?</h1>
    <p class="sub">Pick a country and every lesson follows its dialect, read by voices from there. You can learn the others too, and change it any time with the flag at the top.</p>
    <div class="dcards">${offer().map(k=>`<button type="button"${k===SUG?' class="sug"':''} data-pickdial="${k}"><svg viewBox="0 0 30 20" aria-hidden="true">${FLAG[k]}</svg><b>${DIALECTS[k].land}</b><small>${DIALECTS[k].nm}</small></button>`).join('')}</div></div>`;
}
/* learners who already had progress: once, in the middle of the screen, and it has to be answered */
function askNew(){
  if(!unasked()||isNew()||!shbg.hidden)return;
  openSheet(`<div class="dask"><h3>Choose your dialect</h3><p class="meta">I hope you’re enjoying the site! It’s still in beta, so new features and changes will happen. You can now choose which Gulf country’s dialect you learn. Your progress isn’t lost: it has shifted to the specific country dialect you have finished.</p>${flags()}</div>`,{must:true,mid:true});
}
/* the flag in the top bar: a white bubble drops down under it with every country's flag and the bands done in each */
let pop=null;
function placePop(){
  const f=document.getElementById('st-dial');if(!pop||!f)return;
  const r=f.getBoundingClientRect(),w=pop.offsetWidth,m=8;
  const x=Math.min(Math.max(r.left+r.width/2-w/2,m),innerWidth-w-m);
  pop.style.left=x+'px';pop.style.top=(r.bottom+12)+'px';
  pop.style.setProperty('--tail',(r.left+r.width/2-x)+'px');
}
function closePop(back){
  if(!pop)return;pop.remove();pop=null;
  const f=document.getElementById('st-dial');f.setAttribute('aria-expanded','false');back&&f.focus();
}
function dialSheet(){
  if(pop){closePop();return}
  const f=document.getElementById('st-dial');
  pop=document.createElement('div');pop.className='dpop';pop.id='dial-pop';
  pop.innerHTML=`<p class="dpt">Your dialect</p><div class="dpg" role="radiogroup" aria-label="Dialect">${pickable().map(k=>{const n=bandsIn(k);return`<button type="button" role="radio" aria-checked="${S.dial===k}" data-pickdial="${k}"><svg viewBox="0 0 30 20" aria-hidden="true">${FLAG[k]}</svg><b>${DIALECTS[k].nm}</b><small>${n?`${n} of ${FLAT.length} bands`:'Not started'}</small></button>`}).join('')}</div><p class="dpn">Each dialect has its own rug, so switching never loses anything.</p>`;
  document.body.appendChild(pop);f.setAttribute('aria-expanded','true');placePop();
  const c=pop.querySelector('[aria-checked=true]')||pop.querySelector('button');c&&c.focus({preventScroll:true});
}
/* tapping anywhere else, Escape, or the window changing size closes it */
document.addEventListener('pointerdown',e=>{if(pop&&!pop.contains(e.target)&&!e.target.closest('#st-dial'))closePop()});
addEventListener('keydown',e=>{if(pop&&e.key==='Escape'){e.stopPropagation();closePop(true)}},true);
addEventListener('resize',placePop);
addEventListener('scroll',placePop,{passive:true});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-pickdial]');if(!b)return;
  setDial(b.dataset.pickdial);dropSug();
  if(b.closest('#dial-pop'))closePop(true);
  else if(!shbg.hidden)closeSheet();
  if(b.closest('#v-dial')){scrollTo(0,0);import('./router.js').then(r=>r.render());return}   /* from the page: on to the course */
  document.dispatchEvent(new Event('hala:dialect'));
});

export {askNew,dialSheet,needsPage,renderDialPage,setDial,takeSug};
