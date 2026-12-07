/* The answer-sound picker (sounds.html, dev server only): candidates for the right and wrong answer sounds.
   The ones in use live in src/core/sfx.js (right() and wrong()); the page shows other options to compare with them. */
import '../styles/base.css';

let AC=null;
const ctx=()=>{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC};
const bus=v=>{const a=ctx(),g=a.createGain();g.gain.value=v;g.connect(a.destination);return g};
/* one note: wave, pitch (with an optional slide to), loudness, how fast it fades, and a lowpass filter */
function tone(out,t,{hz,to,type='sine',v=.4,att=.006,dec=.4,lp=6000}){
  const a=ctx(),o=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();
  o.type=type;o.frequency.setValueAtTime(hz,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dec*.8);
  f.type='lowpass';f.frequency.value=lp;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dec);
  o.connect(f).connect(g).connect(out);o.start(t);o.stop(t+dec+.05);
}
/* a bell: a few inharmonic partials that fade at different speeds */
const bell=(out,t,hz,v)=>[[1,1,1.2],[2.76,.35,.6],[5.4,.15,.3]].forEach(([m,k,d])=>tone(out,t,{hz:hz*m,v:v*k,dec:d}));
/* a marimba: a woody note with a quick high click */
const marimba=(out,t,hz,v)=>{tone(out,t,{hz,v,dec:.45});tone(out,t,{hz:hz*4,v:v*.18,dec:.06})};
const now=()=>ctx().currentTime+.01;

/* every option is two tones: up and bright for right, low and stepping down for wrong */
const two=(play,[h1,h2],gap,v=.45,g=.45)=>()=>{const o=bus(g),t=now();play(o,t,h1,v);play(o,t+gap,h2,v)};
/* a plucked string (Karplus-Strong): a burst of noise fed round a short delay line, like an oud string */
function string(out,t,hz,v,damp=.996,bright=.5){
  const a=ctx(),sr=a.sampleRate,n=Math.round(sr/hz),len=Math.round(sr*1.2),buf=a.createBuffer(1,len,sr),d=buf.getChannelData(0);
  const line=new Float32Array(n);for(let i=0;i<n;i++)line[i]=Math.random()*2-1;
  let prev=0;for(let i=0;i<len;i++){const k=i%n,x=line[k];d[i]=x;const y=damp*(bright*x+(1-bright)*prev);prev=x;line[k]=y}
  const src=a.createBufferSource(),g=a.createGain();src.buffer=buf;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+1.1);
  src.connect(g).connect(out);src.start(t);
}
const stringDull=(o,t,hz,v)=>string(o,t,hz,v,.99,.5);
/* kalimba: a clean note with a quick metallic overtone */
const kalimba=(o,t,hz,v)=>{tone(o,t,{hz,v,att:.003,dec:.6});tone(o,t,{hz:hz*5.95,v:v*.12,att:.002,dec:.08})};
/* music box: high, thin and ringing */
const musicBox=(o,t,hz,v)=>{tone(o,t,{hz,v,att:.002,dec:.9});tone(o,t,{hz:hz*2,v:v*.3,att:.002,dec:.4});tone(o,t,{hz:hz*3.01,v:v*.1,att:.002,dec:.2})};
/* a soft game blip: a square wave, filtered round */
const blip=(o,t,hz,v)=>tone(o,t,{hz,type:'square',v:v*.45,att:.004,dec:.14,lp:hz*3});
/* a water drop: a short sine that jumps up in pitch */
const drop=(o,t,hz,v)=>tone(o,t,{hz,to:hz*1.9,v,att:.002,dec:.12});
/* FM: one tone bending another, glassy */
function fm(out,t,hz,v,ratio=3.5,depth=2){
  const a=ctx(),c=a.createOscillator(),m=a.createOscillator(),mg=a.createGain(),g=a.createGain();
  c.frequency.value=hz;m.frequency.value=hz*ratio;
  mg.gain.setValueAtTime(hz*depth,t);mg.gain.exponentialRampToValueAtTime(1,t+.5);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.6);
  m.connect(mg).connect(c.frequency);c.connect(g).connect(out);c.start(t);m.start(t);c.stop(t+.65);m.stop(t+.65);
}
const fmLow=(o,t,hz,v)=>fm(o,t,hz,v,1.41,1.2);
/* a hand drum (like a daff): a low thump that drops in pitch, with a little skin noise */
const drum=(o,t,hz,v)=>{tone(o,t,{hz,to:hz*.6,v,att:.002,dec:.25});const a=ctx(),n=a.createBufferSource(),b=a.createBuffer(1,a.sampleRate*.04,a.sampleRate),dd=b.getChannelData(0);
  for(let i=0;i<dd.length;i++)dd[i]=Math.random()*2-1;n.buffer=b;const f=a.createBiquadFilter(),g=a.createGain();f.type='bandpass';f.frequency.value=1200;
  g.gain.setValueAtTime(v*.3,t);g.gain.exponentialRampToValueAtTime(.0001,t+.04);n.connect(f).connect(g).connect(o);n.start(t)};
const OK=[
  ['Oud string','Two plucked strings, going up',two(string,[392,523.3],.11,.6)],
  ['Kalimba','Thumb piano, soft and round',two(kalimba,[784,1046.5],.1)],
  ['Music box','High and ringing',two(musicBox,[1318.5,1760],.1,.35)],
  ['Glass','A glassy FM chime',two(fm,[880,1318.5],.1,.3)],
  ['Game blip','Short and snappy, like a game',two(blip,[987.8,1318.5],.08)],
  ['Water drops','Two little drops',two(drop,[700,1000],.09,.5)],
];
const NO=[
  ['Oud string','Two low plucked strings, going down',two(stringDull,[196,164.8],.15,.7)],
  ['Kalimba','Two low thumb-piano notes',two(kalimba,[329.6,277.2],.15)],
  ['Hand drum','Two soft drum beats, like a daff',two(drum,[170,130],.15,.8,.6)],
  ['Low glass','A dull FM tone, twice',two(fmLow,[233.1,207.7],.15,.35)],
  ['Game blip','Two low blips, the game “no”',two(blip,[220,165],.12)],
];
function list(id,arr){
  const box=document.getElementById(id);
  box.innerHTML=arr.map(([n,d],i)=>`<button type="button" class="snd" data-i="${i}"><b>${i+1}</b><span>${n}<small>${d}</small></span></button>`).join('');
  box.addEventListener('click',e=>{const b=e.target.closest('.snd');if(!b)return;
    box.querySelectorAll('.snd').forEach(x=>x.classList.toggle('on',x===b));arr[+b.dataset.i][2]()});
}
list('ok',OK);list('no',NO);
