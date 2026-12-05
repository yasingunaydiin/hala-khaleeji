/* "Report a problem" from inside a lesson; saved to Firestore. */
import {db,firebase} from '../account/firebase.js';
import {ME} from '../account/session.js';
import {track} from '../core/analytics.js';
import {$} from '../core/dom.js';
import {L} from './runtime.js';
import {closeSheet,openSheet,sheet} from '../ui/sheet.js';
import {RK} from '../data/reports.js';

/* One report per question: once sent, the button says "Reported ✓" on that question, in any lesson it comes up in,
   for two weeks. Kept in this browser: {key: time sent}, key = the band and the question (without its number). */
const SENT='hala-reported',KEEP=14*864e5;
const qText=q=>`${q.y||''}: ${q.p||(q.it&&q.it.ar)||''} ${q.big||q.lis||''}`.trim();
const qKey=()=>{const q=L&&L.qs[L.n];return q?L.st.id+'|'+qText(q):''};
const sent=()=>{let m={};try{m=JSON.parse(localStorage.getItem(SENT))||{}}catch(e){}for(const k in m)if(Date.now()-m[k]>KEEP)delete m[k];return m};
const FLAG=$('#rep').innerHTML;
function repBtn(){
  const b=$('#rep'),k=qKey(),done=!!(k&&sent()[k]);
  b.disabled=done;b.classList.toggle('sent',done);
  b.innerHTML=done?'Reported ✓':FLAG;
  b.setAttribute('aria-label',done?'Problem reported':'Report a problem');b.title=done?'You reported this question. Thanks!':'Report a problem';
}
document.addEventListener('hala:question',repBtn);

/* report a problem with the current question */
$('#rep').addEventListener('click',()=>{
  if(!L||$('#rep').disabled)return;
  openSheet(`<form class="rep" id="rep-form"><h3>Report a problem</h3><p class="meta">Tell us what went wrong with this question. Your lesson stays where it is.</p>
  ${RK.map(([k,t],i)=>`<label class="ro"><input type="radio" name="kind" value="${k}"${i?'':' checked'}>${t}</label>`).join('')}
  <label for="rep-note" class="meta" style="display:block;margin:12px 0 0">Details (optional)</label><textarea id="rep-note" maxlength="1000"></textarea>
  <p class="pmsg" id="rep-msg" role="status"></p>
  <div class="row" style="margin-top:12px"><button class="btn ghost" type="button" data-close>Cancel</button><button class="btn" type="submit">Send report</button></div></form>`);
});
sheet.addEventListener('submit',async e=>{
  if(e.target.id!=='rep-form')return;e.preventDefault();
  const f=e.target,m=$('#rep-msg'),b=f.querySelector('[type=submit]'),q=L&&L.qs[L.n]||{};
  const cut=(v,n)=>String(v==null?'':v).slice(0,n);
  const pk=L&&L.sel!=null&&q.opts&&q.opts[L.sel]?(q.opts[L.sel].a||q.opts[L.sel].k):(L&&L.built&&L.built.length?L.built.join(' '):'');
  const d={uid:ME?ME.uid:'',kind:cut(f.kind.value,40),note:cut($('#rep-note').value.trim(),1000),
    lesson:cut(L?L.st.n+' ('+L.st.id+')':'',200),question:cut(`#${L?L.n+1:0} ${qText(q)}`,500),
    answer:cut(q.show||q.ans||'',300),picked:cut(pk,300),page:cut(navigator.userAgent,300)};
  track('report_problem',{kind:d.kind,stage_id:L?L.st.id:'',question:L?L.n+1:0});
  if(!db){m.className='pmsg';m.textContent='Thanks. Reports are only sent when accounts are set up.';return}
  b.disabled=true;m.className='pmsg';m.textContent='Sending…';
  try{await db.collection('reports').add(Object.assign(d,{at:firebase.firestore.FieldValue.serverTimestamp()}));
    const k=qKey(),all=sent();if(k){all[k]=Date.now();try{localStorage.setItem(SENT,JSON.stringify(all))}catch(x){}}repBtn();
    m.textContent='Thanks, your report was sent.';setTimeout(closeSheet,1200)}
  catch(err){b.disabled=false;m.className='pmsg err';m.textContent='Could not send the report. Check your connection and try again.'}
});

