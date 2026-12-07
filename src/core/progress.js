/* Questions about progress: what is done, unlocked, learned and mastered. */
import {GOAL,S,rec} from './store.js';
import {BASE} from '../data/dialects.js';
import {daysBetween,today} from './util.js';
import {FLAT,UNITS} from '../data/units.js';
import {LEVELS,PASS} from '../data/levels.js';

/* progress in the dialect being learned (shared units keep one progress for every dialect, see store.js) */
const stars=s=>+rec(s.u).done[s.id]||0;
const isDone=s=>!!stars(s);
const testBest=u=>rec(u).tests[u.key];
/* bands done in any dialect, without switching to it (for the profile) */
const bandsIn=d=>{const r=d===BASE?S:(S.dl||{})[d]||{};return FLAT.filter(s=>s.u.shared?(S.done||{})[s.id]:(r.done||{})[s.id]).length};
/* bands done and their diamonds, as friends see them on your card */
const doneView=()=>Object.fromEntries(FLAT.filter(isDone).map(s=>[s.id,stars(s)]));
const testOk=u=>(testBest(u)||0)>=PASS;
/* OPEN_ALL: every unit and band open, for trying new content on the dev server (VITE_OPEN_ALL=1 in .env.development.local).
   Never in the built site: Vite only reads that file in dev. */
const OPEN_ALL=(()=>{try{return import.meta.env.DEV&&import.meta.env.VITE_OPEN_ALL==='1'}catch(e){return false}})();
/* a unit opens when the unit before it has its test passed; units you had already started stay open */
/* free units are optional side trips, so the unit before a unit is the last one that isn't free */
const prevUnit=u=>{for(let i=UNITS.indexOf(u)-1;i>=0;i--)if(!UNITS[i].free)return UNITS[i];return null};
const unitOpen=u=>{const p=prevUnit(u);return OPEN_ALL||!p||!!u.free||testOk(p)||u.st.some(isDone)};
const unlocked=i=>{const s=FLAT[i];return OPEN_ALL||(s.si===0?unitOpen(s.u):!!s.u.free||isDone(FLAT[i-1]))};
const testOpen=u=>OPEN_ALL||u.st.every(isDone)||testBest(u)!=null;
/* what to do next: the first band not yet woven, or a unit test still to pass */
const nextStep=()=>{
  for(const u of UNITS){
    if(u.free&&!u.st.some(isDone))continue;   /* side trips only count once started */
    const b=u.st.find(s=>!isDone(s));
    if(b){const i=FLAT.indexOf(b);return unlocked(i)?{band:i,u}:null}
    if(!testOk(u))return{test:u,u};
  }
  return null;
};
const curIdx=()=>{const n=nextStep();return n&&n.band!=null?n.band:-1};
const lvUnits=id=>UNITS.filter(u=>u.lv===id);
const lvSteps=id=>lvUnits(id).reduce((a,u)=>a+u.st.length+1,0);           /* bands plus one test per unit */
const lvDone=id=>lvUnits(id).reduce((a,u)=>a+u.st.filter(isDone).length+(testOk(u)?1:0),0);
const curLevel=()=>{const n=nextStep();return n?n.u.lv:[...LEVELS].reverse().find(l=>lvUnits(l.id).length).id};
/* a jump test covers everything before this unit in its level, or the whole previous level for a level's first unit */
const jumpUnits=u=>{const same=lvUnits(u.lv).filter(x=>!x.free),i=same.indexOf(u);if(i>0)return same.slice(0,i);
  const li=LEVELS.findIndex(l=>l.id===u.lv);for(let k=li-1;k>=0;k--){const p=lvUnits(LEVELS[k].id).filter(x=>!x.free);if(p.length)return p}return[]};
const glyph=s=>s.g||s.L[0];
const learned=()=>new Set(FLAT.filter(s=>s.k==='L'&&!s.rev&&isDone(s)).flatMap(s=>[...s.L]));
/* streaks: a missed day is covered by a streak saver if you have one left */
const SAVMAX=2;
const gapNow=()=>S.last?daysBetween(S.last,today()):Infinity;
const streakNow=()=>{const g=gapNow();return g<=1||g-1<=(S.sav??0)?S.streak:0};
/* call when a lesson, test or review is finished; returns what happened, for the end screen */
function bumpStreak(){
  const t=today(),g=gapNow(),out={saved:0,earned:false};
  if(S.last===t)return out;
  if(g===1)S.streak++;
  else if(g!==Infinity&&g-1<=(S.sav??0)){S.sav-=g-1;S.streak++;out.saved=g-1;S.svd=t+':'+(g-1)}
  else S.streak=1;
  S.last=t;
  if(S.streak%7===0&&(S.sav??0)<SAVMAX){S.sav=(S.sav??0)+1;out.earned=true}
  return out;
}
const goalOf=()=>+S.goal||GOAL;
const LMAX=5,lmOf=c=>Math.min(LMAX,+((S.lm||{})[c])||0);
const unitDone=u=>u.st.every(isDone);
const hdrStage=()=>{const h=FLAT.find(s=>s.id===S.hdr);return h&&unitDone(h.u)?h:[...FLAT].reverse().find(isDone)};

export {LMAX,SAVMAX,bandsIn,bumpStreak,doneView,stars,goalOf,curIdx,curLevel,hdrStage,isDone,jumpUnits,learned,lmOf,lvDone,lvSteps,lvUnits,nextStep,streakNow,testBest,testOk,testOpen,unitDone,unitOpen,unlocked};
