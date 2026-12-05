/* "Fixed, thank you!": when the admin taps Done on a problem report a signed-in learner sent, that learner
   sees this card the next time they open Hala (src/account/fixed.js). Closing it deletes the notes. */
import {clearFixed,myFixed} from '../account/fixed.js';
import {track} from '../core/analytics.js';
import {toast} from './toast.js';

const SEEN='hala-fixed-seen';   /* ids already closed, in case deleting them failed */
const seen=()=>{try{return JSON.parse(localStorage.getItem(SEEN))||[]}catch(e){return[]}};
let el=null;

/* the band's name without the id the report adds, e.g. "Greetings 2 (a0-1-1)" → "Greetings 2" */
const band=s=>String(s).replace(/\s*\([^)]*\)\s*$/,'').trim();

async function checkThanks(uid){
  let n=[];try{n=(await myFixed(uid)).filter(x=>!seen().includes(x.id))}catch(e){return}
  if(!n.length||el)return;
  const ids=n.map(x=>x.id),one=n.length===1&&band(n[0].lesson);
  const text=n.length>1?`The ${n.length} problems you reported are fixed. Thanks for helping make Hala better!`
    :one?`The problem you reported in “${one}” is fixed. Thanks for helping make Hala better!`
    :'The problem you reported is fixed. Thanks for helping make Hala better!';
  el=toast('wrench','Fixed, thank you!',text,()=>{
    el=null;
    try{localStorage.setItem(SEEN,JSON.stringify([...seen(),...ids].slice(-50)))}catch(e){}
    track('fixed_thanks_close',{n:ids.length});
    clearFixed(uid,ids).catch(()=>{});
  });
}
/* signed out: take the card away */
function dropThanks(){if(el){el.remove();el=null}}

export {checkThanks,dropThanks};
