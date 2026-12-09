/* The MSA preview (msa.html, dev server only): the answer bar of a lesson, with the same markup and classes as check()
   in src/lessons/runtime.js, for every course word that has an MSA line, in the dialect chosen at the top. */
import '../styles/base.css';
import '../styles/lesson.css';
import {FLAT} from '../data/units.js';
import {applyDialect} from '../data/variants.js';
import {DIALECTS} from '../data/dialects.js';
import {msaLine,msaOf} from '../data/msa.js';

const $=id=>document.getElementById(id);
let kind='ok';
$('dial').innerHTML=Object.entries(DIALECTS).map(([k,d])=>`<option value="${k}">${d.name||d.nm||d.en||k}</option>`).join('');
const words=FLAT.filter(s=>!s.u.shared&&!s.mot&&!s.six&&s.m!=='az'&&s.items);

function show(){
  applyDialect($('dial').value);
  const f=$('q').value.trim().toLowerCase(),seen=new Set(),out=[];
  for(const st of words)for(const it of st.items){
    if(seen.has(it.ar))continue;seen.add(it.ar);
    const m=msaOf(it);if(!m)continue;
    if(f&&![it.ar,it.tr,it.en,m.ar,m.tr,m.note].some(x=>(x||'').toLowerCase().includes(f)))continue;
    const q={msa:m},note=kind==='ok'?`<b>Mumtaaz!</b>${msaLine(q)}`:`<b>Not quite</b>Correct answer: <span class="ar" style="font-size:22px">${it.ar}</span>${msaLine(q)}`;
    out.push(`<div class="ex"><h3><span class="ar" lang="ar" dir="rtl">${it.ar}</span> ${it.tr} · ${it.en} · ${st.u.t}, ${st.n}</h3>
      <div class="foot ${kind}"><div class="fin"><div class="fb">${note}</div><button class="btn" type="button">Continue</button></div></div></div>`);
  }
  $('count').textContent=`${out.length} words`;
  $('stage').innerHTML=out.join('');
}
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{kind=b.dataset.k;document.querySelectorAll('[data-k]').forEach(x=>x.setAttribute('aria-pressed',x===b));show()});
$('dial').onchange=show;$('q').oninput=show;
show();
