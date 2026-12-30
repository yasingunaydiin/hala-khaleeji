/* Adding Hala to the home screen (a web app, not a store app). Android and desktop Chrome/Edge offer an install prompt we can
   open from a button; iPhone and iPad have none, so we show how: Share, then Add to Home Screen.
   The service worker (src/pwa/sw.js) is only registered in the built site. */
import {noteAsk} from '../account/asks.js';
import {track} from '../core/analytics.js';

const LATER='hala-install-later';
/* The Android test: before Hala can go public on Google Play, at least 12 testers have to be in its closed test for
   14 days. On Android phones the Learn page asks learners to join: first the testers' Google Group (TESTERS), then the
   test itself on Google Play (OPTIN), which gives the install link. Empty TESTERS hides the card. "Not now" hides it for
   14 days, "Get the app" for good on this device. Learners who tapped the old "Join the test" (hala-test-joined) only
   joined the group, so they see the card again for the second step. */
const TESTERS='https://groups.google.com/g/hala-android-testers';
const OPTIN='https://play.google.com/apps/testing/com.learnkhaleeji.hala';
const TLATER='hala-test-later',TJOINED='hala-test-optin';
const android=/android/i.test(navigator.userAgent);
/* dev server only: ?android shows the card on any device, to see how it looks */
const PREVIEW=import.meta.env.DEV&&/[?&]android\b/.test(location.search);
let PROMPT=null;
const iOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const canPrompt=()=>!!PROMPT;
/* what this device can do: 'app' (already installed), 'prompt', 'ios', or '' */
const how=()=>standalone()?'app':PROMPT?'prompt':iOS?'ios':'';
const later=()=>{try{const t=+localStorage.getItem(LATER)||0;return Date.now()-t<14*864e5}catch(e){return false}};
const changed=()=>document.dispatchEvent(new CustomEvent('hala:install'));

const SHARE='<svg class="ishare" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Share"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
const PHONE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg>';
const iosSteps=()=>`Tap ${SHARE} <b>Share</b> in Safari, then <b>Add to Home Screen</b>.`;

/* the "Help test the Android app" card on the Learn page */
function testCard(){
  if(PREVIEW)return testHtml();
  try{if(!TESTERS||!android||localStorage.getItem(TJOINED)||Date.now()-(+localStorage.getItem(TLATER)||0)<14*864e5)return''}catch(e){return''}
  return testHtml();
}
function testHtml(){
  return`<div class="loose inst test"><span class="lic">${PHONE}</span><span><b>Test Hala on Google Play</b><small>The Android app is ready to test. <b>1.</b> Join the testers’ group. <b>2.</b> Tap <b>Get the app</b> and then <b>Become a tester</b>. Use the same Google account for both, and keep the app for two weeks; your progress comes with you.</small></span>
    <span class="ibtn"><a class="btn ghost" href="${TESTERS}" target="_blank" rel="noopener" data-testgroup>1. Join group</a><a class="btn" href="${OPTIN}" target="_blank" rel="noopener" data-testjoin>2. Get the app</a><button class="btn ghost" type="button" data-testlater>Not now</button></span></div>`;
}
/* the card on the Learn page, until the learner installs or says "Not now"; on Android, the test card comes first */
function installCard(){
  const t=testCard();if(t)return t;
  const h=how();if(!h||h==='app'||later())return'';
  return`<div class="loose inst"><span class="lic">${PHONE}</span><span><b>Add Hala to your home screen</b><small>${h==='ios'?iosSteps():'Open Hala with one tap, and every lesson and recording works offline.'}</small></span>
    <span class="ibtn">${h==='prompt'?'<button class="btn" type="button" data-install>Add</button>':''}<button class="btn ghost" type="button" data-later>Not now</button></span></div>`;
}
/* the row on the profile: install, or how much is saved for offline use */
function installRow(){
  const h=how();
  const act=h==='prompt'?'<button class="btn ghost" type="button" data-install>Add</button>':'';
  const v=h==='app'?'On your home screen':h==='ios'?iosSteps():h==='prompt'?'Open Hala with one tap from your home screen':'Open Hala in Chrome, Edge or Safari to add it to your home screen';
  return`<div class="prow"><span class="k">Home screen</span><span class="v">${v}<small class="offl" id="p-offl"></small></span>${act}</div>`;
}
/* the row under it on the profile: would they like a phone app from the App Store or Google Play?
   The buttons wait until their earlier answer has loaded; once they have asked, the row is gone (appState in profile.js). */
function appRow(){
  return`<div class="prow papp" hidden><span class="k">Phone app</span><span class="v">Would you like Hala as an app from the App Store or Google Play?<small class="pnote" id="p-appmsg" role="status"></small></span>
    <span class="appb">${[['ios','iPhone'],['android','Android']].map(([k,n])=>`<button class="btn ghost" type="button" data-app="${k}" disabled>${n}</button>`).join('')}</span></div>`;
}
/* fill in "Works offline" once the service worker answers */
function offlineStatus(){
  const el=document.getElementById('p-offl');
  if(!el||!navigator.serviceWorker||!navigator.serviceWorker.controller)return;
  const ch=new MessageChannel();
  ch.port1.onmessage=e=>{const{audio,total,shell}=e.data||{};const t=document.getElementById('p-offl');if(!t)return;
    t.textContent=shell&&audio>=total?'Works offline: every lesson and recording is saved':shell?`Saving recordings for offline use: ${audio} of ${total}`:''};
  navigator.serviceWorker.controller.postMessage({q:'status'},[ch.port2]);
}

addEventListener('beforeinstallprompt',e=>{e.preventDefault();PROMPT=e;changed()});
addEventListener('appinstalled',()=>{PROMPT=null;track('app_installed',{});noteAsk({add:'accepted'});changed()});
document.addEventListener('click',async e=>{
  if(e.target.closest('[data-install]')&&PROMPT){
    const p=PROMPT;PROMPT=null;p.prompt();noteAsk({add:'clicked'});
    try{const r=await p.userChoice;track('install_prompt',{outcome:r.outcome});if(r.outcome==='accepted'||r.outcome==='dismissed')noteAsk({add:r.outcome})}catch(x){}
    changed();return}
  if(e.target.closest('[data-testgroup]')){track('android_test_group',{});return}
  if(e.target.closest('[data-testjoin]')){try{localStorage.setItem(TJOINED,'1')}catch(x){}track('android_test_join',{});setTimeout(changed,500);return}
  if(e.target.closest('[data-testlater]')){try{localStorage.setItem(TLATER,String(Date.now()))}catch(x){}track('android_test_later',{});changed();return}
  if(e.target.closest('[data-later]')){try{localStorage.setItem(LATER,String(Date.now()))}catch(x){}track('install_later',{ios:iOS});changed()}
});

function startPWA(){
  if(!import.meta.env.PROD||!('serviceWorker' in navigator))return;
  addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
}

export {appRow,canPrompt,installCard,installRow,offlineStatus,startPWA};
