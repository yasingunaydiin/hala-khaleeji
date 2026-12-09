/* Runs a lesson: shows each question, checks answers, lives, the end screen. */
import {livesOut,right as rightSfx,weave,wrong as wrongSfx} from '../core/sfx.js';
import {lvl,track} from '../core/analytics.js';
import {say,sayList,spk,stopSay} from '../core/audio.js';
import {$} from '../core/dom.js';
import {LMAX,bumpStreak,isDone,jumpUnits,lmOf,testOk} from '../core/progress.js';
import {dueKeys,findRv,miss,rewoven} from '../core/review.js';
import {LVBY,PASS} from '../data/levels.js';
import {S,rec,save} from '../core/store.js';
import {sh,today,yday} from '../core/util.js';
import {FLAG} from '../data/art.js';
import {LBY} from '../data/letters.js';
import {FLAT,UNITS} from '../data/units.js';
import {VOICES} from '../data/voices.js';
import {buildTest} from './tests.js';
import {playRewoven,rewovenHtml} from './rewoven.js';
import {LVL,drillQs} from './letterDrill.js';
import {CN,GULF,azQs,buildLesson,vq} from './questions.js';
import {vowelQs} from './vowelDrill.js';
import {exHtml,harCard,letterCard,lmBar} from '../ui/cards.js';
import {confetti} from '../ui/confetti.js';
import {IC} from '../ui/icons.js';
import {cpat,pat} from '../ui/patterns.js';
import {locTag} from '../ui/loc.js';
import {unitSheet} from '../ui/profile.js';
import {msaLine} from '../data/msa.js';
import {render} from '../ui/router.js';
import {closeSheet,openSheet,shbg,sheet} from '../ui/sheet.js';

const dNm=c=>c==='harakat'?'Short vowels':LBY[c].nm;
function startDrill(c){
  closeSheet();
  const lv=Math.min(lmOf(c),LMAX-1),C=LVL[lv];
  const st={id:'drill-'+c,n:c==='harakat'?'Short vowels':'Letter '+dNm(c),u:{t:'Letter practice',c:'#b3261e'},si:0};
  track('level_start',{level_name:st.n,unit:'Letter practice',stage_id:st.id,practice:true,letter_level:lv+1});
  L={i:-1,drill:c,dlv:lv,st,pr:true,qs:c==='harakat'?vowelQs(lv):drillQs(c,lv),n:0,h:C.lives,hm:C.lives,mist:0,ok:0,sel:null,state:'q'};
  const le=$('#lesson');le.hidden=false;le.classList.remove('country');le.style.setProperty('--pat',pat(st));$('#ltag').innerHTML='';document.body.classList.add('lock');
  show();
}
/* a unit test (kind 'unit') or a "Jump here?" test (kind 'jump') for the unit with this key */
function startTest(kind,key){
  closeSheet();
  const u=UNITS.find(x=>x.key===key),units=kind==='unit'?[u]:jumpUnits(u);
  const st={id:kind+'-'+key,n:kind==='unit'?'Unit test: '+u.t:'Jump to '+u.t,u,si:0};
  track('test_start',{kind,unit:key});
  L={i:-1,test:{kind,u,units},st,pr:false,qs:buildTest(units,kind==='unit'?15:20),n:0,h:1,hm:0,mist:0,ok:0,sel:null,state:'q'};
  const le=$('#lesson');le.hidden=false;le.classList.remove('country');le.style.setProperty('--pat',pat(u.st[u.st.length-1]));
  $('#ltag').innerHTML=`<i></i><span>${kind==='unit'?'Unit test':'Jump test'}</span>`;document.body.classList.add('lock');
  show();
}
document.addEventListener('click',e=>{
  const d=e.target.closest('[data-drill]');if(d){startDrill(d.dataset.drill);return}
  if(e.target.closest('[data-review]')){startReview();return}
  const t=e.target.closest('[data-starttest]');if(t){const[k,key]=t.dataset.starttest.split(':');startTest(k,key)}
});
let L=null;
/* local dev server only: lets test pages read the current question */
if(import.meta.env&&import.meta.env.DEV)window.__hala={get L(){return L}};
const lb=$('#lb'),foot=$('#foot'),go=$('#go'),fb=$('#fb');
$('#quit').innerHTML=IC.x;
function startLesson(i,pr){
  closeSheet();
  const st=FLAT[i];
  track('level_start',Object.assign(lvl(st),{practice:!!pr||isDone(st)}));
  L={i,st,pr:!!pr||isDone(st),qs:buildLesson(st,!!pr||isDone(st)),n:0,h:5,mist:0,ok:0,sel:null,state:'q'};
  const le=$('#lesson'),cc=st.mot;le.hidden=false;le.classList.toggle('country',!!cc);le.style.setProperty('--pat',cc?cpat(cc):pat(st));$('#ltag').innerHTML=cc?`<i></i><span>${st.n}</span>`:'';document.body.classList.add('lock');
  show();
}
/* re-weave loose threads: up to 8 words that are due, two questions each, no new-word cards */
function startReview(){
  closeSheet();
  const keys=dueKeys().slice(0,8);if(!keys.length)return;
  const qs=keys.flatMap(k=>{const{st,it}=findRv(k);return sh((st.m==='az'?azQs(it,st):vq(it,st)).filter(q=>q.y==='mcq')).slice(0,2)});
  const first=findRv(keys[0]).st;
  track('review_start',{words:keys.length});
  L={i:FLAT.indexOf(first),st:first,pr:true,review:keys,rbad:new Set(),qs:sh(qs),n:0,h:5,mist:0,ok:0,sel:null,state:'q'};
  const le=$('#lesson');le.hidden=false;le.classList.remove('country');le.style.setProperty('--pat',pat(first));
  $('#ltag').innerHTML='<i></i><span>Loose threads</span>';document.body.classList.add('lock');
  show();
}
function finishReview(){
  const fixed=L.review.filter(k=>!L.rbad.has(k));
  L.review.forEach(k=>L.rbad.has(k)?miss(k):rewoven(k));
  const t=today(),gain=5+L.ok;
  S.xp+=gain;const sk=bumpStreak();
  if(S.day!==t){S.day=t;S.dx=0}S.dx+=gain;
  save();track('review_end',{words:L.review.length,rewoven:fixed.length});
  $('#pbar').style.width='100%';
  const rows=L.review.map(k=>({f:findRv(k),ok:!L.rbad.has(k)})).filter(r=>r.f).map(r=>({ar:r.f.it.ar,en:r.f.it.en||r.f.it.tr||'',ok:r.ok}));
  lb.innerHTML=rewovenHtml(rows,{fixed:fixed.length,of:L.review.length,missed:L.rbad.size,gain,streak:S.streak,extra:skNote(sk)});
  const endAt=playRewoven(lb,rows,MOTION_OFF());
  countUp(lb,endAt+150);
  L.state='end';setFoot('ok','<b>Zain!</b>','Continue');
}
/* what the streak savers did, for end screens */
const skNote=sk=>sk.saved?`<p class="qs skn">${IC.fire} ${sk.saved>1?`${sk.saved} streak savers`:'A streak saver'} kept your streak going.</p>`:sk.earned?`<p class="qs skn">${IC.fire} Seven days in a row! You earned a streak saver.</p>`:'';
function closeLesson(){const un=L&&L.state==='end'&&L.unitNew;$('#lesson').hidden=true;document.body.classList.remove('lock');L=null;try{speechSynthesis.cancel()}catch(e){}render();if(un)unitSheet(un)}
const setFoot=(cls,note,btn,dis)=>{foot.className='foot'+(cls?' '+cls:'');fb.innerHTML=note;go.textContent=btn;go.disabled=!!dis};
function top(){
  $('#pbar').style.width=(L.n/L.qs.length*100)+'%';
  if(L.test){$('#hearts').innerHTML=`<span class="qn">${Math.min(L.n+1,L.qs.length)} / ${L.qs.length}</span>`;$('#hearts').setAttribute('aria-label',`Question ${L.n+1} of ${L.qs.length}`);return}
  $('#hearts').innerHTML=Array.from({length:L.hm||5},(_,i)=>IC.dia(i<L.h)).join('');$('#hearts').setAttribute('aria-label',L.h+' lives left');
}
function show(){
  const q=L.qs[L.n];L.sel=null;L.built=[];L.state='q';L.mt={l:null,r:null,done:0};
  top();draw();lb.scrollTop=0;
  document.dispatchEvent(new Event('hala:question'));   /* report.js: shows "Reported ✓" on a question already reported */
  if(q.y==='intro'){L.state='next';setFoot('','',"Continue");if(q.it)say(q.it.ar)}
  else if(q.y==='match'){setFoot('','Tap a pair that belongs together.','Check',1)}
  else{setFoot('','','Check',1);if(q.lis)setTimeout(()=>say(q.lis),250)}
}
function draw(){
  const q=L.qs[L.n];let h='<div class="qw">';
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
    if(q.talk)h+=`<div class="again talkq"><button type="button" class="btn ghost tplay" data-talkplay>${IC.spk}<span>Play the conversation again</span></button></div>`;
    if(q.pass)h+=`<details class="again"><summary>Read the text again</summary>${q.pass.map(l=>`<p><span class="ar" lang="ar" dir="rtl">${l[0]}</span><small>${l[1]}</small></p>`).join('')}</details>`;
    if(q.ctx)h+=`<div class="chat">${q.ctx.map(b=>`<div class="bub">${spk(b.ar)}<div><span class="ar" lang="ar" dir="rtl">${b.ar}</span><small>${b.tr} · ${b.en}</small></div></div>`).join('')}</div>`;
    h+=`<p class="qp">${q.p}</p>${q.s?`<p class="qs">${q.s}</p>`:''}${locTag(q.loc,q.rg)}`;
    if(q.lis)h+=spk(q.lis,'huge');
    if(q.big&&q.lat)h+=`<div class="big lat msg">${q.big}</div>`;
    else if(q.big)h+=`<div class="big ar${q.bw?(q.ph?' ph':' w'):''}" lang="ar">${q.big}</div>`;
    h+=`<div class="opts">${q.opts.map((o,i)=>`<button class="opt" data-i="${i}"><span class="k">${i+1}</span><span class="${o.ar?'ar'+(o.sm?' sm':'')+(o.xl?' xl':''):''}" ${o.ar?'lang="ar"':''}>${o.a}</span>${o.b?`<small>${o.b}</small>`:''}</button>`).join('')}</div>`;
  }else if(q.y==='match'){
    if(!L.mt.L){L.mt.L=sh(q.pairs.map((p,i)=>i));L.mt.R=sh(q.pairs.map((p,i)=>i));L.mt.dn=new Set()}
    h+=`<p class="qp">Match the pairs</p><div class="match"><div>${L.mt.L.map(i=>`<button class="mt ar${L.mt.dn.has(i)?' dn':''}" lang="ar" data-side="l" data-k="${i}">${q.pairs[i][0]}</button>`).join('')}</div><div>${L.mt.R.map(i=>`<button class="mt${L.mt.dn.has(i)?' dn':''}" data-side="r" data-k="${i}">${q.pairs[i][1]}</button>`).join('')}</div></div>`;
  }else if(q.y==='build'){
    h+=`<p class="qp">${q.p}</p>${q.big?`<div class="big ar ph" lang="ar">${q.big}</div>`:''}${q.s?`<p class="qs">${q.s} ${spk(q.say)}</p>`:''}
    <div class="ans" ${q.ar?'dir="rtl"':''}>${L.built.map((b,j)=>`<button class="tile${q.ar?' ar':''}" data-out="${j}">${q.bank[b]}</button>`).join('')}</div>
    <div class="bank" ${q.ar?'dir="rtl"':''}>${q.bank.map((w,j)=>`<button class="tile${q.ar?' ar':''}${L.built.includes(j)?' used':''}" data-in="${j}">${w}</button>`).join('')}</div>`;
  }
  lb.innerHTML=h+'</div>';
}
/* a reading passage: tap a line to hear it; English shows on request */
const passCard=q=>`<p class="qp">Read</p><div class="card pass"><h2>${q.title}</h2>${q.pass.map(l=>`<button type="button" class="pl" data-say="${l[0]}"><span class="ar" lang="ar" dir="rtl">${l[0]}</span><small>${l[1]}</small><em>${l[2]}</em></button>`).join('')}<button type="button" class="linkb entog" data-entog>Show English</button></div>`;
/* a conversation to listen to: play it all, or open the words and tap a line; each speaker has their own voice */
const talkWho=w=>{const[a,b]=(w||'kw-m,kw-f').split(',');return{A:a,B:b}};
const vName=v=>{const[c,s]=v.split('-');return VOICES[c][s]};
const talkCard=q=>{const w=talkWho(q.talk.who);
  return`<p class="qp">Listen</p><div class="card pass talk"><h2>${q.title}</h2><p class="note">Listen to the whole conversation, then answer the questions. Open the words if you need them.</p>
  <button type="button" class="btn tplay" data-talkplay>${IC.spk}<span>Play the conversation</span></button>
  <details class="twords"><summary>Show the words</summary>${q.talk.lines.map((l,i)=>`<button type="button" class="pl tl tl-${l.sp}" data-say="${l.ar}" data-v="${w[l.sp]}" data-tl="${i}"><b>${vName(w[l.sp])}</b><span class="ar" lang="ar" dir="rtl">${l.ar}</span><small>${l.tr}</small><em>${l.en}</em></button>`).join('')}
  <button type="button" class="linkb entog" data-entog>Show English</button></details></div>`};
const playTalk=t=>{const w=talkWho(t.who);
  sayList(t.lines.map(l=>({t:l.ar,v:w[l.sp]})),i=>{lb.querySelectorAll('[data-tl]').forEach(b=>b.classList.toggle('now',+b.dataset.tl===i));
    lb.querySelectorAll('[data-talkplay]').forEach(b=>b.classList.toggle('on',i>=0))})};
/* one word (or phrase) in all six countries */
const sixCard=c=>`<p class="qp">One ${Object.values(c.forms).some(f=>/\s/.test(f.ar))?'phrase':'word'}, six countries</p><div class="card six"><h2>“${c.en}”</h2>${GULF.map(k=>`<button type="button" class="sx" data-say="${c.forms[k].ar}" data-c="${k}"><svg class="fl" viewBox="0 0 30 20" aria-hidden="true">${FLAG[k]}</svg><span class="cn">${CN[k]}</span><span class="ar" lang="ar" dir="rtl">${c.forms[k].ar}</span><small>${c.forms[k].tr}</small></button>`).join('')}</div>`;
const PRAISE=['Zain!','Mumtaaz!','Waayid zain!','Tamaam!','Shaatir!'];
/* the picked answer already spoke when it was tapped: then Check stays quiet, so the sound isn't mistaken for the next question's */
const spoke=q=>{const op=q.y==='mcq'&&q.opts&&q.opts[L.sel];return!!op&&(op.ar&&!op.mute||!!op.s&&!q.lis)};
function check(){
  const q=L.qs[L.n];let right=false;
  if(q.y==='mcq'){right=q.opts[L.sel].k===q.ans;
    lb.querySelectorAll('.opt').forEach((b,i)=>{b.disabled=true;if(q.opts[i].k===q.ans)b.classList.add('right');else if(i===L.sel)b.classList.add('wrong')})}
  else if(q.y==='build'){const a=L.built.map(b=>q.bank[b]).join(' ').toLowerCase(),c=q.ans.join(' ').toLowerCase();right=a===c;lb.querySelectorAll('.tile').forEach(b=>b.disabled=true)}
  L.state='next';
  if(right)rightSfx();else wrongSfx();
  if(right){L.ok++;if(!spoke(q))say(q.say||q.lis);setFoot('ok',`<b>${PRAISE[Math.floor(Math.random()*PRAISE.length)]}</b>${msaLine(q)}`,'Continue')}
  else{L.mist++;if(q.rk&&!L.drill){miss(q.rk);if(L.review)L.rbad.add(q.rk)}if(!L.test){L.h--;top()}if(!L.test&&!q.again&&L.h>0)L.qs.push({...q,again:1,opts:q.opts&&sh(q.opts),bank:q.bank&&sh(q.bank)});
    setFoot('bad',`<b>Not quite</b>Correct answer: <span class="${/[؀-ۿ]/.test(q.show)?'ar':''}" style="font-size:${/[؀-ۿ]/.test(q.show)?'22px':'inherit'}">${q.show}</span>${msaLine(q)}`,'Continue')}
}
function next(){
  if(L.h<=0)return fail();
  L.n++;
  if(L.n>=L.qs.length)return finish();
  show();
}
/* the end screen's animation (styles in lesson.css, .end.anim): the band weaves in, the diamonds drop in one
   by one, then the numbers count up. Nothing moves when the device asks for reduced motion. */
const MOTION_OFF=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function countUp(root,start=1500){
  if(MOTION_OFF())return;
  root.querySelectorAll('[data-up]').forEach((b,i)=>{
    const n=+b.dataset.up,pre=b.dataset.pre||'',post=b.dataset.post||'',t0=performance.now()+start+i*150,dur=700;
    b.textContent=pre+0+post;
    const step=t=>{const k=Math.min(1,Math.max(0,(t-t0)/dur)),e=1-Math.pow(1-k,3);b.textContent=pre+Math.round(n*e)+post;if(k<1)requestAnimationFrame(step)};
    requestAnimationFrame(step);
  });
}
function finish(){
  if(L.test)return finishTest();
  if(L.review)return finishReview();
  const st=L.st,t=today(),earned=L.mist<=1?3:L.mist<=3?2:1,gain=(L.pr?5:10)+L.ok;
  track('level_end',Object.assign(lvl(st),{success:true,stars:earned,mistakes:L.mist,practice:L.pr}));
  const was=!L.drill&&st.u.st.every(isDone);
  if(!L.drill){const d=rec(st.u).done;d[st.id]=Math.max(d[st.id]||0,earned)}
  let lvUp=-1;if(L.drill){S.lm=S.lm||{};const b=lmOf(L.drill);if(b<LMAX){S.lm[L.drill]=b+1;lvUp=b}track('letter_level',{letter:L.drill,level:lmOf(L.drill)})}
  if(!L.drill&&!was&&st.u.st.every(isDone))L.unitNew=st.u;
  S.xp+=gain;
  const sk=bumpStreak();
  if(S.day!==t){S.day=t;S.dx=0}S.dx+=gain;
  save();
  $('#pbar').style.width='100%';
  const tot=L.ok+L.mist;
  lb.innerHTML=`<div class="qw end anim"><p class="qp">${L.pr?'Practice done':'Stage complete'}</p><p class="qs">${L.pr?'You went over':'A new band for your rug'}: ${st.n}</p>${L.drill?'':`<div class="woven" style="--pat:${pat(st)}"></div>`}<div class="bigstars">${[1,2,3].map(i=>IC.dia(i<=earned,'#e9a21b')).join('')}</div>
  ${L.drill?`<div class="lvb"><p><b>${dNm(L.drill)}${lmOf(L.drill)>=LMAX?' mastered':''}</b><span>Level ${lmOf(L.drill)} of ${LMAX}</span></p>${lmBar(lmOf(L.drill),'lg',lvUp)}</div>`:''}<div class="tiles"><div><b data-up="${gain}" data-pre="+">+${gain}</b><small>XP earned</small></div><div><b data-up="${tot?Math.round(L.ok/tot*100):100}" data-post="%">${tot?Math.round(L.ok/tot*100):100}%</b><small>Accuracy</small></div><div><b>${S.streak}</b><small>Day streak</small></div></div>
  <p class="qs">${L.drill?(lvUp===LMAX-1?'You have mastered this letter. Mabrook!':lvUp<0?'Already mastered. Practise any time to keep it sharp.':`Next time is level ${lmOf(L.drill)+1}: ${LVL[lmOf(L.drill)].nm.toLowerCase()}. It will be a little harder.`):earned<3?'Practise this band again any time to earn all three diamonds.':'Perfect run. Yalla, on to the next stage.'}</p></div>`;
  lb.querySelector('.qw').insertAdjacentHTML('beforeend',skNote(sk));
  L.state='end';setFoot('ok','<b>Mabrook!</b>','Continue');
  if(L.drill)setTimeout(()=>confetti(lvUp===LMAX-1),250);
  else if(earned===3&&!MOTION_OFF())setTimeout(()=>confetti(false),1700);   /* a perfect run: after the third diamond lands */
  countUp(lb);
  if(!L.drill)weave();   /* the loom, in time with the band weaving in */
}
/* tests: score out of 100, 80 passes; a pass opens the next unit (a jump also marks the skipped bands as woven) */
function finishTest(){
  const {kind,u,units}=L.test,pct=Math.round(L.ok/L.qs.length*100),pass=pct>=PASS,t=today();
  const ui=UNITS.indexOf(u),nextU=kind==='unit'?UNITS[ui+1]:u;
  const before=kind==='unit'&&testOk(u);
  const bump=x=>{const t=rec(x).tests;t[x.key]=Math.max(t[x.key]||0,pct)};
  if(kind==='unit')bump(u);
  if(kind==='jump'&&pass)units.forEach(x=>{bump(x);const d=rec(x).done;x.st.forEach(s=>{if(!d[s.id])d[s.id]=1})});
  const gain=pass?(kind==='jump'?30:20):5;
  S.xp+=gain;
  const sk=bumpStreak();
  if(S.day!==t){S.day=t;S.dx=0}S.dx+=gain;
  save();
  track('test_end',{kind,unit:u.key,score:pct,pass});
  L.n=L.qs.length-1;top();$('#pbar').style.width='100%';
  const newLv=pass&&nextU&&nextU.lv!==u.lv&&kind==='unit';
  const msg=!pass?`You need ${PASS}% to pass. Go over the bands that felt hard, then retake the test whenever you like.`
    :kind==='jump'?`You jumped ahead. Unit ${u.li+1}, ${u.t}, is open, and the bands before it count as woven.`
    :before?'You passed again. Nice and sharp.'
    :newLv?`Level ${nextU.lv}, ${LVBY[nextU.lv].nm}, is now open. Mabrook!`
    :nextU?`Unit ${nextU.li+1}, ${nextU.t}, is now open.`:'You have passed every unit test. Mabrook!';
  lb.innerHTML=`<div class="qw end"><p class="qp">${pass?'Test passed':'Not quite yet'}</p><p class="qs">${L.st.n}</p>
  <div class="score${pass?' ok':''}"><b>${pct}%</b><small>${L.ok} of ${L.qs.length} right · ${PASS}% to pass</small></div>
  <div class="tiles"><div><b>+${gain}</b><small>XP earned</small></div><div><b>${L.ok}/${L.qs.length}</b><small>Correct</small></div><div><b>${S.streak}</b><small>Day streak</small></div></div>
  <p class="qs">${msg}</p></div>`;
  lb.querySelector('.qw').insertAdjacentHTML('beforeend',skNote(sk));
  L.state='end';setFoot(pass?'ok':'bad',pass?'<b>Mabrook!</b>':'<b>Mafi mushkila</b>Retake it any time.','Continue');
  if(pass)setTimeout(()=>confetti(newLv||kind==='jump'),250);
}
function fail(){
  track('level_end',Object.assign(lvl(L.st),{success:false,mistakes:L.mist,practice:L.pr}));
  lb.innerHTML=`<div class="qw end anim out"><p class="qp">Out of lives</p><div class="bigstars">${[0,1,2,3,4].map(()=>`<span class="life">${IC.dia(0)}${IC.dia(1)}</span>`).join('')}</div><p class="qs">No problem. Every mistake teaches you something. Try the stage again; you keep nothing you have not finished.</p></div>`;
  livesOut();
  L.state='fail';setFoot('bad','<b>Mafi mushkila</b>No problem, try again.','Try again');
}
go.addEventListener('click',()=>{
  if(!L)return;
  if(L.state==='q')check();
  else if(L.state==='next')next();
  else if(L.state==='end')closeLesson();
  else if(L.state==='fail'){if(L.drill)startDrill(L.drill);else if(L.review)startReview();else startLesson(L.i,L.pr)}
});
const quitNow=()=>{if(L&&L.state!=='end'&&L.state!=='fail')track('lesson_quit',Object.assign(lvl(L.st),{question:L.n+1,of:L.qs.length}));closeSheet();closeLesson()};
$('#quit').addEventListener('click',()=>{
  if(!L||L.state==='end'||L.state==='fail'){quitNow();return}
  openSheet(`<h3>Leave this lesson?</h3><p class="meta">All your progress in this lesson will be lost. You will start it again from the beginning.</p>
  <div class="row"><button class="btn" type="button" data-close>Keep going</button><button class="btn ghost" type="button" data-leave>Leave lesson</button></div>`);
});
lb.addEventListener('click',e=>{
  if(!L)return;
  const et=e.target.closest('[data-entog]');if(et){const c=et.closest('.pass');c.classList.toggle('en');et.textContent=c.classList.contains('en')?'Hide English':'Show English';return}
  const tp=e.target.closest('[data-talkplay]');if(tp){const t=L.qs[L.n].talk;if(t){if(tp.classList.contains('on')){stopSay();tp.classList.remove('on')}else playTalk(t)}return}
  const sp=e.target.closest('[data-say]');if(sp){say(sp.dataset.say,sp.dataset.c,sp.dataset.v);return}
  const q=L.qs[L.n];
  const o=e.target.closest('.opt');
  if(o&&L.state==='q'){L.sel=+o.dataset.i;lb.querySelectorAll('.opt').forEach(b=>b.classList.toggle('sel',b===o));go.disabled=false;{const op=q.opts[L.sel];if(op.ar&&!op.mute)say(op.s||op.a);else if(op.s&&!q.lis)say(op.s)}   /* an answer with its own Arabic speaks when tapped */return}
  const ti=e.target.closest('[data-in]');
  if(ti&&L.state==='q'){L.built.push(+ti.dataset.in);draw();go.disabled=!L.built.length;return}
  const to=e.target.closest('[data-out]');
  if(to&&L.state==='q'){L.built.splice(+to.dataset.out,1);draw();go.disabled=!L.built.length;return}
  const m=e.target.closest('.mt');
  if(m&&q.y==='match'&&L.state==='q'){
    const side=m.dataset.side,k=+m.dataset.k;
    if(side==='l')say(q.sayL||q.pairs[k][0]);
    lb.querySelectorAll(`.mt[data-side="${side}"]`).forEach(b=>b.classList.toggle('sel',b===m));
    L.mt[side]=k;
    if(L.mt.l!=null&&L.mt.r!=null){
      if(L.mt.l===L.mt.r){L.mt.dn.add(k);L.mt.l=L.mt.r=null;draw();
        if(L.mt.dn.size===q.pairs.length){rightSfx();if(!(L.test&&L.mt.err))L.ok++;L.state='next';setFoot('ok','<b>All pairs matched!</b>','Continue')}}
      else{wrongSfx();L.mist++;L.mt.err=1;const a=L.mt.l,b=L.mt.r;L.mt.l=L.mt.r=null;
        lb.querySelectorAll('.mt').forEach(x=>{x.classList.remove('sel');if((x.dataset.side==='l'&&+x.dataset.k===a)||(x.dataset.side==='r'&&+x.dataset.k===b))x.classList.add('bad')});
        setTimeout(()=>lb.querySelectorAll('.mt.bad').forEach(x=>x.classList.remove('bad')),450)}
    }
  }
});
sheet.addEventListener('click',e=>{if(e.target.closest('[data-leave]'))quitNow()});
document.addEventListener('keydown',e=>{
  if(!L||!shbg.hidden)return;
  if(e.key==='Escape'){$('#quit').click();return}
  const q=L.qs[L.n];
  if(L.state==='q'&&q&&q.y==='mcq'&&/^[1-4]$/.test(e.key)){const b=lb.querySelectorAll('.opt')[+e.key-1];b&&b.click();return}
  if(e.key==='Enter'&&!go.disabled&&!e.target.closest('.lb button')){e.preventDefault();go.click()}
});

export {L,closeLesson,finish,show,startDrill,startLesson,startTest};
