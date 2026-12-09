/* The Words tab: every word and phrase from the bands you have woven, searchable, with its recording. */
import {say,spk} from '../core/audio.js';
import {$} from '../core/dom.js';
import {curLevel,isDone} from '../core/progress.js';
import {LEVELS} from '../data/levels.js';
import {looseKeys} from '../core/review.js';
import {S} from '../core/store.js';
import {LBY} from '../data/letters.js';
import {FLAT,UNITS} from '../data/units.js';
import {locTag} from './loc.js';

/* words from woven bands, grouped by unit, without repeats */
function learnedWords(){
  const seen=new Set(),loose=new Set(looseKeys().map(k=>k.slice(k.indexOf('~')+1))),groups=[];
  for(const u of UNITS){
    const ws=[];
    for(const st of u.st){
      /* alphabet bands teach letters, each with an example word (أسد, lion for ا): those words count too */
      if(st.L&&isDone(st)){for(const c of st.L){const l=LBY[c];if(!l||!l.w)continue;const k=l.w+'|'+l.we;if(seen.has(k))continue;seen.add(k);
        ws.push({ar:l.w,tr:l.wt,en:l.we,let:l,c:'',loose:false})}continue}
      if(!st.items||st.m==='tr'||!isDone(st))continue;
      for(const it of st.items){const k=it.ar+'|'+it.en;if(seen.has(k))continue;seen.add(k);
        ws.push({ar:it.ar,tr:st.m==='az'?it.az:it.tr,en:st.six?`${it.en} (${it.cs.length} of 6 countries)`:it.en,c:st.six?it.cs.join(','):it.c,rg:st.six?'':it.rg,loose:loose.has(it.ar)})}
    }
    if(ws.length)groups.push({u,ws});
  }
  return groups;
}
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ًͯ-ْʿ’'-]/g,'');
const row=w=>`<li class="wd${w.loose?' lz':''}">${spk(w.ar)}<span class="wa ar" lang="ar" dir="rtl">${w.ar}</span><span class="wt"><b>${w.en}${w.let?` <span class="wlet">· ${w.let.nm} <span lang="ar">${w.let.ar}</span></span>`:''}</b><small>${w.tr}</small>${w.loose?'<em>Loose thread</em>':''}</span>${locTag(w.c,w.rg)}</li>`;
/* tidy as the course grows: a level filter, then one folding card per unit; the newest unit starts open */
let LV='',OPEN=null;
function draw(){
  const q=norm($('#w-q').value.trim()),all=learnedWords();
  const total=all.reduce((a,g)=>a+g.ws.length,0);
  $('#w-count').textContent=total?`${total} word${total>1?'s':''} and phrases woven so far.`:'';
  const lvs=LEVELS.filter(l=>all.some(g=>g.u.lv===l.id));
  if(LV&&!lvs.some(l=>l.id===LV))LV='';
  if(!LV&&lvs.length)LV=lvs.some(l=>l.id===curLevel())?curLevel():lvs[lvs.length-1].id;
  const cnt=id=>all.filter(g=>g.u.lv===id).reduce((a,g)=>a+g.ws.length,0);
  $('#w-lv').innerHTML=!q&&lvs.length>1?lvs.map(l=>`<button type="button" role="radio" aria-checked="${l.id===LV}" data-wlv="${l.id}"><b>${l.id}</b><small>${cnt(l.id)}</small></button>`).join(''):'';
  let h='';
  if(!total)h='<p class="wempty">Finish your first band and its words will appear here.</p>';
  else if(q){const hits=all.flatMap(g=>g.ws).filter(w=>norm(w.ar+' '+w.tr+' '+w.en+(w.let?' '+w.let.nm:'')).includes(q));
    h=hits.length?`<ul class="wl">${hits.map(row).join('')}</ul>`:`<p class="wempty">No woven word matches “${$('#w-q').value.trim()}”.</p>`}
  else{
    const groups=all.filter(g=>g.u.lv===LV||lvs.length<2);
    if(!OPEN)OPEN=new Set([all[all.length-1].u.key]);   /* the newest unit with words */
    h=groups.map(g=>`<details class="wu" style="--c:${g.u.c}" data-wu="${g.u.key}"${OPEN.has(g.u.key)?' open':''}><summary><span class="wut"><b>${g.u.t}</b><small>${g.u.lv} · Unit ${g.u.li+1}</small></span><span class="war" lang="ar">${g.u.ar||''}</span><em>${g.ws.length}</em></summary><ul class="wl">${g.ws.map(row).join('')}</ul></details>`).join('');
  }
  $('#w-list').innerHTML=h;
}
function renderWords(){
  const v=$('#v-words');
  if(!v.dataset.built){v.dataset.built='1';
    v.innerHTML=`<h1 class="lead">Your words</h1><p class="sub" id="w-count"></p>
    <label class="wsearch"><span class="vh">Search your words</span><input id="w-q" type="search" placeholder="Search in English, Arabic or transliteration" autocomplete="off"></label>
    <div class="rlvs" id="w-lv" role="radiogroup" aria-label="Level"></div><div id="w-list"></div>`;
    $('#w-q').addEventListener('input',draw);
    v.addEventListener('click',e=>{const s=e.target.closest('[data-say]');if(s)say(s.dataset.say);
      const l=e.target.closest('[data-wlv]');if(l){LV=l.dataset.wlv;draw()}});
    v.addEventListener('toggle',e=>{const d=e.target.closest&&e.target.closest('[data-wu]');if(d&&OPEN)d.open?OPEN.add(d.dataset.wu):OPEN.delete(d.dataset.wu)},true);
  }
  draw();
}

export {renderWords};
