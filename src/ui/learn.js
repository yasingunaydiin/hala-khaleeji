/* The Learn tab: the rug of units and bands, and the landmark scenery behind it. */
import {ME} from '../account/session.js';
import {myWants,setWant} from '../account/wants.js';
import {track} from '../core/analytics.js';
import {$} from '../core/dom.js';
import {goalOf,curIdx,stars as dias,curLevel,isDone,jumpUnits,lvDone,lvSteps,lvUnits,nextStep,testBest,testOk,testOpen,unitOpen,unlocked} from '../core/progress.js';
import {LEVELS,LVBY,PASS} from '../data/levels.js';
import {S} from '../core/store.js';
import {installCard} from './install.js';
import {askNew,dialCard} from './dialAsk.js';
import {dueKeys,looseKeys} from '../core/review.js';
import {today} from '../core/util.js';
import {CM,FLAG,LM,LMN,SCC} from '../data/art.js';
import {BASE,DIALECTS} from '../data/dialects.js';
import {LBY} from '../data/letters.js';
import {FLAT,UNITS} from '../data/units.js';
import {startLesson} from '../lessons/runtime.js';
import {meta} from './cards.js';
import {IC} from './icons.js';
import {pat,stars} from './patterns.js';
import {closeSheet,openSheet,sheet} from './sheet.js';

const inv=t=>t.replace(/fill="currentColor"/g,'fill="@B"').replace(/"#fff"/g,'"currentColor"').replace(/@B/g,'var(--bg)');
const scene=(c,d)=>{const l=inv(LM[c]),inner=CM[c].replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
  return `<svg class="${d?'dn':''}" data-sc="${c}" viewBox="0 0 1200 300" style="--sc:${SCC[c]}"><defs><pattern id="gp-${c}" width="16" height="16" patternUnits="userSpaceOnUse"><g transform="scale(${16/34})">${inner}</g></pattern></defs><g opacity="${d?1:.55}"><g transform="translate(-40 124) scale(1.6)" opacity=".75">${l}</g><g transform="translate(1240 124) scale(-1.6 1.6)" opacity=".75">${l}</g><g transform="translate(292 58) scale(2.2)">${l}</g></g><rect y="284" width="1200" height="16" fill="${d?`url(#gp-${c})`:'currentColor'}" opacity="${d?1:.35}"/></svg>`};
function pickScene(){
  const bd=$('#bd'),gs=[...document.querySelectorAll('.gap[data-sc]')];if(!gs.length||bd.hidden)return;
  let a=gs[0].dataset.sc,best=1e9;
  for(const g of gs){const r=g.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-innerHeight/2);if(d<best){best=d;a=g.dataset.sc}}
  bd.querySelectorAll('svg').forEach(v=>{v.classList.toggle('on',v.dataset.sc===a);v.setAttribute('preserveAspectRatio',innerWidth<700?'xMidYMax slice':'xMidYMax meet')});
}
let tick=0;
addEventListener('scroll',()=>{if(!tick){tick=1;requestAnimationFrame(()=>{tick=0;pickScene()})}},{passive:true});
addEventListener('resize',pickScene);
let viewLv=null;   /* the level shown on the Learn tab; follows your progress until you pick another */
const ring=(d,t)=>{const f=t?d/t:0,c=2*Math.PI*15;return `<svg class="ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle cx="18" cy="18" r="15" class="${f>=1?'full':''}" stroke-dasharray="${(f*c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 18 18)"/></svg>`};
const TEST_IC='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6l1 3H8z"/><rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 12l2 2 4-4"/></svg>';
const JUMP_IC='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/><path d="M5 20h14"/></svg>';
/* loose threads waiting to be re-woven */
const THREAD='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 18c3-6 5 4 8-2s5 4 8-2"/><path d="M4 10c3-6 5 4 8-2"/><circle cx="20" cy="8" r="1.5" fill="currentColor"/></svg>';
function looseCard(){
  const due=dueKeys().length,all=looseKeys().length;
  if(due)return`<button class="loose" type="button" data-review><span class="lic">${THREAD}</span><span><b>${due} loose thread${due>1?'s':''} to re-weave</b><small>Words you missed earlier. Get them right to weave them back in.</small></span><em>Re-weave</em></button>`;
  if(all)return`<p class="loose quiet">${THREAD}<span>${all} loose thread${all>1?'s':''} will come back for review in a few days.</span></p>`;
  return'';
}
/* learning another dialect than Kuwaiti: say which, and that words not yet written in it are Kuwaiti */
function dialNote(){
  if(!S.dial||S.dial===BASE)return'';const D=DIALECTS[S.dial];
  return`<p class="loose quiet dial"><svg viewBox="0 0 30 20" aria-hidden="true">${FLAG[S.dial]}</svg><span>You’re learning <b>${D.nm}</b>, with its own rug.${D.ready?'':` ${D.nm} words aren’t written yet, so these lessons use Kuwaiti for now.`} <a href="#profile">Change</a></span></p>`;
}
/* a short note on the day a streak saver kept the streak going */
function savedNote(){
  const[d,n]=String(S.svd||'').split(':');if(d!==today())return'';
  return`<p class="loose quiet saved">${IC.fire}<span>${+n>1?`${n} streak savers`:'A streak saver'} kept your ${S.streak}-day streak going.</span></p>`;
}
function renderPath(){
  const nx=nextStep(),ci=curIdx(),dx=S.day===today()?S.dx:0;
  const doneN=FLAT.filter(isDone).length;
  const lv=viewLv||curLevel(),LV=LVBY[lv],units=lvUnits(lv);
  const head=nx?(nx.test?`Unit test: ${nx.u.t}`:doneN?`Your rug has ${doneN} of ${FLAT.length} bands`:'Weave your first band'):'Every test passed. Mabrook!';
  const sub=nx?(nx.test?`Score ${PASS}% to open the next unit. You can retake it any time.`:`Next band: ${FLAT[ci].n}, ${nx.u.lv} unit ${nx.u.li+1}, ${nx.u.t.toLowerCase()}`):'Practise any band to keep it fresh. More levels are on the way.';
  const btn=nx?(nx.test?`<button class="btn" data-starttest="unit:${nx.u.key}">${testBest(nx.u)!=null?'Retake the test':'Take the test'}</button>`:`<button class="btn" data-start="${ci}">${doneN?'Continue weaving':'Start'}</button>`):'';
  let h=`<div class="lwrap"><aside class="lside"><section class="next"><div><h1>${head}</h1><p>${sub}</p></div>${btn}
  <div class="goal"><span>Today</span><div class="meter"><i style="width:${Math.min(100,dx/goalOf()*100)}%"></i></div><span>${dx>=goalOf()?'Goal met ✓':`${dx} / ${goalOf()} XP`}</span></div></section>${dialCard()}${dialNote()}${looseCard()}${savedNote()}${installCard()}</aside><div class="lpath">
  <button class="lvbar" type="button" data-levels><span class="lvid">${lv}</span><span class="lvt"><b>${LV.nm}</b><small>${lvDone(lv)} of ${lvSteps(lv)} lessons completed</small></span>${ring(lvDone(lv),lvSteps(lv))}<span class="chev" aria-hidden="true">▾</span></button>`;
  if(!units.length)h+=`<div class="soon"><b>${lv} · ${LV.nm} is coming soon</b><p>${LV.d}</p><p>New levels are being written now. Finish the levels before it in the meantime.</p></div>`;
  units.forEach(u=>{
    const ui=u.li,dn=u.st.filter(isDone).length,all=dn===u.st.length,open=unitOpen(u),gi=UNITS.indexOf(u);
    if(!open&&gi>0&&jumpUnits(u).length){
      const ju=jumpUnits(u),span=ju[0].lv!==u.lv?`all of ${ju[0].lv}`:ju.length>1?`units ${ju[0].li+1} to ${ju[ju.length-1].li+1}`:`unit ${ju[0].li+1}`;
      h+=`<button class="jump" type="button" data-jump="${u.key}">${JUMP_IC}<span><b>Jump here?</b><small>Already know ${span}? Pass a test to start at unit ${ui+1}.</small></span></button>`;
    }
    h+=`<div class="uw"><div class="rug"><div class="sadu"></div><div class="ub" style="--c:${u.c}"><h2>${u.t}</h2><span class="uar" lang="ar">${u.ar}</span><p>${lv} · Unit ${ui+1} · ${dn} of ${u.st.length} bands woven</p><details><summary>Tips for this unit</summary><p>${u.tip}</p></details></div><div class="sadu"></div>`;
    u.st.forEach(s=>{
      const i=FLAT.indexOf(s),lk=!unlocked(i),d=isDone(s),cur=i===ci;
      h+=`<button class="rw${lk?' lk':d?' dn':''}${cur?' cur':''}" data-stage="${i}" style="--pat:${pat(s)}" aria-label="${s.n}${lk?', locked':d?', done':''}"><span class="sw">${lk?IC.lock:''}</span><span class="rt"><b>${s.n}</b><small>${meta(s)}</small></span><span class="re">${d?stars(dias(s)):cur?'<em>Weave next</em>':''}</span></button>`;
    });
    const tb=testBest(u),ok=testOk(u),to=testOpen(u),tcur=nx&&nx.test===u;
    h+=`<button class="rw tst${ok?' dn':to?'':' lk'}${tcur?' cur':''}" data-test="${u.key}" aria-label="Unit test${ok?', passed':to?'':', locked'}"><span class="sw">${to||ok?TEST_IC:IC.lock}</span><span class="rt"><b>Unit test</b><small>${ok?`Passed · best ${tb}%`:tb!=null?`Best ${tb}% · ${PASS}% to pass`:to?`Score ${PASS}% to open the next unit`:'Weave every band above first'}</small></span><span class="re">${ok?'<span class="pass">Passed</span>':tcur?'<em>Take test</em>':''}</span></button>`;
    h+=`<div class="sadu"></div></div><div class="fringe"></div>${u.sc?`<div class="gap" data-sc="${u.sc}"><p>${all?`<b>Unit ${ui+1} complete.</b> ${LMN[u.sc][0].toUpperCase()+LMN[u.sc].slice(1)}, now in full colour.`:`Finish unit ${ui+1} to colour in ${LMN[u.sc]}.`}</p></div>`:''}</div>`;
  });
  $('#v-learn').innerHTML=h+'</div></div>';
  $('#bd').innerHTML=units.filter(u=>u.sc).map(u=>scene(u.sc,u.st.every(isDone))).join('');
  pickScene();
  askNew();
}
function levelsSheet(){
  const cur=curLevel(),shown=viewLv||cur;
  const soon=LEVELS.some(l=>!lvUnits(l.id).length);
  openSheet(`<div class="lvs"><h3>Levels</h3><p class="meta">From your first letters to fluent Gulf Arabic. Pass every unit test in a level to open the next one.${soon&&ME?' Waiting for a level? Tap <b>Soon</b> to let us know.':''}</p><ol>${LEVELS.map(l=>{
    const n=lvUnits(l.id).length,t=lvSteps(l.id),d=lvDone(l.id);
    return `<li><button type="button" class="lvr${l.id===shown?' on':''}${!n&&ME?' sn':''}" ${n?`data-lv="${l.id}"`:'disabled'}><i class="dot${d&&d>=t?' full':l.id===cur?' cur':''}"></i><span><b>${l.id} · ${l.nm}</b><small>${n?`${t} lessons · ${d} completed`:'Coming soon'}</small></span>${n?ring(d,t):ME?'':'<em>Soon</em>'}</button>${!n&&ME?wantBtn(l.id,false):''}</li>`}).join('')}</ol>
  <p class="wmsg" id="lv-wmsg" role="status"></p>
  <div class="row" style="margin-top:14px"><button class="btn ghost" type="button" data-close>Close</button></div></div>`);
  const f=sheet.querySelector('.lvs .lvr.on');f&&f.focus({preventScroll:true});
  if(ME)myWants(ME.uid).then(w=>w.forEach(id=>{const b=sheet.querySelector(`.lvs [data-want="${id}"]`);if(b&&!b.disabled)b.outerHTML=wantBtn(id,true)})).catch(()=>{});
}
/* "Soon" on a level that isn't written yet: tap it to say you're waiting (a thumbs up), tap again to take it back */
const THUMB='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h3z"/><path d="M7 10l4-8a3 3 0 0 1 3 3v4h5.5a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.1 21H7"/></svg>';
/* pop: the thumbs up bounces in and a "+1" floats up, when the learner has just tapped it */
const wantBtn=(id,on,pop)=>`<button type="button" class="want${on?' on':''}${pop?' pop':''}" data-want="${id}" aria-pressed="${on}" aria-label="${on?`You're waiting for ${id}. Tap to take it back`:`Let us know you're waiting for ${id}`}">${on?THUMB:'Soon'}${pop?'<span class="plus" aria-hidden="true">+1</span>':''}</button>`;
sheet.addEventListener('click',async e=>{
  const b=e.target.closest('.lvs [data-want]');if(!b||!ME||b.disabled)return;
  const id=b.dataset.want,on=b.getAttribute('aria-pressed')!=='true',m=sheet.querySelector('#lv-wmsg');
  const swap=(v,pop)=>{const x=sheet.querySelector(`.lvs [data-want="${id}"]`);if(x)x.outerHTML=wantBtn(id,v,pop);const y=sheet.querySelector(`.lvs [data-want="${id}"]`);y&&y.focus({preventScroll:true});return y};
  if(m)m.textContent='';
  const nb=swap(on,on);if(nb)nb.disabled=true;
  try{await setWant(ME.uid,id,on);track('level_want',{level:id,on})}
  catch(err){swap(!on);if(m)m.textContent='Couldn’t save that. Check your connection and try again.';return}
  const x=sheet.querySelector(`.lvs [data-want="${id}"]`);if(x)x.disabled=false;
  if(m)m.textContent=on?`Thanks! We know you’re waiting for ${id}.`:'';
});
function testSheet(key){
  const u=UNITS.find(x=>x.key===key),tb=testBest(u),ok=testOk(u),to=testOpen(u),nu=UNITS[UNITS.indexOf(u)+1];
  openSheet(`<div class="band" style="--pat:${pat(u.st[u.st.length-1])}"></div><h3>Unit test: ${u.t}</h3><p class="meta">${u.lv} · Unit ${u.li+1}${tb!=null?` · best score ${tb}%`:''}</p>
  <p>15 questions from every band in this unit, then a matching round. No hints and no second tries. Score ${PASS}% or more to pass${nu?`, which opens ${nu.lv!==u.lv?`level ${nu.lv}`:`unit ${nu.li+1}, ${nu.t}`}`:''}. You can retake it as often as you like.</p>
  ${to?`<div class="row"><button class="btn ghost" data-close>Close</button><button class="btn" data-starttest="unit:${u.key}">${tb!=null?'Retake the test':'Start the test'}</button></div>`
  :`<p class="meta">Weave every band in this unit first.</p><div class="row"><button class="btn ghost" data-close>Close</button></div>`}`);
}
function jumpSheet(key){
  const u=UNITS.find(x=>x.key===key),ju=jumpUnits(u),bands=ju.reduce((a,x)=>a+x.st.length,0);
  openSheet(`<div class="band" style="--pat:${pat(u.st[0])}"></div><h3>Jump to unit ${u.li+1}?</h3><p class="meta">${u.lv} · ${u.t}</p>
  <p>Already know some Arabic? Take a 20-question test on ${ju[0].lv!==u.lv?`everything in level ${ju[0].lv}`:ju.length>1?`units ${ju[0].li+1} to ${ju[ju.length-1].li+1}`:`unit ${ju[0].li+1}`} (${bands} bands). Score ${PASS}% or more and you start at unit ${u.li+1}; the bands you skip count as woven. If it doesn't go well, nothing is lost and you can try again later.</p>
  <div class="row"><button class="btn ghost" data-close>Not now</button><button class="btn" data-starttest="jump:${u.key}">Start the jump test</button></div>`);
}
function stageSheet(i){
  const s=FLAT[i],lk=!unlocked(i),d=isDone(s);
  const items=s.k==='L'?(s.rev?[]:[...s.L].map(c=>LBY[c]).map(l=>`<span class="chip"><span class="ar" lang="ar">${l.ar}</span>${l.nm}</span>`)):s.items.map(it=>`<span class="chip"><span class="ar" lang="ar">${it.ar}</span>${s.m==='tr'?it.tr:it.en}</span>`);
  openSheet(`<div class="band${d?'':' bare'}" style="--pat:${pat(s)}"></div><h3>${s.n}</h3><p class="meta">Unit ${s.ui+1}: ${s.u.t}${d?' · best '+dias(s)+' of 3 diamonds':''}</p>
  ${s.rev?'<p>A mixed test of all 28 letters: names, sounds and first letters of words.</p>':''}<div class="chips">${items.join('')}</div>
  ${lk?`<p class="meta">Locked. ${s.si===0?`Pass the unit test for “${UNITS[UNITS.indexOf(s.u)-1].t}” first, or use “Jump here?”.`:`Finish “${FLAT[i-1].n}” first.`}</p><div class="row"><button class="btn ghost" data-close>Close</button></div>`:
  `<div class="row"><button class="btn ghost" data-close>Close</button><button class="btn" data-start="${i}" ${d?'data-pr="1"':''}>${d?'Practise again':'Start lesson'}</button></div>`}`);
}
document.addEventListener('click',e=>{
  const s=e.target.closest('[data-start]');if(s){startLesson(+s.dataset.start,!!s.dataset.pr);return}
  const n=e.target.closest('[data-stage]');if(n){stageSheet(+n.dataset.stage);return}
  const t=e.target.closest('[data-test]');if(t){testSheet(t.dataset.test);return}
  const j=e.target.closest('[data-jump]');if(j){jumpSheet(j.dataset.jump);return}
  if(e.target.closest('[data-levels]')){levelsSheet();return}
  const lv=e.target.closest('[data-lv]');if(lv){viewLv=lv.dataset.lv===curLevel()?null:lv.dataset.lv;closeSheet();renderPath();scrollTo(0,0)}
});

export {renderPath};

/* after choosing a dialect */
document.addEventListener('hala:dialect',()=>{if(!$('#v-learn').hidden)renderPath()});
/* the install card comes and goes as the browser offers installing */
document.addEventListener('hala:install',()=>{if(!$('#v-learn').hidden)renderPath()});
