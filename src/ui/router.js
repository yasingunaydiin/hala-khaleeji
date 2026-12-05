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
import {renderWords} from './words.js';
import {pending,takeJoin} from './circle.js';
import {milestone} from './milestone.js';

function route(){
  /* an invite link: keep the code, sign up or in if needed, then add the friend on the profile */
  if(location.hash.startsWith('#join=')){takeJoin(location.hash.slice(6));history.replaceState(null,'',auth&&!ME?'#signup':'#profile')}
  if(auth&&!authReady&&!ME&&wasIn()){$('#v-home').hidden=$('#v-auth').hidden=$('#v-learn').hidden=$('#v-letters').hidden=$('#v-words').hidden=$('#bd').hidden=$('#v-profile').hidden=true;return}
  const na=needAuth(),home=na&&location.hash!=='#signin'&&location.hash!=='#signup',a=na&&!home;
  if(!na&&/^#sign(in|up)$/.test(location.hash))history.replaceState(null,'',pending()&&ME?'#profile':'#learn');
  document.body.classList.toggle('authv',a);
  document.body.classList.toggle('homev',home);
  $('#v-home').hidden=!home;
  milestone(!a&&!/^#(profile|letters|words)$/.test(location.hash));   /* the 100 learners card: homepage and Learn only */
  if(home){$('#v-auth').hidden=$('#v-learn').hidden=$('#v-letters').hidden=$('#v-words').hidden=$('#bd').hidden=$('#v-profile').hidden=true;renderHome();return}
  $('#v-auth').hidden=!a;
  const pv=!a&&!!ME&&location.hash==='#profile';
  $('#v-profile').hidden=!pv;
  const ab=$('#acct-btn');if(ab)ab.toggleAttribute('aria-current',pv);$('#t-profile').toggleAttribute('aria-current',pv);
  if(a){renderAuthArt();{const w=location.hash==='#signup'?'up':'in';if(getMode()!==w&&getMode()!=='forgot')setMode(w)}$('#v-learn').hidden=$('#v-letters').hidden=$('#v-words').hidden=$('#bd').hidden=$('#v-profile').hidden=true;return}
  if(pv){$('#v-learn').hidden=$('#v-letters').hidden=$('#v-words').hidden=$('#bd').hidden=true;for(const t of ['learn','letters','words'])$('#t-'+t).removeAttribute('aria-current');renderProfile();scrollTo(0,0);return}
  const pg=location.hash==='#letters'?'letters':location.hash==='#words'?'words':'learn';
  $('#v-learn').hidden=pg!=='learn';$('#v-letters').hidden=pg!=='letters';$('#v-words').hidden=pg!=='words';$('#bd').hidden=pg!=='learn';
  for(const t of ['learn','letters','words'])$('#t-'+t).toggleAttribute('aria-current',pg===t);
  if(pg==='letters')renderLetters();else if(pg==='words')renderWords();else renderPath();
}
function render(){renderAcct();renderStats();route()}
window.addEventListener('hashchange',()=>route());

export {render};
