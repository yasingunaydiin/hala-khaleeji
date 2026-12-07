/* The end of a loose-threads review: each word is a loose thread that pulls straight and turns gold,
   one after another, to the loom sound; the ones missed stay loose. Used by runtime.js and the dev preview (ends.html). */
import {weave} from '../core/sfx.js';
import {confetti} from '../ui/confetti.js';
import {IC} from '../ui/icons.js';

/* a loose thread and the same thread pulled straight (same commands, so one can turn into the other) */
const LOOSE='M0 12 C 22 -2, 44 26, 66 12 S 110 -2, 132 12 S 178 26, 200 12';
const STRAIGHT='M0 12 C 22 12, 44 12, 66 12 S 110 12, 132 12 S 178 12, 200 12';
const T0=450;
const timing=n=>{const gap=Math.min(220,1500/Math.max(1,n));return{gap,end:T0+Math.max(0,n-1)*gap+750}};

/* rows: [{ar,en,ok}]; o: fixed, of, missed, gain (XP), streak, extra (html after the tiles) */
function rewovenHtml(rows,o){
  const{gap,end}=timing(rows.length);
  return`<div class="qw end anim rwv" style="--rwend:${end}ms"><p class="qp">Threads re-woven</p><p class="qs">${o.fixed} of ${o.of} word${o.of>1?'s':''} woven back in.${o.missed?` The ${o.missed} you missed will come back in a couple of days.`:''}</p>
  <div class="rwloom">${rows.map((r,i)=>`<div class="rwr${r.ok?' ok':' miss'}" style="--d:${T0+i*gap}ms"><span class="rww"><b lang="ar">${r.ar}</b><small>${r.en}</small></span>
    <svg class="rwt" viewBox="0 0 200 24" preserveAspectRatio="none" aria-hidden="true"><path d="${LOOSE}">${r.ok?`<animate attributeName="d" to="${STRAIGHT}" dur=".7s" begin="indefinite" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".5 0 .25 1"/>`:''}</path></svg>
    <span class="rwm">${r.ok?IC.dia(1,'#e9a21b'):'2 days'}</span></div>`).join('')}</div>
  <div class="tiles"><div><b data-up="${o.gain}" data-pre="+">+${o.gain}</b><small>XP earned</small></div><div><b data-up="${o.fixed}" data-post="/${o.of}">${o.fixed}/${o.of}</b><small>Re-woven</small></div><div><b>${o.streak}</b><small>Day streak</small></div></div>${o.extra||''}</div>`;
}
/* starts the threads; still: reduced motion, so they are simply shown straight. Returns when it ends, in ms */
function playRewoven(root,rows,still){
  const{end}=timing(rows.length);
  const ok=rows.filter(r=>r.ok).length;
  root.querySelectorAll('.rwr.ok animate').forEach(a=>{
    if(still){a.parentNode.setAttribute('d',STRAIGHT);a.remove();return}
    setTimeout(()=>{try{a.beginElement()}catch(e){a.parentNode.setAttribute('d',STRAIGHT)}},parseInt(a.closest('.rwr').style.getPropertyValue('--d')));
  });
  if(still)return 0;
  if(ok)weave();
  if(ok===rows.length&&rows.length>1)setTimeout(()=>confetti(false),end);
  return end;
}

export {playRewoven,rewovenHtml};
