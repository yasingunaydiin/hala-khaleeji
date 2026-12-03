/* The "Your weaving circle" section of the profile: your invite code, adding a friend,
   and your friends' streaks, XP and rugs. Data and rules are in account/circle.js. */
import {db} from '../account/firebase.js';
import {MAXF,addFriend,clean,friends,myCode,pretty,removeFriend} from '../account/circle.js';
import {ME} from '../account/session.js';
import {track} from '../core/analytics.js';
import {$} from '../core/dom.js';
import {daysBetween,today} from '../core/util.js';
import {FLAT,UNITS} from '../data/units.js';
import {IC} from './icons.js';
import {pat} from './patterns.js';
import {openSheet,sheet} from './sheet.js';
import {statTile} from './profile.js';

const JKEY='hala-join';
let LIST=[],CODE='';
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const SAVMAX=2;
/* a friend's streak as it stands today (missed days covered by their streak savers) */
const fStreak=f=>{if(!f.last)return 0;const g=daysBetween(f.last,today());return g<=1||g-1<=Math.min(SAVMAX,+f.sav||0)?+f.streak||0:0};
const isDoneIn=(f,s)=>!!(f.done||{})[s.id];
/* friends with the longest streak first, then the most XP */
const order=L=>L.sort((a,b)=>fStreak(b)-fStreak(a)||(+b.xp||0)-(+a.xp||0));
const nameOf=f=>f.empty?'New weaver':(f.name||'Weaver');
const initial=f=>esc(nameOf(f).charAt(0).toUpperCase());
const latest=f=>{const h=FLAT.find(s=>s.id===f.hdr&&isDoneIn(f,s));return h||[...FLAT].reverse().find(s=>isDoneIn(f,s))};

/* a pending invite from a #join= link, kept across signing in */
const pending=()=>{try{return sessionStorage.getItem(JKEY)||''}catch(e){return''}};
function takeJoin(code){try{sessionStorage.setItem(JKEY,clean(code))}catch(e){}}

const WHY={bad:'That doesn\'t look like an invite code. Codes have 8 letters and numbers, like ABCD-2345.',
  none:'No one has that code. Check it with your friend; they may have made a new one.',
  self:'That\'s your own code. Share it with a friend instead.',
  already:'You\'re already in a circle together.',
  full:`Your circle is full: it holds up to ${MAXF} friends.`};

function card(f){
  const sk=fStreak(f),b=FLAT.filter(s=>isDoneIn(f,s)).length,l=latest(f),wt=f.last===today();
  return`<li><button type="button" class="fr" data-friend="${esc(f.uid)}">
    <span class="fav" style="${l?`--pat:${pat(l)}`:''}"><i>${initial(f)}</i></span>
    <span class="fn"><b>${esc(nameOf(f))}</b><small>${f.empty?'Just joined':`${IC.fire}${sk}-day streak · ${+f.xp||0} XP · ${b} bands`}</small></span>
    ${wt?'<em class="ftoday">Wove today</em>':''}</button></li>`;
}
function draw(msg,err){
  const el=$('#p-circle');if(!el)return;
  el.innerHTML=`<h2>Your weaving circle</h2><p class="sub2">Weave alongside friends and keep each other going. Friends in your circle see your name, streak, XP and rug, never your email.</p>
  <div class="ccode"><div><small>Your invite code</small><b>${CODE?pretty(CODE):'…'}</b></div><button class="btn" type="button" data-cshare${CODE?'':' disabled'}>Invite a friend</button></div>
  <form class="cadd" id="c-add"><label class="vh" for="c-in">A friend's invite code</label><input id="c-in" placeholder="A friend's code, like ABCD-2345" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12"><button class="btn ghost" type="submit">Add</button></form>
  <p class="pmsg${err?' err':''}" id="c-msg" role="status">${msg?esc(msg):''}</p>
  ${LIST.length?`<ul class="flist">${LIST.map(card).join('')}</ul>`:`<p class="fempty">No one in your circle yet. Send a friend your code, or add theirs above.</p>`}
  ${CODE?'<p class="cnew"><button type="button" class="lnk" data-cnew>Get a new code</button> Your old code stops working; friends already in your circle stay.</p>':''}`;
}
async function renderCircle(){
  const el=$('#p-circle');if(!el)return;
  if(!db||!ME){el.hidden=true;return}
  el.hidden=false;const uid=ME.uid;draw();
  try{CODE=await myCode(uid);LIST=order(await friends(uid))}catch(e){if(ME&&ME.uid===uid)draw('Couldn\'t load your circle. Check your connection and try again.',true);return}
  if(!ME||ME.uid!==uid)return;
  draw();
  const j=pending();if(j){try{sessionStorage.removeItem(JKEY)}catch(e){}add(j)}
}
async function add(code){
  const uid=ME.uid;
  try{const f=await addFriend(uid,code);track('circle_add',{size:LIST.length+1});
    LIST=order(await friends(uid));const who=LIST.find(x=>x.uid===f);
    draw(`You and ${who?nameOf(who):'your friend'} are now in each other's circle.`)}
  catch(e){draw(WHY[e.message]||'Couldn\'t add them. Check your connection and try again.',true)}
}
function friendSheet(f){
  const sk=fStreak(f),b=FLAT.filter(s=>isDoneIn(f,s)).length,dia=FLAT.reduce((a,s)=>a+(+(f.done||{})[s.id]||0),0),l=latest(f);
  openSheet(`<div class="fsh"><div class="fhd" style="${l?`--pat:${pat(l)}`:''}"><span class="fav big"><i>${initial(f)}</i></span></div>
    <h3>${esc(nameOf(f))}</h3>
    <div class="ptiles fti">${statTile('fire',IC.fire,sk,0,'Day streak')}${statTile('xp',IC.star(1),+f.xp||0,0,'Total XP')}${statTile('band',IC.dia(1),b,FLAT.length,'Bands woven')}</div></div>
    <p class="meta">${dia} of ${FLAT.length*3} diamonds in their rug.</p>
    <div class="mrug"><div class="sadu"></div>${UNITS.filter(u=>u.st.some(s=>isDoneIn(f,s))).map(u=>`<div class="mr" style="--c:${u.c}"><span><b>${u.t}</b><small>${u.st.filter(s=>isDoneIn(f,s)).length} of ${u.st.length}</small></span><div class="mcells">${u.st.map(s=>`<i class="${isDoneIn(f,s)?'dn':''}" style="--pat:${pat(s)}"></i>`).join('')}</div></div>`).join('')||'<p class="fempty">No bands woven yet.</p>'}<div class="sadu"></div></div>
    <div class="row" style="margin-top:18px"><button class="btn ghost" type="button" data-close>Close</button><button class="btn ghost fdel" type="button" data-unfriend="${esc(f.uid)}">Remove from circle</button></div></div>`);
  sheet.scrollTop=0;
}

document.addEventListener('submit',e=>{
  if(e.target.id!=='c-add')return;e.preventDefault();
  const v=$('#c-in').value;if(!clean(v))return;add(v);
});
document.addEventListener('click',async e=>{
  if(e.target.closest('[data-cshare]')){
    const url=`${location.origin}/#join=${CODE}`,text=`Learn Gulf Arabic with me on Hala! My invite code is ${pretty(CODE)}.`;
    track('circle_invite',{});
    if(navigator.share){try{await navigator.share({title:'Weave with me on Hala',text,url});return}catch(x){if(x.name==='AbortError')return}}
    try{await navigator.clipboard.writeText(`${text} ${url}`);draw('Invite copied. Paste it in a message to a friend.')}
    catch(x){draw(`Send a friend this link: ${url}`)}
    return}
  if(e.target.closest('[data-cnew]')){try{CODE=await myCode(ME.uid,true);draw('Here\'s your new code. The old one no longer works.')}catch(x){draw('Couldn\'t make a new code. Try again.',true)}return}
  const fb=e.target.closest('[data-friend]');if(fb){const f=LIST.find(x=>x.uid===fb.dataset.friend);if(f)friendSheet(f)}
});
sheet.addEventListener('click',async e=>{
  const u=e.target.closest('[data-unfriend]');if(!u)return;
  if(!u.dataset.sure){u.dataset.sure='1';u.textContent='Tap again to remove';return}
  u.disabled=true;
  try{await removeFriend(ME.uid,u.dataset.unfriend);LIST=LIST.filter(x=>x.uid!==u.dataset.unfriend);track('circle_remove',{});
    sheet.querySelector('[data-close]').click();draw('Removed from your circle.')}
  catch(x){u.disabled=false;u.textContent='Couldn\'t remove. Try again'}
});

export {renderCircle,takeJoin,pending};
