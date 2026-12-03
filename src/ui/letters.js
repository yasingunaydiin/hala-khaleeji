/* The Letters tab: the alphabet chart and the short vowels. */
import {say} from '../core/audio.js';
import {$} from '../core/dom.js';
import {LMAX,learned,lmOf} from '../core/progress.js';
import {HAR,HBY} from '../data/harakat.js';
import {LBY,LET} from '../data/letters.js';
import {harCard,letterCard,lmBar} from './cards.js';
import {openSheet} from './sheet.js';

function renderLetters(){
  const ln=learned();
  $('#lgrid').innerHTML=LET.map(l=>`<button class="lc${ln.has(l.ar)?' on':''}" data-letter="${l.ar}"><span class="ar" lang="ar">${l.ar}</span><b>${l.nm}</b><small>${l.tr}</small>${lmBar(lmOf(l.ar))}</button>`).join('');
  $('#hgrid').innerHTML=HAR.map(v=>`<button class="lc" data-har="${v.k}"><span class="ar" lang="ar">${v.ar}</span><b>${v.nm}</b><small>short “${v.tr}”</small></button>`).join('');
  {const n=lmOf('harakat');$('#hpr').innerHTML=`<span class="t"><b>Practise short vowels</b><small>${n>=LMAX?'Mastered. Practise any time to stay sharp.':n?`Level ${n} of ${LMAX} done`:'Read and hear fatha, damma and kasra'}</small>${lmBar(n)}</span><span class="go">${n>=LMAX?'Again':n?'Level '+(n+1):'Start'} →</span>`}
}
document.addEventListener('click',e=>{
  const hv=e.target.closest('[data-har]');if(hv){const v=HBY[hv.dataset.har];say(v.ar);openSheet(harCard(v)+`<div class="row" style="margin-top:16px"><button class="btn ghost" data-close>Close</button><button class="btn" type="button" data-drill="harakat">Practise short vowels</button></div>`);return}
  const l=e.target.closest('[data-letter]');if(l){const x=LBY[l.dataset.letter];say(x.ar);{const n=lmOf(x.ar);openSheet(letterCard(x)+`<div class="lmeta"><span>Your level</span><b>${n>=LMAX?'Mastered':n+' of '+LMAX}</b></div>${lmBar(n,'lg')}<div class="row" style="margin-top:16px"><button class="btn ghost" data-close>Close</button><button class="btn" type="button" data-drill="${x.ar}">${n>=LMAX?'Practise again':n?'Practise level '+(n+1):'Start practising'}</button></div>`)};return}
});

export {renderLetters};
