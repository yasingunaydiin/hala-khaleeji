/* Reusable cards: letter, short vowel, mastery bar and stage summary. */
import {spk} from '../core/audio.js';
import {LMAX} from '../core/progress.js';
import {HEX} from '../data/harakat.js';
import {forms,sndLabel} from '../data/letters.js';

const letterCard=l=>`<div class="card">${spk(l.ar)}<div class="big ar" lang="ar">${l.ar}</div><h2>${l.nm}</h2><div class="tr">${sndLabel(l)}</div><p class="note">${l.hint}</p><div class="forms">${forms(l.ar).map(([n,f])=>`<div><span class="ar" lang="ar">${f}</span><small>${n}</small></div>`).join('')}</div><div class="ex"><span class="ar" lang="ar">${l.w}</span>${l.wt}, ${l.we}</div></div>`;
const harCard=v=>`<div class="card">${spk(v.ar)}<div class="big ar" lang="ar">${v.ar}</div><h2>${v.nm}</h2><div class="tr">short “${v.tr}”</div><p class="note">Written as ${v.where}. Say ${v.say}.</p><div class="hex">${HEX[v.k].map(([a,t,e])=>`<button type="button" data-say="${a}"><span class="ar" lang="ar">${a}</span><span>${t}${e?` <small>· ${e}</small>`:''}</span></button>`).join('')}</div></div>`;
const lmBar=(n,cls='',nw=-1)=>`<span class="lmb${cls?' '+cls:''}${n>=LMAX?' max':''}" aria-hidden="true">${[0,1,2,3,4].map(i=>`<i class="${i<n?'f':''}${i===nw?' new':''}"></i>`).join('')}</span>`;
const meta=s=>s.mot?`<span class="ar" lang="ar">${s.arn}</span> · ${s.items.length} local words`:s.k==='L'?(s.rev?'28 letters, mixed':`<span class="ar" lang="ar" dir="rtl">${[...s.L].join(' ')}</span>`):`${s.items.length} ${s.P?'phrases':s.m==='tr'?'sounds':'words'}`;

/* a lesson's explanation (src/data/explain.js): its paragraphs, then links to read more, opening in a new tab */
const exHtml=e=>`<div class="exp">${e.t.split('\n').map(p=>`<p>${p}</p>`).join('')}${e.lk.length?`<p class="exl"><b>Read more:</b> ${e.lk.map(l=>`<a href="${l.u}" target="_blank" rel="noopener">${l.n}</a>`).join(' · ')}</p>`:''}</div>`;

export {exHtml,harCard,letterCard,lmBar,meta};
