/* Hala: entry point. Loads the styles, wires up every part of the app, then starts it. */
import './styles/base.css';
import './styles/header.css';
import './styles/learn.css';
import './styles/letters.css';
import './styles/sheet.css';
import './styles/lesson.css';
import './styles/auth.css';
import './styles/profile.css';
import './styles/home.css';
import './styles/words.css';
import './styles/topics.css';
import './styles/cookies.css';
import './styles/circle.css';
import './styles/milestone.css';
import './styles/festive.css';

// first, before dialAsk.js tidies the address: where this visit came from
import './account/sources.js';
import {KEY, blank, readLocal, setS} from './core/store.js';
import {render} from './ui/router.js';
import {startAuth} from './account/session.js';
import {startMarks} from './ui/marks.js';
import {showBanner} from './ui/cookies.js';
import {startPWA} from './ui/install.js';
import {startFestive} from './ui/festive.js';
import {bootCat} from './ui/bootCat.js';
import {myCatSvg} from './ui/cat.js';
// these register their own click and key handlers when loaded
import './ui/sheet.js';
import './ui/learn.js';
import './ui/letters.js';
import './ui/reset.js';
import './ui/profile.js';
import './lessons/runtime.js';
import './lessons/report.js';
import './account/authView.js';

startFestive();
setS(Object.assign(blank(), readLocal(KEY) || {}));
bootCat(myCatSvg('sit',{tail:true,blink:true,meow:true,lick:true}));
startMarks();
render();
startAuth();
showBanner();
startPWA();
