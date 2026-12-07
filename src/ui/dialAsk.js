/* Asking which Gulf dialect to learn (see plans/country-dialects.md), once:
   new learners in a sheet right after signing up, existing learners in a card on the Learn page.
   Only asked when more than one dialect can be picked (all six on the dev server; on the live site,
   once a second dialect is ready). Answering, or keeping things as they are, sets dlt so it isn't asked again. */
import {ME} from '../account/session.js';
import {track} from '../core/analytics.js';
import {myVoice,setVoice} from '../core/audio.js';
import {bandsIn,isDone} from '../core/progress.js';
import {S,save} from '../core/store.js';
import {FLAG} from '../data/art.js';
import {DIALECTS,pickable} from '../data/dialects.js';
import {FLAT} from '../data/units.js';
import {closeSheet,openSheet,shbg,sheet} from './sheet.js';

/* switch dialect; the voice moves to that country, keeping man or woman */
function setDial(d){
  const sx=myVoice().split('-')[1];
  S.dial=d;S.dlt=Date.now();S.vc=d+'-'+sx;S.vct=Date.now();setVoice(S.vc);save();track('dialect_set',{dialect:d});
}
const unasked=()=>!!ME&&!S.dlt&&pickable().length>1;
const isNew=()=>!(+S.xp)&&!FLAT.some(isDone);
const flags=()=>`<div class="goals vcs dls" role="group" aria-label="Dialect">${pickable().map(k=>`<button type="button" data-pickdial="${k}"><svg viewBox="0 0 30 20" aria-hidden="true">${FLAG[k]}</svg><b>${DIALECTS[k].land}</b></button>`).join('')}</div>`;
/* new learners: a sheet, once per visit until they choose */
let shown=false;
function askNew(){
  if(!unasked()||!isNew()||shown||!shbg.hidden)return;
  shown=true;
  openSheet(`<div class="dask"><h3>Which Gulf Arabic do you want to learn?</h3><p class="meta">Pick a country and every lesson follows its dialect. You can learn the others too, and change this any time in your Profile.</p>${flags()}</div>`);
  const f=sheet.querySelector('[data-pickdial]');f&&f.focus({preventScroll:true});
}
/* the flag in the top bar: switch dialect, with bands done in each */
function dialSheet(){
  openSheet(`<div class="dask"><h3>Your dialect</h3><p class="meta">Each dialect has its own rug, so switching never loses anything. The alphabet and reading count in every dialect.</p>
    <div class="goals vcs dls" role="radiogroup" aria-label="Dialect">${pickable().map(k=>{const n=bandsIn(k);return`<button type="button" role="radio" aria-checked="${S.dial===k}" data-pickdial="${k}"><svg viewBox="0 0 30 20" aria-hidden="true">${FLAG[k]}</svg><b>${DIALECTS[k].nm}</b><small>${n?`${n} of ${FLAT.length} bands`:'Not started'}</small></button>`}).join('')}</div>
    ${DIALECTS[S.dial].ready?'':`<p class="meta dlnote">${DIALECTS[S.dial].nm} words aren’t written yet, so its lessons use Kuwaiti for now.</p>`}
    <div class="row" style="margin-top:14px"><button class="btn ghost" type="button" data-close>Close</button></div></div>`);
  const f=sheet.querySelector('[aria-checked=true]');f&&f.focus({preventScroll:true});
}
/* existing learners: a card on the Learn page until they answer */
function dialCard(){
  if(!unasked()||isNew())return'';
  return`<div class="loose dask"><span><b>Choose your dialect</b><small>I hope you’re enjoying the site! It’s still in beta, so new features and changes will happen. You can now choose which Gulf country’s dialect you learn. Your progress isn’t lost: it has shifted to the specific country dialect you have finished.</small>${flags()}<button type="button" class="lnk" data-keepdial>Keep going as I am</button></span></div>`;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-pickdial]'),k=e.target.closest('[data-keepdial]');if(!b&&!k)return;
  if(b)setDial(b.dataset.pickdial);else{S.dlt=Date.now();save();track('dialect_keep',{dialect:S.dial})}
  if(!shbg.hidden)closeSheet();
  document.dispatchEvent(new Event('hala:dialect'));
});

export {askNew,dialCard,dialSheet,setDial};
