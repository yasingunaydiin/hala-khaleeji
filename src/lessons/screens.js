/* The markup of one lesson screen (a new word, a question, a match, a sentence to build), drawn from the question and the
   lesson's state L (its band st, the match state mt, the built tiles). Used by lessons (runtime.js) and by the preview page
   units.html, so the preview always looks like the real lesson. */
import {spk} from '../core/audio.js';
import {muted} from '../core/prefs.js';
import {sh} from '../core/util.js';
import {FLAG} from '../data/art.js';
import {VOICES} from '../data/voices.js';
import {CN,GULF} from './questions.js';
import {exHtml,harCard,letterCard} from '../ui/cards.js';
import {IC} from '../ui/icons.js';
import {locTag} from '../ui/loc.js';
import {hintAr} from '../ui/hint.js';

/* a sentence on a question screen (not in tests, which give no hints), its words tappable for their meaning (hint.js); the gap of a fill-the-gap stays as it is */
const GAP=/(<span class="gap"[^>]*>[^<]*<\/span>)/;
const hintBig=(q,L)=>q.hint&&!L.test?q.big.split(GAP).map(x=>GAP.test(x)?x:hintAr(x,q.hint!=='part')).join(''):q.big;

/* a reading passage: tap a line to hear it; English shows on request */
const passCard=q=>`<p class="qp">Read</p><div class="card pass"><h2>${q.title}</h2>${q.pass.map(l=>`<button type="button" class="pl" data-say="${l[0]}"><span class="ar" lang="ar" dir="rtl">${l[0]}</span><small>${l[1]}</small><em>${l[2]}</em></button>`).join('')}<button type="button" class="linkb entog" data-entog>Show English</button></div>`;
/* a conversation to listen to: play it all, or open the words and tap a line; each speaker has their own voice */
const talkWho=w=>{const[a,b]=(w||'kw-m,kw-f').split(',');return{A:a,B:b}};
const vName=v=>{const[c,s]=v.split('-');return VOICES[c][s]};
const talkCard=q=>{const w=talkWho(q.talk.who);
  return`<p class="qp">Listen</p><div class="card pass talk"><h2>${q.title}</h2><p class="note">Listen to the whole conversation, then answer the questions. Open the words if you need them.</p>
  <button type="button" class="btn tplay" data-talkplay>${IC.spk}<span>Play the conversation</span></button>
  <details class="twords"${muted()?' open':''}><summary>Show the words</summary>${q.talk.lines.map((l,i)=>`<button type="button" class="pl tl tl-${l.sp}" data-say="${l.ar}" data-v="${w[l.sp]}" data-tl="${i}"><b>${vName(w[l.sp])}</b><span class="ar" lang="ar" dir="rtl">${l.ar}</span><small>${l.tr}</small><em>${l.en}</em></button>`).join('')}
  <button type="button" class="linkb entog" data-entog>Show English</button></details></div>`};
/* one word (or phrase) in all six countries */
const sixCard=c=>`<p class="qp">One ${Object.values(c.forms).some(f=>/\s/.test(f.ar))?'phrase':'word'}, six countries</p><div class="card six"><h2>“${c.en}”</h2>${GULF.map(k=>`<button type="button" class="sx" data-say="${c.forms[k].ar}" data-c="${k}"><svg class="fl" viewBox="0 0 30 20" aria-hidden="true">${FLAG[k]}</svg><span class="cn">${CN[k]}</span><span class="ar" lang="ar" dir="rtl">${c.forms[k].ar}</span><small>${c.forms[k].tr}</small></button>`).join('')}</div>`;
function qHtml(q,L){
  let h='<div class="qw">';
  if(q.y==='intro'){
    if(q.ex)h+=`<p class="qp">Before you start</p><div class="card excard"><h2>${L.st.n}</h2>${exHtml(q.ex)}</div>`;
    else if(q.har)h+=`<p class="qp">Short vowel</p>`+harCard(q.it);
    else if(q.isL)h+=`<p class="qp">New letter</p>`+letterCard(q.it);
    else if(q.pass)h+=passCard(q);
    else if(q.talk)h+=talkCard(q);
    else if(q.six)h+=sixCard(q.six);
    else if(L.st.m==='az'){const it=q.it;h+=`<p class="qp">New message word</p><div class="card">${spk(it.ar)}<div class="big lat">${it.az}</div><div class="big ar ${it.ar.length>6?'ph':'w'} sm2" lang="ar">${it.ar}</div><h2>${it.en}</h2>${it.note?`<p class="note">${it.note}</p>`:''}</div>`}
    else{const it=q.it,m=L.st.m;h+=`<p class="qp">${L.st.P?'New phrase':m==='tr'?'New sound':'New word'}</p><div class="card">${spk(it.ar)}<div class="big ar ${it.ar.length>6?'ph':'w'}" lang="ar">${it.ar}</div><div class="tr">${it.tr}</div><h2>${m==='tr'?it.en:it.en}</h2>${locTag(it.c,it.rg)}${it.note?`<p class="note">${it.note}</p>`:''}</div>`}
  }else if(q.y==='mcq'){
    if(q.talk)h+=`<div class="again talkq"><button type="button" class="btn ghost tplay" data-talkplay>${IC.spk}<span>Play the conversation again</span></button></div><details class="again"${muted()?' open':''}><summary>Read the conversation</summary>${q.talk.lines.map(l=>`<p><span class="ar" lang="ar" dir="rtl">${L.test?l.ar:hintAr(l.ar)}</span><small>${l.tr}</small></p>`).join('')}</details>`;
    if(q.pass)h+=`<details class="again"><summary>Read the text again</summary>${q.pass.map(l=>`<p><span class="ar" lang="ar" dir="rtl">${L.test?l[0]:hintAr(l[0])}</span><small>${l[1]}</small></p>`).join('')}</details>`;
    if(q.ctx)h+=`<div class="chat">${q.ctx.map(b=>`<div class="bub">${spk(b.ar)}<div><span class="ar" lang="ar" dir="rtl">${b.ar}</span><small>${b.tr} · ${b.en}</small></div></div>`).join('')}</div>`;
    h+=`<p class="qp">${q.p}</p>${q.s?`<p class="qs">${q.s}</p>`:''}${locTag(q.loc,q.rg)}`;
    if(q.lis)h+=spk(q.lis,'huge');
    if(q.big&&q.lat)h+=`<div class="big lat msg">${q.big}</div>`;
    else if(q.big)h+=`<div class="big ar${q.bw?(q.ph?' ph':' w'):''}" lang="ar">${hintBig(q,L)}</div>`;
    h+=`<div class="opts">${q.opts.map((o,i)=>`<button class="opt" data-i="${i}"><span class="k">${i+1}</span><span class="${o.ar?'ar'+(o.sm?' sm':'')+(o.xl?' xl':''):''}" ${o.ar?'lang="ar"':''}>${o.a}</span>${o.b?`<small>${o.b}</small>`:''}</button>`).join('')}</div>`;
  }else if(q.y==='match'){
    if(!L.mt.L){L.mt.L=sh(q.pairs.map((p,i)=>i));L.mt.R=sh(q.pairs.map((p,i)=>i));L.mt.dn=new Set()}
    h+=`<p class="qp">Match the pairs</p><div class="match"><div>${L.mt.L.map(i=>`<button class="mt ar${L.mt.dn.has(i)?' dn':''}" lang="ar" data-side="l" data-k="${i}">${q.pairs[i][0]}</button>`).join('')}</div><div>${L.mt.R.map(i=>`<button class="mt${L.mt.dn.has(i)?' dn':''}" data-side="r" data-k="${i}">${q.pairs[i][1]}</button>`).join('')}</div></div>`;
  }else if(q.y==='build'){
    h+=`<p class="qp">${q.p}</p>${q.big?`<div class="big ar ph" lang="ar">${hintBig(q,L)}</div>`:''}${q.s?`<p class="qs">${q.s} ${spk(q.say)}</p>`:''}
    <div class="ans" ${q.ar?'dir="rtl"':''}>${L.built.map((b,j)=>`<button class="tile${q.ar?' ar':''}" data-out="${j}">${q.bank[b]}</button>`).join('')}</div>
    <div class="bank" ${q.ar?'dir="rtl"':''}>${q.bank.map((w,j)=>`<button class="tile${q.ar?' ar':''}${L.built.includes(j)?' used':''}" data-in="${j}">${w}</button>`).join('')}</div>`;
  }
  return h+'</div>';
}

export {qHtml,talkWho};
