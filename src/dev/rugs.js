/* The rug gallery (rugs.html, dev server only): every motif, and every unit's rug fully woven. */
import {MOT} from '../data/art.js';
import {UNITS} from '../data/units.js';
import {pat} from '../ui/patterns.js';

const NAMES=['Diamond','Triangles','Zigzag','Checks','Palm tree','Teeth','Eyes','Stripes','Chevrons','Star','Comb','Hourglass'];
const svg=s=>`url('data:image/svg+xml,${encodeURIComponent(s)}')`;
const COLS=['#b3261e','#0f6f78','#a8690a'];
document.getElementById('mots').innerHTML=MOT.map((m,i)=>COLS.map(c=>`<div class="mot"><i style="background-image:${svg(m(c))}"></i><small>${i+1} · ${NAMES[i]||''}</small></div>`).join('')).join('');
document.getElementById('rugs').innerHTML=UNITS.map((u,ui)=>`<div class="unit"><h3>${u.t} <small>· ${u.lv} · unit ${ui+1}</small></h3>
  <div class="rug"><div class="edge"></div>${u.st.map(s=>`<div class="band" style="background-image:${pat(s)}"><span>${s.n}</span></div>`).join('')}<div class="edge"></div><div class="fringe"></div></div></div>`).join('');
document.getElementById('names').addEventListener('change',e=>{document.querySelectorAll('.band span').forEach(x=>{x.hidden=!e.target.checked})});
