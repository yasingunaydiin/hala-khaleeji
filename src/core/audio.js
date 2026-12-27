/* Speaking Arabic: recorded clips in /audio, with the device voice as a fallback. */
import {IC} from '../ui/icons.js';
import {TC} from '../data/variants.js';
import {DEFAULT_VOICE,okVoice} from '../data/voices.js';
import {muted} from './prefs.js';

/* audio: recorded clips in audio/<voice>/ (made by tools/make_audio.py); the device voice is only a fallback */
const audioId=t=>{let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')};
const AU=typeof Audio==='function'?new Audio():null;if(AU)AU.preload='auto';
let VOICE=null,UTT=null,SAYN=0;
const TTS='speechSynthesis' in window;
const pickV=()=>{try{const vs=speechSynthesis.getVoices();VOICE=vs.find(v=>/^ar[-_](SA|AE|KW|QA|BH|OM)/i.test(v.lang))||vs.find(v=>/^ar/i.test(v.lang))||null}catch(e){VOICE=null}};
if(TTS){pickV();try{speechSynthesis.addEventListener('voiceschanged',pickV)}catch(e){}}

/* the learner's voice (profile setting, "kw-m" by default). Text typical of some countries plays in one of
   their voices instead: the learner's own country if it is one of them, else the first; the sex stays theirs. */
let MINE=DEFAULT_VOICE;
const voiceFor=(t,c)=>{
  const cs=TC.get(t);if(!cs)return MINE;
  const[uc,sx]=MINE.split('-');
  return(c&&cs.includes(c)?c:cs.includes(uc)?uc:cs[0])+'-'+sx;
};
/* tell the service worker, so it keeps this voice's recordings for offline use */
const tellSW=()=>{try{navigator.serviceWorker.ready.then(r=>r.active&&r.active.postMessage({q:'voice',v:MINE})).catch(()=>{})}catch(e){}};
let told=false;
/* learning: false for visitors who haven't picked a dialect. Nothing is saved for them (about 11 MB each), clips just play from the site */
const setVoice=(v,learning=true)=>{v=okVoice(v);if(v===MINE&&told&&learning)return;MINE=v;told=learning;if(learning)tellSW()};
const myVoice=()=>MINE;

const ttsSay=(t,my)=>{
  try{
    if(!TTS)return;if(!VOICE)pickV();if(!VOICE||my!==SAYN)return;
    const play=()=>{if(my!==SAYN)return;UTT=new SpeechSynthesisUtterance(t);UTT.voice=VOICE;UTT.lang=VOICE.lang;UTT.rate=.8;UTT.onend=UTT.onerror=()=>{UTT=null};try{speechSynthesis.resume()}catch(e){}speechSynthesis.speak(UTT)};
    if(speechSynthesis.speaking||speechSynthesis.pending||UTT){speechSynthesis.cancel();UTT=null;setTimeout(play,80)}else play();
  }catch(e){}
};
/* plays one clip, then calls done (also when it can't be played). A missing clip tries the default voice,
   then the device voice. my is this playback's number: a newer say() stops it. */
const play=(t,c,v,my,done=()=>{})=>{
  if(!AU){ttsSay(t,my);done();return}
  const tries=[...new Set([v||voiceFor(t,c),DEFAULT_VOICE])];
  const next=()=>{
    if(my!==SAYN)return;
    const vc=tries.shift();if(!vc){ttsSay(t,my);done();return}
    let gone=false;const fail=()=>{if(!gone){gone=true;next()}};   /* an error event and a failed play() can both report one missing file */
    try{
      AU.pause();
      AU.onerror=fail;
      AU.onended=()=>{if(my===SAYN)done()};
      AU.src='audio/'+vc+'/'+audioId(t)+'.m4a';
      const p=AU.play();
      if(p&&p.catch)p.catch(e=>{if(my===SAYN&&e&&e.name!=='AbortError'&&e.name!=='NotAllowedError')fail()});
    }catch(e){ttsSay(t,my);done()}
  };
  next();
};
const stopTTS=()=>{try{if(TTS&&(UTT||speechSynthesis.speaking)){speechSynthesis.cancel();UTT=null}}catch(e){}};
/* say(text) plays a clip; c picks a country for text typical of several (the flags in "six countries").
   v plays one voice exactly (the profile's voice preview, the speakers in a conversation). */
const say=(t,c,v)=>{if(!t||muted())return;const my=++SAYN;stopTTS();play(t,c,v,my)};
/* a conversation: each line in its own voice, one after the other, with a short pause between.
   onLine(i) is called as line i starts, and with -1 at the end, so the page can show who is speaking. */
const sayList=(lines,onLine=()=>{})=>{
  const my=++SAYN;stopTTS();let i=0;
  if(muted()){onLine(-1);return}
  const one=()=>{
    if(my!==SAYN)return;
    if(i>=lines.length){onLine(-1);return}
    const k=i++,l=lines[k];onLine(k);
    play(l.t,'',l.v,my,()=>setTimeout(one,450));
  };
  one();
};
const stopSay=()=>{SAYN++;stopTTS();try{AU&&AU.pause()}catch(e){}};
const CANSAY=!!AU||TTS;
/* muting stops whatever is playing */
if(typeof document!=='undefined')document.addEventListener('hala:mute',()=>{if(muted())stopSay()});
/* "Can't listen now" in a lesson: no listening questions for the next hour (kept in memory only) */
let LISOFF=0;
const lisOff=()=>{LISOFF=Date.now()+3600e3};
/* whether listening questions can be asked: there is a way to play sound, it isn't muted and listening isn't paused */
const canHear=()=>CANSAY&&!muted()&&Date.now()>LISOFF;
const spk=(t,c='')=>CANSAY?`<button class="spk ${c}" data-say="${t}" aria-label="Listen">${IC.spk}</button>`:'';

export {CANSAY,canHear,lisOff,myVoice,say,sayList,setVoice,spk,stopSay};
