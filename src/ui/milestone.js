/* "Achievement unlocked" for learner milestones (100, 200, 300…): a small card that slides in at the top right
   of the homepage and the Learn page for one week after the milestone is reached. 100 is built in; later ones come
   from milestones/learners, which the admin box saves when the count passes a new hundred (src/account/milestones.js).
   Closing it with × hides that milestone for good in this browser; the next one still shows. */
import {getMilestone} from '../account/milestones.js';
import {track} from '../core/analytics.js';
import {toast} from './toast.js';

const WEEK=7*864e5;
const FIRST={n:100,at:new Date(2026,11,6).getTime()};   /* 100 learners: shown through 12 December 2026 */
const CLOSED='hala-ach-closed',CACHE='hala-ach';        /* the highest milestone closed; the last one read (checked every 6 hours) */

const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

/* the newest milestone: from the cache if it is fresh, otherwise read once */
let latest=null;
function load(){
  if(latest)return latest;
  const c=get(CACHE);
  latest=c&&Date.now()-c.t<6*36e5?Promise.resolve(c.m):getMilestone().then(m=>{put(CACHE,{m,t:Date.now()});return m}).catch(()=>c&&c.m);
  return latest;
}
/* the milestone to show now, or null */
function current(m){
  const x=m&&m.n>FIRST.n&&m.at?m:FIRST;
  if(Date.now()>x.at+WEEK||x.n<=(+get(CLOSED)||0))return null;
  return x;
}

let el=null,want=false;
function show(x){
  if(el&&el.dataset.n!==String(x.n)){el.remove();el=null}
  if(!el){
    el=toast('trophy','Achievement unlocked!',`${x.n} learners: welcome to Hala, and enjoy learning Gulf Arabic!`,()=>{
      put(CLOSED,Math.max(x.n,+get(CLOSED)||0));track('milestone_close',{n:x.n});el=null;
    });
    el.dataset.n=x.n;
  }
  el.hidden=false;
}

/* on: whether the current page is one that shows it (homepage or Learn) */
function milestone(on){
  want=on;
  if(!on){if(el)el.hidden=true;return}
  load().then(m=>{const x=current(m);if(want&&x)show(x);else if(el)el.hidden=true});
}

export {milestone};
