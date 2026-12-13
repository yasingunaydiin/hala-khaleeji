/* Small sound effects, made in the browser with Web Audio: no files to download or cache.
   weave(): the loom while a new band is woven on the stage complete screen: the shuttle swishes
   across from left to right and the beater packs the weft down with soft wooden knocks.
   Its timing matches the .woven animation in lesson.css (starts after 0.35s, lasts 1.1s).
   livesOut(): out of lives: a soft plucked thread for each life as it goes out, stepping down, gentle
   rather than a buzzer, in time with the .end.out animation in lesson.css.
   right(): a correct answer: two plucked oud-like strings stepping up.
   wrong(): a wrong answer: two low plucked strings stepping down, a nudge rather than a buzzer.
   (sounds.html on the dev server compares other options.) */
import {muted,sfxOn} from './prefs.js';

let AC=null;
const ctx=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}};

function noise(a,sec){
  const b=a.createBuffer(1,Math.ceil(a.sampleRate*sec),a.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=a.createBufferSource();s.buffer=b;return s;
}
/* the shuttle: soft noise through a sweeping band filter, panned across */
function swish(a,out,t,dur){
  const n=noise(a,dur),f=a.createBiquadFilter(),g=a.createGain(),p=a.createStereoPanner?a.createStereoPanner():null;
  f.type='bandpass';f.Q.value=1.4;
  f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(2600,t+dur*.55);f.frequency.exponentialRampToValueAtTime(1200,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+dur*.25);g.gain.setValueAtTime(.35,t+dur*.7);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  n.connect(f).connect(g);
  if(p){p.pan.setValueAtTime(-.8,t);p.pan.linearRampToValueAtTime(.8,t+dur);g.connect(p).connect(out)}else g.connect(out);
  n.start(t);n.stop(t+dur);
}
/* the beater: a short low knock, like wood on packed wool */
function knock(a,out,t,v){
  const o=a.createOscillator(),g=a.createGain();
  o.type='sine';o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(70,t+.09);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.16);
  o.connect(g).connect(out);o.start(t);o.stop(t+.18);
  const n=noise(a,.05),f=a.createBiquadFilter(),h=a.createGain();
  f.type='lowpass';f.frequency.value=1800;
  h.gain.setValueAtTime(v*.5,t);h.gain.exponentialRampToValueAtTime(.0001,t+.04);
  n.connect(f).connect(h).connect(out);n.start(t);n.stop(t+.05);
}
function weave(delay=.35,dur=1.1){
  const a=ctx();if(!a)return;
  const out=a.createGain();out.gain.value=.5;out.connect(a.destination);
  const t=a.currentTime+delay;
  swish(a,out,t,dur);
  [.28,.55,.82,1.06].forEach((k,i)=>knock(a,out,t+dur*k*.95,i===3?.9:.6));
}

/* one soft pluck, like a loose thread: a quick triangle note with a fast fade, and a hint of the octave */
function pluck(a,out,t,hz,v){
  [[1,'triangle',v],[2,'sine',v*.25]].forEach(([m,type,vol])=>{
    const o=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();
    o.type=type;o.frequency.setValueAtTime(hz*m,t);o.frequency.exponentialRampToValueAtTime(hz*m*.985,t+.35);
    f.type='lowpass';f.frequency.setValueAtTime(3000,t);f.frequency.exponentialRampToValueAtTime(600,t+.3);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.42);
    o.connect(f).connect(g).connect(out);o.start(t);o.stop(t+.45);
  });
}
function livesOut(){
  const a=ctx();if(!a)return;
  const out=a.createGain();out.gain.value=.45;out.connect(a.destination);
  const t=a.currentTime;
  /* the lives go out from the right at .35s, .6s ... 1.35s; each one pops a little after it starts */
  [523.3,440,392,329.6,261.6].forEach((hz,i)=>pluck(a,out,t+.35+i*.25+.15,hz,.5-i*.04));
  knock(a,out,t+1.35+.45,.35);   /* a soft settle once the last one has gone */
}

/* a plucked string (Karplus-Strong), like an oud: a burst of noise goes round a delay line one wavelength long
   and is softened a little on every pass, so it rings and fades like a real string. damp sets how long it rings,
   bright how much of the attack's edge it keeps. */
function string(a,out,t,hz,v,damp,bright){
  const sr=a.sampleRate,n=Math.round(sr/hz),len=Math.round(sr*1.2),buf=a.createBuffer(1,len,sr),d=buf.getChannelData(0);
  const line=new Float32Array(n);for(let i=0;i<n;i++)line[i]=Math.random()*2-1;
  let prev=0;for(let i=0;i<len;i++){const k=i%n,x=line[k];d[i]=x;line[k]=damp*(bright*x+(1-bright)*prev);prev=x}
  const src=a.createBufferSource(),g=a.createGain();src.buffer=buf;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+1.1);
  src.connect(g).connect(out);src.start(t);
}
function twoStrings([h1,h2],gap,v,damp){
  const a=ctx();if(!a)return;
  const out=a.createGain();out.gain.value=.45;out.connect(a.destination);
  const t=a.currentTime+.01;
  string(a,out,t,h1,v,damp,.5);string(a,out,t+gap,h2,v,damp,.5);
}
const right=()=>twoStrings([392,523.3],.11,.6,.996);      /* G then C: up a fourth */
const wrong=()=>twoStrings([196,164.8],.15,.7,.99);       /* low G then E: down, and it dies away sooner */

/* each plays only while sound effects are on and sound isn't muted (Settings, src/core/prefs.js) */
const when=f=>(...a)=>sfxOn()&&!muted()?f(...a):undefined;
const livesOutOn=when(livesOut),rightOn=when(right),weaveOn=when(weave),wrongOn=when(wrong);
export {livesOutOn as livesOut,rightOn as right,weaveOn as weave,wrongOn as wrong};
