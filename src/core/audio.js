/* Speaking Arabic: recorded clips in /audio, with the device voice as a fallback. */
import {IC} from '../ui/icons.js';
import {FLAT} from '../data/units.js';
import {DEFAULT_VOICE,okVoice,textCountries} from '../data/voices.js';

/* audio: recorded clips in audio/<voice>/ (made by tools/make_audio.py); the device voice is only a fallback */
const audioId=t=>{let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')};
const AU=typeof Audio==='function'?new Audio():null;if(AU)AU.preload='auto';
let VOICE=null,UTT=null,SAYN=0;
const TTS='speechSynthesis' in window;
const pickV=()=>{try{const vs=speechSynthesis.getVoices();VOICE=vs.find(v=>/^ar[-_](SA|AE|KW|QA|BH|OM)/i.test(v.lang))||vs.find(v=>/^ar/i.test(v.lang))||null}catch(e){VOICE=null}};
if(TTS){pickV();try{speechSynthesis.addEventListener('voiceschanged',pickV)}catch(e){}}

/* the learner's voice (profile setting, "kw-m" by default). Text typical of some countries plays in one of
   their voices instead: the learner's own country if it is one of them, else the first; the sex stays theirs. */
let MINE=DEFAULT_VOICE,TC=null;
const voiceFor=(t,c)=>{
  TC=TC||textCountries(FLAT);
  const cs=TC.get(t);if(!cs)return MINE;
  const[uc,sx]=MINE.split('-');
  return(c&&cs.includes(c)?c:cs.includes(uc)?uc:cs[0])+'-'+sx;
};
/* tell the service worker, so it keeps this voice's recordings for offline use */
const tellSW=()=>{try{navigator.serviceWorker.ready.then(r=>r.active&&r.active.postMessage({q:'voice',v:MINE})).catch(()=>{})}catch(e){}};
const setVoice=v=>{v=okVoice(v);if(v===MINE&&TC)return;MINE=v;tellSW()};
const myVoice=()=>MINE;

const ttsSay=(t,my)=>{
  try{
    if(!TTS)return;if(!VOICE)pickV();if(!VOICE||my!==SAYN)return;
    const play=()=>{if(my!==SAYN)return;UTT=new SpeechSynthesisUtterance(t);UTT.voice=VOICE;UTT.lang=VOICE.lang;UTT.rate=.8;UTT.onend=UTT.onerror=()=>{UTT=null};try{speechSynthesis.resume()}catch(e){}speechSynthesis.speak(UTT)};
    if(speechSynthesis.speaking||speechSynthesis.pending||UTT){speechSynthesis.cancel();UTT=null;setTimeout(play,80)}else play();
  }catch(e){}
};
/* say(text) plays a clip; c picks a country for text typical of several (the flags in "six countries").
   v plays one voice exactly (the profile's voice preview). A missing clip tries the default voice, then the device voice. */
const say=(t,c,v)=>{
  if(!t)return;
  const my=++SAYN;
  try{if(TTS&&(UTT||speechSynthesis.speaking)){speechSynthesis.cancel();UTT=null}}catch(e){}
  if(!AU){ttsSay(t,my);return}
  const tries=[...new Set([v||voiceFor(t,c),DEFAULT_VOICE])];
  const next=()=>{
    if(my!==SAYN)return;
    const vc=tries.shift();if(!vc){ttsSay(t,my);return}
    let gone=false;const fail=()=>{if(!gone){gone=true;next()}};   /* an error event and a failed play() can both report one missing file */
    try{
      AU.pause();
      AU.onerror=fail;
      AU.src='audio/'+vc+'/'+audioId(t)+'.m4a';
      const p=AU.play();
      if(p&&p.catch)p.catch(e=>{if(my===SAYN&&e&&e.name!=='AbortError'&&e.name!=='NotAllowedError')fail()});
    }catch(e){ttsSay(t,my)}
  };
  next();
};
const CANSAY=!!AU||TTS;
const spk=(t,c='')=>CANSAY?`<button class="spk ${c}" data-say="${t}" aria-label="Listen">${IC.spk}</button>`:'';

export {CANSAY,myVoice,say,setVoice,spk};
