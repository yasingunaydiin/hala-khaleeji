/* Changing your password or email, and deleting your account, from the Account section.
   Password and email changes are only for email-and-password accounts: a Google account's email and
   password belong to Google. Each asks you to confirm who you are first (your password, or Google),
   because Firebase only allows these changes right after signing in. */
import {errText} from '../account/authView.js';
import {auth,firebase} from '../account/firebase.js';
import {ME,deleteAccount} from '../account/session.js';
import {track} from '../core/analytics.js';
import {$} from '../core/dom.js';
import {openSheet,sheet} from './sheet.js';

const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const ERR={
  'auth/invalid-credential':'That isn’t your current password.',
  'auth/wrong-password':'That isn’t your current password.',
  'auth/invalid-login-credentials':'That isn’t your current password.',
  'auth/email-already-in-use':'That email already has a Hala account.',
  'auth/user-mismatch':'That’s a different Google account. Choose the one you use for Hala.',
  'auth/requires-recent-login':'For your safety, sign out and sign in again, then try once more.'};
const why=e=>ERR[e&&e.code]||errText(e);
const msg=(t,k)=>{const m=$('#ae-msg');if(m){m.textContent=t;m.className='amsg'+(k?' '+k:'')}};
const reauth=cur=>ME.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(ME.email,cur));

const field=(id,label,type,ac,more='')=>`<label class="fld">${label}<input id="${id}" type="${type}" autocomplete="${ac}" required${more}></label>`;
/* the hidden email lets password managers save the new password under the right account */
const user=()=>`<input type="email" autocomplete="username" value="${esc(ME.email||'')}" hidden readonly>`;
const foot=label=>`<p class="amsg" id="ae-msg" role="status"></p>
  <div class="row"><button class="btn ghost" type="button" data-close>Cancel</button><button class="btn" type="submit">${label}</button></div>
  <p class="aeforgot"><button type="button" class="lnk" data-aereset>Forgot your current password?</button></p>`;

function pwSheet(){
  openSheet(`<form id="ae-pw" class="aed"><h3>Change your password</h3><p class="meta">Use at least 8 characters.</p>${user()}
    ${field('ae-cur','Current password','password','current-password')}${field('ae-new','New password','password','new-password',' minlength="8"')}${foot('Change password')}</form>`);
  $('#ae-cur').focus();
}
function mailSheet(){
  openSheet(`<form id="ae-mail" class="aed"><h3>Change your email</h3><p class="meta">You sign in with ${esc(ME.email||'')} now. We’ll send a link to the new address to check it’s yours.</p>
    ${field('ae-to','New email','email','email')}${field('ae-cur','Current password','password','current-password')}${foot('Send link')}</form>`);
  $('#ae-to').focus();
}
const done=(title,text)=>openSheet(`<div class="aed"><h3>${title}</h3><p class="meta">${text}</p><div class="row"><button class="btn" type="button" data-close>Done</button></div></div>`);

/* delete account: password accounts type their password, Google accounts confirm with Google */
const hasPw=()=>(ME.providerData||[]).some(p=>p.providerId==='password');
function deleteSheet(){
  const pw=hasPw();
  openSheet(`<form id="ae-del" class="aed"><h3>Delete your account?</h3>
    <p class="meta">This deletes your account and everything in it: your progress and rug, XP, streak and weaving circle. Friends will no longer see you. <b>This can’t be undone.</b></p>
    <p class="meta">Problem reports you sent from lessons are kept, so we can still fix the course.</p>
    ${pw?user()+field('ae-cur','Type your password to confirm','password','current-password'):`<p class="meta">To confirm it’s you, sign in with Google once more.</p>`}
    <p class="amsg" id="ae-msg" role="status"></p>
    <div class="row"><button class="btn ghost" type="button" data-close>Keep my account</button><button class="btn" type="submit">${pw?'Delete my account':'Confirm with Google and delete'}</button></div></form>`);
  const c=$('#ae-cur');if(c)c.focus();
}
sheet.addEventListener('submit',async e=>{
  if(e.target.id!=='ae-del')return;e.preventDefault();
  const btn=e.target.querySelector('[type=submit]'),pw=hasPw(),cur=pw?$('#ae-cur').value:'';
  if(pw&&!cur){msg('Type your password to confirm.','err');$('#ae-cur').focus();return}
  btn.disabled=true;msg('');
  try{
    if(pw)await reauth(cur);else await ME.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider());
    msg('Deleting your account…');
    await deleteAccount();
    track('account_deleted',{});
    location.hash='#';
    openSheet(`<div class="aed"><h3>Your account is deleted</h3><p class="meta">Everything is gone. Thanks for weaving with Hala. You’re always welcome back.</p><div class="row"><button class="btn" type="button" data-close>Close</button></div></div>`);
  }catch(err){btn.disabled=false;msg(why(err),'err')}
});

sheet.addEventListener('submit',async e=>{
  const f=e.target;if(f.id!=='ae-pw'&&f.id!=='ae-mail')return;e.preventDefault();
  const cur=$('#ae-cur').value,btn=f.querySelector('[type=submit]');
  let np='',to='';
  if(f.id==='ae-pw'){np=$('#ae-new').value;
    if(np.length<8){msg('Your new password needs at least 8 characters.','err');$('#ae-new').focus();return}
    if(np===cur){msg('Choose a password different from your current one.','err');$('#ae-new').focus();return}}
  else{to=$('#ae-to').value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)){msg('Enter a valid email address.','err');$('#ae-to').focus();return}
    if(to.toLowerCase()===(ME.email||'').toLowerCase()){msg('That’s already your email.','err');$('#ae-to').focus();return}}
  if(!cur){msg('Enter your current password.','err');$('#ae-cur').focus();return}
  btn.disabled=true;msg('');
  try{
    await reauth(cur);
    if(np){await ME.updatePassword(np);track('password_changed',{});
      done('Password changed','Use your new password next time you sign in.')}
    else{await ME.verifyBeforeUpdateEmail(to);track('email_change_sent',{});
      done('Check your inbox',`We sent a link to <b>${esc(to)}</b>. Your email changes when you click it, and then you sign in with the new address. Until then, keep using ${esc(ME.email)}.`)}
  }catch(err){btn.disabled=false;msg(why(err),'err')}
});
sheet.addEventListener('click',async e=>{
  if(!e.target.closest('[data-aereset]'))return;
  try{await auth.sendPasswordResetEmail(ME.email);msg(`We sent a link to ${ME.email} to choose a new password.`,'ok')}
  catch(err){msg(why(err),'err')}
});

export {deleteSheet,mailSheet,pwSheet};
