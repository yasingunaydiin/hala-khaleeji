/* Tap a word for its meaning: Arabic sentences in lessons are drawn with each word (or a whole known phrase)
   as a button; tapping one opens a small bubble with the transliteration, the meaning and the word's letters.
   Meanings come from the course's own words in the learner's dialect, then from data/gloss.js.
   Only used where a meaning can't give an answer away (see screens.js). */
import {FLAT} from '../data/units.js';
import {GLOSS} from '../data/gloss.js';
import {LBY} from '../data/letters.js';
import {curDialect} from '../data/variants.js';

const clean=w=>w.replace(/[?!.,؟،«»"“”:()]/g,'').replace(/[ً-ْـ]/g,'');
/* the course's words and phrases, built again when the dialect changes */
let IX=null,IXD=null;
const index=()=>{
  if(IX&&IXD===curDialect())return IX;
  IX=new Map();IXD=curDialect();
  FLAT.forEach(s=>{if(s.m==='tr')return;(s.items||[]).forEach(it=>{if(!it.en)return;const k=it.ar.split(/\s+/).map(clean).filter(Boolean).join(' ');if(k&&!IX.has(k))IX.set(k,it)})});
  return IX;
};
const base=w=>index().get(w)||GLOSS.get(w);
/* il- takes on a "sun letter" after it: il- + naas → in-naas */
const SUN=/^(sh|th|dh|[tdrzsṣḍṭẓln])/;
const joinTr=(p,t)=>{if(!p.endsWith('il-')||/^i[a-zṣḍṭẓ]{1,2}-/.test(t))return p.endsWith('il-')&&/^i[a-zṣḍṭẓ]{1,2}-/.test(t)?p.slice(0,-3)+t:p+t;
  const m=t.match(SUN);return m?p.slice(0,-2)+m[1]+'-'+t:p+t};
/* small words joined to the front: و and, ال the, … */
const PRE=[['وال','w-il-','and the '],['بال','bil-','in the '],['لل','lil-','for the '],['هال','hal-','this '],['ال','il-','the '],['و','w-','and '],['ب','b-','with ']];
function look(w){
  const g=base(w);if(g)return g;
  for(const[p,tr,en]of PRE){
    if(!w.startsWith(p)||w.length<p.length+2)continue;
    const r=w.slice(p.length),b=base(r)||(p.endsWith('ال')?null:base('ال'+r));
    if(b)return{tr:joinTr(tr,b.tr),en:/^the /i.test(b.en)&&/the $/.test(en)?en.replace(/the $/,'')+b.en:en+b.en};
  }
  return null;
}
/* a line of Arabic as tappable words; whole: false keeps a phrase that is the whole line from being one button
   (so a sentence to translate is not translated in one tap) */
function hintAr(text,whole=true){
  const parts=text.split(/(\s+)/),words=[];
  parts.forEach((p,i)=>{if(!/\s/.test(p)&&p)words.push({i,c:clean(p)})});
  if(!whole&&words.length<2)return text;
  const out=parts.slice();let j=0;
  while(j<words.length){
    let n=Math.min(5,words.length-j),g=null;
    for(;n>1;n--){if(!whole&&n===words.length)continue;const k=words.slice(j,j+n).map(w=>w.c).join(' ');if(index().has(k)){g=index().get(k);break}}
    if(!g){n=1;g=words[j].c?look(words[j].c):null}
    const a=words[j].i,b=words[j+n-1].i,txt=parts.slice(a,b+1).join(''),key=words.slice(j,j+n).map(w=>w.c).join(' ');
    if(!key){j+=n;continue}
    out[a]=`<button type="button" class="hw${g?'':' nog'}" data-hw="${key}"${g?` data-tr="${esc(g.tr)}" data-en="${esc(g.en)}"`:''}>${txt}</button>`;
    for(let x=a+1;x<=b;x++)out[x]='';
    j+=n;
  }
  return out.join('');
}
const esc=s=>String(s||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
/* the letters of a word, by name */
const EXTRA={'أ':'alif with hamza','إ':'alif with hamza','آ':'alif madda','ة':'taa marbooṭa (an “a” ending)','ى':'alif maqṣoora (an “a” ending)','ء':'hamza (a catch in the voice)','ؤ':'waaw with hamza','ئ':'yaa with hamza','چ':'chaa (the Gulf “ch”)','گ':'gaaf (a hard “g”)','ڤ':'vaa'};
const letters=w=>[...w.replace(/\s/g,'')].filter(c=>LBY[c]||EXTRA[c]).map(c=>`<span class="hl"><b lang="ar">${c}</b><small>${LBY[c]?LBY[c].nm:EXTRA[c]}</small></span>`).join('');

let BUB=null,FROM=null;
function close(){if(BUB){BUB.remove();BUB=null}if(FROM){FROM.classList.remove('on');FROM=null}}
function open(b){
  close();FROM=b;b.classList.add('on');
  const d=b.dataset,lt=letters(d.hw);
  BUB=document.createElement('div');BUB.className='hbub';BUB.setAttribute('role','dialog');BUB.setAttribute('aria-label','Word meaning');
  BUB.innerHTML=(d.en?`<p class="hm">${esc(d.en)}</p><p class="ht">${esc(d.tr)}</p>`:`<p class="ht">No meaning saved for this word yet</p>`)+(lt?`<div class="hls" dir="rtl">${lt}</div>`:'');
  document.body.appendChild(BUB);
  const r=b.getBoundingClientRect(),w=BUB.offsetWidth,h=BUB.offsetHeight,vw=innerWidth;
  const left=Math.max(8,Math.min(vw-w-8,r.left+r.width/2-w/2)),above=r.top-h-10>8;
  BUB.style.left=left+'px';BUB.style.top=(above?r.top-h-10:r.bottom+10)+'px';
  BUB.style.setProperty('--ax',(r.left+r.width/2-left)+'px');BUB.classList.add(above?'up':'down');
}
if(typeof document!=='undefined'){
  document.addEventListener('click',e=>{const b=e.target.closest('.hw');if(b){if(b===FROM)close();else open(b);return}if(!e.target.closest('.hbub'))close()},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&BUB){e.stopPropagation();close()}},true);
  document.addEventListener('scroll',close,true);addEventListener('resize',close);
  document.addEventListener('hala:question',close);
}

export {hintAr,look};
