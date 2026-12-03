/* Shows the right page for the address (#learn, #letters, #profile) and redraws. */
import {getMode,renderAcct,setMode} from '../account/authView.js';
import {auth} from '../account/firebase.js';
import {ME,authReady,needAuth,wasIn} from '../account/session.js';
import {$} from '../core/dom.js';
import {renderStats} from './header.js';
import {renderPath} from './learn.js';
import {renderLetters} from './letters.js';
import {renderAuthArt,renderHome} from './home.js';
import {renderProfile} from './profile.js';

function route(){
  if(auth&&!authReady&&!ME&&wasIn()){$('#v-home').hidden=$('#v-auth').hidden=$('#v-learn').hidden=$('#v-letters').hidden=$('#bd').hidden=$('#v-profile').hidden=true;return}
  const na=needAuth(),home=na&&location.hash!=='#signin'&&location.hash!=='#signup',a=na&&!home;
  if(!na&&/^#sign(in|up)$/.test(location.hash))history.replaceState(null,'','#learn');
  document.body.classList.toggle('authv',a);
  document.body.classList.toggle('homev',home);
  $('#v-home').hidden=!home;
  if(home){$('#v-auth').hidden=$('#v-learn').hidden=$('#v-letters').hidden=$('#bd').hidden=$('#v-profile').hidden=true;renderHome();return}
  $('#v-auth').hidden=!a;
  const pv=!a&&!!ME&&location.hash==='#profile';
  $('#v-profile').hidden=!pv;
  const ab=$('#acct-btn');if(ab)ab.toggleAttribute('aria-current',pv);
  if(a){renderAuthArt();{const w=location.hash==='#signup'?'up':'in';if(getMode()!==w&&getMode()!=='forgot')setMode(w)}$('#v-learn').hidden=$('#v-letters').hidden=$('#bd').hidden=$('#v-profile').hidden=true;return}
  if(pv){$('#v-learn').hidden=$('#v-letters').hidden=$('#bd').hidden=true;$('#t-learn').removeAttribute('aria-current');$('#t-letters').removeAttribute('aria-current');renderProfile();scrollTo(0,0);return}
  const lt=location.hash==='#letters';
  $('#v-learn').hidden=lt;$('#v-letters').hidden=!lt;$('#bd').hidden=lt;
  $('#t-learn').toggleAttribute('aria-current',!lt);$('#t-letters').toggleAttribute('aria-current',lt);
  if(lt)renderLetters();else renderPath();
}
function render(){renderAcct();renderStats();route()}
window.addEventListener('hashchange',()=>route());

export {render};
