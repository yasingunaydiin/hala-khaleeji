/* Connects to Firebase (accounts, database, analytics) when src/config.js is filled in. */
import {setGA} from '../core/analytics.js';

import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import 'firebase/compat/analytics';
import CFG from '../config.js';
let auth=null,db=null;
try{const fc=CFG.firebase;if(fc&&fc.apiKey&&fc.projectId){firebase.initializeApp(fc);auth=firebase.auth();db=firebase.firestore()}}catch(e){auth=db=null}
try{const fc=CFG.firebase;if(auth&&fc.measurementId)firebase.analytics.isSupported().then(ok=>{if(ok)setGA(firebase.analytics())}).catch(()=>{})}catch(e){}

export {auth,db,firebase};
