/* The profile page: header, stats, mini rug, landmarks and account settings. */
import {errText,renderAcct} from '../account/authView.js';
import {auth} from '../account/firebase.js';
import {ME,cloudSave,myName,syncState} from '../account/session.js';
import {deleteSheet,mailSheet,pwSheet} from './accountEdit.js';
import {adminData,adminReports,reportDone} from '../account/admin.js';
import {noteMilestone} from '../account/milestones.js';
import {noteFixed} from '../account/fixed.js';
import {isAdmin} from '../account/wants.js';
import {askTally,joinTally,learnerStats,sourceTally,wantTally} from '../core/stats.js';
import {sourceName} from '../account/sources.js';
import {myApps,setApp} from '../account/asks.js';
import {renderCircle} from './circle.js';
import {gulfDays} from './gulfdays.js';
import {cookieRow} from './cookies.js';
import {appRow,installRow,offlineStatus} from './install.js';
import {track} from '../core/analytics.js';
import {myVoice,say,setVoice} from '../core/audio.js';
import {$} from '../core/dom.js';
import {SAVMAX,bandsIn,stars,curLevel,goalOf,hdrStage,isDone,lvUnits,learned,streakNow,unitDone} from '../core/progress.js';
import {CANMIX,mixOn,muted,setMix,setMuted,setSfx,setTheme,sfxOn,theme} from '../core/prefs.js';
import {S,save} from '../core/store.js';
import {FLAG,SCC} from '../data/art.js';
import {CATS} from '../data/cats.js';
import {myCat,myCatSvg} from './cat.js';
import {lmOf} from '../data/scenes.js';
import {LEVELS} from '../data/levels.js';
import {RK} from '../data/reports.js';
import {FLAT,UNITS} from '../data/units.js';
import {VOICES} from '../data/voices.js';
import {BASE,DIALECTS,pickable} from '../data/dialects.js';
import {IC,LOCK,PEN} from './icons.js';
import {pat} from './patterns.js';
import {wipe} from './reset.js';
import {setDial} from './dialAsk.js';
import {openSheet,sheet} from './sheet.js';

const lmArt=s=>`<svg viewBox="0 -10 200 120" aria-hidden="true">${s.replace(/fill="currentColor"/g,'style="fill:var(--lmb)"').replace(/"#fff"/g,'"currentColor"')}</svg>`;
function avatarInto(el){
  el.textContent='';
  const ini=()=>{el.textContent=myName().charAt(0).toUpperCase()};
  if(ME&&ME.photoURL){const im=document.createElement('img');im.alt='';im.referrerPolicy='no-referrer';im.src=ME.photoURL;im.onerror=ini;el.append(im)}else ini();
}
function hdrSheet(){
  const ok=UNITS.filter(unitDone),cur=FLAT.find(s=>s.id===S.hdr&&unitDone(s.u));
  let h=`<div class="hpk"><h3>Your header</h3><p class="meta">Finish a whole unit to unlock its bands for your header.</p>
  <h4>Default</h4><div class="hsw"><button type="button" class="dflt${cur?'':' on'}" data-hdr="" aria-label="Latest band you wove">Latest band</button></div>`;
  UNITS.forEach((u,ui)=>{
    h+=`<h4>${u.t} <small>· Unit ${ui+1}</small></h4>`;
    h+=unitDone(u)?`<div class="hsw">${u.st.map(s=>`<button type="button" class="${cur===s?'on':''}" data-hdr="${s.id}" style="--pat:${pat(s)}" aria-label="${s.n}" title="${s.n}"></button>`).join('')}</div>`
      :`<div class="hlk">${LOCK}Finish all ${u.st.length} bands to unlock (${u.st.filter(isDone).length} of ${u.st.length} done)</div>`;
  });
  openSheet(h+`<div class="row" style="margin-top:18px"><button class="btn ghost" type="button" data-close>Done</button></div></div>`);
  const f=sheet.querySelector('.hsw .on')||sheet.querySelector('[data-close]');f&&f.focus({preventScroll:true});sheet.scrollTop=0
}
function unitSheet(u){
  if(!ME)return;
  const s=u.st[u.st.length-1];
  openSheet(`<div class="band" style="--pat:${pat(s)}"></div><h3>Unit complete: ${u.t}</h3><p class="meta">Mabrook! You wove every band in this unit. You can now use any of its bands as your profile header.</p>
  <div class="row"><button class="btn" type="button" data-pickhdr>Customise my header</button><button class="btn ghost" type="button" data-close>Later</button></div>`);
}
sheet.addEventListener('click',e=>{
  const b=e.target.closest('[data-hdr]');
  if(b){S.hdr=b.dataset.hdr;save();if(location.hash==='#profile')renderProfile();sheet.querySelectorAll('[data-hdr]').forEach(x=>x.classList.toggle('on',x===b));track('header_change',{band:S.hdr||'default'});return}
  if(e.target.closest('[data-pickhdr]')){location.hash='#profile';setTimeout(hdrSheet,60)}
});
/* a stat tile: coloured icon, the number, and a progress bar when there is a total */
const AIN='<svg viewBox="0 0 24 24"><text x="11.2" y="13.75" text-anchor="middle" font-size="19" font-family="Noto Naskh Arabic,serif" font-weight="700" fill="currentColor">ع</text></svg>';
const statTile=(k,ic,n,of,label)=>`<div class="stt st-${k}"><span class="sic">${ic}</span><span class="stx"><b>${n}${of?`<small> / ${of}</small>`:''}</b><small>${label}</small></span>${of?`<span class="sbar"><i style="width:${Math.min(100,n/of*100)}%"></i></span>`:''}</div>`;
const GOALS=[[15,'Casual'],[30,'Regular'],[50,'Serious'],[80,'Intense']];
document.addEventListener('click',e=>{const g=e.target.closest('#v-profile [data-goal]');if(!g)return;S.goal=+g.dataset.goal;save();track('goal_set',{xp:S.goal});renderProfile()});
/* the voice that reads Arabic: a man or a woman from the country of the dialect being learned (dialAsk.js sets the country) */
const PREVIEW='أهلاً وسهلاً';
/* this device's look and sound (src/core/prefs.js) */
const lookSec=()=>`<section class="psec"><h2>Appearance</h2><p class="sub2">Light or dark, on this device.</p>
    <div class="goals vcs" role="radiogroup" aria-label="Appearance">${[['auto','Automatic','Like your device'],['light','Light','Always light'],['dark','Dark','Always dark']].map(([k,n,d])=>`<button type="button" role="radio" aria-checked="${theme()===k}" data-theme-pick="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>
  </section>`;
const radios=(lbl,key,on,opts)=>`<div class="goals vsx" role="radiogroup" aria-label="${lbl}">${opts.map(([k,n,d])=>`<button type="button" role="radio" aria-checked="${on===!!k}" data-${key}="${k}"><b>${n}</b>${d?`<small>${d}</small>`:''}</button>`).join('')}</div>`;
const soundSec=()=>`<section class="psec"><h2>Sound</h2><p class="sub2">All sound on this device: the Arabic recordings and the effects. The speaker at the top of a lesson does the same. With sound off, lessons leave out the listening questions.</p>
    ${radios('All sound','mute',!muted(),[[1,'On'],[0,'Off']])}
  </section>
  <section class="psec"><h2>Sound effects</h2><p class="sub2">The oud for right and wrong answers and the loom when a band is woven, on this device.</p>
    ${radios('Sound effects','sfx',sfxOn(),[[1,'On'],[0,'Off']])}
  </section>
  ${CANMIX?`<section class="psec"><h2>Your music</h2><p class="sub2">What happens to music or a podcast playing in another app when Hala speaks. To keep it playing, Hala follows your phone’s silent switch: in silent mode you won’t hear the lessons.</p>
    ${radios('Your music','mix',mixOn(),[[1,'Keep playing','Hala plays over it'],[0,'Pause it','Hala plays alone']])}
  </section>`:''}`;
document.addEventListener('click',e=>{
  const t=e.target.closest('#v-profile [data-theme-pick]'),f=e.target.closest('#v-profile [data-sfx]'),m=e.target.closest('#v-profile [data-mute]'),x=e.target.closest('#v-profile [data-mix]');if(!t&&!f&&!m&&!x)return;
  const b=t||f||m||x;
  if(t){setTheme(t.dataset.themePick);track('theme_set',{theme:theme()})}
  else if(f){setSfx(f.dataset.sfx==='1');track('sfx_set',{on:sfxOn()})}
  else if(m){setMuted(m.dataset.mute!=='1');track('mute_set',{muted:muted(),where:'settings'})}
  else{setMix(x.dataset.mix==='1');track('mix_set',{on:mixOn()})}
  b.parentNode.querySelectorAll('[role=radio]').forEach(y=>y.setAttribute('aria-checked',y===b));
});
const voiceSec=()=>{const[c,sx]=myVoice().split('-');
  return`<section class="psec"><h2>Voice</h2><p class="sub2">Who reads the Arabic to you, in the voice of your dialect’s country. Words typical of another country are read in that country’s voice.</p>
    <div class="goals vsx" role="radiogroup" aria-label="Man or woman">${[['m','Man'],['f','Woman']].map(([k,n])=>`<button type="button" role="radio" aria-checked="${sx===k}" data-vs="${k}"><b>${n}</b><small>${VOICES[c][k]}</small></button>`).join('')}</div>
  </section>`};
document.addEventListener('click',e=>{
  const b=e.target.closest('#v-profile [data-vs]');if(!b)return;
  const v=myVoice().split('-')[0]+'-'+b.dataset.vs;
  S.vc=v;S.vct=Date.now();setVoice(v);save();track('voice_set',{voice:v});renderProfile();say(PREVIEW,'',v);
  const f=document.querySelector('#v-profile [data-vs][aria-checked=true]');f&&f.focus({preventScroll:true});
});
/* the dialect being learned. Each one keeps its own rug; the alphabet and reading count in all of them.
   Switching also moves the voice to that country, keeping man or woman. */
const dialSec=()=>{const ds=pickable();
  return`<section class="psec"><h2>Dialect</h2><p class="sub2">Which Gulf Arabic you’re learning. Each dialect has its own rug, so switching never loses anything. The alphabet and reading count in every dialect.</p>
    <div class="goals vcs dls" role="radiogroup" aria-label="Dialect">${ds.map(k=>{const n=bandsIn(k);return`<button type="button" role="radio" aria-checked="${!!S.dlt&&S.dial===k}" data-dial="${k}"><svg viewBox="0 0 30 20" aria-hidden="true">${FLAG[k]}</svg><b>${DIALECTS[k].nm}</b><small>${n?`${n} of ${FLAT.length} bands`:'Not started'}</small></button>`}).join('')}</div>
  </section>`};
document.addEventListener('click',e=>{
  const b=e.target.closest('#v-profile [data-dial]');if(!b||(S.dlt&&b.dataset.dial===S.dial))return;
  setDial(b.dataset.dial);rugLv=null;renderProfile();
  const f=document.querySelector('#v-profile [data-dial][aria-checked=true]');f&&f.focus({preventScroll:true});
});
/* the rug, one level at a time (all of it at once got too long): the learner's current level first */
let rugLv=null;
const rugLevel=()=>rugLv||curLevel();
const rugTabs=()=>LEVELS.filter(l=>lvUnits(l.id).length).map(l=>{const st=lvUnits(l.id).flatMap(u=>u.st);
  return`<button type="button" role="radio" aria-checked="${l.id===rugLevel()}" data-rlv="${l.id}"><b>${l.id}</b><small>${st.filter(isDone).length}/${st.length}</small></button>`}).join('');
const rugHtml=()=>`<div class="mrug"><div class="sadu"></div>${lvUnits(rugLevel()).map(u=>`<div class="mr" style="--c:${u.c}"><span><b>${u.t}</b><small><em class="un">Unit ${u.li+1} · </em>${u.st.filter(isDone).length} of ${u.st.length}</small></span><div class="mcells">${u.st.map(s=>`<i class="${isDone(s)?'dn':''}" style="--pat:${pat(s)}" title="${s.n}${isDone(s)?', done':''}"></i>`).join('')}</div></div>`).join('')}<div class="sadu"></div></div><div class="fringe"></div>`;
document.addEventListener('click',e=>{
  const b=e.target.closest('#v-profile [data-rlv]');if(!b)return;
  rugLv=b.dataset.rlv;
  b.parentNode.querySelectorAll('[data-rlv]').forEach(x=>x.setAttribute('aria-checked',x===b));
  $('#p-rug').innerHTML=rugHtml();
});
/* the profile's tabs: your progress, your settings, your account, and (for the admin only) the admin numbers, loaded when that tab is opened */
const PTABS=[['prog','Progress'],['set','Settings'],['acc','Account'],['adm','Admin']];
let ptab='prog';
/* the privacy policy and account deletion pages (tools/legal.js), under Settings and Account */
const LEGAL='<p class="plegal"><a href="/privacy/">Privacy policy</a> · <a href="/delete-account/">Delete your account</a></p>';
function showTab(k){
  if(k==='adm'&&!isAdmin(ME.uid))k='prog';
  ptab=k;
  for(const[t]of PTABS){const b=document.getElementById('pt-'+t),p=document.getElementById('pp-'+t);if(b)b.setAttribute('aria-selected',t===k);if(p)p.hidden=t!==k}
  if(k==='adm'){adminBox();reportsBox()}
}
document.addEventListener('click',e=>{const b=e.target.closest('#v-profile [data-ptab]');if(b&&b.dataset.ptab!==ptab)showTab(b.dataset.ptab)});
function renderProfile(){
  if(ptab==='adm'&&!isAdmin(ME.uid))ptab='prog';   /* another account signed in on this device */
  const doneN=FLAT.filter(isDone).length,dia=FLAT.reduce((a,s)=>a+stars(s),0),ln=learned().size;
  const last=hdrStage();
  const prov=(ME.providerData||[]).map(p=>p.providerId);
  const google=prov.includes('google.com'),pw=prov.includes('password');
  let since='';try{if(ME.metadata&&ME.metadata.creationTime)since=new Date(ME.metadata.creationTime).toLocaleDateString('en-GB',{month:'long',year:'numeric'})}catch(e){}
  const unitsWithLm=UNITS.map((u,ui)=>({u,ui})).filter(x=>x.u.sc&&x.u.lv==='A0');   /* the six landmarks of the dialect being learned, earned in A0 */
  const lmDone=unitsWithLm.filter(x=>x.u.st.every(isDone)).length;
  $('#v-profile').innerHTML=`
  <section class="phero"><div class="pb${last?'':' bare'}" style="${last?`--pat:${pat(last)}`:''}"><button class="pedit" id="p-hdr" type="button">${PEN}Header</button></div><div class="sadu"></div>
    <div class="pin"><div class="pav" id="p-av"></div><div class="pid"><span class="hey" lang="ar">هلا والله</span><h1 id="p-name"></h1><p id="p-sub"></p></div></div></section>
  <nav class="ptabs" role="tablist" aria-label="Profile">${PTABS.filter(([k])=>k!=='adm'||isAdmin(ME.uid)).map(([k,n])=>`<button type="button" role="tab" id="pt-${k}" aria-controls="pp-${k}" aria-selected="${ptab===k}" data-ptab="${k}">${n}</button>`).join('')}</nav>
  <div class="pgrid" id="pp-prog" role="tabpanel" aria-labelledby="pt-prog"${ptab==='prog'?'':' hidden'}><div class="pside1">
  <div class="ptiles">
    ${statTile('xp',IC.star(1),S.xp,0,'Total XP')}
    ${statTile('fire',IC.fire,streakNow(),0,streakNow()===1?'Day streak':'Days in a row')}
    ${statTile('band',IC.dia(1),doneN,FLAT.length,'Bands woven')}
    ${statTile('let',AIN,ln,28,'Letters learned')}
  </div>
  </div><div class="pmain">
  <section class="psec"><h2>Your ${S.dlt?DIALECTS[S.dial].nm+' ':''}rug</h2><p class="sub2">${dia} of ${FLAT.length*3} diamonds earned. Every band you finish is woven in here.</p>
    <div class="rlvs" role="radiogroup" aria-label="Level">${rugTabs()}</div><div id="p-rug">${rugHtml()}</div>
  </section>
  <section class="psec"><h2>Landmarks</h2><p class="sub2">${lmDone} of ${unitsWithLm.length} coloured in. Finish a unit to bring its landmark to life.</p>
    <div class="lms">${unitsWithLm.map(({u,ui})=>{const d=u.st.every(isDone),lm=lmOf(u,S.dial),cn=DIALECTS[S.dial]||DIALECTS.kw;return `<div class="lmt${d?' dn':''}" style="--sc:${SCC[S.dial]||SCC.kw}"><div class="art">${lmArt(lm.s)}</div><p><b>${lm.t}</b>${d?cn.land:`Finish unit ${ui+1}`}</p></div>`}).join('')}</div>
  </section>
  </div><div class="pside">
  ${(c=>`<section class="psec pcat"><h2>Your cat</h2><div class="pcatin">${myCatSvg(streakNow()?'sit':'sleep')}<p><b>${c.nm} <span class="ar" lang="ar">${c.ar}</span></b>${c.about[0].toUpperCase()+c.about.slice(1)}. ${streakNow()?'Keeps you company while you learn.':'Asleep until your next lesson.'}</p></div></section>`)(CATS[myCat()])}
  <section class="psec" id="p-circle" aria-live="polite"></section>
  </div></div>
  <div class="pset" id="pp-set" role="tabpanel" aria-labelledby="pt-set"${ptab==='set'?'':' hidden'}>
  <section class="psec"><h2>Daily goal</h2><p class="sub2">How much XP you aim for each day. A new band gives about 25 XP, practice about 15.</p>
    <div class="goals" role="radiogroup" aria-label="Daily goal">${GOALS.map(([v,n])=>`<button type="button" role="radio" aria-checked="${goalOf()===v}" data-goal="${v}"><b>${n}</b><small>${v} XP a day</small></button>`).join('')}</div>
    <div class="savers">${IC.fire}<div><b>${S.sav??0} of ${SAVMAX} streak savers</b><small>A streak saver keeps your streak going if you miss a day. You earn one for every 7 days in a row.</small></div></div>
  </section>
  ${dialSec()}
  ${voiceSec()}
  ${lookSec()}
  ${soundSec()}
  ${LEGAL}
  </div>
  <div class="pacc" id="pp-acc" role="tabpanel" aria-labelledby="pt-acc"${ptab==='acc'?'':' hidden'}><div class="pacm">
  <section class="psec pa-prof"><h2>Profile</h2><p class="sub2">Your name is what friends in your weaving circle see.</p>
    <div class="pcard">
      <div class="prow"><label for="p-nin">Name</label><form id="p-nform"><input id="p-nin" maxlength="60" autocomplete="name"><button class="btn ghost" type="submit">Save</button></form></div>
      <div class="prow"><span class="k">Email</span><span class="v"><span id="p-mail"></span>${pw?'':'<small class="pnote">From your Google account</small>'}</span>${pw?'<button class="btn ghost" id="p-chmail" type="button">Change</button>':''}</div>
      <div class="prow"><span class="k">Sign-in</span><span class="v">${google&&pw?'Google and password':google?'Google account':'Email and password'}${pw?'':'<small class="pnote">Your email and password are managed by Google</small>'}</span>${pw?'<button class="btn ghost" id="p-chpw" type="button">Change password</button>':''}</div>
    </div>
    <p class="pmsg" id="p-msg" role="status"></p>
  </section>
  <section class="psec pa-sync"><h2>Your progress</h2>
    <div class="pcard"><div class="prow"><span class="v"><span class="sync${syncState==='error'?' err':''}"><i></i>${syncState==='error'?'Not synced yet. It is kept on this device and syncs after your next lesson.':'Saved to your account and synced across devices'}</span></span></div></div>
  </section>
  <section class="psec pa-del"><h2>Start over</h2><p class="sub2">These can’t be undone.</p>
    <div class="pcard">
      <div class="prow"><span class="k">Reset progress</span><span class="v">Erase your bands, XP and streak in every dialect, and start again<small class="pnote">Your account stays. You’ll be asked to tap twice.</small></span><button class="btn ghost pdanger" id="p-wipe" type="button">Reset progress</button></div>
      <div class="prow"><span class="k">Delete account</span><span class="v">Remove your account and everything saved in it</span><button class="btn ghost pdanger" id="p-del" type="button">Delete</button></div>
    </div>
  </section>
  </div><div class="pacs">
  <section class="psec pa-who"><h2>Signed in</h2>
    <div class="pcard pwho"><span class="pwav" id="p-av2"></span><span class="pwn"><b id="p-wn"></b><small id="p-we"></small></span><button class="btn ghost" id="p-out" type="button">Sign out</button></div>
    <p class="pnote pwnote">Signing out keeps your progress safe in your account.</p>
  </section>
  <section class="psec pa-dev"><h2>On this device</h2>
    <div class="pcard">
      ${installRow()}
      ${appRow()}
      ${cookieRow()}
    </div>
  </section>
  </div>${LEGAL}</div>
  ${isAdmin(ME.uid)?`<div class="padm" id="pp-adm" role="tabpanel" aria-labelledby="pt-adm"${ptab==='adm'?'':' hidden'}>
  <aside class="padside">${gulfDays()}</aside>
  <section class="psec adm" id="p-admin"><h2>Admin <button class="btn ghost" type="button" id="p-adre">Refresh</button></h2><p class="sub2">How far learners get, live from everyone’s saved progress, and the problems they report. Only you see this.</p><div id="p-adm"><p class="meta">Loading…</p></div><div id="p-rep"></div></section>
  </div>`:''}`;
  avatarInto($('#p-av'));avatarInto($('#p-av2'));
  $('#p-wn').textContent=myName();$('#p-we').textContent=ME.email||'';
  $('#p-name').textContent=myName();
  $('#p-sub').textContent=[ME.email,since&&'Weaving since '+since].filter(Boolean).join(' · ');
  $('#p-mail').textContent=ME.email||'';
  $('#p-nin').value=(ME.displayName||'');
  renderCircle();offlineStatus();appState();
  if(isAdmin(ME.uid)&&ptab==='adm'){adminBox();reportsBox()}
}
/* admin: problem reports from lessons, newest first. Learners type the notes, so everything is shown as text, never as HTML. */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RKN=Object.fromEntries(RK);
let REP=null;
async function reportsBox(fresh){
  const el=()=>document.getElementById('p-rep');
  if(fresh||!REP){try{REP=await adminReports()}catch(e){const x=el();if(x)x.innerHTML='<h3>Problem reports</h3><p class="meta">Couldn’t load the reports. Check that the latest firestore.rules are published.</p>';return}}
  const x=el();if(!x)return;
  const when=d=>d?d.toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'';
  x.innerHTML=`<h3>Problem reports <small>(${REP.length}${REP.length>=50?'+':''})</small></h3><p class="meta">Newest first. Tap Done once you have dealt with one; it is deleted, and a learner who was signed in gets a “Fixed, thank you!” card next time they open Hala.</p>
    ${REP.length?`<div class="areps">${REP.map(r=>`<div class="arep" data-rid="${esc(r.id)}">
      <p class="rh"><b>${esc(RKN[r.kind]||r.kind)}</b><small>${esc(when(r.at))}${r.signedIn?'':' · not signed in'}</small></p>
      ${r.note?`<p class="rn">“${esc(r.note)}”</p>`:''}
      <dl><dt>Lesson</dt><dd>${esc(r.lesson)}</dd><dt>Question</dt><dd>${esc(r.question)}</dd><dt>Right answer</dt><dd>${esc(r.answer)}</dd>${r.picked?`<dt>They picked</dt><dd>${esc(r.picked)}</dd>`:''}</dl>
      <button class="btn ghost" type="button" data-repdone>Done</button></div>`).join('')}</div>`:'<p class="meta">No reports. All clear.</p>'}`;
}
/* the phone app request on the profile (appRow in install.js): hidden until their earlier answer loads, shown only
   to learners who haven't asked yet. A tap shows a thank you for a few seconds, then the row fades away. */
const APPN={ios:'an iPhone app',android:'an Android app'};
async function appState(){
  const row=document.querySelector('#v-profile .papp');if(!row||!ME)return;
  try{const set=await myApps(ME.uid);if(set.size)row.remove();else{row.hidden=false;row.querySelectorAll('[data-app]').forEach(b=>{b.disabled=false})}}
  catch(e){row.remove()}
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('#v-profile [data-app]');if(!b||!ME)return;
  const row=b.closest('.papp'),m=document.getElementById('p-appmsg'),bs=row.querySelectorAll('[data-app]');
  bs.forEach(x=>{x.disabled=true});
  try{await setApp(ME.uid,b.dataset.app,true);track('app_request',{app:b.dataset.app})}
  catch(err){bs.forEach(x=>{x.disabled=false});if(m)m.textContent='Couldn’t save that. Check your connection and try again.';return}
  row.querySelector('.v').innerHTML=`Thank you! Your request for ${APPN[b.dataset.app]} is noted.`;
  row.querySelector('.appb').remove();
  setTimeout(()=>{row.classList.add('gone');setTimeout(()=>row.remove(),450)},3500);
});
/* admin: totals from everyone's progress and "Soon" votes (src/core/stats.js), never names or emails.
   Loaded once, then again only with Refresh: each load reads one document per learner. */
let ADM=null;
async function adminBox(fresh){
  const el=()=>document.getElementById('p-adm');
  if(fresh||!ADM){
    try{const d=await adminData();ADM={T:learnerStats(d.states),W:wantTally(d.votes),A:askTally(d.asks),J:joinTally(d.made),O:sourceTally(d.visits,d.signups)};noteMilestone(ADM.T.n).catch(()=>{})}
    catch(e){const x=el();if(x)x.innerHTML='<p class="meta">Couldn’t load the totals. Check that the latest firestore.rules are published.</p>';return}
  }
  const x=el();if(!x)return;
  const{T,W,A,J,O}=ADM,pc=n=>T.n?Math.round(n/T.n*100):0;
  const tile=(n,l,sub='')=>`<div><b>${n}</b><small>${l}${sub?`<br>${sub}`:''}</small></div>`;
  const bar=(n,of)=>`<span class="abar"><i style="width:${of?Math.max(2,n/of*100):0}%"></i></span>`;
  const top=Math.max(1,...T.furthest.map(f=>f.n));
  const soon=LEVELS.filter(l=>!UNITS.some(u=>u.lv===l.id));
  x.innerHTML=`<div class="atiles">
      ${tile(T.n,'Learners',J.total?`<span class="up">+${J.today} today</span> · +${J.week} this week`:'')}${tile(T.started,'Started',`${pc(T.started)}% finished a band`)}
      ${tile(T.active1,'Active today','or yesterday')}${tile(T.active7,'Active this week')}
      ${tile(T.medXP,'Median XP',`highest ${T.maxXP}`)}${tile(T.medBands,'Median bands',`of ${T.bandsTotal}`)}
    </div>
    <h3>New learners</h3><p class="meta">Accounts made each day, the last two weeks. Yesterday +${J.yesterday} · last 30 days +${J.month}.</p>
    <div class="ajoin">${J.days.map((x,i)=>{const top=Math.max(1,...J.days.map(y=>y.n)),dt=new Date(x.d);
      return`<div title="${dt.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}: ${x.n}"><b>${x.n||''}</b><i style="height:calc((100% - 32px) * ${x.n/top})"></i><small>${i===J.days.length-1?'Today':dt.toLocaleDateString('en-GB',{day:'numeric'})}</small></div>`}).join('')}</div>
    <h3>Where learners come from</h3><p class="meta">Visits from a tagged link, like the QR on the printed cards, and the accounts made in that visit. Counted by Hala itself, so people who decline cookies count too; counted from when this was added.</p>
    <div class="asrc">${O.length?`<div class="ash"><span></span><small>Visits</small><small>Sign-ups</small></div>${O.map(o=>`<div><span>${esc(sourceName(o.src))}</span><b>${o.visits}</b><b>${o.signups}</b></div>`).join('')}`:'<p class="meta">Nobody has come from a tagged link yet.</p>'}</div>
    <h3>Where learners are</h3><p class="meta">Each learner’s furthest finished band, by unit.</p>
    <div class="arows">${T.furthest.map(f=>`<div><span>${f.lv?f.lv+' · ':''}${f.t}</span>${bar(f.n,top)}<b>${f.n}</b></div>`).join('')||'<p class="meta">Nobody has finished a band yet.</p>'}</div>
    <h3>Units</h3><p class="meta">Started, wove every band, passed the test. Open a unit to see each band.</p>
    <div class="aunits">${T.units.map(u=>`<details><summary><span>${u.lv} · ${u.t}</span><span class="an">${u.started}</span><span class="an">${u.woven}</span><span class="an">${u.test}</span></summary>
      <div class="arows">${u.bands.map(b=>`<div><span>${b.n}</span>${bar(b.done,T.n)}<b>${b.done}</b></div>`).join('')}</div></details>`).join('')}
      <details><summary><span>Around the Gulf (side trips)</span><span class="an">${T.sideStarted}</span><span class="an"></span><span class="an"></span></summary>
      <div class="arows">${T.side.map(b=>`<div><span>${b.n}</span>${bar(b.done,T.n)}<b>${b.done}</b></div>`).join('')}</div></details></div>
    <h3>Waiting for</h3><p class="meta">Learners who tapped Soon on a level.</p>
    <div class="arows">${soon.map(l=>`<div><span>${l.id} · ${l.nm}</span>${bar(W[l.id]||0,T.n)}<b>${W[l.id]||0}</b></div>`).join('')}</div>
    <h3>Home screen and phone apps</h3><p class="meta">Counted from now on: earlier taps are only in Firebase Analytics. Taps on iPhone can’t be counted, since Safari has no Add button.</p>
    <div class="arows">
      <div><span>Tapped Add</span>${bar(A.tapped,T.n)}<b>${A.tapped}</b></div>
      <div><span>Then added it</span>${bar(A.accepted,T.n)}<b>${A.accepted}</b></div>
      <div><span>Then cancelled</span>${bar(A.dismissed,T.n)}<b>${A.dismissed}</b></div>
      <div><span>Opened Hala from the home screen</span>${bar(A.home,T.n)}<b>${A.home}</b></div>
      <div><span>Asked for an iPhone app</span>${bar(A.ios,T.n)}<b>${A.ios}</b></div>
      <div><span>Asked for an Android app</span>${bar(A.android,T.n)}<b>${A.android}</b></div>
      <div><span>Asked for either</span>${bar(A.either,T.n)}<b>${A.either}</b></div>
    </div>
    <h3>Settings</h3>
    <p class="meta">Dialect: ${T.dialects.map(([k,n])=>`${(DIALECTS[k]||{nm:k}).nm} ${n}`).join(', ')||'nobody yet'}, not chosen yet ${T.noDialect} · learning a second dialect: ${T.twoDialects}<br>Voice: ${T.voices.map(([k,n])=>`${k} ${n}`).join(', ')}<br>Daily goal: ${T.goals.map(([k,n])=>`${k} ${n}`).join(', ')}<br>Streaks of 3+ days: ${T.streak3} · Loose threads waiting, median: ${T.looseMed}</p>`;
}
$('#v-profile').addEventListener('submit',async e=>{
  if(e.target.id!=='p-nform')return;e.preventDefault();
  const v=$('#p-nin').value.trim(),m=$('#p-msg');
  if(!v){m.className='pmsg err';m.textContent='Enter a name.';return}
  try{await ME.updateProfile({displayName:v});renderAcct();$('#p-name').textContent=myName();m.className='pmsg';m.textContent='Name saved.';cloudSave()}
  catch(err){m.className='pmsg err';m.textContent=errText(err)}
});
$('#v-profile').addEventListener('click',async e=>{
  if(e.target.closest('#p-hdr')){hdrSheet();return}
  if(e.target.closest('#p-adre')){const x=document.getElementById('p-adm');if(x)x.innerHTML='<p class="meta">Loading…</p>';adminBox(true);reportsBox(true);return}
  const rd=e.target.closest('[data-repdone]');if(rd){const c=rd.closest('[data-rid]'),id=c.dataset.rid;rd.disabled=true;
    const r=REP.find(x=>x.id===id);
    try{if(r&&r.uid)await noteFixed(r.uid,id,r.lesson).catch(()=>{});   /* tell a signed-in reporter it is fixed (src/ui/thanks.js); never block Done on it */
      await reportDone(id);REP=REP.filter(r=>r.id!==id);reportsBox()}catch(err){rd.disabled=false;rd.textContent='Couldn’t delete, try again'}return}
  const w=e.target.closest('#p-wipe');if(w){wipe(w);return}
  if(e.target.closest('#p-out')){try{await auth.signOut()}catch(err){}location.hash='#learn';return}
  if(e.target.closest('#p-chpw')){pwSheet();return}
  if(e.target.closest('#p-chmail')){mailSheet();return}
  if(e.target.closest('#p-del')){deleteSheet();return}
});
/* re-draw after choosing a dialect elsewhere */
document.addEventListener('hala:dialect',()=>{if(!$('#v-profile').hidden)renderProfile()});
/* re-draw when the cookie choice changes */
document.addEventListener('hala:consent',()=>{if(!$('#v-profile').hidden)renderProfile()});
document.addEventListener('hala:install',()=>{if(!$('#v-profile').hidden)renderProfile()});

export {avatarInto,renderProfile,statTile,unitSheet};
