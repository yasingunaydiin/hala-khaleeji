/* The Words tab: every word and phrase from the bands you have woven, searchable, with its recording. */
import {say,spk} from '../core/audio.js';
import {$} from '../core/dom.js';
import {isDone} from '../core/progress.js';
import {looseKeys} from '../core/review.js';
import {S} from '../core/store.js';
import {FLAT,UNITS} from '../data/units.js';
import {locTag} from './loc.js';

/* words from woven bands, grouped by unit, without repeats */
function learnedWords(){
  const seen=new Set(),loose=new Set(looseKeys().map(k=>k.slice(k.indexOf('~')+1))),groups=[];
  for(const u of UNITS){
    const ws=[];
    for(const st of u.st){
      if(!st.items||st.m==='tr'||!isDone(st))continue;
      for(const it of st.items){const k=it.ar+'|'+it.en;if(seen.has(k))continue;seen.add(k);
        ws.push({ar:it.ar,tr:st.m==='az'?it.az:it.tr,en:st.six?`${it.en} (${it.cs.length} of 6 countries)`:it.en,c:st.six?it.cs.join(','):it.c,loose:loose.has(it.ar)})}
    }
    if(ws.length)groups.push({u,ws});
  }
  return groups;
}
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ًͯ-ْʿ’'-]/g,'');
const row=w=>`<li class="wd${w.loose?' lz':''}">${spk(w.ar)}<span class="wa ar" lang="ar" dir="rtl">${w.ar}</span><span class="wt"><b>${w.en}</b><small>${w.tr}</small>${w.loose?'<em>Loose thread</em>':''}</span>${locTag(w.c)}</li>`;
function draw(){
  const q=norm($('#w-q').value.trim()),groups=learnedWords();
  const total=groups.reduce((a,g)=>a+g.ws.length,0);
  $('#w-count').textContent=total?`${total} word${total>1?'s':''} and phrases woven so far.`:'';
  let h='';
  if(!total)h='<p class="wempty">Weave your first band and its words will appear here.</p>';
  else if(q){const hits=groups.flatMap(g=>g.ws).filter(w=>norm(w.ar+' '+w.tr+' '+w.en).includes(q));
    h=hits.length?`<ul class="wl">${hits.map(row).join('')}</ul>`:`<p class="wempty">No woven word matches “${$('#w-q').value.trim()}”.</p>`}
  else h=groups.map(g=>`<h2 class="wh"><span>${g.u.lv} · ${g.u.t}</span><small>${g.ws.length}</small></h2><ul class="wl">${g.ws.map(row).join('')}</ul>`).join('');
  $('#w-list').innerHTML=h;
}
function renderWords(){
  const v=$('#v-words');
  if(!v.dataset.built){v.dataset.built='1';
    v.innerHTML=`<h1 class="lead">Your words</h1><p class="sub" id="w-count"></p>
    <label class="wsearch"><span class="vh">Search your words</span><input id="w-q" type="search" placeholder="Search in English, Arabic or transliteration" autocomplete="off"></label>
    <div id="w-list"></div>`;
    $('#w-q').addEventListener('input',draw);
    v.addEventListener('click',e=>{const s=e.target.closest('[data-say]');if(s)say(s.dataset.say)});
  }
  draw();
}

export {renderWords};
