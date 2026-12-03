/* Shows the right page for the address (#learn, #letters, #profile) and redraws. */
import {renderAcct} from '../account/authView.js';
import {auth} from '../account/firebase.js';
import {ME,authReady,isGuest,needAuth,wasIn} from '../account/session.js';
import {$} from '../core/dom.js';
import {renderStats} from './header.js';
import {renderPath} from './learn.js';
import {renderLetters} from './letters.js';
import {renderProfile} from './profile.js';

function route(){
  if(auth&&!authReady&&!ME&&wasIn()&&!isGuest()){$('#v-auth').hidden=$('#v-learn').hidden=$('#v-letters').hidden=$('#bd').hidden=$('#v-profile').hidden=true;return}
  const a=needAuth();
  document.body.classList.toggle('authv',a);
  $('#v-auth').hidden=!a;
  const pv=!a&&!!ME&&location.hash==='#profile';
  $('#v-profile').hidden=!pv;
  const ab=$('#acct-btn');if(ab)ab.toggleAttribute('aria-current',pv);
  if(a){$('#v-learn').hidden=$('#v-letters').hidden=$('#bd').hidden=$('#v-profile').hidden=true;return}
  if(pv){$('#v-learn').hidden=$('#v-letters').hidden=$('#bd').hidden=true;$('#t-learn').removeAttribute('aria-current');$('#t-letters').removeAttribute('aria-current');renderProfile();scrollTo(0,0);return}
  const lt=location.hash==='#letters';
  $('#v-learn').hidden=lt;$('#v-letters').hidden=!lt;$('#bd').hidden=lt;
  $('#t-learn').toggleAttribute('aria-current',!lt);$('#t-letters').toggleAttribute('aria-current',lt);
  if(lt)renderLetters();else renderPath();
}
function render(){renderAcct();renderStats();route()}
window.addEventListener('hashchange',()=>route());

export {render};
