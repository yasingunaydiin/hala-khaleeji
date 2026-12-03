/* Speaking Arabic: recorded clips in /audio, with the device voice as a fallback. */
import {IC} from '../ui/icons.js';

/* audio: recorded clips in audio/ (made by tools/make_audio.py); the device voice is only a fallback */
const audioId=t=>{let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')};
const AU=typeof Audio==='function'?new Audio():null;if(AU)AU.preload='auto';
let VOICE=null,UTT=null,SAYN=0;
const TTS='speechSynthesis' in window;
const pickV=()=>{try{const vs=speechSynthesis.getVoices();VOICE=vs.find(v=>/^ar[-_](SA|AE|KW|QA|BH|OM)/i.test(v.lang))||vs.find(v=>/^ar/i.test(v.lang))||null}catch(e){VOICE=null}};
if(TTS){pickV();try{speechSynthesis.addEventListener('voiceschanged',pickV)}catch(e){}}
const ttsSay=(t,my)=>{
  try{
    if(!TTS)return;if(!VOICE)pickV();if(!VOICE||my!==SAYN)return;
    const play=()=>{if(my!==SAYN)return;UTT=new SpeechSynthesisUtterance(t);UTT.voice=VOICE;UTT.lang=VOICE.lang;UTT.rate=.8;UTT.onend=UTT.onerror=()=>{UTT=null};try{speechSynthesis.resume()}catch(e){}speechSynthesis.speak(UTT)};
    if(speechSynthesis.speaking||speechSynthesis.pending||UTT){speechSynthesis.cancel();UTT=null;setTimeout(play,80)}else play();
  }catch(e){}
};
const say=t=>{
  if(!t)return;
  const my=++SAYN;
  try{if(TTS&&(UTT||speechSynthesis.speaking)){speechSynthesis.cancel();UTT=null}}catch(e){}
  if(!AU){ttsSay(t,my);return}
  try{
    AU.pause();
    AU.onerror=()=>{if(my===SAYN)ttsSay(t,my)};
    AU.src='audio/'+audioId(t)+'.m4a';
    const p=AU.play();
    if(p&&p.catch)p.catch(e=>{if(my===SAYN&&e&&e.name!=='AbortError'&&e.name!=='NotAllowedError')ttsSay(t,my)});
  }catch(e){ttsSay(t,my)}
};
const CANSAY=!!AU||TTS;
const spk=(t,c='')=>CANSAY?`<button class="spk ${c}" data-say="${t}" aria-label="Listen">${IC.spk}</button>`:'';

export {CANSAY,say,spk};
