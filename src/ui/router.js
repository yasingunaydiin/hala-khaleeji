/* Shows the right page for the address (#learn, #letters, #profile) and redraws. */
import {getMode,renderAcct,setMode} from '../account/authView.js';
import {auth} from '../account/firebase.js';
import {ME,authReady,isHolding,needAuth,wasIn} from '../account/session.js';
import {$} from '../core/dom.js';
import {renderStats} from './header.js';
import {renderPath} from './learn.js';
import {renderLetters} from './letters.js';
import {renderAuthArt,renderHome} from './home.js';
import {renderProfile} from './profile.js';
import {renderWords} from './words.js';
import {renderTopics} from './topics.js';
import {pending,takeJoin} from './circle.js';
import {milestone} from './milestone.js';
import {festive} from './festive.js';
import {needsPage,renderDialPage} from './dialAsk.js';

/* dev server only: /?home shows the homepage even when signed in, for the cat preview page (cats.html) */
const FORCE_HOME=import.meta.env.DEV&&new URLSearchParams(location.search).has('home');

function route(){
  /* an invite link: keep the code, sign up or in if needed, then add the friend on the profile */
  if(location.hash.startsWith('#join=')){takeJoin(location.hash.slice(6));history.replaceState(null,'',auth&&!ME?'#signup':'#profile')}
  /* until Firebase knows who a returning learner is (or, on a device without their progress, until it arrives), show only the loading diamonds (#boot in index.html) */
  const wait=!FORCE_HOME&&(!!auth&&!authReady&&!ME&&wasIn()||isHolding());
  $('#boot').hidden=!wait;
  festive(false);   /* the special-day card: only the homepage and Learn turn it back on, below */
  if(wait){$('#v-dial').hidden=true;$('#v-home').hidden=$('#v-auth').hidden=$('#v-learn').hidden=$('#v-letters').hidden=$('#v-words').hidden=$('#v-topics').hidden=$('#bd').hidden=$('#v-profile').hidden=true;return}
  const na=needAuth()||FORCE_HOME,home=na&&location.hash!=='#signin'&&location.hash!=='#signup',a=na&&!home;
  if(!na&&/^#sign(in|up)$/.test(location.hash))history.replaceState(null,'',pending()&&ME?'#profile':'#learn');
  document.body.classList.toggle('authv',a);
  document.body.classList.toggle('homev',home);
  $('#v-home').hidden=!home;
  milestone(!a&&!/^#(profile|letters|words|topics)$/.test(location.hash));   /* the 100 learners card: homepage and Learn only */
  if(home){festive(true);$('#v-dial').hidden=true;document.body.classList.remove('dialv');$('#v-auth').hidden=$('#v-learn').hidden=$('#v-letters').hidden=$('#v-words').hidden=$('#v-topics').hidden=$('#bd').hidden=$('#v-profile').hidden=true;renderHome();return}
  $('#v-auth').hidden=!a;
  /* a new learner picks a dialect on a page of its own before anything else */
  const dp=!a&&needsPage();
  document.body.classList.toggle('dialv',dp);
  $('#v-dial').hidden=!dp;
  if(dp){$('#v-learn').hidden=$('#v-letters').hidden=$('#v-words').hidden=$('#v-topics').hidden=$('#bd').hidden=$('#v-profile').hidden=true;renderDialPage();return}
  const pv=!a&&!!ME&&location.hash==='#profile';
  $('#v-profile').hidden=!pv;
  const ab=$('#acct-btn');if(ab)ab.toggleAttribute('aria-current',pv);$('#t-profile').toggleAttribute('aria-current',pv);
  if(a){renderAuthArt();{const w=location.hash==='#signup'?'up':'in';if(getMode()!==w&&getMode()!=='forgot')setMode(w)}$('#v-learn').hidden=$('#v-letters').hidden=$('#v-words').hidden=$('#v-topics').hidden=$('#bd').hidden=$('#v-profile').hidden=true;return}
  if(pv){$('#v-learn').hidden=$('#v-letters').hidden=$('#v-words').hidden=$('#v-topics').hidden=$('#bd').hidden=true;for(const t of ['learn','topics','letters','words'])$('#t-'+t).removeAttribute('aria-current');renderProfile();scrollTo(0,0);return}
  const pg=location.hash==='#letters'?'letters':location.hash==='#words'?'words':location.hash==='#topics'?'topics':'learn';
  $('#v-learn').hidden=pg!=='learn';$('#v-letters').hidden=pg!=='letters';$('#v-words').hidden=pg!=='words';$('#v-topics').hidden=pg!=='topics';$('#bd').hidden=pg!=='learn';
  for(const t of ['learn','topics','letters','words'])$('#t-'+t).toggleAttribute('aria-current',pg===t);
  if(pg==='letters')renderLetters();else if(pg==='words')renderWords();else if(pg==='topics')renderTopics();else{renderPath();festive(true)}
}
function render(){renderAcct();renderStats();route()}
window.addEventListener('hashchange',()=>route());

export {render};
