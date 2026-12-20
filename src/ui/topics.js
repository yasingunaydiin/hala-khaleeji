/* The Topics tab: the topic pages, grouped, for learners to open and study: every word of a topic with its recording.
   Each card is a plain link to the page (/gulf-arabic-food/); the page itself has a way back here. */
import {$} from '../core/dom.js';
import {LET} from '../data/letters.js';
import {TOPICS} from '../data/topics.js';
import {UNITS} from '../data/units.js';
import {pat} from './patterns.js';

const BY=Object.fromEntries(UNITS.map(u=>[u.key,u]));
const count=u=>u.shared&&!u.st.some(s=>s.items)?`${LET.length} letters`:`${u.st.reduce((a,s)=>a+(s.items||[]).length,0)} words`;
const card=([slug,key])=>{const u=BY[key];if(!u)return'';
  return `<a class="tpc" href="/${slug}/" style="--c:${u.c}"><span class="tpc-p" style="--pat:${pat(u.st[0])}"></span><span class="tpc-t"><b>${u.t}</b><small>${count(u)} · ${u.lv}</small></span><span class="tpc-ar" lang="ar" dir="rtl">${u.ar}</span></a>`};
function renderTopics(){
  $('#v-topics').innerHTML=`<h1 class="lead">Topics</h1><p class="sub">Every word of a topic on one page, with a recording of each and how the other Gulf countries say it. Open one to read and listen.</p>
  ${TOPICS.map(t=>`<section class="tpg"><h2 class="wh">${t.g}</h2><div class="tpl">${t.ts.map(card).join('')}</div></section>`).join('')}`;
}

export {renderTopics};
