/* The end screen preview (ends.html, dev server only): the same markup and classes as finish() and the
   out-of-lives screen in src/lessons/runtime.js, so the animation and loom sound can be watched again and again. */
import '../styles/base.css';
import '../styles/lesson.css';
import {livesOut,weave} from '../core/sfx.js';
import {FLAT} from '../data/units.js';
import {confetti} from '../ui/confetti.js';
import {IC} from '../ui/icons.js';
import {pat} from '../ui/patterns.js';
import {playRewoven,rewovenHtml} from '../lessons/rewoven.js';

const $=id=>document.getElementById(id);
let kind='3';
$('band').innerHTML=FLAT.map((s,i)=>`<option value="${i}">${s.u.lv} · ${s.u.t} · ${s.n}</option>`).join('');
const noon=FLAT.findIndex(s=>/noon/i.test(s.n));if(noon>=0)$('band').value=noon;

function countUp(root,start=1500){
  root.querySelectorAll('[data-up]').forEach((b,i)=>{
    const n=+b.dataset.up,pre=b.dataset.pre||'',post=b.dataset.post||'',t0=performance.now()+start+i*150,dur=700;
    b.textContent=pre+0+post;
    const step=t=>{const k=Math.min(1,Math.max(0,(t-t0)/dur)),e=1-Math.pow(1-k,3);b.textContent=pre+Math.round(n*e)+post;if(k<1)requestAnimationFrame(step)};
    requestAnimationFrame(step);
  });
}
function show(){
  const st=FLAT[+$('band').value],box=$('stage');
  if(kind==='rw'||kind==='rwmiss'){
    /* loose threads re-woven: six words from the chosen band's unit, two of them missed in "rwmiss" */
    const its=st.u.pool.length?st.u.pool.slice(0,6):(FLAT.find(s=>s.items&&s.items.length>=6)||{items:[]}).items.slice(0,6);
    const rows=its.map((it,i)=>({ar:it.ar,en:it.en||it.tr||'',ok:kind==='rw'||i%3!==1})),fixed=rows.filter(r=>r.ok).length;
    box.innerHTML=rewovenHtml(rows,{fixed,of:rows.length,missed:rows.length-fixed,gain:5+fixed,streak:3});
    countUp(box,playRewoven(box,rows,false)+150);return;
  }
  if(kind==='out'){
    box.innerHTML=`<div class="qw end anim out"><p class="qp">Out of lives</p><div class="bigstars">${[0,1,2,3,4].map(()=>`<span class="life">${IC.dia(0)}${IC.dia(1)}</span>`).join('')}</div><p class="qs">No problem. Every mistake teaches you something. Try the stage again; you keep nothing you have not finished.</p></div>`;
    livesOut();return;
  }
  const earned=+kind,gain=earned===3?24:earned===2?20:16,acc=earned===3?93:earned===2?80:64;
  box.innerHTML=`<div class="qw end anim"><p class="qp">Stage complete</p><p class="qs">A new band for your rug: ${st.n}</p><div class="woven" style="--pat:${pat(st)}"></div><div class="bigstars">${[1,2,3].map(i=>IC.dia(i<=earned,'#e9a21b')).join('')}</div>
  <div class="tiles"><div><b data-up="${gain}" data-pre="+">+${gain}</b><small>XP earned</small></div><div><b data-up="${acc}" data-post="%">${acc}%</b><small>Accuracy</small></div><div><b>3</b><small>Day streak</small></div></div>
  <p class="qs">${earned<3?'Practise this band again any time to earn all three diamonds.':'Perfect run. Yalla, on to the next stage.'}</p></div>`;
  countUp(box);weave();
  if(earned===3)setTimeout(()=>confetti(false),1700);
}
$('bar').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.k){kind=b.dataset.k;document.querySelectorAll('[data-k]').forEach(x=>x.setAttribute('aria-pressed',x===b))}
  show();
});
$('band').addEventListener('change',show);
show();
