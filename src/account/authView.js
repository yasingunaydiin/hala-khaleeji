/* The sign-in / create account page and the account button. */
import {auth,firebase} from './firebase.js';
import {ME,myName,syncState} from './session.js';
import {track} from '../core/analytics.js';
import {$} from '../core/dom.js';
import {isDone} from '../core/progress.js';
import {S} from '../core/store.js';
import {FLAT} from '../data/units.js';
import {avatarInto} from '../ui/profile.js';
import {render} from '../ui/router.js';
import {closeSheet,openSheet,sheet} from '../ui/sheet.js';

let mode='in';
function renderAcct(){
  const el=$('#acct');el.textContent='';
  if(!auth)return;
  const b=document.createElement('button');b.type='button';b.id='acct-btn';
  if(ME){b.className='abtn';const av=document.createElement('span');av.className='av';avatarInto(av);const nm=document.createElement('span');nm.className='anm';nm.textContent=myName().split(' ')[0];b.append(av,nm);b.setAttribute('aria-label','Account: '+myName())}
  else{b.className='abtn plain';b.textContent='Sign in'}
  el.append(b);
  const rs=$('#v-letters .reset');if(rs)rs.hidden=!!ME;
  const sn=$('#savenote');if(sn)sn.textContent=ME?'Progress is saved to your account and syncs across devices.':'Progress is saved in this browser only. Sign in to keep it everywhere.';
}
function acctSheet(){
  if(!ME){setMode('in');location.hash='#signin';render();return}
  openSheet(`<div class="who"><span class="av" id="sh-av"></span><div><b id="sh-name"></b><small id="sh-mail"></small></div></div><p class="meta" id="sh-sync"></p><div class="row"><button class="btn ghost" data-close>Close</button><button class="btn" id="signout" type="button">Sign out</button></div>`);
  $('#sh-av').textContent=myName().charAt(0).toUpperCase();$('#sh-name').textContent=myName();$('#sh-mail').textContent=ME.email||'';
  $('#sh-sync').textContent=syncState==='error'?'Could not reach the server. Your progress is kept on this device and will sync on your next lesson.':`${S.xp} XP and ${FLAT.filter(isDone).length} bands saved to your account.`;
}
function setMode(m){
  mode=m;
  /* keep the address in step with the tab, so #signup and #signin can be linked to */
  if((m==='up'||m==='in')&&/^#sign(in|up)$/.test(location.hash))history.replaceState(null,'',m==='up'?'#signup':'#signin');
  const up=m==='up',fg=m==='forgot';
  $('#a-title').textContent=up?'Create your account':fg?'Reset your password':'Welcome back';
  $('#a-sub').textContent=up?'Save your rug, XP and streak, and pick up on any device.':fg?'We will email you a link to set a new password.':'Sign in to keep your rug, XP and streak on every device.';
  $('#a-seg').hidden=fg;
  $('#a-seg').querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',String(x.dataset.mode===m)));
  $('#f-name').hidden=!up;$('#f-email').hidden=false;$('#f-pass').hidden=fg;
  $('#a-pass').required=!fg;
  $('#a-pass').autocomplete=up?'new-password':'current-password';
  $('#a-go').textContent=up?'Create account':fg?'Send reset link':'Sign in';
  $('#a-forgot').hidden=m!=='in';
  $('#a-or').hidden=$('#a-google').hidden=fg;
  $('#a-guest').hidden=!fg;
  msg('');
}
function msg(t,k){const m=$('#amsg');m.textContent=t;m.className='amsg'+(k?' '+k:'')}
const ERR={
  'auth/invalid-credential':'That email and password don’t match. Try again or reset your password.',
  'auth/wrong-password':'That email and password don’t match. Try again or reset your password.',
  'auth/user-not-found':'That email and password don’t match. Try again or reset your password.',
  'auth/invalid-login-credentials':'That email and password don’t match. Try again or reset your password.',
  'auth/email-already-in-use':'That email already has an account. Sign in instead.',
  'auth/invalid-email':'Enter a valid email address.',
  'auth/weak-password':'Choose a longer password.',
  'auth/too-many-requests':'Too many tries. Wait a minute, then try again.',
  'auth/network-request-failed':'Could not reach the sign-in server. Check your connection.',
  'auth/popup-closed-by-user':'Google sign-in was closed before it finished.',
  'auth/cancelled-popup-request':'Google sign-in was closed before it finished.',
  'auth/operation-not-allowed':'This sign-in method isn’t switched on yet (see README step 1).',
  'auth/unauthorized-domain':'This web address isn’t on Firebase’s list of authorized domains (see README).'
};
const errText=e=>ERR[e&&e.code]||'Something went wrong. Try again.';
$('#a-seg').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b)setMode(b.dataset.mode)});
$('#a-forgot').addEventListener('click',()=>setMode('forgot'));
$('#a-guest').addEventListener('click',()=>setMode('in'));
$('#a-google').addEventListener('click',async()=>{
  if(!auth)return;msg('Opening Google…');
  const gp=new firebase.auth.GoogleAuthProvider();
  try{const r=await auth.signInWithPopup(gp);track(r&&r.additionalUserInfo&&r.additionalUserInfo.isNewUser?'sign_up':'login',{method:'google'})}
  catch(e){
    if(e&&(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment')){try{await auth.signInWithRedirect(gp)}catch(e2){msg(errText(e2),'err')}}
    else msg(errText(e),'err');
  }
});
$('#aform').addEventListener('submit',async e=>{
  e.preventDefault();if(!auth)return;
  const email=$('#a-email').value.trim(),pw=$('#a-pass').value,name=$('#a-name').value.trim(),goBtn=$('#a-go');
  if(!/^\S+@\S+\.\S+$/.test(email)){msg('Enter a valid email address.','err');$('#a-email').focus();return}
  if(mode!=='forgot'&&pw.length<8){msg('Passwords need at least 8 characters.','err');$('#a-pass').focus();return}
  goBtn.disabled=true;msg(mode==='up'?'Creating your account…':mode==='forgot'?'Sending…':'Signing in…');
  try{
    if(mode==='in'){await auth.signInWithEmailAndPassword(email,pw);track('login',{method:'email'})}
    else if(mode==='up'){
      const cred=await auth.createUserWithEmailAndPassword(email,pw);track('sign_up',{method:'email'});
      if(name){await cred.user.updateProfile({displayName:name});renderAcct()}
      cred.user.sendEmailVerification().catch(()=>{});
    }
    else if(mode==='forgot'){
      try{await auth.sendPasswordResetEmail(email)}catch(err){if(!err||err.code!=='auth/user-not-found')throw err}
      msg('If that email has an account, a reset link is on its way. After you set a new password, sign in here.','ok');
    }
  }catch(err){msg(errText(err),'err')}
  goBtn.disabled=false;
});
$('#acct').addEventListener('click',e=>{if(!e.target.closest('#acct-btn'))return;if(ME){location.hash='#profile'}else acctSheet()});
sheet.addEventListener('click',async e=>{
  if(!e.target.closest('#signout'))return;
  closeSheet();try{await auth.signOut()}catch(err){}
});

const getMode=()=>mode;

export {errText,getMode,msg,renderAcct,setMode};
