/* Connects to Firebase (accounts, database, analytics) when src/config.js is filled in. */
import {setGA} from '../core/analytics.js';
import {onWithdraw,whenConsent} from '../core/consent.js';

import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import 'firebase/compat/analytics';
import CFG from '../config.js';
let auth=null,db=null;
try{const fc=CFG.firebase;if(fc&&fc.apiKey&&fc.projectId){firebase.initializeApp(fc);auth=firebase.auth();db=firebase.firestore()}}catch(e){auth=db=null}
/* analytics sets cookies, so it starts only once the learner accepts them (see consent.js) */
const hasGA=!!(auth&&CFG.firebase&&CFG.firebase.measurementId);
let ga=null;
if(hasGA){
  whenConsent(()=>firebase.analytics.isSupported().then(ok=>{if(!ok)return;ga=firebase.analytics();ga.setAnalyticsCollectionEnabled(true);setGA(ga)}).catch(()=>{}));
  onWithdraw(()=>{setGA(null);try{if(ga)ga.setAnalyticsCollectionEnabled(false)}catch(e){}});
}

export {auth,db,firebase,hasGA};
