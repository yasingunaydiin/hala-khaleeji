/* What only the admin (admin in src/config.js) can read: everyone's saved progress and "Soon" votes,
   for the totals on their profile, and the problem reports learners send from lessons.
   firestore.rules allows these reads for the admin's user id only. */
import {db} from './firebase.js';
import CFG from '../config.js';

/* everyone's progress and votes, leaving out the admin's own (src/core/stats.js turns them into totals) */
async function adminData(){
  const[p,w]=await Promise.all([db.collection('progress').get(),db.collection('wants').get()]);
  const states=[],votes=[];
  p.forEach(d=>{const x=d.data();if(d.id!==CFG.admin&&x&&x.state)states.push(x.state)});
  w.forEach(d=>{if(d.id!==CFG.admin)votes.push(d.data().lv||[])});
  return{states,votes};
}
/* the newest problem reports; done() deletes one once it has been dealt with */
async function adminReports(n=50){
  const q=await db.collection('reports').orderBy('at','desc').limit(n).get(),out=[];
  q.forEach(d=>{const x=d.data();out.push({id:d.id,kind:x.kind||'',note:x.note||'',lesson:x.lesson||'',question:x.question||'',answer:x.answer||'',picked:x.picked||'',signedIn:!!x.uid,at:x.at&&x.at.toDate?x.at.toDate():null})});
  return out;
}
const reportDone=id=>db.collection('reports').doc(id).delete();

export {adminData,adminReports,reportDone};
