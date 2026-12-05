/* "Achievement unlocked" for learner milestones (100, 200, 300…): a small card that slides in at the top right
   of the homepage and the Learn page for one week after the milestone is reached. 100 is built in; later ones come
   from milestones/learners, which the admin box saves when the count passes a new hundred (src/account/milestones.js).
   Closing it with × hides that milestone for good in this browser; the next one still shows. */
import {getMilestone} from '../account/milestones.js';
import {track} from '../core/analytics.js';

const WEEK=7*864e5;
const FIRST={n:100,at:new Date(2026,11,6).getTime()};   /* 100 learners: shown through 12 December 2026 */
const CLOSED='hala-ach-closed',CACHE='hala-ach';        /* the highest milestone closed; the last one read (checked every 6 hours) */
const TROPHY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0z" fill="#fff"/><path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.3M17 6h2.5a2.5 2.5 0 0 1-2.6 3.3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M12 13v4M8.5 20h7" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M12 5.6l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z" fill="var(--gold)"/></svg>';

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
  if(!el){
    el=document.createElement('div');el.className='ach';el.setAttribute('role','status');
    el.addEventListener('click',e=>{
      if(!e.target.closest('.ach-x'))return;
      const n=+el.dataset.n;put(CLOSED,Math.max(n,+get(CLOSED)||0));
      track('milestone_close',{n});
      el.classList.add('out');setTimeout(()=>{el.hidden=true;el.classList.remove('out')},250);
    });
    document.body.appendChild(el);
  }
  if(el.dataset.n!==String(x.n)){
    el.dataset.n=x.n;
    el.innerHTML=`<span class="ach-ic">${TROPHY}</span><span class="ach-tx"><b>Achievement unlocked!</b><small>${x.n} learners: welcome to Hala, and enjoy learning Gulf Arabic!</small></span><button type="button" class="ach-x" aria-label="Close">×</button>`;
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
