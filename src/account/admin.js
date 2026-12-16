/* What only the admin (admin in src/config.js) can read: everyone's saved progress and "Soon" votes,
   for the totals on their profile, and the problem reports learners send from lessons.
   firestore.rules allows these reads for the admin's user id only. */
import {db} from './firebase.js';
import CFG from '../config.js';
import {withDial} from '../core/merge.js';

/* everyone's progress, votes, home screen asks and where learners came from, leaving out the admin's own (src/core/stats.js turns them into totals) */
async function adminData(){
  const[p,w,a,j,dd,vv]=await Promise.all([db.collection('progress').get(),db.collection('wants').get(),db.collection('asks').get(),db.collection('joined').get().catch(()=>[]),db.collection('dialects').get().catch(()=>[]),db.collection('visits').get().catch(()=>[])]);   /* the joined dates are extra: if they can't be read, the rest still shows */
  const states=[],votes=[],asks=[],made=[],visits=[],signups=[];
  const dia=new Map();dd.forEach(d=>dia.set(d.id,d.data()));   /* each learner's dialect copy (see session.js), added to their progress */
  p.forEach(d=>{const x=d.data();if(d.id!==CFG.admin&&x&&x.state)states.push(withDial(x.state,dia.get(d.id)))});
  w.forEach(d=>{if(d.id!==CFG.admin)votes.push(d.data().lv||[])});
  a.forEach(d=>{if(d.id!==CFG.admin)asks.push(d.data())});
  j.forEach(d=>{if(d.id!==CFG.admin&&+d.data().made)made.push(+d.data().made);if(d.id!==CFG.admin&&d.data().src)signups.push(String(d.data().src))});
  vv.forEach(d=>{const x=d.data();if(x&&x.src)visits.push(String(x.src))});   /* visits from tagged links, like the QR cards (sources.js) */
  return{states,votes,asks,made,visits,signups};
}
/* the newest problem reports; done() deletes one once it has been dealt with */
async function adminReports(n=50){
  const q=await db.collection('reports').orderBy('at','desc').limit(n).get(),out=[];
  q.forEach(d=>{const x=d.data();out.push({id:d.id,kind:x.kind||'',note:x.note||'',lesson:x.lesson||'',question:x.question||'',answer:x.answer||'',picked:x.picked||'',signedIn:!!x.uid,uid:x.uid||'',at:x.at&&x.at.toDate?x.at.toDate():null})});
  return out;
}
const reportDone=id=>db.collection('reports').doc(id).delete();

export {adminData,adminReports,reportDone};
