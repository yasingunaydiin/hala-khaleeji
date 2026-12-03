/* The cookie banner, shown once to visitors when analytics is set up, and the
   cookie choice on the profile and homepage footer for changing your mind. */
import {hasGA} from '../account/firebase.js';
import {consent,setConsent} from '../core/consent.js';
import {$} from '../core/dom.js';

const TEXT='Hala uses Google Analytics cookies to count visits and see which lessons people find hard. They are only set if you accept. Signing in and saving your progress always work, whatever you choose.';

function showBanner(){
  if(!hasGA||consent())return;
  let b=$('#cookies');if(b){b.hidden=false;return}
  b=document.createElement('div');b.id='cookies';b.className='cookies';b.setAttribute('role','region');b.setAttribute('aria-label','Cookies');
  b.innerHTML=`<p><b>Cookies</b>${TEXT}</p><div class="ckb"><button class="btn ghost" type="button" data-consent="no">Decline</button><button class="btn" type="button" data-consent="yes">Accept</button></div>`;
  document.body.append(b);
}
/* for the profile: the current choice with a button to change it */
function cookieRow(){
  if(!hasGA)return'';
  const on=consent()==='yes';
  return`<div class="prow"><span class="k">Cookies</span><span class="v">${on?'Analytics cookies allowed':'No analytics cookies'}</span><button class="btn ghost" type="button" data-consent="${on?'no':'yes'}">${on?'Turn off':'Allow'}</button></div>`;
}
/* for the homepage footer */
const cookieLink=()=>hasGA?' · <button type="button" class="lnk" data-cookies>Cookie settings</button>':'';

document.addEventListener('click',e=>{
  const c=e.target.closest('[data-consent]');
  if(c){setConsent(c.dataset.consent);const b=$('#cookies');if(b)b.hidden=true;
    document.dispatchEvent(new CustomEvent('hala:consent'));return}
  if(e.target.closest('[data-cookies]')){try{localStorage.removeItem('hala-consent')}catch(x){}showBanner();const y=$('#cookies [data-consent="no"]');if(y)y.focus()}
});

export {cookieLink,cookieRow,showBanner};
