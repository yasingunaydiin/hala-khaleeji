/* How far learners get, from everyone's saved progress: used by the admin box on the profile
   and by tools/stats.js. Takes the progress states, returns totals only (no names or ids). */
import {PASS} from '../data/levels.js';
import {FLAT,UNITS} from '../data/units.js';
import {dv} from './util.js';

const median=a=>{if(!a.length)return 0;a=[...a].sort((x,y)=>x-y);return a[Math.floor(a.length/2)]};
const daysAgo=x=>x?Math.floor((Date.now()-dv(x))/864e5):Infinity;
const tally=xs=>{const m={};xs.forEach(k=>{m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])};

function learnerStats(L){
  /* a band or test counts if it is done in any dialect: the fields at the top, or one of dl (see store.js) */
  const recs=s=>[s,...Object.values(s.dl||{})];
  const did=(s,b)=>recs(s).some(r=>r.done&&r.done[b.id]>0);
  const passed=(s,u)=>recs(s).some(r=>r.tests&&+r.tests[u.key]>=PASS);
  const nDone=s=>FLAT.filter(b=>did(s,b)).length;
  const started=L.filter(s=>nDone(s)>0);
  const main=FLAT.filter(b=>!b.u.free),mainU=UNITS.filter(u=>!u.free);
  /* each learner's furthest finished band in the main course, counted by unit */
  const far=new Map();
  started.forEach(s=>{let u=null;main.forEach(b=>{if(did(s,b))u=b.u});far.set(u,(far.get(u)||0)+1)});
  return{
    n:L.length,
    started:started.length,
    active1:L.filter(s=>daysAgo(s.last)<=1).length,
    active7:L.filter(s=>daysAgo(s.last)<=7).length,
    active30:L.filter(s=>daysAgo(s.last)<=30).length,
    streak3:L.filter(s=>(+s.streak||0)>=3&&daysAgo(s.last)<=1).length,
    medXP:median(started.map(s=>+s.xp||0)),
    maxXP:Math.max(0,...L.map(s=>+s.xp||0)),
    medBands:median(started.map(nDone)),
    bandsTotal:FLAT.length,
    furthest:[...mainU.filter(u=>far.has(u)).map(u=>({lv:u.lv,t:u.t,n:far.get(u)})),...(far.has(null)?[{lv:'',t:'Only side trips',n:far.get(null)}]:[])],
    units:mainU.map(u=>({lv:u.lv,t:u.t,
      started:L.filter(s=>u.st.some(b=>did(s,b))).length,
      woven:L.filter(s=>u.st.every(b=>did(s,b))).length,
      test:L.filter(s=>passed(s,u)).length,
      bands:u.st.map(b=>({n:b.n,done:L.filter(s=>did(s,b)).length}))})),
    side:FLAT.filter(b=>b.u.free).map(b=>({n:b.n,done:L.filter(s=>did(s,b)).length})),
    sideStarted:L.filter(s=>FLAT.some(b=>b.u.free&&did(s,b))).length,
    goals:tally(L.map(s=>(+s.goal||30)+' XP')),
    voices:tally(L.map(s=>s.vc||'kw-m')),
    /* the dialect each learner chose, and how many haven't chosen yet */
    dialects:tally(L.filter(s=>+s.dlt).map(s=>s.dial||'kw')),
    noDialect:L.filter(s=>!+s.dlt).length,
    twoDialects:L.filter(s=>Object.values(s.dl||{}).some(r=>Object.keys(r.done||{}).length)).length,
    looseMed:median(L.map(s=>recs(s).reduce((a,r)=>a+Object.keys(r.rv||{}).length,0))),
  };
}
/* votes: the lv lists from wants/{uid}, counted by level */
/* home screen and phone app asks (asks/{uid}, see src/account/asks.js), counted */
const askTally=docs=>({
  tapped:docs.filter(d=>d.add).length,
  accepted:docs.filter(d=>d.add==='accepted').length,
  dismissed:docs.filter(d=>d.add==='dismissed').length,
  home:docs.filter(d=>d.home).length,
  ios:docs.filter(d=>(d.app||[]).includes('ios')).length,
  android:docs.filter(d=>(d.app||[]).includes('android')).length,
  either:docs.filter(d=>(d.app||[]).length).length,
});
/* new learners: account creation times (ms, joined/{uid}) counted by local day. days: the last n days, oldest first */
function joinTally(made,n=14){
  const day=t=>{const d=new Date(t);d.setHours(0,0,0,0);return+d};
  const today=day(Date.now()),c=new Map();
  made.forEach(t=>{const d=day(t);c.set(d,(c.get(d)||0)+1)});
  const ago=k=>{const d=new Date(today);d.setDate(d.getDate()-k);return+d};
  const since=k=>made.filter(t=>day(t)>=ago(k)).length;
  return{total:made.length,today:c.get(today)||0,yesterday:c.get(ago(1))||0,week:since(6),month:since(29),
    days:Array.from({length:n},(_,i)=>{const d=ago(n-1-i);return{d,n:c.get(d)||0}})};
}
const wantTally=lists=>{const c={};lists.forEach(lv=>(lv||[]).forEach(l=>{c[l]=(c[l]||0)+1}));return c};

/* where learners come from: visits from each tagged link (visits/{id}) and the accounts made in such a visit (joined/{uid}.src), most visits first */
const sourceTally=(visits,signups)=>{const v=new Map(tally(visits)),j=new Map(tally(signups));
  return[...new Set([...v.keys(),...j.keys()])].map(k=>({src:k,visits:v.get(k)||0,signups:j.get(k)||0})).sort((a,b)=>b.visits-a.visits||b.signups-a.signups)};

export {askTally,joinTally,learnerStats,sourceTally,wantTally};
