/* "Fixed, thank you" notes for learners who reported a problem: fixed/{uid}/notes/{reportId} = {lesson, at}.
   The admin writes one when they tap Done on a signed-in learner's report (src/ui/profile.js); only that learner
   can read their notes, and they are deleted once the learner closes the card (src/ui/thanks.js). See firestore.rules. */
import {db,firebase} from './firebase.js';

const notes=uid=>db.collection('fixed').doc(uid).collection('notes');
const noteFixed=(uid,id,lesson)=>notes(uid).doc(id).set({lesson:String(lesson||'').slice(0,200),at:firebase.firestore.FieldValue.serverTimestamp()});
/* [{id, lesson}] */
const myFixed=uid=>db?notes(uid).get().then(q=>{const out=[];q.forEach(d=>out.push({id:d.id,lesson:d.data().lesson||''}));return out}):Promise.resolve([]);
const clearFixed=(uid,ids)=>Promise.all(ids.map(id=>notes(uid).doc(id).delete()));
const forgetFixed=uid=>myFixed(uid).then(n=>clearFixed(uid,n.map(x=>x.id)));

export {clearFixed,forgetFixed,myFixed,noteFixed};
